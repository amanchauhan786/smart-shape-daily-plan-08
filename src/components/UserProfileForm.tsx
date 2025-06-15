import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { UserProfile } from "@/types/fitness";
import { User, Target, Activity, Clock, Utensils } from "lucide-react";

interface UserProfileFormProps {
  onSubmit: (profile: UserProfile) => void;
}

const UserProfileForm = ({ onSubmit }: UserProfileFormProps) => {
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 5;

  const form = useForm<UserProfile>({
    defaultValues: {
      name: "",
      age: 25,
      gender: "male",
      height: 170,
      weight: 70,
      activityLevel: "moderately_active",
      goal: "maintain_weight",
      equipment: [],
      dietaryRestrictions: [],
      foodPreference: "non_vegetarian",
      medicalConditions: [],
      workoutDuration: 45,
      workoutFrequency: 3
    }
  });

  const handleSubmit = (data: UserProfile) => {
    console.log("Submitting user profile to AI:", data);
    onSubmit(data);
  };

  const nextStep = () => {
    setCurrentStep(prev => Math.min(prev + 1, totalSteps));
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const equipmentOptions = [
    "Dumbbells", "Barbell", "Resistance Bands", "Pull-up Bar", 
    "Bench", "Kettlebells", "Treadmill", "Stationary Bike", "None"
  ];

  const dietaryOptions = [
    "Gluten-free", "Dairy-free", "Keto", "Paleo", "Low-carb", "High-protein", "None"
  ];

  const toggleArrayItem = (array: string[], item: string, setter: (value: string[]) => void) => {
    if (array.includes(item)) {
      setter(array.filter(i => i !== item));
    } else {
      setter([...array, item]);
    }
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="w-6 h-6" />
          Personal Information
        </CardTitle>
        <CardDescription>
          Step {currentStep} of {totalSteps} - Help us create your perfect plan
        </CardDescription>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          />
        </div>
      </CardHeader>
      
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            
            {currentStep === 1 && (
              <div className="space-y-4">
                <div className="text-center mb-6">
                  <User className="w-12 h-12 mx-auto text-blue-600 mb-2" />
                  <h3 className="text-xl font-semibold">Basic Information</h3>
                </div>
                
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter your name" {...field} required />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="age"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Age</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            min="16" 
                            max="100" 
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="gender"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Gender</FormLabel>
                        <FormControl>
                          <select 
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                            {...field}
                          >
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                          </select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="height"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Height (cm)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            min="120" 
                            max="220" 
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="weight"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Weight (kg)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            min="30" 
                            max="200" 
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-4">
                <div className="text-center mb-6">
                  <Activity className="w-12 h-12 mx-auto text-green-600 mb-2" />
                  <h3 className="text-xl font-semibold">Activity & Goals</h3>
                </div>
                
                <FormField
                  control={form.control}
                  name="activityLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Current Activity Level</FormLabel>
                      <FormControl>
                        <select 
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          {...field}
                        >
                          <option value="sedentary">Sedentary (little/no exercise)</option>
                          <option value="lightly_active">Lightly Active (light exercise 1-3 days/week)</option>
                          <option value="moderately_active">Moderately Active (moderate exercise 3-5 days/week)</option>
                          <option value="very_active">Very Active (hard exercise 6-7 days/week)</option>
                          <option value="extremely_active">Extremely Active (very hard exercise, physical job)</option>
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="goal"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Primary Fitness Goal</FormLabel>
                      <FormControl>
                        <select 
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          {...field}
                        >
                          <option value="lose_weight">Lose Weight</option>
                          <option value="maintain_weight">Maintain Weight</option>
                          <option value="gain_weight">Gain Weight</option>
                          <option value="build_muscle">Build Muscle</option>
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-4">
                <div className="text-center mb-6">
                  <Target className="w-12 h-12 mx-auto text-purple-600 mb-2" />
                  <h3 className="text-xl font-semibold">Available Equipment</h3>
                  <p className="text-sm text-gray-600">Select all equipment you have access to</p>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  {equipmentOptions.map((equipment) => (
                    <div key={equipment} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={equipment}
                        checked={form.watch("equipment")?.includes(equipment.toLowerCase()) || false}
                        onChange={() => {
                          const current = form.getValues("equipment") || [];
                          toggleArrayItem(
                            current, 
                            equipment.toLowerCase(), 
                            (newValue) => form.setValue("equipment", newValue)
                          );
                        }}
                        className="rounded"
                      />
                      <Label htmlFor={equipment} className="text-sm">
                        {equipment}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="space-y-4">
                <div className="text-center mb-6">
                  <Clock className="w-12 h-12 mx-auto text-orange-600 mb-2" />
                  <h3 className="text-xl font-semibold">Workout Preferences</h3>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="workoutDuration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Workout Duration (minutes)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            min="15" 
                            max="180" 
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="workoutFrequency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Workouts per Week</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            min="1" 
                            max="7" 
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            {currentStep === 5 && (
              <div className="space-y-4">
                <div className="text-center mb-6">
                  <Utensils className="w-12 h-12 mx-auto text-red-600 mb-2" />
                  <h3 className="text-xl font-semibold">Dietary Preferences</h3>
                  <p className="text-sm text-gray-600">Tell us about your food preferences</p>
                </div>
                
                <FormField
                  control={form.control}
                  name="foodPreference"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Food Preference</FormLabel>
                      <FormControl>
                        <select 
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          {...field}
                        >
                          <option value="non_vegetarian">Non-Vegetarian</option>
                          <option value="vegetarian">Vegetarian</option>
                          <option value="vegan">Vegan</option>
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-2 gap-3">
                  {dietaryOptions.map((diet) => (
                    <div key={diet} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={diet}
                        checked={form.watch("dietaryRestrictions")?.includes(diet.toLowerCase()) || false}
                        onChange={() => {
                          const current = form.getValues("dietaryRestrictions") || [];
                          toggleArrayItem(
                            current, 
                            diet.toLowerCase(), 
                            (newValue) => form.setValue("dietaryRestrictions", newValue)
                          );
                        }}
                        className="rounded"
                      />
                      <Label htmlFor={diet} className="text-sm">
                        {diet}
                      </Label>
                    </div>
                  ))}
                </div>
                
                <FormField
                  control={form.control}
                  name="medicalConditions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Medical Conditions or Injuries (Optional)</FormLabel>
                      <FormControl>
                        <textarea
                          className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          placeholder="List any conditions that might affect your workout or diet..."
                          onChange={(e) => field.onChange(e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}
            
            <div className="flex justify-between pt-6">
              <Button 
                type="button" 
                variant="outline" 
                onClick={prevStep}
                disabled={currentStep === 1}
              >
                Previous
              </Button>
              
              {currentStep < totalSteps ? (
                <Button type="button" onClick={nextStep}>
                  Next
                </Button>
              ) : (
                <Button type="submit">
                  Generate My Plan
                </Button>
              )}
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default UserProfileForm;
