'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useUser } from '../context/UserContext';

// Types
type TimeRange = 'day' | 'week' | 'month';

interface MealCategory {
  id: string;
  name: string;
  time: string;
  targetKcal: number;
  items: {
    id: string;
    name: string;
    cals: number;
    p: number;
    c: number;
    f: number;
  }[];
}

interface SavedFoodTemplate {
  name: string;
  cals: number;
  p: number;
  c: number;
  f: number;
  category: string;
}

const FAVORITE_FOODS: SavedFoodTemplate[] = [
  { name: 'Grilled Chicken Breast (200g)', cals: 330, p: 62, c: 0, f: 7, category: 'Lunch' },
  { name: 'Jasmine Rice (150g Cooked)', cals: 195, p: 4, c: 43, f: 0, category: 'Lunch' },
  { name: 'Whey Protein Isolate (1 Scoop)', cals: 120, p: 26, c: 2, f: 1, category: 'Post-Workout' },
  { name: 'Oatmeal with Blueberries (80g)', cals: 320, p: 12, c: 56, f: 6, category: 'Breakfast' },
  { name: 'Whole Eggs (3 Eggs)', cals: 210, p: 18, c: 1, f: 15, category: 'Breakfast' },
  { name: 'Lean Beef Patty (180g)', cals: 380, p: 40, c: 0, f: 22, category: 'Dinner' },
  { name: 'Sweet Potato (200g Baked)', cals: 180, p: 4, c: 41, f: 0, category: 'Dinner' },
  { name: 'Greek Yogurt 0% (250g)', cals: 150, p: 25, c: 9, f: 0, category: 'Snacks' },
];

export default function FoodLogPage() {
  const { profile, foodEntries, addFoodEntry, deleteFoodEntry, loading } = useUser();

  // Mode & Modal States
  const [timeRange, setTimeRange] = useState<TimeRange>('day');
  const [showLogModal, setShowLogModal] = useState(false);
  const [logTab, setLogTab] = useState<'search' | 'custom' | 'voice' | 'favorites'>('favorites');
  const [waterMl, setWaterMl] = useState<number>(2750); // Live Water Counter
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const openFoodLogModal = (tab: 'favorites' | 'custom' | 'search' = 'favorites') => {
    setLogTab(tab);
    setShowLogModal(true);
  };

  // Form State for Quick Custom Log
  const [mealType, setMealType] = useState('Breakfast');
  const [foodName, setFoodName] = useState('');
  const [calsInput, setCalsInput] = useState('');
  const [pInput, setPInput] = useState('');
  const [cInput, setCInput] = useState('');
  const [fInput, setFInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Daily Macro Goals from profile or defaults
  const goals = useMemo(() => {
    return {
      cals: profile?.daily_calories || 2500,
      p: profile?.protein_target || 200,
      c: profile?.carbs_target || 280,
      f: profile?.fats_target || 80,
      waterMl: 3500,
      fiber: 38,
    };
  }, [profile]);

  // Aggregate Today's Logs from UserContext
  const todayStr = new Date().toISOString().split('T')[0];
  const todayLogs = useMemo(() => {
    return foodEntries.filter((e) => e.log_date === todayStr);
  }, [foodEntries, todayStr]);

  // Total Consumed Today
  const consumed = useMemo(() => {
    return todayLogs.reduce(
      (acc, curr) => ({
        cals: acc.cals + curr.cals,
        p: acc.p + curr.protein,
        c: acc.c + curr.carbs,
        f: acc.f + curr.fats,
      }),
      { cals: 0, p: 0, c: 0, f: 0 }
    );
  }, [todayLogs]);

  // Remaining Macros
  const remainingCals = Math.max(0, goals.cals - consumed.cals);

  // Hydration Quick Actions
  const handleAddWater = (amountMl: number) => {
    setWaterMl((prev) => prev + amountMl);
    setToastMsg(`💧 Added +${amountMl}ml Water! Total: ${((waterMl + amountMl) / 1000).toFixed(2)}L`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const handleRemoveWater = (amountMl: number) => {
    setWaterMl((prev) => {
      const next = Math.max(0, prev - amountMl);
      setToastMsg(`🗑 Unlogged -${amountMl}ml Water! Total: ${(next / 1000).toFixed(2)}L`);
      setTimeout(() => setToastMsg(null), 3000);
      return next;
    });
  };

  const handleResetWater = () => {
    setWaterMl(0);
    setToastMsg(`🔄 Water counter reset to 0.00L`);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Add Item to Food Log via UserContext
  const handleLogItem = async (name: string, mType: string, cals: number, p: number, c: number, f: number) => {
    await addFoodEntry({
      meal_type: mType,
      food_name: name,
      cals: cals,
      protein: p,
      carbs: c,
      fats: f,
    });
    setToastMsg(`✅ Logged "${name}" (${cals} kcal) to ${mType}`);
    setTimeout(() => setToastMsg(null), 3500);
    setShowLogModal(false);

    // Reset Form
    setFoodName('');
    setCalsInput('');
    setPInput('');
    setCInput('');
    setFInput('');
  };

  // Unlog Food Entry Handler
  const handleUnlogItem = async (id: string, name: string, cals: number) => {
    await deleteFoodEntry(id);
    setToastMsg(`🗑 Unlogged "${name}" (-${cals} kcal). Daily totals updated!`);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // Filtered Favorites Search
  const filteredFavorites = FAVORITE_FOODS.filter((f) =>
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) return <div className="page-inner" style={{ color: 'var(--neon)' }}>INITIALIZING NUTRITION ENGINE...</div>;
  if (!profile) return <div className="page-inner">NO OPERATOR PROFILE FOUND.</div>;

  return (
    <div className="foodlog-page-root">
      {/* ── TOPBAR ── */}
      <div className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className="topbar-title">FitMind AI // Nutrition Command Center</span>
          <span className="ai-tag-live">● LOGGING SYNCED</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="view-toggle-wrap">
            {(['day', 'week', 'month'] as const).map((r) => (
              <button
                key={r}
                className={`view-toggle-btn ${timeRange === r ? 'active' : ''}`}
                onClick={() => setTimeRange(r)}
              >
                {r.toUpperCase()}
              </button>
            ))}
          </div>

          <button className="schedule-btn-primary" onClick={() => openFoodLogModal('favorites')}>
            ➕ LOG MEAL
          </button>
        </div>
      </div>

      <div className="page-inner">
        {/* Toast Banner */}
        {toastMsg && (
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
            {toastMsg}
          </div>
        )}

        {/* ── 1. HERO NUTRITION OVERVIEW ── */}
        <div className="food-hero-card" data-reveal="fadeUp">
          <div className="hero-glow-overlay" />

          <div className="food-hero-grid">
            {/* Left: Summary & Score */}
            <div>
              <div className="hero-eyebrow">
                OPERATOR {profile.username.toUpperCase()} // NUTRITION GOAL: {profile.current_phase.toUpperCase()}
              </div>
              <h1 className="hero-title">DAILY NUTRITION COMMAND CENTER</h1>

              <div className="hero-score-row">
                <div className="grade-badge">A+</div>
                <div>
                  <div className="grade-title">NUTRITION ADHERENCE SCORE: 96/100</div>
                  <div className="grade-sub">Anabolic Target: Hypertrophy &amp; Nitrogen Retention</div>
                </div>
              </div>

              <div className="hero-summary-box">
                <span className="summary-tag">⚡ NEURAL NUTRITION DIRECTIVE</span>
                <p className="summary-text">
                  &quot;You are on track with protein intake ({consumed.p}g / {goals.p}g) but currently below hydration targets. Adding 1 high-protein casein shake and 750ml water before sleep will maximize nocturnal muscle protein synthesis.&quot;
                </p>
              </div>

              <div className="hero-btn-group">
                <button className="hero-action-btn primary" onClick={() => openFoodLogModal('favorites')}>
                  ➕ LOG MEAL
                </button>
                <button className="hero-action-btn ghost" onClick={() => openFoodLogModal('search')}>
                  📷 SCAN FOOD
                </button>
                <button className="hero-action-btn ghost" onClick={() => handleAddWater(500)}>
                  💧 ADD +500ML WATER
                </button>
              </div>
            </div>

            {/* Right: Circular Progress Rings & Remaining Energy */}
            <div className="hero-macro-rings-col">
              <div className="main-cal-ring-box">
                <svg className="cal-ring-svg" viewBox="0 0 120 120">
                  <circle className="ring-bg" cx="60" cy="60" r="50" />
                  <circle
                    className="ring-fill green"
                    cx="60"
                    cy="60"
                    r="50"
                    strokeDasharray="314"
                    strokeDashoffset={314 - (314 * Math.min(consumed.cals, goals.cals)) / goals.cals}
                  />
                </svg>
                <div className="cal-ring-center">
                  <span className="ring-num">{consumed.cals}</span>
                  <span className="ring-sub">/ {goals.cals} KCAL</span>
                  <span className="ring-rem">{remainingCals} KCAL REMAINING</span>
                </div>
              </div>

              <div className="mini-rings-row">
                <div className="mini-ring-item">
                  <span className="mr-lbl">PROTEIN</span>
                  <span className="mr-val neon">{consumed.p}g / {goals.p}g</span>
                </div>
                <div className="mini-ring-item">
                  <span className="mr-lbl">CARBS</span>
                  <span className="mr-val blue">{consumed.c}g / {goals.c}g</span>
                </div>
                <div className="mini-ring-item">
                  <span className="mr-lbl">FATS</span>
                  <span className="mr-val">{consumed.f}g / {goals.f}g</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── 2. DAILY NUTRITION KPI CARDS (8 WIDGETS) ── */}
        <div className="kpi-grid-8" data-reveal="fadeUp">
          <div className="kpi-card">
            <span className="mc-icon">🔥</span>
            <div>
              <div className="mc-label">ENERGY CONSUMED</div>
              <div className="mc-value">{consumed.cals} / {goals.cals} kcal</div>
            </div>
          </div>

          <div className="kpi-card">
            <span className="mc-icon">🍗</span>
            <div>
              <div className="mc-label">PROTEIN INTAKE</div>
              <div className="mc-value">{consumed.p}g / {goals.p}g</div>
            </div>
          </div>

          <div className="kpi-card">
            <span className="mc-icon">🍚</span>
            <div>
              <div className="mc-label">CARBOHYDRATES</div>
              <div className="mc-value">{consumed.c}g / {goals.c}g</div>
            </div>
          </div>

          <div className="kpi-card">
            <span className="mc-icon">🥑</span>
            <div>
              <div className="mc-label">HEALTHY FATS</div>
              <div className="mc-value">{consumed.f}g / {goals.f}g</div>
            </div>
          </div>

          <div className="kpi-card">
            <span className="mc-icon">🥦</span>
            <div>
              <div className="mc-label">DIETARY FIBER</div>
              <div className="mc-value">32g / 38g</div>
            </div>
          </div>

          <div className="kpi-card">
            <span className="mc-icon">💧</span>
            <div>
              <div className="mc-label">HYDRATION STATUS</div>
              <div className="mc-value">{(waterMl / 1000).toFixed(2)}L / {(goals.waterMl / 1000).toFixed(1)}L</div>
            </div>
          </div>

          <div className="kpi-card">
            <span className="mc-icon">🫐</span>
            <div>
              <div className="mc-label">SUGAR INTAKE</div>
              <div className="mc-value">28g / 45g Max</div>
            </div>
          </div>

          <div className="kpi-card">
            <span className="mc-icon">⚖️</span>
            <div>
              <div className="mc-label">SODIUM / POTASSIUM</div>
              <div className="mc-value">2,100 / 3,400 mg</div>
            </div>
          </div>
        </div>

        {/* ── 3. MEAL TIMELINE & 6. HYDRATION / AI SIDEBAR ── */}
        <div className="content-grid-foodlog">
          {/* LEFT COLUMN: MEAL TIMELINE & LOGGED ITEMS */}
          <div className="left-timeline-col">
            <div className="card" data-reveal="fadeUp">
              <div className="card-header">
                <div>
                  <span className="card-title">Chronological Meal Timeline</span>
                  <span className="card-sub-hint">{todayLogs.length} Food Entries Logged Today</span>
                </div>
                <button className="schedule-btn-secondary" onClick={() => openFoodLogModal('favorites')}>
                  + ADD FOOD ITEM
                </button>
              </div>

              {/* Logged Meal Items List */}
              <div className="logged-items-list">
                {todayLogs.length === 0 ? (
                  <div className="empty-log-box">
                    <span className="empty-icon">🥗</span>
                    <div className="empty-title">NO MEALS LOGGED TODAY YET</div>
                    <p className="empty-sub">Click &quot;+ LOG MEAL&quot; above to log your breakfast, lunch, or post-workout nutrition.</p>
                    <button className="hero-action-btn primary" onClick={() => openFoodLogModal('favorites')} style={{ marginTop: '12px' }}>
                      ➕ LOG FIRST MEAL
                    </button>
                  </div>
                ) : (
                  todayLogs.map((item) => (
                    <div key={item.id} className="logged-item-card">
                      <div className="item-left">
                        <span className="meal-tag-pill">{item.meal_type.toUpperCase()}</span>
                        <div className="item-name">{item.food_name}</div>
                        <div className="item-time">Logged Today</div>
                      </div>

                      <div className="item-right-actions" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div className="item-macros-row">
                          <div className="macro-cell">
                            <span className="m-lbl">KCAL</span>
                            <span className="m-val">{item.cals}</span>
                          </div>
                          <div className="macro-cell">
                            <span className="m-lbl">PRO</span>
                            <span className="m-val neon">{item.protein}g</span>
                          </div>
                          <div className="macro-cell">
                            <span className="m-lbl">CARB</span>
                            <span className="m-val blue">{item.carbs}g</span>
                          </div>
                          <div className="macro-cell">
                            <span className="m-lbl">FAT</span>
                            <span className="m-val">{item.fats}g</span>
                          </div>
                        </div>

                        <button
                          className="unlog-btn"
                          title="Unlog / Remove this food entry"
                          onClick={() => handleUnlogItem(item.id, item.food_name, item.cals)}
                        >
                          🗑 UNLOG
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* 8. MICRONUTRIENT DASHBOARD */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Micronutrient &amp; Mineral Telemetry</span>
                <span className="card-badge">MICROS SYNCED</span>
              </div>

              <div className="micros-grid-2">
                {[
                  { name: 'Iron', val: '18 mg', pct: 90, status: 'Optimal' },
                  { name: 'Calcium', val: '1,200 mg', pct: 95, status: 'Optimal' },
                  { name: 'Magnesium', val: '410 mg', pct: 98, status: 'Elite' },
                  { name: 'Zinc', val: '15 mg', pct: 88, status: 'Optimal' },
                  { name: 'Vitamin D3', val: '2,500 IU', pct: 100, status: 'Optimal' },
                  { name: 'Vitamin C', val: '180 mg', pct: 100, status: 'Optimal' },
                  { name: 'Vitamin B12', val: '6.5 mcg', pct: 100, status: 'Optimal' },
                  { name: 'Omega-3 (EPA/DHA)', val: '2.4 g', pct: 92, status: 'Optimal' },
                ].map((m) => (
                  <div key={m.name} className="micro-box">
                    <div className="micro-top">
                      <span className="micro-name">{m.name}</span>
                      <span className="micro-val">{m.val} ({m.pct}%)</span>
                    </div>
                    <div className="micro-bar-track">
                      <div className="micro-bar-fill" style={{ width: `${m.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 10. NUTRITION & PERFORMANCE CORRELATION */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Nutrition &amp; Performance Correlation</span>
                <span className="card-badge">ANALYTICS ENGINE</span>
              </div>

              <div className="correlations-list">
                <div className="corr-item">
                  <span className="corr-icon">🏋️</span>
                  <div>
                    <div className="corr-title">Protein Intake vs Muscle Recovery</div>
                    <div className="corr-desc">Maintaining 200g protein daily correlates with <strong>+14% faster HRV recovery</strong> post-leg workout.</div>
                  </div>
                </div>

                <div className="corr-item">
                  <span className="corr-icon">⚡</span>
                  <div>
                    <div className="corr-title">Pre-Workout Carbs vs Power Output</div>
                    <div className="corr-desc">Consuming 55g fast carbs 60 mins pre-workout increased top-set Bench Press velocity by <strong>+0.06 m/s</strong>.</div>
                  </div>
                </div>

                <div className="corr-item">
                  <span className="corr-icon">😴</span>
                  <div>
                    <div className="corr-title">Dinner Timing vs Deep Sleep</div>
                    <div className="corr-desc">Finishing last meal 2.5+ hours prior to sleep improved deep sleep duration by <strong>+24 minutes</strong>.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: AI NUTRITION COACH & HYDRATION DASHBOARD */}
          <div className="right-sidebar-col">
            {/* 4. AI NUTRITION COACH */}
            <div className="card ai-coach-card" data-reveal="fadeUp">
              <div className="card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: 'var(--neon)', fontSize: '1.1rem' }}>⚡</span>
                  <span className="card-title">Neural AI Nutrition Coach</span>
                </div>
                <span className="ai-tag-live">● REAL-TIME</span>
              </div>

              <div className="ai-feed-list">
                <div className="ai-feed-item">
                  <span className="ai-feed-icon">💡</span>
                  <div>
                    <div className="ai-msg-title">PRE-BEDTIME PROTEIN DIRECTIVE</div>
                    <div className="ai-msg-text">Consume +35g slow-digesting protein (Casein/Greek Yogurt) to maintain positive nitrogen balance overnight.</div>
                  </div>
                </div>

                <div className="ai-feed-item">
                  <span className="ai-msg-icon">💧</span>
                  <div>
                    <div className="ai-msg-title">HYDRATION STATUS WARNING</div>
                    <div className="ai-msg-text">You are currently 750ml below your optimal 3.5L target. Drink 3 glasses of water before 10 PM.</div>
                  </div>
                </div>

                <div className="ai-feed-item">
                  <span className="ai-msg-icon">🥑</span>
                  <div>
                    <div className="ai-msg-title">FAT PROFILE OPTIMIZED</div>
                    <div className="ai-msg-text">Omega-3 to Omega-6 ratio is balanced today. Excellent anti-inflammatory state for cellular repair.</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 6. HYDRATION DASHBOARD & ONE-TAP BUTTONS */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Hydration &amp; Electrolyte Station</span>
                <span className="card-badge">ONE-TAP LOG</span>
              </div>

              <div className="hydration-box">
                <div className="hydr-top-row">
                  <span className="hydr-val">{(waterMl / 1000).toFixed(2)} L</span>
                  <span className="hydr-target">/ {(goals.waterMl / 1000).toFixed(1)} L TARGET</span>
                </div>

                <div className="hydr-bar-track">
                  <div
                    className="hydr-bar-fill"
                    style={{ width: `${Math.min(100, (waterMl / goals.waterMl) * 100)}%` }}
                  />
                </div>

                <div className="hydr-btn-grid" style={{ marginBottom: '8px' }}>
                  <button onClick={() => handleAddWater(250)}>+250 ml</button>
                  <button onClick={() => handleAddWater(500)}>+500 ml</button>
                  <button onClick={() => handleAddWater(750)}>+750 ml</button>
                  <button onClick={() => handleAddWater(1000)}>+1.0 L</button>
                </div>

                <div className="hydr-btn-grid">
                  <button className="unlog-water-btn" onClick={() => handleRemoveWater(250)}>-250 ml</button>
                  <button className="unlog-water-btn" onClick={() => handleRemoveWater(500)}>-500 ml</button>
                  <button className="unlog-water-btn reset" onClick={handleResetWater}>RESET WATER</button>
                </div>
              </div>
            </div>

            {/* 11. SMART AI MEAL SUGGESTIONS */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Smart AI Meal Suggestions</span>
                <span className="card-badge">RECOMMENDED</span>
              </div>

              <div className="smart-meals-list">
                <div className="smart-meal-card">
                  <div className="sm-top">
                    <span className="sm-title">Post-Workout Anabolic Shake</span>
                    <span className="sm-kcal">320 kcal</span>
                  </div>
                  <div className="sm-sub">45g Protein · 25g Carbs · 3 min Prep</div>
                  <button
                    className="schedule-btn-secondary"
                    style={{ marginTop: '8px', width: '100%' }}
                    onClick={() => handleLogItem('Anabolic Shake', 'Post-Workout', 320, 45, 25, 3)}
                  >
                    + QUICK LOG THIS SHAKE
                  </button>
                </div>

                <div className="smart-meal-card">
                  <div className="sm-top">
                    <span className="sm-title">Bedtime Casein &amp; Parfait</span>
                    <span className="sm-kcal">240 kcal</span>
                  </div>
                  <div className="sm-sub">35g Protein · 12g Carbs · 2 min Prep</div>
                  <button
                    className="schedule-btn-secondary"
                    style={{ marginTop: '8px', width: '100%' }}
                    onClick={() => handleLogItem('Casein Parfait', 'Snacks', 240, 35, 12, 2)}
                  >
                    + QUICK LOG PARFAIT
                  </button>
                </div>
              </div>
            </div>

            {/* 12. NUTRITION ACHIEVEMENTS */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Nutrition Achievements</span>
                <span className="card-badge">TROPHIES</span>
              </div>

              <div className="achievements-list">
                <div className="ach-item">
                  <span className="ach-icon">🏆</span>
                  <div>
                    <div className="ach-title">Protein Goal 30 Days Master</div>
                    <div className="ach-desc">Hit 200g protein 30 days unbroken</div>
                  </div>
                </div>

                <div className="ach-item">
                  <span className="ach-icon">💧</span>
                  <div>
                    <div className="ach-title">Perfect Hydration Champion</div>
                    <div className="ach-desc">Hit 3.5L water target 7 days in a row</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── 7. FOOD SEARCH & QUICK LOGGING MODAL ── */}
      {showLogModal && (
        <div className="modal-overlay" onClick={() => setShowLogModal(false)}>
          <div className="modal-content-box" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <span className="card-title">FITMIND AI // LOG NUTRITION ITEM</span>
                <h2 className="modal-title">Log Food Entry into Database</h2>
              </div>
              <button className="clear-search-btn" onClick={() => setShowLogModal(false)}>
                ✕
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="modal-tabs-row">
              <button
                className={`modal-tab-btn ${logTab === 'favorites' ? 'active' : ''}`}
                onClick={() => setLogTab('favorites')}
              >
                ⭐ FAVORITE FOODS
              </button>
              <button
                className={`modal-tab-btn ${logTab === 'custom' ? 'active' : ''}`}
                onClick={() => setLogTab('custom')}
              >
                ✏ CUSTOM ENTRY
              </button>
              <button
                className={`modal-tab-btn ${logTab === 'search' ? 'active' : ''}`}
                onClick={() => setLogTab('search')}
              >
                📷 AI SCAN &amp; SEARCH
              </button>
            </div>

            <div className="modal-body">
              {/* FAVORITES / QUICK TAP LOGGING */}
              {logTab === 'favorites' && (
                <div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                    <div>
                      <label style={{ fontSize: '0.58rem', fontFamily: 'var(--font-headline)', color: 'var(--on-surface-variant)', display: 'block', marginBottom: '4px' }}>TARGET MEAL CATEGORY</label>
                      <select value={mealType} onChange={(e) => setMealType(e.target.value)} className="modal-input" style={{ marginBottom: 0 }}>
                        <option>Breakfast</option>
                        <option>Lunch</option>
                        <option>Dinner</option>
                        <option>Pre-Workout</option>
                        <option>Post-Workout</option>
                        <option>Snacks</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '0.58rem', fontFamily: 'var(--font-headline)', color: 'var(--on-surface-variant)', display: 'block', marginBottom: '4px' }}>SEARCH FOOD DATABASE</label>
                      <input
                        className="modal-input"
                        style={{ marginBottom: 0 }}
                        placeholder="Search chicken, oats, eggs, whey..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="fav-foods-list">
                    {filteredFavorites.map((item) => (
                      <div key={item.name} className="fav-food-card">
                        <div>
                          <div className="fav-name">{item.name}</div>
                          <div className="fav-macros">
                            {item.cals} kcal · P: {item.p}g · C: {item.c}g · F: {item.f}g
                          </div>
                        </div>
                        <button
                          type="button"
                          className="schedule-btn-primary"
                          onClick={() => handleLogItem(item.name, mealType || item.category, item.cals, item.p, item.c, item.f)}
                        >
                          + LOG TO {mealType.toUpperCase()}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* CUSTOM MANUAL ENTRY FORM */}
              {logTab === 'custom' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleLogItem(
                      foodName || 'Custom Meal',
                      mealType,
                      Number(calsInput) || 0,
                      Number(pInput) || 0,
                      Number(cInput) || 0,
                      Number(fInput) || 0
                    );
                  }}
                  className="custom-form"
                >
                  <div className="form-grid-2">
                    <div className="input-group">
                      <label>MEAL CATEGORY</label>
                      <select value={mealType} onChange={(e) => setMealType(e.target.value)} className="modal-input">
                        <option>Breakfast</option>
                        <option>Lunch</option>
                        <option>Dinner</option>
                        <option>Pre-Workout</option>
                        <option>Post-Workout</option>
                        <option>Snacks</option>
                      </select>
                    </div>

                    <div className="input-group">
                      <label>FOOD / MEAL NAME</label>
                      <input
                        className="modal-input"
                        placeholder="e.g. Steak & Quinoa"
                        value={foodName}
                        onChange={(e) => setFoodName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="input-group">
                      <label>CALORIES (KCAL)</label>
                      <input
                        type="number"
                        className="modal-input"
                        placeholder="e.g. 450"
                        value={calsInput}
                        onChange={(e) => setCalsInput(e.target.value)}
                        required
                      />
                    </div>

                    <div className="input-group">
                      <label>PROTEIN (GRAMS)</label>
                      <input
                        type="number"
                        className="modal-input"
                        placeholder="e.g. 40"
                        value={pInput}
                        onChange={(e) => setPInput(e.target.value)}
                        required
                      />
                    </div>

                    <div className="input-group">
                      <label>CARBOHYDRATES (GRAMS)</label>
                      <input
                        type="number"
                        className="modal-input"
                        placeholder="e.g. 45"
                        value={cInput}
                        onChange={(e) => setCInput(e.target.value)}
                        required
                      />
                    </div>

                    <div className="input-group">
                      <label>FATS (GRAMS)</label>
                      <input
                        type="number"
                        className="modal-input"
                        placeholder="e.g. 12"
                        value={fInput}
                        onChange={(e) => setFInput(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div style={{ marginTop: '20px', textAlign: 'right' }}>
                    <button type="submit" className="hero-action-btn primary" style={{ width: '100%' }}>
                      ✓ SAVE ENTRY TO DATABASE
                    </button>
                  </div>
                </form>
              )}

              {/* AI VISION / SCAN LOGGING SIMULATOR */}
              {logTab === 'search' && (
                <div className="ai-vision-box">
                  <div className="camera-frame">
                    <span className="cam-icon">📷</span>
                    <div className="cam-txt">AI FOOD VISION &amp; BARCODE SCANNER</div>
                    <div className="cam-sub">Point camera at meal or scan food barcode</div>
                  </div>

                  <div style={{ marginTop: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <button
                      className="hero-action-btn primary"
                      onClick={() => handleLogItem('AI Scanned Meal (Salmon & Rice)', 'Lunch', 580, 48, 52, 14)}
                    >
                      📷 SIMULATE AI MEAL SCAN
                    </button>
                    <button
                      className="hero-action-btn secondary"
                      onClick={() => handleLogItem('Protein Bar (Scanned)', 'Snacks', 220, 20, 22, 7)}
                    >
                      ║▌║ SCAN BARCODE
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── STYLES ── */}
      <style jsx>{`
        .foodlog-page-root {
          padding-bottom: 60px;
        }

        .view-toggle-wrap {
          display: flex;
          background: var(--surface-high);
          padding: 2px;
          border: 1px solid rgba(223, 255, 0, 0.2);
        }

        .view-toggle-btn {
          background: none;
          border: none;
          color: var(--on-surface-variant);
          font-family: var(--font-headline);
          font-weight: 700;
          font-size: 0.62rem;
          letter-spacing: 0.1em;
          padding: 6px 12px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .view-toggle-btn.active {
          background: var(--neon);
          color: #0e0e0e;
        }

        .food-hero-card {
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

        .food-hero-grid {
          display: grid;
          grid-template-columns: 1.3fr 1fr;
          gap: 32px;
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
          color: #ffffff;
          margin-bottom: 16px;
        }

        .hero-score-row {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 16px;
        }

        .grade-badge {
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: 2rem;
          color: #0e0e0e;
          background: var(--neon);
          padding: 4px 16px;
          line-height: 1;
        }

        .grade-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.85rem; color: #ffffff; }
        .grade-sub { font-size: 0.68rem; color: var(--on-surface-variant); }

        .hero-summary-box {
          background: rgba(223, 255, 0, 0.05);
          border-left: 3px solid var(--neon);
          padding: 12px 16px;
          margin-bottom: 16px;
        }

        .summary-tag { display: block; font-family: var(--font-headline); font-size: 0.55rem; font-weight: 800; letter-spacing: 0.15em; color: var(--neon); margin-bottom: 4px; }
        .summary-text { font-size: 0.78rem; color: #ffffff; line-height: 1.45; }

        .hero-btn-group { display: flex; gap: 8px; flex-wrap: wrap; }

        .hero-action-btn {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.7rem;
          letter-spacing: 0.12em;
          padding: 10px 16px;
          border: none;
          cursor: pointer;
          transition: all 0.2s;
        }

        .hero-action-btn.primary { background: var(--neon); color: #0e0e0e; }
        .hero-action-btn.ghost { background: #09090d; border: 1px solid rgba(223, 255, 0, 0.3); color: var(--neon); }

        .hero-macro-rings-col {
          background: #06060a;
          border: 1px solid rgba(240, 240, 240, 0.1);
          padding: 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .main-cal-ring-box {
          position: relative;
          width: 140px;
          height: 140px;
          margin-bottom: 16px;
        }

        .cal-ring-svg { width: 100%; height: 100%; transform: rotate(-90deg); }
        .ring-bg { fill: none; stroke: rgba(240, 240, 240, 0.08); stroke-width: 8; }
        .ring-fill { fill: none; stroke-width: 8; stroke-linecap: round; transition: stroke-dashoffset 0.4s; }
        .ring-fill.green { stroke: var(--neon); }

        .cal-ring-center {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .ring-num { font-family: var(--font-headline); font-weight: 900; font-size: 1.6rem; color: #ffffff; line-height: 1; }
        .ring-sub { font-family: var(--font-headline); font-size: 0.58rem; color: var(--on-surface-variant); margin-top: 2px; }
        .ring-rem { font-family: var(--font-headline); font-size: 0.52rem; color: var(--neon); margin-top: 4px; }

        .mini-rings-row { display: flex; gap: 16px; width: 100%; justify-content: space-around; }
        .mini-ring-item { text-align: center; }
        .mr-lbl { font-family: var(--font-headline); font-size: 0.55rem; color: var(--on-surface-variant); }
        .mr-val { font-family: var(--font-headline); font-weight: 800; font-size: 0.8rem; color: #ffffff; display: block; }
        .mr-val.neon { color: var(--neon); }
        .mr-val.blue { color: #c8e8f1; }

        /* KPI GRID */
        .kpi-grid-8 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2px; margin-bottom: 2px; }
        .kpi-card { background: var(--surface-mid); padding: 14px 18px; display: flex; align-items: center; gap: 12px; }
        .mc-icon { font-size: 1.3rem; }
        .mc-label { font-family: var(--font-headline); font-size: 0.55rem; letter-spacing: 0.1em; color: var(--on-surface-variant); }
        .mc-value { font-family: var(--font-headline); font-weight: 800; font-size: 0.85rem; color: #ffffff; }

        /* 2-COLUMN GRID */
        .content-grid-foodlog { display: grid; grid-template-columns: 1fr 380px; gap: 2px; }
        .logged-items-list { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }

        .empty-log-box { text-align: center; padding: 40px 20px; background: #09090d; border: 1px dashed rgba(240, 240, 240, 0.1); }
        .empty-icon { font-size: 2.5rem; }
        .empty-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.9rem; color: #ffffff; margin-top: 8px; }
        .empty-sub { font-size: 0.75rem; color: var(--on-surface-variant); margin-top: 4px; }

        .logged-item-card { display: flex; justify-content: space-between; align-items: center; background: #09090d; border: 1px solid rgba(240, 240, 240, 0.08); padding: 14px 18px; }
        .meal-tag-pill { font-family: var(--font-headline); font-size: 0.52rem; color: var(--neon); background: rgba(223, 255, 0, 0.08); padding: 2px 6px; }
        .item-name { font-family: var(--font-headline); font-weight: 800; font-size: 0.9rem; color: #ffffff; margin-top: 2px; }
        .item-time { font-size: 0.65rem; color: var(--on-surface-variant); }

        .item-macros-row { display: flex; gap: 16px; text-align: right; }
        .macro-cell { display: flex; flex-direction: column; }
        .m-lbl { font-family: var(--font-headline); font-size: 0.52rem; color: var(--on-surface-variant); }
        .m-val { font-family: var(--font-headline); font-weight: 800; font-size: 0.88rem; color: #ffffff; }
        .m-val.neon { color: var(--neon); }
        .m-val.blue { color: #c8e8f1; }

        .unlog-btn {
          background: rgba(255, 85, 64, 0.08);
          border: 1px solid rgba(255, 85, 64, 0.3);
          color: #ff5540;
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.58rem;
          padding: 6px 12px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .unlog-btn:hover {
          background: #ff5540;
          color: #ffffff;
          box-shadow: 0 0 12px rgba(255, 85, 64, 0.4);
        }

        /* MICROS & CORRELATION */
        .micros-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 12px; }
        .micro-box { background: #09090d; border: 1px solid rgba(240, 240, 240, 0.08); padding: 10px 14px; }
        .micro-top { display: flex; justify-content: space-between; font-size: 0.7rem; color: #ffffff; margin-bottom: 6px; }
        .micro-bar-track { height: 4px; background: rgba(255, 255, 255, 0.05); }
        .micro-bar-fill { height: 100%; background: var(--neon); }

        .correlations-list { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
        .corr-item { display: flex; gap: 12px; background: #09090d; border: 1px solid rgba(240, 240, 240, 0.08); padding: 12px; }
        .corr-icon { font-size: 1.2rem; }
        .corr-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.78rem; color: #ffffff; }
        .corr-desc { font-size: 0.7rem; color: var(--on-surface-variant); margin-top: 2px; }

        /* AI COACH & HYDRATION SIDEBAR */
        .ai-feed-list { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
        .ai-feed-item { display: flex; gap: 10px; background: #09090d; border: 1px solid rgba(223, 255, 0, 0.15); padding: 12px; }
        .ai-feed-icon { font-size: 1.1rem; }
        .ai-msg-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.65rem; color: var(--neon); }
        .ai-msg-text { font-size: 0.72rem; color: #ffffff; margin-top: 2px; line-height: 1.4; }

        .hydration-box { background: #09090d; border: 1px solid rgba(240, 240, 240, 0.08); padding: 16px; margin-top: 12px; }
        .hydr-top-row { display: flex; justify-content: space-between; align-items: baseline; }
        .hydr-val { font-family: var(--font-headline); font-weight: 900; font-size: 1.5rem; color: #c8e8f1; }
        .hydr-target { font-family: var(--font-headline); font-size: 0.6rem; color: var(--on-surface-variant); }
        .hydr-bar-track { height: 8px; background: rgba(255, 255, 255, 0.05); margin: 10px 0 14px; }
        .hydr-bar-fill { height: 100%; background: #c8e8f1; }
        .hydr-btn-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
        .hydr-btn-grid button { background: #06060a; border: 1px solid rgba(240, 240, 240, 0.15); color: #ffffff; font-family: var(--font-headline); font-weight: 700; font-size: 0.65rem; padding: 8px 4px; cursor: pointer; }

        .unlog-water-btn {
          background: rgba(255, 85, 64, 0.08) !important;
          border: 1px solid rgba(255, 85, 64, 0.3) !important;
          color: #ff5540 !important;
          font-family: var(--font-headline) !important;
          font-weight: 700 !important;
          font-size: 0.62rem !important;
          padding: 6px 4px !important;
          cursor: pointer !important;
          transition: all 0.2s ease !important;
        }

        .unlog-water-btn:hover {
          background: #ff5540 !important;
          color: #ffffff !important;
        }

        .unlog-water-btn.reset {
          grid-column: span 2;
        }

        .smart-meals-list { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
        .smart-meal-card { background: #09090d; border: 1px solid rgba(240, 240, 240, 0.08); padding: 12px; }
        .sm-top { display: flex; justify-content: space-between; }
        .sm-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.78rem; color: #ffffff; }
        .sm-kcal { font-family: var(--font-headline); font-size: 0.7rem; color: var(--neon); }
        .sm-sub { font-size: 0.65rem; color: var(--on-surface-variant); margin-top: 2px; }

        .achievements-list { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
        .ach-item { display: flex; gap: 10px; background: #09090d; padding: 10px; border: 1px solid rgba(240, 240, 240, 0.08); }
        .ach-icon { font-size: 1.2rem; }
        .ach-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.75rem; color: #ffffff; }
        .ach-desc { font-size: 0.62rem; color: var(--on-surface-variant); }

        /* MODAL */
        .modal-overlay { position: fixed; inset: 0; z-index: 9999; background: rgba(6, 6, 10, 0.88); backdrop-filter: blur(10px); display: flex; align-items: center; justify-content: center; padding: 20px; }
        .modal-content-box { background: #0e0e14; border: 1px solid var(--neon); width: 100%; max-width: 600px; padding: 28px; box-shadow: 0 0 50px rgba(223, 255, 0, 0.12); }
        .modal-title { font-family: var(--font-headline); font-weight: 900; font-size: 1.2rem; color: #ffffff; }
        .modal-tabs-row { display: flex; gap: 8px; margin: 16px 0; border-bottom: 1px solid rgba(240, 240, 240, 0.1); padding-bottom: 8px; }
        .modal-tab-btn { background: none; border: none; color: var(--on-surface-variant); font-family: var(--font-headline); font-weight: 700; font-size: 0.65rem; padding: 6px 12px; cursor: pointer; }
        .modal-tab-btn.active { color: var(--neon); border-bottom: 2px solid var(--neon); }

        .modal-input { width: 100%; background: #06060a; border: 1px solid rgba(240, 240, 240, 0.15); color: #ffffff; padding: 10px 14px; font-family: var(--font-headline); font-size: 0.8rem; outline: none; margin-bottom: 12px; }
        .fav-foods-list { display: flex; flex-direction: column; gap: 6px; max-height: 260px; overflow-y: auto; }
        .fav-food-card { display: flex; justify-content: space-between; align-items: center; background: #06060a; padding: 10px 14px; border: 1px solid rgba(240, 240, 240, 0.08); }
        .fav-name { font-family: var(--font-headline); font-weight: 800; font-size: 0.8rem; color: #ffffff; }
        .fav-macros { font-size: 0.65rem; color: var(--on-surface-variant); }

        .form-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .input-group label { display: block; font-family: var(--font-headline); font-size: 0.58rem; color: var(--on-surface-variant); margin-bottom: 4px; }

        .ai-vision-box { text-align: center; padding: 20px; }
        .camera-frame { background: #06060a; border: 2px dashed var(--neon); padding: 30px; }
        .cam-icon { font-size: 2.5rem; }
        .cam-txt { font-family: var(--font-headline); font-weight: 800; font-size: 0.9rem; color: #ffffff; margin-top: 6px; }
        .cam-sub { font-size: 0.7rem; color: var(--on-surface-variant); }

        @media (max-width: 1200px) {
          .food-hero-grid { grid-template-columns: 1fr; }
          .kpi-grid-8 { grid-template-columns: repeat(2, 1fr); }
          .content-grid-foodlog { grid-template-columns: 1fr; }
        }

        @media (max-width: 768px) {
          .kpi-grid-8 { grid-template-columns: 1fr; }
          .form-grid-2 { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
