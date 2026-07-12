export interface User {
  id: string;
  email: string;
  displayName: string;
}

export interface BigFiveScores {
  openness: number;
  conscientiousness: number;
  extraversion: number;
  agreeableness: number;
  neuroticism: number;
}

export interface TasteProfile {
  userId: string;
  personality: BigFiveScores;
  favoriteCuisines: string[];
  dislikedFoods: string[];
  allergies: string[];
  dietaryRestrictions: string[];
  healthGoals: string[];
  budgetMin: number;
  budgetMax: number;
  dineIn: boolean;
  delivery: boolean;
  quickService: boolean;
}

export type QuizQuestionType =
  | "likert"
  | "cuisine-multi"
  | "text-multi"
  | "boolean"
  | "budget"
  | "slider";

export interface QuizQuestion {
  id: string;
  step: number;
  category: "personality" | "preferences" | "budget" | "goals";
  trait?: keyof BigFiveScores;
  type: QuizQuestionType;
  text: string;
  options?: string[];
  min?: number;
  max?: number;
  labels?: { min: string; max: string };
}

export interface QuizAnswer {
  questionId: string;
  value: string | string[] | number | boolean;
}

export interface Restaurant {
  id: string;
  googlePlaceId: string;
  name: string;
  address: string;
  cuisineType: string;
  priceLevel: number;
  rating: number;
  photoUrl?: string;
  lat: number;
  lng: number;
}

export type RecommendationStatus = "shown" | "dismissed" | "accepted";

export interface Recommendation extends Restaurant {
  recommendationId: string;
  userId: string;
  score: number;
  reason: string;
  recommendedAt: string;
  expiresAt: string;
  status: RecommendationStatus;
  feedback?: RecommendationFeedback;
}

export interface RecommendationFeedback {
  liked: boolean;
  disliked: boolean;
  saved: boolean;
  rating: number | null;
  notes: string;
}
