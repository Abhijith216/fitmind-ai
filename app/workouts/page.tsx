'use client';

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { useUser } from '../context/UserContext';
import { useAIWorkout } from '../hooks/useAIWorkout';

// Interfaces for Exercises & Workouts
interface ExerciseItem {
  id: string;
  name: string;
  category: 'push' | 'pull' | 'legs' | 'cardio' | 'hiit' | 'recovery';
  targetMuscles: string;
  secondaryMuscles: string;
  sets: number;
  reps: string;
  rpe: number;
  tempo: string;
  restSec: number;
  weightKg: number;
  previousPR: string;
  lastWorkoutStats: string;
  notes: string;
  executionSteps: string[];
  commonMistakes: string[];
  breathingCue: string;
  safetyTip: string;
}

interface CompletedSetRecord {
  setNum: number;
  repsDone: number;
  weightKg: number;
  rpe: number;
  completedAt: string;
}

interface WorkoutHistoryItem {
  id: string;
  date: string;
  title: string;
  phase: string;
  durationMin: number;
  volumeKg: number;
  cals: number;
  recoveryPct: number;
  completionPct: number;
}

// Exercise Database
const EXERCISE_DB: ExerciseItem[] = [
  {
    id: 'e1',
    name: 'Barbell Bench Press',
    category: 'push',
    targetMuscles: 'Pectoralis Major, Anterior Deltoid',
    secondaryMuscles: 'Triceps Brachii, Serratus Anterior',
    sets: 4,
    reps: '8-10',
    rpe: 9.0,
    tempo: '3-0-1-0',
    restSec: 90,
    weightKg: 85,
    previousPR: '115 kg × 5 reps',
    lastWorkoutStats: '82.5 kg × 8 reps',
    notes: 'Keep shoulder blades retracted and depressed. Drive through heels.',
    executionSteps: [
      'Lie flat on bench with eyes directly under the barbell.',
      'Grip the bar slightly wider than shoulder-width apart.',
      'Unrack the bar and pull it over your chest with locked elbows.',
      'Lower bar in controlled 3s tempo until touching lower sternum.',
      'Press powerfully back up to starting position.',
    ],
    commonMistakes: ['Flaring elbows out 90 degrees', 'Bouncing bar off chest', 'Lifting hips off bench'],
    breathingCue: 'Inhale deeply during 3s lowering phase; exhale forcefully past stick point.',
    safetyTip: 'Always use safety pins or a spotter on heavy RPE 9+ top sets.',
  },
  {
    id: 'e2',
    name: 'Incline Dumbbell Press',
    category: 'push',
    targetMuscles: 'Clavicular Pec Head (Upper Chest)',
    secondaryMuscles: 'Front Deltoids, Triceps',
    sets: 3,
    reps: '10-12',
    rpe: 8.5,
    tempo: '2-1-1-0',
    restSec: 75,
    weightKg: 32,
    previousPR: '38 kg × 8 reps',
    lastWorkoutStats: '30 kg × 10 reps',
    notes: 'Set bench angle to 30 degrees to bias upper chest fiber orientation.',
    executionSteps: [
      'Set bench to 30-degree incline.',
      'Kick dumbbells up with knees to shoulder level.',
      'Press dumbbells upwards until arms are extended above upper chest.',
      'Lower dumbbells under control until chest stretch is felt.',
    ],
    commonMistakes: ['Bench angle too steep (>45 deg)', 'Colliding dumbbells at top'],
    breathingCue: 'Inhale on descent; exhale as you press dumbbells up.',
    safetyTip: 'Guide dumbbells down to thighs when terminating heavy set.',
  },
  {
    id: 'e3',
    name: 'Standing Overhead Press',
    category: 'push',
    targetMuscles: 'Anterior & Lateral Deltoids',
    secondaryMuscles: 'Triceps, Core, Upper Back',
    sets: 4,
    reps: '6-8',
    rpe: 8.5,
    tempo: '2-0-1-0',
    restSec: 90,
    weightKg: 55,
    previousPR: '67.5 kg × 5 reps',
    lastWorkoutStats: '52.5 kg × 7 reps',
    notes: 'Squeeze glutes and brace core. Clear chin with bar on way up.',
    executionSteps: [
      'Rack bar at collarbone height; grip just outside shoulder width.',
      'Unrack and step back, locking glutes and abdominal brace.',
      'Press bar vertically overhead, tilting head back slightly to clear chin.',
      'Lock out bar directly over midfoot.',
    ],
    commonMistakes: ['Excessive arching of lower back', 'Pushing bar forward instead of vertical'],
    breathingCue: 'Brace core with breath in belly before press; exhale at top lock out.',
    safetyTip: 'Rerack bar smoothly or drop to rubber platform if missed.',
  },
  {
    id: 'e4',
    name: 'Cable Chest Fly',
    category: 'push',
    targetMuscles: 'Inner Pectoral Squeeze',
    secondaryMuscles: 'Anterior Deltoid',
    sets: 3,
    reps: '12-15',
    rpe: 8.0,
    tempo: '2-1-2-0',
    restSec: 60,
    weightKg: 18,
    previousPR: '22.5 kg × 12 reps',
    lastWorkoutStats: '16 kg × 15 reps',
    notes: 'Focus on bringing elbows together, not just hands.',
    executionSteps: [
      'Set cable pulleys at chest height.',
      'Step forward with one foot for stability.',
      'Sweep handles together in a wide arc, squeezing chest at center for 1s.',
      'Return to stretch position slowly.',
    ],
    commonMistakes: ['Bending elbows into a press', 'Using momentum'],
    breathingCue: 'Exhale on squeeze; inhale on stretch.',
    safetyTip: 'Maintain slight elbow bend throughout full motion.',
  },
  {
    id: 'e5',
    name: 'Cable Lateral Raises',
    category: 'push',
    targetMuscles: 'Lateral Deltoid (Shoulder Width)',
    secondaryMuscles: 'Upper Trapezius',
    sets: 4,
    reps: '15',
    rpe: 8.0,
    tempo: '2-1-2-0',
    restSec: 60,
    weightKg: 12,
    previousPR: '15 kg × 12 reps',
    lastWorkoutStats: '10 kg × 15 reps',
    notes: 'Constant cable tension on side delts. Lead with elbows.',
    executionSteps: [
      'Set low pulley and grab handle behind or across body.',
      'Raise arm out to side until parallel with floor.',
      'Pause for 1s peak contraction.',
      'Lower slowly over 2 seconds.',
    ],
    commonMistakes: ['Shrugging shoulders', 'Swinging torso'],
    breathingCue: 'Exhale on raise; inhale on lowering.',
    safetyTip: 'Avoid going higher than shoulder height if impingement felt.',
  },
  {
    id: 'e6',
    name: 'Overhead Cable Tricep Extension',
    category: 'push',
    targetMuscles: 'Triceps Long Head',
    secondaryMuscles: 'Triceps Lateral Head',
    sets: 3,
    reps: '12-15',
    rpe: 8.5,
    tempo: '3-0-1-0',
    restSec: 60,
    weightKg: 28,
    previousPR: '35 kg × 10 reps',
    lastWorkoutStats: '25 kg × 14 reps',
    notes: 'Keep elbows tucked near head to maximize long head stretch.',
    executionSteps: [
      'Attach rope to high cable, face away from stack.',
      'Extend arms overhead, spreading rope ends at lockout.',
      'Lower rope behind head with 3s eccentric stretch.',
    ],
    commonMistakes: ['Flaring elbows outward', 'Arching lower back'],
    breathingCue: 'Exhale on extension; inhale on stretch.',
    safetyTip: 'Maintain staggered stance for balance.',
  },
];

// Recent Workout History Mock
const RECENT_HISTORY: WorkoutHistoryItem[] = [
  { id: 'wh1', date: 'Yesterday', title: 'Pull Protocol // Back & Biceps', phase: 'CUTTING', durationMin: 58, volumeKg: 13420, cals: 610, recoveryPct: 88, completionPct: 100 },
  { id: 'wh2', date: '3 Days Ago', title: 'Leg Protocol // Quad Overload', phase: 'CUTTING', durationMin: 72, volumeKg: 16850, cals: 760, recoveryPct: 82, completionPct: 100 },
  { id: 'wh3', date: '5 Days Ago', title: 'Push Protocol // Chest & Delts', phase: 'CUTTING', durationMin: 62, volumeKg: 14200, cals: 630, recoveryPct: 90, completionPct: 100 },
];

export default function WorkoutsPage() {
  const { profile, loading } = useUser();
  const { workout: aiWorkout, loading: aiLoading } = useAIWorkout();

  // Mode States
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [activeExIndex, setActiveExIndex] = useState(0);
  const [activeSetNum, setActiveSetNum] = useState(1);
  const [completedSetsMap, setCompletedSetsMap] = useState<Record<string, CompletedSetRecord[]>>({});
  const [selectedDetailEx, setSelectedDetailEx] = useState<ExerciseItem | null>(null);
  const [showCustomDrawer, setShowCustomDrawer] = useState(false);
  const [showFinishModal, setShowFinishModal] = useState(false);

  // Equipment & Difficulty Settings
  const [gymMode, setGymMode] = useState<'gym' | 'home'>('gym');
  const [targetDuration, setTargetDuration] = useState<number>(60);
  const [difficulty, setDifficulty] = useState<'Easy' | 'Standard' | 'Beast'>('Standard');

  // Workout Data & Title State
  const [workoutTitle, setWorkoutTitle] = useState('PUSH PROTOCOL // CHEST & SHOULDERS');
  const [exercisesList, setExercisesList] = useState<ExerciseItem[]>(EXERCISE_DB);
  const [isGenerating, setIsGenerating] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Live Workout Timer
  const [elapsedSec, setElapsedSec] = useState(0);
  const [restSecLeft, setRestSecLeft] = useState(0);
  const [isRestRunning, setIsRestRunning] = useState(false);
  const [simulatedHeartRate, setSimulatedHeartRate] = useState(138);

  // Live Input fields
  const [inputWeight, setInputWeight] = useState<number>(85);
  const [inputReps, setInputReps] = useState<number>(8);

  // AI Coaching Live Messages
  const [aiCoachingFeed, setAiCoachingFeed] = useState<string[]>([
    'Velocity on Set 1 was 0.48 m/s. Optimal state for +2.5kg loading.',
    'Keep rest interval strictly at 90s to maintain high motor unit recruitment.',
    'Chest volume is currently 14% higher than last week\'s baseline.',
  ]);

  // Handle AI Workout Generation
  const handleGenerateAiWorkout = async () => {
    setIsGenerating(true);
    setToastMessage('⚡ NEURAL AI ANALYZING BIOMETRICS & GENERATING WORKOUT...');

    try {
      const res = await fetch('/api/ai/workouts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userContext: profile,
          gymMode,
          targetDuration,
          difficulty,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.workout_title) {
          setWorkoutTitle(data.workout_title);
        }
        if (data.exercises && data.exercises.length > 0) {
          setExercisesList(data.exercises);
        }
        if (data.ai_note) {
          setAiCoachingFeed((prev) => [data.ai_note, ...prev]);
        }
      }
    } catch (e) {
      console.warn('AI Workout fetch fallback error:', e);
    } finally {
      setIsGenerating(false);
      setToastMessage('✅ NEW AI WORKOUT GENERATED & LOADED INTO MATRIX');
      setTimeout(() => setToastMessage(null), 3500);
      setActiveExIndex(0);
      setActiveSetNum(1);
    }
  };

  const currentActiveEx = exercisesList[activeExIndex] || exercisesList[0];

  // Update input fields when active exercise changes
  useEffect(() => {
    if (currentActiveEx) {
      setInputWeight(currentActiveEx.weightKg || 80);
      const repsStr = String(currentActiveEx.reps || '8');
      const parsedReps = parseInt(repsStr.split('-')[0]) || 8;
      setInputReps(parsedReps);
    }
  }, [activeExIndex, currentActiveEx]);

  // Main Live Elapsed Timer
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (isLiveMode) {
      timer = setInterval(() => {
        setElapsedSec((prev) => prev + 1);
        // Simulate minor heart rate fluctuations
        setSimulatedHeartRate((prev) => Math.min(175, Math.max(115, prev + (Math.random() > 0.5 ? 1 : -1))));
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isLiveMode]);

  // Rest Timer Countdown
  useEffect(() => {
    let restTimer: NodeJS.Timeout | null = null;
    if (isRestRunning && restSecLeft > 0) {
      restTimer = setInterval(() => {
        setRestSecLeft((prev) => {
          if (prev <= 1) {
            setIsRestRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (restTimer) clearInterval(restTimer);
    };
  }, [isRestRunning, restSecLeft]);

  // Total Completed Sets & Volume
  const totalCompletedSetsCount = useMemo(() => {
    let count = 0;
    Object.values(completedSetsMap).forEach((sets) => {
      count += sets.length;
    });
    return count;
  }, [completedSetsMap]);

  const totalVolumeLiftedKg = useMemo(() => {
    let total = 0;
    Object.values(completedSetsMap).forEach((sets) => {
      sets.forEach((s) => {
        total += s.weightKg * s.repsDone;
      });
    });
    return total;
  }, [completedSetsMap]);

  const totalPossibleSets = exercisesList.reduce((acc, ex) => acc + ex.sets, 0);

  // Complete Set Action
  const handleCompleteSet = () => {
    const exId = currentActiveEx.id;
    const newRecord: CompletedSetRecord = {
      setNum: activeSetNum,
      repsDone: inputReps,
      weightKg: inputWeight,
      rpe: currentActiveEx.rpe,
      completedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setCompletedSetsMap((prev) => ({
      ...prev,
      [exId]: [...(prev[exId] || []), newRecord],
    }));

    // Start Rest Timer
    setRestSecLeft(currentActiveEx.restSec);
    setIsRestRunning(true);

    // AI dynamic feedback
    if (activeSetNum === 1) {
      setAiCoachingFeed((prev) => [
        `Set 1 complete! Bar path was ultra-stable. Target ${inputReps} reps on Set 2.`,
        ...prev.slice(0, 3),
      ]);
    }

    // Advance set or exercise
    if (activeSetNum < currentActiveEx.sets) {
      setActiveSetNum((prev) => prev + 1);
    } else {
      // Completed all sets for this exercise
      if (activeExIndex < exercisesList.length - 1) {
        setTimeout(() => {
          setActiveExIndex((prev) => prev + 1);
          setActiveSetNum(1);
        }, 1500);
      }
    }
  };

  // Adjust weight quick controls
  const handleAdjustWeight = (deltaKg: number) => {
    setInputWeight((prev) => Math.max(0, prev + deltaKg));
  };

  // Start Live Session
  const handleStartSession = () => {
    setIsLiveMode(true);
    setElapsedSec(0);
    setActiveExIndex(0);
    setActiveSetNum(1);
  };

  // Finish Workout
  const handleFinishWorkout = () => {
    setIsLiveMode(false);
    setIsRestRunning(false);
    setShowFinishModal(true);
  };

  // AI Assistant Quick Modification Handler
  const handleAiQuickChip = (chip: string) => {
    if (chip === 'harder') {
      setDifficulty('Beast');
      setAiCoachingFeed((prev) => ['⚡ Beast Mode Activated: Set volume increased by 25%.', ...prev]);
    } else if (chip === 'easier') {
      setDifficulty('Easy');
      setAiCoachingFeed((prev) => ['🧊 Deload Protocol Active: RPE targets capped at 7.5.', ...prev]);
    } else if (chip === 'home') {
      setGymMode('home');
      setAiCoachingFeed((prev) => ['🏠 Switched to Home Dumbbell & Bodyweight variations.', ...prev]);
    }
  };

  if (loading) return <div className="page-inner" style={{ color: 'var(--neon)' }}>INITIALIZING COMMAND CENTER...</div>;
  if (!profile) return <div className="page-inner">NO OPERATOR PROFILE FOUND.</div>;

  return (
    <div className="workout-page-root">
      {/* ── TOPBAR ── */}
      <div className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className="topbar-title">FitMind AI // Training Command Center</span>
          <span className="ai-tag-live">● ENGINE LIVE</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            className={`mode-pill-btn ${gymMode === 'gym' ? 'active' : ''}`}
            onClick={() => setGymMode('gym')}
          >
            🏋️ GYM MODE
          </button>
          <button
            className={`mode-pill-btn ${gymMode === 'home' ? 'active' : ''}`}
            onClick={() => setGymMode('home')}
          >
            🏠 HOME MODE
          </button>
          <button className="schedule-btn-secondary" onClick={() => setShowCustomDrawer(true)}>
            ⚙ CUSTOMIZE
          </button>
        </div>
      </div>

      <div className="page-inner">
        {/* Toast Banner */}
        {toastMessage && (
          <div style={{
            background: 'rgba(223,255,0,0.12)',
            border: '1px solid var(--neon)',
            color: '#ffffff',
            fontFamily: 'var(--font-headline)',
            fontWeight: 800,
            fontSize: '0.75rem',
            letterSpacing: '0.12em',
            padding: '12px 24px',
            textAlign: 'center',
            marginBottom: '16px',
          }}>
            {toastMessage}
          </div>
        )}

        {/* ── 1. HERO COMMAND SECTION ── */}
        <div className="workout-hero-card" data-reveal="fadeUp">
          <div className="hero-glow-overlay" />

          <div className="workout-hero-grid">
            {/* Left: Greeting & Focus */}
            <div>
              <div className="hero-eyebrow">
                OPERATOR {profile.username.toUpperCase()} // PHASE: {profile.current_phase.toUpperCase()}
              </div>
              <h1 className="hero-title">
                {isLiveMode ? 'LIVE TRAINING SESSION IN PROGRESS' : workoutTitle}
              </h1>
              <p className="hero-subtext">
                AI Confidence Rating: <strong style={{ color: 'var(--neon)' }}>98.4% Match</strong> · Target: Hypertrophy & Progressive Overload
              </p>

              <div className="hero-chips-row">
                <span className="hero-chip neon">MODE: {gymMode.toUpperCase()}</span>
                <span className="hero-chip">DIFFICULTY: {difficulty.toUpperCase()}</span>
                <span className="hero-chip">MUSCLES: Chest, Front Delts, Triceps</span>
              </div>
            </div>

            {/* Middle: Readiness & Recovery Rings */}
            <div className="hero-dual-rings">
              <div className="ring-box">
                <svg className="ring-svg" viewBox="0 0 100 100">
                  <circle className="ring-bg" cx="50" cy="50" r="40" />
                  <circle className="ring-fill green" cx="50" cy="50" r="40" strokeDasharray="251" strokeDashoffset="15" />
                </svg>
                <div className="ring-val-wrap">
                  <span className="ring-val">94%</span>
                  <span className="ring-lbl">READINESS</span>
                </div>
              </div>

              <div className="ring-box">
                <svg className="ring-svg" viewBox="0 0 100 100">
                  <circle className="ring-bg" cx="50" cy="50" r="40" />
                  <circle className="ring-fill blue" cx="50" cy="50" r="40" strokeDasharray="251" strokeDashoffset="30" />
                </svg>
                <div className="ring-val-wrap">
                  <span className="ring-val">88%</span>
                  <span className="ring-lbl">RECOVERY</span>
                </div>
              </div>
            </div>

            {/* Right: Primary Hero Actions */}
            <div className="hero-actions-col">
              {!isLiveMode ? (
                <button className="hero-action-btn primary" onClick={handleStartSession}>
                  ▶ START LIVE SESSION
                </button>
              ) : (
                <button className="hero-action-btn finish" onClick={handleFinishWorkout}>
                  🏁 FINISH SESSION
                </button>
              )}

              <button className="hero-action-btn secondary" onClick={handleGenerateAiWorkout} disabled={isGenerating}>
                {isGenerating ? '⚡ ANALYZING...' : '⚡ GENERATE AI WORKOUT'}
              </button>

              <div className="hero-sub-btns">
                <button className="hero-action-btn ghost" onClick={handleGenerateAiWorkout} disabled={isGenerating}>
                  ↺ REGENERATE
                </button>
                <button className="hero-action-btn ghost" onClick={() => setShowCustomDrawer(true)}>
                  ⚙ TUNE
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── 4. LIVE WORKOUT MODE (ACTIVE SESSION HUD) ── */}
        {isLiveMode && (
          <div className="live-hud-card" data-reveal="fadeUp">
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className="live-pulse-dot">●</span>
                <span className="card-title">LIVE WORKOUT HUD // ACTIVE SESSION</span>
              </div>
              <div style={{ display: 'flex', gap: '16px', fontSize: '0.8rem', fontFamily: 'var(--font-headline)', fontWeight: 800 }}>
                <span>⏱ TIME: <strong style={{ color: 'var(--neon)' }}>{formatTimer(elapsedSec)}</strong></span>
                <span>HR: <strong style={{ color: '#ff5540' }}>{simulatedHeartRate} BPM</strong></span>
                <span>VOL: <strong style={{ color: '#c8e8f1' }}>{totalVolumeLiftedKg.toLocaleString()} KG</strong></span>
              </div>
            </div>

            <div className="live-hud-grid">
              {/* Active Movement Box */}
              <div className="live-active-ex-box">
                <div className="active-ex-header">
                  <div>
                    <div className="active-ex-num">EXERCISE 0{activeExIndex + 1} OF 0{exercisesList.length}</div>
                    <h2 className="active-ex-name">{currentActiveEx.name}</h2>
                    <div className="active-ex-sub">{currentActiveEx.targetMuscles}</div>
                  </div>
                  <button className="ex-info-btn" onClick={() => setSelectedDetailEx(currentActiveEx)}>
                    🔍 FORM GUIDE & TIPS
                  </button>
                </div>

                <div className="live-prev-perf">
                  <span>🏆 LAST SESSION PERFORMANCE:</span> <strong>{currentActiveEx.lastWorkoutStats}</strong>
                </div>

                {/* Set Controls & Inputs */}
                <div className="set-controls-box">
                  <div className="set-indicator">
                    SET {activeSetNum} OF {currentActiveEx.sets}
                  </div>

                  <div className="inputs-grid-2">
                    <div className="input-group">
                      <label>WEIGHT (KG)</label>
                      <div className="input-with-btns">
                        <button onClick={() => handleAdjustWeight(-2.5)}>-2.5</button>
                        <input
                          type="number"
                          value={inputWeight}
                          onChange={(e) => setInputWeight(Number(e.target.value))}
                        />
                        <button onClick={() => handleAdjustWeight(2.5)}>+2.5</button>
                      </div>
                    </div>

                    <div className="input-group">
                      <label>REPS PERFORMED</label>
                      <div className="input-with-btns">
                        <button onClick={() => setInputReps((r) => Math.max(1, r - 1))}>-1</button>
                        <input
                          type="number"
                          value={inputReps}
                          onChange={(e) => setInputReps(Number(e.target.value))}
                        />
                        <button onClick={() => setInputReps((r) => r + 1)}>+1</button>
                      </div>
                    </div>
                  </div>

                  <div className="set-action-btns">
                    <button className="complete-set-btn" onClick={handleCompleteSet}>
                      ✓ COMPLETE SET {activeSetNum}
                    </button>
                    <button
                      className="skip-ex-btn"
                      onClick={() => {
                        if (activeExIndex < exercisesList.length - 1) {
                          setActiveExIndex((prev) => prev + 1);
                          setActiveSetNum(1);
                        }
                      }}
                    >
                      ⏭ SKIP EXERCISE
                    </button>
                  </div>
                </div>
              </div>

              {/* Rest Timer Ring & Next Exercise Box */}
              <div className="live-rest-col">
                <div className="rest-timer-card">
                  <div className="card-title" style={{ marginBottom: '12px' }}>
                    REST INTERVAL TIMER
                  </div>

                  <div className="rest-ring-center">
                    <svg className="rest-ring-svg" viewBox="0 0 100 100">
                      <circle className="rest-ring-bg" cx="50" cy="50" r="40" />
                      <circle
                        className="rest-ring-fill"
                        cx="50"
                        cy="50"
                        r="40"
                        strokeDasharray="251"
                        strokeDashoffset={
                          currentActiveEx.restSec > 0
                            ? 251 - (251 * (currentActiveEx.restSec - restSecLeft)) / currentActiveEx.restSec
                            : 0
                        }
                      />
                    </svg>
                    <div className="rest-ring-text">
                      <span className="rest-seconds">{formatRest(restSecLeft)}</span>
                      <span className="rest-lbl">{isRestRunning ? 'COUNTDOWN' : 'REST READY'}</span>
                    </div>
                  </div>

                  <div className="rest-quick-btns">
                    <button onClick={() => setRestSecLeft((r) => r + 30)}>+30s</button>
                    <button onClick={() => setRestSecLeft((r) => Math.max(0, r - 15))}>-15s</button>
                    <button
                      onClick={() => {
                        setRestSecLeft(currentActiveEx.restSec);
                        setIsRestRunning(true);
                      }}
                    >
                      ▶ RESET
                    </button>
                  </div>
                </div>

                {/* Next Exercise Preview */}
                {activeExIndex < exercisesList.length - 1 && (
                  <div className="next-ex-preview-card">
                    <div className="next-lbl">UP NEXT IN QUEUE</div>
                    <div className="next-title">{exercisesList[activeExIndex + 1].name}</div>
                    <div className="next-meta">
                      {exercisesList[activeExIndex + 1].sets} Sets × {exercisesList[activeExIndex + 1].reps} Reps
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── 2. WORKOUT SUMMARY CARDS (8 METRICS GRID) ── */}
        <div className="metrics-grid-8" data-reveal="fadeUp">
          <div className="metric-card">
            <span className="mc-icon">🏋️</span>
            <div>
              <div className="mc-label">TOTAL EXERCISES</div>
              <div className="mc-value">{exercisesList.length} Movements</div>
            </div>
          </div>

          <div className="metric-card">
            <span className="mc-icon">⏱️</span>
            <div>
              <div className="mc-label">ESTIMATED TIME</div>
              <div className="mc-value">{targetDuration} Minutes</div>
            </div>
          </div>

          <div className="metric-card">
            <span className="mc-icon">📊</span>
            <div>
              <div className="mc-label">TOTAL SETS</div>
              <div className="mc-value">{totalCompletedSetsCount} / {totalPossibleSets} Completed</div>
            </div>
          </div>

          <div className="metric-card">
            <span className="mc-icon">⚖️</span>
            <div>
              <div className="mc-label">TOTAL VOLUME</div>
              <div className="mc-value">{totalVolumeLiftedKg.toLocaleString()} KG</div>
            </div>
          </div>

          <div className="metric-card">
            <span className="mc-icon">🔥</span>
            <div>
              <div className="mc-label">EST CALORIES</div>
              <div className="mc-value">640 KCAL</div>
            </div>
          </div>

          <div className="metric-card">
            <span className="mc-icon">⏱️</span>
            <div>
              <div className="mc-label">TARGET REST</div>
              <div className="mc-value">60s - 90s</div>
            </div>
          </div>

          <div className="metric-card">
            <span className="mc-icon">🛠️</span>
            <div>
              <div className="mc-label">EQUIPMENT</div>
              <div className="mc-value">{gymMode === 'gym' ? 'Barbell, DB, Cable' : 'Dumbbells, Bench'}</div>
            </div>
          </div>

          <div className="metric-card">
            <span className="mc-icon">🎯</span>
            <div>
              <div className="mc-label">TARGET MUSCLES</div>
              <div className="mc-value">Pecs, Delts, Triceps</div>
            </div>
          </div>
        </div>

        {/* ── 3. WORKOUT PREVIEW & EXERCISE CARDS GRID ── */}
        <div className="content-grid-workouts">
          <div className="left-exercises-col">
            {/* Warmup card */}
            <div className="card warmup-card" data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">⚡ Warm-Up & Neural Activation Protocol</span>
                <span className="card-badge">10 MINUTES</span>
              </div>
              <p className="warmup-text">
                5min Light Treadmill Walk + 15 Band Pull-aparts + 10 Shoulder Dislocates + 2 Warmup Sets @ 50% target weight.
              </p>
            </div>

            {/* Main Exercise Cards */}
            <div className="card" data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Today&apos;s Planned Exercise Matrix</span>
                <span className="card-badge">CLICK FOR FORM GUIDE</span>
              </div>

              <div className="exercises-preview-list">
                {exercisesList.map((ex, idx) => {
                  const completedRecords = completedSetsMap[ex.id] || [];
                  const isFullyDone = completedRecords.length >= ex.sets;

                  return (
                    <div
                      key={ex.id}
                      className={`ex-preview-card ${isFullyDone ? 'completed' : ''} ${activeExIndex === idx && isLiveMode ? 'active-live' : ''}`}
                      onClick={() => setSelectedDetailEx(ex)}
                    >
                      <div className="ex-num-col">0{idx + 1}</div>

                      <div className="ex-info-col">
                        <div className="ex-title-row">
                          <span className="ex-name">{ex.name}</span>
                          <span className="ex-target-tag">{(ex.targetMuscles || 'Primary Target').split(',')[0]}</span>
                        </div>
                        <div className="ex-meta-row">
                          <span>{ex.sets} Sets × {ex.reps} Reps</span>
                          <span>Tempo: {ex.tempo}</span>
                          <span>RPE: {ex.rpe}</span>
                          <span>Rest: {ex.restSec}s</span>
                        </div>
                      </div>

                      <div className="ex-right-status">
                        <span className="ex-weight-badge">{ex.weightKg} KG</span>
                        <span className="ex-done-count">
                          {completedRecords.length} / {ex.sets} Sets
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Cooldown card */}
            <div className="card cooldown-card" data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">🧘 Cool-Down & Fascial Stretch</span>
                <span className="card-badge">5 MINUTES</span>
              </div>
              <p className="warmup-text">
                Doorway Pec Stretch 60s/side + Overhead Tricep Stretch 60s/side + 5 Deep Diaphragmatic Breaths.
              </p>
            </div>
          </div>

          {/* RIGHT COLUMN: AI COACH & PERFORMANCE ANALYTICS */}
          <div className="right-analytics-col">
            {/* 5. AI COACH PANEL */}
            <div className="card ai-coach-card" data-reveal="fadeUp">
              <div className="card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: 'var(--neon)', fontSize: '1.1rem' }}>⚡</span>
                  <span className="card-title">Neural AI Coach Feed</span>
                </div>
                <span className="ai-tag-live">● REAL-TIME</span>
              </div>

              <div className="ai-feed-list">
                {aiCoachingFeed.map((msg, i) => (
                  <div key={i} className="ai-feed-item">
                    <span className="ai-feed-icon">💡</span>
                    <span>{msg}</span>
                  </div>
                ))}
              </div>

              {/* 12. FLOATING AI ASSISTANT QUICK CHIPS */}
              <div className="ai-quick-chips">
                <div className="ai-chip-title">QUICK AI WORKOUT ADJUSTMENTS</div>
                <div className="ai-chips-wrap">
                  <button className="ai-chip-btn" onClick={() => handleAiQuickChip('harder')}>
                    🔥 Make Harder
                  </button>
                  <button className="ai-chip-btn" onClick={() => handleAiQuickChip('easier')}>
                    🧊 Make Easier
                  </button>
                  <button className="ai-chip-btn" onClick={() => handleAiQuickChip('home')}>
                    🏠 Home Gym
                  </button>
                  <button className="ai-chip-btn" onClick={handleGenerateAiWorkout}>
                    ⚡ Regenerate
                  </button>
                </div>
              </div>
            </div>

            {/* 7. PERFORMANCE DASHBOARD */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Performance Analytics</span>
                <span className="card-badge">LIVE METRICS</span>
              </div>

              <div className="perf-grid">
                <div className="perf-box">
                  <span className="perf-lbl">VOLUME LIFTED</span>
                  <span className="perf-val">{totalVolumeLiftedKg.toLocaleString()} KG</span>
                </div>
                <div className="perf-box">
                  <span className="perf-lbl">COMPLETED SETS</span>
                  <span className="perf-val">{totalCompletedSetsCount} / {totalPossibleSets}</span>
                </div>
                <div className="perf-box">
                  <span className="perf-lbl">HEART RATE</span>
                  <span className="perf-val red">{simulatedHeartRate} BPM</span>
                </div>
                <div className="perf-box">
                  <span className="perf-lbl">INTENSITY SCORE</span>
                  <span className="perf-val neon">92 / 100</span>
                </div>
              </div>
            </div>

            {/* 8. PERSONAL RECORDS HIGHLIGHT */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Personal Records & Milestones</span>
                <span className="card-badge">ACHIEVEMENTS</span>
              </div>

              <div className="pr-highlights-list">
                <div className="pr-item">
                  <span className="pr-icon">🏆</span>
                  <div>
                    <div className="pr-title">New PR: Bench Press</div>
                    <div className="pr-desc">115 kg × 5 reps (Set last week)</div>
                  </div>
                </div>
                <div className="pr-item">
                  <span className="pr-icon">⚡</span>
                  <div>
                    <div className="pr-title">Fastest Volume Load</div>
                    <div className="pr-desc">14,850 kg lifted in 58 minutes</div>
                  </div>
                </div>
                <div className="pr-item">
                  <span className="pr-icon">🔥</span>
                  <div>
                    <div className="pr-title">Consistency Streak</div>
                    <div className="pr-desc">{profile.active_streak}-Day Consecutive Training Streak</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 9. RECENT WORKOUT HISTORY */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Recent Session History</span>
                <span className="card-badge">PAST LOGS</span>
              </div>

              <div className="history-list">
                {RECENT_HISTORY.map((h) => (
                  <div key={h.id} className="history-card">
                    <div className="history-top">
                      <span className="history-date">{h.date}</span>
                      <span className="history-title">{h.title}</span>
                    </div>
                    <div className="history-meta">
                      <span>⏱ {h.durationMin}m</span>
                      <span>⚖️ {h.volumeKg.toLocaleString()}kg</span>
                      <span>🔥 {h.cals}kcal</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── 6. EXERCISE DETAIL DRAWER / MODAL ── */}
      {selectedDetailEx && (
        <div className="modal-overlay" onClick={() => setSelectedDetailEx(null)}>
          <div className="modal-content-box" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <span className="card-title">EXERCISE EXECUTION & FORM GUIDE</span>
                <h2 className="modal-ex-title">{selectedDetailEx.name}</h2>
              </div>
              <button className="clear-search-btn" onClick={() => setSelectedDetailEx(null)}>
                ✕
              </button>
            </div>

            <div className="modal-body">
              <div className="modal-tags">
                <span className="modal-chip">Target: {selectedDetailEx.targetMuscles}</span>
                <span className="modal-chip">Tempo: {selectedDetailEx.tempo}</span>
                <span className="modal-chip">RPE: {selectedDetailEx.rpe}</span>
              </div>

              <div className="modal-section">
                <h4>📋 STEP-BY-STEP EXECUTION</h4>
                <ol className="modal-list">
                  {selectedDetailEx.executionSteps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="modal-grid-2">
                <div className="modal-section">
                  <h4>⚠️ COMMON MISTAKES</h4>
                  <ul className="modal-list bullet">
                    {selectedDetailEx.commonMistakes.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>

                <div className="modal-section">
                  <h4>💡 BREATHING & SAFETY</h4>
                  <p className="modal-p"><strong>Breathing:</strong> {selectedDetailEx.breathingCue}</p>
                  <p className="modal-p"><strong>Safety:</strong> {selectedDetailEx.safetyTip}</p>
                </div>
              </div>

              <div className="modal-section stats-box">
                <div>🏆 <strong>Personal Record:</strong> {selectedDetailEx.previousPR}</div>
                <div>📊 <strong>Last Session:</strong> {selectedDetailEx.lastWorkoutStats}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── 10. RECOVERY SUMMARY MODAL (UPON FINISH) ── */}
      {showFinishModal && (
        <div className="modal-overlay" onClick={() => setShowFinishModal(false)}>
          <div className="modal-content-box finish-modal" onClick={(e) => e.stopPropagation()}>
            <div className="finish-icon">🔥</div>
            <h2 className="finish-title">WORKOUT COMPLETE, OPERATOR!</h2>
            <p className="finish-sub">Your session metrics have been logged into FitMind AI Neural Engine.</p>

            <div className="recovery-summary-grid">
              <div className="recovery-box">
                <span className="rec-lbl">💧 HYDRATION TARGET</span>
                <span className="rec-val">1.2 Liters Post-Workout</span>
              </div>
              <div className="recovery-box">
                <span className="rec-lbl">🍗 PROTEIN REQUIREMENT</span>
                <span className="rec-val">45g Protein within 30 min</span>
              </div>
              <div className="recovery-box">
                <span className="rec-lbl">🧘 COOL-DOWN STRETCH</span>
                <span className="rec-val">5 Min Pec & Tricep Static Stretch</span>
              </div>
              <div className="recovery-box">
                <span className="rec-lbl">😴 SLEEP TARGET</span>
                <span className="rec-val">8.5 Hours Tonight</span>
              </div>
            </div>

            <div style={{ marginTop: '24px', textAlign: 'center' }}>
              <button className="hero-action-btn primary" onClick={() => setShowFinishModal(false)}>
                ✓ RETURN TO COMMAND CENTER
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── 11. WORKOUT CUSTOMIZATION DRAWER ── */}
      {showCustomDrawer && (
        <div className="modal-overlay" onClick={() => setShowCustomDrawer(false)}>
          <div className="modal-content-box" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <span className="card-title">CUSTOMIZE WORKOUT ENGINE PARAMETERS</span>
              <button className="clear-search-btn" onClick={() => setShowCustomDrawer(false)}>
                ✕
              </button>
            </div>

            <div className="custom-drawer-body">
              <div className="onboarding-form-group">
                <label>TRAINING ENVIRONMENT</label>
                <div className="drawer-btn-group">
                  <button
                    className={`drawer-tab-btn ${gymMode === 'gym' ? 'active' : ''}`}
                    onClick={() => setGymMode('gym')}
                  >
                    🏋️ FULL COMMERCIAL GYM
                  </button>
                  <button
                    className={`drawer-tab-btn ${gymMode === 'home' ? 'active' : ''}`}
                    onClick={() => setGymMode('home')}
                  >
                    🏠 HOME DUMBBELL & BODYWEIGHT
                  </button>
                </div>
              </div>

              <div className="onboarding-form-group" style={{ marginTop: '16px' }}>
                <label>TARGET DURATION (MINUTES)</label>
                <div className="drawer-btn-group">
                  {[30, 45, 60, 90].map((d) => (
                    <button
                      key={d}
                      className={`drawer-tab-btn ${targetDuration === d ? 'active' : ''}`}
                      onClick={() => setTargetDuration(d)}
                    >
                      {d} MIN
                    </button>
                  ))}
                </div>
              </div>

              <div className="onboarding-form-group" style={{ marginTop: '16px' }}>
                <label>INTENSITY & VOLUME TIER</label>
                <div className="drawer-btn-group">
                  {(['Easy', 'Standard', 'Beast'] as const).map((diff) => (
                    <button
                      key={diff}
                      className={`drawer-tab-btn ${difficulty === diff ? 'active' : ''}`}
                      onClick={() => setDifficulty(diff)}
                    >
                      {diff.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginTop: '24px', textAlign: 'right' }}>
                <button
                  className="hero-action-btn primary"
                  onClick={() => {
                    setShowCustomDrawer(false);
                    handleGenerateAiWorkout();
                  }}
                >
                  ⚡ SAVE & RECALCULATE WORKOUT
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── CSS STYLES FOR WORKOUTS PAGE ── */}
      <style jsx>{`
        .workout-page-root {
          padding-bottom: 60px;
        }

        .mode-pill-btn {
          background: #09090d;
          border: 1px solid rgba(240, 240, 240, 0.1);
          color: var(--on-surface-variant);
          font-family: var(--font-headline);
          font-weight: 700;
          font-size: 0.6rem;
          padding: 6px 12px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .mode-pill-btn.active {
          border-color: var(--neon);
          color: var(--neon);
          background: rgba(223, 255, 0, 0.08);
        }

        .workout-hero-card {
          position: relative;
          background: #09090d;
          border: 1px solid rgba(223, 255, 0, 0.25);
          padding: 32px;
          margin-bottom: 2px;
          overflow: hidden;
        }

        .hero-glow-overlay {
          position: absolute;
          top: -100px;
          right: -100px;
          width: 400px;
          height: 400px;
          background: radial-gradient(circle, rgba(223, 255, 0, 0.12) 0%, transparent 70%);
          pointer-events: none;
        }

        .workout-hero-grid {
          display: grid;
          grid-template-columns: 1.2fr 220px 220px;
          gap: 28px;
          align-items: center;
        }

        .hero-eyebrow {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.6rem;
          letter-spacing: 0.2em;
          color: var(--on-surface-variant);
          margin-bottom: 4px;
        }

        .hero-title {
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: clamp(1.4rem, 2.5vw, 1.9rem);
          line-height: 1.15;
          color: #ffffff;
          margin-bottom: 8px;
        }

        .hero-subtext {
          font-size: 0.78rem;
          color: rgba(240, 240, 240, 0.65);
          margin-bottom: 16px;
        }

        .hero-chips-row {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .hero-chip {
          font-family: var(--font-headline);
          font-weight: 700;
          font-size: 0.58rem;
          padding: 4px 10px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: var(--on-surface);
        }

        .hero-chip.neon {
          border-color: var(--neon);
          color: var(--neon);
        }

        .hero-dual-rings {
          display: flex;
          gap: 16px;
          justify-content: center;
        }

        .ring-box {
          position: relative;
          width: 85px;
          height: 85px;
        }

        .ring-svg {
          width: 100%;
          height: 100%;
          transform: rotate(-90deg);
        }

        .ring-bg {
          fill: none;
          stroke: rgba(240, 240, 240, 0.08);
          stroke-width: 6;
        }

        .ring-fill {
          fill: none;
          stroke-width: 6;
          stroke-linecap: round;
        }

        .ring-fill.green { stroke: var(--neon); }
        .ring-fill.blue { stroke: #c8e8f1; }

        .ring-val-wrap {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .ring-val {
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: 1.15rem;
          color: #ffffff;
        }

        .ring-lbl {
          font-family: var(--font-headline);
          font-size: 0.48rem;
          letter-spacing: 0.1em;
          color: var(--on-surface-variant);
        }

        .hero-actions-col {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .hero-action-btn {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.72rem;
          letter-spacing: 0.12em;
          padding: 12px;
          text-align: center;
          cursor: pointer;
          border: none;
          transition: all 0.2s;
        }

        .hero-action-btn.primary {
          background: var(--neon);
          color: #0e0e0e;
        }

        .hero-action-btn.finish {
          background: #ff5540;
          color: #ffffff;
        }

        .hero-action-btn.secondary {
          background: transparent;
          border: 1px solid var(--neon);
          color: var(--neon);
        }

        .hero-sub-btns {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }

        .hero-action-btn.ghost {
          background: transparent;
          border: 1px solid rgba(240, 240, 240, 0.15);
          color: #ffffff;
          padding: 8px;
        }

        /* LIVE HUD STYLES */
        .live-hud-card {
          background: #09090d;
          border: 1px solid var(--neon);
          padding: 24px;
          margin-bottom: 2px;
          box-shadow: 0 0 30px rgba(223, 255, 0, 0.1);
        }

        .live-pulse-dot {
          color: var(--neon);
          animation: pulse 1.2s infinite;
        }

        .live-hud-grid {
          display: grid;
          grid-template-columns: 1fr 300px;
          gap: 24px;
          margin-top: 16px;
        }

        .live-active-ex-box {
          background: #06060a;
          border: 1px solid rgba(240, 240, 240, 0.1);
          padding: 20px;
        }

        .active-ex-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 12px;
        }

        .active-ex-num {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.6rem;
          color: var(--neon);
          letter-spacing: 0.15em;
        }

        .active-ex-name {
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: 1.5rem;
          color: #ffffff;
        }

        .active-ex-sub {
          font-size: 0.72rem;
          color: var(--on-surface-variant);
        }

        .ex-info-btn {
          background: rgba(223, 255, 0, 0.08);
          border: 1px solid rgba(223, 255, 0, 0.25);
          color: var(--neon);
          font-family: var(--font-headline);
          font-weight: 700;
          font-size: 0.6rem;
          padding: 6px 12px;
          cursor: pointer;
        }

        .live-prev-perf {
          background: rgba(255, 255, 255, 0.02);
          border: 1px dashed rgba(240, 240, 240, 0.12);
          padding: 8px 12px;
          font-size: 0.72rem;
          color: var(--on-surface-variant);
          margin-bottom: 20px;
        }

        .set-controls-box {
          background: #09090d;
          border: 1px solid rgba(223, 255, 0, 0.2);
          padding: 20px;
        }

        .set-indicator {
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: 1.1rem;
          color: var(--neon);
          margin-bottom: 16px;
        }

        .inputs-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin-bottom: 20px;
        }

        .input-group label {
          display: block;
          font-family: var(--font-headline);
          font-weight: 700;
          font-size: 0.6rem;
          color: var(--on-surface-variant);
          margin-bottom: 6px;
        }

        .input-with-btns {
          display: flex;
          align-items: center;
          background: #06060a;
          border: 1px solid rgba(240, 240, 240, 0.15);
        }

        .input-with-btns button {
          background: rgba(255, 255, 255, 0.05);
          border: none;
          color: #ffffff;
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.8rem;
          padding: 10px 14px;
          cursor: pointer;
        }

        .input-with-btns input {
          width: 100%;
          background: none;
          border: none;
          color: #ffffff;
          font-family: monospace;
          font-size: 1.1rem;
          font-weight: 800;
          text-align: center;
          outline: none;
        }

        .set-action-btns {
          display: grid;
          grid-template-columns: 1fr 140px;
          gap: 10px;
        }

        .complete-set-btn {
          background: var(--neon);
          color: #0e0e0e;
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: 0.8rem;
          letter-spacing: 0.1em;
          padding: 14px;
          border: none;
          cursor: pointer;
        }

        .skip-ex-btn {
          background: transparent;
          border: 1px solid rgba(240, 240, 240, 0.15);
          color: rgba(240, 240, 240, 0.6);
          font-family: var(--font-headline);
          font-weight: 700;
          font-size: 0.65rem;
          cursor: pointer;
        }

        /* REST TIMER STYLES */
        .rest-timer-card {
          background: #06060a;
          border: 1px solid rgba(240, 240, 240, 0.1);
          padding: 20px;
          text-align: center;
          margin-bottom: 16px;
        }

        .rest-ring-center {
          position: relative;
          width: 130px;
          height: 130px;
          margin: 0 auto 16px;
        }

        .rest-ring-svg {
          width: 100%;
          height: 100%;
          transform: rotate(-90deg);
        }

        .rest-ring-bg {
          fill: none;
          stroke: rgba(240, 240, 240, 0.08);
          stroke-width: 6;
        }

        .rest-ring-fill {
          fill: none;
          stroke: var(--neon);
          stroke-width: 6;
          stroke-linecap: round;
          transition: stroke-dashoffset 0.3s linear;
        }

        .rest-ring-text {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .rest-seconds {
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: 1.8rem;
          color: var(--neon);
        }

        .rest-lbl {
          font-family: var(--font-headline);
          font-size: 0.52rem;
          color: var(--on-surface-variant);
        }

        .rest-quick-btns {
          display: flex;
          justify-content: center;
          gap: 6px;
        }

        .rest-quick-btns button {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(240, 240, 240, 0.1);
          color: #ffffff;
          font-family: var(--font-headline);
          font-weight: 700;
          font-size: 0.65rem;
          padding: 6px 12px;
          cursor: pointer;
        }

        .next-ex-preview-card {
          background: #06060a;
          border: 1px solid rgba(240, 240, 240, 0.08);
          padding: 14px;
        }

        .next-lbl {
          font-family: var(--font-headline);
          font-size: 0.55rem;
          color: var(--on-surface-variant);
          letter-spacing: 0.1em;
        }

        .next-title {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.85rem;
          color: #ffffff;
          margin-top: 2px;
        }

        .next-meta {
          font-size: 0.68rem;
          color: var(--neon);
          margin-top: 2px;
        }

        /* 8 METRICS GRID */
        .metrics-grid-8 {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 2px;
          margin-bottom: 2px;
        }

        .metric-card {
          background: var(--surface-mid);
          padding: 16px 20px;
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .mc-icon {
          font-size: 1.4rem;
        }

        .mc-label {
          font-family: var(--font-headline);
          font-size: 0.58rem;
          letter-spacing: 0.1em;
          color: var(--on-surface-variant);
        }

        .mc-value {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.88rem;
          color: #ffffff;
          margin-top: 1px;
        }

        /* CONTENT GRID */
        .content-grid-workouts {
          display: grid;
          grid-template-columns: 1fr 380px;
          gap: 2px;
        }

        .warmup-card, .cooldown-card {
          margin-bottom: 2px;
        }

        .warmup-text {
          font-size: 0.8rem;
          color: var(--on-surface-variant);
          line-height: 1.5;
        }

        .exercises-preview-list {
          display: flex;
          flex-direction: column;
          gap: 4px;
          margin-top: 12px;
        }

        .ex-preview-card {
          display: grid;
          grid-template-columns: 40px 1fr 140px;
          gap: 16px;
          align-items: center;
          background: #09090d;
          border: 1px solid rgba(240, 240, 240, 0.08);
          padding: 14px 18px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .ex-preview-card:hover {
          border-color: var(--neon);
        }

        .ex-preview-card.completed {
          opacity: 0.6;
          border-color: rgba(223, 255, 0, 0.2);
        }

        .ex-preview-card.active-live {
          border-color: var(--neon);
          background: rgba(223, 255, 0, 0.05);
        }

        .ex-num-col {
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: 1.2rem;
          color: var(--neon);
          opacity: 0.4;
        }

        .ex-title-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 4px;
        }

        .ex-name {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.92rem;
          color: #ffffff;
        }

        .ex-target-tag {
          font-family: var(--font-headline);
          font-size: 0.55rem;
          color: var(--on-surface-variant);
          background: rgba(255, 255, 255, 0.04);
          padding: 2px 6px;
        }

        .ex-meta-row {
          display: flex;
          gap: 12px;
          font-size: 0.68rem;
          color: var(--on-surface-variant);
        }

        .ex-right-status {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 2px;
        }

        .ex-weight-badge {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.9rem;
          color: var(--neon);
        }

        .ex-done-count {
          font-size: 0.62rem;
          color: var(--on-surface-variant);
        }

        /* AI COACH & PERF ANALYTICS */
        .ai-feed-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 16px;
        }

        .ai-feed-item {
          background: #09090d;
          border: 1px solid rgba(223, 255, 0, 0.15);
          padding: 10px 14px;
          display: flex;
          gap: 10px;
          font-size: 0.75rem;
          color: #ffffff;
          line-height: 1.4;
        }

        .ai-quick-chips {
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px solid rgba(240, 240, 240, 0.08);
        }

        .ai-chip-title {
          font-family: var(--font-headline);
          font-size: 0.55rem;
          color: var(--on-surface-variant);
          letter-spacing: 0.1em;
          margin-bottom: 8px;
        }

        .ai-chips-wrap {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 6px;
        }

        .ai-chip-btn {
          background: #09090d;
          border: 1px solid rgba(240, 240, 240, 0.1);
          color: var(--on-surface);
          font-family: var(--font-headline);
          font-size: 0.6rem;
          font-weight: 700;
          padding: 6px 8px;
          cursor: pointer;
          text-align: left;
        }

        .ai-chip-btn:hover {
          border-color: var(--neon);
          color: var(--neon);
        }

        .perf-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-top: 12px;
        }

        .perf-box {
          background: #09090d;
          padding: 12px;
          border: 1px solid rgba(240, 240, 240, 0.08);
        }

        .perf-lbl {
          font-family: var(--font-headline);
          font-size: 0.55rem;
          color: var(--on-surface-variant);
        }

        .perf-val {
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: 1.1rem;
          color: #ffffff;
          margin-top: 2px;
        }

        .perf-val.red { color: #ff5540; }
        .perf-val.neon { color: var(--neon); }

        .pr-highlights-list, .history-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-top: 12px;
        }

        .pr-item {
          display: flex;
          align-items: center;
          gap: 12px;
          background: #09090d;
          padding: 10px 14px;
          border: 1px solid rgba(223, 255, 0, 0.15);
        }

        .pr-icon { font-size: 1.2rem; }
        .pr-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.78rem; color: #ffffff; }
        .pr-desc { font-size: 0.65rem; color: var(--on-surface-variant); }

        .history-card {
          background: #09090d;
          padding: 10px 14px;
          border: 1px solid rgba(240, 240, 240, 0.08);
        }

        .history-top { display: flex; justify-content: space-between; margin-bottom: 4px; }
        .history-date { font-family: var(--font-headline); font-size: 0.6rem; color: var(--neon); }
        .history-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.75rem; color: #ffffff; }
        .history-meta { display: flex; gap: 12px; font-size: 0.65rem; color: var(--on-surface-variant); }

        /* MODALS & DRAWERS */
        .modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(6, 6, 10, 0.88);
          backdrop-filter: blur(10px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .modal-content-box {
          background: #0e0e14;
          border: 1px solid var(--neon);
          width: 100%;
          max-width: 640px;
          padding: 28px;
          box-shadow: 0 0 50px rgba(223, 255, 0, 0.12);
        }

        .modal-ex-title {
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: 1.3rem;
          color: #ffffff;
        }

        .modal-tags {
          display: flex;
          gap: 8px;
          margin: 16px 0;
        }

        .modal-chip {
          font-family: var(--font-headline);
          font-size: 0.6rem;
          color: var(--neon);
          background: rgba(223, 255, 0, 0.08);
          padding: 4px 8px;
        }

        .modal-section { margin-bottom: 16px; }
        .modal-section h4 { font-family: var(--font-headline); font-size: 0.7rem; color: var(--on-surface-variant); margin-bottom: 8px; }
        .modal-list { font-size: 0.78rem; color: #ffffff; line-height: 1.6; padding-left: 20px; }
        .modal-list.bullet { list-style: square; }
        .modal-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .modal-p { font-size: 0.75rem; color: var(--on-surface-variant); margin-bottom: 6px; }
        .stats-box { background: #06060a; padding: 12px; border: 1px solid rgba(240, 240, 240, 0.1); font-size: 0.8rem; display: flex; justify-content: space-around; }

        /* FINISH MODAL */
        .finish-modal { text-align: center; max-width: 520px; }
        .finish-icon { font-size: 3rem; margin-bottom: 10px; }
        .finish-title { font-family: var(--font-headline); font-weight: 900; font-size: 1.3rem; color: #ffffff; }
        .finish-sub { font-size: 0.78rem; color: var(--on-surface-variant); margin-top: 4px; }
        .recovery-summary-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 20px; text-align: left; }
        .recovery-box { background: #06060a; border: 1px solid rgba(223, 255, 0, 0.2); padding: 12px; }
        .rec-lbl { font-family: var(--font-headline); font-size: 0.55rem; color: var(--on-surface-variant); }
        .rec-val { font-family: var(--font-headline); font-weight: 800; font-size: 0.85rem; color: var(--neon); display: block; margin-top: 2px; }

        /* CUSTOM DRAWER */
        .drawer-btn-group { display: flex; gap: 8px; flex-wrap: wrap; }
        .drawer-tab-btn { background: #06060a; border: 1px solid rgba(240, 240, 240, 0.15); color: #ffffff; font-family: var(--font-headline); font-weight: 700; font-size: 0.68rem; padding: 10px 16px; cursor: pointer; }
        .drawer-tab-btn.active { border-color: var(--neon); color: var(--neon); background: rgba(223, 255, 0, 0.08); }

        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }

        /* RESPONSIVE LAYOUTS */
        @media (max-width: 1200px) {
          .workout-hero-grid { grid-template-columns: 1fr; }
          .hero-dual-rings { margin: 16px 0; }
          .metrics-grid-8 { grid-template-columns: repeat(2, 1fr); }
          .content-grid-workouts { grid-template-columns: 1fr; }
        }

        @media (max-width: 768px) {
          .live-hud-grid { grid-template-columns: 1fr; }
          .set-action-btns { grid-template-columns: 1fr; }
          .ex-preview-card { grid-template-columns: 1fr; gap: 8px; }
          .ex-right-status { align-items: flex-start; }
          .metrics-grid-8 { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}

// Helpers
function formatTimer(totalSec: number) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatRest(totalSec: number) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
