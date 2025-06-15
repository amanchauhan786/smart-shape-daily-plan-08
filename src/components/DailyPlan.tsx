
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FitnessPlan, UserProfile } from "@/types/fitness";
import { Dumbbell, Utensils, Clock, Target, Flame, Activity } from "lucide-react";
import WorkoutSection from "@/components/WorkoutSection";
import MealSection from "@/components/MealSection";
import NutritionSummary from "@/components/NutritionSummary";

interface DailyPlanProps {
  plan: FitnessPlan;
  userProfile: UserProfile;
}

const DailyPlan = ({ plan, userProfile }: DailyPlanProps) => {
  const totalMealCalories = 
    plan.mealPlan.breakfast.calories +
    plan.mealPlan.lunch.calories +
    plan.mealPlan.dinner.calories +
    plan.mealPlan.snacks.reduce((sum, snack) => sum + snack.calories, 0);

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Daily Calories</CardTitle>
            <Flame className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{plan.calorieTarget}</div>
            <p className="text-xs text-muted-foreground">Target intake</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Meal Calories</CardTitle>
            <Utensils className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalMealCalories}</div>
            <p className="text-xs text-muted-foreground">From meals</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Workout Duration</CardTitle>
            <Clock className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userProfile.workoutDuration}</div>
            <p className="text-xs text-muted-foreground">Minutes</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Goal</CardTitle>
            <Target className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-sm font-bold capitalize">
              {userProfile.goal.replace('_', ' ')}
            </div>
            <p className="text-xs text-muted-foreground">Primary focus</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="workout" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="workout" className="flex items-center gap-2">
            <Dumbbell className="w-4 h-4" />
            Workout Plan
          </TabsTrigger>
          <TabsTrigger value="nutrition" className="flex items-center gap-2">
            <Utensils className="w-4 h-4" />
            Meal Plan
          </TabsTrigger>
          <TabsTrigger value="summary" className="flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Summary
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="workout" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Dumbbell className="w-6 h-6 text-blue-600" />
                Today's Workout
              </CardTitle>
              <CardDescription>
                {userProfile.equipment && userProfile.equipment.length > 0 
                  ? `Equipment-based workout using: ${userProfile.equipment.join(', ')}`
                  : 'Bodyweight workout - no equipment needed'
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              <WorkoutSection workoutPlan={plan.workoutPlan} />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="nutrition" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Utensils className="w-6 h-6 text-green-600" />
                Today's Meals
              </CardTitle>
              <CardDescription>
                Customized meal plan for your {userProfile.goal.replace('_', ' ')} goal
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MealSection mealPlan={plan.mealPlan} />
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="summary" className="space-y-6">
          <NutritionSummary plan={plan} userProfile={userProfile} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DailyPlan;
