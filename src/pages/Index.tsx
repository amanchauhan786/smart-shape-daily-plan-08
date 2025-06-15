
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dumbbell, Utensils, Calendar, Download } from "lucide-react";
import UserProfileForm from "@/components/UserProfileForm";
import DailyPlan from "@/components/DailyPlan";
import { UserProfile, FitnessPlan } from "@/types/fitness";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { PDFService } from "@/services/pdfService";

const Index = () => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [currentPlan, setCurrentPlan] = useState<FitnessPlan | null>(null);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const handleProfileSubmit = async (profile: UserProfile) => {
    setUserProfile(profile);
    setIsGeneratingPlan(true);
    
    // Use AI plan generation with Gemini
    try {
      const plan = await generateFitnessPlan(profile);
      setCurrentPlan(plan);
    } catch (error) {
      console.error("Error generating plan:", error);
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  const generateFitnessPlan = async (profile: UserProfile): Promise<FitnessPlan> => {
    const genAI = new GoogleGenerativeAI("AIzaSyCW0E6KFFc2VuKcJSlQjh1p-ANj71_6rBA");
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Create detailed prompt with ALL user information
    const prompt = `
You are a professional fitness trainer and nutritionist. Create a comprehensive, personalized fitness and meal plan based on the following detailed user profile:

PERSONAL INFORMATION:
- Name: ${profile.name}
- Age: ${profile.age} years old
- Gender: ${profile.gender}
- Height: ${profile.height} cm
- Weight: ${profile.weight} kg
- BMI: ${(profile.weight / ((profile.height / 100) ** 2)).toFixed(1)}

FITNESS PROFILE:
- Current Activity Level: ${profile.activityLevel.replace('_', ' ')}
- Primary Goal: ${profile.goal.replace('_', ' ')}
- Preferred Workout Duration: ${profile.workoutDuration} minutes per session
- Workout Frequency: ${profile.workoutFrequency} days per week
- Available Equipment: ${profile.equipment?.length ? profile.equipment.join(', ') : 'No equipment available (bodyweight exercises only)'}

DIETARY INFORMATION:
- Dietary Restrictions: ${profile.dietaryRestrictions?.length ? profile.dietaryRestrictions.join(', ') : 'No dietary restrictions'}
- Medical Conditions: ${profile.medicalConditions?.length ? profile.medicalConditions.join(', ') : 'No medical conditions reported'}

INSTRUCTIONS:
1. Calculate accurate calorie needs based on their BMR, activity level, and goal
2. Design workouts that match their equipment availability and fitness level
3. Create meals that respect their dietary restrictions and support their goal
4. Ensure all recommendations are safe and appropriate for their age and condition
5. Provide specific, actionable guidance

Please provide a detailed response in VALID JSON format with this EXACT structure:
{
  "calorieTarget": number,
  "workoutPlan": {
    "warmup": [{"exercise": "string", "duration": "string", "description": "string"}],
    "mainWorkout": [{"exercise": "string", "sets": number, "reps": "string", "rest": "string", "description": "string"}],
    "cooldown": [{"exercise": "string", "duration": "string", "description": "string"}]
  },
  "mealPlan": {
    "breakfast": {"name": "string", "calories": number, "protein": number, "carbs": number, "fat": number, "ingredients": ["string"], "instructions": "string"},
    "lunch": {"name": "string", "calories": number, "protein": number, "carbs": number, "fat": number, "ingredients": ["string"], "instructions": "string"},
    "dinner": {"name": "string", "calories": number, "protein": number, "carbs": number, "fat": number, "ingredients": ["string"], "instructions": "string"},
    "snacks": [{"name": "string", "calories": number, "protein": number, "carbs": number, "fat": number, "ingredients": ["string"]}]
  }
}

IMPORTANT: 
- Ensure calories from all meals add up close to the target
- Adjust protein intake based on their goal (higher for muscle building)
- Consider their activity level for carb timing
- Respect all dietary restrictions completely
- Make workouts challenging but appropriate for their fitness level
`;

    try {
      console.log("Generating AI plan for user:", profile.name);
      console.log("User details being sent to AI:", {
        age: profile.age,
        gender: profile.gender,
        goal: profile.goal,
        activityLevel: profile.activityLevel,
        equipment: profile.equipment,
        dietaryRestrictions: profile.dietaryRestrictions,
        workoutPreferences: {
          duration: profile.workoutDuration,
          frequency: profile.workoutFrequency
        }
      });

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      console.log("AI Response received:", text.substring(0, 200) + "...");
      
      // Extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("No valid JSON found in response");
      }
      
      const aiPlan = JSON.parse(jsonMatch[0]);
      console.log("AI Plan parsed successfully:", {
        calorieTarget: aiPlan.calorieTarget,
        workoutExercises: aiPlan.workoutPlan.mainWorkout.length,
        mealsIncluded: Object.keys(aiPlan.mealPlan).length
      });
      
      return {
        id: Date.now().toString(),
        userId: "user-1",
        date: new Date().toISOString().split('T')[0],
        calorieTarget: aiPlan.calorieTarget,
        workoutPlan: aiPlan.workoutPlan,
        mealPlan: aiPlan.mealPlan,
        createdAt: new Date().toISOString()
      };
    } catch (error) {
      console.error("AI generation failed, falling back to calculated plan:", error);
      // Fallback to calculated plan if AI fails
      return {
        id: Date.now().toString(),
        userId: "user-1",
        date: new Date().toISOString().split('T')[0],
        calorieTarget: calculateCalorieTarget(profile),
        workoutPlan: generateWorkoutPlan(profile),
        mealPlan: generateMealPlan(profile),
        createdAt: new Date().toISOString()
      };
    }
  };

  const calculateCalorieTarget = (profile: UserProfile): number => {
    let bmr: number;
    
    // Calculate BMR using Mifflin-St Jeor Equation
    if (profile.gender === 'male') {
      bmr = 88.362 + (13.397 * profile.weight) + (4.799 * profile.height) - (5.677 * profile.age);
    } else {
      bmr = 447.593 + (9.247 * profile.weight) + (3.098 * profile.height) - (4.330 * profile.age);
    }
    
    // Activity level multipliers
    const activityMultipliers = {
      sedentary: 1.2,
      lightly_active: 1.375,
      moderately_active: 1.55,
      very_active: 1.725,
      extremely_active: 1.9
    };
    
    const tdee = bmr * activityMultipliers[profile.activityLevel];
    
    // Adjust based on goal
    switch (profile.goal) {
      case 'lose_weight':
        return Math.round(tdee - 500); // 500 calorie deficit
      case 'gain_weight':
        return Math.round(tdee + 500); // 500 calorie surplus
      default:
        return Math.round(tdee); // Maintenance
    }
  };

  const generateWorkoutPlan = (profile: UserProfile) => {
    const hasEquipment = profile.equipment && profile.equipment.length > 0;
    
    if (hasEquipment) {
      return {
        warmup: [
          { exercise: "Dynamic Stretching", duration: "5 minutes", description: "Arm circles, leg swings, torso twists" },
          { exercise: "Light Cardio", duration: "5 minutes", description: "Marching in place or light jogging" }
        ],
        mainWorkout: [
          { exercise: "Dumbbell Squats", sets: 3, reps: "12-15", rest: "60 seconds", description: "Hold dumbbells at shoulders, squat down keeping chest up" },
          { exercise: "Dumbbell Bench Press", sets: 3, reps: "10-12", rest: "90 seconds", description: "Lie on bench, press dumbbells up from chest level" },
          { exercise: "Dumbbell Rows", sets: 3, reps: "12-15", rest: "60 seconds", description: "Bend over, pull dumbbells to chest, squeeze shoulder blades" },
          { exercise: "Dumbbell Shoulder Press", sets: 3, reps: "10-12", rest: "60 seconds", description: "Press dumbbells overhead from shoulder level" }
        ],
        cooldown: [
          { exercise: "Static Stretching", duration: "10 minutes", description: "Hold each stretch for 30 seconds" },
          { exercise: "Deep Breathing", duration: "5 minutes", description: "Relax and focus on breathing" }
        ]
      };
    } else {
      return {
        warmup: [
          { exercise: "Jumping Jacks", duration: "2 minutes", description: "Full body warm-up exercise" },
          { exercise: "Arm Circles", duration: "1 minute", description: "Forward and backward arm circles" },
          { exercise: "Leg Swings", duration: "2 minutes", description: "Front to back and side to side" }
        ],
        mainWorkout: [
          { exercise: "Push-ups", sets: 3, reps: "10-15", rest: "60 seconds", description: "Modified on knees if needed" },
          { exercise: "Bodyweight Squats", sets: 3, reps: "15-20", rest: "45 seconds", description: "Keep chest up, weight on heels" },
          { exercise: "Plank", sets: 3, duration: "30-60 seconds", rest: "60 seconds", description: "Hold straight line from head to heels" },
          { exercise: "Lunges", sets: 3, reps: "10 each leg", rest: "60 seconds", description: "Step forward, lower back knee toward ground" },
          { exercise: "Mountain Climbers", sets: 3, reps: "20 total", rest: "60 seconds", description: "Quick alternating knee drives in plank position" }
        ],
        cooldown: [
          { exercise: "Static Stretching", duration: "10 minutes", description: "Focus on worked muscle groups" },
          { exercise: "Child's Pose", duration: "2 minutes", description: "Kneel and sit back on heels, arms extended forward" }
        ]
      };
    }
  };

  const generateMealPlan = (profile: UserProfile) => {
    const isVegetarian = profile.dietaryRestrictions?.includes('vegetarian');
    const isVegan = profile.dietaryRestrictions?.includes('vegan');
    
    if (isVegan) {
      return {
        breakfast: {
          name: "Vegan Protein Smoothie Bowl",
          calories: 450,
          protein: 25,
          carbs: 55,
          fat: 15,
          ingredients: ["1 cup oat milk", "1 scoop plant protein powder", "1 banana", "1 tbsp almond butter", "1 tbsp chia seeds", "Mixed berries"],
          instructions: "Blend oat milk, protein powder, banana, and almond butter. Pour into bowl, top with chia seeds and berries."
        },
        lunch: {
          name: "Quinoa Buddha Bowl",
          calories: 520,
          protein: 18,
          carbs: 65,
          fat: 20,
          ingredients: ["1 cup cooked quinoa", "1 cup roasted chickpeas", "Mixed vegetables", "2 tbsp tahini dressing", "1/4 avocado"],
          instructions: "Combine quinoa, chickpeas, and vegetables in bowl. Drizzle with tahini dressing and top with avocado."
        },
        dinner: {
          name: "Lentil Curry with Brown Rice",
          calories: 480,
          protein: 20,
          carbs: 70,
          fat: 12,
          ingredients: ["1 cup cooked lentils", "1 cup brown rice", "Coconut curry sauce", "Mixed vegetables", "Fresh cilantro"],
          instructions: "Serve lentil curry over brown rice. Garnish with fresh cilantro."
        },
        snacks: [
          {
            name: "Hummus with Vegetables",
            calories: 150,
            protein: 6,
            carbs: 15,
            fat: 8,
            ingredients: ["1/4 cup hummus", "Carrot and cucumber sticks"]
          }
        ]
      };
    } else if (isVegetarian) {
      return {
        breakfast: {
          name: "Greek Yogurt Parfait",
          calories: 400,
          protein: 25,
          carbs: 45,
          fat: 12,
          ingredients: ["1 cup Greek yogurt", "1/2 cup mixed berries", "1/4 cup granola", "1 tbsp honey", "1 tbsp chopped nuts"],
          instructions: "Layer yogurt, berries, and granola in a bowl. Drizzle with honey and top with nuts."
        },
        lunch: {
          name: "Caprese Sandwich with Side Salad",
          calories: 520,
          protein: 22,
          carbs: 55,
          fat: 25,
          ingredients: ["2 slices whole grain bread", "Fresh mozzarella", "Tomato slices", "Fresh basil", "Olive oil", "Mixed green salad"],
          instructions: "Layer mozzarella, tomato, and basil on bread. Drizzle with olive oil. Serve with side salad."
        },
        dinner: {
          name: "Vegetable Stir-fry with Tofu",
          calories: 450,
          protein: 20,
          carbs: 50,
          fat: 18,
          ingredients: ["6 oz firm tofu", "Mixed vegetables", "2 tbsp olive oil", "1 cup brown rice", "Soy sauce", "Ginger", "Garlic"],
          instructions: "Stir-fry tofu and vegetables with oil, soy sauce, ginger, and garlic. Serve over brown rice."
        },
        snacks: [
          {
            name: "Apple with Almond Butter",
            calories: 180,
            protein: 4,
            carbs: 20,
            fat: 10,
            ingredients: ["1 medium apple", "2 tbsp almond butter"]
          }
        ]
      };
    } else {
      return {
        breakfast: {
          name: "Protein-Packed Scrambled Eggs",
          calories: 420,
          protein: 28,
          carbs: 35,
          fat: 18,
          ingredients: ["3 large eggs", "2 slices whole grain toast", "1/2 avocado", "1 cup spinach", "1 tbsp olive oil"],
          instructions: "Scramble eggs with spinach in olive oil. Serve with toast and sliced avocado."
        },
        lunch: {
          name: "Grilled Chicken Salad",
          calories: 480,
          protein: 35,
          carbs: 25,
          fat: 25,
          ingredients: ["6 oz grilled chicken breast", "Mixed greens", "Cherry tomatoes", "Cucumber", "1/4 avocado", "2 tbsp olive oil vinaigrette"],
          instructions: "Slice grilled chicken and serve over mixed greens with vegetables and dressing."
        },
        dinner: {
          name: "Baked Salmon with Sweet Potato",
          calories: 520,
          protein: 32,
          carbs: 45,
          fat: 22,
          ingredients: ["6 oz salmon fillet", "1 medium roasted sweet potato", "Steamed broccoli", "1 tbsp olive oil", "Lemon", "Herbs"],
          instructions: "Bake salmon with lemon and herbs. Serve with roasted sweet potato and steamed broccoli."
        },
        snacks: [
          {
            name: "Greek Yogurt with Berries",
            calories: 150,
            protein: 15,
            carbs: 18,
            fat: 2,
            ingredients: ["1/2 cup Greek yogurt", "1/2 cup mixed berries"]
          }
        ]
      };
    }
  };

  const handleDownloadPDF = async () => {
    if (!currentPlan || !userProfile) return;
    
    setIsGeneratingPDF(true);
    try {
      await PDFService.generateFitnessPlanPDF(currentPlan, userProfile);
    } catch (error) {
      console.error("Error generating PDF:", error);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  if (!userProfile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Smart Gym Assistant</h1>
            <p className="text-xl text-gray-600">Get your personalized fitness and meal plan powered by AI</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="text-center">
                <Dumbbell className="w-12 h-12 mx-auto text-blue-600 mb-2" />
                <CardTitle>Custom Workouts</CardTitle>
                <CardDescription>Tailored exercises based on your equipment and goals</CardDescription>
              </CardHeader>
            </Card>
            
            <Card>
              <CardHeader className="text-center">
                <Utensils className="w-12 h-12 mx-auto text-green-600 mb-2" />
                <CardTitle>Meal Planning</CardTitle>
                <CardDescription>Balanced nutrition adapted to your dietary preferences</CardDescription>
              </CardHeader>
            </Card>
            
            <Card>
              <CardHeader className="text-center">
                <Calendar className="w-12 h-12 mx-auto text-purple-600 mb-2" />
                <CardTitle>Daily Schedule</CardTitle>
                <CardDescription>Organized plan with timing and detailed instructions</CardDescription>
              </CardHeader>
            </Card>
          </div>
          
          <UserProfileForm onSubmit={handleProfileSubmit} />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Your Daily Plan</h1>
            <p className="text-gray-600">Personalized for {userProfile.name}</p>
          </div>
          
          <div className="flex gap-4">
            <Button 
              variant="outline" 
              onClick={() => setUserProfile(null)}
            >
              Edit Profile
            </Button>
            {currentPlan && (
              <Button 
                className="flex items-center gap-2"
                onClick={handleDownloadPDF}
                disabled={isGeneratingPDF}
              >
                <Download className="w-4 h-4" />
                {isGeneratingPDF ? 'Generating PDF...' : 'Download PDF'}
              </Button>
            )}
          </div>
        </div>

        {isGeneratingPlan ? (
          <Card>
            <CardContent className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-lg">AI is creating your personalized plan...</p>
                <p className="text-sm text-gray-600 mt-2">This may take a few moments</p>
              </div>
            </CardContent>
          </Card>
        ) : currentPlan ? (
          <DailyPlan plan={currentPlan} userProfile={userProfile} />
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <p className="text-lg text-gray-600">Failed to generate plan. Please try again.</p>
              <Button 
                className="mt-4" 
                onClick={() => handleProfileSubmit(userProfile)}
              >
                Retry
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Index;
