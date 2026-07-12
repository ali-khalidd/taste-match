"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import {
  Recommendation,
  RecommendationFeedback,
  Restaurant,
  TasteProfile,
} from "@/lib/types";
import { mockRestaurants } from "@/lib/mock-data";
import { createClient } from "@/lib/supabase/client";
import { searchNearbyRestaurants } from "@/lib/restaurants";

function priceEstimate(priceLevel: number): number {
  const map: Record<number, number> = { 1: 12, 2: 28, 3: 55, 4: 90 };
  return map[priceLevel] ?? 30;
}

function scoreRestaurant(
  restaurant: Restaurant,
  profile: TasteProfile,
  feedbackMap: Record<string, RecommendationFeedback>
): { score: number; reason: string } {
  let score = 50;
  const reasons: string[] = [];

  if (profile.favoriteCuisines.includes(restaurant.cuisineType)) {
    score += 25;
    reasons.push(`You love ${restaurant.cuisineType} food`);
  } else if (profile.favoriteCuisines.length > 0) {
    score += Math.max(0, profile.personality.openness * 10);
    if (profile.personality.openness > 0.3) {
      reasons.push("Something new to try");
    }
  }

  const price = priceEstimate(restaurant.priceLevel);
  if (price <= profile.budgetMax) {
    score += 15;
    reasons.push("Fits your budget");
  } else if (price <= profile.budgetMax + 10) {
    score += 5;
  }

  if (profile.healthGoals.length > 0 && profile.personality.conscientiousness > 0.2) {
    const healthy = ["Mediterranean", "Japanese", "Vietnamese"];
    if (healthy.includes(restaurant.cuisineType)) {
      score += 10;
      reasons.push("Matches your health goals");
    }
  }

  const feedback = feedbackMap[restaurant.id];
  if (feedback) {
    if (feedback.disliked) {
      score -= 40;
      reasons.push("You disliked this before");
    } else if (feedback.liked || feedback.saved) {
      score += 20;
      reasons.push("You liked this before");
    }
    if (feedback.rating) {
      score += (feedback.rating - 3) * 5;
    }
  }

  if (profile.personality.agreeableness > 0.3 && profile.favoriteCuisines.includes(restaurant.cuisineType)) {
    score += 10;
  }

  const clampedScore = Math.max(0, Math.min(100, score));
  return { score: clampedScore, reason: reasons[0] ?? "Recommended for you" };
}

export function generateRecommendations(
  profile: TasteProfile,
  feedbackMap: Record<string, RecommendationFeedback>,
  restaurants: Restaurant[] = mockRestaurants
): Recommendation[] {
  return restaurants
    .map((restaurant) => {
      const { score, reason } = scoreRestaurant(restaurant, profile, feedbackMap);
      return {
        ...restaurant,
        recommendationId: `temp-${restaurant.id}-${crypto.randomUUID()}`,
        userId: profile.userId,
        score,
        reason,
        recommendedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        status: "shown" as const,
        feedback: feedbackMap[restaurant.id],
      };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
}

export function useRecommendations(
  profile: TasteProfile | null,
  location: { lat: number; lng: number } | null
) {
  const supabase = useMemo(() => createClient(), []);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loaded, setLoaded] = useState(false);

  const fetchFeedbackMap = useCallback(async () => {
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId) return {};

    const { data } = await supabase
      .from("recommendation_feedback")
      .select("*, recommendations(google_place_id)")
      .eq("user_id", userId);

    const map: Record<string, RecommendationFeedback> = {};
    data?.forEach((row: any) => {
      const placeId = row.recommendations?.google_place_id ?? row.recommendation_id;
      map[placeId] = {
        liked: row.liked,
        disliked: row.disliked,
        saved: row.saved,
        rating: row.rating,
        notes: row.notes ?? "",
      };
    });
    return map;
  }, [supabase]);

  const loadRecommendations = useCallback(async () => {
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId || !profile) {
      setLoaded(true);
      return;
    }

    const { data } = await supabase
      .from("recommendations")
      .select("*, recommendation_feedback(*)")
      .eq("user_id", userId)
      .gte("recommended_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
      .order("recommended_at", { ascending: false })
      .limit(10);

    if (data && data.length > 0) {
      const recs: Recommendation[] = data.map((row: any) => {
        const fb = row.recommendation_feedback?.[0];
        return {
          id: row.id,
          recommendationId: row.id,
          userId: row.user_id,
          googlePlaceId: row.google_place_id,
          name: row.name,
          address: row.address,
          cuisineType: row.cuisine_type,
          priceLevel: row.price_level,
          rating: row.rating,
          photoUrl: row.photo_url,
          lat: row.lat,
          lng: row.lng,
          score: row.score,
          reason: row.reason,
          recommendedAt: row.recommended_at,
          expiresAt: row.expires_at,
          status: row.status,
          feedback: fb
            ? {
                liked: fb.liked,
                disliked: fb.disliked,
                saved: fb.saved,
                rating: fb.rating,
                notes: fb.notes ?? "",
              }
            : undefined,
        };
      });
      setRecommendations(recs);
      setLoaded(true);
    } else {
      const feedbackMap = await fetchFeedbackMap();
      let restaurants: Restaurant[] = mockRestaurants;

      if (location) {
        try {
          const real = await searchNearbyRestaurants(
            location.lat,
            location.lng,
            undefined,
            profile.budgetMax ? Math.min(4, Math.max(1, profile.budgetMax / 20)) : undefined
          );
          if (real.length > 0) restaurants = real;
        } catch (e) {
          console.error("Failed to load real restaurants:", e);
        }
      }

      const recs = generateRecommendations(profile, feedbackMap, restaurants);
      await persistRecommendations(recs, userId);
      setRecommendations(recs);
      setLoaded(true);
    }
  }, [supabase, profile, fetchFeedbackMap, location]);

  async function persistRecommendations(recs: Recommendation[], userId: string) {
    // Remove any existing recommendations so we never mix old and new lists.
    await supabase.from("recommendations").delete().eq("user_id", userId);

    // Deduplicate by place ID just in case the API returns duplicates.
    const seen = new Set<string>();
    const uniqueRecs = recs.filter((r) => {
      if (seen.has(r.googlePlaceId)) return false;
      seen.add(r.googlePlaceId);
      return true;
    });

    const rows = uniqueRecs.map((r) => ({
      user_id: userId,
      google_place_id: r.googlePlaceId,
      name: r.name,
      address: r.address,
      cuisine_type: r.cuisineType,
      price_level: r.priceLevel,
      rating: r.rating,
      photo_url: r.photoUrl,
      reason: r.reason,
      score: r.score,
      lat: r.lat,
      lng: r.lng,
      recommended_at: r.recommendedAt,
      expires_at: r.expiresAt,
      status: r.status,
    }));

    const { data, error } = await supabase
      .from("recommendations")
      .insert(rows)
      .select();

    if (error || !data) {
      return;
    }

    const next = uniqueRecs.map((r, i) => ({
      ...r,
      recommendationId: data[i].id,
      id: data[i].id,
    }));

    setRecommendations(next);
  }

  async function updateFeedback(
    recommendationId: string,
    patch: Partial<RecommendationFeedback>
  ) {
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId) return;

    setRecommendations((prev) => {
      const rec = prev.find((r) => r.recommendationId === recommendationId);
      if (!rec) return prev;

      const nextFeedback = {
        ...(rec.feedback ?? { liked: false, disliked: false, saved: false, rating: null, notes: "" }),
        ...patch,
      } as RecommendationFeedback;

      return prev.map((r) =>
        r.recommendationId === recommendationId ? { ...r, feedback: nextFeedback } : r
      );
    });

    const rec = recommendations.find((r) => r.recommendationId === recommendationId);
    if (!rec) return;

    await supabase.from("recommendation_feedback").upsert(
      {
        user_id: userId,
        recommendation_id: recommendationId,
        liked: rec.feedback?.liked ?? false,
        disliked: rec.feedback?.disliked ?? false,
        saved: rec.feedback?.saved ?? false,
        rating: rec.feedback?.rating ?? null,
        notes: rec.feedback?.notes ?? "",
        ...patch,
        feedback_at: new Date().toISOString(),
      },
      { onConflict: "user_id, recommendation_id" }
    );
  }

  async function regenerate() {
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId || !profile) return;

    const feedbackMap = await fetchFeedbackMap();
    let restaurants: Restaurant[] = mockRestaurants;

    if (location) {
      try {
        const real = await searchNearbyRestaurants(
          location.lat,
          location.lng,
          undefined,
          profile.budgetMax ? Math.min(4, Math.max(1, profile.budgetMax / 20)) : undefined
        );
        if (real.length > 0) restaurants = real;
      } catch (e) {
        console.error("Failed to load real restaurants:", e);
      }
    }

    const recs = generateRecommendations(profile, feedbackMap, restaurants);
    await persistRecommendations(recs, userId);
  }

  useEffect(() => {
    loadRecommendations();
  }, [loadRecommendations]);

  return { recommendations, updateFeedback, regenerate, loaded };
}
