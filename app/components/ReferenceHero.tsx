'use client';
import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUpRight,
  Play,
  Sparkles,
  MoveRight,
  Utensils,
  Dumbbell,
  ChartLine,
} from 'lucide-react';
import ScrollVideoBg from './ScrollVideoBg';
import { Modal } from './RichUI';
import { useUser } from '@/app/context/UserContext';
import { enterLocalWorkspace } from '@/lib/local-entry';
const steps = [
  {
    icon: Dumbbell,
    title: 'Make room for movement.',
    body: 'Choose your space, build a routine and adjust the movements to your experience. Record each set and pick up where you left off.',
    href: '/workouts',
    action: 'Explore training',
  },
  {
    icon: Utensils,
    title: 'Give your week a little shape.',
    body: 'Plan recipes, gather your groceries and save the portions you actually eat. Your food log stays separate from your plan.',
    href: '/meal-plans',
    action: 'Explore nutrition',
  },
  {
    icon: ChartLine,
    title: 'See the work add up.',
    body: 'Check in, record measurements and review patterns from your own history. Every chart begins with the records you choose to save.',
    href: '/progress',
    action: 'Explore progress',
  },
];
export default function ReferenceHero() {
  const { mode } = useUser();
  const [tour, setTour] = useState(false);
  const [step, setStep] = useState(0);
  const current = steps[step];
  return (
    <>
      <div className="reference-hero-track" data-scroll-scene>
        <section className="reference-hero" aria-labelledby="reference-heading">
          <ScrollVideoBg />
          <div className="hero-copy">
            <h1 id="reference-heading">
              Close the gap{' '}
              <span>
                linking
                <br className="hero-break" /> intention and action
              </span>
            </h1>
            <p>
              Your meals, movement and progress.
              <br />
              One thoughtful space to find your rhythm.
            </p>
          </div>
          <div className="hero-bottom">
            <div className="hero-cta-block">
              <div className="hero-engine">
                <Sparkles size={17} />
                <span>
                  Your daily rhythm<sup>FM</sup>
                </span>
              </div>
              <p>
                FitMind brings the small things together, helping you turn everyday plans into
                habits that last.
              </p>
              <div className="row">
                {mode === 'anonymous' ? (
                  <button className="hero-live-button" onClick={() => enterLocalWorkspace()}>
                    Try it Live <ArrowUpRight size={16} />
                  </button>
                ) : (
                  <a className="button hero-live-button" href="#workspace">
                    Try it Live <ArrowUpRight size={16} />
                  </a>
                )}
                <button
                  className="hero-quiet"
                  onClick={() => {
                    setStep(0);
                    setTour(true);
                  }}
                >
                  Know More.
                </button>
              </div>
            </div>
            <button
              className="hero-tour"
              onClick={() => {
                setStep(0);
                setTour(true);
              }}
            >
              <span className="tour-play">
                <Play size={13} fill="currentColor" />
              </span>
              <span>How it works?</span>
              <span className="tour-length">3 steps</span>
            </button>
          </div>
          <a className="hero-scroll" href="#workspace" aria-label="Scroll to your workspace">
            <ArrowDown size={18} />
          </a>
        </section>
      </div>
      <section className="reference-introduction" aria-label="Your fitness workspace">
        <span className="reference-section-label">Less scattered. More connected.</span>
        <p>
          A place for <span>every part of your day.</span>
        </p>
        <div>
          <Link href="/workouts">
            Move with purpose <MoveRight size={16} />
          </Link>
          <Link href="/meal-plans">
            Plan a little ahead <MoveRight size={16} />
          </Link>
          <Link href="/analytics">
            Reflect on your progress <MoveRight size={16} />
          </Link>
        </div>
      </section>
      {tour && (
        <Modal title="A little structure. A lot of possibility." onClose={() => setTour(false)}>
          <div className="tour-steps" role="group" aria-label="Workspace tour steps">
            {steps.map((s, i) => (
              <button key={s.title} aria-pressed={step === i} onClick={() => setStep(i)}>
                {String(i + 1).padStart(2, '0')}
              </button>
            ))}
          </div>
          <div className="tour-illustration">
            <current.icon size={72} strokeWidth={1} />
          </div>
          <p className="eyebrow">
            Step {step + 1} of {steps.length}
          </p>
          <h3 className="tour-title">{current.title}</h3>
          <p className="muted">{current.body}</p>
          <div className="row">
            <Link href={current.href} className="button primary" onClick={() => setTour(false)}>
              {current.action}
              <ArrowUpRight size={16} />
            </Link>
            {step < steps.length - 1 ? (
              <button onClick={() => setStep(step + 1)}>
                Next step
                <MoveRight size={16} />
              </button>
            ) : (
              <button
                onClick={() => {
                  setTour(false);
                  document.getElementById('workspace')?.scrollIntoView({
                    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
                      ? 'auto'
                      : 'smooth',
                  });
                }}
              >
                Open my day
                <ArrowDown size={16} />
              </button>
            )}
          </div>
          <p className="tour-privacy">
            Start locally, or sign in for cloud storage. Nothing is added to your records by taking
            this tour.
          </p>
        </Modal>
      )}
    </>
  );
}
