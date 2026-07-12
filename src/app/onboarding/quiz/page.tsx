"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { quizQuestions } from "@/lib/mock-data";
import { computeTasteProfile } from "@/lib/quiz-scorer";
import { useTasteProfile } from "@/hooks/useTasteProfile";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { QuizAnswer } from "@/lib/types";
import { ChevronLeft, ChevronRight, UtensilsCrossed } from "lucide-react";

export default function QuizPage() {
  const router = useRouter();
  const { setProfile } = useTasteProfile();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const question = quizQuestions[step];
  const currentAnswer = answers.find((a) => a.questionId === question.id)?.value;
  const progress = Math.round(((step + 1) / quizQuestions.length) * 100);

  function updateAnswer(value: QuizAnswer["value"]) {
    setAnswers((prev) => {
      const next = prev.filter((a) => a.questionId !== question.id);
      next.push({ questionId: question.id, value });
      return next;
    });
  }

  function toggleMulti(value: string) {
    const current = Array.isArray(currentAnswer) ? (currentAnswer as string[]) : [];

    if (value === "None") {
      // Toggling None: if already selected, clear all; otherwise select only None.
      const next = current.includes("None") ? [] : ["None"];
      updateAnswer(next);
      return;
    }

    // Selecting a real option clears None and toggles the option.
    let next = current.filter((v) => v !== "None");
    next = next.includes(value) ? next.filter((v) => v !== value) : [...next, value];
    updateAnswer(next);
  }

  function handleNext() {
    if (step < quizQuestions.length - 1) {
      setStep((s) => s + 1);
    } else {
      handleSubmit();
    }
  }

  async function handleSubmit() {
    setIsSubmitting(true);
    const supabase = createClient();
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;

    if (!userId) {
      toast.error("You must be logged in to save your quiz.");
      setIsSubmitting(false);
      return;
    }

    const profile = computeTasteProfile(userId, answers);

    const answerRows = answers.map((a) => ({
      user_id: userId,
      question_key: a.questionId,
      answer_value: a.value,
    }));

    const { error: answersError } = await supabase
      .from("quiz_answers")
      .insert(answerRows);

    if (answersError) {
      toast.error("Could not save quiz answers.");
      setIsSubmitting(false);
      return;
    }

    await setProfile(profile);

    // Clear old recommendations so the dashboard generates a fresh list.
    await supabase.from("recommendations").delete().eq("user_id", userId);

    toast.success("Taste profile created!");
    router.push("/dashboard");
  }

  const isAnswered =
    currentAnswer !== undefined &&
    !(Array.isArray(currentAnswer) && currentAnswer.length === 0 && question.type !== "text-multi");

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-3">
        <UtensilsCrossed className="h-6 w-6 text-primary" />
        <h1 className="text-xl font-bold">Taste Quiz</h1>
      </div>

      <Progress value={progress} className="mb-6" />

      <Card>
        <CardHeader>
          <CardDescription>
            Question {step + 1} of {quizQuestions.length}
          </CardDescription>
          <CardTitle className="text-xl leading-relaxed">{question.text}</CardTitle>
        </CardHeader>
        <CardContent>
          {question.type === "likert" && (
            <div className="space-y-4">
              <Slider
                value={[typeof currentAnswer === "string" ? parseInt(currentAnswer, 10) : 3]}
                min={1}
                max={5}
                step={1}
                onValueChange={(v) => updateAnswer(String(Array.isArray(v) ? v[0] : v))}
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Strongly disagree</span>
                <span>Strongly agree</span>
              </div>
              <div className="text-center text-2xl font-semibold">
                {typeof currentAnswer === "string" ? currentAnswer : "3"}
              </div>
            </div>
          )}

          {(question.type === "cuisine-multi" || question.type === "text-multi") && (
            <div className="flex flex-wrap gap-2">
              {question.options?.map((option) => {
                const selected =
                  Array.isArray(currentAnswer) && (currentAnswer as string[]).includes(option);
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => toggleMulti(option)}
                    className="focus:outline-none"
                  >
                    <Badge
                      variant={selected ? "default" : "outline"}
                      className="cursor-pointer px-3 py-1.5 text-sm"
                    >
                      {option}
                    </Badge>
                  </button>
                );
              })}
            </div>
          )}

          {question.type === "budget" && (
            <div className="space-y-4">
              <Slider
                value={[typeof currentAnswer === "number" ? (currentAnswer as number) : 30]}
                min={5}
                max={100}
                step={5}
                onValueChange={(v) => updateAnswer(Array.isArray(v) ? v[0] : v)}
              />
              <p className="text-center text-2xl font-semibold">
                ${typeof currentAnswer === "number" ? currentAnswer : 30}
              </p>
              <p className="text-center text-sm text-muted-foreground">Per person</p>
            </div>
          )}

          {question.type === "boolean" && (
            <div className="flex items-center space-x-3">
              <Switch
                id={question.id}
                checked={currentAnswer === true}
                onCheckedChange={(checked) => updateAnswer(checked)}
              />
              <Label htmlFor={question.id}>
                {currentAnswer === true ? "Yes, quick & casual" : "No, sit-down dining"}
              </Label>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0 || isSubmitting}
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <Button onClick={handleNext} disabled={isSubmitting || !isAnswered}>
            {step === quizQuestions.length - 1 ? (
              isSubmitting ? (
                "Saving..."
              ) : (
                "Finish"
              )
            ) : (
              <>
                Next
                <ChevronRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
