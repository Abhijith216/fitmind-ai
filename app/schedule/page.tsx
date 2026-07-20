'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useUser } from '../context/UserContext';

// Interfaces for Schedule Data
interface ScheduleItem {
  id: string;
  date: string; // YYYY-MM-DD
  dayName: string; // Mon, Tue, etc.
  dayNum: number;
  protocolName: string;
  type: 'Push' | 'Pull' | 'Legs' | 'Recovery' | 'Rest';
  duration: number; // minutes
  caloriesEst: number;
  intensity: 'High' | 'Extreme' | 'Moderate' | 'Low';
  muscleGroup: string;
  isCompleted: boolean;
  readinessScore: number;
  recoveryScore: number;
  notes?: string;
}

interface TimelineEvent {
  id: string;
  time: string;
  title: string;
  duration: string;
  cals?: number;
  notes: string;
  completed: boolean;
  type: 'workout' | 'hydration' | 'mobility' | 'recovery';
}

// Initial Mock 7-Day Schedule
const DEFAULT_WEEK_SCHEDULE: ScheduleItem[] = [
  {
    id: 's1',
    date: getOffsetDate(0),
    dayName: getDayName(0),
    dayNum: getDayNum(0),
    protocolName: 'Push Protocol // Heavy Chest & Shoulders',
    type: 'Push',
    duration: 65,
    caloriesEst: 680,
    intensity: 'High',
    muscleGroup: 'Chest, Front Delts, Triceps',
    isCompleted: false,
    readinessScore: 92,
    recoveryScore: 88,
    notes: 'Focus on explosive concentric phase on Bench Press. Target 5x5 top sets.',
  },
  {
    id: 's2',
    date: getOffsetDate(1),
    dayName: getDayName(1),
    dayNum: getDayNum(1),
    protocolName: 'Pull Protocol // Lat Density & Biceps',
    type: 'Pull',
    duration: 60,
    caloriesEst: 620,
    intensity: 'High',
    muscleGroup: 'Lats, Rhomboids, Rear Delts, Biceps',
    isCompleted: false,
    readinessScore: 89,
    recoveryScore: 85,
    notes: 'Weighted Pull-ups + Barbell Rows. Keep rest under 90s.',
  },
  {
    id: 's3',
    date: getOffsetDate(2),
    dayName: getDayName(2),
    dayNum: getDayNum(2),
    protocolName: 'Active Recovery // Infrared & Foam Roll',
    type: 'Recovery',
    duration: 40,
    caloriesEst: 180,
    intensity: 'Low',
    muscleGroup: 'Full Body Mobility & Fascial Release',
    isCompleted: true,
    readinessScore: 95,
    recoveryScore: 94,
    notes: 'Light 30min walk + 10min mobility flow + 20min sauna.',
  },
  {
    id: 's4',
    date: getOffsetDate(3),
    dayName: getDayName(3),
    dayNum: getDayNum(3),
    protocolName: 'Leg Protocol // Quad Overload & Squats',
    type: 'Legs',
    duration: 75,
    caloriesEst: 780,
    intensity: 'Extreme',
    muscleGroup: 'Quads, Hamstrings, Calves, Core',
    isCompleted: false,
    readinessScore: 86,
    recoveryScore: 82,
    notes: 'Back Squat top set 140kg. Finish with Bulgarian Split Squats.',
  },
  {
    id: 's5',
    date: getOffsetDate(4),
    dayName: getDayName(4),
    dayNum: getDayNum(4),
    protocolName: 'Upper Hypertrophy // Shoulder & Arm Pump',
    type: 'Push',
    duration: 55,
    caloriesEst: 510,
    intensity: 'Moderate',
    muscleGroup: 'Lateral Delts, Triceps, Biceps',
    isCompleted: false,
    readinessScore: 90,
    recoveryScore: 87,
    notes: 'Incline DB Press superset with Lateral Raises. High rep focus.',
  },
  {
    id: 's6',
    date: getOffsetDate(5),
    dayName: getDayName(5),
    dayNum: getDayNum(5),
    protocolName: 'Posterior Chain // Deadlifts & Hams',
    type: 'Pull',
    duration: 70,
    caloriesEst: 720,
    intensity: 'Extreme',
    muscleGroup: 'Lower Back, Hamstrings, Glutes',
    isCompleted: false,
    readinessScore: 88,
    recoveryScore: 84,
    notes: 'Conventional Deadlift 5x3. Followed by Romanian Deadlifts.',
  },
  {
    id: 's7',
    date: getOffsetDate(6),
    dayName: getDayName(6),
    dayNum: getDayNum(6),
    protocolName: 'Full Rest & Neural Regeneration',
    type: 'Rest',
    duration: 0,
    caloriesEst: 0,
    intensity: 'Low',
    muscleGroup: 'Systemic Recovery',
    isCompleted: false,
    readinessScore: 98,
    recoveryScore: 96,
    notes: 'Complete day off. Hydration target: 4.0L. Sleep target: 8.5 hrs.',
  },
];

// Timeline tasks for active day
const DEFAULT_TIMELINE: TimelineEvent[] = [
  {
    id: 't1',
    time: '07:00 AM',
    title: 'Hydration & HRV Bio-Check',
    duration: '10 MIN',
    cals: 0,
    notes: '500ml Water + 1/2 tsp Pink Salt + Electrolytes. Take morning HRV scan.',
    completed: true,
    type: 'hydration',
  },
  {
    id: 't2',
    time: '08:30 AM',
    title: 'Pre-Workout Dynamic Mobility',
    duration: '15 MIN',
    cals: 45,
    notes: 'Band Pull-aparts, Shoulder Dislocates, Thoracic Extensions.',
    completed: true,
    type: 'mobility',
  },
  {
    id: 't3',
    time: '05:30 PM',
    title: 'Main Protocol: Strength Training',
    duration: '65 MIN',
    cals: 680,
    notes: 'Barbell Bench Press, Incline DB Press, Weighted Dips.',
    completed: false,
    type: 'workout',
  },
  {
    id: 't4',
    time: '08:00 PM',
    title: 'Post-Workout Fascial Recovery',
    duration: '20 MIN',
    cals: 30,
    notes: 'Percussive massage gun on pec insertion + 5min cold shower.',
    completed: false,
    type: 'recovery',
  },
];

export default function SchedulePage() {
  const { profile } = useUser();

  // State Management
  const [schedules, setSchedules] = useState<ScheduleItem[]>(DEFAULT_WEEK_SCHEDULE);
  const [selectedDate, setSelectedDate] = useState<string>(getOffsetDate(0));
  const [viewTab, setViewTab] = useState<'week' | 'month'>('week');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [timeline, setTimeline] = useState<TimelineEvent[]>(DEFAULT_TIMELINE);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiInsightMsg, setAiInsightMsg] = useState(
    'Your recovery score is 88% today. Optimal state for high intensity top sets. Recommend targeting +2.5kg on your Bench Press.'
  );
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [rescheduleTargetDate, setRescheduleTargetDate] = useState('');

  // Active Schedule item for selected date
  const activeSchedule = useMemo(() => {
    return schedules.find((s) => s.date === selectedDate) || schedules[0];
  }, [schedules, selectedDate]);

  // Filtered schedules based on search & filter chips
  const filteredSchedules = useMemo(() => {
    return schedules.filter((s) => {
      const matchesSearch =
        s.protocolName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.muscleGroup.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = filterType === 'all' || s.type.toLowerCase() === filterType.toLowerCase();
      return matchesSearch && matchesFilter;
    });
  }, [schedules, searchQuery, filterType]);

  // Toggle complete state of active schedule
  const toggleScheduleComplete = (id: string) => {
    setSchedules((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isCompleted: !item.isCompleted } : item))
    );
  };

  // Toggle timeline item completion
  const toggleTimelineComplete = (id: string) => {
    setTimeline((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    );
  };

  // HTML5 Drag and Drop handlers to swap sessions
  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (dropIndex: number) => {
    if (draggedIndex === null || draggedIndex === dropIndex) return;

    const updated = [...schedules];
    // Swap dates while keeping protocol content swapped
    const tempProtocol = updated[draggedIndex].protocolName;
    const tempType = updated[draggedIndex].type;
    const tempDuration = updated[draggedIndex].duration;
    const tempCals = updated[draggedIndex].caloriesEst;
    const tempMuscle = updated[draggedIndex].muscleGroup;

    updated[draggedIndex].protocolName = updated[dropIndex].protocolName;
    updated[draggedIndex].type = updated[dropIndex].type;
    updated[draggedIndex].duration = updated[dropIndex].duration;
    updated[draggedIndex].caloriesEst = updated[dropIndex].caloriesEst;
    updated[draggedIndex].muscleGroup = updated[dropIndex].muscleGroup;

    updated[dropIndex].protocolName = tempProtocol;
    updated[dropIndex].type = tempType;
    updated[dropIndex].duration = tempDuration;
    updated[dropIndex].caloriesEst = tempCals;
    updated[dropIndex].muscleGroup = tempMuscle;

    setSchedules(updated);
    setDraggedIndex(null);

    // AI dynamic feedback on swap
    setAiInsightMsg(
      `AI Schedule Re-optimized: Swapped ${tempProtocol.split('//')[0]} to ${updated[dropIndex].dayName}. Training volume & recovery loads updated.`
    );
  };

  // AI Quick Actions
  const handleAiAction = (actionType: string) => {
    setIsAiGenerating(true);
    setTimeout(() => {
      setIsAiGenerating(false);
      if (actionType === 'optimize') {
        setAiInsightMsg('⚡ AI Optimized: Weekly volume redistributed to prevent CNS fatigue on Leg Day.');
      } else if (actionType === 'intensity') {
        setAiInsightMsg('🔥 Intensity Bumped: Top set RPE increased to RPE 9.5 across compound movements.');
      } else if (actionType === 'recovery') {
        setAiInsightMsg('🧊 Recovery First: Introduced an active 20min mobility protocol before heavy sets.');
      } else if (actionType === 'travel') {
        setAiInsightMsg('✈️ Travel Mode Active: Converted upcoming 2 sessions into bodyweight dumbbell variations.');
      }
    }, 600);
  };

  // Export Calendar to .ics file for Google / Apple Calendar
  const handleExportICS = () => {
    let icsContent = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//FitMind AI//Fitness Operating System//EN\n`;
    schedules.forEach((s) => {
      const dateFormatted = s.date.replace(/-/g, '');
      icsContent += `BEGIN:VEVENT\nSUMMARY:FitMind AI: ${s.protocolName}\nDESCRIPTION:Focus: ${s.muscleGroup}. Duration: ${s.duration} min. Est Cals: ${s.caloriesEst} kcal.\nDTSTART:${dateFormatted}T080000Z\nDTEND:${dateFormatted}T090000Z\nEND:VEVENT\n`;
    });
    icsContent += `END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', 'FitMind_AI_Schedule.ics');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="schedule-dashboard-root">
      {/* ── TOP CONTROL BAR ── */}
      <div className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className="topbar-title">FitMind AI // Schedule Control Center</span>
          <span className="ai-tag-pulse">● NEURAL SYNCED</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* View Tab Toggle */}
          <div className="view-toggle-wrap">
            <button
              className={`view-toggle-btn ${viewTab === 'week' ? 'active' : ''}`}
              onClick={() => setViewTab('week')}
            >
              📅 WEEK VIEW
            </button>
            <button
              className={`view-toggle-btn ${viewTab === 'month' ? 'active' : ''}`}
              onClick={() => setViewTab('month')}
            >
              ▦ MONTH MATRIX
            </button>
          </div>

          {/* Export Calendar */}
          <button className="schedule-btn-secondary" onClick={handleExportICS} title="Export to Apple/Google Calendar">
            📥 EXPORT .ICS
          </button>
        </div>
      </div>

      <div className="page-inner">
        {/* ── SEARCH & FILTER STRIP ── */}
        <div className="filter-bar-card" data-reveal="fadeUp">
          <div className="search-input-wrap">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search protocols, movements, or muscle groups (e.g. Chest, Squats)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="schedule-search-input"
            />
            {searchQuery && (
              <button className="clear-search-btn" onClick={() => setSearchQuery('')}>
                ✕
              </button>
            )}
          </div>

          <div className="filter-chips">
            {['all', 'push', 'pull', 'legs', 'recovery'].map((type) => (
              <button
                key={type}
                className={`filter-chip ${filterType === type ? 'active' : ''}`}
                onClick={() => setFilterType(type)}
              >
                {type === 'all' ? '✦ ALL SESSIONS' : `⚡ ${type.toUpperCase()}`}
              </button>
            ))}
          </div>
        </div>

        {/* ── 1. WHOOP / TESLA-STYLE HERO SECTION ── */}
        <div className="hero-schedule-card" data-reveal="fadeUp">
          <div className="hero-glow-bg" />
          <div className="hero-content-grid">
            {/* Left: Day & Readiness Ring */}
            <div className="hero-left-col">
              <div className="hero-eyebrow">
                <span>ASSIGNED PROTOCOL</span> // {activeSchedule.dayName.toUpperCase()}{' '}
                {activeSchedule.date}
              </div>
              <h1 className="hero-protocol-name">{activeSchedule.protocolName}</h1>

              <div className="hero-tags-row">
                <span className="hero-badge type">{activeSchedule.type} PROTOCOL</span>
                <span className="hero-badge intensity">INTENSITY: {activeSchedule.intensity.toUpperCase()}</span>
                <span className="hero-badge focus">TARGET: {activeSchedule.muscleGroup}</span>
              </div>
            </div>

            {/* Middle: Scores & Metrics */}
            <div className="hero-center-scores">
              <div className="score-ring-wrap">
                <svg className="score-svg" viewBox="0 0 100 100">
                  <circle className="score-circle-bg" cx="50" cy="50" r="42" />
                  <circle
                    className="score-circle-fill"
                    cx="50"
                    cy="50"
                    r="42"
                    strokeDasharray="264"
                    strokeDashoffset={264 - (264 * activeSchedule.readinessScore) / 100}
                  />
                </svg>
                <div className="score-inner">
                  <span className="score-num">{activeSchedule.readinessScore}%</span>
                  <span className="score-lbl">READINESS</span>
                </div>
              </div>

              <div className="hero-metrics-grid">
                <div className="hero-metric-box">
                  <span className="metric-lbl">EST DURATION</span>
                  <span className="metric-val">{activeSchedule.duration} MIN</span>
                </div>
                <div className="hero-metric-box">
                  <span className="metric-lbl">CALORIE BURN</span>
                  <span className="metric-val">{activeSchedule.caloriesEst} KCAL</span>
                </div>
                <div className="hero-metric-box">
                  <span className="metric-lbl">RECOVERY SCORE</span>
                  <span className="metric-val green">{activeSchedule.recoveryScore}%</span>
                </div>
                <div className="hero-metric-box">
                  <span className="metric-lbl">HYDRATION TARGET</span>
                  <span className="metric-val">3.5 L</span>
                </div>
              </div>
            </div>

            {/* Right: Primary Action Buttons */}
            <div className="hero-right-actions">
              <button
                className={`hero-action-btn primary ${activeSchedule.isCompleted ? 'done' : ''}`}
                onClick={() => toggleScheduleComplete(activeSchedule.id)}
              >
                {activeSchedule.isCompleted ? '✓ PROTOCOL COMPLETE' : '▶ START WORKOUT'}
              </button>

              <div className="hero-sub-actions">
                <button
                  className="hero-action-btn ghost"
                  onClick={() => setShowRescheduleModal(true)}
                >
                  🔄 RESCHEDULE
                </button>
                <Link href="/workouts" className="hero-action-btn ghost">
                  🔍 VIEW DETAILS
                </Link>
              </div>

              <button
                className="hero-action-btn text"
                onClick={() => {
                  setSchedules((prev) =>
                    prev.map((s) =>
                      s.id === activeSchedule.id
                        ? {
                            ...s,
                            protocolName: 'Active Recovery & Mobility',
                            type: 'Recovery',
                            intensity: 'Low',
                            duration: 30,
                            caloriesEst: 150,
                          }
                        : s
                    )
                  );
                }}
              >
                ⏭ CONVERT TO RECOVERY DAY
              </button>
            </div>
          </div>
        </div>

        {/* ── 2. WEEKLY 7-DAY CALENDAR STRIP (WITH DRAG & DROP) ── */}
        <div className="weekly-strip-card" data-reveal="fadeUp">
          <div className="card-header">
            <div>
              <span className="card-title">Weekly Planning Matrix</span>
              <span className="card-sub-hint">
                Drag and drop session cards to swap days or click to view
              </span>
            </div>
            <span className="card-badge">HTML5 DRAG & DROP ENABLED</span>
          </div>

          <div className="weekly-strip-grid">
            {filteredSchedules.map((item, idx) => {
              const isSelected = item.date === selectedDate;
              const isToday = item.date === getOffsetDate(0);

              return (
                <div
                  key={item.id}
                  draggable
                  onDragStart={() => handleDragStart(idx)}
                  onDragOver={handleDragOver}
                  onDrop={() => handleDrop(idx)}
                  onClick={() => setSelectedDate(item.date)}
                  className={`day-strip-item ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''} ${item.isCompleted ? 'completed' : ''}`}
                >
                  {/* Drag handle dots */}
                  <div className="drag-handle-dots" title="Drag to swap day">⋮⋮</div>

                  <div className="day-header-row">
                    <span className="day-name">{item.dayName}</span>
                    <span className="day-num">{item.dayNum}</span>
                  </div>

                  <div className="day-type-chip" data-type={item.type.toLowerCase()}>
                    {getTypeIcon(item.type)} {item.type.toUpperCase()}
                  </div>

                  <div className="day-protocol-title">{item.protocolName.split('//')[0]}</div>

                  <div className="day-footer-meta">
                    <span>⏱ {item.duration}m</span>
                    <span>🔥 {item.caloriesEst}k</span>
                  </div>

                  {item.isCompleted && <div className="day-completed-badge">✓ DONE</div>}
                </div>
              );
            })}
          </div>
        </div>

        {/* ── 3. MAIN DASHBOARD CONTENT GRID (2 COLUMNS) ── */}
        <div className="content-grid">
          {/* LEFT COLUMN: TIMELINE & UPCOMING SESSIONS */}
          <div className="main-schedule-col">
            {/* TIMELINE VIEW */}
            <div className="card" data-reveal="fadeUp">
              <div className="card-header">
                <div>
                  <span className="card-title">Today&apos;s Chronological Protocol Timeline</span>
                  <span className="card-sub-hint">
                    {activeSchedule.dayName} {activeSchedule.date} Timeline Tasks
                  </span>
                </div>
                <span className="card-badge">{timeline.filter((t) => t.completed).length} / {timeline.length} DONE</span>
              </div>

              <div className="timeline-container">
                {timeline.map((event) => (
                  <div key={event.id} className={`timeline-item ${event.completed ? 'completed' : ''}`}>
                    <div className="timeline-time-col">
                      <span className="timeline-time">{event.time}</span>
                      <span className="timeline-dur">{event.duration}</span>
                    </div>

                    <div className="timeline-line-marker">
                      <div
                        className="timeline-check-node"
                        onClick={() => toggleTimelineComplete(event.id)}
                        title="Click to mark complete"
                      >
                        {event.completed ? '✓' : ''}
                      </div>
                      <div className="timeline-connector-line" />
                    </div>

                    <div className="timeline-content-box">
                      <div className="timeline-item-title-row">
                        <span className="timeline-item-title">{event.title}</span>
                        {event.cals ? (
                          <span className="timeline-cals-badge">🔥 {event.cals} KCAL</span>
                        ) : null}
                      </div>
                      <p className="timeline-notes">{event.notes}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* UPCOMING PROTOCOLS (NEXT 7 SESSIONS) */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Upcoming Scheduled Sessions</span>
                <span className="card-badge">Next 7 Protocols</span>
              </div>

              {schedules.length === 0 ? (
                <div className="schedule-empty-state">
                  <div className="empty-icon">📅</div>
                  <h3>Your schedule is empty</h3>
                  <p>Generate a personalized AI training plan based on your current physical targets.</p>
                  <button className="hero-action-btn primary" onClick={() => handleAiAction('optimize')}>
                    ⚡ Generate AI Plan
                  </button>
                </div>
              ) : (
                <div className="upcoming-list">
                  {schedules.map((s) => (
                    <div
                      key={s.id}
                      className={`upcoming-item-card ${s.date === selectedDate ? 'active' : ''}`}
                      onClick={() => setSelectedDate(s.date)}
                    >
                      <div className="upcoming-date-box">
                        <span className="up-day">{s.dayName}</span>
                        <span className="up-num">{s.dayNum}</span>
                      </div>

                      <div className="upcoming-info-box">
                        <div className="upcoming-title">{s.protocolName}</div>
                        <div className="upcoming-sub">
                          {s.muscleGroup} · ⏱ {s.duration} MIN · 🔥 {s.caloriesEst} KCAL
                        </div>
                      </div>

                      <div className="upcoming-badge-box">
                        <span className={`upcoming-intensity-chip ${s.intensity.toLowerCase()}`}>
                          {s.intensity.toUpperCase()}
                        </span>
                        <span className="upcoming-status">{s.isCompleted ? '✓ COMPLETED' : 'PENDING'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: AI COACH & QUICK ACTIONS */}
          <div className="side-schedule-col">
            {/* 4. AI COACH RECOMMENDATIONS PANEL */}
            <div className="card ai-coach-card" data-reveal="fadeUp">
              <div className="card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: 'var(--neon)', fontSize: '1.1rem' }}>⚡</span>
                  <span className="card-title">Neural Schedule Optimizer</span>
                </div>
                <span className="ai-tag-live">● AI LIVE</span>
              </div>

              <div className="ai-insight-box">
                {isAiGenerating ? (
                  <div className="ai-loading-shimmer">
                    <div className="shimmer-line" />
                    <div className="shimmer-line short" />
                  </div>
                ) : (
                  <div className="ai-insight-text">&quot;{aiInsightMsg}&quot;</div>
                )}
              </div>

              {/* AI Quick Tuning Chips */}
              <div className="ai-chips-group">
                <button className="ai-chip-btn" onClick={() => handleAiAction('optimize')}>
                  ⚡ Optimize Week
                </button>
                <button className="ai-chip-btn" onClick={() => handleAiAction('intensity')}>
                  🔥 Increase Intensity
                </button>
                <button className="ai-chip-btn" onClick={() => handleAiAction('recovery')}>
                  🧊 Recovery Mode
                </button>
                <button className="ai-chip-btn" onClick={() => handleAiAction('travel')}>
                  ✈️ Plan Around Travel
                </button>
              </div>
            </div>

            {/* 9. QUICK ACTIONS PANEL */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Quick Actions</span>
                <span className="card-badge">TACTICAL TOOLS</span>
              </div>

              <div className="quick-actions-list">
                <button className="quick-action-card" onClick={() => setShowRescheduleModal(true)}>
                  <span className="qa-icon">➕</span>
                  <div>
                    <div className="qa-title">Schedule Custom Workout</div>
                    <div className="qa-desc">Add a custom resistance or cardio session</div>
                  </div>
                </button>

                <button className="quick-action-card" onClick={() => handleAiAction('optimize')}>
                  <span className="qa-icon">⚡</span>
                  <div>
                    <div className="qa-title">Generate AI Weekly Plan</div>
                    <div className="qa-desc">Auto-balance load based on HRV & streak</div>
                  </div>
                </button>

                <button className="quick-action-card" onClick={handleExportICS}>
                  <span className="qa-icon">🔄</span>
                  <div>
                    <div className="qa-title">Sync Calendar (.ics)</div>
                    <div className="qa-desc">Export to Google, Apple & Outlook</div>
                  </div>
                </button>

                <button className="quick-action-card" onClick={() => handleAiAction('recovery')}>
                  <span className="qa-icon">🧊</span>
                  <div>
                    <div className="qa-title">Enable Recovery Mode</div>
                    <div className="qa-desc">Lighten upcoming 48 hours for CNS reboot</div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── 6. WEEKLY SUMMARY STATISTICS GRID (6 METRIC CARDS) ── */}
        <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
          <div className="card-header">
            <span className="card-title">Weekly Performance Summary</span>
            <span className="card-badge">AGGREGATED METRICS</span>
          </div>

          <div className="stats-row-6">
            <div className="stat-card neon">
              <div className="stat-label">Workouts Completed</div>
              <div className="stat-value">5 / 6</div>
              <div className="stat-unit">83% Target Reached</div>
              <div className="stat-change up">↑ On Track</div>
            </div>

            <div className="stat-card">
              <div className="stat-label">Total Training Hours</div>
              <div className="stat-value">6.4 <span style={{ fontSize: '1rem' }}>HRS</span></div>
              <div className="stat-unit">Average 62 Min / Session</div>
              <div className="stat-change up">↑ Optimal Volume</div>
            </div>

            <div className="stat-card">
              <div className="stat-label">Total Calories Burned</div>
              <div className="stat-value">3,420</div>
              <div className="stat-unit">Est. Active Energy</div>
              <div className="stat-change up">↑ Caloric Deficit</div>
            </div>

            <div className="stat-card">
              <div className="stat-label">Recovery & Rest Days</div>
              <div className="stat-value">2 <span style={{ fontSize: '1rem' }}>DAYS</span></div>
              <div className="stat-unit">Active Infrared & Mobility</div>
              <div className="stat-change up">↑ High Readiness</div>
            </div>

            <div className="stat-card">
              <div className="stat-label">Consistency Rate</div>
              <div className="stat-value">96<span style={{ fontSize: '1.2rem' }}>%</span></div>
              <div className="stat-unit">14-Day Streak Maintained</div>
              <div className="stat-change up">↑ Elite Operator</div>
            </div>

            <div className="stat-card">
              <div className="stat-label">Personal Bests Set</div>
              <div className="stat-value">3 <span style={{ fontSize: '1rem' }}>PRs</span></div>
              <div className="stat-unit">Bench 115kg · Squat 140kg</div>
              <div className="stat-change up">↑ Overload Hit</div>
            </div>
          </div>
        </div>

        {/* ── 7. MONTHLY CALENDAR MATRIX ── */}
        {viewTab === 'month' && (
          <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
            <div className="card-header">
              <span className="card-title">Monthly Calendar Matrix // 30-Day View</span>
              <span className="card-badge">30-DAY OPERATOR GRID</span>
            </div>

            <div className="month-grid">
              {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((d) => (
                <div key={d} className="month-header-cell">
                  {d}
                </div>
              ))}

              {Array.from({ length: 30 }).map((_, i) => {
                const dayNum = i + 1;
                const isWorkout = dayNum % 2 !== 0;
                const isRest = dayNum % 4 === 0;
                const isPR = dayNum === 14 || dayNum === 22;

                return (
                  <div key={i} className={`month-day-cell ${isWorkout ? 'workout' : ''} ${isRest ? 'rest' : ''}`}>
                    <div className="month-cell-num">{dayNum}</div>
                    <div className="month-cell-content">
                      {isRest ? (
                        <span className="month-tag rest">REST</span>
                      ) : isWorkout ? (
                        <span className="month-tag workout">{dayNum % 3 === 0 ? 'PULL' : 'PUSH'}</span>
                      ) : (
                        <span className="month-tag legs">LEGS</span>
                      )}
                      {isPR && <span className="month-pr-badge">🏆 PR</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ── RESCHEDULE MODAL ── */}
      {showRescheduleModal && (
        <div className="reschedule-modal-overlay">
          <div className="reschedule-modal-box">
            <div className="card-header">
              <span className="card-title">Reschedule Session</span>
              <button className="clear-search-btn" onClick={() => setShowRescheduleModal(false)}>
                ✕
              </button>
            </div>

            <p style={{ fontSize: '0.8rem', color: 'rgba(240,240,240,0.6)', marginBottom: '16px' }}>
              Select target date to move <strong style={{ color: 'var(--neon)' }}>{activeSchedule.protocolName}</strong>:
            </p>

            <div className="reschedule-date-options">
              {schedules.map((s) => (
                <button
                  key={s.id}
                  className={`reschedule-date-btn ${s.date === rescheduleTargetDate ? 'selected' : ''}`}
                  onClick={() => setRescheduleTargetDate(s.date)}
                >
                  <span>{s.dayName}</span> {s.date} ({s.type})
                </button>
              ))}
            </div>

            <div style={{ marginTop: '20px', display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button className="schedule-btn-secondary" onClick={() => setShowRescheduleModal(false)}>
                CANCEL
              </button>
              <button
                className="hero-action-btn primary"
                disabled={!rescheduleTargetDate}
                onClick={() => {
                  if (rescheduleTargetDate) {
                    setSelectedDate(rescheduleTargetDate);
                    setShowRescheduleModal(false);
                    setAiInsightMsg(`Session successfully rescheduled to ${rescheduleTargetDate}.`);
                  }
                }}
              >
                CONFIRM RESCHEDULE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── CSS STYLES FOR SCHEDULE PAGE ── */}
      <style jsx>{`
        .schedule-dashboard-root {
          padding-bottom: 60px;
        }

        .ai-tag-pulse {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.55rem;
          letter-spacing: 0.15em;
          color: #0e0e0e;
          background: var(--neon);
          padding: 4px 10px;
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

        .schedule-btn-secondary {
          background: transparent;
          border: 1px solid rgba(240, 240, 240, 0.2);
          color: var(--on-surface);
          font-family: var(--font-headline);
          font-weight: 700;
          font-size: 0.62rem;
          letter-spacing: 0.1em;
          padding: 6px 14px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .schedule-btn-secondary:hover {
          border-color: var(--neon);
          color: var(--neon);
        }

        .filter-bar-card {
          background: var(--surface-mid);
          padding: 16px 24px;
          margin-bottom: 2px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
        }

        .search-input-wrap {
          position: relative;
          flex: 1;
          display: flex;
          align-items: center;
        }

        .search-icon {
          position: absolute;
          left: 12px;
          font-size: 0.85rem;
          opacity: 0.5;
        }

        .schedule-search-input {
          width: 100%;
          background: #09090d;
          border: 1px solid rgba(240, 240, 240, 0.1);
          color: #ffffff;
          font-family: var(--font-body);
          font-size: 0.8rem;
          padding: 8px 36px;
          border-radius: 2px;
          outline: none;
          transition: border-color 0.2s;
        }

        .schedule-search-input:focus {
          border-color: var(--neon);
        }

        .clear-search-btn {
          position: absolute;
          right: 10px;
          background: none;
          border: none;
          color: rgba(240, 240, 240, 0.5);
          cursor: pointer;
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
          font-size: 0.6rem;
          letter-spacing: 0.1em;
          padding: 6px 12px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .filter-chip.active {
          border-color: var(--neon);
          color: var(--neon);
          background: rgba(223, 255, 0, 0.08);
        }

        /* HERO CARD STYLES */
        .hero-schedule-card {
          position: relative;
          background: #09090d;
          border: 1px solid rgba(223, 255, 0, 0.25);
          padding: 32px;
          margin-bottom: 2px;
          overflow: hidden;
          box-shadow: 0 0 35px rgba(223, 255, 0, 0.04);
        }

        .hero-glow-bg {
          position: absolute;
          top: -80px;
          right: -80px;
          width: 350px;
          height: 350px;
          background: radial-gradient(circle, rgba(223, 255, 0, 0.12) 0%, transparent 70%);
          pointer-events: none;
        }

        .hero-content-grid {
          display: grid;
          grid-template-columns: 1.2fr 1fr 220px;
          gap: 28px;
          align-items: center;
        }

        .hero-eyebrow {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.62rem;
          letter-spacing: 0.2em;
          color: var(--on-surface-variant);
          margin-bottom: 6px;
        }

        .hero-eyebrow span {
          color: var(--neon);
        }

        .hero-protocol-name {
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: clamp(1.4rem, 2.5vw, 1.9rem);
          line-height: 1.15;
          letter-spacing: -0.02em;
          color: #ffffff;
          margin-bottom: 16px;
        }

        .hero-tags-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .hero-badge {
          font-family: var(--font-headline);
          font-weight: 700;
          font-size: 0.58rem;
          letter-spacing: 0.1em;
          padding: 4px 10px;
          background: rgba(255, 255, 255, 0.04);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: var(--on-surface);
        }

        .hero-badge.type {
          border-color: var(--neon);
          color: var(--neon);
        }

        .hero-center-scores {
          display: flex;
          align-items: center;
          gap: 24px;
          padding: 0 20px;
          border-left: 1px solid rgba(240, 240, 240, 0.08);
          border-right: 1px solid rgba(240, 240, 240, 0.08);
        }

        .score-ring-wrap {
          position: relative;
          width: 90px;
          height: 90px;
          flex-shrink: 0;
        }

        .score-svg {
          width: 100%;
          height: 100%;
          transform: rotate(-90deg);
        }

        .score-circle-bg {
          fill: none;
          stroke: rgba(240, 240, 240, 0.08);
          stroke-width: 6;
        }

        .score-circle-fill {
          fill: none;
          stroke: var(--neon);
          stroke-width: 6;
          stroke-linecap: round;
          transition: stroke-dashoffset 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .score-inner {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .score-num {
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: 1.3rem;
          color: #ffffff;
          line-height: 1;
        }

        .score-lbl {
          font-family: var(--font-headline);
          font-size: 0.48rem;
          letter-spacing: 0.15em;
          color: var(--on-surface-variant);
          margin-top: 2px;
        }

        .hero-metrics-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          flex: 1;
        }

        .hero-metric-box {
          display: flex;
          flex-direction: column;
        }

        .metric-lbl {
          font-family: var(--font-headline);
          font-size: 0.55rem;
          letter-spacing: 0.1em;
          color: var(--on-surface-variant);
        }

        .metric-val {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 1rem;
          color: #ffffff;
        }

        .metric-val.green {
          color: var(--neon);
        }

        .hero-right-actions {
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
          text-decoration: none;
        }

        .hero-action-btn.primary {
          background: var(--neon);
          color: #0e0e0e;
        }

        .hero-action-btn.primary.done {
          background: #c8e8f1;
          color: #0e0e0e;
        }

        .hero-action-btn.primary:hover {
          box-shadow: 0 0 20px rgba(223, 255, 0, 0.3);
          transform: translateY(-1px);
        }

        .hero-sub-actions {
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

        .hero-action-btn.ghost:hover {
          border-color: var(--neon);
          color: var(--neon);
        }

        .hero-action-btn.text {
          background: none;
          border: none;
          color: rgba(240, 240, 240, 0.45);
          font-size: 0.6rem;
          padding: 4px;
        }

        .hero-action-btn.text:hover {
          color: var(--secondary);
        }

        /* 2. WEEKLY STRIP */
        .weekly-strip-card {
          background: var(--surface-mid);
          padding: 24px;
          margin-bottom: 2px;
        }

        .card-sub-hint {
          display: block;
          font-size: 0.7rem;
          color: var(--on-surface-variant);
          margin-top: 2px;
        }

        .weekly-strip-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 8px;
          margin-top: 16px;
        }

        .day-strip-item {
          position: relative;
          background: #09090d;
          border: 1px solid rgba(240, 240, 240, 0.08);
          padding: 16px 12px;
          cursor: grab;
          transition: all 0.2s;
          user-select: none;
        }

        .day-strip-item:active {
          cursor: grabbing;
        }

        .day-strip-item:hover {
          border-color: rgba(223, 255, 0, 0.4);
          transform: translateY(-2px);
        }

        .day-strip-item.selected {
          border-color: var(--neon);
          background: rgba(223, 255, 0, 0.06);
          box-shadow: 0 0 20px rgba(223, 255, 0, 0.08);
        }

        .day-strip-item.today {
          border-left: 3px solid var(--neon);
        }

        .drag-handle-dots {
          position: absolute;
          top: 6px;
          right: 8px;
          font-size: 0.65rem;
          color: rgba(240, 240, 240, 0.2);
        }

        .day-header-row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          margin-bottom: 8px;
        }

        .day-name {
          font-family: var(--font-headline);
          font-weight: 700;
          font-size: 0.68rem;
          color: var(--on-surface-variant);
        }

        .day-num {
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: 1.2rem;
          color: #ffffff;
        }

        .day-strip-item.selected .day-num {
          color: var(--neon);
        }

        .day-type-chip {
          font-family: var(--font-headline);
          font-weight: 700;
          font-size: 0.55rem;
          letter-spacing: 0.08em;
          padding: 3px 6px;
          margin-bottom: 8px;
          background: rgba(255, 255, 255, 0.04);
          color: var(--on-surface-variant);
          width: fit-content;
        }

        .day-type-chip[data-type='push'] { color: #dfff00; }
        .day-type-chip[data-type='pull'] { color: #c8e8f1; }
        .day-type-chip[data-type='legs'] { color: #ffb4a8; }
        .day-type-chip[data-type='recovery'] { color: #88f0bc; }

        .day-protocol-title {
          font-family: var(--font-headline);
          font-weight: 700;
          font-size: 0.72rem;
          line-height: 1.3;
          color: #ffffff;
          margin-bottom: 12px;
          min-height: 38px;
        }

        .day-footer-meta {
          display: flex;
          justify-content: space-between;
          font-size: 0.62rem;
          color: var(--on-surface-variant);
          padding-top: 8px;
          border-top: 1px solid rgba(240, 240, 240, 0.06);
        }

        .day-completed-badge {
          position: absolute;
          bottom: 6px;
          right: 8px;
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.5rem;
          color: var(--neon);
        }

        /* 3. TIMELINE VIEW */
        .timeline-container {
          display: flex;
          flex-direction: column;
          gap: 0;
          padding-top: 10px;
        }

        .timeline-item {
          display: grid;
          grid-template-columns: 80px 36px 1fr;
          gap: 16px;
        }

        .timeline-time-col {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          padding-top: 2px;
        }

        .timeline-time {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.75rem;
          color: #ffffff;
        }

        .timeline-dur {
          font-size: 0.6rem;
          color: var(--on-surface-variant);
        }

        .timeline-line-marker {
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .timeline-check-node {
          width: 20px;
          height: 20px;
          border: 1px solid rgba(223, 255, 0, 0.4);
          background: #09090d;
          color: var(--neon);
          font-size: 0.7rem;
          font-weight: bold;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
          border-radius: 2px;
        }

        .timeline-item.completed .timeline-check-node {
          background: var(--neon);
          color: #0e0e0e;
        }

        .timeline-connector-line {
          flex: 1;
          width: 1px;
          background: rgba(240, 240, 240, 0.1);
          min-height: 40px;
        }

        .timeline-item:last-child .timeline-connector-line {
          display: none;
        }

        .timeline-content-box {
          background: #09090d;
          border: 1px solid rgba(240, 240, 240, 0.08);
          padding: 14px 18px;
          margin-bottom: 16px;
        }

        .timeline-item.completed .timeline-content-box {
          opacity: 0.55;
        }

        .timeline-item-title-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 4px;
        }

        .timeline-item-title {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.85rem;
          color: #ffffff;
        }

        .timeline-cals-badge {
          font-family: var(--font-headline);
          font-size: 0.6rem;
          color: var(--neon);
        }

        .timeline-notes {
          font-size: 0.72rem;
          color: var(--on-surface-variant);
          line-height: 1.4;
        }

        /* UPCOMING LIST */
        .upcoming-list {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .upcoming-item-card {
          display: flex;
          align-items: center;
          gap: 16px;
          background: #09090d;
          border: 1px solid rgba(240, 240, 240, 0.08);
          padding: 12px 16px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .upcoming-item-card:hover {
          border-color: rgba(223, 255, 0, 0.3);
        }

        .upcoming-item-card.active {
          border-color: var(--neon);
          background: rgba(223, 255, 0, 0.04);
        }

        .upcoming-date-box {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-width: 44px;
          background: rgba(255, 255, 255, 0.03);
          padding: 6px;
        }

        .up-day {
          font-family: var(--font-headline);
          font-size: 0.55rem;
          color: var(--on-surface-variant);
        }

        .up-num {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 1.1rem;
          color: #ffffff;
        }

        .upcoming-info-box {
          flex: 1;
        }

        .upcoming-title {
          font-family: var(--font-headline);
          font-weight: 700;
          font-size: 0.8rem;
          color: #ffffff;
        }

        .upcoming-sub {
          font-size: 0.68rem;
          color: var(--on-surface-variant);
          margin-top: 2px;
        }

        .upcoming-badge-box {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 4px;
        }

        .upcoming-intensity-chip {
          font-family: var(--font-headline);
          font-size: 0.52rem;
          font-weight: 800;
          padding: 2px 6px;
          background: rgba(255, 255, 255, 0.05);
        }

        .upcoming-intensity-chip.high { color: #dfff00; }
        .upcoming-intensity-chip.extreme { color: #ff5540; }
        .upcoming-intensity-chip.moderate { color: #c8e8f1; }
        .upcoming-intensity-chip.low { color: #88f0bc; }

        .upcoming-status {
          font-size: 0.58rem;
          color: var(--on-surface-variant);
        }

        /* EMPTY STATE */
        .schedule-empty-state {
          padding: 40px 20px;
          text-align: center;
          border: 1px dashed rgba(223, 255, 0, 0.2);
        }

        .empty-icon {
          font-size: 2.2rem;
          margin-bottom: 12px;
        }

        .schedule-empty-state h3 {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 1rem;
          color: #ffffff;
          margin-bottom: 6px;
        }

        .schedule-empty-state p {
          font-size: 0.75rem;
          color: var(--on-surface-variant);
          margin-bottom: 20px;
        }

        /* 4. AI COACH PANEL */
        .ai-coach-card {
          border: 1px solid rgba(223, 255, 0, 0.3);
          box-shadow: 0 0 30px rgba(223, 255, 0, 0.05);
        }

        .ai-insight-box {
          background: #09090d;
          border: 1px solid rgba(223, 255, 0, 0.15);
          padding: 16px;
          margin-bottom: 16px;
        }

        .ai-insight-text {
          font-family: var(--font-headline);
          font-weight: 700;
          font-size: 0.85rem;
          line-height: 1.45;
          color: #ffffff;
        }

        .ai-chips-group {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }

        .ai-chip-btn {
          background: #09090d;
          border: 1px solid rgba(240, 240, 240, 0.1);
          color: var(--on-surface);
          font-family: var(--font-headline);
          font-weight: 700;
          font-size: 0.62rem;
          letter-spacing: 0.05em;
          padding: 8px 10px;
          cursor: pointer;
          text-align: left;
          transition: all 0.2s;
        }

        .ai-chip-btn:hover {
          border-color: var(--neon);
          color: var(--neon);
        }

        /* 9. QUICK ACTIONS PANEL */
        .quick-actions-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .quick-action-card {
          display: flex;
          align-items: center;
          gap: 12px;
          background: #09090d;
          border: 1px solid rgba(240, 240, 240, 0.08);
          padding: 12px 14px;
          cursor: pointer;
          text-align: left;
          width: 100%;
          transition: all 0.2s;
        }

        .quick-action-card:hover {
          border-color: var(--neon);
          transform: translateX(2px);
        }

        .qa-icon {
          font-size: 1.2rem;
        }

        .qa-title {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.78rem;
          color: #ffffff;
        }

        .qa-desc {
          font-size: 0.65rem;
          color: var(--on-surface-variant);
          margin-top: 1px;
        }

        /* STATS ROW 6 */
        .stats-row-6 {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 2px;
          margin-top: 16px;
        }

        /* MONTH MATRIX */
        .month-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 2px;
          margin-top: 16px;
          background: rgba(240, 240, 240, 0.08);
        }

        .month-header-cell {
          background: #09090d;
          padding: 8px;
          text-align: center;
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.65rem;
          color: var(--on-surface-variant);
        }

        .month-day-cell {
          background: #09090d;
          min-height: 70px;
          padding: 8px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          transition: background 0.2s;
        }

        .month-day-cell:hover {
          background: var(--surface-high);
        }

        .month-cell-num {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.75rem;
          color: rgba(240, 240, 240, 0.5);
        }

        .month-tag {
          font-family: var(--font-headline);
          font-size: 0.5rem;
          font-weight: 800;
          padding: 2px 4px;
          width: fit-content;
        }

        .month-tag.workout { background: rgba(223, 255, 0, 0.15); color: var(--neon); }
        .month-tag.legs { background: rgba(255, 180, 168, 0.15); color: #ffb4a8; }
        .month-tag.rest { background: rgba(240, 240, 240, 0.05); color: rgba(240, 240, 240, 0.4); }

        .month-pr-badge {
          font-size: 0.5rem;
          color: #dfff00;
          margin-top: 2px;
        }

        /* RESCHEDULE MODAL */
        .reschedule-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(6, 6, 10, 0.85);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .reschedule-modal-box {
          background: #0e0e14;
          border: 1px solid var(--neon);
          width: 100%;
          max-width: 480px;
          padding: 24px;
          box-shadow: 0 0 40px rgba(223, 255, 0, 0.15);
        }

        .reschedule-date-options {
          display: flex;
          flex-direction: column;
          gap: 6px;
          max-height: 220px;
          overflow-y: auto;
        }

        .reschedule-date-btn {
          background: #06060a;
          border: 1px solid rgba(240, 240, 240, 0.1);
          color: #ffffff;
          font-family: var(--font-headline);
          font-size: 0.75rem;
          padding: 10px;
          text-align: left;
          cursor: pointer;
          transition: all 0.2s;
        }

        .reschedule-date-btn:hover {
          border-color: var(--neon);
        }

        .reschedule-date-btn.selected {
          border-color: var(--neon);
          background: rgba(223, 255, 0, 0.1);
          color: var(--neon);
        }

        /* RESPONSIVE LAYOUTS */
        @media (max-width: 1200px) {
          .hero-content-grid {
            grid-template-columns: 1fr;
            gap: 20px;
          }
          .hero-center-scores {
            border-left: none;
            border-right: none;
            padding: 16px 0;
            border-top: 1px solid rgba(240, 240, 240, 0.08);
            border-bottom: 1px solid rgba(240, 240, 240, 0.08);
          }
          .stats-row-6 {
            grid-template-columns: repeat(3, 1fr);
          }
        }

        @media (max-width: 900px) {
          .weekly-strip-grid {
            display: flex;
            overflow-x: auto;
            padding-bottom: 8px;
          }
          .day-strip-item {
            min-width: 130px;
          }
          .content-grid {
            grid-template-columns: 1fr;
          }
          .stats-row-6 {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </div>
  );
}

// Date calculation helpers
function getOffsetDate(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

function getDayName(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toLocaleDateString('en-US', { weekday: 'short' });
}

function getDayNum(offsetDays: number): number {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.getDate();
}

function getTypeIcon(type: string) {
  switch (type.toLowerCase()) {
    case 'push':
      return '⚡';
    case 'pull':
      return '🎯';
    case 'legs':
      return '💥';
    case 'recovery':
      return '🧊';
    case 'rest':
      return '🌙';
    default:
      return '✦';
  }
}
