import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Brain, Utensils, Sparkles, Heart } from "lucide-react";

export default function HomePage() {
  return (
    <div className="container mx-auto flex flex-col items-center px-4 py-16 text-center sm:px-6 lg:px-8">
      <div className="max-w-3xl space-y-6">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
          What should you eat today?
        </h1>
        <p className="text-lg text-muted-foreground sm:text-xl">
          Taste Match learns your personality and food preferences, then serves up
          restaurant recommendations that feel made just for you.
        </p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/onboarding/quiz" className={cn(buttonVariants({ size: "lg" }))}>
            Take the quiz
          </Link>
          <Link
            href="/dashboard"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
          >
            See your dashboard
          </Link>
        </div>
      </div>

      <div className="mt-16 grid w-full max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: Brain,
            title: "Personality quiz",
            description: "Answer simple questions about taste, lifestyle, and mood.",
          },
          {
            icon: Utensils,
            title: "Food profile",
            description: "We build a unique taste profile from your answers.",
          },
          {
            icon: Sparkles,
            title: "Daily picks",
            description: "Get fresh restaurant suggestions every day.",
          },
          {
            icon: Heart,
            title: "Learns from you",
            description: "Like, save, and rate to improve future recommendations.",
          },
        ].map((feature) => (
          <Card key={feature.title} className="text-left">
            <CardContent className="pt-6">
              <feature.icon className="mb-3 h-6 w-6 text-primary" />
              <h3 className="font-semibold">{feature.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{feature.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
