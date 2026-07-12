"use client";

import { useAuth } from "@/components/providers/auth-provider";
import { useTasteProfile } from "@/hooks/useTasteProfile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { User, Brain, DollarSign, Heart, AlertCircle } from "lucide-react";

export default function ProfilePage() {
  const { user } = useAuth();
  const { profile, loaded } = useTasteProfile();

  if (!loaded) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="mb-4 h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const traits = [
    { label: "Adventurous", value: profile.personality.openness },
    { label: "Health-conscious", value: profile.personality.conscientiousness },
    { label: "Social diner", value: profile.personality.extraversion },
    { label: "Comfort seeker", value: profile.personality.agreeableness },
    { label: "Texture sensitive", value: profile.personality.neuroticism },
  ];

  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 flex items-center gap-2 text-2xl font-bold">
        <User className="h-6 w-6" />
        Your profile
      </h1>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{(user?.user_metadata?.full_name as string) ?? user?.email ?? "Diner"}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Badge variant={profile.dineIn ? "default" : "outline"}>Dine-in</Badge>
            <Badge variant={profile.quickService ? "default" : "outline"}>Quick & casual</Badge>
            <Badge variant={profile.delivery ? "default" : "outline"}>Delivery OK</Badge>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            Taste personality
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {traits.map((trait) => (
            <div key={trait.label}>
              <div className="mb-1 flex justify-between text-sm">
                <span>{trait.label}</span>
                <span className="text-muted-foreground">{Math.round((trait.value + 1) * 50)}%</span>
              </div>
              <Progress value={(trait.value + 1) * 50} />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-primary" />
            Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="mb-2 text-sm font-medium">Favorite cuisines</p>
            <div className="flex flex-wrap gap-2">
              {profile.favoriteCuisines.length > 0 ? (
                profile.favoriteCuisines.map((c) => <Badge key={c}>{c}</Badge>)
              ) : (
                <span className="text-sm text-muted-foreground">Not set</span>
              )}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium">Dietary restrictions</p>
            <div className="flex flex-wrap gap-2">
              {profile.dietaryRestrictions.length > 0 ? (
                profile.dietaryRestrictions.map((c) => <Badge variant="outline" key={c}>{c}</Badge>)
              ) : (
                <span className="text-sm text-muted-foreground">None</span>
              )}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium">Health goals</p>
            <div className="flex flex-wrap gap-2">
              {profile.healthGoals.length > 0 ? (
                profile.healthGoals.map((c) => <Badge variant="secondary" key={c}>{c}</Badge>)
              ) : (
                <span className="text-sm text-muted-foreground">None</span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-primary" />
            Budget
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-semibold">
            ${profile.budgetMin} - ${profile.budgetMax}
          </p>
          <p className="text-sm text-muted-foreground">Per person per meal</p>
        </CardContent>
      </Card>

      {profile.allergies.length > 0 && (
        <Card className="mb-6 border-destructive/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              Allergies
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {profile.allergies.map((a) => (
                <Badge variant="destructive" key={a}>
                  {a}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-3">
        <Link
          href="/onboarding/quiz"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Retake quiz
        </Link>
      </div>
    </div>
  );
}
