import html2canvas from 'html2canvas';
import { UserProfile, FitnessPlan } from '@/types/fitness';

export class PDFService {
  static async generateFitnessPlanPDF(plan: FitnessPlan, userProfile: UserProfile): Promise<void> {
    try {
      console.log("Starting PDF generation...");
      
      // Check if we're on mobile
      const isMobile = window.innerWidth <= 768;
      
      if (isMobile) {
        console.log("Mobile device detected, using alternative PDF generation...");
        // For mobile, create a simpler text-based version
        return this.generateMobileFriendlyPDF(plan, userProfile);
      }

      // Create a temporary container for the PDF content
      const pdfContainer = document.createElement('div');
      pdfContainer.style.position = 'absolute';
      pdfContainer.style.left = '-9999px';
      pdfContainer.style.top = '0';
      pdfContainer.style.width = '210mm'; // A4 width
      pdfContainer.style.minHeight = '297mm'; // A4 height
      pdfContainer.style.padding = '20mm';
      pdfContainer.style.backgroundColor = 'white';
      pdfContainer.style.fontFamily = 'Arial, sans-serif';
      pdfContainer.style.fontSize = '12px';
      pdfContainer.style.lineHeight = '1.4';
      pdfContainer.style.color = '#333';

      // Generate PDF content HTML
      pdfContainer.innerHTML = this.generatePDFHTML(plan, userProfile);

      // Add to DOM temporarily
      document.body.appendChild(pdfContainer);

      // Wait for content to render
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Generate PDF using html2canvas
      const canvas = await html2canvas(pdfContainer, {
        scale: 2, // Higher quality
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        width: pdfContainer.offsetWidth,
        height: pdfContainer.offsetHeight
      });

      // Clean up the temporary container
      document.body.removeChild(pdfContainer);

      // Convert canvas to image and download
      const imgData = canvas.toDataURL('image/png');
      
      // Create download link
      const link = document.createElement('a');
      link.download = `${userProfile.name}-Fitness-Plan-${new Date().toISOString().split('T')[0]}.png`;
      link.href = imgData;
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      console.log("PDF generated and downloaded successfully");
    } catch (error) {
      console.error("PDF generation failed:", error);
      throw new Error("Failed to generate PDF. Please try again.");
    }
  }

  private static async generateMobileFriendlyPDF(plan: FitnessPlan, userProfile: UserProfile): Promise<void> {
    try {
      // Create a simple text version for mobile
      const content = this.generateTextContent(plan, userProfile);
      
      // Create a blob with the content
      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      
      // Create download link
      const link = document.createElement('a');
      link.download = `${userProfile.name}-Fitness-Plan-${new Date().toISOString().split('T')[0]}.txt`;
      link.href = url;
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up
      URL.revokeObjectURL(url);
      
      console.log("Mobile-friendly text file generated successfully");
    } catch (error) {
      console.error("Mobile PDF generation failed:", error);
      throw new Error("Failed to generate plan file. Please try again.");
    }
  }

  private static generateTextContent(plan: FitnessPlan, userProfile: UserProfile): string {
    const bmi = (userProfile.weight / ((userProfile.height / 100) ** 2)).toFixed(1);
    
    return `
FITFORGE AI - PERSONALIZED FITNESS PLAN
Generated on: ${new Date().toLocaleDateString()}

PERSONAL PROFILE
================
Name: ${userProfile.name}
Age: ${userProfile.age} years
Gender: ${userProfile.gender}
Height: ${userProfile.height} cm
Weight: ${userProfile.weight} kg
BMI: ${bmi}
Activity Level: ${userProfile.activityLevel.replace('_', ' ')}
Primary Goal: ${userProfile.goal.replace('_', ' ')}
Food Preference: ${userProfile.foodPreference.replace('_', ' ')}

DAILY CALORIE TARGET
===================
${plan.calorieTarget} calories

WORKOUT PLAN
============

WARM-UP:
${plan.workoutPlan.warmup.map(exercise => 
  `• ${exercise.exercise} - ${exercise.duration}\n  ${exercise.description}`
).join('\n')}

MAIN WORKOUT:
${plan.workoutPlan.mainWorkout.map(exercise => 
  `• ${exercise.exercise} - ${exercise.sets} sets of ${exercise.reps}\n  Rest: ${exercise.rest}\n  ${exercise.description}`
).join('\n')}

COOL-DOWN:
${plan.workoutPlan.cooldown.map(exercise => 
  `• ${exercise.exercise} - ${exercise.duration}\n  ${exercise.description}`
).join('\n')}

MEAL PLAN
=========

BREAKFAST: ${plan.mealPlan.breakfast.name}
Calories: ${plan.mealPlan.breakfast.calories}
Protein: ${plan.mealPlan.breakfast.protein}g | Carbs: ${plan.mealPlan.breakfast.carbs}g | Fat: ${plan.mealPlan.breakfast.fat}g
Ingredients: ${plan.mealPlan.breakfast.ingredients.join(', ')}
Instructions: ${plan.mealPlan.breakfast.instructions}

LUNCH: ${plan.mealPlan.lunch.name}
Calories: ${plan.mealPlan.lunch.calories}
Protein: ${plan.mealPlan.lunch.protein}g | Carbs: ${plan.mealPlan.lunch.carbs}g | Fat: ${plan.mealPlan.lunch.fat}g
Ingredients: ${plan.mealPlan.lunch.ingredients.join(', ')}
Instructions: ${plan.mealPlan.lunch.instructions}

DINNER: ${plan.mealPlan.dinner.name}
Calories: ${plan.mealPlan.dinner.calories}
Protein: ${plan.mealPlan.dinner.protein}g | Carbs: ${plan.mealPlan.dinner.carbs}g | Fat: ${plan.mealPlan.dinner.fat}g
Ingredients: ${plan.mealPlan.dinner.ingredients.join(', ')}
Instructions: ${plan.mealPlan.dinner.instructions}

SNACKS:
${plan.mealPlan.snacks.map(snack => 
  `• ${snack.name} - ${snack.calories} calories\n  Protein: ${snack.protein}g | Carbs: ${snack.carbs}g | Fat: ${snack.fat}g\n  Ingredients: ${snack.ingredients.join(', ')}`
).join('\n')}

TOTAL DAILY NUTRITION:
Calories: ${plan.mealPlan.breakfast.calories + plan.mealPlan.lunch.calories + plan.mealPlan.dinner.calories + plan.mealPlan.snacks.reduce((sum, snack) => sum + snack.calories, 0)}
Protein: ${plan.mealPlan.breakfast.protein + plan.mealPlan.lunch.protein + plan.mealPlan.dinner.protein + plan.mealPlan.snacks.reduce((sum, snack) => sum + snack.protein, 0)}g
Carbs: ${plan.mealPlan.breakfast.carbs + plan.mealPlan.lunch.carbs + plan.mealPlan.dinner.carbs + plan.mealPlan.snacks.reduce((sum, snack) => sum + snack.carbs, 0)}g
Fat: ${plan.mealPlan.breakfast.fat + plan.mealPlan.lunch.fat + plan.mealPlan.dinner.fat + plan.mealPlan.snacks.reduce((sum, snack) => sum + snack.fat, 0)}g

IMPORTANT NOTES:
- Stay hydrated by drinking at least 8-10 glasses of water daily
- Get adequate rest (7-9 hours of sleep)
- Listen to your body and adjust intensity as needed
- Consult a healthcare provider before starting any new fitness program
- Track your progress and adjust the plan as you advance

Generated by FitForge AI - Your Personal Fitness Coach
    `.trim();
  }

  private static generatePDFHTML(plan: FitnessPlan, userProfile: UserProfile): string {
    const bmi = (userProfile.weight / ((userProfile.height / 100) ** 2)).toFixed(1);
    
    return `
      <div style="max-width: 800px; margin: 0 auto; font-family: Arial, sans-serif;">
        <!-- Header -->
        <div style="text-align: center; margin-bottom: 30px; padding: 20px; background: linear-gradient(135deg, #f97316, #dc2626); color: white; border-radius: 12px;">
          <h1 style="margin: 0 0 10px 0; font-size: 28px; font-weight: bold;">🏋️ FitForge AI</h1>
          <h2 style="margin: 0; font-size: 20px; font-weight: normal; opacity: 0.9;">Personalized Fitness Plan</h2>
          <p style="margin: 10px 0 0 0; font-size: 14px; opacity: 0.8;">Generated on ${new Date().toLocaleDateString()}</p>
        </div>

        <!-- User Profile -->
        <div style="margin-bottom: 30px; padding: 20px; background: #f8fafc; border-radius: 8px; border-left: 4px solid #f97316;">
          <h3 style="margin: 0 0 15px 0; color: #1f2937; font-size: 18px;">📊 Your Profile</h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; font-size: 14px;">
            <div><strong>Name:</strong> ${userProfile.name}</div>
            <div><strong>Age:</strong> ${userProfile.age} years</div>
            <div><strong>Gender:</strong> ${userProfile.gender}</div>
            <div><strong>Height:</strong> ${userProfile.height} cm</div>
            <div><strong>Weight:</strong> ${userProfile.weight} kg</div>
            <div><strong>BMI:</strong> ${bmi}</div>
            <div><strong>Activity Level:</strong> ${userProfile.activityLevel.replace('_', ' ')}</div>
            <div><strong>Primary Goal:</strong> ${userProfile.goal.replace('_', ' ')}</div>
            <div style="grid-column: span 2;"><strong>Food Preference:</strong> ${userProfile.foodPreference.replace('_', ' ')}</div>
          </div>
        </div>

        <!-- Calorie Target -->
        <div style="margin-bottom: 30px; padding: 20px; background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; border-radius: 8px; text-align: center;">
          <h3 style="margin: 0 0 10px 0; font-size: 18px;">🎯 Daily Calorie Target</h3>
          <div style="font-size: 32px; font-weight: bold; margin: 0;">${plan.calorieTarget} calories</div>
        </div>

        <!-- Workout Plan -->
        <div style="margin-bottom: 30px; padding: 20px; background: #fff; border: 1px solid #e5e7eb; border-radius: 8px;">
          <h3 style="margin: 0 0 20px 0; color: #1f2937; font-size: 18px; display: flex; align-items: center;">
            💪 Workout Plan
          </h3>
          
          <!-- Warm-up -->
          <div style="margin-bottom: 20px;">
            <h4 style="margin: 0 0 10px 0; color: #f97316; font-size: 16px;">🔥 Warm-up</h4>
            ${plan.workoutPlan.warmup.map(exercise => `
              <div style="margin-bottom: 10px; padding: 10px; background: #fef3f2; border-radius: 6px; border-left: 3px solid #f97316;">
                <div style="font-weight: bold; margin-bottom: 5px;">${exercise.exercise} - ${exercise.duration}</div>
                <div style="font-size: 13px; color: #6b7280;">${exercise.description}</div>
              </div>
            `).join('')}
          </div>

          <!-- Main Workout -->
          <div style="margin-bottom: 20px;">
            <h4 style="margin: 0 0 10px 0; color: #dc2626; font-size: 16px;">💥 Main Workout</h4>
            ${plan.workoutPlan.mainWorkout.map(exercise => `
              <div style="margin-bottom: 10px; padding: 10px; background: #fef2f2; border-radius: 6px; border-left: 3px solid #dc2626;">
                <div style="font-weight: bold; margin-bottom: 5px;">${exercise.exercise} - ${exercise.sets} sets of ${exercise.reps}</div>
                <div style="font-size: 13px; color: #6b7280; margin-bottom: 3px;">Rest: ${exercise.rest}</div>
                <div style="font-size: 13px; color: #6b7280;">${exercise.description}</div>
              </div>
            `).join('')}
          </div>

          <!-- Cool-down -->
          <div>
            <h4 style="margin: 0 0 10px 0; color: #0ea5e9; font-size: 16px;">🧘 Cool-down</h4>
            ${plan.workoutPlan.cooldown.map(exercise => `
              <div style="margin-bottom: 10px; padding: 10px; background: #f0f9ff; border-radius: 6px; border-left: 3px solid #0ea5e9;">
                <div style="font-weight: bold; margin-bottom: 5px;">${exercise.exercise} - ${exercise.duration}</div>
                <div style="font-size: 13px; color: #6b7280;">${exercise.description}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Meal Plan -->
        <div style="margin-bottom: 30px; padding: 20px; background: #fff; border: 1px solid #e5e7eb; border-radius: 8px;">
          <h3 style="margin: 0 0 20px 0; color: #1f2937; font-size: 18px;">🍽️ Meal Plan</h3>
          
          <!-- Breakfast -->
          <div style="margin-bottom: 20px; padding: 15px; background: #fffbeb; border-radius: 8px; border-left: 4px solid #f59e0b;">
            <h4 style="margin: 0 0 10px 0; color: #f59e0b; font-size: 16px;">🌅 Breakfast: ${plan.mealPlan.breakfast.name}</h4>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 10px; font-size: 13px; font-weight: bold;">
              <div>Calories: ${plan.mealPlan.breakfast.calories}</div>
              <div>Protein: ${plan.mealPlan.breakfast.protein}g</div>
              <div>Carbs: ${plan.mealPlan.breakfast.carbs}g</div>
              <div>Fat: ${plan.mealPlan.breakfast.fat}g</div>
            </div>
            <div style="margin-bottom: 8px; font-size: 14px;"><strong>Ingredients:</strong> ${plan.mealPlan.breakfast.ingredients.join(', ')}</div>
            <div style="font-size: 13px; color: #6b7280;"><strong>Instructions:</strong> ${plan.mealPlan.breakfast.instructions}</div>
          </div>

          <!-- Lunch -->
          <div style="margin-bottom: 20px; padding: 15px; background: #f0fdf4; border-radius: 8px; border-left: 4px solid #22c55e;">
            <h4 style="margin: 0 0 10px 0; color: #22c55e; font-size: 16px;">☀️ Lunch: ${plan.mealPlan.lunch.name}</h4>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 10px; font-size: 13px; font-weight: bold;">
              <div>Calories: ${plan.mealPlan.lunch.calories}</div>
              <div>Protein: ${plan.mealPlan.lunch.protein}g</div>
              <div>Carbs: ${plan.mealPlan.lunch.carbs}g</div>
              <div>Fat: ${plan.mealPlan.lunch.fat}g</div>
            </div>
            <div style="margin-bottom: 8px; font-size: 14px;"><strong>Ingredients:</strong> ${plan.mealPlan.lunch.ingredients.join(', ')}</div>
            <div style="font-size: 13px; color: #6b7280;"><strong>Instructions:</strong> ${plan.mealPlan.lunch.instructions}</div>
          </div>

          <!-- Dinner -->
          <div style="margin-bottom: 20px; padding: 15px; background: #f3e8ff; border-radius: 8px; border-left: 4px solid #a855f7;">
            <h4 style="margin: 0 0 10px 0; color: #a855f7; font-size: 16px;">🌙 Dinner: ${plan.mealPlan.dinner.name}</h4>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 10px; font-size: 13px; font-weight: bold;">
              <div>Calories: ${plan.mealPlan.dinner.calories}</div>
              <div>Protein: ${plan.mealPlan.dinner.protein}g</div>
              <div>Carbs: ${plan.mealPlan.dinner.carbs}g</div>
              <div>Fat: ${plan.mealPlan.dinner.fat}g</div>
            </div>
            <div style="margin-bottom: 8px; font-size: 14px;"><strong>Ingredients:</strong> ${plan.mealPlan.dinner.ingredients.join(', ')}</div>
            <div style="font-size: 13px; color: #6b7280;"><strong>Instructions:</strong> ${plan.mealPlan.dinner.instructions}</div>
          </div>

          <!-- Snacks -->
          <div style="padding: 15px; background: #fef2f2; border-radius: 8px; border-left: 4px solid #ef4444;">
            <h4 style="margin: 0 0 10px 0; color: #ef4444; font-size: 16px;">🥨 Snacks</h4>
            ${plan.mealPlan.snacks.map(snack => `
              <div style="margin-bottom: 10px; padding: 10px; background: #fff; border-radius: 6px; border: 1px solid #fee2e2;">
                <div style="font-weight: bold; margin-bottom: 5px;">${snack.name} - ${snack.calories} calories</div>
                <div style="font-size: 13px; margin-bottom: 5px;">Protein: ${snack.protein}g | Carbs: ${snack.carbs}g | Fat: ${snack.fat}g</div>
                <div style="font-size: 13px; color: #6b7280;">Ingredients: ${snack.ingredients.join(', ')}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Nutrition Summary -->
        <div style="margin-bottom: 30px; padding: 20px; background: linear-gradient(135deg, #10b981, #047857); color: white; border-radius: 8px;">
          <h3 style="margin: 0 0 15px 0; font-size: 18px;">📈 Daily Nutrition Summary</h3>
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; text-align: center;">
            <div>
              <div style="font-size: 24px; font-weight: bold;">${plan.mealPlan.breakfast.calories + plan.mealPlan.lunch.calories + plan.mealPlan.dinner.calories + plan.mealPlan.snacks.reduce((sum, snack) => sum + snack.calories, 0)}</div>
              <div style="font-size: 14px; opacity: 0.9;">Total Calories</div>
            </div>
            <div>
              <div style="font-size: 24px; font-weight: bold;">${plan.mealPlan.breakfast.protein + plan.mealPlan.lunch.protein + plan.mealPlan.dinner.protein + plan.mealPlan.snacks.reduce((sum, snack) => sum + snack.protein, 0)}g</div>
              <div style="font-size: 14px; opacity: 0.9;">Protein</div>
            </div>
            <div>
              <div style="font-size: 24px; font-weight: bold;">${plan.mealPlan.breakfast.carbs + plan.mealPlan.lunch.carbs + plan.mealPlan.dinner.carbs + plan.mealPlan.snacks.reduce((sum, snack) => sum + snack.carbs, 0)}g</div>
              <div style="font-size: 14px; opacity: 0.9;">Carbs</div>
            </div>
            <div>
              <div style="font-size: 24px; font-weight: bold;">${plan.mealPlan.breakfast.fat + plan.mealPlan.lunch.fat + plan.mealPlan.dinner.fat + plan.mealPlan.snacks.reduce((sum, snack) => sum + snack.fat, 0)}g</div>
              <div style="font-size: 14px; opacity: 0.9;">Fat</div>
            </div>
          </div>
        </div>

        <!-- Important Notes -->
        <div style="padding: 20px; background: #f9fafb; border-radius: 8px; border-left: 4px solid #6b7280;">
          <h3 style="margin: 0 0 15px 0; color: #1f2937; font-size: 16px;">⚠️ Important Notes</h3>
          <ul style="margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.6; color: #4b5563;">
            <li>Stay hydrated by drinking at least 8-10 glasses of water daily</li>
            <li>Get adequate rest (7-9 hours of sleep per night)</li>
            <li>Listen to your body and adjust intensity as needed</li>
            <li>Consult a healthcare provider before starting any new fitness program</li>
            <li>Track your progress and adjust the plan as you advance</li>
          </ul>
        </div>

        <!-- Footer -->
        <div style="text-align: center; margin-top: 30px; padding: 20px; background: #f3f4f6; border-radius: 8px;">
          <p style="margin: 0; font-size: 14px; color: #6b7280;">Generated by <strong>FitForge AI</strong> - Your Personal Fitness Coach</p>
          <p style="margin: 5px 0 0 0; font-size: 12px; color: #9ca3af;">Plan created on ${new Date().toLocaleDateString()}</p>
        </div>
      </div>
    `;
  }
}
