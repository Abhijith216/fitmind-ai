'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';

const particles = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  left: Math.random() * 100,
  top: Math.random() * 100,
  size: 4 + Math.random() * 8,
  delay: Math.random() * 3,
  dur: 2 + Math.random() * 3,
}));

const stats = [
  { val: '6.4T', label: 'Total Volume' },
  { val: '18', label: 'Sets Completed' },
  { val: '72min', label: 'Session Time' },
  { val: '145kg', label: 'Top Weight' },
];

const setSummary = [
  { name: 'Deadlift', sets: '5×5', top: '145kg', vol: '3,625kg' },
  { name: 'Pull-Ups', sets: '4×12', top: 'BW+15kg', vol: '1,140kg' },
  { name: 'Barbell Row', sets: '4×8', top: '90kg', vol: '2,880kg' },
  { name: 'Face Pulls', sets: '3×15', top: '30kg', vol: '1,350kg' },
];

export default function CelebrationPage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <>
      <div className="topbar">
        <span className="topbar-title">FitMind AI // Workout Complete</span>
        <span className="topbar-date">04.04.2026 // Pull Day</span>
      </div>

      <div className="celebration-page">
        {/* Floating particles */}
        {mounted && particles.map((p) => (
          <div
            key={p.id}
            style={{
              position: 'absolute',
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              background: 'var(--neon)',
              opacity: 0.15,
              animation: `glow ${p.dur}s ease-in-out ${p.delay}s infinite`,
              pointerEvents: 'none',
            }}
          />
        ))}

        {/* Badge */}
        <div className="celebration-badge" data-reveal="glowPulse">
          ✦ Workout Complete ✦
        </div>

        {/* Hero text */}
        <div className="display-xl" data-reveal="fadeRight" style={{ color: 'var(--neon)', maxWidth: '700px' }}>
          WORKOUT
        </div>
        <div className="display-xl" data-reveal="fadeLeft" style={{ color: 'var(--on-surface)', maxWidth: '700px', marginLeft: '24px' }}>
          COMPLETE
        </div>

        {/* AI quote */}
        <div
          data-reveal="fadeUp"
          style={{
            maxWidth: '580px',
            marginTop: '32px',
            fontStyle: 'italic',
            fontSize: '1rem',
            lineHeight: 1.7,
            color: 'var(--on-surface-variant)',
            textAlign: 'center',
          }}
        >
          &quot;You just moved 6.4 metric tons. Your central nervous system is firing on all cylinders. Rest, refuel, and come back stronger.&quot;
        </div>

        {/* Metrics */}
        <div className="celebration-metric-row" data-reveal="stagger">
          {stats.map((s) => (
            <div className="celebration-metric" key={s.label}>
              <div className="celebration-metric-val">{s.val}</div>
              <div className="celebration-metric-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Set breakdown */}
        <div
          data-reveal="scaleIn"
          style={{
            width: '100%',
            maxWidth: '700px',
            background: 'var(--surface-mid)',
            padding: '24px',
            marginBottom: '8px',
          }}
        >
          <div className="card-title" style={{ marginBottom: '16px' }}>Session Breakdown</div>
          <table className="pr-table" style={{ width: '100%' }}>
            <thead>
              <tr>
                <th>Exercise</th>
                <th>Sets</th>
                <th>Top Set</th>
                <th>Volume</th>
              </tr>
            </thead>
            <tbody>
              {setSummary.map((row) => (
                <tr key={row.name}>
                  <td><span className="pr-exercise">{row.name}</span></td>
                  <td className="pr-weight" style={{ fontSize: '0.85rem' }}>{row.sets}</td>
                  <td className="pr-weight" style={{ fontSize: '0.85rem' }}>{row.top}</td>
                  <td style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-headline)', fontWeight: 600, fontSize: '0.85rem' }}>{row.vol}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* CTAs */}
        <div className="btn-group" data-reveal="fadeUp">
          <Link href="/analytics" className="cta-btn">
            View Analytics →
          </Link>
          <Link href="/" className="cta-btn-ghost">
            Back to Dashboard
          </Link>
        </div>
      </div>
    </>
  );
}
