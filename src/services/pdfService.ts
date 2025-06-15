
import { FitnessPlan, UserProfile } from '@/types/fitness';

export class PDFService {
  static async generateFitnessPlanPDF(plan: FitnessPlan, userProfile: UserProfile): Promise<void> {
    // Create a new window with the fitness plan content
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow popups to generate the PDF');
      return;
    }

    const htmlContent = this.generateHTMLContent(plan, userProfile);
    
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    
    // Wait for content to load, then trigger print
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
    };
  }

  private static generateHTMLContent(plan: FitnessPlan, userProfile: UserProfile): string {
    const totalMealCalories = 
      plan.mealPlan.breakfast.calories +
      plan.mealPlan.lunch.calories +
      plan.mealPlan.dinner.calories +
      plan.mealPlan.snacks.reduce((sum, snack) => sum + snack.calories, 0);

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${userProfile.name} - Fitness Plan</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            margin: 40px;
            color: #333;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #4F46E5;
            padding-bottom: 20px;
          }
          .header h1 {
            color: #4F46E5;
            margin: 0;
            font-size: 28px;
          }
          .header p {
            margin: 5px 0;
            color: #666;
          }
          .section {
            margin-bottom: 30px;
            page-break-inside: avoid;
          }
          .section h2 {
            color: #4F46E5;
            border-bottom: 1px solid #E5E7EB;
            padding-bottom: 5px;
            margin-bottom: 15px;
          }
          .profile-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 20px;
          }
          .profile-item {
            background: #F9FAFB;
            padding: 10px;
            border-radius: 5px;
          }
          .workout-section {
            margin-bottom: 25px;
          }
          .workout-section h3 {
            color: #059669;
            margin-bottom: 10px;
          }
          .exercise {
            margin-bottom: 15px;
            padding: 10px;
            background: #F0FDF4;
            border-radius: 5px;
          }
          .exercise-title {
            font-weight: bold;
            color: #065F46;
          }
          .exercise-details {
            margin: 5px 0;
            font-size: 14px;
          }
          .meal {
            margin-bottom: 20px;
            padding: 15px;
            border: 1px solid #E5E7EB;
            border-radius: 8px;
          }
          .meal h3 {
            color: #DC2626;
            margin-top: 0;
          }
          .nutrition-info {
            background: #FEF2F2;
            padding: 8px;
            border-radius: 4px;
            margin: 10px 0;
            font-size: 14px;
          }
          .ingredients {
            margin: 10px 0;
          }
          .ingredients ul {
            margin: 5px 0;
            padding-left: 20px;
          }
          .summary-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 15px;
            margin-bottom: 20px;
          }
          .summary-card {
            background: #F3F4F6;
            padding: 15px;
            border-radius: 8px;
            text-align: center;
          }
          .summary-card h4 {
            margin: 0 0 5px 0;
            color: #374151;
          }
          .summary-card .value {
            font-size: 24px;
            font-weight: bold;
            color: #4F46E5;
          }
          @media print {
            body { margin: 20px; }
            .section { page-break-inside: avoid; }
            .workout-section { page-break-inside: avoid; }
            .meal { page-break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Personal Fitness & Meal Plan</h1>
          <p>Generated for: <strong>${userProfile.name}</strong></p>
          <p>Date: ${new Date().toLocaleDateString()}</p>
        </div>

        <div class="section">
          <h2>Daily Summary</h2>
          <div class="summary-grid">
            <div class="summary-card">
              <h4>Target Calories</h4>
              <div class="value">${plan.calorieTarget}</div>
            </div>
            <div class="summary-card">
              <h4>Meal Calories</h4>
              <div class="value">${totalMealCalories}</div>
            </div>
            <div class="summary-card">
              <h4>Workout Duration</h4>
              <div class="value">${userProfile.workoutDuration}m</div>
            </div>
            <div class="summary-card">
              <h4>Goal</h4>
              <div class="value" style="font-size: 14px;">${userProfile.goal.replace('_', ' ').toUpperCase()}</div>
            </div>
          </div>
        </div>

        <div class="section">
          <h2>Profile Information</h2>
          <div class="profile-grid">
            <div class="profile-item"><strong>Age:</strong> ${userProfile.age} years</div>
            <div class="profile-item"><strong>Gender:</strong> ${userProfile.gender}</div>
            <div class="profile-item"><strong>Height:</strong> ${userProfile.height} cm</div>
            <div class="profile-item"><strong>Weight:</strong> ${userProfile.weight} kg</div>
            <div class="profile-item"><strong>Activity Level:</strong> ${userProfile.activityLevel.replace('_', ' ')}</div>
            <div class="profile-item"><strong>Workout Frequency:</strong> ${userProfile.workoutFrequency} days/week</div>
          </div>
        </div>

        <div class="section">
          <h2>Workout Plan</h2>
          
          <div class="workout-section">
            <h3>Warm-up</h3>
            ${plan.workoutPlan.warmup.map(exercise => `
              <div class="exercise">
                <div class="exercise-title">${exercise.exercise} - ${exercise.duration}</div>
                ${exercise.description ? `<div class="exercise-details">${exercise.description}</div>` : ''}
              </div>
            `).join('')}
          </div>

          <div class="workout-section">
            <h3>Main Workout</h3>
            ${plan.workoutPlan.mainWorkout.map(exercise => `
              <div class="exercise">
                <div class="exercise-title">${exercise.exercise}</div>
                ${exercise.sets && exercise.reps ? `<div class="exercise-details">${exercise.sets} sets × ${exercise.reps}</div>` : ''}
                ${exercise.rest ? `<div class="exercise-details">Rest: ${exercise.rest}</div>` : ''}
                ${exercise.description ? `<div class="exercise-details">${exercise.description}</div>` : ''}
              </div>
            `).join('')}
          </div>

          <div class="workout-section">
            <h3>Cool Down</h3>
            ${plan.workoutPlan.cooldown.map(exercise => `
              <div class="exercise">
                <div class="exercise-title">${exercise.exercise} - ${exercise.duration}</div>
                ${exercise.description ? `<div class="exercise-details">${exercise.description}</div>` : ''}
              </div>
            `).join('')}
          </div>
        </div>

        <div class="section">
          <h2>Meal Plan</h2>
          
          <div class="meal">
            <h3>Breakfast: ${plan.mealPlan.breakfast.name}</h3>
            <div class="nutrition-info">
              Calories: ${plan.mealPlan.breakfast.calories} | Protein: ${plan.mealPlan.breakfast.protein}g | 
              Carbs: ${plan.mealPlan.breakfast.carbs}g | Fat: ${plan.mealPlan.breakfast.fat}g
            </div>
            <div class="ingredients">
              <strong>Ingredients:</strong>
              <ul>
                ${plan.mealPlan.breakfast.ingredients.map(ingredient => `<li>${ingredient}</li>`).join('')}
              </ul>
            </div>
            ${plan.mealPlan.breakfast.instructions ? `<div><strong>Instructions:</strong> ${plan.mealPlan.breakfast.instructions}</div>` : ''}
          </div>

          <div class="meal">
            <h3>Lunch: ${plan.mealPlan.lunch.name}</h3>
            <div class="nutrition-info">
              Calories: ${plan.mealPlan.lunch.calories} | Protein: ${plan.mealPlan.lunch.protein}g | 
              Carbs: ${plan.mealPlan.lunch.carbs}g | Fat: ${plan.mealPlan.lunch.fat}g
            </div>
            <div class="ingredients">
              <strong>Ingredients:</strong>
              <ul>
                ${plan.mealPlan.lunch.ingredients.map(ingredient => `<li>${ingredient}</li>`).join('')}
              </ul>
            </div>
            ${plan.mealPlan.lunch.instructions ? `<div><strong>Instructions:</strong> ${plan.mealPlan.lunch.instructions}</div>` : ''}
          </div>

          <div class="meal">
            <h3>Dinner: ${plan.mealPlan.dinner.name}</h3>
            <div class="nutrition-info">
              Calories: ${plan.mealPlan.dinner.calories} | Protein: ${plan.mealPlan.dinner.protein}g | 
              Carbs: ${plan.mealPlan.dinner.carbs}g | Fat: ${plan.mealPlan.dinner.fat}g
            </div>
            <div class="ingredients">
              <strong>Ingredients:</strong>
              <ul>
                ${plan.mealPlan.dinner.ingredients.map(ingredient => `<li>${ingredient}</li>`).join('')}
              </ul>
            </div>
            ${plan.mealPlan.dinner.instructions ? `<div><strong>Instructions:</strong> ${plan.mealPlan.dinner.instructions}</div>` : ''}
          </div>

          ${plan.mealPlan.snacks.length > 0 ? `
            <div class="meal">
              <h3>Snacks</h3>
              ${plan.mealPlan.snacks.map(snack => `
                <div style="margin: 10px 0; padding: 8px; background: #F9FAFB; border-radius: 4px;">
                  <strong>${snack.name}</strong> (${snack.calories} calories)
                  ${snack.ingredients ? `<br><small>Ingredients: ${snack.ingredients.join(', ')}</small>` : ''}
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
      </body>
      </html>
    `;
  }
}
