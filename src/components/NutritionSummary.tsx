
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { FitnessPlan, UserProfile } from "@/types/fitness";
import { TrendingUp, Target, Activity, Utensils } from "lucide-react";

interface NutritionSummaryProps {
  plan: FitnessPlan;
  userProfile: UserProfile;
}

const NutritionSummary = ({ plan, userProfile }: NutritionSummaryProps) => {
  const totalProtein = 
    plan.mealPlan.breakfast.protein +
    plan.mealPlan.lunch.protein +
    plan.mealPlan.dinner.protein +
    plan.mealPlan.snacks.reduce((sum, snack) => sum + snack.protein, 0);

  const totalCarbs = 
    plan.mealPlan.breakfast.carbs +
    plan.mealPlan.lunch.carbs +
    plan.mealPlan.dinner.carbs +
    plan.mealPlan.snacks.reduce((sum, snack) => sum + snack.carbs, 0);

  const totalFat = 
    plan.mealPlan.breakfast.fat +
    plan.mealPlan.lunch.fat +
    plan.mealPlan.dinner.fat +
    plan.mealPlan.snacks.reduce((sum, snack) => sum + snack.fat, 0);

  const totalCalories = 
    plan.mealPlan.breakfast.calories +
    plan.mealPlan.lunch.calories +
    plan.mealPlan.dinner.calories +
    plan.mealPlan.snacks.reduce((sum, snack) => sum + snack.calories, 0);

  const calorieProgress = (totalCalories / plan.calorieTarget) * 100;

  // Calculate ideal macro percentages based on goal
  let idealProtein: number, idealCarbs: number, idealFat: number;
  
  switch (userProfile.goal) {
    case 'build_muscle':
      idealProtein = 35; idealCarbs = 40; idealFat = 25;
      break;
    case 'lose_weight':
      idealProtein = 40; idealCarbs = 30; idealFat = 30;
      break;
    default:
      idealProtein = 30; idealCarbs = 45; idealFat = 25;
  }

  const currentProteinPct = Math.round((totalProtein * 4 / totalCalories) * 100);
  const currentCarbsPct = Math.round((totalCarbs * 4 / totalCalories) * 100);
  const currentFatPct = Math.round((totalFat * 9 / totalCalories) * 100);

  return (
    <div className="grid gap-6">
      {/* Daily Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-blue-600" />
            Daily Overview
          </CardTitle>
          <CardDescription>Your complete nutrition and fitness summary</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-4">Calorie Progress</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Consumed</span>
                  <span>{totalCalories} / {plan.calorieTarget} cal</span>
                </div>
                <Progress value={Math.min(calorieProgress, 100)} className="h-3" />
                <p className="text-xs text-gray-600">
                  {calorieProgress > 100 
                    ? `${Math.round(calorieProgress - 100)}% over target` 
                    : `${Math.round(100 - calorieProgress)}% remaining`
                  }
                </p>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Workout Summary</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Duration:</span>
                  <span>{userProfile.workoutDuration} minutes</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Exercises:</span>
                  <span>{plan.workoutPlan.mainWorkout.length} main</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Equipment:</span>
                  <span>{userProfile.equipment?.length ? 'Yes' : 'Bodyweight'}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Macronutrient Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Utensils className="w-6 h-6 text-green-600" />
            Macronutrient Breakdown
          </CardTitle>
          <CardDescription>Your daily macro distribution vs. ideal targets</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{totalProtein}g</div>
                <div className="text-sm font-medium">Protein</div>
                <div className="text-xs text-gray-600 mt-1">
                  {currentProteinPct}% (target: {idealProtein}%)
                </div>
                <Progress 
                  value={(currentProteinPct / idealProtein) * 100} 
                  className="h-2 mt-2" 
                />
              </div>
              
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-orange-600">{totalCarbs}g</div>
                <div className="text-sm font-medium">Carbohydrates</div>
                <div className="text-xs text-gray-600 mt-1">
                  {currentCarbsPct}% (target: {idealCarbs}%)
                </div>
                <Progress 
                  value={(currentCarbsPct / idealCarbs) * 100} 
                  className="h-2 mt-2" 
                />
              </div>
              
              <div className="text-center p-4 border rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{totalFat}g</div>
                <div className="text-sm font-medium">Fat</div>
                <div className="text-xs text-gray-600 mt-1">
                  {currentFatPct}% (target: {idealFat}%)
                </div>
                <Progress 
                  value={(currentFatPct / idealFat) * 100} 
                  className="h-2 mt-2" 
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personalized Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-6 h-6 text-purple-600" />
            Personalized Tips
          </CardTitle>
          <CardDescription>AI-generated recommendations based on your profile</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {userProfile.goal === 'lose_weight' && (
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm"><strong>Weight Loss Tip:</strong> You're in a calorie deficit which is great! Make sure to drink plenty of water and get adequate sleep to support your metabolism.</p>
              </div>
            )}
            
            {userProfile.goal === 'build_muscle' && (
              <div className="p-3 bg-green-50 rounded-lg">
                <p className="text-sm"><strong>Muscle Building Tip:</strong> Your protein intake looks good! Consider eating protein within 2 hours post-workout for optimal recovery.</p>
              </div>
            )}
            
            {(!userProfile.equipment || userProfile.equipment.length === 0) && (
              <div className="p-3 bg-orange-50 rounded-lg">
                <p className="text-sm"><strong>Bodyweight Training:</strong> Focus on progressive overload by increasing reps, sets, or trying more challenging variations of exercises.</p>
              </div>
            )}
            
            <div className="p-3 bg-purple-50 rounded-lg">
              <p className="text-sm"><strong>Hydration:</strong> Aim for at least 8-10 glasses of water today, especially important for your {userProfile.activityLevel.replace('_', ' ')} lifestyle.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default NutritionSummary;
