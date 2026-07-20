'use client';
import React, { useState, useMemo, useCallback } from 'react';
import { useUser } from '../context/UserContext';

// ═════════════════════════════════════════════════════════════════════
// 1. ATHLETES & LEADERBOARD DATABASE
// ═════════════════════════════════════════════════════════════════════
interface Athlete {
  rank: number;
  id: string;
  name: string;
  avatar: string;
  league: 'Legend' | 'Elite' | 'Diamond' | 'Platinum' | 'Gold' | 'Silver' | 'Bronze';
  fitmindScore: number;
  rankDelta: number;
  streak: number;
  completionPct: number;
  volumeKg: number;
  phase: string;
  isMe?: boolean;
  region: string;
}

const GLOBAL_ATHLETES: Athlete[] = [
  { rank: 1, id: 'a1', name: 'MARCUS V. "TITAN"', avatar: '⚡', league: 'Legend', fitmindScore: 985, rankDelta: 0, streak: 42, completionPct: 99.2, volumeKg: 142500, phase: 'Hypertrophy Bulk', region: 'NYC Metro' },
  { rank: 2, id: 'a2', name: 'SARAH H. "VALKYRIE"', avatar: '👑', league: 'Elite', fitmindScore: 962, rankDelta: 2, streak: 35, completionPct: 98.5, volumeKg: 118400, phase: 'Body Recomp', region: 'London UK' },
  { rank: 3, id: 'a3', name: 'ALEX R. "CYBER"', avatar: '🤖', league: 'Elite', fitmindScore: 948, rankDelta: -1, streak: 28, completionPct: 97.0, volumeKg: 105200, phase: 'Aggressive Cut', region: 'Tokyo' },
  { rank: 4, id: 'a4', name: 'ELENA K. "PHOENIX"', avatar: '🔥', league: 'Diamond', fitmindScore: 930, rankDelta: 4, streak: 21, completionPct: 96.4, volumeKg: 94000, phase: 'Lean Bulk', region: 'Berlin' },
  { rank: 5, id: 'a5', name: 'BEASTMODE BRO', avatar: '🦁', league: 'Diamond', fitmindScore: 915, rankDelta: -2, streak: 19, completionPct: 95.0, volumeKg: 88500, phase: 'Powerlifting', region: 'NYC Metro' },
  { rank: 6, id: 'a6', name: 'SWOLE MAULER', avatar: '⚔️', league: 'Diamond', fitmindScore: 890, rankDelta: 1, streak: 16, completionPct: 94.2, volumeKg: 82100, phase: 'Hypertrophy', region: 'Sydney' },
  { rank: 7, id: 'a7', name: 'CHRIS P. "APEX"', avatar: '🐺', league: 'Platinum', fitmindScore: 875, rankDelta: 3, streak: 12, completionPct: 92.8, volumeKg: 76400, phase: 'Athletic Prep', region: 'Toronto' },
  { rank: 8, id: 'a8', name: 'GYM SERPENT', avatar: '🐍', league: 'Platinum', fitmindScore: 860, rankDelta: -3, streak: 10, completionPct: 91.5, volumeKg: 71000, phase: 'Maintenance', region: 'LA Metro' },
  { rank: 9, id: 'a9', name: 'IRON PHOENIX', avatar: '🦅', league: 'Gold', fitmindScore: 840, rankDelta: 2, streak: 8, completionPct: 89.0, volumeKg: 65200, phase: 'Fat Loss', region: 'Chicago' },
  { rank: 10, id: 'a10', name: 'MAX POWER X', avatar: '🦾', league: 'Gold', fitmindScore: 825, rankDelta: -1, streak: 7, completionPct: 88.2, volumeKg: 59800, phase: 'Lean Bulk', region: 'NYC Metro' },
];

// ═════════════════════════════════════════════════════════════════════
// 2. ACHIEVEMENTS GALLERY
// ═════════════════════════════════════════════════════════════════════
interface Achievement {
  id: string;
  title: string;
  desc: string;
  icon: string;
  rarity: 'Legendary' | 'Epic' | 'Rare' | 'Common';
  unlocked: boolean;
  xp: number;
}

const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: 'ac1', title: 'IRON KING 100', desc: 'Log 100 verified heavy training sessions', icon: '👑', rarity: 'Legendary', unlocked: true, xp: 2500 },
  { id: 'ac2', title: '365 DAY UNBROKEN', desc: 'Maintain an active daily logging streak for a full year', icon: '🔥', rarity: 'Legendary', unlocked: false, xp: 5000 },
  { id: 'ac3', title: 'NUTRITION MASTER', desc: 'Hit exact protein and calorie targets 30 days in a row', icon: '🥩', rarity: 'Epic', unlocked: true, xp: 1500 },
  { id: 'ac4', title: 'RECOVERY CHAMPION', desc: 'Achieve 95%+ HRV recovery score post leg workout', icon: '⚡', rarity: 'Epic', unlocked: true, xp: 1200 },
  { id: 'ac5', title: 'BEAST MODE OVERLOAD', desc: 'Move over 20,000 kg total volume in a single workout', icon: '🏋️‍♂️', rarity: 'Rare', unlocked: true, xp: 800 },
  { id: 'ac6', title: 'MARATHON WEEK', desc: 'Complete 7 workouts in 7 consecutive days', icon: '🏃', rarity: 'Rare', unlocked: false, xp: 900 },
];

// ═════════════════════════════════════════════════════════════════════
// 3. WEEKLY CHALLENGES
// ═════════════════════════════════════════════════════════════════════
interface Challenge {
  id: string;
  title: string;
  desc: string;
  progress: number;
  max: number;
  unit: string;
  xpReward: number;
  badgeReward: string;
  timeLeft: string;
  difficulty: 'Beast' | 'Standard' | 'Easy';
  joined: boolean;
}

const INITIAL_CHALLENGES: Challenge[] = [
  { id: 'c1', title: '5x Heavy Workouts Sprint', desc: 'Complete 5 hypertrophy or strength sessions', progress: 4, max: 5, unit: 'Sessions', xpReward: 500, badgeReward: '🏋️‍♂️ IRON SPRINT', timeLeft: '2 Days Left', difficulty: 'Standard', joined: true },
  { id: 'c2', title: '3,000 Active Calorie Burn', desc: 'Burn 3,000 active training calories', progress: 2450, max: 3000, unit: 'kcal', xpReward: 400, badgeReward: '🔥 CALORIE SHRED', timeLeft: '2 Days Left', difficulty: 'Standard', joined: true },
  { id: 'c3', title: 'Protein Perfection 7 Days', desc: 'Hit daily 200g protein target 7 days unbroken', progress: 6, max: 7, unit: 'Days', xpReward: 600, badgeReward: '🍗 ANABOLIC MASTER', timeLeft: '1 Day Left', difficulty: 'Beast', joined: true },
  { id: 'c4', title: '25 Liters Hydration Station', desc: 'Log 25.0L total water intake this week', progress: 21.5, max: 25.0, unit: 'Liters', xpReward: 350, badgeReward: '💧 HYDRATED ALPHA', timeLeft: '2 Days Left', difficulty: 'Easy', joined: false },
];

// ═════════════════════════════════════════════════════════════════════
// 4. MAIN LEADERBOARD PAGE COMPONENT
// ═════════════════════════════════════════════════════════════════════
export default function LeaderboardPage() {
  const { profile, loading } = useUser();

  // Filter Tabs State
  const [boardFilter, setBoardFilter] = useState<'global' | 'diamond' | 'friends' | 'region' | 'bulk'>('global');

  // Search Query
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & State
  const [previewAthlete, setPreviewAthlete] = useState<Athlete | null>(null);
  const [showLeagueRules, setShowLeagueRules] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [rivalModalTarget, setRivalModalTarget] = useState<Athlete | null>(null);
  const [selectedTierDetail, setSelectedTierDetail] = useState<string | null>(null);
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);

  // Dynamic Challenges State
  const [challenges, setChallenges] = useState<Challenge[]>(INITIAL_CHALLENGES);

  // Dynamic Achievements State
  const [achievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);

  // Live Activity Feed Reactions Count State
  const [reactions, setReactions] = useState<{ [id: string]: number }>({
    r1: 42,
    r2: 18,
    r3: 29,
    r4: 35,
  });

  // Toast Banner State
  const [toast, setToast] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }, []);

  // FitMind Score baseline
  const myFitmindScore = 912;

  // Construct Dynamic Board incorporating User Profile
  const fullBoard = useMemo(() => {
    const userAthlete: Athlete = {
      rank: 5,
      id: 'me',
      name: profile?.username?.toUpperCase() || 'GUEST OPERATOR',
      avatar: '🦾',
      league: 'Diamond',
      fitmindScore: myFitmindScore,
      rankDelta: 18,
      streak: profile?.active_streak || 14,
      completionPct: 95.8,
      volumeKg: 88600,
      phase: profile?.current_phase || 'Hypertrophy Bulk',
      isMe: true,
      region: 'NYC Metro',
    };

    const combined = [...GLOBAL_ATHLETES.filter((a) => a.id !== 'a5'), userAthlete];
    combined.sort((a, b) => b.fitmindScore - a.fitmindScore);
    return combined.map((a, idx) => ({ ...a, rank: idx + 1 }));
  }, [profile, myFitmindScore]);

  // Filtered Leaderboard List
  const filteredBoard = useMemo(() => {
    let list = fullBoard;
    if (boardFilter === 'diamond') list = list.filter((a) => a.league === 'Diamond' || a.league === 'Elite' || a.league === 'Legend');
    if (boardFilter === 'friends') list = list.filter((a) => a.isMe || a.rank <= 5);
    if (boardFilter === 'region') list = list.filter((a) => a.region === 'NYC Metro');
    if (boardFilter === 'bulk') list = list.filter((a) => a.phase.toLowerCase().includes('bulk'));

    if (searchQuery.trim()) {
      list = list.filter((a) => a.name.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    return list;
  }, [fullBoard, boardFilter, searchQuery]);

  // Reaction Handler
  const handleReact = (id: string) => {
    setReactions((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
    showToast(`🔥 Sent reaction to athlete event!`);
  };

  // Challenge Toggle Handler
  const handleToggleChallenge = (id: string) => {
    setChallenges((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const nextState = !c.joined;
          showToast(nextState ? `🎯 Joined Challenge: "${c.title}"` : `↩ Left Challenge: "${c.title}"`);
          return { ...c, joined: nextState };
        }
        return c;
      })
    );
  };

  // Issue Rival Challenge Handler
  const handleIssueRivalry = (ath: Athlete) => {
    setRivalModalTarget(ath);
  };

  const handleConfirmRivalry = () => {
    if (rivalModalTarget) {
      showToast(`⚔️ Issued 24-Hour Rep Battle to ${rivalModalTarget.name}!`);
      setRivalModalTarget(null);
    }
  };

  if (loading) {
    return (
      <div className="page-inner" style={{ color: 'var(--neon)', display: 'flex', alignItems: 'center', gap: '12px', padding: '40px' }}>
        <div className="spinner" /> INITIALIZING COMPETITIVE LEADERBOARD OS...
      </div>
    );
  }

  if (!profile) return <div className="page-inner">NO OPERATOR PROFILE FOUND.</div>;

  const myStats = fullBoard.find((a) => a.isMe) || fullBoard[4];

  return (
    <div className="leaderboard-root">
      {/* ── TOPBAR ── */}
      <div className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className="topbar-title">FitMind AI // Competitive Performance Hub</span>
          <span className="topbar-date">● DIAMOND LEAGUE SEASON 4</span>
        </div>
        <div className="topbar-right">
          <button className="schedule-btn-secondary" onClick={() => setShowInviteModal(true)}>
            🤝 INVITE FRIENDS
          </button>
          <button className="schedule-btn-primary" onClick={() => setShowShareModal(true)}>
            📤 SHARE RANKING
          </button>
        </div>
      </div>

      <div className="page-inner">
        {/* Toast Notification Banner */}
        {toast && <div className="toast-banner">{toast}</div>}

        {/* ── 1. HERO COMPETITIVE DASHBOARD ── */}
        <div className="hero-comp-card" data-reveal="fadeUp">
          <div className="hero-glow-bg" />
          <div className="hero-comp-grid">
            {/* Left Column: Personal Rank & League Status */}
            <div>
              <div className="hero-eyebrow">
                OPERATOR: {profile.username.toUpperCase()} // LEAGUE: {myStats.league.toUpperCase()} // SEASON ENDS IN 2 DAYS
              </div>

              <div className="rank-title-row">
                <span className="rank-large-num">#{myStats.rank}</span>
                <div>
                  <h1 className="hero-title">{myStats.league.toUpperCase()} LEAGUE STANDINGS</h1>
                  <span className="rank-delta-badge neon">▲ +18 PLACES THIS WEEK</span>
                </div>
              </div>

              <div className="hero-kpi-row">
                <div className="kpi-mini">
                  <span className="km-lbl">FITMIND SCORE</span>
                  <span className="km-val neon">{myStats.fitmindScore} PTS</span>
                </div>
                <div className="kpi-mini">
                  <span className="km-lbl">GLOBAL PERCENTILE</span>
                  <span className="km-val blue">TOP 3.2%</span>
                </div>
                <div className="kpi-mini">
                  <span className="km-lbl">REGIONAL RANK</span>
                  <span className="km-val">#3 NYC METRO</span>
                </div>
                <div className="kpi-mini">
                  <span className="km-lbl">ACTIVE STREAK</span>
                  <span className="km-val neon">{myStats.streak} DAYS 🔥</span>
                </div>
              </div>

              {/* AI Competitive Directive */}
              <div className="neural-directive-box">
                <span className="nd-tag">⚡ NEURAL COMPETITIVE DIRECTIVE</span>
                <p className="nd-text">
                  &quot;You&apos;ve climbed 18 places this week! Completing 1 more workout and hitting your protein goal until Sunday gives a 94% chance of promotion into the Legend League.&quot;
                </p>
              </div>

              <div className="hero-actions-row">
                <button className="hero-action-btn primary" onClick={() => setShowLeagueRules(true)}>
                  🏆 LEAGUE RULES &amp; PROMOTION
                </button>
                <button className="hero-action-btn secondary" onClick={() => handleIssueRivalry(fullBoard[0])}>
                  ⚔️ CHALLENGE RIVAL
                </button>
                <button className="hero-action-btn secondary" onClick={() => setShowShareModal(true)}>
                  📤 SHARE CARD
                </button>
              </div>
            </div>

            {/* Right Column: 4. FITMIND SCORE WEIGHTED BREAKDOWN */}
            <div className="score-breakdown-card">
              <div className="sbc-header">
                <span className="sbc-title">FITMIND COMPOSITE SCORE BREAKDOWN</span>
                <span className="sbc-score">{myStats.fitmindScore} / 1000 PTS</span>
              </div>

              <p className="sbc-sub">Rewards consistency, nutrition &amp; recovery over raw weight lifted</p>

              <div className="score-bars-list">
                {[
                  { name: 'Workout Consistency (25%)', val: '242 / 250 Pts', pct: 97, color: 'var(--neon)' },
                  { name: 'Goal Completion (20%)', val: '190 / 200 Pts', pct: 95, color: '#c8e8f1' },
                  { name: 'Nutrition Adherence (15%)', val: '142 / 150 Pts', pct: 94, color: 'var(--neon)' },
                  { name: 'Recovery Score (15%)', val: '138 / 150 Pts', pct: 92, color: '#c8e8f1' },
                  { name: 'Strength Progress (15%)', val: '135 / 150 Pts', pct: 90, color: '#ffffff' },
                  { name: 'Body Composition (10%)', val: '95 / 100 Pts', pct: 95, color: 'var(--neon)' },
                ].map((b) => (
                  <div key={b.name} className="sbar-item">
                    <div className="sbar-top">
                      <span>{b.name}</span>
                      <span style={{ color: b.color }}>{b.val}</span>
                    </div>
                    <div className="sbar-track">
                      <div className="sbar-fill" style={{ width: `${b.pct}%`, background: b.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── 5. SEASONAL LEAGUES PROGRESSION BAR ── */}
        <div className="card" data-reveal="fadeUp">
          <div className="card-header">
            <div>
              <span className="card-title">Seasonal League Hierarchy &amp; Promotion Zone</span>
              <span className="card-sub-hint">Click any tier for score thresholds and season rewards</span>
            </div>
            <span className="card-badge">SEASON 4 LIVE</span>
          </div>

          <div className="leagues-stepper-row">
            {['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Elite', 'Legend'].map((tier, idx) => {
              const isCurrent = tier === myStats.league;
              return (
                <div
                  key={tier}
                  className={`tier-step ${isCurrent ? 'active' : ''}`}
                  onClick={() => setSelectedTierDetail(tier)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="tier-icon">{idx === 6 ? '👑' : idx >= 4 ? '💎' : '🛡️'}</div>
                  <span className="tier-name">{tier.toUpperCase()}</span>
                  {isCurrent && <span className="tier-tag">YOUR TIER</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* ── 3. INTERACTIVE LEADERBOARD & 6/10. AI COACH SIDEBAR ── */}
        <div className="content-grid-2" style={{ marginTop: '2px' }}>
          {/* Left Column: Interactive Leaderboard Table */}
          <div className="board-left-col">
            <div className="card" data-reveal="fadeUp">
              <div className="card-header">
                <div>
                  <span className="card-title">FitMind AI Global Standings</span>
                  <span className="card-sub-hint">{filteredBoard.length} Ranked Athletes</span>
                </div>
                {/* Search Bar */}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    className="modal-input"
                    style={{ width: '200px', marginBottom: 0, padding: '6px 12px', fontSize: '0.75rem' }}
                    placeholder="🔍 Search athlete name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      className="schedule-btn-secondary"
                      style={{ padding: '4px 8px', fontSize: '0.6rem' }}
                      onClick={() => setSearchQuery('')}
                    >
                      ✕ CLEAR
                    </button>
                  )}
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="board-tabs-bar">
                {[
                  { key: 'global', label: '🌍 GLOBAL' },
                  { key: 'diamond', label: '💎 DIAMOND LEAGUE' },
                  { key: 'friends', label: '👥 FRIENDS & RIVALS' },
                  { key: 'region', label: '📍 NYC METRO' },
                  { key: 'bulk', label: '💪 BULK LEAGUE' },
                ].map((t) => (
                  <button
                    key={t.key}
                    className={`b-tab ${boardFilter === t.key ? 'active' : ''}`}
                    onClick={() => {
                      setBoardFilter(t.key as any);
                      showToast(`📊 Filtered leaderboard to ${t.label}`);
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Leaderboard Table List */}
              <div className="board-table-list">
                {filteredBoard.map((ath) => (
                  <div
                    key={ath.id}
                    className={`board-row-card ${ath.isMe ? 'me-highlight' : ''}`}
                    onClick={() => setPreviewAthlete(ath)}
                  >
                    <div className={`rank-num-box rank-${ath.rank}`}>
                      #{ath.rank}
                    </div>

                    <div className="ath-avatar-box">{ath.avatar}</div>

                    <div className="ath-info-col">
                      <div className="ath-name-row">
                        <span className="ath-name">{ath.name} {ath.isMe ? ' (YOU)' : ''}</span>
                        <span className="ath-league-tag">{ath.league.toUpperCase()}</span>
                      </div>
                      <div className="ath-sub-meta">
                        <span>{ath.phase}</span> · <span>{ath.region}</span> · <span className="neon">{ath.streak} Day Streak 🔥</span>
                      </div>
                    </div>

                    <div className="ath-delta-box">
                      {ath.rankDelta > 0 ? (
                        <span className="delta-up">▲ +{ath.rankDelta}</span>
                      ) : ath.rankDelta < 0 ? (
                        <span className="delta-down">▼ {ath.rankDelta}</span>
                      ) : (
                        <span className="delta-flat">● --</span>
                      )}
                    </div>

                    <div className="ath-score-col">
                      <span className="ath-score-val">{ath.fitmindScore} PTS</span>
                      <span className="ath-vol">{ath.volumeKg.toLocaleString()} kg Vol</span>
                    </div>

                    <button
                      className="mc-btn"
                      style={{ padding: '6px 10px', fontSize: '0.6rem' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleIssueRivalry(ath);
                      }}
                    >
                      ⚔️ CHALLENGE
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: AI Competitive Coach & 6. Weekly Challenges */}
          <div className="sidebar-right-col">
            {/* 10. AI COMPETITIVE COACH */}
            <div className="card" data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">AI Competitive Coach</span>
                <span className="card-badge">PROMOTION INTEL</span>
              </div>

              <div className="coach-feed-list">
                <div className="cfeed-item">
                  <div className="cf-top">
                    <span className="cf-icon">🏆</span>
                    <span className="cf-title">Promotion Threshold Warning</span>
                  </div>
                  <p className="cf-text">You are 18 Pts away from #4 rank. Completing 1 more workout before Sunday secures promotion to Legend League.</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                    <span className="cf-impact neon">Impact: +25 Rank Pts</span>
                    <button
                      className="schedule-btn-primary"
                      style={{ padding: '4px 8px', fontSize: '0.55rem' }}
                      onClick={() => showToast('⚡ Scheduled Heavy Session for Today!')}
                    >
                      ⚡ APPLY BOOST
                    </button>
                  </div>
                </div>

                <div className="cfeed-item">
                  <div className="cf-top">
                    <span className="cf-icon">🥩</span>
                    <span className="cf-title">Nutrition Score Limiter</span>
                  </div>
                  <p className="cf-text">Your protein adherence is currently at 94%. Hitting 200g protein today adds +15 Pts to your FitMind Score.</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
                    <span className="cf-impact blue">Impact: +15 Rank Pts</span>
                    <button
                      className="schedule-btn-primary"
                      style={{ padding: '4px 8px', fontSize: '0.55rem' }}
                      onClick={() => showToast('🥩 Protein Goal Target Locked at 200g!')}
                    >
                      ⚡ LOCK TARGET
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 6. WEEKLY CHALLENGES */}
            <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
              <div className="card-header">
                <span className="card-title">Weekly Community Challenges</span>
                <span className="card-badge">BONUS XP</span>
              </div>

              <div className="challenges-stack">
                {challenges.map((ch) => (
                  <div key={ch.id} className="ch-card">
                    <div className="ch-top">
                      <span className="ch-title">{ch.title}</span>
                      <span className="ch-xp">+{ch.xpReward} XP</span>
                    </div>
                    <p className="ch-desc">{ch.desc}</p>
                    <div className="ch-progress-bar">
                      <div className="ch-fill" style={{ width: `${Math.min(100, (ch.progress / ch.max) * 100)}%` }} />
                    </div>
                    <div className="ch-bottom-row">
                      <span className="ch-prog-txt">{ch.progress} / {ch.max} {ch.unit}</span>
                      <button
                        className={`schedule-btn-secondary ${ch.joined ? 'active' : ''}`}
                        style={{ padding: '4px 10px', fontSize: '0.58rem' }}
                        onClick={() => handleToggleChallenge(ch.id)}
                      >
                        {ch.joined ? '✓ IN PROGRESS' : '+ JOIN'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── 8. ACHIEVEMENT GALLERY ── */}
        <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
          <div className="card-header">
            <div>
              <span className="card-title">Collectible Achievement Trophies</span>
              <span className="card-sub-hint">Click any badge for unlock requirements and XP rewards</span>
            </div>
            <span className="card-badge">TROPHY ROOM</span>
          </div>

          <div className="achievements-grid">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className={`ach-badge-card ${ach.unlocked ? 'unlocked' : 'locked'}`}
                onClick={() => setSelectedAchievement(ach)}
                style={{ cursor: 'pointer' }}
              >
                <div className="ab-icon">{ach.icon}</div>
                <div className="ab-rarity">{ach.rarity.toUpperCase()}</div>
                <h4 className="ab-title">{ach.title}</h4>
                <p className="ab-desc">{ach.desc}</p>
                <div className="ab-xp">+{ach.xp} XP</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── 9. COMMUNITY ACTIVITY FEED WITH LIVE EMOJI REACTIONS ── */}
        <div className="card" style={{ marginTop: '2px' }} data-reveal="fadeUp">
          <div className="card-header">
            <span className="card-title">Live Community Activity Stream</span>
            <span className="card-badge">REAL-TIME EVENTS</span>
          </div>

          <div className="activity-feed-list">
            {[
              { id: 'r1', name: 'Marcus V.', event: 'reached Legend League Tier #1!', time: '10 Mins Ago', icon: '👑' },
              { id: 'r2', name: 'Sarah H.', event: 'hit a new Barbell Bench Press PR of 115 kg!', time: '25 Mins Ago', icon: '🏋️‍♀️' },
              { id: 'r3', name: 'Alex R.', event: 'completed a 30-Day Unbroken Logging Streak!', time: '1 Hour Ago', icon: '🔥' },
              { id: 'r4', name: 'Elena K.', event: 'completed the 5x Heavy Workouts Sprint Challenge!', time: '2 Hours Ago', icon: '⚡' },
            ].map((feed) => (
              <div key={feed.id} className="feed-item-row">
                <span className="feed-icon">{feed.icon}</span>
                <div className="feed-content">
                  <div className="feed-text">
                    <strong>{feed.name}</strong> {feed.event}
                  </div>
                  <div className="feed-time">{feed.time}</div>
                </div>

                <div className="feed-reactions">
                  <button className="react-btn" onClick={() => handleReact(feed.id)}>
                    🔥 {reactions[feed.id] || 0}
                  </button>
                  <button className="react-btn" onClick={() => handleReact(feed.id)}>
                    👏
                  </button>
                  <button className="react-btn" onClick={() => handleReact(feed.id)}>
                    💪
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── ATHLETE PROFILE PREVIEW MODAL ── */}
      {previewAthlete && (
        <div className="modal-overlay" onClick={() => setPreviewAthlete(null)}>
          <div className="modal-content-box" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '2rem' }}>{previewAthlete.avatar}</span>
                <div>
                  <span className="card-title">{previewAthlete.league.toUpperCase()} ATHLETE PROFILE</span>
                  <h2 className="modal-title">{previewAthlete.name}</h2>
                </div>
              </div>
              <button className="clear-search-btn" onClick={() => setPreviewAthlete(null)}>
                ✕
              </button>
            </div>

            <div className="modal-body" style={{ marginTop: '16px' }}>
              <div className="ath-modal-grid">
                <div className="am-box">
                  <span className="am-lbl">FITMIND SCORE</span>
                  <span className="am-val neon">{previewAthlete.fitmindScore} PTS</span>
                </div>
                <div className="am-box">
                  <span className="am-lbl">GLOBAL RANK</span>
                  <span className="am-val">#{previewAthlete.rank}</span>
                </div>
                <div className="am-box">
                  <span className="am-lbl">ACTIVE STREAK</span>
                  <span className="am-val neon">{previewAthlete.streak} DAYS</span>
                </div>
                <div className="am-box">
                  <span className="am-lbl">TOTAL VOLUME</span>
                  <span className="am-val blue">{previewAthlete.volumeKg.toLocaleString()} KG</span>
                </div>
              </div>

              <div className="neural-directive-box" style={{ marginTop: '16px' }}>
                <span className="nd-tag">⚡ ATHLETE PERFORMANCE SUMMARY</span>
                <p className="nd-text">
                  Currently in {previewAthlete.phase} phase in {previewAthlete.region}. Workout completion rate is {previewAthlete.completionPct}%.
                </p>
              </div>

              <button
                className="hero-action-btn primary"
                style={{ width: '100%', marginTop: '16px' }}
                onClick={() => {
                  handleIssueRivalry(previewAthlete);
                  setPreviewAthlete(null);
                }}
              >
                ⚔️ ISSUE 24-HOUR RIVALRY CHALLENGE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── LEAGUE RULES MODAL ── */}
      {showLeagueRules && (
        <div className="modal-overlay" onClick={() => setShowLeagueRules(false)}>
          <div className="modal-content-box" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <span className="card-title">FitMind AI League Rules &amp; Tier Benefits</span>
                <h2 className="modal-title">SEASON 4 PROMOTION PROTOCOL</h2>
              </div>
              <button className="clear-search-btn" onClick={() => setShowLeagueRules(false)}>
                ✕
              </button>
            </div>
            <div className="modal-body" style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="neural-directive-box">
                <span className="nd-tag">🏆 PROMOTION / RELEGATION RULES</span>
                <p className="nd-text">
                  - **Promotion Zone**: Top 10% of athletes in each league tier advance to the next higher league every Sunday at 23:59 UTC.<br />
                  - **Safe Zone**: Ranks between 11% and 85% remain in their current tier.<br />
                  - **Relegation Zone**: Bottom 15% move down one tier for the upcoming week.
                </p>
              </div>
              <button className="hero-action-btn primary" onClick={() => setShowLeagueRules(false)}>
                ✓ UNDERSTOOD
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── RIVALRY CHALLENGE MODAL ── */}
      {rivalModalTarget && (
        <div className="modal-overlay" onClick={() => setRivalModalTarget(null)}>
          <div className="modal-content-box" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <span className="card-title">ISSUE RIVALRY CHALLENGE</span>
                <h2 className="modal-title">VS {rivalModalTarget.name}</h2>
              </div>
              <button className="clear-search-btn" onClick={() => setRivalModalTarget(null)}>
                ✕
              </button>
            </div>
            <div className="modal-body" style={{ marginTop: '16px' }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--on-surface)', marginBottom: '16px' }}>
                Wager 500 XP in a 24-Hour Rep Battle. The athlete with the highest FitMind Score increase over the next 24 hours wins the wager!
              </p>
              <div className="hero-btn-group">
                <button className="hero-action-btn primary" style={{ flex: 1 }} onClick={handleConfirmRivalry}>
                  ⚔️ CONFIRM CHALLENGE WAGER (500 XP)
                </button>
                <button className="hero-action-btn secondary" onClick={() => setRivalModalTarget(null)}>
                  CANCEL
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── SHARE CARD MODAL ── */}
      {showShareModal && (
        <div className="modal-overlay" onClick={() => setShowShareModal(false)}>
          <div className="modal-content-box" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <span className="card-title">SHARE YOUR RANKING CARD</span>
                <h2 className="modal-title">RANK #{myStats.rank} — DIAMOND LEAGUE</h2>
              </div>
              <button className="clear-search-btn" onClick={() => setShowShareModal(false)}>
                ✕
              </button>
            </div>
            <div className="modal-body" style={{ marginTop: '16px', textAlign: 'center' }}>
              <div className="hero-bio-card" style={{ padding: '20px', textAlign: 'left', marginBottom: '16px' }}>
                <div className="hero-eyebrow">FITMIND AI // ATHLETE RANKING CARD</div>
                <h3 style={{ fontFamily: 'var(--font-headline)', color: 'var(--neon)', fontSize: '1.4rem' }}>
                  {profile.username.toUpperCase()}
                </h3>
                <div style={{ fontSize: '0.8rem', color: '#ffffff', marginTop: '4px' }}>
                  Rank #{myStats.rank} · FitMind Score: {myStats.fitmindScore} Pts · {myStats.streak} Day Streak
                </div>
              </div>
              <button
                className="hero-action-btn primary"
                style={{ width: '100%' }}
                onClick={() => {
                  showToast('📋 Ranking image & text copied to clipboard!');
                  setShowShareModal(false);
                }}
              >
                📋 COPY IMAGE TO CLIPBOARD
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── INVITE FRIENDS MODAL ── */}
      {showInviteModal && (
        <div className="modal-overlay" onClick={() => setShowInviteModal(false)}>
          <div className="modal-content-box" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <span className="card-title">INVITE ATHLETES TO YOUR RIVALRY LEAGUE</span>
                <h2 className="modal-title">EARN +1,000 XP PER INVITE</h2>
              </div>
              <button className="clear-search-btn" onClick={() => setShowInviteModal(false)}>
                ✕
              </button>
            </div>
            <div className="modal-body" style={{ marginTop: '16px' }}>
              <p style={{ fontSize: '0.78rem', color: 'var(--on-surface-variant)', marginBottom: '12px' }}>
                Share your unique athlete invite code to create a custom Friends &amp; Rivals sub-league:
              </p>
              <input
                readOnly
                className="modal-input"
                value={`https://fitmind.ai/invite?code=FITMIND_${profile.username.toUpperCase()}`}
                style={{ marginBottom: '16px', background: '#06060a', color: 'var(--neon)' }}
              />
              <button
                className="hero-action-btn primary"
                style={{ width: '100%' }}
                onClick={() => {
                  showToast('📋 Unique Invite Link copied to clipboard!');
                  setShowInviteModal(false);
                }}
              >
                📋 COPY INVITE LINK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── TIER DETAIL MODAL ── */}
      {selectedTierDetail && (
        <div className="modal-overlay" onClick={() => setSelectedTierDetail(null)}>
          <div className="modal-content-box" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div>
                <span className="card-title">SEASONAL LEAGUE TIER</span>
                <h2 className="modal-title">{selectedTierDetail.toUpperCase()} LEAGUE PROTOCOL</h2>
              </div>
              <button className="clear-search-btn" onClick={() => setSelectedTierDetail(null)}>
                ✕
              </button>
            </div>
            <div className="modal-body" style={{ marginTop: '16px' }}>
              <div className="neural-directive-box">
                <span className="nd-tag">⚡ TIER REQUIREMENTS &amp; PERKS</span>
                <p className="nd-text">
                  - **Threshold**: Requires 850+ FitMind Composite Score.<br />
                  - **Perks**: Unlocks Cyberpunk Gold Avatar Borders, Exclusive Weekly Challenges, and Priority AI Coaching Directives.
                </p>
              </div>
              <button className="hero-action-btn primary" style={{ width: '100%', marginTop: '12px' }} onClick={() => setSelectedTierDetail(null)}>
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── ACHIEVEMENT DETAIL MODAL ── */}
      {selectedAchievement && (
        <div className="modal-overlay" onClick={() => setSelectedAchievement(null)}>
          <div className="modal-content-box" onClick={(e) => e.stopPropagation()}>
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '2rem' }}>{selectedAchievement.icon}</span>
                <div>
                  <span className="card-title">{selectedAchievement.rarity.toUpperCase()} TROPHY</span>
                  <h2 className="modal-title">{selectedAchievement.title}</h2>
                </div>
              </div>
              <button className="clear-search-btn" onClick={() => setSelectedAchievement(null)}>
                ✕
              </button>
            </div>
            <div className="modal-body" style={{ marginTop: '16px' }}>
              <p style={{ fontSize: '0.8rem', color: '#ffffff', marginBottom: '8px' }}>
                {selectedAchievement.desc}
              </p>
              <div className="am-box" style={{ marginTop: '12px' }}>
                <span className="am-lbl">REWARD XP</span>
                <span className="am-val neon">+{selectedAchievement.xp} XP</span>
              </div>
              <button className="hero-action-btn primary" style={{ width: '100%', marginTop: '16px' }} onClick={() => setSelectedAchievement(null)}>
                CLOSE TROPHY
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── STYLES ── */}
      <style jsx>{`
        .leaderboard-root {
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

        /* MODALS */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.85);
          backdrop-filter: blur(8px);
          z-index: 9999;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }

        .modal-content-box {
          background: #09090d;
          border: 1px solid rgba(223, 255, 0, 0.3);
          padding: 24px;
          width: 100%;
          max-width: 520px;
          box-shadow: 0 0 30px rgba(0, 0, 0, 0.8);
        }

        .modal-title { font-family: var(--font-headline); font-weight: 900; font-size: 1.2rem; color: #ffffff; }
        .clear-search-btn { background: transparent; border: none; color: var(--on-surface-variant); font-size: 1.2rem; cursor: pointer; }
        .clear-search-btn:hover { color: #ffffff; }

        /* HERO COMPETITIVE CARD */
        .hero-comp-card {
          position: relative;
          background: #09090d;
          border: 1px solid rgba(223, 255, 0, 0.2);
          padding: 32px;
          margin-bottom: 2px;
          overflow: hidden;
        }

        .hero-glow-bg {
          position: absolute;
          top: -100px;
          right: -100px;
          width: 450px;
          height: 450px;
          background: radial-gradient(circle, rgba(223, 255, 0, 0.1) 0%, transparent 70%);
          pointer-events: none;
        }

        .hero-comp-grid {
          display: grid;
          grid-template-columns: 1.3fr 1fr;
          gap: 32px;
          align-items: center;
        }

        .hero-eyebrow {
          font-family: var(--font-headline);
          font-size: 0.6rem;
          letter-spacing: 0.2em;
          color: var(--on-surface-variant);
          margin-bottom: 4px;
        }

        .rank-title-row { display: flex; align-items: baseline; gap: 16px; margin-bottom: 12px; }
        .rank-large-num { font-family: var(--font-headline); font-weight: 900; font-size: 3.5rem; color: var(--neon); line-height: 1; }
        .hero-title { font-family: var(--font-headline); font-weight: 900; font-size: clamp(1.2rem, 2vw, 1.6rem); color: #ffffff; }
        .rank-delta-badge { font-family: var(--font-headline); font-size: 0.6rem; font-weight: 800; }

        .hero-kpi-row { display: flex; gap: 16px; margin-bottom: 16px; flex-wrap: wrap; }
        .kpi-mini { display: flex; flex-direction: column; }
        .km-lbl { font-family: var(--font-headline); font-size: 0.52rem; color: var(--on-surface-variant); }
        .km-val { font-family: var(--font-headline); font-weight: 800; font-size: 0.95rem; color: #ffffff; }
        .km-val.neon { color: var(--neon); }
        .km-val.blue { color: #c8e8f1; }

        .neural-directive-box {
          background: #0e0e14;
          border-left: 3px solid var(--neon);
          padding: 12px 16px;
          margin-bottom: 20px;
        }

        .nd-tag { font-family: var(--font-headline); font-size: 0.58rem; color: var(--neon); font-weight: 800; letter-spacing: 0.12em; display: block; margin-bottom: 4px; }
        .nd-text { font-size: 0.78rem; color: var(--on-surface); line-height: 1.5; font-style: italic; }

        .hero-actions-row { display: flex; gap: 10px; flex-wrap: wrap; }
        .hero-action-btn {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.65rem;
          letter-spacing: 0.1em;
          padding: 10px 18px;
          cursor: pointer;
          border: none;
          transition: all 0.2s ease;
          min-height: 44px;
        }

        .hero-action-btn.primary { background: var(--neon); color: #06060a; }
        .hero-action-btn.primary:hover { background: #e8ff47; box-shadow: 0 0 15px rgba(223, 255, 0, 0.4); }
        .hero-action-btn.secondary { background: #0e0e14; border: 1px solid rgba(240, 240, 240, 0.15); color: #ffffff; }
        .hero-action-btn.secondary:hover { border-color: var(--neon); color: var(--neon); }

        /* SCORE BREAKDOWN RIGHT COLUMN */
        .score-breakdown-card { background: #06060a; border: 1px solid rgba(240, 240, 240, 0.08); padding: 20px; }
        .sbc-header { display: flex; justify-content: space-between; align-items: baseline; }
        .sbc-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.75rem; color: #ffffff; }
        .sbc-score { font-family: var(--font-headline); font-weight: 900; font-size: 1.1rem; color: var(--neon); }
        .sbc-sub { font-size: 0.62rem; color: var(--on-surface-variant); margin: 4px 0 14px; }

        .score-bars-list { display: flex; flex-direction: column; gap: 8px; }
        .sbar-item { font-size: 0.62rem; }
        .sbar-top { display: flex; justify-content: space-between; font-family: var(--font-headline); font-weight: 700; color: var(--on-surface-variant); margin-bottom: 2px; }
        .sbar-track { height: 4px; background: rgba(255, 255, 255, 0.08); }
        .sbar-fill { height: 100%; }

        /* SEASONAL LEAGUES STEPPER */
        .leagues-stepper-row { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; margin-top: 16px; }
        .tier-step { background: #06060a; border: 1px solid rgba(240, 240, 240, 0.08); padding: 12px 6px; text-align: center; display: flex; flex-direction: column; align-items: center; transition: all 0.2s ease; }
        .tier-step:hover { border-color: var(--neon); transform: translateY(-2px); }
        .tier-step.active { border-color: var(--neon); background: rgba(223, 255, 0, 0.05); }
        .tier-icon { font-size: 1.3rem; margin-bottom: 4px; }
        .tier-name { font-family: var(--font-headline); font-weight: 800; font-size: 0.65rem; color: #ffffff; }
        .tier-tag { font-family: var(--font-headline); font-size: 0.45rem; color: var(--neon); font-weight: 900; margin-top: 2px; }

        /* CONTENT GRID 2 */
        .content-grid-2 { display: grid; grid-template-columns: 1fr 380px; gap: 2px; }

        /* LEADERBOARD TABLE */
        .board-tabs-bar { display: flex; gap: 4px; margin: 12px 0; overflow-x: auto; }
        .b-tab { background: #06060a; border: 1px solid rgba(240, 240, 240, 0.1); color: var(--on-surface-variant); font-family: var(--font-headline); font-weight: 800; font-size: 0.58rem; padding: 8px 14px; cursor: pointer; white-space: nowrap; min-height: 36px; }
        .b-tab.active { background: var(--neon); color: #06060a; border-color: var(--neon); }

        .board-table-list { display: flex; flex-direction: column; gap: 4px; }
        .board-row-card { display: flex; align-items: center; gap: 12px; background: #09090d; border: 1px solid rgba(240, 240, 240, 0.05); padding: 12px 16px; cursor: pointer; transition: all 0.2s ease; }
        .board-row-card:hover { border-color: rgba(223, 255, 0, 0.3); transform: translateX(2px); }
        .board-row-card.me-highlight { border-left: 3px solid var(--neon); background: rgba(223, 255, 0, 0.04); }

        .rank-num-box { font-family: var(--font-headline); font-weight: 900; font-size: 1.1rem; color: var(--on-surface-variant); width: 32px; text-align: center; }
        .rank-num-box.rank-1 { color: #ffd700; font-size: 1.4rem; }
        .rank-num-box.rank-2 { color: #c0c0c0; font-size: 1.3rem; }
        .rank-num-box.rank-3 { color: #cd7f32; font-size: 1.2rem; }

        .ath-avatar-box { font-size: 1.3rem; }
        .ath-info-col { flex: 1; display: flex; flex-direction: column; }
        .ath-name-row { display: flex; align-items: center; gap: 8px; }
        .ath-name { font-family: var(--font-headline); font-weight: 800; font-size: 0.85rem; color: #ffffff; }
        .ath-league-tag { font-family: var(--font-headline); font-size: 0.48rem; color: var(--neon); background: rgba(223, 255, 0, 0.08); padding: 2px 6px; }
        .ath-sub-meta { font-size: 0.65rem; color: var(--on-surface-variant); margin-top: 2px; }
        .ath-sub-meta .neon { color: var(--neon); font-weight: 700; }

        .ath-delta-box { font-family: var(--font-headline); font-size: 0.65rem; font-weight: 800; width: 50px; text-align: center; }
        .delta-up { color: var(--neon); }
        .delta-down { color: #ff5540; }
        .delta-flat { color: var(--on-surface-variant); }

        .ath-score-col { display: flex; flex-direction: column; text-align: right; min-width: 80px; }
        .ath-score-val { font-family: var(--font-headline); font-weight: 900; font-size: 1.05rem; color: #ffffff; }
        .ath-vol { font-size: 0.6rem; color: var(--on-surface-variant); }

        /* AI COACH & CHALLENGES SIDEBAR */
        .coach-feed-list { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
        .cfeed-item { background: #09090d; border: 1px solid rgba(223, 255, 0, 0.15); padding: 12px; display: flex; flex-direction: column; }
        .cf-top { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
        .cf-icon { font-size: 1.1rem; }
        .cf-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.72rem; color: #ffffff; }
        .cf-text { font-size: 0.7rem; color: var(--on-surface-variant); line-height: 1.4; }
        .cf-impact { font-family: var(--font-headline); font-size: 0.6rem; font-weight: 800; }
        .cf-impact.neon { color: var(--neon); }
        .cf-impact.blue { color: #c8e8f1; }

        .challenges-stack { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
        .ch-card { background: #09090d; border: 1px solid rgba(240, 240, 240, 0.08); padding: 12px; }
        .ch-top { display: flex; justify-content: space-between; font-family: var(--font-headline); font-weight: 800; font-size: 0.78rem; color: #ffffff; }
        .ch-xp { color: var(--neon); }
        .ch-desc { font-size: 0.65rem; color: var(--on-surface-variant); margin: 4px 0 8px; }
        .ch-progress-bar { height: 4px; background: rgba(255, 255, 255, 0.08); margin-bottom: 8px; }
        .ch-fill { height: 100%; background: var(--neon); }
        .ch-bottom-row { display: flex; justify-content: space-between; align-items: center; }
        .ch-prog-txt { font-family: var(--font-headline); font-size: 0.6rem; color: var(--on-surface-variant); }

        /* ACHIEVEMENTS GRID */
        .achievements-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 10px; margin-top: 16px; }
        .ach-badge-card { background: #09090d; border: 1px solid rgba(240, 240, 240, 0.08); padding: 16px; display: flex; flex-direction: column; align-items: center; text-align: center; transition: all 0.2s ease; }
        .ach-badge-card:hover { transform: translateY(-2px); border-color: rgba(223, 255, 0, 0.3); }
        .ach-badge-card.unlocked { border-color: rgba(223, 255, 0, 0.3); background: rgba(223, 255, 0, 0.03); }
        .ach-badge-card.locked { opacity: 0.5; filter: grayscale(1); }
        .ab-icon { font-size: 2rem; margin-bottom: 6px; }
        .ab-rarity { font-family: var(--font-headline); font-size: 0.48rem; color: var(--neon); font-weight: 800; letter-spacing: 0.1em; }
        .ab-title { font-family: var(--font-headline); font-weight: 800; font-size: 0.85rem; color: #ffffff; margin: 4px 0 2px; }
        .ab-desc { font-size: 0.65rem; color: var(--on-surface-variant); line-height: 1.3; flex: 1; }
        .ab-xp { font-family: var(--font-headline); font-weight: 800; font-size: 0.7rem; color: var(--neon); margin-top: 8px; }

        /* COMMUNITY ACTIVITY FEED */
        .activity-feed-list { display: flex; flex-direction: column; gap: 8px; margin-top: 12px; }
        .feed-item-row { display: flex; align-items: center; gap: 12px; background: #09090d; border: 1px solid rgba(240, 240, 240, 0.05); padding: 12px; }
        .feed-icon { font-size: 1.4rem; }
        .feed-content { flex: 1; display: flex; flex-direction: column; }
        .feed-text { font-size: 0.78rem; color: #ffffff; }
        .feed-text strong { color: var(--neon); }
        .feed-time { font-size: 0.62rem; color: var(--on-surface-variant); margin-top: 2px; }
        .feed-reactions { display: flex; gap: 6px; }
        .react-btn { background: #06060a; border: 1px solid rgba(240, 240, 240, 0.15); color: #ffffff; font-family: var(--font-headline); font-weight: 700; font-size: 0.65rem; padding: 6px 10px; cursor: pointer; min-height: 36px; }
        .react-btn:hover { border-color: var(--neon); color: var(--neon); }

        /* ATHLETE MODAL */
        .ath-modal-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .am-box { background: #06060a; padding: 12px; display: flex; flex-direction: column; }
        .am-lbl { font-family: var(--font-headline); font-size: 0.52rem; color: var(--on-surface-variant); }
        .am-val { font-family: var(--font-headline); font-weight: 900; font-size: 1.2rem; color: #ffffff; margin-top: 2px; }
        .am-val.neon { color: var(--neon); }
        .am-val.blue { color: #c8e8f1; }

        /* RESPONSIVE */
        @media (max-width: 900px) {
          .hero-comp-grid { grid-template-columns: 1fr; }
          .content-grid-2 { grid-template-columns: 1fr; }
          .leagues-stepper-row { grid-template-columns: repeat(4, 1fr); }
        }
      `}</style>
    </div>
  );
}
