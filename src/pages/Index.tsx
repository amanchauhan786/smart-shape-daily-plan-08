import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dumbbell, Utensils, Calendar, Download, Zap, Target, Trophy, Clock, ArrowRight, Play, CheckCircle, Menu, X } from "lucide-react";
import UserProfileForm from "@/components/UserProfileForm";
import DailyPlan from "@/components/DailyPlan";
import Footer from "@/components/Footer";
import { UserProfile, FitnessPlan } from "@/types/fitness";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { PDFService } from "@/services/pdfService";

const Index = () => {
  const [currentStep, setCurrentStep] = useState<'landing' | 'form' | 'plan'>('landing');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [currentPlan, setCurrentPlan] = useState<FitnessPlan | null>(null);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const handleGetStarted = () => {
    setCurrentStep('form');
  };

  const handleProfileSubmit = async (profile: UserProfile) => {
    setUserProfile(profile);
    setCurrentStep('plan');
    setIsGeneratingPlan(true);
    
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
- Food Preference: ${profile.foodPreference.replace('_', ' ')} (STRICTLY FOLLOW THIS - NO MEAT IF VEGETARIAN, NO ANIMAL PRODUCTS IF VEGAN)
- Additional Dietary Restrictions: ${profile.dietaryRestrictions?.length ? profile.dietaryRestrictions.join(', ') : 'No additional dietary restrictions'}
- Medical Conditions: ${profile.medicalConditions?.length ? profile.medicalConditions.join(', ') : 'No medical conditions reported'}

INSTRUCTIONS:
1. Calculate accurate calorie needs based on their BMR, activity level, and goal
2. Design workouts that match their equipment availability and fitness level
3. Create meals that STRICTLY respect their food preference (${profile.foodPreference}) and dietary restrictions
4. For vegetarian: NO meat, fish, or poultry - use eggs, dairy, legumes, nuts for protein
5. For vegan: NO animal products at all - use plant-based proteins only
6. For non-vegetarian: Include lean meats, fish, eggs, and dairy
7. Ensure all recommendations are safe and appropriate for their age and condition
8. Provide specific, actionable guidance with proper portion sizes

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
- STRICTLY follow the food preference (${profile.foodPreference})
- Ensure calories from all meals add up close to the target
- Adjust protein intake based on their goal (higher for muscle building)
- Consider their activity level for carb timing
- Respect all dietary restrictions completely
- Make workouts challenging but appropriate for their fitness level
- Provide realistic portion sizes and cooking instructions
`;

    try {
      console.log("Generating AI plan for user:", profile.name, "with food preference:", profile.foodPreference);
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      console.log("AI Response received:", text.substring(0, 200) + "...");
      
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("No valid JSON found in response");
      }
      
      const aiPlan = JSON.parse(jsonMatch[0]);
      console.log("AI Plan parsed successfully:", aiPlan);
      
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
    
    if (profile.gender === 'male') {
      bmr = 88.362 + (13.397 * profile.weight) + (4.799 * profile.height) - (5.677 * profile.age);
    } else {
      bmr = 447.593 + (9.247 * profile.weight) + (3.098 * profile.height) - (4.330 * profile.age);
    }
    
    const activityMultipliers = {
      sedentary: 1.2,
      lightly_active: 1.375,
      moderately_active: 1.55,
      very_active: 1.725,
      extremely_active: 1.9
    };
    
    const tdee = bmr * activityMultipliers[profile.activityLevel];
    
    switch (profile.goal) {
      case 'lose_weight':
        return Math.round(tdee - 500);
      case 'gain_weight':
        return Math.round(tdee + 500);
      default:
        return Math.round(tdee);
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
    const isVegan = profile.foodPreference === 'vegan';
    const isVegetarian = profile.foodPreference === 'vegetarian' || isVegan;
    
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
          name: "Paneer Tikka with Quinoa",
          calories: 520,
          protein: 28,
          carbs: 55,
          fat: 18,
          ingredients: ["150g paneer cubes", "1 cup cooked quinoa", "Mixed bell peppers", "Yogurt marinade", "Indian spices"],
          instructions: "Marinate paneer in yogurt and spices. Grill with vegetables. Serve over quinoa."
        },
        dinner: {
          name: "Vegetable Dal with Roti",
          calories: 450,
          protein: 20,
          carbs: 65,
          fat: 12,
          ingredients: ["1 cup mixed dal", "2 whole wheat rotis", "Mixed vegetables", "Turmeric", "Cumin", "Fresh coriander"],
          instructions: "Cook dal with vegetables and spices. Serve hot with freshly made rotis."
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
          ingredients: ["150g grilled chicken breast", "Mixed greens", "Cherry tomatoes", "Cucumber", "1/4 avocado", "2 tbsp olive oil vinaigrette"],
          instructions: "Slice grilled chicken and serve over mixed greens with vegetables and dressing."
        },
        dinner: {
          name: "Baked Salmon with Sweet Potato",
          calories: 520,
          protein: 32,
          carbs: 45,
          fat: 22,
          ingredients: ["150g salmon fillet", "1 medium roasted sweet potato", "Steamed broccoli", "1 tbsp olive oil", "Lemon", "Herbs"],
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
      console.log("Starting PDF generation for mobile...");
      await PDFService.generateFitnessPlanPDF(currentPlan, userProfile);
      console.log("PDF generated successfully on mobile");
    } catch (error) {
      console.error("Error generating PDF on mobile:", error);
      // Show user-friendly error message
      alert("Unable to download PDF. Please try again or use a desktop browser for better compatibility.");
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  // Landing Page
  if (currentStep === 'landing') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 animate-fade-in">
        {/* Hero Section */}
        <div className="relative overflow-hidden min-h-screen flex items-center">
          <div className="absolute inset-0 bg-black/50"></div>
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: "url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80')"
            }}
          ></div>
          
          <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-20">
            <div className="text-center mb-8 sm:mb-12 lg:mb-16">
              <div className="flex flex-col items-center mb-6 sm:mb-8 animate-scale-in">
                <div className="bg-gradient-to-r from-orange-500 to-red-500 p-3 sm:p-4 rounded-full mb-4 shadow-glow">
                  <Dumbbell className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-white" />
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent leading-tight">
                  FitForge AI
                </h1>
              </div>
              
              <div className="space-y-4 sm:space-y-6 mb-8 sm:mb-12">
                <h2 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-white leading-tight px-2">
                  Transform Your Body with
                  <br className="hidden sm:block" />
                  <span className="text-gradient block sm:inline"> AI-Powered Fitness</span>
                </h2>
                <p className="text-base sm:text-lg lg:text-xl text-gray-200 max-w-3xl mx-auto leading-relaxed px-4">
                  Get personalized workout routines and meal plans designed by artificial intelligence 
                  to help you achieve your fitness goals faster than ever before.
                </p>
              </div>
              
              {/* CTA Button - Improved for mobile */}
              <div className="flex flex-col items-center gap-4 sm:gap-6 px-4">
                <Button 
                  size="lg"
                  onClick={handleGetStarted}
                  className="w-full max-w-md sm:w-auto bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white text-base sm:text-lg font-semibold px-6 sm:px-8 lg:px-12 py-4 sm:py-5 lg:py-6 rounded-full shadow-2xl hover:shadow-glow transition-all duration-300 transform hover:scale-105 animate-pulse min-h-[56px] sm:min-h-[64px] lg:min-h-[72px]"
                >
                  <Play className="w-5 h-5 sm:w-6 sm:h-6 mr-2 flex-shrink-0" />
                  <span className="truncate">Start Your Transformation Today</span>
                  <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 ml-2 flex-shrink-0" />
                </Button>
                <p className="text-gray-300 text-sm flex items-center">
                  <CheckCircle className="w-4 h-4 mr-2 text-green-400 flex-shrink-0" />
                  Free • No Credit Card Required
                </p>
              </div>
            </div>
            
            {/* Feature Highlights - Mobile optimized */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 mb-8 sm:mb-12 lg:mb-16 px-2 sm:px-4">
              <Card className="bg-white/10 backdrop-blur-lg border-white/20 hover:bg-white/20 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl">
                <CardHeader className="text-center pb-4 p-4 sm:p-6">
                  <div className="bg-gradient-to-r from-blue-500 to-cyan-500 p-3 sm:p-4 rounded-full w-fit mx-auto mb-3 sm:mb-4">
                    <Target className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 text-white" />
                  </div>
                  <CardTitle className="text-white text-lg sm:text-xl leading-tight">Personalized Plans</CardTitle>
                  <CardDescription className="text-gray-300 text-sm sm:text-base leading-relaxed">
                    AI analyzes your profile to create custom workouts and nutrition plans
                  </CardDescription>
                </CardHeader>
              </Card>
              
              <Card className="bg-white/10 backdrop-blur-lg border-white/20 hover:bg-white/20 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl">
                <CardHeader className="text-center pb-4 p-4 sm:p-6">
                  <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-3 sm:p-4 rounded-full w-fit mx-auto mb-3 sm:mb-4">
                    <Zap className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 text-white" />
                  </div>
                  <CardTitle className="text-white text-lg sm:text-xl leading-tight">Instant Results</CardTitle>
                  <CardDescription className="text-gray-300 text-sm sm:text-base leading-relaxed">
                    Get your complete fitness plan generated in seconds with AI power
                  </CardDescription>
                </CardHeader>
              </Card>
              
              <Card className="bg-white/10 backdrop-blur-lg border-white/20 hover:bg-white/20 transition-all duration-500 transform hover:scale-105 hover:shadow-2xl sm:col-span-2 lg:col-span-1">
                <CardHeader className="text-center pb-4 p-4 sm:p-6">
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-3 sm:p-4 rounded-full w-fit mx-auto mb-3 sm:mb-4">
                    <Trophy className="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 text-white" />
                  </div>
                  <CardTitle className="text-white text-lg sm:text-xl leading-tight">Proven Success</CardTitle>
                  <CardDescription className="text-gray-300 text-sm sm:text-base leading-relaxed">
                    Join thousands who achieved their goals with our AI coaching
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>

            {/* Stats Section - Mobile optimized */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 lg:gap-12 text-center px-4">
              <div className="animate-fade-in">
                <div className="bg-gradient-to-r from-orange-500 to-red-500 p-4 sm:p-5 lg:p-6 rounded-full w-fit mx-auto mb-3 sm:mb-4 lg:mb-6 shadow-glow">
                  <Trophy className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-white" />
                </div>
                <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-2 sm:mb-3">10,000+</h3>
                <p className="text-gray-300 text-sm sm:text-base lg:text-lg">Success Stories</p>
              </div>
              <div className="animate-fade-in">
                <div className="bg-gradient-to-r from-blue-500 to-cyan-500 p-4 sm:p-5 lg:p-6 rounded-full w-fit mx-auto mb-3 sm:mb-4 lg:mb-6 shadow-glow">
                  <Clock className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-white" />
                </div>
                <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-2 sm:mb-3">24/7</h3>
                <p className="text-gray-300 text-sm sm:text-base lg:text-lg">AI Availability</p>
              </div>
              <div className="animate-fade-in">
                <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-4 sm:p-5 lg:p-6 rounded-full w-fit mx-auto mb-3 sm:mb-4 lg:mb-6 shadow-glow">
                  <Target className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-white" />
                </div>
                <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-2 sm:mb-3">95%</h3>
                <p className="text-gray-300 text-sm sm:text-base lg:text-lg">Goal Achievement</p>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Form Step
  if (currentStep === 'form') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 animate-fade-in">
        {/* Header */}
        <div className="bg-white shadow-lg border-b sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center">
                <div className="bg-gradient-to-r from-orange-500 to-red-500 p-1.5 sm:p-2 rounded-lg mr-2 sm:mr-3">
                  <Dumbbell className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                    FitForge AI
                  </h1>
                  <p className="text-xs sm:text-sm text-gray-600 hidden sm:block">Your AI Fitness Coach</p>
                </div>
              </div>
              
              <Button 
                variant="outline" 
                onClick={() => setCurrentStep('landing')}
                className="border-gray-300 hover:bg-gray-50 text-sm sm:text-base px-3 sm:px-4 py-2"
              >
                <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2 rotate-180" />
                <span className="hidden sm:inline">Back</span>
                <span className="sm:hidden">←</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Form Section */}
        <div className="relative">
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-10"
            style={{
              backgroundImage: "url('https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80')"
            }}
          ></div>
          
          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">Tell Us About Yourself</h2>
              <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto px-4">
                Answer a few questions so our AI can create the perfect fitness plan tailored just for you
              </p>
            </div>
            
            <Card className="bg-white/95 backdrop-blur-lg shadow-2xl border-0">
              <CardContent className="p-4 sm:p-6 lg:p-8">
                <UserProfileForm onSubmit={handleProfileSubmit} />
              </CardContent>
            </Card>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Plan Step
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 animate-fade-in">
      {/* Header - Mobile optimized */}
      <div className="bg-white shadow-lg border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 lg:py-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
            <div className="flex items-center">
              <div className="bg-gradient-to-r from-orange-500 to-red-500 p-1.5 sm:p-2 rounded-lg mr-2 sm:mr-3">
                <Dumbbell className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                  FitForge AI
                </h1>
                <p className="text-xs sm:text-sm text-gray-600">Your AI Fitness Coach</p>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
              <Button 
                variant="outline" 
                onClick={() => setCurrentStep('form')}
                className="border-gray-300 hover:bg-gray-50 text-sm px-3 sm:px-4 py-2 w-full sm:w-auto"
              >
                Edit Profile
              </Button>
              {currentPlan && (
                <Button 
                  className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white flex items-center justify-center gap-2 text-sm px-3 sm:px-4 py-2 w-full sm:w-auto min-h-[40px]"
                  onClick={handleDownloadPDF}
                  disabled={isGeneratingPDF}
                >
                  <Download className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">{isGeneratingPDF ? 'Generating...' : 'Download Plan'}</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        <div className="mb-4 sm:mb-6 lg:mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2 leading-tight">Your Personalized Plan</h2>
          <p className="text-gray-600 text-sm sm:text-base">Customized for {userProfile?.name} • Generated by AI</p>
        </div>

        {isGeneratingPlan ? (
          <Card className="bg-white/95 backdrop-blur-lg shadow-2xl border-0">
            <CardContent className="flex items-center justify-center py-12 sm:py-16 lg:py-20 px-4">
              <div className="text-center">
                <div className="relative mb-6 sm:mb-8">
                  <div className="animate-spin w-12 h-12 sm:w-16 sm:h-16 border-4 border-orange-200 border-t-orange-500 rounded-full mx-auto"></div>
                  <Zap className="w-6 h-6 sm:w-8 sm:h-8 text-orange-500 absolute top-3 sm:top-4 left-1/2 transform -translate-x-1/2" />
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3 sm:mb-4 leading-tight">AI is crafting your perfect plan...</h3>
                <p className="text-gray-600 text-base sm:text-lg leading-relaxed">Analyzing your profile and generating personalized recommendations</p>
              </div>
            </CardContent>
          </Card>
        ) : currentPlan ? (
          <DailyPlan plan={currentPlan} userProfile={userProfile!} />
        ) : (
          <Card className="bg-white/95 backdrop-blur-lg shadow-2xl border-0">
            <CardContent className="text-center py-12 sm:py-16 lg:py-20 px-4">
              <div className="mb-6 sm:mb-8">
                <div className="bg-red-100 p-4 sm:p-6 rounded-full w-fit mx-auto mb-4 sm:mb-6">
                  <Zap className="w-8 h-8 sm:w-12 sm:h-12 text-red-500" />
                </div>
                <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3 sm:mb-4 leading-tight">Oops! Something went wrong</h3>
                <p className="text-gray-600 mb-6 sm:mb-8 text-base sm:text-lg leading-relaxed">We couldn't generate your plan. Let's try again!</p>
                <Button 
                  size="lg"
                  className="w-full sm:w-auto bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white px-6 sm:px-8 py-3"
                  onClick={() => handleProfileSubmit(userProfile!)}
                >
                  <Zap className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                  Retry Generation
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Index;
