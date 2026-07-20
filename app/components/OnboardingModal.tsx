'use client';

import React, { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';

export default function OnboardingModal() {
  const { profile, updateProfile, logBodyStats, isOnboardingOpen, setIsOnboardingOpen } = useUser();

  const [step, setStep] = useState(1);
  const [isDone, setIsDone] = useState(false);

  // Form Fields
  const [username, setUsername] = useState('');
  const [age, setAge] = useState<number>(25);
  const [height, setHeight] = useState<number>(178);
  const [weight, setWeight] = useState<number>(78.5);
  const [targetWeight, setTargetWeight] = useState<number>(74.0);
  const [bodyFat, setBodyFat] = useState<number>(14.5);
  const [activityLevel, setActivityLevel] = useState<string>('Moderately Active');
  const [phase, setPhase] = useState<string>('cutting');
  const [split, setSplit] = useState<string>('Push / Pull / Legs (6-Day)');

  // Caloric & Macro Targets
  const [calories, setCalories] = useState<number>(2500);
  const [protein, setProtein] = useState<number>(200);
  const [carbs, setCarbs] = useState<number>(280);
  const [fats, setFats] = useState<number>(80);

  // Auto-trigger on initial load if user hasn't completed onboarding
  useEffect(() => {
    if (profile) {
      // Check if profile was already onboarding completed
      const checkKey = `fitmind_onboarded_${profile.id}`;
      const hasOnboarded = profile.onboarding_completed || Boolean(localStorage.getItem(checkKey));
      
      if (!hasOnboarded) {
        setIsOnboardingOpen(true);
      }

      // Pre-fill form from profile values
      if (profile.username) setUsername(profile.username);
      if (profile.body_weight) setWeight(profile.body_weight);
      if (profile.body_fat) setBodyFat(profile.body_fat);
      if (profile.current_phase) setPhase(profile.current_phase.toLowerCase());
      if (profile.height) setHeight(profile.height);
      if (profile.age) setAge(profile.age);
      if (profile.target_weight) setTargetWeight(profile.target_weight);
      if (profile.daily_calories) setCalories(profile.daily_calories);
      if (profile.protein_target) setProtein(profile.protein_target);
      if (profile.carbs_target) setCarbs(profile.carbs_target);
      if (profile.fats_target) setFats(profile.fats_target);
    }
  }, [profile, setIsOnboardingOpen]);

  // Recalculate AI recommended macros dynamically
  useEffect(() => {
    // Basic BMR estimation using revised Harris-Benedict / Mifflin-St Jeor
    const bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    
    let multiplier = 1.375; // Moderate
    if (activityLevel === 'Sedentary') multiplier = 1.2;
    if (activityLevel === 'Lightly Active') multiplier = 1.375;
    if (activityLevel === 'Moderately Active') multiplier = 1.55;
    if (activityLevel === 'Very Active') multiplier = 1.725;
    if (activityLevel === 'Elite Athlete') multiplier = 1.9;

    const tdee = bmr * multiplier;

    let targetCals = Math.round(tdee);
    let pGrams = Math.round(weight * 2.2); // ~1g per lb
    let fGrams = Math.round((targetCals * 0.25) / 9);

    if (phase.includes('cut')) {
      targetCals = Math.round(tdee - 500); // 500 kcal deficit
      pGrams = Math.round(weight * 2.4);   // Higher protein on cut
    } else if (phase.includes('bulk')) {
      targetCals = Math.round(tdee + 350); // 350 kcal surplus
      pGrams = Math.round(weight * 2.0);
    } else if (phase.includes('recomp')) {
      targetCals = Math.round(tdee);
      pGrams = Math.round(weight * 2.3);
    }

    const remainingCals = targetCals - (pGrams * 4 + fGrams * 9);
    let cGrams = Math.max(40, Math.round(remainingCals / 4));

    setCalories(targetCals);
    setProtein(pGrams);
    setCarbs(cGrams);
    setFats(fGrams);
  }, [weight, height, age, activityLevel, phase]);

  if (!isOnboardingOpen) return null;

  const handleFinish = async () => {
    setIsDone(true);

    const phaseLabel = phase.toUpperCase();

    await updateProfile({
      username: username || profile?.username || 'Operator',
      body_weight: Number(weight),
      body_fat: Number(bodyFat),
      current_phase: phaseLabel,
      height: Number(height),
      age: Number(age),
      target_weight: Number(targetWeight),
      activity_level: activityLevel,
      daily_calories: Number(calories),
      protein_target: Number(protein),
      carbs_target: Number(carbs),
      fats_target: Number(fats),
      workout_split: split,
      onboarding_completed: true,
    });

    // Also log initial body stat for tracking charts
    await logBodyStats({
      weight: Number(weight),
      fat_percentage: Number(bodyFat),
      muscle_mass: Math.round(weight * (1 - bodyFat / 100) * 10) / 10,
      hrv_score: 65,
    });

    if (profile?.id) {
      try {
        localStorage.setItem(`fitmind_onboarded_${profile.id}`, 'true');
      } catch (e) {}
    }

    setTimeout(() => {
      setIsDone(false);
      setIsOnboardingOpen(false);
      setStep(1);
    }, 1200);
  };

  return (
    <div className="onboarding-overlay">
      <div className="onboarding-modal">
        {/* Top glow decoration */}
        <div className="onboarding-glow" />

        {/* Header */}
        <div className="onboarding-header">
          <div>
            <div className="onboarding-tag">
              ⚡ FITMIND AI // INITIAL SETUP & CALIBRATION
            </div>
            <h2 className="onboarding-title">
              {isDone ? 'CALIBRATION COMPLETE' : `STEP 0${step} // ${getStepTitle(step)}`}
            </h2>
          </div>

          <button
            className="onboarding-close-btn"
            onClick={() => setIsOnboardingOpen(false)}
            title="Skip for now"
          >
            ✕
          </button>
        </div>

        {/* Step indicator bar */}
        {!isDone && (
          <div className="onboarding-steps">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`onboarding-step-pill ${s === step ? 'active' : s < step ? 'completed' : ''}`}
                onClick={() => s < step && setStep(s)}
              >
                <span>0{s}</span> {getStepShortLabel(s)}
              </div>
            ))}
          </div>
        )}

        {/* Modal Content Steps */}
        {isDone ? (
          <div className="onboarding-done-state">
            <div className="onboarding-success-ring">✓</div>
            <h3>OPERATOR PROFILE CALIBRATED</h3>
            <p>Your target metrics, daily macros, and AI directives have been updated.</p>
          </div>
        ) : (
          <div className="onboarding-body">
            {/* STEP 1: IDENTITY */}
            {step === 1 && (
              <div className="onboarding-step-content">
                <p className="onboarding-desc">
                  Welcome to FitMind AI. Enter your operator handle and physiological baseline to calibrate your personalized neural engine.
                </p>

                <div className="onboarding-form-group">
                  <label>OPERATOR HANDLE / USERNAME</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. Alex / Operator-1"
                    className="onboarding-input"
                  />
                </div>

                <div className="onboarding-grid-2">
                  <div className="onboarding-form-group">
                    <label>AGE (YEARS)</label>
                    <input
                      type="number"
                      value={age}
                      onChange={(e) => setAge(Number(e.target.value))}
                      className="onboarding-input"
                    />
                  </div>

                  <div className="onboarding-form-group">
                    <label>HEIGHT (CM)</label>
                    <input
                      type="number"
                      value={height}
                      onChange={(e) => setHeight(Number(e.target.value))}
                      className="onboarding-input"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: BODY METRICS */}
            {step === 2 && (
              <div className="onboarding-step-content">
                <p className="onboarding-desc">
                  Input your starting body stats. FitMind AI uses these metrics to track your progress and adjust weekly volume.
                </p>

                <div className="onboarding-grid-2">
                  <div className="onboarding-form-group">
                    <label>CURRENT WEIGHT (KG)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={weight}
                      onChange={(e) => setWeight(Number(e.target.value))}
                      className="onboarding-input"
                    />
                  </div>

                  <div className="onboarding-form-group">
                    <label>TARGET WEIGHT (KG)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={targetWeight}
                      onChange={(e) => setTargetWeight(Number(e.target.value))}
                      className="onboarding-input"
                    />
                  </div>
                </div>

                <div className="onboarding-grid-2">
                  <div className="onboarding-form-group">
                    <label>ESTIMATED BODY FAT %</label>
                    <input
                      type="number"
                      step="0.5"
                      value={bodyFat}
                      onChange={(e) => setBodyFat(Number(e.target.value))}
                      className="onboarding-input"
                    />
                  </div>

                  <div className="onboarding-form-group">
                    <label>DAILY ACTIVITY LEVEL</label>
                    <select
                      value={activityLevel}
                      onChange={(e) => setActivityLevel(e.target.value)}
                      className="onboarding-input"
                    >
                      <option value="Sedentary">Sedentary (Desk Job)</option>
                      <option value="Lightly Active">Lightly Active (1-3 days/wk)</option>
                      <option value="Moderately Active">Moderately Active (3-5 days/wk)</option>
                      <option value="Very Active">Very Active (6-7 days hard training)</option>
                      <option value="Elite Athlete">Elite Athlete / Heavy Physical Labor</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: PHASE & TRAINING SPLIT */}
            {step === 3 && (
              <div className="onboarding-step-content">
                <p className="onboarding-desc">
                  Select your current primary protocol phase. This determines your AI macro distribution and daily intensity guidance.
                </p>

                <div className="onboarding-phase-grid">
                  {[
                    { id: 'cutting', title: '⚡ AGGRESSIVE CUT', desc: 'Accelerated Fat Loss & Muscle Preservation' },
                    { id: 'bulking', title: '💪 LEAN BULK', desc: 'Hypertrophy Focus & Controlled Caloric Surplus' },
                    { id: 'recomp', title: '⚖️ RECOMPOSITION', desc: 'Simultaneous Muscle Gain & Fat Reduction' },
                    { id: 'maintenance', title: '🏆 MAINTENANCE', desc: 'Peak Conditioning & Sustained Strength' },
                  ].map((p) => (
                    <div
                      key={p.id}
                      className={`onboarding-phase-card ${phase === p.id ? 'selected' : ''}`}
                      onClick={() => setPhase(p.id)}
                    >
                      <div className="phase-card-title">{p.title}</div>
                      <div className="phase-card-desc">{p.desc}</div>
                    </div>
                  ))}
                </div>

                <div className="onboarding-form-group" style={{ marginTop: '16px' }}>
                  <label>PREFERRED TRAINING SPLIT</label>
                  <select
                    value={split}
                    onChange={(e) => setSplit(e.target.value)}
                    className="onboarding-input"
                  >
                    <option value="Push / Pull / Legs (6-Day)">Push / Pull / Legs (6-Day High Volume)</option>
                    <option value="Upper / Lower (4-Day)">Upper / Lower (4-Day Balanced Strength)</option>
                    <option value="Full Body (3-Day)">Full Body (3-Day Efficiency)</option>
                    <option value="Bro Split (5-Day)">Bodypart Isolation / Bro Split (5-Day)</option>
                  </select>
                </div>
              </div>
            )}

            {/* STEP 4: AI MACRO & CALORIE TARGETS */}
            {step === 4 && (
              <div className="onboarding-step-content">
                <p className="onboarding-desc">
                  FitMind AI has generated your calibrated macro profile based on your body weight, height, and target phase ({phase.toUpperCase()}).
                </p>

                <div className="onboarding-macro-preview">
                  <div className="macro-preview-main">
                    <span className="macro-cals-val">{calories}</span>
                    <span className="macro-cals-unit">KCAL / DAY TARGET</span>
                  </div>

                  <div className="macro-preview-grid">
                    <div className="macro-stat-box protein">
                      <span className="macro-lbl">PROTEIN</span>
                      <span className="macro-val">{protein}g</span>
                    </div>
                    <div className="macro-stat-box carbs">
                      <span className="macro-lbl">CARBS</span>
                      <span className="macro-val">{carbs}g</span>
                    </div>
                    <div className="macro-stat-box fats">
                      <span className="macro-lbl">FATS</span>
                      <span className="macro-val">{fats}g</span>
                    </div>
                  </div>
                </div>

                {/* Fine-tuning controls */}
                <div className="onboarding-grid-2" style={{ marginTop: '16px' }}>
                  <div className="onboarding-form-group">
                    <label>CUSTOM CALORIE OVERRIDE</label>
                    <input
                      type="number"
                      value={calories}
                      onChange={(e) => setCalories(Number(e.target.value))}
                      className="onboarding-input"
                    />
                  </div>
                  <div className="onboarding-form-group">
                    <label>PROTEIN TARGET (G)</label>
                    <input
                      type="number"
                      value={protein}
                      onChange={(e) => setProtein(Number(e.target.value))}
                      className="onboarding-input"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer Navigation Controls */}
        {!isDone && (
          <div className="onboarding-footer">
            {step > 1 ? (
              <button className="onboarding-btn-ghost" onClick={() => setStep(step - 1)}>
                ← BACK
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button className="onboarding-btn-primary" onClick={() => setStep(step + 1)}>
                CONTINUE →
              </button>
            ) : (
              <button className="onboarding-btn-primary neon" onClick={handleFinish}>
                ⚡ INITIALIZE OPERATOR DASHBOARD
              </button>
            )}
          </div>
        )}
      </div>

      <style jsx>{`
        .onboarding-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(6, 6, 10, 0.88);
          backdrop-filter: blur(12px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          animation: obFadeIn 0.3s ease-out;
        }

        .onboarding-modal {
          position: relative;
          width: 100%;
          max-width: 680px;
          background: #0e0e14;
          border: 1px solid rgba(223, 255, 0, 0.25);
          box-shadow: 0 0 50px rgba(0, 0, 0, 0.8), 0 0 20px rgba(223, 255, 0, 0.08);
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        .onboarding-glow {
          position: absolute;
          top: -60px;
          left: 50%;
          transform: translateX(-50%);
          width: 300px;
          height: 100px;
          background: radial-gradient(circle, rgba(223, 255, 0, 0.25) 0%, transparent 70%);
          pointer-events: none;
        }

        .onboarding-header {
          padding: 24px 28px 16px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          border-bottom: 1px solid rgba(240, 240, 240, 0.08);
        }

        .onboarding-tag {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.6rem;
          letter-spacing: 0.2em;
          color: var(--neon, #dfff00);
          margin-bottom: 4px;
        }

        .onboarding-title {
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: 1.25rem;
          letter-spacing: -0.01em;
          color: #ffffff;
          margin: 0;
        }

        .onboarding-close-btn {
          background: none;
          border: 1px solid rgba(240, 240, 240, 0.15);
          color: rgba(240, 240, 240, 0.6);
          width: 32px;
          height: 32px;
          border-radius: 2px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .onboarding-close-btn:hover {
          color: #ffffff;
          border-color: var(--neon, #dfff00);
        }

        .onboarding-steps {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 6px;
          padding: 12px 28px;
          background: #08080c;
          border-bottom: 1px solid rgba(240, 240, 240, 0.06);
        }

        .onboarding-step-pill {
          font-family: var(--font-headline);
          font-size: 0.65rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          color: rgba(240, 240, 240, 0.4);
          padding: 6px 10px;
          border: 1px solid rgba(240, 240, 240, 0.08);
          border-radius: 2px;
          text-transform: uppercase;
          transition: all 0.2s;
        }

        .onboarding-step-pill span {
          color: rgba(240, 240, 240, 0.25);
        }

        .onboarding-step-pill.active {
          color: var(--neon, #dfff00);
          border-color: var(--neon, #dfff00);
          background: rgba(223, 255, 0, 0.05);
        }

        .onboarding-step-pill.completed {
          color: #c8e8f1;
          border-color: rgba(200, 232, 241, 0.2);
          cursor: pointer;
        }

        .onboarding-body {
          padding: 28px;
          min-height: 280px;
        }

        .onboarding-desc {
          font-size: 0.8rem;
          line-height: 1.5;
          color: rgba(240, 240, 240, 0.65);
          margin-bottom: 20px;
        }

        .onboarding-form-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-bottom: 16px;
        }

        .onboarding-form-group label {
          font-family: var(--font-headline);
          font-weight: 700;
          font-size: 0.62rem;
          letter-spacing: 0.15em;
          color: rgba(240, 240, 240, 0.5);
        }

        .onboarding-input {
          width: 100%;
          background: #06060a;
          border: 1px solid rgba(240, 240, 240, 0.12);
          color: #ffffff;
          padding: 10px 14px;
          font-family: monospace;
          font-size: 0.85rem;
          border-radius: 2px;
          outline: none;
          transition: border-color 0.2s;
        }

        .onboarding-input:focus {
          border-color: var(--neon, #dfff00);
        }

        .onboarding-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .onboarding-phase-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .onboarding-phase-card {
          padding: 14px 16px;
          background: #06060a;
          border: 1px solid rgba(240, 240, 240, 0.1);
          border-radius: 2px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .onboarding-phase-card:hover {
          border-color: rgba(223, 255, 0, 0.4);
        }

        .onboarding-phase-card.selected {
          border-color: var(--neon, #dfff00);
          background: rgba(223, 255, 0, 0.06);
        }

        .phase-card-title {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.78rem;
          letter-spacing: 0.05em;
          color: #ffffff;
          margin-bottom: 4px;
        }

        .phase-card-desc {
          font-size: 0.68rem;
          color: rgba(240, 240, 240, 0.45);
          line-height: 1.4;
        }

        .onboarding-macro-preview {
          background: #06060a;
          border: 1px solid rgba(223, 255, 0, 0.2);
          padding: 20px;
          text-align: center;
          margin-bottom: 16px;
        }

        .macro-cals-val {
          font-family: var(--font-headline);
          font-weight: 900;
          font-size: 2.2rem;
          color: var(--neon, #dfff00);
          letter-spacing: -0.02em;
        }

        .macro-cals-unit {
          display: block;
          font-family: var(--font-headline);
          font-size: 0.6rem;
          letter-spacing: 0.2em;
          color: rgba(240, 240, 240, 0.45);
          margin-top: 2px;
        }

        .macro-preview-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px solid rgba(240, 240, 240, 0.08);
        }

        .macro-stat-box {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(240, 240, 240, 0.08);
          padding: 10px;
        }

        .macro-lbl {
          display: block;
          font-family: var(--font-headline);
          font-size: 0.58rem;
          letter-spacing: 0.1em;
          color: rgba(240, 240, 240, 0.4);
          margin-bottom: 4px;
        }

        .macro-val {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 1.1rem;
          color: #ffffff;
        }

        .macro-stat-box.protein .macro-val { color: #dfff00; }
        .macro-stat-box.carbs .macro-val { color: #c8e8f1; }
        .macro-stat-box.fats .macro-val { color: #ffb4a8; }

        .onboarding-done-state {
          padding: 40px 20px;
          text-align: center;
        }

        .onboarding-success-ring {
          width: 56px;
          height: 56px;
          margin: 0 auto 16px;
          border: 2px solid var(--neon, #dfff00);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.6rem;
          color: var(--neon, #dfff00);
          box-shadow: 0 0 30px rgba(223, 255, 0, 0.4);
        }

        .onboarding-done-state h3 {
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 1.1rem;
          letter-spacing: 0.1em;
          color: #ffffff;
          margin-bottom: 8px;
        }

        .onboarding-done-state p {
          font-size: 0.78rem;
          color: rgba(240, 240, 240, 0.5);
        }

        .onboarding-footer {
          padding: 16px 28px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-top: 1px solid rgba(240, 240, 240, 0.08);
          background: #08080c;
        }

        .onboarding-btn-ghost {
          background: none;
          border: 1px solid rgba(240, 240, 240, 0.15);
          color: rgba(240, 240, 240, 0.6);
          padding: 10px 20px;
          font-family: var(--font-headline);
          font-weight: 700;
          font-size: 0.7rem;
          letter-spacing: 0.1em;
          cursor: pointer;
        }

        .onboarding-btn-primary {
          background: #ffffff;
          color: #06060a;
          border: none;
          padding: 10px 24px;
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.72rem;
          letter-spacing: 0.15em;
          cursor: pointer;
          transition: all 0.2s;
        }

        .onboarding-btn-primary.neon {
          background: var(--neon, #dfff00);
          box-shadow: 0 0 20px rgba(223, 255, 0, 0.3);
        }

        .onboarding-btn-primary:hover {
          transform: translateY(-1px);
        }

        @keyframes obFadeIn {
          from { opacity: 0; transform: scale(0.97); }
          to { opacity: 1; transform: scale(1); }
        }

        @media (max-width: 600px) {
          .onboarding-grid-2, .onboarding-phase-grid {
            grid-template-columns: 1fr;
          }
          .onboarding-steps {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </div>
  );
}

function getStepTitle(s: number) {
  switch (s) {
    case 1: return 'OPERATOR IDENTITY';
    case 2: return 'PHYSICAL BASELINE';
    case 3: return 'TACTICAL PHASE';
    case 4: return 'AI MACRO TARGETS';
    default: return '';
  }
}

function getStepShortLabel(s: number) {
  switch (s) {
    case 1: return 'IDENTITY';
    case 2: return 'STATS';
    case 3: return 'PHASE';
    case 4: return 'MACROS';
    default: return '';
  }
}
