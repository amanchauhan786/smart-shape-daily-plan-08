
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MealPlan } from "@/types/fitness";
import { Coffee, Sun, Moon, Apple } from "lucide-react";

interface MealSectionProps {
  mealPlan: MealPlan;
}

const MealSection = ({ mealPlan }: MealSectionProps) => {
  const meals = [
    { data: mealPlan.breakfast, icon: Coffee, title: "Breakfast", color: "orange" },
    { data: mealPlan.lunch, icon: Sun, title: "Lunch", color: "yellow" },
    { data: mealPlan.dinner, icon: Moon, title: "Dinner", color: "blue" },
  ];

  return (
    <div className="space-y-6">
      {meals.map(({ data, icon: Icon, title, color }) => (
        <Card key={title}>
          <CardHeader>
            <CardTitle className={`flex items-center gap-2 text-${color}-600`}>
              <Icon className="w-5 h-5" />
              {title}
            </CardTitle>
            <CardDescription>{data.name}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">
                  {data.calories} cal
                </Badge>
                <Badge variant="outline">
                  P: {data.protein}g
                </Badge>
                <Badge variant="outline">
                  C: {data.carbs}g
                </Badge>
                <Badge variant="outline">
                  F: {data.fat}g
                </Badge>
              </div>
              
              <div>
                <h4 className="font-semibold mb-2">Ingredients:</h4>
                <ul className="list-disc list-inside text-sm space-y-1">
                  {data.ingredients.map((ingredient, index) => (
                    <li key={index} className="text-gray-600">{ingredient}</li>
                  ))}
                </ul>
              </div>
              
              {data.instructions && (
                <div>
                  <h4 className="font-semibold mb-2">Instructions:</h4>
                  <p className="text-sm text-gray-600">{data.instructions}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}

      {mealPlan.snacks.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-600">
              <Apple className="w-5 h-5" />
              Snacks
            </CardTitle>
            <CardDescription>Healthy options between meals</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mealPlan.snacks.map((snack, index) => (
                <div key={index} className="p-4 border rounded-lg">
                  <h4 className="font-semibold">{snack.name}</h4>
                  <div className="flex flex-wrap gap-2 mt-2 mb-3">
                    <Badge variant="secondary">
                      {snack.calories} cal
                    </Badge>
                    <Badge variant="outline">
                      P: {snack.protein}g
                    </Badge>
                    <Badge variant="outline">
                      C: {snack.carbs}g
                    </Badge>
                    <Badge variant="outline">
                      F: {snack.fat}g
                    </Badge>
                  </div>
                  <div>
                    <h5 className="text-sm font-medium mb-1">Ingredients:</h5>
                    <ul className="list-disc list-inside text-sm space-y-1">
                      {snack.ingredients.map((ingredient, ingredientIndex) => (
                        <li key={ingredientIndex} className="text-gray-600">{ingredient}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MealSection;
