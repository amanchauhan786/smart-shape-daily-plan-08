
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

    const bmi = (userProfile.weight / ((userProfile.height / 100) ** 2)).toFixed(1);

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${userProfile.name} - FitForge AI Fitness Plan</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: 'Arial', sans-serif;
            line-height: 1.6;
            margin: 20px;
            color: #333;
            background: #f8f9fa;
          }
          
          .header {
            text-align: center;
            margin-bottom: 40px;
            padding: 30px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border-radius: 15px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.1);
          }
          
          .header h1 {
            font-size: 36px;
            margin-bottom: 10px;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
          }
          
          .header .subtitle {
            font-size: 18px;
            opacity: 0.9;
          }
          
          .plan-date {
            background: rgba(255,255,255,0.2);
            padding: 10px 20px;
            border-radius: 25px;
            display: inline-block;
            margin-top: 15px;
          }
          
          .container {
            max-width: 1200px;
            margin: 0 auto;
          }
          
          .summary-section {
            background: white;
            padding: 30px;
            border-radius: 15px;
            margin-bottom: 30px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.08);
          }
          
          .summary-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
          }
          
          .summary-card {
            background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%);
            padding: 25px;
            border-radius: 12px;
            text-align: center;
            color: white;
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
          }
          
          .summary-card.calories {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          }
          
          .summary-card.workout {
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          }
          
          .summary-card.goal {
            background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
          }
          
          .summary-card h4 {
            font-size: 14px;
            margin-bottom: 10px;
            opacity: 0.9;
            text-transform: uppercase;
            letter-spacing: 1px;
          }
          
          .summary-card .value {
            font-size: 28px;
            font-weight: bold;
            text-shadow: 1px 1px 2px rgba(0,0,0,0.2);
          }
          
          .section {
            background: white;
            margin-bottom: 30px;
            border-radius: 15px;
            overflow: hidden;
            box-shadow: 0 5px 15px rgba(0,0,0,0.08);
          }
          
          .section-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 20px 30px;
            font-size: 24px;
            font-weight: bold;
          }
          
          .section-content {
            padding: 30px;
          }
          
          .profile-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 20px;
          }
          
          .profile-item {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            border-left: 4px solid #667eea;
          }
          
          .profile-item strong {
            color: #667eea;
          }
          
          .workout-section {
            margin-bottom: 30px;
          }
          
          .workout-section h3 {
            color: #667eea;
            margin-bottom: 15px;
            font-size: 20px;
            border-bottom: 2px solid #e9ecef;
            padding-bottom: 8px;
          }
          
          .exercise {
            margin-bottom: 20px;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 10px;
            border-left: 4px solid #28a745;
          }
          
          .exercise-title {
            font-weight: bold;
            color: #28a745;
            font-size: 16px;
            margin-bottom: 8px;
          }
          
          .exercise-details {
            margin: 5px 0;
            font-size: 14px;
            color: #6c757d;
          }
          
          .meal {
            margin-bottom: 25px;
            padding: 25px;
            border: 2px solid #e9ecef;
            border-radius: 12px;
            background: white;
          }
          
          .meal h3 {
            color: #dc3545;
            margin-bottom: 15px;
            font-size: 20px;
            display: flex;
            align-items: center;
          }
          
          .meal-icon {
            width: 24px;
            height: 24px;
            margin-right: 10px;
            background: #dc3545;
            border-radius: 50%;
          }
          
          .nutrition-info {
            background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
            padding: 15px;
            border-radius: 8px;
            margin: 15px 0;
            display: flex;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 10px;
          }
          
          .nutrition-item {
            background: rgba(255,255,255,0.8);
            padding: 8px 12px;
            border-radius: 20px;
            font-weight: bold;
            color: #333;
          }
          
          .ingredients {
            margin: 15px 0;
          }
          
          .ingredients h5 {
            color: #495057;
            margin-bottom: 8px;
            font-size: 14px;
            text-transform: uppercase;
            letter-spacing: 1px;
          }
          
          .ingredients ul {
            margin: 5px 0;
            padding-left: 20px;
          }
          
          .ingredients li {
            margin-bottom: 4px;
            color: #6c757d;
          }
          
          .instructions {
            background: #e3f2fd;
            padding: 15px;
            border-radius: 8px;
            margin-top: 15px;
          }
          
          .instructions strong {
            color: #1976d2;
          }
          
          .food-preference {
            display: inline-block;
            background: ${userProfile.foodPreference === 'vegetarian' ? '#4caf50' : userProfile.foodPreference === 'vegan' ? '#8bc34a' : '#ff9800'};
            color: white;
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: bold;
            text-transform: uppercase;
            margin-left: 10px;
          }
          
          @media print {
            body { margin: 15px; background: white; }
            .section { page-break-inside: avoid; }
            .workout-section { page-break-inside: avoid; }
            .meal { page-break-inside: avoid; }
            .header { background: #667eea !important; }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🏋️‍♂️ FitForge AI</h1>
            <div class="subtitle">Personal Fitness & Meal Plan</div>
            <div class="plan-date">Generated for: <strong>${userProfile.name}</strong> | ${new Date().toLocaleDateString()}</div>
          </div>

          <div class="summary-section">
            <h2 style="margin-bottom: 25px; color: #333; text-align: center;">Daily Overview</h2>
            <div class="summary-grid">
              <div class="summary-card calories">
                <h4>Target Calories</h4>
                <div class="value">${plan.calorieTarget}</div>
              </div>
              <div class="summary-card">
                <h4>Meal Calories</h4>
                <div class="value">${totalMealCalories}</div>
              </div>
              <div class="summary-card workout">
                <h4>Workout Duration</h4>
                <div class="value">${userProfile.workoutDuration}m</div>
              </div>
              <div class="summary-card goal">
                <h4>Fitness Goal</h4>
                <div class="value" style="font-size: 16px;">${userProfile.goal.replace('_', ' ').toUpperCase()}</div>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-header">
              👤 Profile Information
            </div>
            <div class="section-content">
              <div class="profile-grid">
                <div class="profile-item"><strong>Age:</strong> ${userProfile.age} years</div>
                <div class="profile-item"><strong>Gender:</strong> ${userProfile.gender}</div>
                <div class="profile-item"><strong>Height:</strong> ${userProfile.height} cm</div>
                <div class="profile-item"><strong>Weight:</strong> ${userProfile.weight} kg</div>
                <div class="profile-item"><strong>BMI:</strong> ${bmi}</div>
                <div class="profile-item"><strong>Activity Level:</strong> ${userProfile.activityLevel.replace('_', ' ')}</div>
                <div class="profile-item"><strong>Workout Frequency:</strong> ${userProfile.workoutFrequency} days/week</div>
                <div class="profile-item"><strong>Food Preference:</strong> ${userProfile.foodPreference.replace('_', ' ')} <span class="food-preference">${userProfile.foodPreference}</span></div>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-header">
              💪 Workout Plan
            </div>
            <div class="section-content">
              <div class="workout-section">
                <h3>🔥 Warm-up</h3>
                ${plan.workoutPlan.warmup.map(exercise => `
                  <div class="exercise">
                    <div class="exercise-title">${exercise.exercise} - ${exercise.duration}</div>
                    ${exercise.description ? `<div class="exercise-details">${exercise.description}</div>` : ''}
                  </div>
                `).join('')}
              </div>

              <div class="workout-section">
                <h3>💯 Main Workout</h3>
                ${plan.workoutPlan.mainWorkout.map(exercise => `
                  <div class="exercise">
                    <div class="exercise-title">${exercise.exercise}</div>
                    ${exercise.sets && exercise.reps ? `<div class="exercise-details"><strong>Sets & Reps:</strong> ${exercise.sets} sets × ${exercise.reps}</div>` : ''}
                    ${exercise.rest ? `<div class="exercise-details"><strong>Rest:</strong> ${exercise.rest}</div>` : ''}
                    ${exercise.description ? `<div class="exercise-details"><strong>Instructions:</strong> ${exercise.description}</div>` : ''}
                  </div>
                `).join('')}
              </div>

              <div class="workout-section">
                <h3>🧘‍♀️ Cool Down</h3>
                ${plan.workoutPlan.cooldown.map(exercise => `
                  <div class="exercise">
                    <div class="exercise-title">${exercise.exercise} - ${exercise.duration}</div>
                    ${exercise.description ? `<div class="exercise-details">${exercise.description}</div>` : ''}
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-header">
              🍽️ Meal Plan <span class="food-preference">${userProfile.foodPreference}</span>
            </div>
            <div class="section-content">
              <div class="meal">
                <h3><span class="meal-icon"></span>🌅 Breakfast: ${plan.mealPlan.breakfast.name}</h3>
                <div class="nutrition-info">
                  <div class="nutrition-item">🔥 ${plan.mealPlan.breakfast.calories} cal</div>
                  <div class="nutrition-item">💪 ${plan.mealPlan.breakfast.protein}g protein</div>
                  <div class="nutrition-item">🌾 ${plan.mealPlan.breakfast.carbs}g carbs</div>
                  <div class="nutrition-item">🥑 ${plan.mealPlan.breakfast.fat}g fat</div>
                </div>
                <div class="ingredients">
                  <h5>🛒 Ingredients:</h5>
                  <ul>
                    ${plan.mealPlan.breakfast.ingredients.map(ingredient => `<li>${ingredient}</li>`).join('')}
                  </ul>
                </div>
                ${plan.mealPlan.breakfast.instructions ? `
                  <div class="instructions">
                    <strong>👨‍🍳 Instructions:</strong> ${plan.mealPlan.breakfast.instructions}
                  </div>
                ` : ''}
              </div>

              <div class="meal">
                <h3><span class="meal-icon"></span>☀️ Lunch: ${plan.mealPlan.lunch.name}</h3>
                <div class="nutrition-info">
                  <div class="nutrition-item">🔥 ${plan.mealPlan.lunch.calories} cal</div>
                  <div class="nutrition-item">💪 ${plan.mealPlan.lunch.protein}g protein</div>
                  <div class="nutrition-item">🌾 ${plan.mealPlan.lunch.carbs}g carbs</div>
                  <div class="nutrition-item">🥑 ${plan.mealPlan.lunch.fat}g fat</div>
                </div>
                <div class="ingredients">
                  <h5>🛒 Ingredients:</h5>
                  <ul>
                    ${plan.mealPlan.lunch.ingredients.map(ingredient => `<li>${ingredient}</li>`).join('')}
                  </ul>
                </div>
                ${plan.mealPlan.lunch.instructions ? `
                  <div class="instructions">
                    <strong>👨‍🍳 Instructions:</strong> ${plan.mealPlan.lunch.instructions}
                  </div>
                ` : ''}
              </div>

              <div class="meal">
                <h3><span class="meal-icon"></span>🌙 Dinner: ${plan.mealPlan.dinner.name}</h3>
                <div class="nutrition-info">
                  <div class="nutrition-item">🔥 ${plan.mealPlan.dinner.calories} cal</div>
                  <div class="nutrition-item">💪 ${plan.mealPlan.dinner.protein}g protein</div>
                  <div class="nutrition-item">🌾 ${plan.mealPlan.dinner.carbs}g carbs</div>
                  <div class="nutrition-item">🥑 ${plan.mealPlan.dinner.fat}g fat</div>
                </div>
                <div class="ingredients">
                  <h5>🛒 Ingredients:</h5>
                  <ul>
                    ${plan.mealPlan.dinner.ingredients.map(ingredient => `<li>${ingredient}</li>`).join('')}
                  </ul>
                </div>
                ${plan.mealPlan.dinner.instructions ? `
                  <div class="instructions">
                    <strong>👨‍🍳 Instructions:</strong> ${plan.mealPlan.dinner.instructions}
                  </div>
                ` : ''}
              </div>

              ${plan.mealPlan.snacks.length > 0 ? `
                <div class="meal">
                  <h3><span class="meal-icon"></span>🍎 Healthy Snacks</h3>
                  ${plan.mealPlan.snacks.map(snack => `
                    <div style="margin: 15px 0; padding: 15px; background: #f8f9fa; border-radius: 8px; border-left: 4px solid #28a745;">
                      <strong>${snack.name}</strong>
                      <div class="nutrition-info" style="margin: 10px 0;">
                        <div class="nutrition-item">🔥 ${snack.calories} cal</div>
                        <div class="nutrition-item">💪 ${snack.protein}g protein</div>
                        <div class="nutrition-item">🌾 ${snack.carbs}g carbs</div>
                        <div class="nutrition-item">🥑 ${snack.fat}g fat</div>
                      </div>
                      ${snack.ingredients ? `<div><small><strong>🛒 Ingredients:</strong> ${snack.ingredients.join(', ')}</small></div>` : ''}
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          </div>

          <div style="text-align: center; margin-top: 40px; padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 15px;">
            <h3>🎯 Stay Consistent, Stay Strong!</h3>
            <p style="margin: 10px 0;">Generated by FitForge AI - Your Personal Fitness Coach</p>
            <small>Remember to consult with healthcare professionals before starting any new fitness program.</small>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}
