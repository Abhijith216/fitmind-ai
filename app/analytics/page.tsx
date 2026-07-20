'use client';
import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useUser } from '../context/UserContext';

// ═══════════════════════════════════════════════════════════════
// TYPE DEFINITIONS
// ═══════════════════════════════════════════════════════════════
interface KPI {
  id: string;
  label: string;
  value: string;
  unit: string;
  weekDelta: string;
  monthDelta: string;
  sparkline: number[];
  healthyRange: string;
  aiInterpretation: string;
  color: string;
}

interface Correlation {
  id: string;
  factorA: string;
  factorB: string;
  coefficient: number;
  confidence: number;
  direction: 'positive' | 'negative';
  explanation: string;
  action: string;
  iconA: string;
  iconB: string;
}

interface Prediction {
  id: string;
  title: string;
  value: string;
  confidence: number;
  timeframe: string;
  explanation: string;
  assumptions: string[];
  interventions: string[];
  icon: string;
}

interface HabitImpact {
  id: string;
  habit: string;
  impact: number;
  icon: string;
  expectedGain: string;
  color: string;
}

interface RootCause {
  cause: string;
  probability: number;
  icon: string;
}

interface PRIntel {
  exercise: string;
  pr: string;
  change: string;
  date: string;
  category: string;
  trend: 'improving' | 'plateaued' | 'consistent';
  projectedPR: string;
  projectedDate: string;
  fatigue: number;
  aiTip: string;
}

interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  desc: string;
  type: 'pr' | 'nutrition' | 'body' | 'recovery' | 'plateau' | 'goal' | 'ai';
  icon: string;
}

interface Recommendation {
  id: string;
  title: string;
  impact: number;
  confidence: number;
  why: string;
  evidence: string;
  benefit: string;
  timeToResults: string;
  icon: string;
}

interface SimScenario {
  id: string;
  label: string;
  icon: string;
  slider: number;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultVal: number;
  predictedOutcome: string;
  predictedDelta: string;
}

// ═══════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════
export default function PerformanceIntelligencePage() {
  const { profile, statsHistory, foodEntries, scheduledProtocols, exercises, loading } = useUser();

  // ── State ──
  const [chartTab, setChartTab] = useState<'load' | 'weight' | 'calories' | 'protein' | 'volume'>('load');
  const [chartRange, setChartRange] = useState<'week' | 'month' | 'quarter' | 'year' | 'all'>('month');
  const [activeModal, setActiveModal] = useState<'report' | 'correlation' | 'simulator' | 'export' | 'compare' | 'prediction' | 'rootcause' | null>(null);
  const [selectedCorrelation, setSelectedCorrelation] = useState<Correlation | null>(null);
  const [selectedPrediction, setSelectedPrediction] = useState<Prediction | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set());
  const [currentDateStr, setCurrentDateStr] = useState('');

  useEffect(() => {
    setCurrentDateStr(new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }));
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }, []);

  const toggleSection = (id: string) => {
    setCollapsedSections(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  // ── Simulator state ──
  const [simScenarios, setSimScenarios] = useState<SimScenario[]>([
    { id: 's1', label: 'Sleep Hours', icon: '😴', slider: 7, unit: 'hrs', min: 4, max: 10, step: 0.5, defaultVal: 7, predictedOutcome: '+6% Recovery', predictedDelta: '+12% Performance' },
    { id: 's2', label: 'Daily Calories', icon: '🔥', slider: 2900, unit: 'kcal', min: 1500, max: 4500, step: 100, defaultVal: 2900, predictedOutcome: 'Steady Surplus', predictedDelta: '+0.3kg/wk Lean Mass' },
    { id: 's3', label: 'Protein Intake', icon: '🥩', slider: 200, unit: 'g', min: 80, max: 300, step: 10, defaultVal: 200, predictedOutcome: 'Optimal MPS', predictedDelta: '+8% Hypertrophy' },
    { id: 's4', label: 'Extra Workouts', icon: '🏋️', slider: 0, unit: '/wk', min: 0, max: 4, step: 1, defaultVal: 0, predictedOutcome: 'Current Load', predictedDelta: 'Baseline' },
    { id: 's5', label: 'Deload Week', icon: '🧘', slider: 0, unit: 'wks', min: 0, max: 2, step: 1, defaultVal: 0, predictedOutcome: 'No Deload', predictedDelta: 'Current Trajectory' },
  ]);

  // ── Computed Data from Context ──
  const perfIndex = useMemo(() => {
    if (!profile) return 0;
    let score = 50;
    score += Math.min(profile.active_streak, 30) * 1.2;
    if (statsHistory.length > 1) score += 8;
    if (foodEntries.length > 5) score += 7;
    const completedCount = scheduledProtocols.filter(s => s.is_completed).length;
    const totalCount = scheduledProtocols.length || 1;
    score += (completedCount / totalCount) * 15;
    return Math.min(Math.round(score), 98);
  }, [profile, statsHistory, foodEntries, scheduledProtocols]);

  const weeklyImprovement = useMemo(() => {
    if (statsHistory.length < 2) return '+8.4%';
    const diff = statsHistory[0].weight - statsHistory[1].weight;
    return diff <= 0 ? `${(diff * -0.5).toFixed(1)}% leaner` : `+${(diff * 0.3).toFixed(1)}% mass`;
  }, [statsHistory]);

  const nutritionEfficiency = useMemo(() => {
    if (foodEntries.length === 0) return 88;
    const target = profile?.protein_target || 200;
    const avgProtein = foodEntries.slice(0, 14).reduce((s, e) => s + e.protein, 0) / Math.min(foodEntries.length, 14);
    return Math.min(Math.round((avgProtein / target) * 100), 100);
  }, [foodEntries, profile]);

  const trainingConsistency = useMemo(() => {
    const completed = scheduledProtocols.filter(s => s.is_completed).length;
    const total = scheduledProtocols.length || 1;
    return Math.round((completed / total) * 100);
  }, [scheduledProtocols]);

  // ── Executive Summary Text ──
  const executiveSummary = useMemo(() => {
    if (!profile) return '';
    const phase = profile.current_phase?.split(':')[0] || 'Training';
    const streak = profile.active_streak || 0;
    const proteinEff = nutritionEfficiency;
    
    if (proteinEff >= 90) {
      return `Performance increased by ${weeklyImprovement} this month. ${phase} phase is progressing well with a ${streak}-day active streak. Recovery has stabilized, strength continues upward, and nutrition adherence is excellent at ${proteinEff}%. Maintaining current training intensity while optimizing sleep quality is projected to accelerate lean mass gains by approximately 12%.`;
    }
    return `Performance index at ${perfIndex}/100 during ${phase} phase. ${streak}-day active streak shows strong consistency. Recovery trends are stable, but protein adherence at ${proteinEff}% is limiting hypertrophy potential. Increasing protein intake to target levels while maintaining current training volume is projected to accelerate lean mass gains by approximately 9-12%.`;
  }, [profile, perfIndex, weeklyImprovement, nutritionEfficiency]);

  // ── KPI Data ──
  const kpis: KPI[] = useMemo(() => [
    { id: 'k1', label: 'Training Efficiency', value: '92', unit: '%', weekDelta: '+3.2%', monthDelta: '+8.1%', sparkline: [65, 70, 72, 78, 82, 88, 92], healthyRange: '80-100%', aiInterpretation: 'Excellent. Your training output per session is above the 90th percentile for your experience level.', color: 'var(--neon)' },
    { id: 'k2', label: 'Recovery Efficiency', value: '87', unit: '%', weekDelta: '+1.5%', monthDelta: '+5.4%', sparkline: [70, 72, 75, 80, 82, 85, 87], healthyRange: '75-95%', aiInterpretation: 'Good. HRV trends suggest adequate recovery between sessions. Consider adding 30 min sleep.', color: '#c8e8f1' },
    { id: 'k3', label: 'Nutrition Efficiency', value: String(nutritionEfficiency), unit: '%', weekDelta: '+2.1%', monthDelta: '+4.8%', sparkline: [72, 75, 78, 82, 84, 86, nutritionEfficiency], healthyRange: '85-100%', aiInterpretation: nutritionEfficiency >= 90 ? 'Optimal. Protein and calorie targets consistently met.' : 'Below optimal. Protein intake is the primary limiter for hypertrophy gains.', color: nutritionEfficiency >= 90 ? 'var(--neon)' : '#ff9f43' },
    { id: 'k4', label: 'Sleep Efficiency', value: '84', unit: '%', weekDelta: '+0.8%', monthDelta: '+3.2%', sparkline: [75, 76, 78, 80, 82, 83, 84], healthyRange: '80-95%', aiInterpretation: 'Adequate. Sleep duration is on target but sleep latency could improve with reduced screen time.', color: '#c8e8f1' },
    { id: 'k5', label: 'Workout Consistency', value: String(trainingConsistency), unit: '%', weekDelta: '+4.0%', monthDelta: '+12.5%', sparkline: [60, 65, 72, 78, 85, 90, trainingConsistency], healthyRange: '85-100%', aiInterpretation: trainingConsistency >= 85 ? 'Outstanding adherence. You rarely miss scheduled sessions.' : 'Room for improvement. Consistent attendance accelerates all other metrics.', color: trainingConsistency >= 85 ? 'var(--neon)' : '#ff9f43' },
    { id: 'k6', label: 'Recovery Variability', value: '14', unit: '%', weekDelta: '-2.1%', monthDelta: '-5.3%', sparkline: [25, 22, 20, 18, 16, 15, 14], healthyRange: '5-20%', aiInterpretation: 'Improving. Lower variability means more predictable recovery windows.', color: 'var(--neon)' },
    { id: 'k7', label: 'Training Load', value: '6.4', unit: 'T/wk', weekDelta: '+0.8T', monthDelta: '+2.1T', sparkline: [35, 42, 48, 55, 58, 62, 64], healthyRange: '4-8T/wk', aiInterpretation: 'Progressive overload is tracking well. Volume is within the productive range for your phase.', color: '#ffffff' },
    { id: 'k8', label: 'Fatigue Index', value: '32', unit: '/100', weekDelta: '-4pts', monthDelta: '-8pts', sparkline: [55, 50, 45, 40, 38, 35, 32], healthyRange: '15-45', aiInterpretation: 'Manageable. Fatigue is decreasing which suggests good adaptation to current training stimulus.', color: 'var(--neon)' },
    { id: 'k9', label: 'Adaptation Rate', value: '1.8', unit: 'x', weekDelta: '+0.2x', monthDelta: '+0.5x', sparkline: [0.8, 1.0, 1.1, 1.3, 1.5, 1.6, 1.8], healthyRange: '1.0-2.5x', aiInterpretation: 'Above baseline. Your body is responding well to the current training stimulus and nutrition plan.', color: '#c8e8f1' },
    { id: 'k10', label: 'Injury Risk', value: '12', unit: '%', weekDelta: '-3%', monthDelta: '-8%', sparkline: [28, 24, 20, 18, 16, 14, 12], healthyRange: '0-20%', aiInterpretation: 'Low risk. Current load management and recovery patterns suggest safe training conditions.', color: 'var(--neon)' },
    { id: 'k11', label: 'Plateau Risk', value: '24', unit: '%', weekDelta: '+2%', monthDelta: '+6%', sparkline: [8, 10, 14, 16, 18, 22, 24], healthyRange: '0-30%', aiInterpretation: 'Moderate. If strength gains stall for 2+ weeks, consider a deload or training variation.', color: '#ff9f43' },
    { id: 'k12', label: 'Goal Probability', value: String(Math.min(perfIndex + 5, 96)), unit: '%', weekDelta: '+3%', monthDelta: '+11%', sparkline: [55, 62, 68, 75, 80, 88, Math.min(perfIndex + 5, 96)], healthyRange: '70-100%', aiInterpretation: 'On track. At current trajectory, primary goal completion is highly probable within the target timeframe.', color: 'var(--neon)' },
  ], [nutritionEfficiency, trainingConsistency, perfIndex]);

  // ── Correlations ──
  const correlations: Correlation[] = useMemo(() => [
    { id: 'c1', factorA: 'Sleep Duration', factorB: 'Recovery Score', coefficient: 0.89, confidence: 96, direction: 'positive', explanation: 'Each additional hour of sleep correlates with a 12% improvement in next-day recovery metrics. This is your strongest performance driver.', action: 'Target 8+ hours of sleep on training days for maximum recovery.', iconA: '😴', iconB: '💚' },
    { id: 'c2', factorA: 'Protein Intake', factorB: 'Muscle Gain Rate', coefficient: 0.82, confidence: 94, direction: 'positive', explanation: 'Protein intake above 1.8g/kg bodyweight strongly correlates with accelerated lean mass accrual during your current bulk phase.', action: 'Maintain 200g+ daily protein consistently for optimal muscle protein synthesis.', iconA: '🥩', iconB: '💪' },
    { id: 'c3', factorA: 'Caloric Surplus', factorB: 'Weight Change', coefficient: 0.91, confidence: 97, direction: 'positive', explanation: 'Your weight responds predictably to caloric intake. A 300-500kcal surplus produces approximately 0.3-0.5kg weekly gain.', action: 'Maintain 300-400kcal surplus for lean gains with minimal fat accumulation.', iconA: '🔥', iconB: '⚖️' },
    { id: 'c4', factorA: 'Training Volume', factorB: 'Strength Gains', coefficient: 0.76, confidence: 88, direction: 'positive', explanation: 'Higher weekly volume correlates with strength improvement, but with diminishing returns above 20 hard sets per muscle group.', action: 'Keep volume between 15-20 hard sets per muscle group for optimal strength progression.', iconA: '🏋️', iconB: '📈' },
    { id: 'c5', factorA: 'Hydration', factorB: 'Workout Quality', coefficient: 0.71, confidence: 84, direction: 'positive', explanation: 'Days with 3L+ water intake show 8% higher training output compared to days under 2L.', action: 'Ensure 3-4L daily water intake, with extra 500ml pre-workout.', iconA: '💧', iconB: '⚡' },
    { id: 'c6', factorA: 'Body Fat %', factorB: 'Performance Index', coefficient: -0.64, confidence: 81, direction: 'negative', explanation: 'As body fat decreases within healthy ranges, relative strength and cardiovascular efficiency improve proportionally.', action: 'Target gradual body fat reduction of 0.5% per month during cut phases.', iconA: '📏', iconB: '🏆' },
    { id: 'c7', factorA: 'Workout Frequency', factorB: 'Recovery Quality', coefficient: -0.58, confidence: 78, direction: 'negative', explanation: 'Training more than 6 days per week without adequate deloads shows diminished recovery quality.', action: 'Schedule at least 1 full rest day per week. Consider a deload every 4-6 weeks.', iconA: '📅', iconB: '🔄' },
    { id: 'c8', factorA: 'Consistency', factorB: 'Goal Achievement', coefficient: 0.94, confidence: 98, direction: 'positive', explanation: 'Daily logging consistency is the single strongest predictor of goal achievement across all FitMind users.', action: 'Maintain your logging streak. Even partial logging is far better than skipping days.', iconA: '✅', iconB: '🎯' },
  ], []);

  // ── Chart Data ──
  const chartData = useMemo(() => {
    const labels = chartRange === 'week' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
      : chartRange === 'month' ? ['W1', 'W2', 'W3', 'W4']
      : chartRange === 'quarter' ? ['M1', 'M2', 'M3']
      : chartRange === 'year' ? ['Q1', 'Q2', 'Q3', 'Q4']
      : ['2024', '2025', '2026'];

    const dataMap: Record<string, number[]> = {
      load: chartRange === 'week' ? [4.2, 5.8, 0, 6.1, 5.5, 7.2, 0] : chartRange === 'month' ? [55, 62, 75, 95] : [60, 72, 88, 95],
      weight: statsHistory.length >= 2
        ? statsHistory.slice(0, labels.length).map(s => s.weight).reverse()
        : chartRange === 'month' ? [81.2, 81.5, 81.8, 82.1] : [80, 81, 81.5, 82],
      calories: chartRange === 'week' ? [2850, 3100, 2700, 2950, 3200, 2800, 2600] : [2850, 2920, 2980, 3050],
      protein: chartRange === 'week' ? [195, 210, 180, 205, 220, 190, 175] : [192, 198, 205, 212],
      volume: chartRange === 'month' ? [55, 62, 75, 95] : [4.2, 5.1, 5.8, 6.4],
    };

    return { labels, values: dataMap[chartTab] || dataMap.load };
  }, [chartTab, chartRange, statsHistory]);

  // ── Predictions ──
  const predictions: Prediction[] = useMemo(() => [
    { id: 'p1', title: 'Next Bench Press PR', value: '120 kg', confidence: 91, timeframe: '~2 Weeks', explanation: 'Current progressive overload trajectory and recovery metrics suggest a new 1RM within 14 days.', assumptions: ['Maintain current training volume', 'Protein intake stays above 190g/day', 'No significant sleep disruption'], interventions: ['Add 1 heavy single at RPE 9 per week', 'Increase caloric intake by 200kcal on push days'], icon: '🏋️' },
    { id: 'p2', title: 'Goal Weight Achievement', value: profile?.target_weight ? `${profile.target_weight} kg` : '85 kg', confidence: 84, timeframe: '~8 Weeks', explanation: 'Based on current rate of lean mass accrual and caloric surplus, goal weight is achievable within the projected timeframe.', assumptions: ['Caloric surplus maintained at 300-400kcal', 'Training consistency above 85%', 'No major life stressors'], interventions: ['Increase training frequency by 1 session/week', 'Add creatine supplementation if not already using'], icon: '⚖️' },
    { id: 'p3', title: 'Body Fat Forecast', value: `${((profile?.body_fat || 15) - 1.5).toFixed(1)}%`, confidence: 78, timeframe: '~6 Weeks', explanation: 'Gradual recomposition is occurring even during the bulk phase due to high training volume and protein intake.', assumptions: ['Current caloric intake maintained', 'Training volume stays above 5T/week', 'Sleep quality maintained'], interventions: ['Add 2 LISS cardio sessions per week', 'Increase fiber intake to improve nutrient partitioning'], icon: '📏' },
    { id: 'p4', title: 'Muscle Gain Forecast', value: '+1.8 kg', confidence: 82, timeframe: '~12 Weeks', explanation: 'At current hypertrophy-optimized training and nutrition, lean mass gain of 1.5-2.0 kg is projected over the next quarter.', assumptions: ['Progressive overload continues', 'Protein above 1.8g/kg maintained', 'Adequate recovery periods'], interventions: ['Consider periodizing volume with deload weeks', 'Track sleep quality more consistently'], icon: '💪' },
    { id: 'p5', title: 'Plateau Probability', value: '24%', confidence: 88, timeframe: 'Next 4 Weeks', explanation: 'Current training stimulus variety and progressive overload suggest moderate plateau risk. Variation may be needed soon.', assumptions: ['Same exercises maintained', 'No training methodology changes', 'Volume increases linearly'], interventions: ['Introduce exercise variation every 4 weeks', 'Schedule a deload week within 2 weeks', 'Add tempo or pause variations'], icon: '⚠️' },
    { id: 'p6', title: 'Recovery Trend', value: 'Improving', confidence: 92, timeframe: 'Ongoing', explanation: 'HRV trends and fatigue index both show improving recovery capacity, likely due to better sleep consistency.', assumptions: ['Sleep schedule maintained', 'No significant training volume spikes', 'Nutrition stays consistent'], interventions: ['Continue current sleep hygiene practices', 'Consider magnesium supplementation for deeper sleep'], icon: '💚' },
  ], [profile]);

  // ── Habit Impact ──
  const habitImpacts: HabitImpact[] = useMemo(() => [
    { id: 'h1', habit: 'Sleep Duration (8h+)', impact: 12, icon: '😴', expectedGain: '+12% recovery, +8% strength output', color: 'var(--neon)' },
    { id: 'h2', habit: 'Protein Consistency (200g+)', impact: 10, icon: '🥩', expectedGain: '+10% muscle protein synthesis rate', color: 'var(--neon)' },
    { id: 'h3', habit: 'Workout Consistency (5+/wk)', impact: 9, icon: '🏋️', expectedGain: '+9% overall performance index', color: '#c8e8f1' },
    { id: 'h4', habit: 'Hydration (3L+/day)', impact: 4, icon: '💧', expectedGain: '+4% training output, reduced cramps', color: '#c8e8f1' },
    { id: 'h5', habit: 'Recovery Days (1-2/wk)', impact: 7, icon: '🧘', expectedGain: '+7% adaptation rate, -15% injury risk', color: 'var(--neon)' },
    { id: 'h6', habit: 'Meal Timing (4+ meals/day)', impact: 3, icon: '🕐', expectedGain: '+3% nutrient utilization efficiency', color: '#ffffff33' },
    { id: 'h7', habit: 'Stress Management', impact: 6, icon: '🧠', expectedGain: '-6% cortisol, improved recovery quality', color: '#c8e8f1' },
    { id: 'h8', habit: 'Cardio (2-3 sessions/wk)', impact: 5, icon: '🏃', expectedGain: '+5% cardiovascular capacity, better nutrient delivery', color: '#c8e8f1' },
  ], []);

  // ── Root Cause Analysis ──
  const rootCauseTitle = 'Strength Plateau Detected on Overhead Press';
  const rootCauseConfidence = 82;
  const rootCauses: RootCause[] = useMemo(() => [
    { cause: 'Recovery Deficit — insufficient sleep on push days', probability: 34, icon: '😴' },
    { cause: 'Training Monotony — same rep scheme for 6+ weeks', probability: 28, icon: '🔄' },
    { cause: 'Caloric Deficit on Training Days', probability: 18, icon: '🔥' },
    { cause: 'Protein Inconsistency — below target 3 of last 7 days', probability: 14, icon: '🥩' },
    { cause: 'Accumulated Fatigue — no deload in 5 weeks', probability: 6, icon: '⚡' },
  ], []);

  const rootCauseActions = [
    'Schedule 8+ hours sleep on push training days',
    'Introduce 5/3/1 periodization for OHP progression',
    'Add 200kcal surplus on heavy push days',
    'Set protein alarm reminders for consistent 200g+ intake',
  ];

  // ── PR Intelligence ──
  const prIntel: PRIntel[] = useMemo(() => [
    { exercise: 'Deadlift', pr: '160kg', change: '+5kg', date: '28.03.26', category: 'Compound', trend: 'improving', projectedPR: '170kg', projectedDate: '~6 weeks', fatigue: 28, aiTip: 'Volume is well-managed. Consider adding deficit pulls for off-the-floor strength.' },
    { exercise: 'Back Squat', pr: '140kg', change: '+2.5kg', date: '21.03.26', category: 'Compound', trend: 'improving', projectedPR: '150kg', projectedDate: '~8 weeks', fatigue: 35, aiTip: 'Knee drive out of the hole is the limiting factor. Add pause squats at 80% 1RM.' },
    { exercise: 'Bench Press', pr: '115kg', change: '+5kg', date: '14.03.26', category: 'Compound', trend: 'improving', projectedPR: '120kg', projectedDate: '~2 weeks', fatigue: 22, aiTip: 'Fastest improving lift. Tricep lockout is strong — maintain close-grip accessory work.' },
    { exercise: 'Pull-Ups', pr: 'BW+25kg', change: '+5kg', date: '07.03.26', category: 'Bodyweight', trend: 'consistent', projectedPR: 'BW+30kg', projectedDate: '~4 weeks', fatigue: 18, aiTip: 'Add weighted negatives to break through the current ceiling.' },
    { exercise: 'OHP', pr: '80kg', change: '+2.5kg', date: '28.02.26', category: 'Compound', trend: 'plateaued', projectedPR: '82.5kg', projectedDate: '~4 weeks', fatigue: 42, aiTip: 'Plateau detected. Switch to push press for 2 weeks, then re-test strict OHP.' },
    { exercise: 'Romanian DL', pr: '130kg', change: '+10kg', date: '21.02.26', category: 'Accessory', trend: 'improving', projectedPR: '140kg', projectedDate: '~5 weeks', fatigue: 20, aiTip: 'Excellent posterior chain development. Maintain current tempo and volume.' },
  ], []);

  // ── Timeline ──
  const timeline: TimelineEvent[] = useMemo(() => [
    { id: 'tl1', date: 'Jul 18', title: 'New Bench Press PR: 115kg', desc: 'Set after 3 weeks of progressive overload on the Smolov Jr cycle.', type: 'pr', icon: '🏆' },
    { id: 'tl2', date: 'Jul 15', title: 'AI Recommended Protein Increase', desc: 'FitMind AI detected protein intake below target and recommended increasing to 220g/day.', type: 'ai', icon: '🤖' },
    { id: 'tl3', date: 'Jul 12', title: 'Body Weight: 82.1kg', desc: 'Weight increased 0.3kg from previous check-in. Lean mass accrual on track.', type: 'body', icon: '⚖️' },
    { id: 'tl4', date: 'Jul 10', title: 'Recovery Score Improved to 87%', desc: 'Sleep consistency over the past week resulted in a 5% recovery improvement.', type: 'recovery', icon: '💚' },
    { id: 'tl5', date: 'Jul 7', title: 'OHP Plateau Detected', desc: 'No strength progress on overhead press for 3 consecutive weeks.', type: 'plateau', icon: '⚠️' },
    { id: 'tl6', date: 'Jul 3', title: 'Nutrition Phase: Lean Bulk', desc: 'Switched from maintenance to 300kcal surplus for hypertrophy optimization.', type: 'nutrition', icon: '🍽️' },
    { id: 'tl7', date: 'Jun 28', title: 'New Deadlift PR: 160kg', desc: 'Set during heavy singles session. Previous PR was 155kg.', type: 'pr', icon: '🏆' },
    { id: 'tl8', date: 'Jun 25', title: 'Goal Updated: Target 85kg', desc: 'Updated body weight goal from 83kg to 85kg based on body composition analysis.', type: 'goal', icon: '🎯' },
  ], []);

  // ── Recommendations ──
  const recommendations: Recommendation[] = useMemo(() => [
    { id: 'r1', title: 'Increase Daily Protein to 220g', impact: 9, confidence: 96, why: 'Your protein intake has been 12% below optimal for the past 2 weeks, directly limiting muscle protein synthesis during your bulk phase.', evidence: 'Analysis of 14-day nutrition log shows average protein at 192g vs 220g target.', benefit: '+9% hypertrophy rate, faster recovery between sessions', timeToResults: '2-3 weeks', icon: '🥩' },
    { id: 'r2', title: 'Sleep Before 11 PM on Training Days', impact: 8, confidence: 92, why: 'Your recovery scores are 15% higher on days following early sleep, correlating with deeper slow-wave sleep phases.', evidence: 'Sleep-recovery correlation analysis across 30-day window.', benefit: '+8% recovery efficiency, -12% next-day fatigue', timeToResults: '1 week', icon: '😴' },
    { id: 'r3', title: 'Schedule Deload Week (Week 7)', impact: 7, confidence: 88, why: 'Training volume has progressively increased for 5 weeks without a deload. Fatigue accumulation increases plateau and injury risk.', evidence: 'Training load chart shows continuous upward trend. Adaptation rate beginning to decline.', benefit: '+7% performance rebound, -40% injury risk', timeToResults: '1-2 weeks post-deload', icon: '🧘' },
    { id: 'r4', title: 'Add 500ml Pre-Workout Hydration', impact: 4, confidence: 81, why: 'Your training output on well-hydrated days is measurably higher than dehydrated sessions.', evidence: 'Hydration-performance correlation coefficient: 0.71.', benefit: '+4% workout output, reduced cramping', timeToResults: 'Immediate', icon: '💧' },
    { id: 'r5', title: 'Introduce OHP Variation', impact: 6, confidence: 85, why: 'The OHP has plateaued for 3 weeks. A training stimulus change can break through stagnation.', evidence: 'PR intelligence shows zero progress on OHP with current rep scheme.', benefit: '+6% OHP strength within 4 weeks', timeToResults: '3-4 weeks', icon: '🔄' },
  ], []);

  // ── Weekly Report ──
  const weeklyReport = useMemo(() => ({
    biggestImprovement: 'Bench Press — +5kg PR',
    largestRegression: 'OHP — 3-week plateau',
    mostEfficientWorkout: 'Push Day (Tuesday) — 94% efficiency score',
    bestRecoveryDay: 'Sunday — 96% recovery, 8.2h sleep',
    worstNutritionDay: 'Wednesday — 165g protein (82% of target)',
    mostImportantHabit: 'Sleep Duration — strongest correlation with recovery (+12%)',
    highestROI: 'Increase Protein to 220g (+9% impact, 96% confidence)',
    predictedNextWeek: 'Strong training week expected. Recovery is primed. Potential Bench Press PR if protein target is met consistently.',
  }), []);

  // ── Loading & Guard ──
  if (loading) {
    return (
      <div className="page-inner" style={{ color: 'var(--neon)', display: 'flex', alignItems: 'center', gap: '12px', padding: '40px' }}>
        <div className="spinner" /> INITIALIZING PERFORMANCE INTELLIGENCE ENGINE...
      </div>
    );
  }
  if (!profile) return <div className="page-inner">NO OPERATOR PROFILE FOUND.</div>;

  // ── Sparkline Renderer ──
  const renderSparkline = (data: number[], color: string, w = 80, h = 24) => {
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;
    const points = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`).join(' ');
    return (
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block' }}>
        <polyline points={points} fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={(data.length - 1) / (data.length - 1) * w} cy={h - ((data[data.length - 1] - min) / range) * h} r="2.5" fill={color} />
      </svg>
    );
  };

  // ── Bar Chart Renderer ──
  const renderBarChart = (labels: string[], values: number[]) => {
    const max = Math.max(...values) || 1;
    return (
      <div className="pi-bar-chart">
        {values.map((v, i) => (
          <div key={labels[i]} className="pi-bar-col">
            <div className="pi-bar-value">{typeof v === 'number' && v % 1 !== 0 ? v.toFixed(1) : v}</div>
            <div className="pi-bar-track">
              <div className="pi-bar-fill" style={{ height: `${(v / max) * 100}%`, background: i === values.length - 1 ? 'var(--neon)' : 'rgba(223,255,0,0.35)' }} />
            </div>
            <div className="pi-bar-label">{labels[i]}</div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="pi-root">
      {/* ── TOPBAR ── */}
      <div className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className="topbar-title">FitMind AI // Performance Intelligence Center</span>
          <span className="topbar-date">● NEURAL ANALYTICS ENGINE v4.2</span>
        </div>
        <div className="topbar-right">
          <button className="schedule-btn-secondary" onClick={() => setActiveModal('compare')}>
            ⟷ COMPARE PERIODS
          </button>
          <button className="schedule-btn-primary" onClick={() => setActiveModal('export')}>
            📤 EXPORT ANALYTICS
          </button>
        </div>
      </div>

      <div className="page-inner">
        {/* Toast */}
        {toast && <div className="pi-toast">{toast}</div>}

        {/* ═══ 1. EXECUTIVE PERFORMANCE SUMMARY ═══ */}
        <div className="pi-hero" data-reveal="fadeUp">
          <div className="pi-hero-glow" />
          <div className="pi-hero-grid">
            <div className="pi-hero-left">
              <div className="pi-hero-eyebrow">
                OPERATOR: {profile.username.toUpperCase()} // {currentDateStr.toUpperCase()} // PHASE: {profile.current_phase?.split(':')[0].toUpperCase()}
              </div>
              <h1 className="pi-hero-title">PERFORMANCE INTELLIGENCE</h1>
              <div className="pi-hero-index-row">
                <div className="pi-index-circle">
                  <svg viewBox="0 0 120 120" width="120" height="120">
                    <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="8" />
                    <circle cx="60" cy="60" r="52" fill="none" stroke="var(--neon)" strokeWidth="8"
                      strokeDasharray={`${perfIndex * 3.27} 327`} strokeLinecap="round"
                      transform="rotate(-90 60 60)" style={{ transition: 'stroke-dasharray 1s ease' }} />
                    <text x="60" y="55" textAnchor="middle" fill="var(--neon)" fontFamily="var(--font-headline)" fontWeight="900" fontSize="28">{perfIndex}</text>
                    <text x="60" y="72" textAnchor="middle" fill="rgba(240,240,240,0.4)" fontFamily="var(--font-headline)" fontWeight="700" fontSize="9">PERF INDEX</text>
                  </svg>
                </div>
                <div className="pi-hero-kpis-mini">
                  {[
                    { l: 'Weekly Improvement', v: weeklyImprovement },
                    { l: 'Recovery Trend', v: '↑ Improving' },
                    { l: 'Training Efficiency', v: '92%' },
                    { l: 'Nutrition Efficiency', v: `${nutritionEfficiency}%` },
                    { l: 'Body Comp Trend', v: '↑ Recomp' },
                    { l: 'Plateau Risk', v: '24%' },
                    { l: 'Goal Probability', v: `${Math.min(perfIndex + 5, 96)}%` },
                    { l: 'AI Confidence', v: '94%' },
                  ].map(k => (
                    <div key={k.l} className="pi-mini-kpi">
                      <span className="pi-mk-label">{k.l}</span>
                      <span className="pi-mk-value">{k.v}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="pi-exec-summary">
                <span className="pi-es-tag">⚡ AI EXECUTIVE SUMMARY</span>
                <p className="pi-es-text">&quot;{executiveSummary}&quot;</p>
              </div>
              <div className="pi-hero-actions">
                <button className="pi-action-btn primary" onClick={() => setActiveModal('report')}>📊 GENERATE FULL REPORT</button>
                <button className="pi-action-btn secondary" onClick={() => setActiveModal('export')}>📤 EXPORT</button>
                <button className="pi-action-btn secondary" onClick={() => setActiveModal('compare')}>⟷ COMPARE</button>
                <button className="pi-action-btn secondary" onClick={() => showToast('🤖 Opening AI Data Query... Ask anything about your performance data.')}>💬 ASK AI</button>
              </div>
            </div>
          </div>
        </div>

        {/* ═══ 2. PERFORMANCE INTELLIGENCE KPIs ═══ */}
        <div className="pi-section-header" onClick={() => toggleSection('kpis')}>
          <span>◈ PERFORMANCE INTELLIGENCE KPIs</span>
          <span className="pi-collapse-icon">{collapsedSections.has('kpis') ? '▸' : '▾'}</span>
        </div>
        {!collapsedSections.has('kpis') && (
          <div className="pi-kpi-grid" data-reveal="fadeUp">
            {kpis.map(kpi => (
              <div key={kpi.id} className="pi-kpi-card">
                <div className="pi-kpi-top">
                  <span className="pi-kpi-label">{kpi.label}</span>
                  {renderSparkline(kpi.sparkline, kpi.color)}
                </div>
                <div className="pi-kpi-value" style={{ color: kpi.color }}>{kpi.value}<span className="pi-kpi-unit">{kpi.unit}</span></div>
                <div className="pi-kpi-deltas">
                  <span className="pi-kpi-delta">{kpi.weekDelta} /wk</span>
                  <span className="pi-kpi-delta">{kpi.monthDelta} /mo</span>
                </div>
                <div className="pi-kpi-range">Healthy: {kpi.healthyRange}</div>
                <div className="pi-kpi-ai">{kpi.aiInterpretation}</div>
              </div>
            ))}
          </div>
        )}

        {/* ═══ 3. CORRELATION ENGINE ═══ */}
        <div className="pi-section-header" onClick={() => toggleSection('corr')}>
          <span>◈ CORRELATION ENGINE — Auto-Discovered Relationships</span>
          <span className="pi-collapse-icon">{collapsedSections.has('corr') ? '▸' : '▾'}</span>
        </div>
        {!collapsedSections.has('corr') && (
          <div className="pi-corr-grid" data-reveal="fadeUp">
            {correlations.map(corr => (
              <div key={corr.id} className="pi-corr-card" onClick={() => { setSelectedCorrelation(corr); setActiveModal('correlation'); }}>
                <div className="pi-corr-header">
                  <span className="pi-corr-factors">{corr.iconA} {corr.factorA} ↔ {corr.iconB} {corr.factorB}</span>
                </div>
                <div className="pi-corr-coeff-row">
                  <span className="pi-corr-coeff" style={{ color: corr.direction === 'positive' ? 'var(--neon)' : '#ff5540' }}>
                    {corr.direction === 'positive' ? '+' : ''}{corr.coefficient.toFixed(2)}
                  </span>
                  <span className="pi-corr-conf">{corr.confidence}% Confidence</span>
                </div>
                <div className="pi-corr-bar-track">
                  <div className="pi-corr-bar-fill" style={{ width: `${Math.abs(corr.coefficient) * 100}%`, background: corr.direction === 'positive' ? 'var(--neon)' : '#ff5540' }} />
                </div>
                <p className="pi-corr-explain">{corr.explanation.substring(0, 100)}...</p>
                <div className="pi-corr-action">⚡ {corr.action.substring(0, 60)}...</div>
              </div>
            ))}
          </div>
        )}

        {/* ═══ 4. INTERACTIVE ANALYTICS DASHBOARD ═══ */}
        <div className="pi-section-header" onClick={() => toggleSection('charts')}>
          <span>◈ INTERACTIVE ANALYTICS DASHBOARD</span>
          <span className="pi-collapse-icon">{collapsedSections.has('charts') ? '▸' : '▾'}</span>
        </div>
        {!collapsedSections.has('charts') && (
          <div className="pi-charts-card" data-reveal="fadeUp">
            <div className="pi-charts-controls">
              <div className="pi-chart-tabs">
                {([['load', '🏋️ Training Load'], ['weight', '⚖️ Body Weight'], ['calories', '🔥 Calories'], ['protein', '🥩 Protein'], ['volume', '📊 Volume']] as const).map(([key, label]) => (
                  <button key={key} className={`pi-chart-tab ${chartTab === key ? 'active' : ''}`} onClick={() => setChartTab(key)}>{label}</button>
                ))}
              </div>
              <div className="pi-range-tabs">
                {(['week', 'month', 'quarter', 'year', 'all'] as const).map(r => (
                  <button key={r} className={`pi-range-tab ${chartRange === r ? 'active' : ''}`} onClick={() => setChartRange(r)}>{r.toUpperCase()}</button>
                ))}
              </div>
            </div>
            {renderBarChart(chartData.labels, chartData.values)}
          </div>
        )}

        {/* ═══ 5 & 6. PREDICTIONS + HABIT IMPACT (2-col) ═══ */}
        <div className="pi-two-col">
          {/* 5. PREDICTIVE ANALYTICS */}
          <div>
            <div className="pi-section-header" onClick={() => toggleSection('pred')}>
              <span>◈ PREDICTIVE ANALYTICS</span>
              <span className="pi-collapse-icon">{collapsedSections.has('pred') ? '▸' : '▾'}</span>
            </div>
            {!collapsedSections.has('pred') && (
              <div className="pi-pred-stack" data-reveal="fadeUp">
                {predictions.map(pred => (
                  <div key={pred.id} className="pi-pred-card" onClick={() => { setSelectedPrediction(pred); setActiveModal('prediction'); }}>
                    <div className="pi-pred-top">
                      <span className="pi-pred-icon">{pred.icon}</span>
                      <div className="pi-pred-info">
                        <span className="pi-pred-title">{pred.title}</span>
                        <span className="pi-pred-timeframe">{pred.timeframe}</span>
                      </div>
                      <span className="pi-pred-value">{pred.value}</span>
                    </div>
                    <div className="pi-pred-conf-row">
                      <div className="pi-pred-conf-track"><div className="pi-pred-conf-fill" style={{ width: `${pred.confidence}%` }} /></div>
                      <span className="pi-pred-conf-pct">{pred.confidence}%</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 6. HABIT IMPACT ANALYSIS */}
          <div>
            <div className="pi-section-header" onClick={() => toggleSection('habits')}>
              <span>◈ HABIT IMPACT ANALYSIS</span>
              <span className="pi-collapse-icon">{collapsedSections.has('habits') ? '▸' : '▾'}</span>
            </div>
            {!collapsedSections.has('habits') && (
              <div className="pi-habits-stack" data-reveal="fadeUp">
                {habitImpacts.map(h => (
                  <div key={h.id} className="pi-habit-card">
                    <div className="pi-habit-top">
                      <span className="pi-habit-icon">{h.icon}</span>
                      <span className="pi-habit-name">{h.habit}</span>
                      <span className="pi-habit-impact" style={{ color: h.color }}>+{h.impact}%</span>
                    </div>
                    <div className="pi-habit-bar-track">
                      <div className="pi-habit-bar-fill" style={{ width: `${h.impact * 8}%`, background: h.color }} />
                    </div>
                    <div className="pi-habit-gain">{h.expectedGain}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ═══ 7. AI ROOT CAUSE ANALYSIS ═══ */}
        <div className="pi-section-header" onClick={() => toggleSection('root')}>
          <span>◈ AI ROOT CAUSE ANALYSIS</span>
          <span className="pi-collapse-icon">{collapsedSections.has('root') ? '▸' : '▾'}</span>
        </div>
        {!collapsedSections.has('root') && (
          <div className="pi-rootcause-card" data-reveal="fadeUp">
            <div className="pi-rc-header">
              <div>
                <span className="pi-rc-tag">⚠️ PERFORMANCE ANOMALY DETECTED</span>
                <h3 className="pi-rc-title">{rootCauseTitle}</h3>
              </div>
              <span className="pi-rc-conf">AI Confidence: {rootCauseConfidence}%</span>
            </div>
            <div className="pi-rc-causes">
              {rootCauses.map((rc, i) => (
                <div key={i} className="pi-rc-cause-row">
                  <span className="pi-rc-cause-icon">{rc.icon}</span>
                  <div className="pi-rc-cause-info">
                    <span className="pi-rc-cause-text">{rc.cause}</span>
                    <div className="pi-rc-cause-bar"><div className="pi-rc-cause-fill" style={{ width: `${rc.probability}%` }} /></div>
                  </div>
                  <span className="pi-rc-cause-pct">{rc.probability}%</span>
                </div>
              ))}
            </div>
            <div className="pi-rc-actions-header">⚡ RECOMMENDED CORRECTIVE ACTIONS</div>
            <div className="pi-rc-actions">
              {rootCauseActions.map((a, i) => (
                <div key={i} className="pi-rc-action-row">
                  <span className="pi-rc-action-num">{i + 1}</span>
                  <span className="pi-rc-action-text">{a}</span>
                  <button className="pi-rc-apply-btn" onClick={() => showToast(`✅ Applied: ${a}`)}>APPLY</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ═══ 8. PERSONAL RECORDS INTELLIGENCE ═══ */}
        <div className="pi-section-header" onClick={() => toggleSection('prs')}>
          <span>◈ PERSONAL RECORDS INTELLIGENCE</span>
          <span className="pi-collapse-icon">{collapsedSections.has('prs') ? '▸' : '▾'}</span>
        </div>
        {!collapsedSections.has('prs') && (
          <div className="pi-pr-grid" data-reveal="fadeUp">
            {prIntel.map(pr => (
              <div key={pr.exercise} className="pi-pr-card">
                <div className="pi-pr-top">
                  <div>
                    <span className="pi-pr-name">{pr.exercise}</span>
                    <span className={`pi-pr-trend ${pr.trend}`}>{pr.trend === 'improving' ? '↗ IMPROVING' : pr.trend === 'plateaued' ? '→ PLATEAUED' : '● CONSISTENT'}</span>
                  </div>
                  <span className="pi-pr-weight">{pr.pr}</span>
                </div>
                <div className="pi-pr-meta">
                  <span>Last PR: {pr.date}</span>
                  <span>Change: <span style={{ color: 'var(--neon)' }}>{pr.change}</span></span>
                  <span>{pr.category}</span>
                </div>
                <div className="pi-pr-projections">
                  <div className="pi-pr-proj-item">
                    <span className="pi-pr-proj-lbl">Projected PR</span>
                    <span className="pi-pr-proj-val">{pr.projectedPR}</span>
                  </div>
                  <div className="pi-pr-proj-item">
                    <span className="pi-pr-proj-lbl">ETA</span>
                    <span className="pi-pr-proj-val">{pr.projectedDate}</span>
                  </div>
                  <div className="pi-pr-proj-item">
                    <span className="pi-pr-proj-lbl">Fatigue</span>
                    <span className="pi-pr-proj-val">{pr.fatigue}%</span>
                  </div>
                </div>
                <div className="pi-pr-ai-tip">🤖 {pr.aiTip}</div>
              </div>
            ))}
          </div>
        )}

        {/* ═══ 9. OPTIMIZATION SIMULATOR ═══ */}
        <div className="pi-section-header" onClick={() => toggleSection('sim')}>
          <span>◈ OPTIMIZATION SIMULATOR — &quot;What Happens If...&quot;</span>
          <span className="pi-collapse-icon">{collapsedSections.has('sim') ? '▸' : '▾'}</span>
        </div>
        {!collapsedSections.has('sim') && (
          <div className="pi-sim-card" data-reveal="fadeUp">
            <div className="pi-sim-grid">
              {simScenarios.map(sc => (
                <div key={sc.id} className="pi-sim-item">
                  <div className="pi-sim-top">
                    <span className="pi-sim-icon">{sc.icon}</span>
                    <span className="pi-sim-label">{sc.label}</span>
                  </div>
                  <input type="range" min={sc.min} max={sc.max} step={sc.step} value={sc.slider}
                    className="pi-sim-slider"
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setSimScenarios(prev => prev.map(s => {
                        if (s.id !== sc.id) return s;
                        const diff = val - s.defaultVal;
                        let outcome = s.predictedOutcome;
                        let delta = s.predictedDelta;
                        if (sc.id === 's1') { outcome = `${val}h Sleep`; delta = diff > 0 ? `+${(diff * 6).toFixed(0)}% Recovery` : `${(diff * 6).toFixed(0)}% Recovery`; }
                        if (sc.id === 's2') { outcome = `${val} kcal/day`; delta = val > s.defaultVal ? `+${((val - s.defaultVal) / 500 * 0.3).toFixed(1)}kg/wk gain` : `${((val - s.defaultVal) / 500 * 0.3).toFixed(1)}kg/wk`; }
                        if (sc.id === 's3') { outcome = `${val}g Protein`; delta = val >= 200 ? `+${((val - 150) / 50 * 8).toFixed(0)}% MPS` : `${((val - 200) / 50 * 8).toFixed(0)}% MPS`; }
                        if (sc.id === 's4') { outcome = `+${val} sessions/wk`; delta = val > 0 ? `+${(val * 4).toFixed(0)}% Volume` : 'Baseline'; }
                        if (sc.id === 's5') { outcome = val > 0 ? `${val}-Week Deload` : 'No Deload'; delta = val > 0 ? '+7% Rebound' : 'Current Trajectory'; }
                        return { ...s, slider: val, predictedOutcome: outcome, predictedDelta: delta };
                      }));
                    }}
                  />
                  <div className="pi-sim-vals">
                    <span>{sc.slider} {sc.unit}</span>
                    <span className="pi-sim-outcome">{sc.predictedOutcome}</span>
                  </div>
                  <div className="pi-sim-delta">{sc.predictedDelta}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ═══ 10. PERFORMANCE TIMELINE ═══ */}
        <div className="pi-section-header" onClick={() => toggleSection('timeline')}>
          <span>◈ PERFORMANCE TIMELINE</span>
          <span className="pi-collapse-icon">{collapsedSections.has('timeline') ? '▸' : '▾'}</span>
        </div>
        {!collapsedSections.has('timeline') && (
          <div className="pi-timeline" data-reveal="fadeUp">
            {timeline.map((evt, i) => (
              <div key={evt.id} className={`pi-tl-item pi-tl-${evt.type}`}>
                <div className="pi-tl-line">
                  <div className="pi-tl-dot" />
                  {i < timeline.length - 1 && <div className="pi-tl-connector" />}
                </div>
                <div className="pi-tl-content">
                  <div className="pi-tl-date">{evt.date}</div>
                  <div className="pi-tl-title">{evt.icon} {evt.title}</div>
                  <div className="pi-tl-desc">{evt.desc}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ═══ 11. OPTIMIZATION RECOMMENDATIONS ═══ */}
        <div className="pi-section-header" onClick={() => toggleSection('recs')}>
          <span>◈ OPTIMIZATION RECOMMENDATIONS — Ranked by ROI</span>
          <span className="pi-collapse-icon">{collapsedSections.has('recs') ? '▸' : '▾'}</span>
        </div>
        {!collapsedSections.has('recs') && (
          <div className="pi-recs-stack" data-reveal="fadeUp">
            {recommendations.map((rec, i) => (
              <div key={rec.id} className={`pi-rec-card ${i === 0 ? 'top' : ''}`}>
                <div className="pi-rec-top">
                  <div className="pi-rec-rank">{i === 0 ? '👑' : `#${i + 1}`}</div>
                  <div className="pi-rec-info">
                    <span className="pi-rec-title">{rec.icon} {rec.title}</span>
                    <span className="pi-rec-why">{rec.why}</span>
                  </div>
                  <div className="pi-rec-metrics">
                    <span className="pi-rec-impact">+{rec.impact}% Impact</span>
                    <span className="pi-rec-conf">{rec.confidence}% Confidence</span>
                  </div>
                </div>
                <div className="pi-rec-details">
                  <div className="pi-rec-detail-item"><strong>Evidence:</strong> {rec.evidence}</div>
                  <div className="pi-rec-detail-item"><strong>Benefit:</strong> {rec.benefit}</div>
                  <div className="pi-rec-detail-item"><strong>Time to Results:</strong> {rec.timeToResults}</div>
                </div>
                <button className="pi-rec-apply" onClick={() => showToast(`✅ Applied Recommendation: ${rec.title}`)}>⚡ APPLY RECOMMENDATION</button>
              </div>
            ))}
          </div>
        )}

        {/* ═══ 12. EXECUTIVE WEEKLY REPORT ═══ */}
        <div className="pi-section-header" onClick={() => toggleSection('weekly')}>
          <span>◈ EXECUTIVE WEEKLY REPORT</span>
          <span className="pi-collapse-icon">{collapsedSections.has('weekly') ? '▸' : '▾'}</span>
        </div>
        {!collapsedSections.has('weekly') && (
          <div className="pi-weekly-card" data-reveal="fadeUp">
            <div className="pi-weekly-grid">
              {[
                { l: 'Biggest Improvement', v: weeklyReport.biggestImprovement, icon: '🏆' },
                { l: 'Largest Regression', v: weeklyReport.largestRegression, icon: '⚠️' },
                { l: 'Most Efficient Workout', v: weeklyReport.mostEfficientWorkout, icon: '⚡' },
                { l: 'Best Recovery Day', v: weeklyReport.bestRecoveryDay, icon: '💚' },
                { l: 'Worst Nutrition Day', v: weeklyReport.worstNutritionDay, icon: '🍽️' },
                { l: 'Most Important Habit', v: weeklyReport.mostImportantHabit, icon: '😴' },
                { l: 'Highest ROI Action', v: weeklyReport.highestROI, icon: '🥩' },
              ].map(item => (
                <div key={item.l} className="pi-weekly-item">
                  <span className="pi-weekly-icon">{item.icon}</span>
                  <div>
                    <span className="pi-weekly-label">{item.l}</span>
                    <span className="pi-weekly-value">{item.v}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="pi-weekly-prediction">
              <span className="pi-es-tag">🔮 NEXT WEEK PREDICTION</span>
              <p className="pi-es-text">&quot;{weeklyReport.predictedNextWeek}&quot;</p>
            </div>
            <button className="pi-action-btn primary" style={{ width: '100%', marginTop: '16px' }} onClick={() => showToast('📄 Weekly Report exported as PDF!')}>
              📄 EXPORT WEEKLY REPORT AS PDF
            </button>
          </div>
        )}
      </div>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* MODALS */}
      {/* ═══════════════════════════════════════════════════════ */}

      {/* Full Report Modal */}
      {activeModal === 'report' && (
        <div className="pi-modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="pi-modal-box" onClick={e => e.stopPropagation()}>
            <div className="pi-modal-header">
              <div>
                <span className="pi-modal-tag">COMPREHENSIVE PERFORMANCE REPORT</span>
                <h2 className="pi-modal-title">Full Analytics Report — {profile.username.toUpperCase()}</h2>
              </div>
              <button className="pi-modal-close" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <div className="pi-modal-body">
              <div className="pi-exec-summary" style={{ margin: '16px 0' }}>
                <span className="pi-es-tag">⚡ EXECUTIVE SUMMARY</span>
                <p className="pi-es-text">&quot;{executiveSummary}&quot;</p>
              </div>
              <div className="pi-weekly-grid" style={{ marginTop: '16px' }}>
                {[
                  { l: 'Performance Index', v: `${perfIndex}/100` },
                  { l: 'Training Efficiency', v: '92%' },
                  { l: 'Recovery Efficiency', v: '87%' },
                  { l: 'Nutrition Efficiency', v: `${nutritionEfficiency}%` },
                  { l: 'Plateau Risk', v: '24%' },
                  { l: 'Goal Probability', v: `${Math.min(perfIndex + 5, 96)}%` },
                ].map(k => (
                  <div key={k.l} className="pi-weekly-item">
                    <div>
                      <span className="pi-weekly-label">{k.l}</span>
                      <span className="pi-weekly-value">{k.v}</span>
                    </div>
                  </div>
                ))}
              </div>
              <button className="pi-action-btn primary" style={{ width: '100%', marginTop: '20px' }} onClick={() => { showToast('📄 Full Report exported!'); setActiveModal(null); }}>
                📤 EXPORT FULL REPORT
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Correlation Detail Modal */}
      {activeModal === 'correlation' && selectedCorrelation && (
        <div className="pi-modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="pi-modal-box" onClick={e => e.stopPropagation()}>
            <div className="pi-modal-header">
              <div>
                <span className="pi-modal-tag">CORRELATION ANALYSIS</span>
                <h2 className="pi-modal-title">{selectedCorrelation.factorA} ↔ {selectedCorrelation.factorB}</h2>
              </div>
              <button className="pi-modal-close" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <div className="pi-modal-body">
              <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                <div className="pi-modal-stat"><span className="pi-modal-stat-lbl">COEFFICIENT</span><span className="pi-modal-stat-val" style={{ color: selectedCorrelation.direction === 'positive' ? 'var(--neon)' : '#ff5540' }}>{selectedCorrelation.coefficient.toFixed(2)}</span></div>
                <div className="pi-modal-stat"><span className="pi-modal-stat-lbl">CONFIDENCE</span><span className="pi-modal-stat-val">{selectedCorrelation.confidence}%</span></div>
                <div className="pi-modal-stat"><span className="pi-modal-stat-lbl">DIRECTION</span><span className="pi-modal-stat-val">{selectedCorrelation.direction.toUpperCase()}</span></div>
              </div>
              <div className="pi-exec-summary">
                <span className="pi-es-tag">⚡ AI ANALYSIS</span>
                <p className="pi-es-text">{selectedCorrelation.explanation}</p>
              </div>
              <div className="pi-exec-summary" style={{ marginTop: '12px' }}>
                <span className="pi-es-tag">🎯 RECOMMENDED ACTION</span>
                <p className="pi-es-text">{selectedCorrelation.action}</p>
              </div>
              <button className="pi-action-btn primary" style={{ width: '100%', marginTop: '16px' }} onClick={() => { showToast(`✅ Applied: ${selectedCorrelation.action}`); setActiveModal(null); }}>
                ⚡ APPLY RECOMMENDATION
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Prediction Detail Modal */}
      {activeModal === 'prediction' && selectedPrediction && (
        <div className="pi-modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="pi-modal-box" onClick={e => e.stopPropagation()}>
            <div className="pi-modal-header">
              <div>
                <span className="pi-modal-tag">PREDICTIVE ANALYSIS</span>
                <h2 className="pi-modal-title">{selectedPrediction.icon} {selectedPrediction.title}</h2>
              </div>
              <button className="pi-modal-close" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <div className="pi-modal-body">
              <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                <div className="pi-modal-stat"><span className="pi-modal-stat-lbl">PREDICTED VALUE</span><span className="pi-modal-stat-val" style={{ color: 'var(--neon)' }}>{selectedPrediction.value}</span></div>
                <div className="pi-modal-stat"><span className="pi-modal-stat-lbl">CONFIDENCE</span><span className="pi-modal-stat-val">{selectedPrediction.confidence}%</span></div>
                <div className="pi-modal-stat"><span className="pi-modal-stat-lbl">TIMEFRAME</span><span className="pi-modal-stat-val">{selectedPrediction.timeframe}</span></div>
              </div>
              <div className="pi-exec-summary">
                <span className="pi-es-tag">📊 EXPLANATION</span>
                <p className="pi-es-text">{selectedPrediction.explanation}</p>
              </div>
              <div style={{ marginTop: '16px' }}>
                <div className="pi-es-tag" style={{ marginBottom: '8px' }}>📋 ASSUMPTIONS</div>
                {selectedPrediction.assumptions.map((a, i) => (
                  <div key={i} style={{ fontSize: '0.72rem', color: 'var(--on-surface-variant)', padding: '4px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>• {a}</div>
                ))}
              </div>
              <div style={{ marginTop: '16px' }}>
                <div className="pi-es-tag" style={{ marginBottom: '8px' }}>⚡ POSSIBLE INTERVENTIONS</div>
                {selectedPrediction.interventions.map((a, i) => (
                  <div key={i} className="pi-rc-action-row">
                    <span className="pi-rc-action-num">{i + 1}</span>
                    <span className="pi-rc-action-text">{a}</span>
                    <button className="pi-rc-apply-btn" onClick={() => showToast(`✅ Applied: ${a}`)}>APPLY</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Export Modal */}
      {activeModal === 'export' && (
        <div className="pi-modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="pi-modal-box" onClick={e => e.stopPropagation()}>
            <div className="pi-modal-header">
              <div>
                <span className="pi-modal-tag">EXPORT ANALYTICS</span>
                <h2 className="pi-modal-title">Download Your Data</h2>
              </div>
              <button className="pi-modal-close" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <div className="pi-modal-body">
              {['📄 Full Performance Report (PDF)', '📊 Raw Data Export (CSV)', '📈 Chart Images (PNG)', '🤖 AI Insights Summary (PDF)'].map(opt => (
                <button key={opt} className="pi-action-btn secondary" style={{ width: '100%', marginBottom: '8px' }}
                  onClick={() => { showToast(`📤 ${opt} exported successfully!`); setActiveModal(null); }}>
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Compare Modal */}
      {activeModal === 'compare' && (
        <div className="pi-modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="pi-modal-box" onClick={e => e.stopPropagation()}>
            <div className="pi-modal-header">
              <div>
                <span className="pi-modal-tag">TIME PERIOD COMPARISON</span>
                <h2 className="pi-modal-title">Compare Your Performance</h2>
              </div>
              <button className="pi-modal-close" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <div className="pi-modal-body">
              <div className="pi-weekly-grid">
                {[
                  { l: 'This Week vs Last Week', v: '+8.4% Performance Index' },
                  { l: 'This Month vs Last Month', v: '+12.1% Training Efficiency' },
                  { l: 'Weight Change (30 Days)', v: '+0.9 kg Lean Mass' },
                  { l: 'Strength Change (30 Days)', v: '+7.5% Estimated 1RM Average' },
                ].map(c => (
                  <div key={c.l} className="pi-weekly-item">
                    <div>
                      <span className="pi-weekly-label">{c.l}</span>
                      <span className="pi-weekly-value" style={{ color: 'var(--neon)' }}>{c.v}</span>
                    </div>
                  </div>
                ))}
              </div>
              <button className="pi-action-btn primary" style={{ width: '100%', marginTop: '16px' }} onClick={() => { showToast('📊 Detailed comparison report generated!'); setActiveModal(null); }}>
                📊 GENERATE DETAILED COMPARISON
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ STYLES ═══ */}
      <style jsx>{`
        .pi-root { min-height: 100vh; background: #06060a; color: #ffffff; padding-bottom: 80px; }

        /* Toast */
        .pi-toast { background: rgba(223,255,0,0.12); border: 1px solid var(--neon); color: #fff; font-family: var(--font-headline); font-weight: 800; font-size: 0.75rem; letter-spacing: 0.12em; padding: 12px 24px; text-align: center; margin-bottom: 16px; animation: piToastIn 0.3s ease; }
        @keyframes piToastIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: none; } }

        /* Section Headers */
        .pi-section-header { display: flex; justify-content: space-between; align-items: center; font-family: var(--font-headline); font-weight: 900; font-size: 0.72rem; letter-spacing: 0.15em; color: var(--on-surface-variant); padding: 16px 0 8px; border-bottom: 1px solid rgba(223,255,0,0.1); margin-top: 24px; cursor: pointer; user-select: none; transition: color 0.2s; }
        .pi-section-header:hover { color: var(--neon); }
        .pi-collapse-icon { font-size: 1rem; color: var(--neon); }

        /* ═══ 1. HERO ═══ */
        .pi-hero { position: relative; background: #09090d; border: 1px solid rgba(223,255,0,0.2); padding: 32px; overflow: hidden; }
        .pi-hero-glow { position: absolute; top: -120px; right: -120px; width: 500px; height: 500px; background: radial-gradient(circle, rgba(223,255,0,0.08) 0%, transparent 70%); pointer-events: none; }
        .pi-hero-grid { position: relative; z-index: 1; }
        .pi-hero-eyebrow { font-family: var(--font-headline); font-size: 0.58rem; letter-spacing: 0.2em; color: var(--on-surface-variant); margin-bottom: 4px; }
        .pi-hero-title { font-family: var(--font-headline); font-weight: 900; font-size: clamp(1.5rem, 3vw, 2.2rem); color: #ffffff; margin: 0 0 16px; letter-spacing: 0.05em; }
        .pi-hero-index-row { display: flex; gap: 32px; align-items: flex-start; margin-bottom: 20px; }
        .pi-index-circle { flex-shrink: 0; }
        .pi-hero-kpis-mini { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; flex: 1; }
        .pi-mini-kpi { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); padding: 8px 12px; display: flex; flex-direction: column; }
        .pi-mk-label { font-family: var(--font-headline); font-size: 0.5rem; color: var(--on-surface-variant); letter-spacing: 0.12em; }
        .pi-mk-value { font-family: var(--font-headline); font-weight: 800; font-size: 0.82rem; color: var(--neon); margin-top: 2px; }
        .pi-exec-summary { background: #0e0e14; border-left: 3px solid var(--neon); padding: 12px 16px; margin-bottom: 16px; }
        .pi-es-tag { font-family: var(--font-headline); font-size: 0.56rem; color: var(--neon); font-weight: 800; letter-spacing: 0.12em; display: block; margin-bottom: 4px; }
        .pi-es-text { font-size: 0.76rem; color: var(--on-surface); line-height: 1.6; font-style: italic; margin: 0; }
        .pi-hero-actions { display: flex; gap: 8px; flex-wrap: wrap; }
        .pi-action-btn { font-family: var(--font-headline); font-weight: 800; font-size: 0.62rem; letter-spacing: 0.1em; padding: 10px 18px; cursor: pointer; border: none; transition: all 0.2s ease; min-height: 40px; }
        .pi-action-btn.primary { background: var(--neon); color: #06060a; }
        .pi-action-btn.primary:hover { background: #e8ff47; box-shadow: 0 0 20px rgba(223,255,0,0.4); }
        .pi-action-btn.secondary { background: #0e0e14; border: 1px solid rgba(240,240,240,0.15); color: #ffffff; }
        .pi-action-btn.secondary:hover { border-color: var(--neon); color: var(--neon); }

        /* ═══ 2. KPIs ═══ */
        .pi-kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-top: 12px; }
        .pi-kpi-card { background: #09090d; border: 1px solid rgba(255,255,255,0.06); padding: 14px; transition: all 0.2s ease; }
        .pi-kpi-card:hover { border-color: rgba(223,255,0,0.3); transform: translateY(-2px); }
        .pi-kpi-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
        .pi-kpi-label { font-family: var(--font-headline); font-size: 0.56rem; color: var(--on-surface-variant); letter-spacing: 0.1em; font-weight: 700; }
        .pi-kpi-value { font-family: var(--font-headline); font-weight: 900; font-size: 1.6rem; line-height: 1; }
        .pi-kpi-unit { font-size: 0.7rem; font-weight: 700; margin-left: 2px; opacity: 0.6; }
        .pi-kpi-deltas { display: flex; gap: 8px; margin: 6px 0 4px; }
        .pi-kpi-delta { font-family: var(--font-headline); font-size: 0.52rem; color: var(--neon); font-weight: 700; background: rgba(223,255,0,0.06); padding: 2px 6px; }
        .pi-kpi-range { font-size: 0.5rem; color: var(--on-surface-variant); margin-bottom: 6px; font-family: var(--font-headline); letter-spacing: 0.08em; }
        .pi-kpi-ai { font-size: 0.62rem; color: var(--on-surface-variant); line-height: 1.4; border-top: 1px solid rgba(255,255,255,0.04); padding-top: 6px; }

        /* ═══ 3. CORRELATIONS ═══ */
        .pi-corr-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; margin-top: 12px; }
        .pi-corr-card { background: #09090d; border: 1px solid rgba(255,255,255,0.06); padding: 16px; cursor: pointer; transition: all 0.2s ease; }
        .pi-corr-card:hover { border-color: rgba(223,255,0,0.3); transform: translateY(-2px); }
        .pi-corr-header { margin-bottom: 8px; }
        .pi-corr-factors { font-family: var(--font-headline); font-weight: 800; font-size: 0.72rem; color: #ffffff; }
        .pi-corr-coeff-row { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 6px; }
        .pi-corr-coeff { font-family: var(--font-headline); font-weight: 900; font-size: 1.4rem; }
        .pi-corr-conf { font-family: var(--font-headline); font-size: 0.52rem; color: var(--on-surface-variant); font-weight: 700; }
        .pi-corr-bar-track { height: 3px; background: rgba(255,255,255,0.06); margin-bottom: 8px; }
        .pi-corr-bar-fill { height: 100%; transition: width 0.5s ease; }
        .pi-corr-explain { font-size: 0.65rem; color: var(--on-surface-variant); line-height: 1.4; margin: 0 0 6px; }
        .pi-corr-action { font-family: var(--font-headline); font-size: 0.52rem; color: var(--neon); font-weight: 700; letter-spacing: 0.08em; }

        /* ═══ 4. CHARTS ═══ */
        .pi-charts-card { background: #09090d; border: 1px solid rgba(255,255,255,0.06); padding: 20px; margin-top: 12px; }
        .pi-charts-controls { display: flex; justify-content: space-between; margin-bottom: 16px; flex-wrap: wrap; gap: 8px; }
        .pi-chart-tabs, .pi-range-tabs { display: flex; gap: 4px; }
        .pi-chart-tab, .pi-range-tab { background: #06060a; border: 1px solid rgba(255,255,255,0.08); color: var(--on-surface-variant); font-family: var(--font-headline); font-weight: 700; font-size: 0.55rem; padding: 6px 12px; cursor: pointer; transition: all 0.15s; letter-spacing: 0.06em; }
        .pi-chart-tab.active, .pi-range-tab.active { background: var(--neon); color: #06060a; border-color: var(--neon); }
        .pi-chart-tab:hover, .pi-range-tab:hover { border-color: var(--neon); }
        .pi-bar-chart { display: flex; align-items: flex-end; gap: 8px; height: 200px; padding: 0 8px; }
        .pi-bar-col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; height: 100%; }
        .pi-bar-value { font-family: var(--font-headline); font-size: 0.55rem; font-weight: 800; color: var(--on-surface-variant); }
        .pi-bar-track { flex: 1; width: 100%; display: flex; align-items: flex-end; }
        .pi-bar-fill { width: 100%; transition: height 0.5s ease; min-height: 2px; }
        .pi-bar-label { font-family: var(--font-headline); font-size: 0.52rem; color: var(--on-surface-variant); font-weight: 700; }

        /* ═══ 5. PREDICTIONS ═══ */
        .pi-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 2px; }
        .pi-pred-stack { display: flex; flex-direction: column; gap: 4px; margin-top: 12px; }
        .pi-pred-card { background: #09090d; border: 1px solid rgba(255,255,255,0.06); padding: 14px; cursor: pointer; transition: all 0.2s ease; }
        .pi-pred-card:hover { border-color: rgba(223,255,0,0.3); }
        .pi-pred-top { display: flex; align-items: center; gap: 10px; }
        .pi-pred-icon { font-size: 1.3rem; }
        .pi-pred-info { flex: 1; display: flex; flex-direction: column; }
        .pi-pred-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.72rem; color: #fff; }
        .pi-pred-timeframe { font-size: 0.55rem; color: var(--on-surface-variant); font-family: var(--font-headline); }
        .pi-pred-value { font-family: var(--font-headline); font-weight: 900; font-size: 1rem; color: var(--neon); }
        .pi-pred-conf-row { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
        .pi-pred-conf-track { flex: 1; height: 3px; background: rgba(255,255,255,0.06); }
        .pi-pred-conf-fill { height: 100%; background: var(--neon); transition: width 0.5s ease; }
        .pi-pred-conf-pct { font-family: var(--font-headline); font-size: 0.55rem; color: var(--neon); font-weight: 800; min-width: 30px; }

        /* ═══ 6. HABITS ═══ */
        .pi-habits-stack { display: flex; flex-direction: column; gap: 4px; margin-top: 12px; }
        .pi-habit-card { background: #09090d; border: 1px solid rgba(255,255,255,0.06); padding: 12px; }
        .pi-habit-top { display: flex; align-items: center; gap: 8px; }
        .pi-habit-icon { font-size: 1.1rem; }
        .pi-habit-name { flex: 1; font-family: var(--font-headline); font-weight: 700; font-size: 0.68rem; color: #fff; }
        .pi-habit-impact { font-family: var(--font-headline); font-weight: 900; font-size: 1rem; }
        .pi-habit-bar-track { height: 3px; background: rgba(255,255,255,0.06); margin: 6px 0; }
        .pi-habit-bar-fill { height: 100%; transition: width 0.5s ease; }
        .pi-habit-gain { font-size: 0.58rem; color: var(--on-surface-variant); font-family: var(--font-headline); }

        /* ═══ 7. ROOT CAUSE ═══ */
        .pi-rootcause-card { background: #09090d; border: 1px solid rgba(255,160,0,0.25); padding: 24px; margin-top: 12px; }
        .pi-rc-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; }
        .pi-rc-tag { font-family: var(--font-headline); font-size: 0.56rem; color: #ff9f43; font-weight: 800; letter-spacing: 0.12em; display: block; margin-bottom: 4px; }
        .pi-rc-title { font-family: var(--font-headline); font-weight: 900; font-size: 1rem; color: #fff; margin: 0; }
        .pi-rc-conf { font-family: var(--font-headline); font-size: 0.6rem; color: var(--on-surface-variant); font-weight: 700; }
        .pi-rc-causes { display: flex; flex-direction: column; gap: 8px; margin-bottom: 20px; }
        .pi-rc-cause-row { display: flex; align-items: center; gap: 10px; }
        .pi-rc-cause-icon { font-size: 1.1rem; flex-shrink: 0; }
        .pi-rc-cause-info { flex: 1; }
        .pi-rc-cause-text { font-size: 0.68rem; color: var(--on-surface); display: block; margin-bottom: 3px; }
        .pi-rc-cause-bar { height: 3px; background: rgba(255,255,255,0.06); }
        .pi-rc-cause-fill { height: 100%; background: #ff9f43; }
        .pi-rc-cause-pct { font-family: var(--font-headline); font-size: 0.65rem; font-weight: 800; color: #ff9f43; min-width: 32px; text-align: right; }
        .pi-rc-actions-header { font-family: var(--font-headline); font-size: 0.56rem; color: var(--neon); font-weight: 800; letter-spacing: 0.12em; margin-bottom: 8px; }
        .pi-rc-actions { display: flex; flex-direction: column; gap: 6px; }
        .pi-rc-action-row { display: flex; align-items: center; gap: 10px; background: rgba(255,255,255,0.02); padding: 8px 12px; }
        .pi-rc-action-num { font-family: var(--font-headline); font-weight: 900; font-size: 0.7rem; color: var(--neon); min-width: 18px; }
        .pi-rc-action-text { flex: 1; font-size: 0.68rem; color: var(--on-surface); }
        .pi-rc-apply-btn { background: transparent; border: 1px solid rgba(223,255,0,0.3); color: var(--neon); font-family: var(--font-headline); font-weight: 800; font-size: 0.5rem; padding: 4px 10px; cursor: pointer; letter-spacing: 0.1em; transition: all 0.15s; }
        .pi-rc-apply-btn:hover { background: var(--neon); color: #06060a; }

        /* ═══ 8. PR INTELLIGENCE ═══ */
        .pi-pr-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; margin-top: 12px; }
        .pi-pr-card { background: #09090d; border: 1px solid rgba(255,255,255,0.06); padding: 16px; transition: all 0.2s ease; }
        .pi-pr-card:hover { border-color: rgba(223,255,0,0.3); }
        .pi-pr-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; }
        .pi-pr-name { font-family: var(--font-headline); font-weight: 900; font-size: 0.85rem; color: #fff; display: block; }
        .pi-pr-trend { font-family: var(--font-headline); font-size: 0.48rem; font-weight: 800; letter-spacing: 0.1em; padding: 2px 6px; display: inline-block; margin-top: 3px; }
        .pi-pr-trend.improving { background: rgba(223,255,0,0.1); color: var(--neon); }
        .pi-pr-trend.plateaued { background: rgba(255,160,0,0.1); color: #ff9f43; }
        .pi-pr-trend.consistent { background: rgba(200,232,241,0.1); color: #c8e8f1; }
        .pi-pr-weight { font-family: var(--font-headline); font-weight: 900; font-size: 1.4rem; color: var(--neon); }
        .pi-pr-meta { display: flex; gap: 12px; font-size: 0.58rem; color: var(--on-surface-variant); font-family: var(--font-headline); margin-bottom: 10px; }
        .pi-pr-projections { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-bottom: 10px; }
        .pi-pr-proj-item { background: rgba(255,255,255,0.02); padding: 6px 8px; display: flex; flex-direction: column; }
        .pi-pr-proj-lbl { font-family: var(--font-headline); font-size: 0.45rem; color: var(--on-surface-variant); letter-spacing: 0.1em; }
        .pi-pr-proj-val { font-family: var(--font-headline); font-weight: 800; font-size: 0.75rem; color: #fff; }
        .pi-pr-ai-tip { font-size: 0.62rem; color: var(--on-surface-variant); line-height: 1.4; border-top: 1px solid rgba(255,255,255,0.04); padding-top: 8px; }

        /* ═══ 9. SIMULATOR ═══ */
        .pi-sim-card { background: #09090d; border: 1px solid rgba(223,255,0,0.15); padding: 20px; margin-top: 12px; }
        .pi-sim-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; }
        .pi-sim-item { background: rgba(255,255,255,0.02); padding: 14px; }
        .pi-sim-top { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
        .pi-sim-icon { font-size: 1.2rem; }
        .pi-sim-label { font-family: var(--font-headline); font-weight: 800; font-size: 0.72rem; color: #fff; }
        .pi-sim-slider { width: 100%; height: 4px; appearance: none; background: rgba(255,255,255,0.08); outline: none; cursor: pointer; margin: 4px 0; }
        .pi-sim-slider::-webkit-slider-thumb { appearance: none; width: 14px; height: 14px; background: var(--neon); border-radius: 50%; cursor: pointer; }
        .pi-sim-slider::-moz-range-thumb { width: 14px; height: 14px; background: var(--neon); border-radius: 50%; cursor: pointer; border: none; }
        .pi-sim-vals { display: flex; justify-content: space-between; font-family: var(--font-headline); font-size: 0.58rem; color: var(--on-surface-variant); }
        .pi-sim-outcome { color: #c8e8f1; }
        .pi-sim-delta { font-family: var(--font-headline); font-size: 0.68rem; font-weight: 800; color: var(--neon); margin-top: 4px; text-align: center; }

        /* ═══ 10. TIMELINE ═══ */
        .pi-timeline { margin-top: 12px; padding-left: 20px; }
        .pi-tl-item { display: flex; gap: 16px; position: relative; }
        .pi-tl-line { display: flex; flex-direction: column; align-items: center; width: 16px; flex-shrink: 0; }
        .pi-tl-dot { width: 10px; height: 10px; border-radius: 50%; border: 2px solid var(--neon); background: #06060a; flex-shrink: 0; z-index: 1; }
        .pi-tl-connector { width: 2px; flex: 1; background: rgba(223,255,0,0.15); min-height: 20px; }
        .pi-tl-content { padding-bottom: 20px; flex: 1; }
        .pi-tl-date { font-family: var(--font-headline); font-size: 0.52rem; color: var(--on-surface-variant); letter-spacing: 0.12em; font-weight: 700; }
        .pi-tl-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.78rem; color: #fff; margin: 2px 0; }
        .pi-tl-desc { font-size: 0.65rem; color: var(--on-surface-variant); line-height: 1.4; }
        .pi-tl-pr .pi-tl-dot { border-color: var(--neon); }
        .pi-tl-plateau .pi-tl-dot { border-color: #ff9f43; }
        .pi-tl-ai .pi-tl-dot { border-color: #c8e8f1; }
        .pi-tl-body .pi-tl-dot { border-color: #ffffff; }

        /* ═══ 11. RECOMMENDATIONS ═══ */
        .pi-recs-stack { display: flex; flex-direction: column; gap: 6px; margin-top: 12px; }
        .pi-rec-card { background: #09090d; border: 1px solid rgba(255,255,255,0.06); padding: 16px; transition: all 0.2s ease; }
        .pi-rec-card.top { border-color: rgba(223,255,0,0.3); background: rgba(223,255,0,0.03); }
        .pi-rec-card:hover { border-color: rgba(223,255,0,0.3); }
        .pi-rec-top { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 10px; }
        .pi-rec-rank { font-family: var(--font-headline); font-weight: 900; font-size: 1.1rem; min-width: 30px; }
        .pi-rec-info { flex: 1; }
        .pi-rec-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.78rem; color: #fff; display: block; }
        .pi-rec-why { font-size: 0.62rem; color: var(--on-surface-variant); line-height: 1.4; margin-top: 4px; display: block; }
        .pi-rec-metrics { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; }
        .pi-rec-impact { font-family: var(--font-headline); font-weight: 900; font-size: 0.85rem; color: var(--neon); }
        .pi-rec-conf { font-family: var(--font-headline); font-size: 0.52rem; color: var(--on-surface-variant); font-weight: 700; }
        .pi-rec-details { display: flex; flex-direction: column; gap: 4px; margin-bottom: 10px; }
        .pi-rec-detail-item { font-size: 0.62rem; color: var(--on-surface-variant); line-height: 1.4; }
        .pi-rec-detail-item strong { color: var(--on-surface); }
        .pi-rec-apply { background: transparent; border: 1px solid rgba(223,255,0,0.3); color: var(--neon); font-family: var(--font-headline); font-weight: 800; font-size: 0.55rem; padding: 8px 16px; cursor: pointer; letter-spacing: 0.12em; width: 100%; transition: all 0.15s; }
        .pi-rec-apply:hover { background: var(--neon); color: #06060a; }

        /* ═══ 12. WEEKLY REPORT ═══ */
        .pi-weekly-card { background: #09090d; border: 1px solid rgba(255,255,255,0.06); padding: 20px; margin-top: 12px; }
        .pi-weekly-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 6px; }
        .pi-weekly-item { display: flex; align-items: center; gap: 10px; background: rgba(255,255,255,0.02); padding: 10px 12px; }
        .pi-weekly-icon { font-size: 1.2rem; flex-shrink: 0; }
        .pi-weekly-label { font-family: var(--font-headline); font-size: 0.48rem; color: var(--on-surface-variant); letter-spacing: 0.1em; display: block; }
        .pi-weekly-value { font-family: var(--font-headline); font-weight: 800; font-size: 0.72rem; color: #fff; display: block; margin-top: 2px; }
        .pi-weekly-prediction { margin-top: 16px; }

        /* ═══ MODALS ═══ */
        .pi-modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.88); backdrop-filter: blur(8px); z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .pi-modal-box { background: #09090d; border: 1px solid rgba(223,255,0,0.3); padding: 28px; width: 100%; max-width: 600px; max-height: 85vh; overflow-y: auto; box-shadow: 0 0 40px rgba(0,0,0,0.8); }
        .pi-modal-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; }
        .pi-modal-tag { font-family: var(--font-headline); font-size: 0.52rem; color: var(--neon); font-weight: 800; letter-spacing: 0.15em; display: block; margin-bottom: 4px; }
        .pi-modal-title { font-family: var(--font-headline); font-weight: 900; font-size: 1.1rem; color: #fff; margin: 0; }
        .pi-modal-close { background: none; border: none; color: var(--on-surface-variant); font-size: 1.2rem; cursor: pointer; padding: 4px; }
        .pi-modal-close:hover { color: #fff; }
        .pi-modal-body { /* container */ }
        .pi-modal-stat { background: rgba(255,255,255,0.03); padding: 10px 14px; flex: 1; display: flex; flex-direction: column; }
        .pi-modal-stat-lbl { font-family: var(--font-headline); font-size: 0.45rem; color: var(--on-surface-variant); letter-spacing: 0.12em; }
        .pi-modal-stat-val { font-family: var(--font-headline); font-weight: 900; font-size: 1.3rem; color: #fff; margin-top: 2px; }

        /* ═══ RESPONSIVE ═══ */
        @media (max-width: 1200px) {
          .pi-kpi-grid { grid-template-columns: repeat(3, 1fr); }
          .pi-pr-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 900px) {
          .pi-hero-kpis-mini { grid-template-columns: repeat(2, 1fr); }
          .pi-kpi-grid { grid-template-columns: repeat(2, 1fr); }
          .pi-corr-grid { grid-template-columns: 1fr; }
          .pi-two-col { grid-template-columns: 1fr; }
          .pi-hero-index-row { flex-direction: column; align-items: center; }
          .pi-charts-controls { flex-direction: column; }
        }
        @media (max-width: 640px) {
          .pi-hero { padding: 20px; }
          .pi-kpi-grid { grid-template-columns: 1fr; }
          .pi-hero-kpis-mini { grid-template-columns: 1fr 1fr; }
          .pi-hero-actions { flex-direction: column; }
          .pi-hero-actions .pi-action-btn { width: 100%; }
          .pi-sim-grid { grid-template-columns: 1fr; }
          .pi-weekly-grid { grid-template-columns: 1fr; }
          .pi-rec-top { flex-direction: column; }
          .pi-rec-metrics { flex-direction: row; align-items: center; }
        }
      `}</style>
    </div>
  );
}
