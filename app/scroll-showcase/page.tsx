'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUpRight,
  Dumbbell as Barbell,
  Brain,
  Activity as Heartbeat,
  Leaf,
} from 'lucide-react';
import { Page, Card } from '@/app/components/UI';
export default function ScrollShowcase() {
  const [progress, setProgress] = useState(0);
  const [play, setPlay] = useState(true);
  const [shape, setShape] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const update = () => {
      const rect = stage.current?.getBoundingClientRect();
      if (rect)
        setProgress(
          Math.max(0, Math.min(100, (-rect.top / Math.max(1, rect.height - innerHeight)) * 100)),
        );
    };
    update();
    addEventListener('scroll', update, { passive: true });
    return () => removeEventListener('scroll', update);
  }, []);
  const items = [
    {
      title: 'Move with intention.',
      eyebrow: '01 / Training',
      text: 'Build a session around your space, your time and your experience.',
      Icon: Barbell,
      href: '/workouts',
      action: 'Find your next workout',
    },
    {
      title: 'Fuel the week ahead.',
      eyebrow: '02 / Nutrition',
      text: 'Plan recipes, gather ingredients and make tomorrow easier.',
      Icon: Leaf,
      href: '/meal-plans',
      action: 'Open nutrition studio',
    },
    {
      title: 'Listen. Record. Reflect.',
      eyebrow: '03 / Recovery',
      text: 'Give your planning context with a daily check-in and measured trends.',
      Icon: Heartbeat,
      href: '/#daily-checkin',
      action: 'Make a daily check-in',
    },
    {
      title: 'A clearer next step.',
      eyebrow: '04 / Intelligence',
      text: 'Turn the records you save into useful questions and practical decisions.',
      Icon: Brain,
      href: '/analytics',
      action: 'Explore your progress',
    },
  ];
  return (
    <Page
      title="Find your rhythm."
      eyebrow="The motion lab"
      description="A little space to explore the four pillars of your fitness workspace."
      actions={
        <button aria-pressed={play} onClick={() => setPlay(!play)}>
          {play ? 'Pause motion' : 'Play motion'}
        </button>
      }
    >
      <div ref={stage} className={'motion-lab ' + (!play ? 'paused' : '')}>
        <div className="motion-progress">
          <progress aria-label="Motion lab scroll progress" max="100" value={progress} />
          <span>{Math.round(progress)}% explored</span>
        </div>
        <Card className="motion-intro">
          <div>
            <p className="eyebrow">Consistency, in motion</p>
            <h2>
              Small actions.
              <br />
              <span>Lasting momentum.</span>
            </h2>
            <p className="muted">Scroll to explore. Tap the shape to change its form.</p>
            <a className="button" href="#motion-training">
              <ArrowDown size={20} />
              Explore the workspace
            </a>
          </div>
          <button
            className={'motion-sculpture shape-' + shape}
            aria-label="Change motion sculpture shape"
            onClick={() => setShape((shape + 1) % 3)}
          >
            <span />
            <span />
            <span />
          </button>
        </Card>
        <div className="motion-marquee" aria-hidden="true">
          MOVE WITH PURPOSE · BUILD CONSISTENCY · MAKE IT YOURS ·
        </div>
        {items.map((item, i) => (
          <section
            className={'motion-scene scene-' + i}
            key={item.href}
            id={i === 0 ? 'motion-training' : undefined}
          >
            <div className="motion-symbol">
              <item.Icon size={110} strokeWidth={1.2} />
              <span className="orbit-ring" />
              <span className="orbit-ring second" />
            </div>
            <div>
              <p className="eyebrow">{item.eyebrow}</p>
              <h2>{item.title}</h2>
              <p>{item.text}</p>
              <Link className="button primary" href={item.href}>
                {item.action}
                <ArrowUpRight size={20} />
              </Link>
            </div>
          </section>
        ))}
      </div>
    </Page>
  );
}
