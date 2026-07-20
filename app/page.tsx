'use client';

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useUser } from './context/UserContext';
import { useAIInsights } from './hooks/useAIInsights';
import LoadingScreen from './components/LoadingScreen';

// ═════════════════════════════════════════════════════════════════════
// TYPES & MOCK TELEMETRY
// ═════════════════════════════════════════════════════════════════════
interface MissionTask {
  id: string;
  title: string;
  category: string;
  priority: 'P1 HIGH' | 'P2 MED' | 'P3 LOW';
  estTime: string;
  actionText: string;
  done: boolean;
  actionRoute?: string;
  actionType?: 'water' | 'weight' | 'meal' | 'workout' | 'route';
}

interface RecentActivity {
  id: string;
  icon: string;
  title: string;
  time: string;
  tag: string;
  desc: string;
}

export default function DashboardPage() {
  const { profile, statsHistory, foodEntries, addFoodEntry, logBodyStats, loading, openOnboarding } = useUser();
  const { insights } = useAIInsights();
  const [ready, setReady] = useState(false);

  // Quick Action Modal States
  const [activeModal, setActiveModal] = useState<'water' | 'weight' | 'meal' | null>(null);
  const [waterLogged, setWaterLogged] = useState(2250); // ml
  const [weightInput, setWeightInput] = useState('');
  const [mealInput, setMealInput] = useState({ name: '', cals: '', p: '', c: '', f: '' });
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  // ─── Dynamic Macro Goals from Profile ───
  const macroGoals = useMemo(() => ({
    cal: profile?.daily_calories || 2900,
    p: profile?.protein_target || 220,
    c: profile?.carbs_target || 320,
    f: profile?.fats_target || 75,
  }), [profile]);

  // ─── Live Food Data Computation ───
  const [todayStr, setTodayStr] = useState<string>('');
  
  useEffect(() => {
    setTodayStr(new Date().toISOString().split('T')[0]);
  }, []);

  const todayFood = useMemo(() => todayStr ? foodEntries.filter(e => e.log_date === todayStr) : [], [foodEntries, todayStr]);

  const liveCalories = useMemo(() => todayFood.reduce((s, e) => s + e.cals, 0), [todayFood]);
  const liveProtein = useMemo(() => todayFood.reduce((s, e) => s + e.protein, 0), [todayFood]);
  const liveCarbs = useMemo(() => todayFood.reduce((s, e) => s + e.carbs, 0), [todayFood]);
  const liveFats = useMemo(() => todayFood.reduce((s, e) => s + e.fats, 0), [todayFood]);

  const calRemaining = Math.max(0, macroGoals.cal - liveCalories);
  const proteinRemaining = Math.max(0, macroGoals.p - liveProtein);
  const calPct = Math.min(100, Math.round((liveCalories / macroGoals.cal) * 100));

  // ─── Mission Checklist State ───
  const [missions, setMissions] = useState<MissionTask[]>([
    { id: 't1', title: 'Morning Biometric Weight Check-in', category: 'BIOMETRICS', priority: 'P1 HIGH', estTime: '1 min', actionText: 'LOG WEIGHT', done: true, actionType: 'weight' },
    { id: 't2', title: 'Pull Day Hypertrophy Session', category: 'WORKOUT', priority: 'P1 HIGH', estTime: '55 mins', actionText: 'START WORKOUT', done: false, actionRoute: '/workouts' },
    { id: 't3', title: 'Hit Protein Target (220g)', category: 'NUTRITION', priority: 'P1 HIGH', estTime: 'All Day', actionText: 'LOG MEAL', done: false, actionType: 'meal' },
    { id: 't4', title: 'Hydration Protocol (3.5L Target)', category: 'HYDRATION', priority: 'P2 MED', estTime: 'All Day', actionText: '+500ml WATER', done: false, actionType: 'water' },
    { id: 't5', title: 'Post-Workout Mobility & Soft Tissue', category: 'RECOVERY', priority: 'P3 LOW', estTime: '15 mins', actionText: 'VIEW MOBILITY', done: false, actionRoute: '/workouts' },
    { id: 't6', title: 'Sleep Optimization Window (23:00)', category: 'RECOVERY', priority: 'P1 HIGH', estTime: '8 hrs', actionText: 'VIEW ADVICE', done: false, actionRoute: '/coach' },
  ]);

  const completedMissions = missions.filter(m => m.done).length;
  const overallMissionPct = Math.round((completedMissions / missions.length) * 100);

  const toggleMission = (id: string) => {
    setMissions(prev => prev.map(m => {
      if (m.id === id) {
        const nextState = !m.done;
        showToast(nextState ? `✓ Task Completed: ${m.title}` : `↩ Task Unchecked: ${m.title}`);
        return { ...m, done: nextState };
      }
      return m;
    }));
  };

  // Recent Activity Log State
  const [activityTimeline, setActivityTimeline] = useState<RecentActivity[]>([
    { id: 'a1', icon: '🥩', title: 'Protein Shake & Oats Logged', time: '08:30 AM', tag: 'NUTRITION', desc: '520 kcal · 48g Protein · 62g Carbs' },
    { id: 'a2', icon: '📏', title: 'Body Weight Recorded', time: '07:15 AM', tag: 'BIOMETRICS', desc: '78.5 kg logged (Trend: -0.2 kg vs last week)' },
    { id: 'a3', icon: '⚡', title: 'AI Recovery Readiness Calculated', time: '07:00 AM', tag: 'AI SYSTEM', desc: 'Readiness Index: 94/100 (Optimal CNS Status)' },
    { id: 'a4', icon: '🏆', title: '14-Day Streak Achievement', time: 'Yesterday', tag: 'ACHIEVEMENT', desc: 'Unlocked "Consistency Machine" Badge' },
  ]);

  // Greeting based on current hour
  const [timeGreeting, setTimeGreeting] = useState('Good Day');
  const [currentDateStr, setCurrentDateStr] = useState('');
  
  useEffect(() => {
    const currentHour = new Date().getHours();
    setTimeGreeting(currentHour < 12 ? 'Good Morning' : currentHour < 18 ? 'Good Afternoon' : 'Good Evening');
    setCurrentDateStr(new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }));
  }, []);

  // ─── Quick Handlers ───
  const handleAddWater = (amount: number) => {
    setWaterLogged(prev => prev + amount);
    showToast(`💧 Added +${amount}ml Hydration (${(waterLogged + amount) / 1000}L / 3.5L Target)`);
    setMissions(prev => prev.map(m => m.id === 't4' && waterLogged + amount >= 3500 ? { ...m, done: true } : m));
    setActiveModal(null);
  };

  const handleLogWeightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(weightInput);
    if (isNaN(val) || val <= 0) return;
    logBodyStats({
      log_date: todayStr,
      weight: val,
      fat_percentage: profile?.body_fat || 14.2,
    });
    setActivityTimeline(prev => [
      { id: Date.now().toString(), icon: '📏', title: `Weight Logged: ${val} kg`, time: 'Just Now', tag: 'BIOMETRICS', desc: 'Updated body composition telemetry' },
      ...prev,
    ]);
    setMissions(prev => prev.map(m => m.id === 't1' ? { ...m, done: true } : m));
    showToast(`📏 Recorded Weight: ${val} kg`);
    setWeightInput('');
    setActiveModal(null);
  };

  const handleLogMealSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealInput.name || !mealInput.cals) return;
    addFoodEntry({
      log_date: todayStr,
      meal_type: 'Snack / Fuel',
      food_name: mealInput.name,
      cals: parseInt(mealInput.cals) || 0,
      protein: parseInt(mealInput.p) || 0,
      carbs: parseInt(mealInput.c) || 0,
      fats: parseInt(mealInput.f) || 0,
    });
    setActivityTimeline(prev => [
      { id: Date.now().toString(), icon: '🍗', title: `Meal Logged: ${mealInput.name}`, time: 'Just now', tag: 'NUTRITION', desc: `${mealInput.cals} kcal · ${mealInput.p || 0}g Protein` },
      ...prev,
    ]);
    showToast(`🍽 Logged Food: ${mealInput.name} (${mealInput.cals} kcal)`);
    setMealInput({ name: '', cals: '', p: '', c: '', f: '' });
    setActiveModal(null);
  };

  // Loading Screen handling
  if (loading && !profile) {
    return <LoadingScreen onComplete={() => setReady(true)} />;
  }

  if (!ready && !profile) {
    return <LoadingScreen onComplete={() => setReady(true)} />;
  }

  if (!profile) return <div className="page-inner">NO OPERATOR PROFILE FOUND. LOGIN REQUIRED.</div>;

  return (
    <div className="command-center-root">
      {/* ── 1. TOP STATUS BAR ── */}
      <div className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span className="topbar-title">FitMind AI // Daily Command Center</span>
          <span className="topbar-date">● OPERATOR: {profile.username.toUpperCase()}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button onClick={openOnboarding} className="cmd-btn cmd-btn-secondary cmd-btn-xs">
            ⚙ CALIBRATE PROFILE
          </button>
          <span className="topbar-date">{currentDateStr} // {profile.current_phase?.split(':')[0]}</span>
        </div>
      </div>

      <div className="page-inner">
        {/* Toast Notification */}
        {toast && <div className="cmd-toast-banner">{toast}</div>}

        {/* ════════════════════════════════════════════════════════════
            1. HERO DAILY MISSION (MISSION CONTROL COMMAND CARD)
        ════════════════════════════════════════════════════════════ */}
        <div className="hero-cmd-card" data-reveal="glowPulse">
          <div className="cmd-scanline" />
          <div className="hero-cmd-header">
            <div>
              <div className="hch-sub">DAILY MISSION CONTROL // LEVEL 14 OPERATOR</div>
              <h1 className="hch-title">
                {timeGreeting}, <span className="neon">{profile.username}</span>
              </h1>
            </div>

            <div className="hero-badges-group">
              <div className="badge-chip neon-border">
                <span className="bc-lbl">READINESS SCORE</span>
                <span className="bc-val neon">94 / 100</span>
              </div>
              <div className="badge-chip">
                <span className="bc-lbl">RECOVERY STATUS</span>
                <span className="bc-val blue">OPTIMAL (8.2 hrs)</span>
              </div>
              <div className="badge-chip">
                <span className="bc-lbl">ESTIMATED GOAL ETA</span>
                <span className="bc-val">18 DAYS TO RECOMP</span>
              </div>
            </div>
          </div>

          {/* AI Mission Directive Summary */}
          <div className="hero-ai-summary-box">
            <div className="hais-top">
              <span className="hais-icon">⚡</span>
              <span className="hais-title">AI NEURAL DIRECTIVE FOR TODAY</span>
              <span className="hais-confidence">98% CONFIDENCE</span>
            </div>
            <p className="hais-text">
              {insights?.directive ||
                `Today is a high-readiness day. Complete your Pull workout (focusing on heavy Deadlifts & Barbell Rows), consume 220g of protein, and hit 3.5L hydration to maximize lean hypertrophy. Based on current trends, you are on schedule to reach your body recomposition target in approximately 18 days.`}
            </p>
          </div>

          {/* Primary Action Buttons Bar */}
          <div className="hero-action-bar">
            <Link href="/workouts" className="cmd-btn cmd-btn-primary">
              ▶ START TODAY&apos;S WORKOUT
            </Link>
            <button className="cmd-btn cmd-btn-secondary" onClick={() => setActiveModal('meal')}>
              🍽 LOG MEAL
            </button>
            <button className="cmd-btn cmd-btn-secondary" onClick={() => handleAddWater(500)}>
              💧 ADD WATER (+500ml)
            </button>
            <button className="cmd-btn cmd-btn-secondary" onClick={() => setActiveModal('weight')}>
              📏 LOG WEIGHT
            </button>
            <Link href="/coach" className="cmd-btn cmd-btn-outline">
              🤖 ASK AI ASSISTANT
            </Link>
            <Link href="/schedule" className="cmd-btn cmd-btn-outline">
              📅 SCHEDULE
            </Link>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            2 & 3. MISSION PROGRESS CHECKLIST & PERFORMANCE SNAPSHOT GRID
        ════════════════════════════════════════════════════════════ */}
        <div className="cmd-grid-2col" style={{ marginTop: '2px' }}>
          {/* LEFT: MISSION PROGRESS CHECKLIST */}
          <div className="card" data-reveal="fadeUp">
            <div className="card-header">
              <div>
                <span className="card-title">Today&apos;s Priority Checklist</span>
                <span className="card-sub-hint">{completedMissions} of {missions.length} Missions Accomplished</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div className="mini-ring-percent">
                  <span className="mrp-val neon">{overallMissionPct}%</span>
                </div>
                <span className="card-badge">DAILY OBJECTIVES</span>
              </div>
            </div>

            {/* Overall Progress Bar */}
            <div className="progress-track" style={{ height: '8px', marginBottom: '16px' }}>
              <div className="progress-seg filled" style={{ width: `${overallMissionPct}%`, background: 'var(--neon)' }} />
            </div>

            <div className="mission-checklist-stack">
              {missions.map((m) => (
                <div key={m.id} className={`mission-item-row ${m.done ? 'done' : ''}`}>
                  <div className="mir-left">
                    <input
                      type="checkbox"
                      checked={m.done}
                      onChange={() => toggleMission(m.id)}
                      className="mir-checkbox"
                    />
                    <div>
                      <div className="mir-title">
                        <span className={`mir-prio ${m.priority === 'P1 HIGH' ? 'p1' : ''}`}>{m.priority}</span>
                        <span className="mir-text">{m.title}</span>
                      </div>
                      <div className="mir-meta">
                        <span>{m.category}</span> · <span>Est: {m.estTime}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mir-right">
                    {m.actionRoute ? (
                      <Link href={m.actionRoute} className="cmd-btn cmd-btn-secondary cmd-btn-xs">
                        {m.actionText} →
                      </Link>
                    ) : m.actionType === 'water' ? (
                      <button className="cmd-btn cmd-btn-secondary cmd-btn-xs" onClick={() => handleAddWater(500)}>
                        {m.actionText}
                      </button>
                    ) : m.actionType === 'weight' ? (
                      <button className="cmd-btn cmd-btn-secondary cmd-btn-xs" onClick={() => setActiveModal('weight')}>
                        {m.actionText}
                      </button>
                    ) : m.actionType === 'meal' ? (
                      <button className="cmd-btn cmd-btn-secondary cmd-btn-xs" onClick={() => setActiveModal('meal')}>
                        {m.actionText}
                      </button>
                    ) : (
                      <button className="cmd-btn cmd-btn-secondary cmd-btn-xs" onClick={() => toggleMission(m.id)}>
                        {m.done ? '✓ DONE' : 'MARK DONE'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT: PERFORMANCE SNAPSHOT KPI GRID */}
          <div className="card" data-reveal="fadeUp">
            <div className="card-header">
              <div>
                <span className="card-title">Performance Snapshot</span>
                <span className="card-sub-hint">Real-time Biometric &amp; Nutrition Telemetry</span>
              </div>
              <span className="card-badge">LIVE TELEMETRY</span>
            </div>

            <div className="kpi-rich-grid">
              {/* 1. Body Weight */}
              <div className="kpi-rich-card clickable" onClick={() => setActiveModal('weight')} title="Click to log body weight">
                <div className="krc-top">
                  <span className="krc-lbl">BODY WEIGHT</span>
                  <span className="krc-tag neon">HEALTHY RANGE</span>
                </div>
                <div className="krc-val">{profile.body_weight} <span className="krc-unit">KG</span></div>
                <div className="krc-sub">
                  <span className="krc-trend up">↓ 0.2 kg vs last wk</span>
                  <span className="krc-comp">Target: 80.0 kg</span>
                </div>
              </div>

              {/* 2. Recovery Index */}
              <div className="kpi-rich-card clickable" onClick={() => showToast('⚡ HRV Recovery Status: 94/100 (Optimal CNS Readiness)')} title="Click to view recovery status">
                <div className="krc-top">
                  <span className="krc-lbl">RECOVERY SCORE</span>
                  <span className="krc-tag blue">OPTIMAL</span>
                </div>
                <div className="krc-val neon">94 <span className="krc-unit">/ 100</span></div>
                <div className="krc-sub">
                  <span className="krc-trend up">↑ +11% vs Mon</span>
                  <span className="krc-comp">HRV: 88 ms</span>
                </div>
              </div>

              {/* 3. Calories Remaining */}
              <div className="kpi-rich-card clickable" onClick={() => setActiveModal('meal')} title="Click to log food">
                <div className="krc-top">
                  <span className="krc-lbl">CALORIES REMAINING</span>
                  <span className="krc-tag">{calPct}% MET</span>
                </div>
                <div className="krc-val">{calRemaining.toLocaleString()} <span className="krc-unit">KCAL</span></div>
                <div className="krc-sub">
                  <span className="krc-comp">Logged: {liveCalories} / {macroGoals.cal} kcal</span>
                </div>
              </div>

              {/* 4. Protein Remaining */}
              <div className="kpi-rich-card clickable" onClick={() => setActiveModal('meal')} title="Click to log protein meal">
                <div className="krc-top">
                  <span className="krc-lbl">PROTEIN REMAINING</span>
                  <span className="krc-tag neon">TARGET {macroGoals.p}g</span>
                </div>
                <div className="krc-val neon">{proteinRemaining} <span className="krc-unit">G LEFT</span></div>
                <div className="krc-sub">
                  <span className="krc-comp">Logged: {liveProtein}g / {macroGoals.p}g</span>
                </div>
              </div>

              {/* 5. Hydration Status */}
              <div className="kpi-rich-card">
                <div className="krc-top">
                  <span className="krc-lbl">HYDRATION STATUS</span>
                  <span className="krc-tag blue">{(waterLogged / 1000).toFixed(1)}L / 3.5L</span>
                </div>
                <div className="krc-val blue">{(waterLogged / 1000).toFixed(1)} <span className="krc-unit">LITERS</span></div>
                <div className="krc-sub" style={{ marginTop: 'auto', paddingTop: '4px' }}>
                  <button className="cmd-btn cmd-btn-secondary cmd-btn-xs" onClick={() => handleAddWater(250)}>
                    +250ml
                  </button>
                  <button className="cmd-btn cmd-btn-secondary cmd-btn-xs" onClick={() => handleAddWater(500)}>
                    +500ml
                  </button>
                </div>
              </div>

              {/* 6. Streak & Consistency */}
              <div className="kpi-rich-card clickable" onClick={openOnboarding} title="Click to view profile & streak settings">
                <div className="krc-top">
                  <span className="krc-lbl">DISCIPLINE STREAK</span>
                  <span className="krc-tag neon">ELITE TIER</span>
                </div>
                <div className="krc-val">{profile.active_streak} <span className="krc-unit">DAYS</span></div>
                <div className="krc-sub">
                  <span className="krc-trend up">↑ 100% Weekly Adherence</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            4 & 5. TODAY'S WORKOUT PREVIEW & NUTRITION SNAPSHOT
        ════════════════════════════════════════════════════════════ */}
        <div className="cmd-grid-2col" style={{ marginTop: '2px' }}>
          {/* WORKOUT PREVIEW CARD */}
          <div className="card" data-reveal="fadeUp">
            <div className="card-header">
              <div>
                <span className="card-title">Today&apos;s Workout Protocol</span>
                <span className="card-sub-hint">PULL DAY — HYPERTROPHY VOLUME</span>
              </div>
              <span className="card-badge">EST: 55 MINS</span>
            </div>

            <div className="workout-preview-box">
              <div className="wpb-meta-grid">
                <div className="wpb-mitem">
                  <span className="wpb-lbl">TARGET MUSCLES</span>
                  <span className="wpb-val neon">Lats, Rhomboids, Rear Delts</span>
                </div>
                <div className="wpb-mitem">
                  <span className="wpb-lbl">ESTIMATED BURN</span>
                  <span className="wpb-val">~420 kcal</span>
                </div>
                <div className="wpb-mitem">
                  <span className="wpb-lbl">DIFFICULTY</span>
                  <span className="wpb-val blue">HARD (RPE 8.5)</span>
                </div>
                <div className="wpb-mitem">
                  <span className="wpb-lbl">RECOVERY REC</span>
                  <span className="wpb-val neon">High CNS Readiness</span>
                </div>
              </div>

              {/* Exercises List */}
              <div className="wpb-exercises-list">
                {[
                  { name: 'Barbell Deadlift', sets: '5 sets × 5 reps', weight: '140 kg Target', done: true },
                  { name: 'Weighted Pull-Ups', sets: '4 sets × 10 reps', weight: '+15 kg Belt', done: false },
                  { name: 'Barbell Bent-Over Row', sets: '4 sets × 8 reps', weight: '85 kg Target', done: false },
                  { name: 'Cable Face Pulls', sets: '3 sets × 15 reps', weight: '35 kg Isolation', done: false },
                ].map((ex, idx) => (
                  <div key={ex.name} className="wpb-ex-item">
                    <div className="wpb-ex-left">
                      <span className="wpb-ex-idx">0{idx + 1}</span>
                      <div>
                        <div className="wpb-ex-name">{ex.name}</div>
                        <div className="wpb-ex-sub">{ex.sets} · {ex.weight}</div>
                      </div>
                    </div>
                    <span className={`wpb-ex-status ${ex.done ? 'done' : ''}`}>
                      {ex.done ? '✓ COMPLETED' : 'PENDING'}
                    </span>
                  </div>
                ))}
              </div>

              <div className="wpb-action-row" style={{ marginTop: '16px' }}>
                <Link href="/workouts" className="cmd-btn cmd-btn-primary" style={{ flex: 1, textAlign: 'center' }}>
                  ▶ START WORKOUT SESSION
                </Link>
                <Link href="/schedule" className="cmd-btn cmd-btn-secondary">
                  ⚙ CUSTOMIZE
                </Link>
              </div>
            </div>
          </div>

          {/* NUTRITION SNAPSHOT CARD */}
          <div className="card" data-reveal="fadeUp">
            <div className="card-header">
              <div>
                <span className="card-title">Nutrition &amp; Macro Intelligence</span>
                <span className="card-sub-hint">Target Caloric Surplus Strategy</span>
              </div>
              <span className="card-badge">LIVE TRACKER</span>
            </div>

            <div className="nutrition-snapshot-box">
              {/* Macro Bars */}
              <div className="nutr-cals-header">
                <div>
                  <div className="nch-val neon">{liveCalories.toLocaleString()} / {macroGoals.cal.toLocaleString()} kcal</div>
                  <div className="nch-lbl">Calories Consumed Today ({calRemaining} kcal remaining)</div>
                </div>
                <button className="cmd-btn cmd-btn-secondary cmd-btn-sm" onClick={() => setActiveModal('meal')}>
                  + LOG MEAL
                </button>
              </div>

              <div className="macro-progress-stack" style={{ marginTop: '14px' }}>
                {[
                  { name: 'PROTEIN', current: liveProtein, target: macroGoals.p, color: 'var(--neon)', unit: 'g' },
                  { name: 'CARBOHYDRATES', current: liveCarbs, target: macroGoals.c, color: '#c8e8f1', unit: 'g' },
                  { name: 'FATS', current: liveFats, target: macroGoals.f, color: '#ffb4a8', unit: 'g' },
                ].map((m) => {
                  const pct = Math.min(100, Math.round((m.current / m.target) * 100));
                  return (
                    <div key={m.name} className="macro-bar-row">
                      <div className="mbr-hdr">
                        <span className="mbr-name">{m.name}</span>
                        <span className="mbr-val">{m.current}{m.unit} / {m.target}{m.unit} ({pct}%)</span>
                      </div>
                      <div className="progress-track" style={{ height: '6px' }}>
                        <div className="progress-seg filled" style={{ width: `${pct}%`, background: m.color }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Next Recommended Meal Box */}
              <div className="next-meal-rec-box">
                <div className="nmr-hdr">
                  <span>🍽 NEXT RECOMMENDED FUEL (PRE-WORKOUT)</span>
                  <span className="nmr-time">TARGET TIME: 16:30</span>
                </div>
                <div className="nmr-body">
                  <strong>200g Grilled Chicken Breast + 250g Jasmine Rice + Steamed Broccoli</strong>
                  <div className="nmr-macros">45g Protein · 65g Carbs · 6g Fats (510 kcal)</div>
                </div>
                <button
                  className="cmd-btn cmd-btn-secondary cmd-btn-sm cmd-btn-block"
                  style={{ marginTop: '10px' }}
                  onClick={() => {
                    addFoodEntry({
                      log_date: todayStr,
                      meal_type: 'Pre-Workout Meal',
                      food_name: 'Grilled Chicken & Jasmine Rice',
                      cals: 510,
                      protein: 45,
                      carbs: 65,
                      fats: 6,
                    });
                    showToast('✓ Logged Recommended Pre-Workout Meal!');
                  }}
                >
                  ⚡ LOG THIS RECOMMENDED MEAL (1-TAP)
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            6 & 7. AI INSIGHTS FEED & UPCOMING SCHEDULE PREVIEW
        ════════════════════════════════════════════════════════════ */}
        <div className="cmd-grid-2col" style={{ marginTop: '2px' }}>
          {/* AI INSIGHTS FEED */}
          <div className="card" data-reveal="fadeUp">
            <div className="card-header">
              <div>
                <span className="card-title">AI Actionable Insights Feed</span>
                <span className="card-sub-hint">Proactive Real-Time Recommendations</span>
              </div>
              <span className="card-badge">PROACTIVE RECOMMENDATIONS</span>
            </div>

            <div className="ai-insights-stack">
              <div className="ai-insight-card">
                <div className="aic-top">
                  <span className="aic-icon">📈</span>
                  <span className="aic-title">Recovery Score Increased +11%</span>
                  <span className="aic-badge neon">+7% RECOVERY</span>
                </div>
                <p className="aic-desc">Your HRV baseline recovered 11% faster post-leg day due to adequate sleep consistency.</p>
                <div className="aic-ftr">
                  <span className="aic-conf">96% Conf</span>
                  <button className="cmd-btn cmd-btn-secondary cmd-btn-xs" onClick={() => { setMissions(prev => prev.map(m => m.id === 't6' ? { ...m, done: true } : m)); showToast('⚡ Sleep Optimization Directive Applied!'); }}>
                    APPLY SLEEP WINDOW →
                  </button>
                </div>
              </div>

              <div className="ai-insight-card">
                <div className="aic-top">
                  <span className="aic-icon">🍗</span>
                  <span className="aic-title">Protein Intake Below Target Alert</span>
                  <span className="aic-badge neon">+5% MUSCLE SYNTHESIS</span>
                </div>
                <p className="aic-desc">Protein intake was -18g below target yesterday. Prioritize 45g protein for your next meal.</p>
                <div className="aic-ftr">
                  <span className="aic-conf">98% Conf</span>
                  <button className="cmd-btn cmd-btn-secondary cmd-btn-xs" onClick={() => setActiveModal('meal')}>
                    LOG PROTEIN →
                  </button>
                </div>
              </div>

              <div className="ai-insight-card">
                <div className="aic-top">
                  <span className="aic-icon">🔥</span>
                  <span className="aic-title">Recomposition Velocity Confirmed</span>
                  <span className="aic-badge neon">TARGET ON TRACK</span>
                </div>
                <p className="aic-desc">Body weight is down -0.2kg while muscle volume outputs increased by +4.2%. Recomp is active.</p>
                <div className="aic-ftr">
                  <span className="aic-conf">94% Conf</span>
                  <Link href="/analytics" className="cmd-btn cmd-btn-secondary cmd-btn-xs">
                    VIEW ANALYTICS →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* UPCOMING SCHEDULE PREVIEW */}
          <div className="card" data-reveal="fadeUp">
            <div className="card-header">
              <div>
                <span className="card-title">Upcoming Operations Schedule</span>
                <span className="card-sub-hint">7-Day Tactical Horizon</span>
              </div>
              <span className="card-badge">7-DAY TIMELINE</span>
            </div>

            <div className="schedule-preview-stack">
              {[
                { day: 'TODAY', title: 'Pull Day — Back & Biceps', time: '17:30', status: 'READY', type: 'WORKOUT' },
                { day: 'TOMORROW', title: 'Leg Day — Quads & Calves', time: '07:00 AM', status: 'PLANNED', type: 'WORKOUT' },
                { day: 'FRIDAY', title: 'Active Recovery & Sauna', time: 'All Day', status: 'RECOVERY', type: 'RECOVERY' },
                { day: 'SATURDAY', title: 'Upper Body Power Session', time: '10:00 AM', status: 'PLANNED', type: 'WORKOUT' },
                { day: 'SUNDAY', title: 'Weekly Biometric Check-in', time: '08:00 AM', status: 'CHECK-IN', type: 'CHECKIN' },
              ].map((s) => (
                <div key={s.title} className="sched-item-row">
                  <div className="sir-day">{s.day}</div>
                  <div className="sir-main">
                    <div className="sir-title">{s.title}</div>
                    <div className="sir-time">{s.time}</div>
                  </div>
                  <span className={`sir-status ${s.type}`}>{s.status}</span>
                </div>
              ))}
            </div>
            <div style={{ marginTop: '14px' }}>
              <Link href="/schedule" className="cmd-btn cmd-btn-outline cmd-btn-block">
                Open Full Schedule Calendar →
              </Link>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            8 & 11. RECENT ACTIVITY TIMELINE & QUICK ACTIONS BAR
        ════════════════════════════════════════════════════════════ */}
        <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
          <div className="card-header">
            <div>
              <span className="card-title">Recent Activity Timeline</span>
              <span className="card-sub-hint">Verified Biometric &amp; Training Events</span>
            </div>
            <span className="card-badge">AUDIT TRAIL</span>
          </div>

          <div className="activity-timeline-list">
            {activityTimeline.map((act) => (
              <div key={act.id} className="act-row">
                <span className="act-icon">{act.icon}</span>
                <div className="act-body">
                  <div className="act-hdr">
                    <span className="act-title">{act.title}</span>
                    <span className="act-tag">{act.tag}</span>
                    <span className="act-time">{act.time}</span>
                  </div>
                  <div className="act-desc">{act.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            12. TACTICAL QUICK OPERATIONS BAR (STATIC FOOTER CONTROL PANEL)
        ════════════════════════════════════════════════════════════ */}
        <div className="tactical-quick-bar" data-reveal="fadeUp">
          <div className="tqb-header">
            <span className="tqb-title">⚡ TACTICAL QUICK OPERATIONS</span>
            <span className="tqb-sub">1-TAP COMMAND EXECUTIONS</span>
          </div>
          <div className="qad-inner">
            <Link href="/workouts" className="cmd-btn cmd-btn-primary cmd-btn-sm">
              ▶ START WORKOUT
            </Link>
            <button className="cmd-btn cmd-btn-secondary cmd-btn-sm" onClick={() => setActiveModal('meal')}>
              🍽 LOG MEAL
            </button>
            <button className="cmd-btn cmd-btn-secondary cmd-btn-sm" onClick={() => handleAddWater(500)}>
              💧 ADD WATER
            </button>
            <button className="cmd-btn cmd-btn-secondary cmd-btn-sm" onClick={() => setActiveModal('weight')}>
              📏 LOG WEIGHT
            </button>
            <Link href="/coach" className="cmd-btn cmd-btn-outline cmd-btn-sm">
              🤖 OPEN AI COACH
            </Link>
            <Link href="/meal-plans" className="cmd-btn cmd-btn-outline cmd-btn-sm">
              📖 MEAL PLAN
            </Link>
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════
          MODALS FOR 1-CLICK ACTIONS (WATER, WEIGHT, MEAL)
      ════════════════════════════════════════════════════════════ */}
      {activeModal === 'weight' && (
        <div className="modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <span className="card-title">📏 Log Body Weight</span>
              <button className="modal-close-btn" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <form onSubmit={handleLogWeightSubmit} style={{ marginTop: '16px' }}>
              <label className="modal-label">ENTER TODAY&apos;S WEIGHT (KG):</label>
              <input
                type="number"
                step="0.1"
                className="modal-input-field"
                placeholder="e.g. 78.5"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                autoFocus
                required
              />
              <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
                <button type="submit" className="cmd-btn cmd-btn-primary" style={{ flex: 1 }}>
                  SAVE WEIGHT RECORD
                </button>
                <button type="button" className="cmd-btn cmd-btn-secondary" onClick={() => setActiveModal(null)}>
                  CANCEL
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeModal === 'meal' && (
        <div className="modal-backdrop" onClick={() => setActiveModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <span className="card-title">🍽 Quick Log Meal / Fuel</span>
              <button className="modal-close-btn" onClick={() => setActiveModal(null)}>✕</button>
            </div>
            <form onSubmit={handleLogMealSubmit} style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div>
                <label className="modal-label">FOOD NAME:</label>
                <input
                  className="modal-input-field"
                  placeholder="e.g. Whey Shake & Banana"
                  value={mealInput.name}
                  onChange={(e) => setMealInput({ ...mealInput, name: e.target.value })}
                  required
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '8px' }}>
                <div>
                  <label className="modal-label">CALORIES:</label>
                  <input
                    type="number"
                    className="modal-input-field"
                    placeholder="350"
                    value={mealInput.cals}
                    onChange={(e) => setMealInput({ ...mealInput, cals: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="modal-label">PROTEIN (G):</label>
                  <input
                    type="number"
                    className="modal-input-field"
                    placeholder="35"
                    value={mealInput.p}
                    onChange={(e) => setMealInput({ ...mealInput, p: e.target.value })}
                  />
                </div>
                <div>
                  <label className="modal-label">CARBS (G):</label>
                  <input
                    type="number"
                    className="modal-input-field"
                    placeholder="40"
                    value={mealInput.c}
                    onChange={(e) => setMealInput({ ...mealInput, c: e.target.value })}
                  />
                </div>
                <div>
                  <label className="modal-label">FATS (G):</label>
                  <input
                    type="number"
                    className="modal-input-field"
                    placeholder="5"
                    value={mealInput.f}
                    onChange={(e) => setMealInput({ ...mealInput, f: e.target.value })}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                <button type="submit" className="cmd-btn cmd-btn-primary" style={{ flex: 1 }}>
                  SAVE MEAL TO FOOD LOG
                </button>
                <button type="button" className="cmd-btn cmd-btn-secondary" onClick={() => setActiveModal(null)}>
                  CANCEL
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── STYLES ── */}
      <style jsx>{`
        .command-center-root {
          min-height: 100vh;
          background: #06060a;
          color: #ffffff;
          padding-bottom: 60px;
        }

        .cmd-toast-banner {
          background: rgba(223, 255, 0, 0.15);
          border: 1px solid var(--neon);
          color: #ffffff;
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.75rem;
          letter-spacing: 0.12em;
          padding: 12px 24px;
          text-align: center;
          margin-bottom: 16px;
        }

        /* UNIFIED COMMAND BUTTON DESIGN SYSTEM */
        .cmd-btn,
        .cmd-btn:link,
        .cmd-btn:visited {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.7rem;
          padding: 10px 18px;
          letter-spacing: 0.1em;
          cursor: pointer;
          border: 1px solid transparent;
          transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
          text-decoration: none !important;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          border-radius: 2px;
          line-height: 1.2;
          box-sizing: border-box;
        }

        .cmd-btn-primary,
        .cmd-btn-primary:link,
        .cmd-btn-primary:visited {
          background: var(--neon);
          color: #06060a !important;
          border-color: var(--neon);
          text-decoration: none !important;
        }

        .cmd-btn-primary:hover {
          background: #e8ff47;
          border-color: #e8ff47;
          color: #06060a !important;
          box-shadow: 0 0 20px rgba(223, 255, 0, 0.4);
          transform: translateY(-1px);
        }

        .cmd-btn-secondary,
        .cmd-btn-secondary:link,
        .cmd-btn-secondary:visited {
          background: #14141c;
          border-color: rgba(223, 255, 0, 0.25);
          color: #ffffff !important;
          text-decoration: none !important;
        }

        .cmd-btn-secondary:hover {
          background: rgba(223, 255, 0, 0.12);
          border-color: var(--neon);
          color: var(--neon) !important;
          transform: translateY(-1px);
        }

        .cmd-btn-outline,
        .cmd-btn-outline:link,
        .cmd-btn-outline:visited {
          background: transparent;
          border-color: rgba(240, 240, 240, 0.15);
          color: var(--on-surface-variant) !important;
          text-decoration: none !important;
        }

        .cmd-btn-outline:hover {
          color: #ffffff !important;
          border-color: #ffffff;
          background: rgba(255, 255, 255, 0.05);
          transform: translateY(-1px);
        }

        .cmd-btn-sm {
          padding: 6px 12px;
          font-size: 0.64rem;
        }

        .cmd-btn-xs {
          padding: 4px 8px;
          font-size: 0.58rem;
        }

        .cmd-btn-block {
          width: 100%;
          display: flex;
          text-align: center;
        }

        /* HERO COMMAND CARD */
        .hero-cmd-card {
          background: #09090d;
          border: 1px solid rgba(223, 255, 0, 0.3);
          box-shadow: 0 0 35px rgba(223, 255, 0, 0.08);
          padding: 24px 28px;
          margin-bottom: 2px;
          position: relative;
          overflow: hidden;
        }

        .cmd-scanline {
          position: absolute;
          top: 0; left: 0; right: 0; height: 2px;
          background: linear-gradient(90deg, transparent, var(--neon), transparent);
          opacity: 0.6;
          animation: scanAnim 4s linear infinite;
        }

        @keyframes scanAnim {
          0% { transform: translateY(0); }
          100% { transform: translateY(300px); }
        }

        .hero-cmd-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          flex-wrap: wrap;
          gap: 16px;
        }

        .hch-sub {
          font-family: var(--font-headline);
          font-size: 0.58rem;
          color: var(--on-surface-variant);
          letter-spacing: 0.18em;
          font-weight: 800;
        }

        .hch-title {
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: clamp(1.4rem, 3vw, 2.2rem);
          margin-top: 4px;
        }

        .hero-badges-group {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .badge-chip {
          background: #06060a;
          border: 1px solid rgba(240, 240, 240, 0.1);
          padding: 8px 12px;
          display: flex;
          flex-direction: column;
        }

        .badge-chip.neon-border { border-color: rgba(223, 255, 0, 0.4); }
        .bc-lbl { font-family: var(--font-headline); font-size: 0.5rem; color: var(--on-surface-variant); letter-spacing: 0.08em; }
        .bc-val { font-family: var(--font-headline); font-weight: 900; font-size: 0.85rem; color: #ffffff; margin-top: 2px; }
        .bc-val.neon { color: var(--neon); }
        .bc-val.blue { color: #c8e8f1; }

        .hero-ai-summary-box {
          background: rgba(223, 255, 0, 0.03);
          border-left: 3px solid var(--neon);
          padding: 14px 18px;
          margin: 18px 0;
        }

        .hais-top { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
        .hais-icon { color: var(--neon); font-size: 1rem; }
        .hais-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.68rem; color: #ffffff; letter-spacing: 0.12em; flex: 1; }
        .hais-confidence { font-family: var(--font-headline); font-size: 0.52rem; color: var(--neon); background: rgba(223, 255, 0, 0.1); padding: 2px 6px; font-weight: 800; }
        .hais-text { font-size: 0.82rem; color: #e0e0e0; line-height: 1.5; font-family: var(--font-body); }

        .hero-action-bar { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 16px; }

        /* 2-COLUMN GRID */
        .cmd-grid-2col { display: grid; grid-template-columns: 1fr 1fr; gap: 2px; }

        /* MISSION CHECKLIST STACK */
        .mission-checklist-stack { display: flex; flex-direction: column; gap: 6px; }
        .mission-item-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #06060a;
          border: 1px solid rgba(240, 240, 240, 0.08);
          padding: 10px 14px;
        }

        .mission-item-row.done { opacity: 0.55; border-color: rgba(223, 255, 0, 0.2); }
        .mir-left { display: flex; align-items: center; gap: 12px; }
        .mir-checkbox { width: 16px; height: 16px; accent-color: var(--neon); cursor: pointer; }
        .mir-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.78rem; color: #ffffff; }
        .mir-prio { font-size: 0.5rem; padding: 2px 4px; background: rgba(240, 240, 240, 0.1); color: var(--on-surface-variant); margin-right: 6px; font-weight: 800; letter-spacing: 0.05em; }
        .mir-prio.p1 { background: rgba(223, 255, 0, 0.15); color: var(--neon); }
        .mir-meta { font-size: 0.65rem; color: var(--on-surface-variant); margin-top: 2px; }

        .mini-ring-percent { font-family: var(--font-headline); font-weight: 900; font-size: 0.85rem; }

        /* KPI RICH GRID */
        .kpi-rich-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
        .kpi-rich-card {
          background: #06060a;
          border: 1px solid rgba(240, 240, 240, 0.08);
          padding: 12px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          transition: border-color 0.2s, transform 0.2s;
        }
        .kpi-rich-card.clickable { cursor: pointer; }
        .kpi-rich-card.clickable:hover { border-color: rgba(223, 255, 0, 0.3); transform: translateY(-1px); }

        .krc-top { display: flex; justify-content: space-between; align-items: center; }
        .krc-lbl { font-family: var(--font-headline); font-size: 0.52rem; color: var(--on-surface-variant); letter-spacing: 0.08em; }
        .krc-tag { font-family: var(--font-headline); font-size: 0.48rem; font-weight: 800; color: var(--on-surface-variant); }
        .krc-tag.neon { color: var(--neon); }
        .krc-tag.blue { color: #c8e8f1; }
        .krc-val { font-family: var(--font-headline); font-weight: 900; font-size: 1.1rem; color: #ffffff; margin: 6px 0; }
        .krc-val.neon { color: var(--neon); }
        .krc-val.blue { color: #c8e8f1; }
        .krc-unit { font-size: 0.65rem; font-weight: 700; color: var(--on-surface-variant); }
        .krc-sub { display: flex; gap: 8px; font-size: 0.62rem; color: var(--on-surface-variant); align-items: center; }
        .krc-trend.up { color: var(--neon); font-weight: 700; }

        /* WORKOUT PREVIEW */
        .wpb-meta-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; background: #06060a; padding: 10px; border: 1px solid rgba(240, 240, 240, 0.08); margin-bottom: 12px; }
        .wpb-mitem { display: flex; flex-direction: column; }
        .wpb-lbl { font-family: var(--font-headline); font-size: 0.48rem; color: var(--on-surface-variant); }
        .wpb-val { font-family: var(--font-headline); font-weight: 800; font-size: 0.7rem; color: #ffffff; margin-top: 2px; }
        .wpb-val.neon { color: var(--neon); }
        .wpb-val.blue { color: #c8e8f1; }

        .wpb-exercises-list { display: flex; flex-direction: column; gap: 6px; }
        .wpb-ex-item { display: flex; justify-content: space-between; align-items: center; background: #06060a; padding: 8px 12px; border: 1px solid rgba(240, 240, 240, 0.06); }
        .wpb-ex-left { display: flex; align-items: center; gap: 10px; }
        .wpb-ex-idx { font-family: var(--font-headline); font-weight: 900; font-size: 0.7rem; color: var(--neon); }
        .wpb-ex-name { font-family: var(--font-headline); font-weight: 800; font-size: 0.75rem; color: #ffffff; }
        .wpb-ex-sub { font-size: 0.65rem; color: var(--on-surface-variant); }
        .wpb-ex-status { font-family: var(--font-headline); font-size: 0.55rem; font-weight: 800; color: var(--on-surface-variant); }
        .wpb-ex-status.done { color: var(--neon); }

        .wpb-action-row { display: flex; gap: 8px; align-items: center; }

        /* NUTRITION SNAPSHOT */
        .nutr-cals-header { display: flex; justify-content: space-between; align-items: center; background: #06060a; padding: 12px; border: 1px solid rgba(240, 240, 240, 0.08); }
        .nch-val { font-family: var(--font-headline); font-weight: 900; font-size: 1.1rem; }
        .nch-lbl { font-size: 0.65rem; color: var(--on-surface-variant); }

        .macro-progress-stack { display: flex; flex-direction: column; gap: 8px; }
        .mbr-hdr { display: flex; justify-content: space-between; font-family: var(--font-headline); font-size: 0.62rem; font-weight: 800; color: #ffffff; margin-bottom: 2px; }

        .next-meal-rec-box { background: rgba(223, 255, 0, 0.04); border: 1px solid rgba(223, 255, 0, 0.2); padding: 12px; margin-top: 14px; }
        .nmr-hdr { display: flex; justify-content: space-between; font-family: var(--font-headline); font-size: 0.58rem; font-weight: 800; color: var(--neon); }
        .nmr-body { margin-top: 6px; font-size: 0.75rem; color: #ffffff; }
        .nmr-macros { font-size: 0.65rem; color: var(--on-surface-variant); margin-top: 2px; }

        /* AI INSIGHTS */
        .ai-insights-stack { display: flex; flex-direction: column; gap: 8px; }
        .ai-insight-card { background: #06060a; border: 1px solid rgba(240, 240, 240, 0.08); padding: 12px; }
        .aic-top { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
        .aic-icon { font-size: 1rem; }
        .aic-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.75rem; color: #ffffff; flex: 1; }
        .aic-badge { font-family: var(--font-headline); font-size: 0.5rem; font-weight: 800; background: rgba(223, 255, 0, 0.08); padding: 2px 6px; }
        .aic-desc { font-size: 0.68rem; color: var(--on-surface-variant); line-height: 1.4; }
        .aic-ftr { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; border-top: 1px dashed rgba(240, 240, 240, 0.08); padding-top: 6px; }
        .aic-conf { font-family: var(--font-headline); font-size: 0.52rem; color: var(--on-surface-variant); }

        /* SCHEDULE PREVIEW */
        .schedule-preview-stack { display: flex; flex-direction: column; gap: 6px; }
        .sched-item-row { display: flex; justify-content: space-between; align-items: center; background: #06060a; padding: 8px 12px; border: 1px solid rgba(240, 240, 240, 0.06); }
        .sir-day { font-family: var(--font-headline); font-weight: 900; font-size: 0.62rem; color: var(--neon); width: 80px; }
        .sir-main { flex: 1; }
        .sir-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.72rem; color: #ffffff; }
        .sir-time { font-size: 0.62rem; color: var(--on-surface-variant); }
        .sir-status { font-family: var(--font-headline); font-size: 0.52rem; font-weight: 800; padding: 2px 6px; background: rgba(240, 240, 240, 0.08); color: #ffffff; }
        .sir-status.WORKOUT { color: var(--neon); border: 1px solid rgba(223, 255, 0, 0.3); }

        /* TIMELINE */
        .activity-timeline-list { display: flex; flex-direction: column; gap: 8px; }
        .act-row { display: flex; gap: 12px; background: #06060a; padding: 10px 14px; border: 1px solid rgba(240, 240, 240, 0.06); align-items: center; }
        .act-icon { font-size: 1.2rem; }
        .act-body { flex: 1; }
        .act-hdr { display: flex; align-items: center; gap: 8px; }
        .act-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.75rem; color: #ffffff; flex: 1; }
        .act-tag { font-family: var(--font-headline); font-size: 0.5rem; color: var(--neon); background: rgba(223, 255, 0, 0.08); padding: 2px 6px; }
        .act-time { font-size: 0.62rem; color: var(--on-surface-variant); }
        .act-desc { font-size: 0.68rem; color: var(--on-surface-variant); margin-top: 2px; }

        /* TACTICAL QUICK OPERATIONS BAR (STATIC IN-FLOW BAR) */
        .tactical-quick-bar {
          background: #09090d;
          border: 1px solid rgba(223, 255, 0, 0.25);
          box-shadow: 0 0 25px rgba(223, 255, 0, 0.05);
          padding: 18px 24px;
          margin-top: 24px;
          position: relative;
        }

        .tqb-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 14px;
          padding-bottom: 10px;
          border-bottom: 1px solid rgba(240, 240, 240, 0.08);
        }

        .tqb-title {
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: 0.75rem;
          color: var(--neon);
          letter-spacing: 0.12em;
        }

        .tqb-sub {
          font-family: var(--font-headline);
          font-size: 0.52rem;
          color: var(--on-surface-variant);
          letter-spacing: 0.15em;
          font-weight: 800;
        }

        .qad-inner { display: flex; justify-content: flex-start; gap: 10px; flex-wrap: wrap; }

        /* MODAL */
        .modal-backdrop {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(0, 0, 0, 0.85);
          backdrop-filter: blur(6px);
          z-index: 100000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .modal-card {
          background: #09090d;
          border: 1px solid var(--neon);
          box-shadow: 0 0 35px rgba(223, 255, 0, 0.2);
          width: 100%;
          max-width: 480px;
          padding: 24px;
        }

        .modal-close-btn { background: transparent; border: none; color: #ffffff; font-size: 1rem; cursor: pointer; }
        .modal-label { font-family: var(--font-headline); font-size: 0.58rem; color: var(--on-surface-variant); letter-spacing: 0.1em; font-weight: 800; }
        .modal-input-field {
          width: 100%;
          background: #06060a;
          border: 1px solid rgba(240, 240, 240, 0.15);
          color: #ffffff;
          font-family: var(--font-headline);
          font-size: 0.85rem;
          padding: 10px;
          margin-top: 4px;
          outline: none;
        }

        .modal-input-field:focus { border-color: var(--neon); }

        /* RESPONSIVE */
        @media (max-width: 900px) {
          .cmd-grid-2col { grid-template-columns: 1fr; }
          .kpi-rich-grid { grid-template-columns: 1fr 1fr; }
          .wpb-meta-grid { grid-template-columns: 1fr 1fr; }
        }

        @media (max-width: 600px) {
          .kpi-rich-grid { grid-template-columns: 1fr; }
          .hero-cmd-header { flex-direction: column; }
          .hero-action-bar { flex-direction: column; }
          .hero-action-bar .cmd-btn { width: 100%; text-align: center; }
          .qad-inner { gap: 6px; }
          .qad-inner .cmd-btn { font-size: 0.58rem; padding: 6px 10px; width: 100%; text-align: center; }
        }
      `}</style>
    </div>
  );
}
