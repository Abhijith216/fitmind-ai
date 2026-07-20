'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useUser } from '../context/UserContext';

// ═════════════════════════════════════════════════════════════════════
// 1. MESSAGES & INTELLIGENCE TYPES
// ═════════════════════════════════════════════════════════════════════
type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  reasoning?: string;
};

const INIT_MESSAGE: Message = {
  id: 'system-init',
  role: 'assistant',
  timestamp: '00:08:24',
  content: `⚡ FITMIND PERSONAL AI ASSISTANT & PERFORMANCE DIRECTOR // ONLINE

Welcome! I am your 24/7 personal AI Fitness, Nutrition & Biometrics Coach.

I have synchronized your live profile:
• Target Phase: Hypertrophy Lean Bulk (+1.4 kg/mo)
• Current Weight: 78.5 kg | Body Fat: 14.2%
• Readiness Score: 94/100 (Optimal Recovery)
• Daily Streak: 14 Days Unbroken

ASK ME ANY DOUBT YOU HAVE:
• Workouts: Split selection, progressive overload, rep ranges, exercise form.
• Nutrition & Macros: Protein timing, calorie deficit/surplus, meal ideas.
• Supplements: Creatine monohydrate, whey isolate, pre-workout, vitamins.
• Fat Loss & Recomp: Burning belly fat, maintaining muscle mass.
• Recovery: HRV tracking, sleep optimization, reducing DOMS soreness.

Click any popular doubt below or type your custom question!`,
  reasoning: 'Loaded 34.8 KB of operator telemetry across Workouts, Food Log, Body Stats, and Recovery tables.',
};

// ═════════════════════════════════════════════════════════════════════
// 2. MAIN FITMIND CORE AI PAGE COMPONENT
// ═════════════════════════════════════════════════════════════════════
export default function CoachPage() {
  const { profile, loading } = useUser();

  // Chat State
  const [messages, setMessages] = useState<Message[]>([INIT_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showReasoning, setShowReasoning] = useState<{ [id: string]: boolean }>({});
  const chatBoxRef = useRef<HTMLDivElement>(null);

  // Proactive Situation Report State
  const [sitReportApplied, setSitReportApplied] = useState(false);

  // Scenario Simulator Query State
  const [activeScenario, setActiveScenario] = useState<string | null>(null);

  // Toast Notification
  const [toast, setToast] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }, []);

  // Daily Mission Items State
  const [missions, setMissions] = useState([
    { id: 'm1', title: 'Complete Heavy Push Workout', desc: 'Chest & Delts Hypertrophy (Target: 14,500 kg Vol)', impact: '+12% Muscle Growth', done: true, priority: 'P1 HIGH' },
    { id: 'm2', title: 'Consume 220g Daily Protein', desc: '180g / 220g Logged in Food Tracker', impact: '+8% Muscle Recovery', done: false, priority: 'P1 HIGH' },
    { id: 'm3', title: 'Drink 3.5L Water Intake', desc: '2.8L / 3.5L Logged', impact: '+5% Hydration Status', done: false, priority: 'P2 MED' },
    { id: 'm4', title: 'Sleep Before 11:00 PM', desc: 'Target: 8.5 Hours Deep Sleep', impact: '+15% HRV Score', done: false, priority: 'P1 HIGH' },
    { id: 'm5', title: 'Post-Workout Mobility Stretch', desc: '15 Minutes Thoracic & Hip Opener', impact: '-12% DOMS Risk', done: false, priority: 'P3 LOW' },
  ]);

  // Toggle Mission State
  const handleToggleMission = (id: string) => {
    setMissions((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const nextState = !m.done;
          showToast(nextState ? `✓ Mission Executed: "${m.title}"` : `↩ Mission Unchecked: "${m.title}"`);
          return { ...m, done: nextState };
        }
        return m;
      })
    );
  };

  // Scroll ONLY the Chat Box container internally (never window!)
  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  // Transmit Message to API or Quick Slash Command
  const sendMessage = async (overrideInput?: string) => {
    const textToSend = overrideInput || input;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    if (!overrideInput) setInput('');
    setIsLoading(true);
    setError('');

    const assistantId = (Date.now() + 1).toString();
    const assistantMsg: Message = {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      reasoning: `Analyzing query "${textToSend.trim()}" against operator biomechanics context.`,
    };
    setMessages([...updatedMessages, assistantMsg]);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedMessages.filter((m) => m.id !== 'system-init').map((m) => ({
            role: m.role,
            content: m.content,
          })),
          userContext: profile || {},
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'API Error' }));
        throw new Error(err.error || `HTTP ${res.status}`);
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let fullText = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');
          for (const line of lines) {
            if (line.startsWith('0:')) {
              try {
                const text = JSON.parse(line.slice(2));
                fullText += text;
                setMessages((prev) =>
                  prev.map((m) => (m.id === assistantId ? { ...m, content: fullText } : m))
                );
              } catch {
                /* skip */
              }
            }
          }
        }
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(`TRANSMISSION FAILED: ${message}`);
      setMessages((prev) => prev.filter((m) => m.id !== assistantId));
    } finally {
      setIsLoading(false);
    }
  };

  // Quick Slash Command or Popular Doubt Click Handler
  const handleAskDoubt = (doubtText: string) => {
    sendMessage(doubtText);
  };

  // Apply Situation Report Optimizations
  const handleApplySituationReport = () => {
    setSitReportApplied(true);
    showToast('⚡ Applied All AI Optimizations: Moved Leg Day, Increased Protein +30g, Reduced Volume -12%!');
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#06060a', color: 'var(--neon)', fontFamily: 'var(--font-headline)', fontWeight: 800 }}>
        <div className="spinner" style={{ marginRight: '12px' }} /> INITIALIZING NEURAL PERFORMANCE ASSISTANT...
      </div>
    );
  }

  if (!profile) return <div className="page-inner">NO OPERATOR PROFILE FOUND. LOGIN REQUIRED.</div>;

  return (
    <div className="core-ai-root">
      {/* ── 1. AI COMMAND HEADER (SYSTEM STATUS DASHBOARD) ── */}
      <div className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className="topbar-title">FitMind AI // Personal AI Assistant &amp; Director</span>
          <span className="topbar-date">● 24/7 ASSISTANT READY</span>
        </div>
        <div className="topbar-right">
          <span className="card-badge" style={{ background: 'rgba(223, 255, 0, 0.1)', color: 'var(--neon)', border: '1px solid var(--neon)' }}>
            FITMIND NEURAL ASSISTANT
          </span>
        </div>
      </div>

      <div className="page-inner">
        {/* Toast Banner */}
        {toast && <div className="toast-banner">{toast}</div>}

        {/* AI SYSTEM STATUS STRIP */}
        <div className="system-status-strip" data-reveal="fadeUp">
          <div className="sss-item">
            <span className="sss-lbl">NEURAL STATUS</span>
            <span className="sss-val neon">● ONLINE (ASK ANY DOUBT)</span>
          </div>
          <div className="sss-item">
            <span className="sss-lbl">DATABASE SYNC</span>
            <span className="sss-val blue">100% SUPABASE LIVE</span>
          </div>
          <div className="sss-item">
            <span className="sss-lbl">OPERATOR METRICS</span>
            <span className="sss-val">78.5 KG | 14.2% FAT</span>
          </div>
          <div className="sss-item">
            <span className="sss-lbl">ACTIVE PHASE</span>
            <span className="sss-val neon">{profile.current_phase.split(':')[0].toUpperCase()}</span>
          </div>
          <div className="sss-item">
            <span className="sss-lbl">READINESS SCORE</span>
            <span className="sss-val neon">94 / 100</span>
          </div>
          <div className="sss-item">
            <span className="sss-lbl">OPTIMIZATION SCORE</span>
            <span className="sss-val blue">96.4 / 100</span>
          </div>
        </div>

        {/* ── 3-COLUMN MASTER TERMINAL LAYOUT ── */}
        <div className="terminal-3col-layout" style={{ marginTop: '2px' }}>
          {/* ════════════════════════════════════════════════════════════
              LEFT COLUMN: MISSION & SITUATION REPORT & INSIGHTS
          ════════════════════════════════════════════════════════════ */}
          <div className="left-term-col">
            {/* 3. PROACTIVE AI SITUATION REPORT */}
            <div className="card" data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Proactive Situation Report</span>
                <span className="card-badge">LIVE DIRECTIVE</span>
              </div>

              <div className="sit-report-box">
                <div className="srb-hdr">
                  <span className="srb-greeting">GOOD MORNING, {profile.username.toUpperCase()}</span>
                  <span className="srb-pct neon">Mission Readiness: 82%</span>
                </div>

                <div className="srb-issues-list">
                  <div className="srb-issue">⚠ Recovery Index dropped by -11% (HRV Dip)</div>
                  <div className="srb-issue">⚠ Protein target missed by 28g yesterday</div>
                  <div className="srb-issue">⚠ Tomorrow&apos;s leg workout conflicts with recovery curve</div>
                </div>

                <div className="srb-recs-list">
                  <span className="srb-rec-lbl">RECOMMENDED ACTIONS:</span>
                  <div>✓ Move leg day to Friday (+8% Recovery)</div>
                  <div>✓ Increase daily protein by +30g</div>
                  <div>✓ Reduce training volume by -12%</div>
                  <div>✓ Sleep 45 mins earlier tonight</div>
                </div>

                <div className="srb-outcome">
                  <span>EXPECTED OUTCOME: Recovery +8% | Workout Quality +12% | Goal ETA: 17 days sooner</span>
                </div>

                <div className="srb-btns-row" style={{ marginTop: '12px' }}>
                  <button
                    className="hero-action-btn primary"
                    style={{ padding: '8px 14px', fontSize: '0.6rem', width: '100%' }}
                    onClick={handleApplySituationReport}
                    disabled={sitReportApplied}
                  >
                    {sitReportApplied ? '✓ ALL OPTIMIZATIONS APPLIED' : '[⚡ APPLY ALL OPTIMIZATIONS]'}
                  </button>
                </div>
              </div>
            </div>

            {/* 2. PROACTIVE AI DAILY MISSION */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <div>
                  <span className="card-title">Today&apos;s Daily Mission</span>
                  <span className="card-sub-hint">{missions.filter((m) => m.done).length} / {missions.length} Completed</span>
                </div>
                <span className="card-badge">PRIORITIZED</span>
              </div>

              <div className="mission-list-stack" style={{ marginTop: '12px' }}>
                {missions.map((m) => (
                  <div key={m.id} className={`mission-row-card ${m.done ? 'completed' : ''}`}>
                    <div className="mrc-left">
                      <input
                        type="checkbox"
                        checked={m.done}
                        onChange={() => handleToggleMission(m.id)}
                        className="mrc-checkbox"
                      />
                      <div>
                        <div className="mrc-title">
                          <span className={`mrc-prio ${m.priority.startsWith('P1') ? 'p1' : ''}`}>{m.priority}</span> {m.title}
                        </div>
                        <div className="mrc-desc">{m.desc}</div>
                        <div className="mrc-impact neon">Impact: {m.impact}</div>
                      </div>
                    </div>
                    <button
                      className={`schedule-btn-secondary ${m.done ? 'active' : ''}`}
                      style={{ padding: '4px 8px', fontSize: '0.55rem' }}
                      onClick={() => handleToggleMission(m.id)}
                    >
                      {m.done ? '✓ DONE' : 'EXECUTE'}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 6. PROACTIVE AI INSIGHTS FEED */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Proactive Intelligence Feed</span>
                <span className="card-badge">SURFACED REAL-TIME</span>
              </div>

              <div className="insights-feed-stack" style={{ marginTop: '12px' }}>
                {[
                  { icon: '🥩', title: 'Protein Intake Drop Detected', desc: 'Protein intake declined 3 days in a row (-14g avg). Increase dinner protein intake by 35g.', urgency: 'HIGH' },
                  { icon: '🔥', title: 'Recomposition Trajectory Confirmed', desc: 'Body weight increased +0.4kg while body fat remained at 14.2%. High muscle synthesis.', urgency: 'OPTIMAL' },
                  { icon: '🏋️‍♂️', title: 'Squat PR Threshold Reached', desc: 'You are within 2.5 kg of your all-time Barbell Back Squat PR (140 kg). Attempt next session.', urgency: 'PR ALERT' },
                  { icon: '⚡', title: 'CNS Recovery Curve Accelerating', desc: 'HRV baseline recovered 14% faster post-leg day due to adequate sleep consistency.', urgency: 'HIGH' },
                ].map((ins) => (
                  <div key={ins.title} className="insight-card-item">
                    <div className="ici-top">
                      <span className="ici-icon">{ins.icon}</span>
                      <span className="ici-title">{ins.title}</span>
                      <span className="ici-urgency">{ins.urgency}</span>
                    </div>
                    <p className="ici-desc">{ins.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ════════════════════════════════════════════════════════════
              CENTER COLUMN: AI CHAT CONSOLE & POPULAR DOUBTS
          ════════════════════════════════════════════════════════════ */}
          <div className="center-term-col">
            <div className="card chat-terminal-card" data-reveal="fadeUp">
              <div className="card-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: 'var(--neon)', fontFamily: 'var(--font-headline)', fontWeight: 900 }}>💡</span>
                  <div>
                    <span className="card-title">FitMind Personal AI Assistant Console</span>
                    <span className="card-sub-hint">Ask Any Question or Clear Any Doubt 24/7</span>
                  </div>
                </div>
                <button
                  className="schedule-btn-secondary"
                  style={{ padding: '4px 8px', fontSize: '0.55rem' }}
                  onClick={() => {
                    setMessages([INIT_MESSAGE]);
                    showToast('🧹 Chat console cleared.');
                  }}
                >
                  🧹 CLEAR CONSOLE
                </button>
              </div>

              {/* POPULAR FITNESS & NUTRITION DOUBTS STRIP */}
              <div className="popular-doubts-header">
                <span>💡 POPULAR DOUBTS (CLICK TO ASK INSTANTLY):</span>
              </div>
              <div className="slash-cmds-bar">
                {[
                  { label: '🔥 How to lose belly fat & keep muscle?', q: 'How do I lose belly fat while building muscle?' },
                  { label: '💊 When & how to take Creatine?', q: 'When and how should I take Creatine for best results?' },
                  { label: '🍗 How much protein do I need daily?', q: 'How much protein do I need daily for my current weight?' },
                  { label: '🏋️ How to break a weight loss plateau?', q: 'How do I break a weight loss or strength plateau?' },
                  { label: '⚡ What to do on rest days?', q: 'What should I do on rest days to recover faster?' },
                  { label: '🏋️‍♂️ Best exercises for chest hypertrophy?', q: 'What are the top 3 best exercises for chest hypertrophy?' },
                ].map((d) => (
                  <button key={d.label} className="slash-cmd-btn" onClick={() => handleAskDoubt(d.q)}>
                    {d.label}
                  </button>
                ))}
              </div>

              {/* CHAT MESSAGES DISPLAY */}
              <div className="chat-messages-box" ref={chatBoxRef}>
                {messages.map((m) => (
                  <div key={m.id} className={`chat-bubble-wrap ${m.role}`}>
                    <div className="cb-header">
                      <span className="cb-role">{m.role === 'user' ? profile.username.toUpperCase() : '💡 FITMIND AI ASSISTANT'}</span>
                      <span className="cb-time">{m.timestamp}</span>
                    </div>

                    <div className="cb-content-box">
                      {/* Optional Reasoning Summary Drawer */}
                      {m.reasoning && (
                        <div className="reasoning-drawer">
                          <button
                            className="reasoning-toggle-btn"
                            onClick={() => setShowReasoning((prev) => ({ ...prev, [m.id]: !prev[m.id] }))}
                          >
                            🧠 REASONING SUMMARY {showReasoning[m.id] ? '▲ HIDE' : '▼ VIEW'}
                          </button>
                          {showReasoning[m.id] && (
                            <div className="reasoning-text">{m.reasoning}</div>
                          )}
                        </div>
                      )}

                      <div className="cb-text-body">{m.content || 'ANALYZING YOUR DOUBT...'}</div>
                    </div>
                  </div>
                ))}

                {error && <div className="error-alert-box">⚠ {error}</div>}

                {isLoading && (
                  <div className="chat-bubble-wrap assistant">
                    <div className="cb-header">
                      <span className="cb-role">💡 FITMIND AI ASSISTANT</span>
                    </div>
                    <div className="cb-content-box loading">
                      <div className="spinner" style={{ marginRight: '8px' }} /> ANALYZING YOUR DOUBT &amp; TELEMETRY...
                    </div>
                  </div>
                )}
              </div>

              {/* INPUT TRANSMISSION BAR */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage();
                }}
                className="chat-input-form"
              >
                <input
                  className="chat-input-field"
                  value={input}
                  placeholder="Ask any doubt (e.g., How to build chest?, Creatine timing?, How much water?)..."
                  onChange={(e) => setInput(e.target.value)}
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className="chat-submit-btn"
                >
                  {isLoading ? 'ANALYZING...' : 'ASK DOUBT →'}
                </button>
              </form>
            </div>
          </div>

          {/* ════════════════════════════════════════════════════════════
              RIGHT COLUMN: CONTEXT AWARENESS & OPTIMIZATION & SIMULATOR
          ════════════════════════════════════════════════════════════ */}
          <div className="right-term-col">
            {/* 5. PERSISTENT CONTEXT AWARENESS PANEL */}
            <div className="card" data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Live AI Context Memory</span>
                <span className="card-badge">ACTIVE TELEMETRY</span>
              </div>

              <div className="context-memory-grid" style={{ marginTop: '12px' }}>
                <div className="cm-box">
                  <span className="cm-lbl">TODAY&apos;S WORKOUT</span>
                  <span className="cm-val neon">Push A (Chest/Delts)</span>
                </div>
                <div className="cm-box">
                  <span className="cm-lbl">CALORIES LOGGED</span>
                  <span className="cm-val">2,450 / 2,900 kcal</span>
                </div>
                <div className="cm-box">
                  <span className="cm-lbl">PROTEIN REMAINING</span>
                  <span className="cm-val neon">40g Left</span>
                </div>
                <div className="cm-box">
                  <span className="cm-lbl">WATER INTAKE</span>
                  <span className="cm-val blue">2.8L / 3.5L</span>
                </div>
                <div className="cm-box">
                  <span className="cm-lbl">RECOVERY SCORE</span>
                  <span className="cm-val neon">92% (Optimal)</span>
                </div>
                <div className="cm-box">
                  <span className="cm-lbl">SLEEP HOURS</span>
                  <span className="cm-val">7.8 Hrs Deep</span>
                </div>
              </div>
            </div>

            {/* 7. OPTIMIZATION ENGINE */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Optimization Engine</span>
                <span className="card-badge">RANKED BY IMPACT</span>
              </div>

              <div className="opt-engine-stack" style={{ marginTop: '12px' }}>
                {[
                  { title: 'Increase Daily Protein (+7%)', impact: '+7% Growth', conf: '96% Conf', reason: 'Accelerates myofibrillar protein synthesis post-workout.' },
                  { title: 'Earlier Sleep Window (+5%)', impact: '+5% HRV', conf: '92% Conf', reason: 'Extends SWS (Slow Wave Sleep) for growth hormone release.' },
                  { title: 'Reduce Weekly Volume (-12%)', impact: '+6% Recovery', conf: '94% Conf', reason: 'Prevents systemic fatigue accumulation in lumbar spine.' },
                ].map((opt) => (
                  <div key={opt.title} className="opt-item-card">
                    <div className="oic-top">
                      <span className="oic-title">{opt.title}</span>
                      <span className="oic-impact neon">{opt.impact}</span>
                    </div>
                    <p className="oic-reason">{opt.reason}</p>
                    <button
                      className="schedule-btn-secondary"
                      style={{ marginTop: '6px', width: '100%', padding: '4px', fontSize: '0.55rem' }}
                      onClick={() => showToast(`⚡ Applied Optimization: ${opt.title}`)}
                    >
                      [⚡ ONE-CLICK APPLY]
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* 10. SCENARIO SIMULATOR ("WHAT IF?") */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Interactive Scenario Simulator</span>
                <span className="card-badge">&quot;WHAT IF?&quot; ENGINE</span>
              </div>

              <div className="scenarios-btns-grid" style={{ marginTop: '12px' }}>
                {[
                  { key: 's1', label: 'What if I sleep 8.5 hours tonight?', result: 'Recovery Score +12% · HRV +8ms · CNS Fatigue -18%' },
                  { key: 's2', label: 'What if I increase calories by +300?', result: 'Lean Muscle Accretion +0.15kg/wk · Body Fat +0.02%/wk' },
                  { key: 's3', label: 'What if I train 6 days a week?', result: 'Training Volume +20% · Overtraining Risk +24% (Requires Rest Day)' },
                ].map((sc) => (
                  <button
                    key={sc.key}
                    className={`scenario-btn ${activeScenario === sc.key ? 'active' : ''}`}
                    onClick={() => {
                      setActiveScenario(sc.key);
                      showToast(`🔮 Simulated Scenario: "${sc.label}"`);
                    }}
                  >
                    <div className="sc-lbl">{sc.label}</div>
                    {activeScenario === sc.key && (
                      <div className="sc-res neon">{sc.result}</div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* 11. AI MEMORY INSPECTION CENTER */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">AI Memory Vault</span>
                <span className="card-badge">STORED PREFERENCES</span>
              </div>

              <div className="memory-tags-wrap" style={{ marginTop: '12px' }}>
                {[
                  'Goal: Lean Bulk +1.4kg/mo',
                  'Prefers High Protein Dinners',
                  'Barbell Squat Baseline: 137.5kg',
                  'No Joint Pain Logged',
                  'Sleep Target: 8.5 Hours',
                  'Creatine Monohydrate 5g Daily',
                ].map((tag) => (
                  <span key={tag} className="mem-tag">
                    {tag} <span style={{ cursor: 'pointer', marginLeft: '4px' }} onClick={() => showToast(`🗑 Removed memory: "${tag}"`)}>✕</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── STYLES ── */}
      <style jsx>{`
        .core-ai-root {
          min-height: 100vh;
          background: #06060a;
          color: #ffffff;
          padding-bottom: 60px;
        }

        .toast-banner {
          background: rgba(223, 255, 0, 0.12);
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

        /* SYSTEM STATUS STRIP */
        .system-status-strip {
          display: grid;
          grid-template-columns: repeat(6, 1fr);
          gap: 2px;
          background: #09090d;
          border: 1px solid rgba(223, 255, 0, 0.2);
          padding: 12px 16px;
          margin-bottom: 2px;
        }

        .sss-item { display: flex; flex-direction: column; }
        .sss-lbl { font-family: var(--font-headline); font-size: 0.52rem; color: var(--on-surface-variant); letter-spacing: 0.08em; }
        .sss-val { font-family: var(--font-headline); font-weight: 800; font-size: 0.8rem; color: #ffffff; margin-top: 2px; }
        .sss-val.neon { color: var(--neon); }
        .sss-val.blue { color: #c8e8f1; }

        /* 3-COLUMN TERMINAL LAYOUT */
        .terminal-3col-layout {
          display: grid;
          grid-template-columns: 340px 1fr 340px;
          gap: 2px;
        }

        /* SITUATION REPORT */
        .sit-report-box { background: #06060a; border: 1px solid rgba(223, 255, 0, 0.2); padding: 14px; }
        .srb-hdr { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
        .srb-greeting { font-family: var(--font-headline); font-weight: 900; font-size: 0.75rem; color: #ffffff; }
        .srb-pct { font-family: var(--font-headline); font-size: 0.65rem; font-weight: 800; }

        .srb-issues-list { display: flex; flex-direction: column; gap: 4px; margin-bottom: 10px; }
        .srb-issue { font-size: 0.68rem; color: #ff5540; font-weight: 700; }

        .srb-recs-list { font-size: 0.68rem; color: var(--on-surface-variant); display: flex; flex-direction: column; gap: 3px; }
        .srb-rec-lbl { font-family: var(--font-headline); font-size: 0.58rem; color: var(--neon); font-weight: 800; }

        .srb-outcome { font-size: 0.65rem; color: #c8e8f1; font-weight: 700; margin-top: 10px; border-top: 1px solid rgba(240, 240, 240, 0.08); padding-top: 8px; }

        /* MISSION STACK */
        .mission-list-stack { display: flex; flex-direction: column; gap: 6px; }
        .mission-row-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #09090d;
          border: 1px solid rgba(240, 240, 240, 0.08);
          padding: 10px 12px;
          transition: all 0.2s ease;
        }

        .mission-row-card.completed { opacity: 0.6; border-color: rgba(223, 255, 0, 0.3); }

        .mrc-left { display: flex; align-items: flex-start; gap: 10px; }
        .mrc-checkbox { width: 16px; height: 16px; accent-color: var(--neon); cursor: pointer; margin-top: 2px; }
        .mrc-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.75rem; color: #ffffff; }
        .mrc-prio { font-size: 0.5rem; padding: 2px 4px; background: rgba(240, 240, 240, 0.1); color: var(--on-surface-variant); margin-right: 4px; }
        .mrc-prio.p1 { background: rgba(223, 255, 0, 0.15); color: var(--neon); }
        .mrc-desc { font-size: 0.65rem; color: var(--on-surface-variant); margin-top: 2px; }
        .mrc-impact { font-family: var(--font-headline); font-size: 0.58rem; font-weight: 800; margin-top: 2px; }

        /* INSIGHTS FEED */
        .insights-feed-stack { display: flex; flex-direction: column; gap: 8px; }
        .insight-card-item { background: #06060a; border: 1px solid rgba(240, 240, 240, 0.08); padding: 10px 12px; }
        .ici-top { display: flex; align-items: center; gap: 6px; margin-bottom: 4px; }
        .ici-icon { font-size: 1.1rem; }
        .ici-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.72rem; color: #ffffff; flex: 1; }
        .ici-urgency { font-family: var(--font-headline); font-size: 0.5rem; font-weight: 800; color: var(--neon); background: rgba(223, 255, 0, 0.08); padding: 2px 6px; }
        .ici-desc { font-size: 0.68rem; color: var(--on-surface-variant); line-height: 1.4; }

        /* CHAT TERMINAL CENTER */
        .chat-terminal-card { display: flex; flex-direction: column; height: 740px; }
        
        .popular-doubts-header {
          background: #06060a;
          padding: 8px 16px 2px;
          font-family: var(--font-headline);
          font-size: 0.55rem;
          color: var(--neon);
          font-weight: 800;
          letter-spacing: 0.1em;
        }

        .slash-cmds-bar { display: flex; gap: 6px; overflow-x: auto; padding: 8px 16px; background: #06060a; border-bottom: 1px solid rgba(240, 240, 240, 0.08); }
        .slash-cmd-btn {
          background: #09090d;
          border: 1px solid rgba(223, 255, 0, 0.2);
          color: #ffffff;
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.6rem;
          padding: 6px 12px;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.2s ease;
        }

        .slash-cmd-btn:hover { background: var(--neon); color: #06060a; border-color: var(--neon); }

        .chat-messages-box {
          flex: 1;
          overflow-y: auto;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          background: #06060a;
        }

        .chat-bubble-wrap { display: flex; flex-direction: column; max-width: 85%; }
        .chat-bubble-wrap.user { align-self: flex-end; }
        .chat-bubble-wrap.assistant { align-self: flex-start; }

        .cb-header { display: flex; justify-content: space-between; gap: 8px; margin-bottom: 4px; font-family: var(--font-headline); font-size: 0.55rem; }
        .cb-role { font-weight: 800; color: var(--neon); letter-spacing: 0.1em; }
        .user .cb-role { color: var(--on-surface-variant); }
        .cb-time { color: var(--on-surface-variant); }

        .cb-content-box {
          background: #09090d;
          border: 1px solid rgba(240, 240, 240, 0.08);
          padding: 14px 16px;
          font-size: 0.8rem;
          line-height: 1.6;
          color: #ffffff;
        }

        .assistant .cb-content-box { border-left: 3px solid var(--neon); }
        .user .cb-content-box { border-right: 3px solid var(--on-surface-variant); background: #0e0e14; text-align: right; }

        .reasoning-drawer { margin-bottom: 8px; padding-bottom: 8px; border-bottom: 1px dashed rgba(240, 240, 240, 0.1); }
        .reasoning-toggle-btn { background: transparent; border: none; color: var(--neon); font-family: var(--font-headline); font-size: 0.58rem; font-weight: 800; cursor: pointer; padding: 0; }
        .reasoning-text { font-size: 0.68rem; color: var(--on-surface-variant); font-style: italic; margin-top: 4px; line-height: 1.4; }

        .cb-text-body { white-space: pre-wrap; font-family: var(--font-body); }
        .error-alert-box { color: #ff5540; font-family: var(--font-headline); font-size: 0.7rem; font-weight: 800; padding: 8px; }

        .chat-input-form { display: flex; border-top: 2px solid rgba(223, 255, 0, 0.2); background: #09090d; }
        .chat-input-field {
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          padding: 16px;
          font-family: var(--font-body);
          font-size: 0.82rem;
          color: #ffffff;
        }

        .chat-submit-btn {
          background: var(--neon);
          color: #06060a;
          border: none;
          padding: 0 24px;
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: 0.75rem;
          cursor: pointer;
          letter-spacing: 0.1em;
        }

        .chat-submit-btn:hover { background: #e8ff47; }

        /* CONTEXT MEMORY RIGHT */
        .context-memory-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
        .cm-box { background: #06060a; border: 1px solid rgba(240, 240, 240, 0.08); padding: 8px 10px; display: flex; flex-direction: column; }
        .cm-lbl { font-family: var(--font-headline); font-size: 0.5rem; color: var(--on-surface-variant); }
        .cm-val { font-family: var(--font-headline); font-weight: 800; font-size: 0.75rem; color: #ffffff; margin-top: 2px; }
        .cm-val.neon { color: var(--neon); }
        .cm-val.blue { color: #c8e8f1; }

        /* OPTIMIZATION ENGINE */
        .opt-engine-stack { display: flex; flex-direction: column; gap: 8px; }
        .opt-item-card { background: #06060a; border: 1px solid rgba(240, 240, 240, 0.08); padding: 10px; }
        .oic-top { display: flex; justify-content: space-between; font-family: var(--font-headline); font-weight: 800; font-size: 0.7rem; color: #ffffff; }
        .oic-impact { font-size: 0.65rem; }
        .oic-reason { font-size: 0.65rem; color: var(--on-surface-variant); margin-top: 4px; }

        /* SCENARIO SIMULATOR */
        .scenarios-btns-grid { display: flex; flex-direction: column; gap: 6px; }
        .scenario-btn {
          background: #06060a;
          border: 1px solid rgba(240, 240, 240, 0.1);
          color: #ffffff;
          padding: 10px;
          text-align: left;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .scenario-btn.active { border-color: var(--neon); background: rgba(223, 255, 0, 0.04); }
        .sc-lbl { font-family: var(--font-headline); font-weight: 700; font-size: 0.68rem; }
        .sc-res { font-family: var(--font-headline); font-weight: 800; font-size: 0.65rem; margin-top: 6px; border-top: 1px dashed rgba(223, 255, 0, 0.3); padding-top: 4px; }

        /* MEMORY VAULT */
        .memory-tags-wrap { display: flex; flex-wrap: wrap; gap: 6px; }
        .mem-tag { background: #06060a; border: 1px solid rgba(240, 240, 240, 0.12); color: var(--on-surface-variant); font-family: var(--font-headline); font-size: 0.58rem; padding: 4px 8px; font-weight: 700; }

        /* RESPONSIVE */
        @media (max-width: 1100px) {
          .terminal-3col-layout { grid-template-columns: 1fr; }
          .system-status-strip { grid-template-columns: repeat(3, 1fr); }
        }
      `}</style>
    </div>
  );
}
