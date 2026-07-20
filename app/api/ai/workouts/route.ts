import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { userContext, gymMode = 'gym', targetDuration = 60, difficulty = 'Standard' } = body;

    const phase = (userContext?.current_phase || 'CUTTING').toUpperCase();
    const isHome = gymMode === 'home';
    const isBeast = difficulty === 'Beast';
    const isEasy = difficulty === 'Easy';

    // RPE multiplier based on difficulty
    const targetRpe = isBeast ? 9.5 : isEasy ? 7.0 : 8.5;
    const setMultiplier = isBeast ? 5 : isEasy ? 3 : 4;

    // Home vs Gym movement database
    const homeExercises = [
      {
        id: 'home-1',
        name: 'Dumbbell Floor Press',
        category: 'push',
        targetMuscles: 'Pectoralis Major, Triceps',
        secondaryMuscles: 'Front Deltoids',
        sets: setMultiplier,
        reps: '10-12',
        rpe: targetRpe,
        tempo: '3-0-1-0',
        restSec: 75,
        weightKg: 24,
        previousPR: '30 kg × 10 reps',
        lastWorkoutStats: '22 kg × 12 reps',
        notes: 'Keep elbows at 45 degrees. Squeeze chest at peak lock out.',
        executionSteps: ['Lie flat on floor with dumbbells at chest height', 'Press upwards until arms lock out', 'Lower slowly until triceps touch floor'],
        commonMistakes: ['Flaring elbows 90 degrees', 'Arching back excessively'],
        breathingCue: 'Exhale on press; inhale on lowering.',
        safetyTip: 'Gently lower dumbbells to sides when finished.',
      },
      {
        id: 'home-2',
        name: 'Standing Dumbbell Shoulder Press',
        category: 'push',
        targetMuscles: 'Anterior & Side Deltoids',
        secondaryMuscles: 'Triceps, Core',
        sets: setMultiplier,
        reps: '8-10',
        rpe: targetRpe,
        tempo: '2-0-1-0',
        restSec: 75,
        weightKg: 18,
        previousPR: '24 kg × 8 reps',
        lastWorkoutStats: '16 kg × 10 reps',
        notes: 'Brace core tightly. Press dumbbells overhead in neutral or palms-forward grip.',
        executionSteps: ['Stand shoulder-width apart holding dumbbells at shoulder level', 'Press overhead until arms extend', 'Lower back to shoulders under control'],
        commonMistakes: ['Excessive arching of spine', 'Using momentum from legs'],
        breathingCue: 'Exhale on overhead press; inhale on lowering.',
        safetyTip: 'Keep glutes squeezed to support lower back.',
      },
      {
        id: 'home-3',
        name: 'Deficit Push-Ups (Feet Elevated)',
        category: 'push',
        targetMuscles: 'Upper Pectorals & Front Delts',
        secondaryMuscles: 'Triceps, Core Stabilization',
        sets: 3,
        reps: '12-15',
        rpe: targetRpe,
        tempo: '3-1-1-0',
        restSec: 60,
        weightKg: 0,
        previousPR: '20 BW reps',
        lastWorkoutStats: '15 BW reps',
        notes: 'Elevate feet on chair or couch to shift emphasis onto upper chest.',
        executionSteps: ['Place feet on elevated surface and hands on floor', 'Lower chest to floor over 3 seconds', 'Press up explosively'],
        commonMistakes: ['Sagging hips', 'Short range of motion'],
        breathingCue: 'Inhale on way down; exhale on press.',
        safetyTip: 'Maintain rigid plank alignment.',
      },
      {
        id: 'home-4',
        name: 'Dumbbell Lateral Raise',
        category: 'push',
        targetMuscles: 'Lateral Deltoids (Shoulder Cap)',
        secondaryMuscles: 'Upper Trapezius',
        sets: 4,
        reps: '15-20',
        rpe: targetRpe,
        tempo: '2-1-2-0',
        restSec: 45,
        weightKg: 10,
        previousPR: '14 kg × 15 reps',
        lastWorkoutStats: '8 kg × 18 reps',
        notes: 'Lead with elbows. Slight forward lean to isolate side delt.',
        executionSteps: ['Hold dumbbells at sides with soft elbows', 'Raise out to sides until parallel to floor', 'Pause 1s at top'],
        commonMistakes: ['Swinging torso', 'Shrugging traps'],
        breathingCue: 'Exhale on raise; inhale on lowering.',
        safetyTip: 'Use light weight with strict tempo.',
      },
      {
        id: 'home-5',
        name: 'Diamond Push-Ups (Tricep Focus)',
        category: 'push',
        targetMuscles: 'Triceps Brachii & Inner Pecs',
        secondaryMuscles: 'Anterior Deltoid',
        sets: 3,
        reps: '12-15',
        rpe: targetRpe,
        tempo: '3-0-1-0',
        restSec: 60,
        weightKg: 0,
        previousPR: '18 BW reps',
        lastWorkoutStats: '12 BW reps',
        notes: 'Place thumbs and index fingers together forming a diamond shape.',
        executionSteps: ['Form diamond shape with hands under chest', 'Lower chest to hands', 'Press up focusing on tricep extension'],
        commonMistakes: ['Elbow flaring', 'Flared lower back'],
        breathingCue: 'Inhale on descent; exhale on lockout.',
        safetyTip: 'Drop to knees if form degrades.',
      },
    ];

    const gymExercises = [
      {
        id: 'gym-1',
        name: 'Barbell Bench Press',
        category: 'push',
        targetMuscles: 'Pectoralis Major, Front Delts',
        secondaryMuscles: 'Triceps Brachii',
        sets: setMultiplier,
        reps: isBeast ? '5-6' : '8-10',
        rpe: targetRpe,
        tempo: '3-0-1-0',
        restSec: 90,
        weightKg: isBeast ? 100 : 85,
        previousPR: '115 kg × 5 reps',
        lastWorkoutStats: '82.5 kg × 8 reps',
        notes: 'Retract scapula and drive through heels. Explosive concentric press.',
        executionSteps: ['Lie flat on bench', 'Grip bar shoulder-width plus 2 inches', 'Lower to mid-chest in 3s', 'Press forcefully overhead'],
        commonMistakes: ['Bouncing bar off sternum', 'Lifting glutes off bench'],
        breathingCue: 'Exhale on press past sticking point.',
        safetyTip: 'Use safety bars or spotter on heavy sets.',
      },
      {
        id: 'gym-2',
        name: 'Incline Dumbbell Press',
        category: 'push',
        targetMuscles: 'Clavicular Pec Head (Upper Chest)',
        secondaryMuscles: 'Anterior Deltoids, Triceps',
        sets: setMultiplier,
        reps: '8-10',
        rpe: targetRpe,
        tempo: '2-1-1-0',
        restSec: 75,
        weightKg: isBeast ? 38 : 32,
        previousPR: '40 kg × 8 reps',
        lastWorkoutStats: '30 kg × 10 reps',
        notes: '30-degree incline bench angle. Deep chest stretch at bottom.',
        executionSteps: ['Set bench to 30 degrees', 'Kick DBs up to shoulder level', 'Press upwards to ceiling'],
        commonMistakes: ['Bench angle too steep', 'Clashing DBs at top'],
        breathingCue: 'Inhale on stretch; exhale on press.',
        safetyTip: 'Lower dumbbells to thighs carefully.',
      },
      {
        id: 'gym-3',
        name: 'Standing Overhead Barbell Press',
        category: 'push',
        targetMuscles: 'Anterior & Lateral Deltoids',
        secondaryMuscles: 'Triceps, Core',
        sets: setMultiplier,
        reps: '6-8',
        rpe: targetRpe,
        tempo: '2-0-1-0',
        restSec: 90,
        weightKg: isBeast ? 65 : 55,
        previousPR: '70 kg × 5 reps',
        lastWorkoutStats: '52.5 kg × 7 reps',
        notes: 'Strict overhead press. Lock out bar over ears.',
        executionSteps: ['Unrack bar at shoulder height', 'Brace core and glutes', 'Press bar vertically overhead'],
        commonMistakes: ['Arching lower back'],
        breathingCue: 'Brace belly with air; exhale at lockout.',
        safetyTip: 'Rerack carefully at end of set.',
      },
      {
        id: 'gym-4',
        name: 'Cable Pec Fly',
        category: 'push',
        targetMuscles: 'Inner Pectorals & Squeeze',
        secondaryMuscles: 'Front Deltoid',
        sets: 3,
        reps: '12-15',
        rpe: targetRpe,
        tempo: '2-1-2-0',
        restSec: 60,
        weightKg: 18,
        previousPR: '22.5 kg × 12 reps',
        lastWorkoutStats: '16 kg × 15 reps',
        notes: 'Focus on bringing elbows together for peak contraction.',
        executionSteps: ['Set pulleys at chest height', 'Sweep arms in wide arc', 'Squeeze chest for 1s'],
        commonMistakes: ['Bending elbows into press'],
        breathingCue: 'Exhale on squeeze.',
        safetyTip: 'Keep slight bend in elbows.',
      },
      {
        id: 'gym-5',
        name: 'Overhead Cable Tricep Extension',
        category: 'push',
        targetMuscles: 'Triceps Long Head',
        secondaryMuscles: 'Triceps Lateral Head',
        sets: 3,
        reps: '12-15',
        rpe: targetRpe,
        tempo: '3-0-1-0',
        restSec: 60,
        weightKg: 28,
        previousPR: '35 kg × 10 reps',
        lastWorkoutStats: '25 kg × 14 reps',
        notes: 'Maintain stretch on triceps long head at bottom.',
        executionSteps: ['Attach rope to high pulley', 'Extend arms overhead', 'Spread rope ends at lockout'],
        commonMistakes: ['Flaring elbows'],
        breathingCue: 'Exhale on extension.',
        safetyTip: 'Stagger feet for balance.',
      },
    ];

    // Pick exercises based on gymMode & targetDuration
    let selectedList = isHome ? homeExercises : gymExercises;
    if (targetDuration <= 30) {
      selectedList = selectedList.slice(0, 3);
    } else if (targetDuration <= 45) {
      selectedList = selectedList.slice(0, 4);
    }

    const titlePrefix = isHome ? 'HOME DUMBBELL PROTOCOL' : 'COMMERCIAL GYM PROTOCOL';
    const tierSuffix = isBeast ? 'BEAST VOLUME OVERLOAD' : isEasy ? 'DELOAD RECOVERY TIER' : 'STANDARD HYPERTROPHY';

    const generatedResponse = {
      workout_title: `${titlePrefix} // ${tierSuffix}`,
      focus: isHome ? 'Home Dumbbell, Bodyweight & Core' : 'Barbell, Dumbbell & Cable Isolation',
      estimated_duration: `${targetDuration} min`,
      warmup: isHome
        ? '3 min Arm Circles & Jumping Jacks + 15 Push-Ups'
        : '5 min Treadmill Walk + 15 Band Pull-aparts + 2 Warmup Sets @ 50% load',
      exercises: selectedList,
      cooldown: '5 min Diaphragmatic Breathing + Pec & Tricep Static Stretch',
      ai_note: `AI Custom Workout Calculated: Mode = ${gymMode.toUpperCase()}, Duration = ${targetDuration}m, Tier = ${difficulty.toUpperCase()}, Phase = ${phase}.`,
    };

    return NextResponse.json(generatedResponse);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
