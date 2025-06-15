
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WorkoutPlan } from "@/types/fitness";
import { Play, Dumbbell, Heart, Zap } from "lucide-react";

interface WorkoutSectionProps {
  workoutPlan: WorkoutPlan;
}

const WorkoutSection = ({ workoutPlan }: WorkoutSectionProps) => {
  return (
    <div className="space-y-6">
      {/* Warmup */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-orange-600">
            <Zap className="w-5 h-5" />
            Warm-up
          </CardTitle>
          <CardDescription>Prepare your body for the workout</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {workoutPlan.warmup.map((exercise, index) => (
              <div key={index} className="flex items-start space-x-4 p-4 border rounded-lg">
                <div className="bg-orange-100 p-2 rounded-full">
                  <Play className="w-4 h-4 text-orange-600" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold">{exercise.exercise}</h4>
                  <p className="text-sm text-gray-600 mt-1">{exercise.description}</p>
                  <div className="mt-2">
                    {exercise.duration && (
                      <Badge variant="outline" className="mr-2">
                        {exercise.duration}
                      </Badge>
                    )}
                    {exercise.sets && exercise.reps && (
                      <Badge variant="outline" className="mr-2">
                        {exercise.sets} sets × {exercise.reps}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Workout */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-600">
            <Dumbbell className="w-5 h-5" />
            Main Workout
          </CardTitle>
          <CardDescription>The core of your training session</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {workoutPlan.mainWorkout.map((exercise, index) => (
              <div key={index} className="flex items-start space-x-4 p-4 border rounded-lg">
                <div className="bg-blue-100 p-2 rounded-full">
                  <div className="w-4 h-4 bg-blue-600 rounded text-white text-xs flex items-center justify-center font-bold">
                    {index + 1}
                  </div>
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold">{exercise.exercise}</h4>
                  <p className="text-sm text-gray-600 mt-1">{exercise.description}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {exercise.sets && exercise.reps && (
                      <Badge variant="default">
                        {exercise.sets} sets × {exercise.reps}
                      </Badge>
                    )}
                    {exercise.duration && (
                      <Badge variant="default">
                        {exercise.duration}
                      </Badge>
                    )}
                    {exercise.rest && (
                      <Badge variant="outline">
                        Rest: {exercise.rest}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Cooldown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-600">
            <Heart className="w-5 h-5" />
            Cool Down
          </CardTitle>
          <CardDescription>Recovery and flexibility work</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {workoutPlan.cooldown.map((exercise, index) => (
              <div key={index} className="flex items-start space-x-4 p-4 border rounded-lg">
                <div className="bg-green-100 p-2 rounded-full">
                  <Heart className="w-4 h-4 text-green-600" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold">{exercise.exercise}</h4>
                  <p className="text-sm text-gray-600 mt-1">{exercise.description}</p>
                  <div className="mt-2">
                    {exercise.duration && (
                      <Badge variant="outline">
                        {exercise.duration}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default WorkoutSection;
