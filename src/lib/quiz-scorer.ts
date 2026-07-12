import { QuizAnswer, TasteProfile } from "./types";

export function computeTasteProfile(
  userId: string,
  answers: QuizAnswer[]
): TasteProfile {
  const get = (id: string) => answers.find((a) => a.questionId === id)?.value;

  const likert = (id: string): number => {
    const value = get(id);
    const num = typeof value === "string" ? parseInt(value, 10) : 0;
    // 1..5 -> -1..1
    return (num - 3) / 2;
  };

  const stringArray = (id: string): string[] => {
    const value = get(id);
    const arr = Array.isArray(value) ? value.filter((v) => typeof v === "string") : [];
    return arr.filter((v) => v !== "None");
  };

  const budgetMax = typeof get("budget") === "number" ? (get("budget") as number) : 40;
  const quickService = get("restaurant-style") === true;

  return {
    userId,
    personality: {
      openness: likert("openness"),
      conscientiousness: likert("conscientiousness"),
      extraversion: likert("extraversion"),
      agreeableness: likert("agreeableness"),
      neuroticism: likert("neuroticism"),
    },
    favoriteCuisines: stringArray("favorite-cuisines"),
    dislikedFoods: stringArray("disliked-foods"),
    allergies: stringArray("allergies"),
    dietaryRestrictions: stringArray("dietary-restrictions"),
    healthGoals: stringArray("health-goals"),
    budgetMin: Math.max(5, budgetMax - 25),
    budgetMax,
    dineIn: !quickService,
    delivery: true,
    quickService,
  };
}
