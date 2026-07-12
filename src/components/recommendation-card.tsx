"use client";

import { Recommendation, RecommendationFeedback } from "@/lib/types";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { ThumbsUp, ThumbsDown, Bookmark, Star, MapPin } from "lucide-react";

interface RecommendationCardProps {
  recommendation: Recommendation;
  onUpdate: (patch: Partial<RecommendationFeedback>) => void;
}

const priceLabels: Record<number, string> = {
  1: "$",
  2: "$$",
  3: "$$$",
  4: "$$$$",
};

export function RecommendationCard({ recommendation, onUpdate }: RecommendationCardProps) {
  const feedback = recommendation.feedback ?? {
    liked: false,
    disliked: false,
    saved: false,
    rating: null,
    notes: "",
  };

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-lg">{recommendation.name}</CardTitle>
            <p className="flex items-center text-sm text-muted-foreground">
              <MapPin className="mr-1 h-3.5 w-3.5" />
              {recommendation.address}
            </p>
          </div>
          <Badge variant="secondary">{priceLabels[recommendation.priceLevel] ?? "$$"}</Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="mb-3 flex flex-wrap gap-2">
          <Badge variant="outline">{recommendation.cuisineType}</Badge>
          <Badge variant="outline">{recommendation.rating.toFixed(1)}</Badge>
        </div>
        <p className="text-sm text-muted-foreground">{recommendation.reason}</p>
        <div className="mt-4">
          <p className="mb-2 text-sm font-medium">Match score: {Math.round(recommendation.score)}%</p>
          <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${recommendation.score}%` }}
            />
          </div>
        </div>
        {feedback.rating && (
          <div className="mt-4 flex items-center gap-1 text-sm text-yellow-500">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-4 w-4 ${star <= feedback.rating! ? "fill-current" : "text-muted-foreground"}`}
              />
            ))}
          </div>
        )}
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2 border-t border-border pt-4">
        <Button
          size="sm"
          variant={feedback.liked ? "default" : "outline"}
          onClick={() => onUpdate({ liked: !feedback.liked, disliked: false })}
          aria-label="Like"
        >
          <ThumbsUp className="mr-1 h-4 w-4" />
          Like
        </Button>
        <Button
          size="sm"
          variant={feedback.disliked ? "destructive" : "outline"}
          onClick={() => onUpdate({ disliked: !feedback.disliked, liked: false })}
          aria-label="Dislike"
        >
          <ThumbsDown className="mr-1 h-4 w-4" />
          Dislike
        </Button>
        <Button
          size="sm"
          variant={feedback.saved ? "secondary" : "outline"}
          onClick={() => onUpdate({ saved: !feedback.saved })}
          aria-label="Save"
        >
          <Bookmark className={`mr-1 h-4 w-4 ${feedback.saved ? "fill-current" : ""}`} />
          Save
        </Button>
        <div className="flex w-full items-center gap-3 pt-2 sm:w-auto sm:pt-0">
          <span className="text-sm text-muted-foreground">Rate</span>
          <Slider
            value={[feedback.rating ?? 0]}
            min={0}
            max={5}
            step={1}
            className="w-32"
            onValueChange={(v) => {
              const val = Array.isArray(v) ? v[0] : v;
              onUpdate({ rating: val === 0 ? null : val });
            }}
          />
        </div>
      </CardFooter>
    </Card>
  );
}
