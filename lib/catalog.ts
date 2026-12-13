import type { PlannedExercise, Routine } from './domain';
export type Exercise = {
  id: string;
  name: string;
  muscle: string;
  equipment: 'gym' | 'home' | 'bodyweight';
  category: 'Push' | 'Pull' | 'Legs' | 'Core';
  instructions: string[];
  mistakes: string[];
  cue: string;
  tempo: string;
};
const movement = (
  id: string,
  name: string,
  muscle: string,
  equipment: Exercise['equipment'],
  category: Exercise['category'],
  instructions: string[],
  cue: string,
): Exercise => ({
  id,
  name,
  muscle,
  equipment,
  category,
  instructions,
  cue,
  tempo: 'Controlled lowering, smooth lift',
  mistakes: [
    'Using a load that changes your technique',
    'Rushing the lowering phase',
    'Holding a painful range of motion',
  ],
});
export const EXERCISES: Exercise[] = [
  movement(
    'bench',
    'Barbell Bench Press',
    'Chest',
    'gym',
    'Push',
    [
      'Set the safety arms and lie on the bench with feet stable.',
      'Grip the bar evenly and lower it toward your chest under control.',
      'Press back up while keeping your upper back supported.',
    ],
    'Use a spotter or safety bars; stop for pain.',
  ),
  movement(
    'press',
    'Dumbbell Shoulder Press',
    'Shoulders',
    'home',
    'Push',
    [
      'Sit or stand with your torso braced.',
      'Bring dumbbells to shoulder height.',
      'Press overhead through a comfortable range, then lower slowly.',
    ],
    'Avoid arching your lower back to finish a rep.',
  ),
  movement(
    'pushup',
    'Push-Up',
    'Chest',
    'bodyweight',
    'Push',
    [
      'Place hands slightly wider than your shoulders.',
      'Keep a straight line from head to heels; lower your chest.',
      'Press the floor away. Use an incline if needed.',
    ],
    'Move your shoulders, hips and heels together.',
  ),
  movement(
    'row',
    'Dumbbell Row',
    'Back',
    'home',
    'Pull',
    [
      'Support your free hand on a stable bench.',
      'Keep your back steady and let the weight hang.',
      'Pull toward your hip, pause, then lower.',
    ],
    'Move your elbow without twisting your torso.',
  ),
  movement(
    'pulldown',
    'Lat Pulldown',
    'Back',
    'gym',
    'Pull',
    [
      'Adjust the thigh support and take an even grip.',
      'Pull the bar toward your upper chest.',
      'Return with control without leaning far back.',
    ],
    'Keep your shoulders comfortable; do not pull behind your neck.',
  ),
  movement(
    'squat',
    'Goblet Squat',
    'Quads',
    'home',
    'Legs',
    [
      'Hold a dumbbell close to your chest.',
      'Sit down between your hips while keeping feet supported.',
      'Stand back up through a comfortable range.',
    ],
    'Choose a depth you can control without pain.',
  ),
  movement(
    'barbell-squat',
    'Barbell Squat',
    'Quads',
    'gym',
    'Legs',
    [
      'Set safety bars and place the bar securely on your upper back.',
      'Brace, bend your knees and hips, and lower with control.',
      'Stand while keeping the bar balanced over your feet.',
    ],
    'Use safety bars and a load that allows steady technique.',
  ),
  movement(
    'hinge',
    'Romanian Deadlift',
    'Hamstrings',
    'home',
    'Legs',
    [
      'Stand with dumbbells at your thighs and knees softly bent.',
      'Push your hips back and lower the weights close to your legs.',
      'Stand by bringing the hips forward, without leaning back.',
    ],
    'Stop the descent before your back starts to round.',
  ),
  movement(
    'lunge',
    'Reverse Lunge',
    'Glutes',
    'bodyweight',
    'Legs',
    [
      'Stand tall with space behind you.',
      'Step one foot back and bend both knees under control.',
      'Press through the front foot to return; switch sides.',
    ],
    'Use support for balance when needed.',
  ),
  movement(
    'curl',
    'Dumbbell Curl',
    'Biceps',
    'home',
    'Pull',
    [
      'Stand with elbows close to your torso.',
      'Curl the weights without swinging.',
      'Lower slowly to your starting position.',
    ],
    'Keep your shoulders steady.',
  ),
  movement(
    'triceps',
    'Cable Triceps Pressdown',
    'Triceps',
    'gym',
    'Push',
    [
      'Stand at a cable station with elbows at your sides.',
      'Extend your elbows to press the handle down.',
      'Return with control without flaring your elbows.',
    ],
    'Start light and keep wrists comfortable.',
  ),
  movement(
    'lateral',
    'Dumbbell Lateral Raise',
    'Shoulders',
    'home',
    'Push',
    [
      'Hold light dumbbells at your sides.',
      'Raise your arms out toward shoulder height.',
      'Lower with control without shrugging or swinging.',
    ],
    'Use a comfortable arm angle and a light load.',
  ),
  movement(
    'plank',
    'Forearm Plank',
    'Core',
    'bodyweight',
    'Core',
    [
      'Place forearms under your shoulders.',
      'Step your feet back and brace your torso.',
      'Breathe steadily and end the hold when your position changes.',
    ],
    'Log seconds as repetitions for timed holds.',
  ),
  movement(
    'deadbug',
    'Dead Bug',
    'Core',
    'bodyweight',
    'Core',
    [
      'Lie on your back with arms up and knees bent.',
      'Extend the opposite arm and leg within a controlled range.',
      'Return and switch sides, keeping your torso steady.',
    ],
    'Shorten the movement if your lower back lifts.',
  ),
  movement(
    'bridge',
    'Glute Bridge',
    'Glutes',
    'bodyweight',
    'Legs',
    [
      'Lie on your back with knees bent and feet flat.',
      'Lift your hips while keeping your ribs controlled.',
      'Lower slowly to the floor.',
    ],
    'Avoid finishing by arching the lower back.',
  ),
  movement(
    'bandrow',
    'Resistance Band Row',
    'Back',
    'home',
    'Pull',
    [
      'Anchor the band to a secure point.',
      'Keep your torso steady and pull your elbows back.',
      'Return with control.',
    ],
    'Inspect the band and anchor before every session.',
  ),
];
export function templateRoutine(
  equipment: Routine['equipment'],
  focus: string,
  duration: number,
  difficulty: string,
): Omit<Routine, 'id'> {
  const eligible = EXERCISES.filter(
    (e) =>
      (equipment === 'gym' || e.equipment !== 'gym') &&
      (equipment !== 'bodyweight' || e.equipment === 'bodyweight'),
  );
  const focused = focus === 'Full body' ? eligible : eligible.filter((e) => e.category === focus);
  const pool =
    focused.length >= 3 ? focused : [...focused, ...eligible.filter((e) => !focused.includes(e))];
  const count = duration <= 30 ? 3 : duration <= 45 ? 4 : 5;
  return {
    title: `${focused.length ? focus : 'Full body'} / ${equipment === 'gym' ? 'Gym' : equipment === 'home' ? 'Home' : 'Bodyweight'}`,
    equipment,
    duration,
    warmup: 'Begin with easy movement and practice each first exercise without a challenging load.',
    cooldown: 'Finish with easy movement and comfortable mobility; record how the session felt.',
    exercises: pool.slice(0, count).map((e) => ({
      exercise_id: e.id,
      name: e.name,
      muscle: e.muscle,
      sets: difficulty === 'Easy' ? 2 : difficulty === 'Challenging' ? 4 : 3,
      reps: e.category === 'Core' ? 20 : difficulty === 'Challenging' ? 8 : 10,
      rest_seconds: e.category === 'Core' ? 45 : 90,
    })),
  };
}
export type Ingredient = { name: string; amount: number; unit: string };
export type Recipe = {
  id: string;
  name: string;
  category: string;
  diet: string[];
  minutes: number;
  cals: number;
  protein: number;
  carbs: number;
  fats: number;
  ingredients: Ingredient[];
  instructions: string[];
  accent: string;
};
export const RECIPES: Recipe[] = [
  {
    id: 'oats',
    name: 'Berry overnight oats',
    category: 'Breakfast',
    diet: ['Vegetarian'],
    minutes: 5,
    cals: 410,
    protein: 22,
    carbs: 58,
    fats: 11,
    accent: '#c4d6b9',
    ingredients: [
      { name: 'Rolled oats', amount: 60, unit: 'g' },
      { name: 'Plain Greek yogurt', amount: 150, unit: 'g' },
      { name: 'Mixed berries', amount: 80, unit: 'g' },
      { name: 'Chia seeds', amount: 10, unit: 'g' },
    ],
    instructions: [
      'Mix oats, yogurt and a little water or milk to your preferred consistency.',
      'Stir in berries and chia seeds.',
      'Cover and refrigerate overnight; keep chilled until serving.',
    ],
  },
  {
    id: 'chicken-bowl',
    name: 'Chicken, rice & greens',
    category: 'Lunch',
    diet: ['High protein', 'Dairy free'],
    minutes: 30,
    cals: 560,
    protein: 47,
    carbs: 64,
    fats: 13,
    accent: '#b7d4af',
    ingredients: [
      { name: 'Chicken breast', amount: 150, unit: 'g' },
      { name: 'Cooked rice', amount: 180, unit: 'g' },
      { name: 'Broccoli', amount: 120, unit: 'g' },
      { name: 'Olive oil', amount: 10, unit: 'ml' },
    ],
    instructions: [
      'Cook rice according to its package instructions.',
      'Cook chicken thoroughly and steam the broccoli.',
      'Assemble the bowl, season to taste and add the measured oil.',
    ],
  },
  {
    id: 'tofu-bowl',
    name: 'Tofu & quinoa bowl',
    category: 'Lunch',
    diet: ['Vegetarian', 'Vegan', 'Dairy free'],
    minutes: 25,
    cals: 520,
    protein: 29,
    carbs: 57,
    fats: 20,
    accent: '#bccfc2',
    ingredients: [
      { name: 'Firm tofu', amount: 180, unit: 'g' },
      { name: 'Cooked quinoa', amount: 150, unit: 'g' },
      { name: 'Mixed vegetables', amount: 150, unit: 'g' },
      { name: 'Olive oil', amount: 5, unit: 'ml' },
    ],
    instructions: [
      'Pat tofu dry and cut into cubes.',
      'Cook in a skillet with the measured oil until heated through.',
      'Serve over quinoa with cooked vegetables and seasoning.',
    ],
  },
  {
    id: 'salmon',
    name: 'Salmon & sweet potato',
    category: 'Dinner',
    diet: ['High protein', 'Dairy free'],
    minutes: 35,
    cals: 590,
    protein: 38,
    carbs: 49,
    fats: 27,
    accent: '#d7dcbc',
    ingredients: [
      { name: 'Salmon fillet', amount: 150, unit: 'g' },
      { name: 'Sweet potato', amount: 220, unit: 'g' },
      { name: 'Green beans', amount: 120, unit: 'g' },
      { name: 'Olive oil', amount: 5, unit: 'ml' },
    ],
    instructions: [
      'Roast cubed sweet potato with the measured oil.',
      'Cook salmon thoroughly using your preferred method.',
      'Steam green beans and serve together.',
    ],
  },
  {
    id: 'lentil',
    name: 'Lentil & vegetable stew',
    category: 'Dinner',
    diet: ['Vegetarian', 'Vegan', 'Dairy free'],
    minutes: 35,
    cals: 460,
    protein: 24,
    carbs: 73,
    fats: 9,
    accent: '#c1d3be',
    ingredients: [
      { name: 'Cooked lentils', amount: 250, unit: 'g' },
      { name: 'Chopped tomatoes', amount: 150, unit: 'g' },
      { name: 'Carrots', amount: 100, unit: 'g' },
      { name: 'Olive oil', amount: 5, unit: 'ml' },
    ],
    instructions: [
      'Soften the chopped carrots in the measured oil.',
      'Add tomatoes, lentils, water and seasoning.',
      'Simmer until the vegetables are tender.',
    ],
  },
  {
    id: 'yogurt',
    name: 'Yogurt, apple & walnuts',
    category: 'Snack',
    diet: ['Vegetarian', 'High protein'],
    minutes: 5,
    cals: 290,
    protein: 23,
    carbs: 26,
    fats: 11,
    accent: '#c7dbd0',
    ingredients: [
      { name: 'Plain Greek yogurt', amount: 200, unit: 'g' },
      { name: 'Apple', amount: 120, unit: 'g' },
      { name: 'Walnuts', amount: 15, unit: 'g' },
    ],
    instructions: [
      'Chop the apple.',
      'Add to yogurt and top with measured walnuts.',
      'Keep refrigerated until ready to eat.',
    ],
  },
  {
    id: 'egg-toast',
    name: 'Eggs on wholegrain toast',
    category: 'Breakfast',
    diet: ['Vegetarian', 'Dairy free'],
    minutes: 12,
    cals: 390,
    protein: 21,
    carbs: 36,
    fats: 18,
    accent: '#e0ddbd',
    ingredients: [
      { name: 'Eggs', amount: 2, unit: 'each' },
      { name: 'Wholegrain bread', amount: 2, unit: 'slices' },
      { name: 'Spinach', amount: 50, unit: 'g' },
      { name: 'Olive oil', amount: 5, unit: 'ml' },
    ],
    instructions: [
      'Toast the bread.',
      'Cook eggs and spinach with the measured oil.',
      'Serve together and season to taste.',
    ],
  },
  {
    id: 'chickpea',
    name: 'Chickpea crunch salad',
    category: 'Lunch',
    diet: ['Vegetarian', 'Vegan', 'Dairy free'],
    minutes: 15,
    cals: 450,
    protein: 18,
    carbs: 60,
    fats: 17,
    accent: '#b7d8c0',
    ingredients: [
      { name: 'Cooked chickpeas', amount: 200, unit: 'g' },
      { name: 'Cucumber', amount: 100, unit: 'g' },
      { name: 'Tomatoes', amount: 100, unit: 'g' },
      { name: 'Olive oil', amount: 10, unit: 'ml' },
    ],
    instructions: [
      'Rinse and drain the chickpeas.',
      'Chop cucumber and tomatoes.',
      'Combine with oil, lemon juice and seasoning.',
    ],
  },
];
export function recipeFood(recipe: Recipe, date: string, servings = 1) {
  return {
    log_date: date,
    meal_type: recipe.category as 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack',
    food_name: recipe.name,
    cals: Math.round(recipe.cals * servings),
    protein: Math.round(recipe.protein * servings),
    carbs: Math.round(recipe.carbs * servings),
    fats: Math.round(recipe.fats * servings),
    recipe_id: recipe.id,
    servings,
  };
}
export const MUSCLE_GROUPS = [
  'Chest',
  'Back',
  'Shoulders',
  'Quads',
  'Hamstrings',
  'Glutes',
  'Biceps',
  'Triceps',
  'Core',
];
export function exerciseMuscle(name: string) {
  return (
    EXERCISES.find((e) => e.name.toLowerCase() === name.trim().toLowerCase())?.muscle || 'Other'
  );
}
export function plannedExercise(e: Exercise): PlannedExercise {
  return {
    exercise_id: e.id,
    name: e.name,
    muscle: e.muscle,
    sets: 3,
    reps: e.category === 'Core' ? 20 : 10,
    rest_seconds: 90,
  };
}
