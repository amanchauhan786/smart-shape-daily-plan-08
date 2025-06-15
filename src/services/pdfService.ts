
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { FitnessPlan, UserProfile } from '@/types/fitness';

export class PDFService {
  static async generateFitnessPlanPDF(plan: FitnessPlan, userProfile: UserProfile): Promise<void> {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    let yPosition = 20;

    // Header
    pdf.setFontSize(24);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Personal Fitness & Meal Plan', pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 15;

    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Generated for: ${userProfile.name}`, pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 10;
    pdf.text(`Date: ${new Date().toLocaleDateString()}`, pageWidth / 2, yPosition, { align: 'center' });
    yPosition += 20;

    // User Profile Section
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Profile Information', 20, yPosition);
    yPosition += 10;

    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    const profileInfo = [
      `Age: ${userProfile.age} years`,
      `Gender: ${userProfile.gender}`,
      `Height: ${userProfile.height} cm`,
      `Weight: ${userProfile.weight} kg`,
      `Activity Level: ${userProfile.activityLevel.replace('_', ' ')}`,
      `Goal: ${userProfile.goal.replace('_', ' ')}`,
      `Workout Duration: ${userProfile.workoutDuration} minutes`,
      `Workout Frequency: ${userProfile.workoutFrequency} days/week`,
    ];

    profileInfo.forEach(info => {
      pdf.text(info, 20, yPosition);
      yPosition += 5;
    });

    yPosition += 10;

    // Calorie Target
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Daily Calorie Target', 20, yPosition);
    yPosition += 8;
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`${plan.calorieTarget} calories`, 20, yPosition);
    yPosition += 15;

    // Check if we need a new page
    if (yPosition > pageHeight - 50) {
      pdf.addPage();
      yPosition = 20;
    }

    // Workout Plan Section
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Workout Plan', 20, yPosition);
    yPosition += 10;

    // Warmup
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Warm-up:', 20, yPosition);
    yPosition += 7;
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');

    plan.workoutPlan.warmup.forEach(exercise => {
      if (yPosition > pageHeight - 20) {
        pdf.addPage();
        yPosition = 20;
      }
      pdf.text(`• ${exercise.exercise} - ${exercise.duration}`, 25, yPosition);
      yPosition += 5;
      if (exercise.description) {
        const splitDescription = pdf.splitTextToSize(`  ${exercise.description}`, pageWidth - 50);
        pdf.text(splitDescription, 25, yPosition);
        yPosition += splitDescription.length * 4;
      }
      yPosition += 3;
    });

    yPosition += 5;

    // Main Workout
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Main Workout:', 20, yPosition);
    yPosition += 7;
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');

    plan.workoutPlan.mainWorkout.forEach(exercise => {
      if (yPosition > pageHeight - 20) {
        pdf.addPage();
        yPosition = 20;
      }
      const exerciseInfo = exercise.sets && exercise.reps 
        ? `• ${exercise.exercise} - ${exercise.sets} sets × ${exercise.reps}`
        : `• ${exercise.exercise}`;
      pdf.text(exerciseInfo, 25, yPosition);
      yPosition += 5;
      if (exercise.rest) {
        pdf.text(`  Rest: ${exercise.rest}`, 25, yPosition);
        yPosition += 4;
      }
      if (exercise.description) {
        const splitDescription = pdf.splitTextToSize(`  ${exercise.description}`, pageWidth - 50);
        pdf.text(splitDescription, 25, yPosition);
        yPosition += splitDescription.length * 4;
      }
      yPosition += 3;
    });

    yPosition += 5;

    // Cooldown
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Cool Down:', 20, yPosition);
    yPosition += 7;
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');

    plan.workoutPlan.cooldown.forEach(exercise => {
      if (yPosition > pageHeight - 20) {
        pdf.addPage();
        yPosition = 20;
      }
      pdf.text(`• ${exercise.exercise} - ${exercise.duration}`, 25, yPosition);
      yPosition += 5;
      if (exercise.description) {
        const splitDescription = pdf.splitTextToSize(`  ${exercise.description}`, pageWidth - 50);
        pdf.text(splitDescription, 25, yPosition);
        yPosition += splitDescription.length * 4;
      }
      yPosition += 3;
    });

    // Check if we need a new page for meal plan
    if (yPosition > pageHeight - 50) {
      pdf.addPage();
      yPosition = 20;
    } else {
      yPosition += 15;
    }

    // Meal Plan Section
    pdf.setFontSize(16);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Meal Plan', 20, yPosition);
    yPosition += 10;

    const meals = [
      { name: 'Breakfast', data: plan.mealPlan.breakfast },
      { name: 'Lunch', data: plan.mealPlan.lunch },
      { name: 'Dinner', data: plan.mealPlan.dinner }
    ];

    meals.forEach(meal => {
      if (yPosition > pageHeight - 40) {
        pdf.addPage();
        yPosition = 20;
      }

      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`${meal.name}: ${meal.data.name}`, 20, yPosition);
      yPosition += 7;

      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Calories: ${meal.data.calories} | Protein: ${meal.data.protein}g | Carbs: ${meal.data.carbs}g | Fat: ${meal.data.fat}g`, 20, yPosition);
      yPosition += 6;

      pdf.text('Ingredients:', 20, yPosition);
      yPosition += 4;
      meal.data.ingredients.forEach(ingredient => {
        pdf.text(`• ${ingredient}`, 25, yPosition);
        yPosition += 4;
      });

      if (meal.data.instructions) {
        yPosition += 2;
        pdf.text('Instructions:', 20, yPosition);
        yPosition += 4;
        const splitInstructions = pdf.splitTextToSize(meal.data.instructions, pageWidth - 40);
        pdf.text(splitInstructions, 25, yPosition);
        yPosition += splitInstructions.length * 4;
      }
      yPosition += 8;
    });

    // Snacks
    if (plan.mealPlan.snacks.length > 0) {
      if (yPosition > pageHeight - 30) {
        pdf.addPage();
        yPosition = 20;
      }

      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Snacks:', 20, yPosition);
      yPosition += 7;

      plan.mealPlan.snacks.forEach(snack => {
        if (yPosition > pageHeight - 20) {
          pdf.addPage();
          yPosition = 20;
        }
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`• ${snack.name} (${snack.calories} cal)`, 25, yPosition);
        yPosition += 5;
      });
    }

    // Save the PDF
    pdf.save(`${userProfile.name.replace(/\s+/g, '_')}_Fitness_Plan.pdf`);
  }
}
