"use client";

import { useTasteProfile } from "@/hooks/useTasteProfile";
import { useRecommendations } from "@/hooks/useRecommendations";
import { useLocation } from "@/hooks/useLocation";
import { RecommendationCard } from "@/components/recommendation-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Bookmark } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function SavedPage() {
  const { profile, loaded: profileLoaded } = useTasteProfile();
  const { location, loaded: locationLoaded } = useLocation();
  const { recommendations, updateFeedback, loaded: recsLoaded } = useRecommendations(
    profile,
    locationLoaded ? location : null
  );

  const loaded = profileLoaded && recsLoaded;
  const saved = recommendations.filter((r) => r.feedback?.saved);

  if (!loaded) {
    return (
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="mb-4 h-8 w-32" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 flex items-center gap-2 text-2xl font-bold">
        <Bookmark className="h-6 w-6" />
        Saved restaurants
      </h1>

      {saved.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-12 text-center">
          <p className="text-muted-foreground">You haven&apos;t saved any restaurants yet.</p>
          <Link
            href="/dashboard"
            className={cn(buttonVariants(), "mt-4 inline-block")}
          >
            Explore recommendations
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((rec, index) => (
            <RecommendationCard
              key={rec.recommendationId || `saved-fallback-${index}`}
              recommendation={rec}
              onUpdate={(patch) => updateFeedback(rec.recommendationId, patch)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
