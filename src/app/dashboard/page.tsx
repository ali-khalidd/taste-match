"use client";

import { useTasteProfile } from "@/hooks/useTasteProfile";
import { useRecommendations } from "@/hooks/useRecommendations";
import { useLocation } from "@/hooks/useLocation";
import { RecommendationCard } from "@/components/recommendation-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Sparkles, MapPin } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const { profile, loaded: profileLoaded } = useTasteProfile();
  const { location, loaded: locationLoaded, error: locationError } = useLocation();
  const { recommendations, updateFeedback, regenerate, loaded: recsLoaded } = useRecommendations(
    profile,
    locationLoaded ? location : null
  );

  const loaded = profileLoaded && recsLoaded;

  if (!loaded) {
    return (
      <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="mb-4 h-8 w-48" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-64 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Today&apos;s picks</h1>
          <p className="text-sm text-muted-foreground">
            Based on your taste profile and feedback.
          </p>
          {locationLoaded && (
            <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" />
              {locationError
                ? "Using default location (allow browser location for better results)"
                : "Using your current location"}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Link
            href="/onboarding/quiz"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Retake quiz
          </Link>
          <Button onClick={regenerate}>
            <Sparkles className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {recommendations.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-12 text-center">
          <p className="text-muted-foreground">No recommendations yet.</p>
          <Link
            href="/onboarding/quiz"
            className={cn(buttonVariants(), "mt-4 inline-block")}
          >
            Take the quiz
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {recommendations.map((rec, index) => (
            <RecommendationCard
              key={rec.recommendationId || `rec-fallback-${index}`}
              recommendation={rec}
              onUpdate={(patch) => updateFeedback(rec.recommendationId, patch)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
