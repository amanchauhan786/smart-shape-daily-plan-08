
export interface UserProfile {
  name: string;
  age: number;
  gender: 'male' | 'female';
  height: number; // in cm
  weight: number; // in kg
  activityLevel: 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active' | 'extremely_active';
  goal: 'lose_weight' | 'maintain_weight' | 'gain_weight' | 'build_muscle';
  equipment?: string[];
  dietaryRestrictions?: string[];
  foodPreference: 'vegetarian' | 'non_vegetarian' | 'vegan';
  medicalConditions?: string[];
  workoutDuration: number; // in minutes
  workoutFrequency: number; // days per week
}

export interface Exercise {
  exercise: string;
  sets?: number;
  reps?: string;
  duration?: string;
  rest?: string;
  description: string;
}

export interface WorkoutPlan {
  warmup: Exercise[];
  mainWorkout: Exercise[];
  cooldown: Exercise[];
}

export interface Meal {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  ingredients: string[];
  instructions?: string;
}

export interface MealPlan {
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
  snacks: Meal[];
}

export interface FitnessPlan {
  id: string;
  userId: string;
  date: string;
  calorieTarget: number;
  workoutPlan: WorkoutPlan;
  mealPlan: MealPlan;
  createdAt: string;
}
