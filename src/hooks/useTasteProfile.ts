"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { TasteProfile } from "@/lib/types";
import { defaultTasteProfile } from "@/lib/mock-data";
import { createClient } from "@/lib/supabase/client";

export function useTasteProfile() {
  const supabase = useMemo(() => createClient(), []);
  const [profile, setProfileState] = useState<TasteProfile>(defaultTasteProfile);
  const [userId, setUserId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData.user?.id ?? null;
      if (!uid) {
        if (!cancelled) setLoaded(true);
        return;
      }
      setUserId(uid);

      const { data, error } = await supabase
        .from("taste_profiles")
        .select("*")
        .eq("user_id", uid)
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      if (!cancelled) {
        if (data && !error) {
          setProfileState({
            userId: data.user_id,
            personality: {
              openness: data.openness_score,
              conscientiousness: data.conscientiousness_score,
              extraversion: data.extraversion_score,
              agreeableness: data.agreeableness_score,
              neuroticism: data.neuroticism_score,
            },
            favoriteCuisines: data.favorite_cuisines ?? [],
            dislikedFoods: data.disliked_foods ?? [],
            allergies: data.allergies ?? [],
            dietaryRestrictions: data.dietary_restrictions ?? [],
            healthGoals: data.health_goals ?? [],
            budgetMin: data.budget_min ?? 5,
            budgetMax: data.budget_max ?? 100,
            dineIn: true,
            delivery: true,
            quickService: false,
          });
        }
        setLoaded(true);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const setProfile = useCallback(
    async (next: TasteProfile) => {
      setProfileState(next);
      const uid = next.userId;
      if (!uid) return;

      await supabase.from("taste_profiles").upsert(
        {
          user_id: uid,
          openness_score: next.personality.openness,
          conscientiousness_score: next.personality.conscientiousness,
          extraversion_score: next.personality.extraversion,
          agreeableness_score: next.personality.agreeableness,
          neuroticism_score: next.personality.neuroticism,
          favorite_cuisines: next.favoriteCuisines,
          disliked_foods: next.dislikedFoods,
          allergies: next.allergies,
          dietary_restrictions: next.dietaryRestrictions,
          health_goals: next.healthGoals,
          budget_min: next.budgetMin,
          budget_max: next.budgetMax,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );

      await supabase.from("recommendations").delete().eq("user_id", uid);
    },
    [supabase]
  );

  return { profile, setProfile, loaded, userId };
}
