'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useUser } from '../context/UserContext';

// Types for Progress Dashboard
type TimeFilter = 'week' | 'month' | 'quarter' | 'year' | 'all';
type MetricView = 'volume' | 'strength' | 'frequency' | 'recovery' | 'weight';

interface ProgressKpi {
  id: string;
  label: string;
  value: string;
  unit: string;
  change: string;
  isUp: boolean;
  comparison: string;
  sparkline: number[];
}

interface GoalItem {
  id: string;
  title: string;
  current: string;
  target: string;
  progressPct: number;
  estCompletion: string;
  icon: string;
}

interface Achievement {
  id: string;
  title: string;
  desc: string;
  icon: string;
  unlocked: boolean;
  progress: string;
}

export default function ProgressPage() {
  const { profile, statsHistory, loading } = useUser();

  // State Management
  const [timeRange, setTimeRange] = useState<TimeFilter>('month');
  const [metricCategory, setMetricCategory] = useState<MetricView>('volume');
  const [compareMode, setCompareMode] = useState<boolean>(false);
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);

  const currentWeight = statsHistory[0]?.weight || profile?.body_weight || 78.5;
  const currentFat = statsHistory[0]?.fat_percentage || profile?.body_fat || 14.2;

  // Chart Data Generator based on timeRange
  const chartData = useMemo(() => {
    if (timeRange === 'week') {
      return [
        { label: 'Mon', volume: 4.2, strength: 82, recovery: 88, weight: currentWeight + 0.4 },
        { label: 'Tue', volume: 5.1, strength: 85, recovery: 85, weight: currentWeight + 0.3 },
        { label: 'Wed', volume: 1.8, strength: 78, recovery: 94, weight: currentWeight + 0.2 },
        { label: 'Thu', volume: 6.0, strength: 89, recovery: 86, weight: currentWeight + 0.1 },
        { label: 'Fri', volume: 5.5, strength: 87, recovery: 90, weight: currentWeight },
        { label: 'Sat', volume: 6.8, strength: 94, recovery: 88, weight: currentWeight - 0.1 },
        { label: 'Sun', volume: 0.0, strength: 90, recovery: 96, weight: currentWeight - 0.2 },
      ];
    } else if (timeRange === 'month') {
      return [
        { label: 'W1', volume: 22.4, strength: 80, recovery: 85, weight: currentWeight + 1.2 },
        { label: 'W2', volume: 24.8, strength: 84, recovery: 88, weight: currentWeight + 0.8 },
        { label: 'W3', volume: 26.1, strength: 88, recovery: 84, weight: currentWeight + 0.4 },
        { label: 'W4 (Current)', volume: 28.5, strength: 94, recovery: 92, weight: currentWeight },
      ];
    } else {
      return [
        { label: 'Jan', volume: 75, strength: 72, recovery: 80, weight: currentWeight + 3.0 },
        { label: 'Feb', volume: 82, strength: 78, recovery: 82, weight: currentWeight + 2.2 },
        { label: 'Mar', volume: 88, strength: 82, recovery: 86, weight: currentWeight + 1.5 },
        { label: 'Apr', volume: 94, strength: 86, recovery: 85, weight: currentWeight + 1.0 },
        { label: 'May', volume: 98, strength: 90, recovery: 89, weight: currentWeight + 0.5 },
        { label: 'Jun', volume: 104, strength: 95, recovery: 92, weight: currentWeight },
      ];
    }
  }, [timeRange, currentWeight]);

  // KPI Metric Cards
  const kpis: ProgressKpi[] = [
    { id: 'k1', label: 'OVERALL PERFORMANCE SCORE', value: '94', unit: '/100', change: '+6.4%', isUp: true, comparison: 'vs last cycle', sparkline: [70, 75, 82, 88, 94] },
    { id: 'k2', label: 'WEEKLY TRAINING WORKLOAD', value: '6.8', unit: 'TONS', change: '+14.2%', isUp: true, comparison: 'vs last week', sparkline: [4.8, 5.2, 5.8, 6.2, 6.8] },
    { id: 'k3', label: 'RECOVERY INDEX (HRV)', value: '92', unit: 'HRV', change: '+4.1%', isUp: true, comparison: 'vs 7-day avg', sparkline: [82, 85, 84, 89, 92] },
    { id: 'k4', label: 'CONSISTENCY ADHERENCE', value: '98', unit: '%', change: '+2.0%', isUp: true, comparison: '14-day streak', sparkline: [90, 92, 95, 96, 98] },
    { id: 'k5', label: 'STRENGTH RATING', value: '95', unit: 'PTS', change: '+8.2%', isUp: true, comparison: 'vs baseline', sparkline: [80, 84, 88, 91, 95] },
    { id: 'k6', label: 'HYPERTROPHY STIMULUS', value: '92', unit: 'PTS', change: '+5.5%', isUp: true, comparison: 'optimal load', sparkline: [78, 82, 86, 90, 92] },
    { id: 'k7', label: 'NUTRITION ADHERENCE', value: '96', unit: '%', change: '+1.5%', isUp: true, comparison: '200g Protein', sparkline: [88, 90, 92, 94, 96] },
    { id: 'k8', label: 'BODY FAT REDUCTION', value: `${currentFat}%`, unit: 'BF', change: '-0.8%', isUp: true, comparison: 'down 0.8% BF', sparkline: [15.5, 15.1, 14.8, 14.5, currentFat] },
  ];

  // Goals List
  const goals: GoalItem[] = [
    { id: 'g1', title: 'Target Body Weight Goal', current: `${currentWeight} kg`, target: '74.0 kg', progressPct: 85, estCompletion: 'Est: Aug 04', icon: '⚖️' },
    { id: 'g2', title: 'Target Body Fat %', current: `${currentFat}%`, target: '12.0%', progressPct: 72, estCompletion: 'Est: Aug 18', icon: '📉' },
    { id: 'g3', title: 'Barbell Deadlift Target', current: '240 kg', target: '250 kg', progressPct: 92, estCompletion: 'Est: 14 Days', icon: '🏋️' },
    { id: 'g4', title: 'Weekly Workout Target', current: '6 / 6', target: '6 Sessions', progressPct: 100, estCompletion: 'Achieved Today', icon: '⏱️' },
  ];

  // Achievements List
  const achievements: Achievement[] = [
    { id: 'a1', title: '100 WORKOUTS CLUB', desc: 'Completed 100 recorded protocols', icon: '🏆', unlocked: true, progress: '100 / 100' },
    { id: 'a2', title: '30-DAY STREAK MASTER', desc: '30 consecutive days unbroken discipline', icon: '🔥', unlocked: true, progress: '30 / 30' },
    { id: 'a3', title: 'RECOVERY EXPERT', desc: 'Maintained 90+ HRV for 7 straight days', icon: '🧊', unlocked: true, progress: '7 / 7 Days' },
    { id: 'a4', title: 'VOLUME KING', desc: 'Moved 100+ Tons of cumulative load', icon: '👑', unlocked: true, progress: '142 Tons' },
    { id: 'a5', title: 'PR HUNTER', desc: 'Broke 5 personal records in a month', icon: '🎯', unlocked: false, progress: '4 / 5 PRs' },
  ];

  if (loading) return <div className="page-inner" style={{ color: 'var(--neon)' }}>INITIALIZING PERFORMANCE DASHBOARD...</div>;
  if (!profile) return <div className="page-inner">NO OPERATOR PROFILE FOUND.</div>;

  return (
    <div className="progress-dashboard-root">
      {/* ── TOPBAR ── */}
      <div className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className="topbar-title">FitMind AI // Telemetry Performance Report</span>
          <span className="ai-tag-live">● TELEMETRY ONLINE</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Time Range Selector */}
          <div className="view-toggle-wrap">
            {(['week', 'month', 'quarter', 'year', 'all'] as const).map((r) => (
              <button
                key={r}
                className={`view-toggle-btn ${timeRange === r ? 'active' : ''}`}
                onClick={() => setTimeRange(r)}
              >
                {r.toUpperCase()}
              </button>
            ))}
          </div>

          <button className="schedule-btn-secondary" onClick={() => setCompareMode(!compareMode)}>
            {compareMode ? '✓ COMPARING' : '⚖️ COMPARE PERIODS'}
          </button>
        </div>
      </div>

      <div className="page-inner">
        {/* ── 1. HERO PERFORMANCE OVERVIEW ── */}
        <div className="progress-hero-card" data-reveal="fadeUp">
          <div className="hero-glow-bg" />

          <div className="progress-hero-grid">
            {/* Left: Overall Grade & Phase */}
            <div>
              <div className="hero-eyebrow">
                FITMIND AI // PERFORMANCE CYCLE: ALPHA-9 · PHASE: {profile.current_phase.toUpperCase()}
              </div>
              <h1 className="hero-title">ELITE OPERATOR TELEMETRY REPORT</h1>
              
              <div className="hero-grade-row">
                <div className="grade-badge">A+</div>
                <div>
                  <div className="grade-title">EXCEPTIONAL ADAPTATION RATE</div>
                  <div className="grade-sub">Top 2.4% Across FitMind Athlete Cohort</div>
                </div>
              </div>

              <div className="hero-summary-box">
                <span className="summary-tag">⚡ NEURAL DIRECTIVE & FORECAST</span>
                <p className="summary-text">
                  &quot;Your strength output has increased by <strong style={{ color: 'var(--neon)' }}>8.2%</strong> over the past month while recovery remains high ({statsHistory[0]?.hrv_score || 92} HRV). Maintaining your current load trajectory predicts a new <strong style={{ color: 'var(--neon)' }}>250kg Deadlift PR</strong> within 14 days.&quot;
                </p>
              </div>
            </div>

            {/* Right: Key Telemetry Scores */}
            <div className="hero-telemetry-scores">
              <div className="telemetry-stat-box">
                <span className="tel-lbl">OVERALL FITNESS SCORE</span>
                <span className="tel-val neon">94 <span style={{ fontSize: '1rem' }}>/ 100</span></span>
                <span className="tel-trend">↑ +6.4% vs last month</span>
              </div>

              <div className="telemetry-stat-box">
                <span className="tel-lbl">WEEKLY PROGRESS RATE</span>
                <span className="tel-val">+14.2%</span>
                <span className="tel-trend">↑ Peak Volume Hit</span>
              </div>

              <div className="telemetry-stat-box">
                <span className="tel-lbl">STREAK ADHERENCE</span>
                <span className="tel-val blue">{profile.active_streak} DAYS</span>
                <span className="tel-trend">↑ Unbroken Discipline</span>
              </div>

              <div className="telemetry-stat-box">
                <span className="tel-lbl">READINESS SCORE</span>
                <span className="tel-val">96%</span>
                <span className="tel-trend">↑ High HRV Recovery</span>
              </div>

              <div style={{ gridColumn: 'span 2', display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button className="hero-action-btn primary" style={{ flex: 1 }}>
                  📊 VIEW DETAILED PDF REPORT
                </button>
                <button className="hero-action-btn ghost" onClick={() => window.print()}>
                  📥 EXPORT METRICS
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── 2. PERFORMANCE KPI WIDGETS (8 KPI CARDS) ── */}
        <div className="kpi-grid-8" data-reveal="fadeUp">
          {kpis.map((kpi) => (
            <div key={kpi.id} className="kpi-card">
              <div className="kpi-top">
                <span className="kpi-label">{kpi.label}</span>
                <span className={`kpi-change ${kpi.isUp ? 'up' : 'down'}`}>{kpi.change}</span>
              </div>

              <div className="kpi-mid">
                <span className="kpi-val">{kpi.value}</span>
                <span className="kpi-unit">{kpi.unit}</span>
              </div>

              <div className="kpi-bottom">
                <span className="kpi-comp">{kpi.comparison}</span>
                {/* SVG Sparkline */}
                <svg className="kpi-sparkline" viewBox="0 0 60 16">
                  <polyline
                    fill="none"
                    stroke="var(--neon)"
                    strokeWidth="2"
                    points={kpi.sparkline.map((val, i) => `${i * 14},${16 - (val / 100) * 14}`).join(' ')}
                  />
                </svg>
              </div>
            </div>
          ))}
        </div>

        {/* ── 3. INTERACTIVE PROGRESS TELEMETRY CHARTS ── */}
        <div className="card chart-card" data-reveal="fadeUp">
          <div className="card-header">
            <div>
              <span className="card-title">Interactive Telemetry & Adaptation Analytics</span>
              <span className="card-sub-hint">Hover bars to inspect exact metrics for date ranges</span>
            </div>

            {/* Metric Category Tabs */}
            <div className="filter-chips">
              {(['volume', 'strength', 'frequency', 'recovery', 'weight'] as const).map((cat) => (
                <button
                  key={cat}
                  className={`filter-chip ${metricCategory === cat ? 'active' : ''}`}
                  onClick={() => setMetricCategory(cat)}
                >
                  ⚡ {cat.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Interactive Chart */}
          <div className="interactive-chart-container">
            <div className="chart-y-axis">
              <span>100</span>
              <span>75</span>
              <span>50</span>
              <span>25</span>
              <span>0</span>
            </div>

            <div className="chart-bars-row">
              {chartData.map((item, idx) => {
                let barVal = item.volume * 10;
                let unit = 'Tons';
                if (metricCategory === 'strength') { barVal = item.strength; unit = 'Pts'; }
                if (metricCategory === 'recovery') { barVal = item.recovery; unit = 'HRV'; }
                if (metricCategory === 'weight') { barVal = item.weight; unit = 'kg'; }

                const isHovered = hoveredBarIndex === idx;

                return (
                  <div
                    key={item.label}
                    className="chart-bar-col"
                    onMouseEnter={() => setHoveredBarIndex(idx)}
                    onMouseLeave={() => setHoveredBarIndex(null)}
                  >
                    {/* Tooltip */}
                    {isHovered && (
                      <div className="chart-tooltip">
                        <div className="tt-label">{item.label}</div>
                        <div className="tt-val">{metricCategory.toUpperCase()}: {barVal.toFixed(1)} {unit}</div>
                      </div>
                    )}

                    <div className="bar-track">
                      <div
                        className={`bar-fill ${metricCategory}`}
                        style={{ height: `${Math.min(100, Math.max(10, barVal))}%` }}
                      />
                    </div>

                    <span className="chart-x-label">{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── MAIN 2-COLUMN DASHBOARD GRID ── */}
        <div className="content-grid-progress">
          {/* LEFT COLUMN: GOALS, MUSCLE ANALYSIS & TIMELINE */}
          <div className="left-prog-col">
            {/* 5. GOAL TRACKING SECTION */}
            <div className="card" data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Goal Tracking & Target Predictions</span>
                <span className="card-badge">ESTIMATED COMPLETIONS</span>
              </div>

              <div className="goals-grid-2">
                {goals.map((g) => (
                  <div key={g.id} className="goal-card">
                    <div className="goal-header-row">
                      <span className="goal-icon">{g.icon}</span>
                      <div>
                        <div className="goal-title">{g.title}</div>
                        <div className="goal-sub">{g.current} → <strong>{g.target}</strong></div>
                      </div>
                    </div>

                    <div className="goal-progress-wrap">
                      <div className="goal-bar-track">
                        <div className="goal-bar-fill" style={{ width: `${g.progressPct}%` }} />
                      </div>
                      <div className="goal-pct-row">
                        <span>{g.progressPct}% Achieved</span>
                        <span className="goal-est">{g.estCompletion}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 7. MUSCLE GROUP TRAINING DISTRIBUTION */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Muscle Group Volume Distribution</span>
                <span className="card-badge">WORKLOAD BALANCE</span>
              </div>

              <div className="muscle-dist-list">
                {[
                  { name: 'CHEST (Pectorals)', pct: 28, sets: 18, status: 'Optimal', color: '#dfff00' },
                  { name: 'BACK (Lats & Rhomboids)', pct: 26, sets: 16, status: 'Optimal', color: '#c8e8f1' },
                  { name: 'LEGS (Quads & Hams)', pct: 24, sets: 15, status: 'Optimal', color: '#ffb4a8' },
                  { name: 'SHOULDERS (Deltoids)', pct: 14, sets: 10, status: 'Balanced', color: '#88f0bc' },
                  { name: 'ARMS (Biceps & Triceps)', pct: 8, sets: 8, status: 'Accessory', color: '#d0b0ff' },
                ].map((m) => (
                  <div key={m.name} className="muscle-item">
                    <div className="muscle-header-row">
                      <span className="m-name">{m.name}</span>
                      <span className="m-sets">{m.sets} Sets ({m.pct}%)</span>
                    </div>
                    <div className="m-bar-track">
                      <div className="m-bar-fill" style={{ width: `${m.pct}%`, background: m.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 8. PROGRESS TIMELINE */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Chronological Progress Timeline</span>
                <span className="card-badge">MILESTONES LOG</span>
              </div>

              <div className="timeline-events-list">
                {[
                  { date: 'Today', title: 'Active Streak Hit 14 Unbroken Days', type: 'streak', desc: 'Discipline rate maintained at 98%.' },
                  { date: 'Oct 15', title: 'New PR: Bench Press 115 KG × 5', type: 'pr', desc: 'Velocity reached 0.48 m/s.' },
                  { date: 'Oct 10', title: 'Body Fat Reduced to 14.2%', type: 'body', desc: 'Dropped 0.8% BF over 2 weeks.' },
                  { date: 'Oct 04', title: 'Peak Workload Volume: 6.8 Tons Moved', type: 'volume', desc: 'Highest weekly tonnage recorded.' },
                ].map((t, i) => (
                  <div key={i} className="timeline-ev-row">
                    <div className="ev-date-box">{t.date}</div>
                    <div className="ev-line-node">
                      <div className={`ev-dot ${t.type}`} />
                      <div className="ev-line" />
                    </div>
                    <div className="ev-content-box">
                      <div className="ev-title">{t.title}</div>
                      <div className="ev-desc">{t.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: AI INSIGHTS, PREDICTIONS & ACHIEVEMENTS */}
          <div className="right-prog-col">
            {/* 6. AI PERFORMANCE INSIGHTS PANEL */}
            <div className="card ai-insights-card" data-reveal="fadeUp">
              <div className="card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: 'var(--neon)', fontSize: '1.1rem' }}>⚡</span>
                  <span className="card-title">Neural AI Trend Insights</span>
                </div>
                <span className="ai-tag-live">● REAL-TIME</span>
              </div>

              <div className="ai-insight-list">
                <div className="ai-insight-item">
                  <div className="ai-ins-top">
                    <span className="ai-ins-tag">💡 RECOVERY ADAPTATION</span>
                    <span className="ai-conf">96% CONFIDENCE</span>
                  </div>
                  <div className="ai-ins-body">
                    &quot;Recovery index has improved <strong style={{ color: 'var(--neon)' }}>12%</strong> since increasing daily sleep duration to 8.2 hours.&quot;
                  </div>
                </div>

                <div className="ai-insight-item">
                  <div className="ai-ins-top">
                    <span className="ai-ins-tag">⚠️ VOLUME PLATEAU ALERT</span>
                    <span className="ai-conf">89% CONFIDENCE</span>
                  </div>
                  <div className="ai-ins-body">
                    &quot;Chest training volume has plateaued over the last 3 weeks. Recommend introducing 3s eccentric pauses.&quot;
                  </div>
                </div>

                <div className="ai-insight-item">
                  <div className="ai-ins-top">
                    <span className="ai-ins-tag">🎯 STRENGTH FORECAST</span>
                    <span className="ai-conf">98% CONFIDENCE</span>
                  </div>
                  <div className="ai-ins-body">
                    &quot;Your current consistency trajectory predicts a new <strong style={{ color: 'var(--neon)' }}>250kg Deadlift PR</strong> next week.&quot;
                  </div>
                </div>
              </div>
            </div>

            {/* 10. AI PREDICTIVE ANALYTICS */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Predictive AI Analytics</span>
                <span className="card-badge">FORECAST ENGINE</span>
              </div>

              <div className="predictive-list">
                <div className="predict-box">
                  <span className="pred-lbl">NEXT ESTIMATED PR DATE</span>
                  <span className="pred-val neon">In 14 Days (Aug 01)</span>
                </div>
                <div className="predict-box">
                  <span className="pred-lbl">EST TARGET WEIGHT DATE</span>
                  <span className="pred-val">24 Days Remaining</span>
                </div>
                <div className="predict-box">
                  <span className="pred-lbl">PLATEAU RISK ASSESSMENT</span>
                  <span className="pred-val green">LOW (5% Risk)</span>
                </div>
                <div className="predict-box">
                  <span className="pred-lbl">INJURY RISK INDICATOR</span>
                  <span className="pred-val green">MINIMAL (2% Risk)</span>
                </div>
              </div>
            </div>

            {/* 11. ACHIEVEMENTS & BADGES SYSTEM */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Operator Badges & Trophies</span>
                <span className="card-badge">ACHIEVEMENTS</span>
              </div>

              <div className="achievements-list">
                {achievements.map((ach) => (
                  <div key={ach.id} className={`ach-card ${ach.unlocked ? 'unlocked' : 'locked'}`}>
                    <span className="ach-icon">{ach.icon}</span>
                    <div className="ach-info">
                      <div className="ach-title">{ach.title}</div>
                      <div className="ach-desc">{ach.desc}</div>
                    </div>
                    <span className="ach-prog">{ach.progress}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 12. AI ACTIONABLE RECOMMENDATIONS */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Actionable AI Recommendations</span>
                <span className="card-badge">NEXT STEPS</span>
              </div>

              <div className="recommendations-list">
                <div className="rec-item">
                  <span className="rec-bullet">▶</span>
                  <div>
                    <div className="rec-title">Increase Pulling Volume (+2 Sets)</div>
                    <div className="rec-why">Why: To maintain optimal structural balance with heavy bench volume.</div>
                  </div>
                </div>

                <div className="rec-item">
                  <span className="rec-bullet">▶</span>
                  <div>
                    <div className="rec-title">Prioritize 8+ Hours Sleep This Weekend</div>
                    <div className="rec-why">Why: To supercharge CNS recovery before upcoming Deadlift PR attempt.</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── STYLES ── */}
      <style jsx>{`
        .progress-dashboard-root {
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

        .progress-hero-card {
          position: relative;
          background: #09090d;
          border: 1px solid rgba(223, 255, 0, 0.25);
          padding: 32px;
          margin-bottom: 2px;
          overflow: hidden;
        }

        .hero-glow-bg {
          position: absolute;
          top: -100px;
          right: -100px;
          width: 400px;
          height: 400px;
          background: radial-gradient(circle, rgba(223, 255, 0, 0.12) 0%, transparent 70%);
          pointer-events: none;
        }

        .progress-hero-grid {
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

        .hero-grade-row {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 16px;
        }

        .grade-badge {
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: 2.2rem;
          color: #0e0e0e;
          background: var(--neon);
          padding: 4px 16px;
          line-height: 1;
          border-radius: 2px;
          box-shadow: 0 0 20px rgba(223, 255, 0, 0.3);
        }

        .grade-title {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.85rem;
          color: #ffffff;
        }

        .grade-sub {
          font-size: 0.7rem;
          color: var(--on-surface-variant);
        }

        .hero-summary-box {
          background: rgba(223, 255, 0, 0.05);
          border-left: 3px solid var(--neon);
          padding: 14px 18px;
        }

        .summary-tag {
          display: block;
          font-family: var(--font-headline);
          font-size: 0.58rem;
          font-weight: 800;
          letter-spacing: 0.15em;
          color: var(--neon);
          margin-bottom: 4px;
        }

        .summary-text {
          font-size: 0.8rem;
          color: #ffffff;
          line-height: 1.5;
        }

        .hero-action-btn {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.7rem;
          letter-spacing: 0.12em;
          padding: 12px 18px;
          text-align: center;
          cursor: pointer;
          border: none;
          transition: all 0.2s ease;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .hero-action-btn.primary {
          background: var(--neon);
          color: #0e0e0e;
          box-shadow: 0 0 15px rgba(223, 255, 0, 0.25);
        }

        .hero-action-btn.primary:hover {
          background: #eaff4d;
          box-shadow: 0 0 25px rgba(223, 255, 0, 0.45);
          transform: translateY(-1px);
        }

        .hero-action-btn.ghost {
          background: #09090d;
          border: 1px solid rgba(223, 255, 0, 0.3);
          color: var(--neon);
        }

        .hero-action-btn.ghost:hover {
          border-color: var(--neon);
          background: rgba(223, 255, 0, 0.08);
          transform: translateY(-1px);
        }

        .hero-telemetry-scores {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          background: #06060a;
          border: 1px solid rgba(240, 240, 240, 0.1);
          padding: 20px;
        }

        .telemetry-stat-box {
          display: flex;
          flex-direction: column;
        }

        .tel-lbl {
          font-family: var(--font-headline);
          font-size: 0.55rem;
          letter-spacing: 0.1em;
          color: var(--on-surface-variant);
        }

        .tel-val {
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: 1.4rem;
          color: #ffffff;
        }

        .tel-val.neon { color: var(--neon); }
        .tel-val.blue { color: #c8e8f1; }

        .tel-trend {
          font-size: 0.62rem;
          color: var(--neon);
        }

        /* 8 KPI GRID */
        .kpi-grid-8 {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 2px;
          margin-bottom: 2px;
        }

        .kpi-card {
          background: var(--surface-mid);
          padding: 18px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          height: 110px;
          transition: background 0.2s;
        }

        .kpi-card:hover {
          background: var(--surface-high);
        }

        .kpi-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .kpi-label {
          font-family: var(--font-headline);
          font-size: 0.55rem;
          letter-spacing: 0.1em;
          color: var(--on-surface-variant);
        }

        .kpi-change.up {
          font-family: var(--font-headline);
          font-size: 0.62rem;
          font-weight: 800;
          color: var(--neon);
        }

        .kpi-mid {
          display: flex;
          align-items: baseline;
          gap: 4px;
        }

        .kpi-val {
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: 1.6rem;
          color: #ffffff;
          line-height: 1;
        }

        .kpi-unit {
          font-family: var(--font-headline);
          font-size: 0.65rem;
          color: var(--on-surface-variant);
        }

        .kpi-bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .kpi-comp {
          font-size: 0.6rem;
          color: var(--on-surface-variant);
        }

        .kpi-sparkline {
          width: 50px;
          height: 14px;
        }

        /* INTERACTIVE CHART */
        .chart-card {
          margin-bottom: 2px;
        }

        .filter-chips {
          display: flex;
          gap: 6px;
        }

        .filter-chip {
          background: #09090d;
          border: 1px solid rgba(240, 240, 240, 0.1);
          color: var(--on-surface-variant);
          font-family: var(--font-headline);
          font-weight: 700;
          font-size: 0.58rem;
          padding: 6px 12px;
          cursor: pointer;
        }

        .filter-chip.active {
          border-color: var(--neon);
          color: var(--neon);
          background: rgba(223, 255, 0, 0.08);
        }

        .interactive-chart-container {
          display: grid;
          grid-template-columns: 40px 1fr;
          gap: 16px;
          height: 220px;
          margin-top: 20px;
          padding: 10px 0;
        }

        .chart-y-axis {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          font-family: var(--font-headline);
          font-size: 0.6rem;
          color: var(--on-surface-variant);
          text-align: right;
        }

        .chart-bars-row {
          display: flex;
          align-items: flex-end;
          gap: 16px;
          border-bottom: 1px solid rgba(240, 240, 240, 0.1);
          padding-bottom: 6px;
        }

        .chart-bar-col {
          position: relative;
          flex: 1;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          align-items: center;
          cursor: pointer;
        }

        .bar-track {
          width: 100%;
          max-width: 40px;
          height: 100%;
          background: rgba(255, 255, 255, 0.03);
          display: flex;
          align-items: flex-end;
          overflow: hidden;
        }

        .bar-fill {
          width: 100%;
          background: var(--neon);
          transition: height 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .bar-fill.strength { background: #c8e8f1; }
        .bar-fill.recovery { background: #88f0bc; }
        .bar-fill.weight { background: #ffb4a8; }

        .chart-x-label {
          font-family: var(--font-headline);
          font-size: 0.6rem;
          color: var(--on-surface-variant);
          margin-top: 8px;
        }

        .chart-tooltip {
          position: absolute;
          top: -45px;
          background: #000000;
          border: 1px solid var(--neon);
          color: #ffffff;
          padding: 6px 10px;
          font-family: var(--font-headline);
          font-size: 0.65rem;
          white-space: nowrap;
          z-index: 10;
          box-shadow: 0 0 15px rgba(223, 255, 0, 0.2);
        }

        /* 2-COLUMN DASHBOARD */
        .content-grid-progress {
          display: grid;
          grid-template-columns: 1fr 380px;
          gap: 2px;
        }

        .goals-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-top: 12px;
        }

        .goal-card {
          background: #09090d;
          border: 1px solid rgba(240, 240, 240, 0.08);
          padding: 14px;
        }

        .goal-header-row {
          display: flex;
          gap: 10px;
          margin-bottom: 12px;
        }

        .goal-icon { font-size: 1.2rem; }
        .goal-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.78rem; color: #ffffff; }
        .goal-sub { font-size: 0.68rem; color: var(--on-surface-variant); }

        .goal-bar-track {
          height: 6px;
          background: rgba(255, 255, 255, 0.05);
          margin-bottom: 6px;
        }

        .goal-bar-fill {
          height: 100%;
          background: var(--neon);
        }

        .goal-pct-row {
          display: flex;
          justify-content: space-between;
          font-family: var(--font-headline);
          font-size: 0.6rem;
          color: var(--on-surface-variant);
        }

        .goal-est { color: var(--neon); }

        /* MUSCLE DIST */
        .muscle-dist-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 12px;
        }

        .muscle-item { background: #09090d; padding: 12px; border: 1px solid rgba(240, 240, 240, 0.06); }
        .muscle-header-row { display: flex; justify-content: space-between; margin-bottom: 6px; }
        .m-name { font-family: var(--font-headline); font-weight: 800; font-size: 0.75rem; color: #ffffff; }
        .m-sets { font-family: var(--font-headline); font-size: 0.68rem; color: var(--on-surface-variant); }
        .m-bar-track { height: 6px; background: rgba(255, 255, 255, 0.05); }
        .m-bar-fill { height: 100%; }

        /* TIMELINE */
        .timeline-events-list { display: flex; flex-direction: column; margin-top: 12px; }
        .timeline-ev-row { display: grid; grid-template-columns: 60px 24px 1fr; gap: 12px; margin-bottom: 12px; }
        .ev-date-box { font-family: var(--font-headline); font-size: 0.62rem; color: var(--on-surface-variant); text-align: right; }
        .ev-line-node { display: flex; flex-direction: column; align-items: center; }
        .ev-dot { width: 10px; height: 10px; border-radius: 50%; background: var(--neon); }
        .ev-line { flex: 1; width: 1px; background: rgba(240, 240, 240, 0.1); }
        .ev-content-box { background: #09090d; padding: 10px 14px; border: 1px solid rgba(240, 240, 240, 0.08); }
        .ev-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.78rem; color: #ffffff; }
        .ev-desc { font-size: 0.68rem; color: var(--on-surface-variant); }

        /* RIGHT AI & PREDICTIONS */
        .ai-insight-list { display: flex; flex-direction: column; gap: 10px; margin-top: 12px; }
        .ai-insight-item { background: #09090d; border: 1px solid rgba(223, 255, 0, 0.2); padding: 14px; }
        .ai-ins-top { display: flex; justify-content: space-between; margin-bottom: 6px; }
        .ai-ins-tag { font-family: var(--font-headline); font-weight: 800; font-size: 0.58rem; color: var(--neon); }
        .ai-conf { font-family: var(--font-headline); font-size: 0.55rem; color: var(--on-surface-variant); }
        .ai-ins-body { font-size: 0.78rem; color: #ffffff; line-height: 1.45; }

        .predictive-list { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 12px; }
        .predict-box { background: #09090d; border: 1px solid rgba(240, 240, 240, 0.08); padding: 12px; }
        .pred-lbl { font-family: var(--font-headline); font-size: 0.55rem; color: var(--on-surface-variant); }
        .pred-val { font-family: var(--font-headline); font-weight: 800; font-size: 0.85rem; color: #ffffff; margin-top: 2px; display: block; }
        .pred-val.neon { color: var(--neon); }
        .pred-val.green { color: #88f0bc; }

        .achievements-list { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
        .ach-card { display: flex; align-items: center; gap: 12px; background: #09090d; border: 1px solid rgba(240, 240, 240, 0.08); padding: 10px 14px; }
        .ach-card.unlocked { border-color: rgba(223, 255, 0, 0.25); }
        .ach-icon { font-size: 1.2rem; }
        .ach-info { flex: 1; }
        .ach-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.75rem; color: #ffffff; }
        .ach-desc { font-size: 0.62rem; color: var(--on-surface-variant); }
        .ach-prog { font-family: var(--font-headline); font-size: 0.6rem; color: var(--neon); }

        .recommendations-list { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
        .rec-item { display: flex; gap: 10px; background: #09090d; border: 1px solid rgba(240, 240, 240, 0.08); padding: 10px 14px; }
        .rec-bullet { color: var(--neon); font-size: 0.8rem; }
        .rec-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.78rem; color: #ffffff; }
        .rec-why { font-size: 0.68rem; color: var(--on-surface-variant); margin-top: 2px; }

        @media (max-width: 1200px) {
          .progress-hero-grid { grid-template-columns: 1fr; }
          .kpi-grid-8 { grid-template-columns: repeat(2, 1fr); }
          .content-grid-progress { grid-template-columns: 1fr; }
        }

        @media (max-width: 768px) {
          .kpi-grid-8 { grid-template-columns: 1fr; }
          .goals-grid-2, .predictive-list { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}
