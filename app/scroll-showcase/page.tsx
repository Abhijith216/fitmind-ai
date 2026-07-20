'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';

const SHAPES = [
  {
    label: 'SQUARE',
    accent: false,
    svg: (
      <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1">
        <rect x="10" y="10" width="80" height="80" />
        <rect x="25" y="25" width="50" height="50" />
        <rect x="40" y="40" width="20" height="20" />
      </svg>
    ),
    cursorSvg: (
      <svg viewBox="0 0 40 40" width="44" height="44" fill="none" stroke="var(--neon)" strokeWidth="2.5">
        <rect x="5" y="5" width="30" height="30" />
        <rect x="12" y="12" width="16" height="16" />
      </svg>
    ),
  },
  {
    label: 'CIRCLE',
    accent: true,
    svg: (
      <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1">
        <circle cx="50" cy="50" r="40" />
        <circle cx="50" cy="50" r="25" />
        <circle cx="50" cy="50" r="10" />
      </svg>
    ),
    cursorSvg: (
      <svg viewBox="0 0 40 40" width="44" height="44" fill="none" stroke="var(--neon)" strokeWidth="2.5">
        <circle cx="20" cy="20" r="16" />
        <circle cx="20" cy="20" r="8" />
      </svg>
    ),
  },
  {
    label: 'TRIANGLE',
    accent: false,
    svg: (
      <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1">
        <polygon points="50,5 95,95 5,95" />
        <polygon points="50,25 80,80 20,80" />
      </svg>
    ),
    cursorSvg: (
      <svg viewBox="0 0 40 40" width="44" height="44" fill="none" stroke="var(--neon)" strokeWidth="2.5">
        <polygon points="20,4 36,36 4,36" />
      </svg>
    ),
  },
  {
    label: 'CROSS',
    accent: false,
    svg: (
      <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1">
        <line x1="10" y1="50" x2="90" y2="50" />
        <line x1="50" y1="10" x2="50" y2="90" />
        <line x1="15" y1="15" x2="85" y2="85" />
        <line x1="85" y1="15" x2="15" y2="85" />
      </svg>
    ),
    cursorSvg: (
      <svg viewBox="0 0 40 40" width="44" height="44" fill="none" stroke="var(--neon)" strokeWidth="2.5">
        <line x1="4" y1="20" x2="36" y2="20" />
        <line x1="20" y1="4" x2="20" y2="36" />
        <line x1="8" y1="8" x2="32" y2="32" />
        <line x1="32" y1="8" x2="8" y2="32" />
      </svg>
    ),
  },
  {
    label: 'PENTAGON',
    accent: false,
    svg: (
      <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1">
        <polygon points="50,5 97,35 80,91 20,91 3,35" />
        <polygon points="50,20 82,42 70,75 30,75 18,42" />
      </svg>
    ),
    cursorSvg: (
      <svg viewBox="0 0 40 40" width="44" height="44" fill="none" stroke="var(--neon)" strokeWidth="2.5">
        <polygon points="20,4 37,16 30,36 10,36 3,16" />
      </svg>
    ),
  },
  {
    label: 'STAR',
    accent: false,
    svg: (
      <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1">
        <polygon points="50,5 61,35 95,35 68,57 79,91 50,70 21,91 32,57 5,35 39,35" />
      </svg>
    ),
    cursorSvg: (
      <svg viewBox="0 0 40 40" width="44" height="44" fill="none" stroke="var(--neon)" strokeWidth="2.5">
        <polygon points="20,2 25,14 38,14 27,22 31,35 20,27 9,35 13,22 2,14 15,14" />
      </svg>
    ),
  },
  {
    label: 'ELLIPSE',
    accent: true,
    svg: (
      <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1">
        <ellipse cx="50" cy="50" rx="45" ry="25" />
        <ellipse cx="50" cy="50" rx="30" ry="15" />
      </svg>
    ),
    cursorSvg: (
      <svg viewBox="0 0 40 40" width="50" height="32" fill="none" stroke="var(--neon)" strokeWidth="2.5">
        <ellipse cx="20" cy="16" rx="18" ry="10" />
      </svg>
    ),
  },
  {
    label: 'HEXAGON',
    accent: false,
    svg: (
      <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1">
        <polygon points="30,10 70,10 90,50 70,90 30,90 10,50" />
        <polygon points="40,25 60,25 72,50 60,75 40,75 28,50" />
      </svg>
    ),
    cursorSvg: (
      <svg viewBox="0 0 40 40" width="44" height="44" fill="none" stroke="var(--neon)" strokeWidth="2.5">
        <polygon points="12,4 28,4 36,20 28,36 12,36 4,20" />
      </svg>
    ),
  },
];

const MARQUEE_ITEMS = ['MOTION', 'GEOMETRY', 'PRECISION', 'FORMA', 'SCROLL', 'DESIGN'];

function useReveal(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, visible };
}

function RevealDiv({
  children,
  className = '',
  type = 'up',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  type?: 'up' | 'left' | 'scale';
  delay?: number;
}) {
  const { ref, visible } = useReveal();
  const baseStyle: React.CSSProperties = {
    transition: `opacity 0.7s ease-out, transform 0.7s ease-out`,
    transitionDelay: `${delay}ms`,
  };
  const hiddenStyle: React.CSSProperties =
    type === 'up'
      ? { opacity: 0, transform: 'translateY(40px)' }
      : type === 'left'
      ? { opacity: 0, transform: 'translateX(-40px)' }
      : { opacity: 0, transform: 'scale(0.95)' };
  const shownStyle: React.CSSProperties = { opacity: 1, transform: 'translateY(0) translateX(0) scale(1)' };

  return (
    <div ref={ref} className={className} style={{ ...baseStyle, ...(visible ? shownStyle : hiddenStyle) }}>
      {children}
    </div>
  );
}

interface ClickBurst {
  id: number;
  x: number;
  y: number;
  label: string;
}

export default function ScrollShowcasePage() {
  const progressRef = useRef<HTMLDivElement>(null);
  const bigNumRef = useRef<HTMLDivElement>(null);
  const heroRingRef = useRef<HTMLDivElement>(null);
  const [navCount, setNavCount] = useState('001 / 006');
  const panel1Ref = useRef<HTMLDivElement>(null);

  // Selected Cursor Shape State
  const [selectedShape, setSelectedShape] = useState<string | null>(null);
  const [bursts, setBursts] = useState<ClickBurst[]>([]);

  // Toast Notification State
  const [toast, setToast] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }, []);

  // Handle shape selection and sync with global body dataset & custom cursor event
  const handleSelectShape = (shapeLabel: string | null) => {
    setSelectedShape(shapeLabel);
    if (shapeLabel) {
      document.body.setAttribute('data-cursor-shape', shapeLabel);
      window.dispatchEvent(new CustomEvent('set-cursor-shape', { detail: { shape: shapeLabel } }));
      showToast(`✦ CURSOR TRANSFORMED TO ${shapeLabel} MODE (Click anywhere to pulse)`);
    } else {
      document.body.removeAttribute('data-cursor-shape');
      window.dispatchEvent(new CustomEvent('set-cursor-shape', { detail: { shape: null } }));
      showToast('◯ Cursor shape reset to default.');
    }
  };

  // Reset shape cursor on page unmount
  useEffect(() => {
    return () => {
      document.body.removeAttribute('data-cursor-shape');
      window.dispatchEvent(new CustomEvent('set-cursor-shape', { detail: { shape: null } }));
    };
  }, []);

  // Track Mouse Movement & Click Burst
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (selectedShape) {
        const newBurst: ClickBurst = {
          id: Date.now() + Math.random(),
          x: e.clientX,
          y: e.clientY,
          label: selectedShape,
        };
        setBursts((prev) => [...prev.slice(-10), newBurst]);

        setTimeout(() => {
          setBursts((prev) => prev.filter((b) => b.id !== newBurst.id));
        }, 700);
      }
    };

    window.addEventListener('click', handleClick);
    return () => {
      window.removeEventListener('click', handleClick);
    };
  }, [selectedShape]);

  // Scroll effects
  useEffect(() => {
    const SECTION_IDS = ['ss-hero', 'ss-panel-1', 'ss-panel-2', 'ss-panel-3', 'ss-panel-4', 'ss-final'];
    const labels = ['001', '002', '003', '004', '005', '006'];
    const onScroll = () => {
      const scrollEl = document.querySelector('.main-content');
      if (!scrollEl) return;
      const scrolled = scrollEl.scrollTop;
      const total = scrollEl.scrollHeight - scrollEl.clientHeight;
      if (progressRef.current) progressRef.current.style.width = (scrolled / total) * 100 + '%';
      if (heroRingRef.current) heroRingRef.current.style.transform = `translateY(calc(-50% + ${scrolled * 0.1}px))`;

      let active = 0;
      SECTION_IDS.forEach((id, i) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.5) active = i;
      });
      setNavCount((labels[active] || '001') + ' / 006');

      if (bigNumRef.current && panel1Ref.current) {
        const rect = panel1Ref.current.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)));
        const num = Math.floor(p * 99) + 1;
        bigNumRef.current.textContent = String(num).padStart(2, '0');
      }
    };

    const scrollEl = document.querySelector('.main-content');
    scrollEl?.addEventListener('scroll', onScroll, { passive: true });
    return () => scrollEl?.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="scroll-showcase">
      {/* Toast Notification Banner */}
      {toast && <div className="ss-toast-banner">{toast}</div>}

      {/* CLICK PARTICLE BURSTS */}
      {bursts.map((b) => (
        <div key={b.id} className="click-burst-container" style={{ left: `${b.x}px`, top: `${b.y}px` }}>
          <div className="burst-ring" />
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className={`burst-particle particle-p${idx}`}>
              {SHAPES.find((s) => s.label === b.label)?.cursorSvg}
            </div>
          ))}
        </div>
      ))}

      {/* Local progress bar */}
      <div ref={progressRef} className="ss-progress" />

      {/* Nav overlay */}
      <nav className="ss-nav">
        <div className="ss-nav-brand">FORMA // SCROLL LAB</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {selectedShape && (
            <button
              className="ss-tag-reset"
              onClick={() => handleSelectShape(null)}
            >
              ◯ RESET CURSOR ({selectedShape})
            </button>
          )}
          <div className="ss-nav-counter">{navCount}</div>
        </div>
      </nav>

      {/* HERO */}
      <section id="ss-hero" className="ss-hero">
        {/* Grid bg */}
        <div className="ss-grid-bg">
          {Array.from({ length: 48 }).map((_, i) => (
            <div key={i} />
          ))}
        </div>
        {/* Ring */}
        <div ref={heroRingRef} className="ss-hero-ring">
          <div className="ss-hero-ring-inner" />
          <div className="ss-hero-ring-inner2" />
          <div className="ss-hero-ring-dot" />
        </div>
        {/* Content */}
        <div className="ss-hero-content">
          <p className="ss-hero-sub" style={{ opacity: 0, transform: 'translateY(20px)', animation: 'ss-fadeUp 0.8s 0.2s forwards' }}>
            SCROLL EXPERIENCE — 2026
          </p>
          <h1 className="ss-hero-title" style={{ opacity: 0, transform: 'translateY(40px)', animation: 'ss-fadeUp 0.9s 0.4s forwards' }}>
            MOVE<br />
            <span style={{ color: '#c8f230' }}>THRU</span>
            <br />
            SPACE
          </h1>
          <p className="ss-hero-desc" style={{ opacity: 0, transform: 'translateY(20px)', animation: 'ss-fadeUp 0.9s 0.7s forwards' }}>
            geometric. minimal. relentless. scroll to discover what motion can do.
          </p>
        </div>
        {/* Scroll hint */}
        <div className="ss-scroll-hint" style={{ opacity: 0, animation: 'ss-fadeUp 1s 1.2s forwards' }}>
          <div className="ss-scroll-line" />
          <span>SCROLL</span>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="ss-marquee-strip">
        <div className="ss-marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className={i % 2 === 1 ? 'ss-marquee-dim' : ''}>
              {i % 2 === 0 ? item : '✦'}
            </span>
          ))}
        </div>
      </div>

      {/* PANEL 1 */}
      <div id="ss-panel-1" ref={panel1Ref} className="ss-panel">
        <span className="ss-section-label">SECTION 01</span>
        <div className="ss-panel-grid">
          <RevealDiv type="left">
            <div ref={bigNumRef} className="ss-big-num">
              01
            </div>
          </RevealDiv>
          <div>
            <RevealDiv>
              <h2 className="ss-heading">
                SCROLL
                <br />
                DRIVEN
                <br />
                MOTION
              </h2>
            </RevealDiv>
            <RevealDiv delay={150}>
              <p className="ss-body">
                Every pixel calculated. Every transition intentional. Scroll-linked animations that respond to exactly where you are — no guessing, no lag.
              </p>
            </RevealDiv>
            <RevealDiv delay={300}>
              <div className="ss-tags">
                {['INTERSECTION', 'VELOCITY', 'PARALLAX'].map((t) => (
                  <span key={t} className="ss-tag">
                    {t}
                  </span>
                ))}
              </div>
            </RevealDiv>
          </div>
        </div>
      </div>

      {/* PANEL 2 */}
      <div id="ss-panel-2" className="ss-panel" style={{ background: '#111' }}>
        <span className="ss-section-label">SECTION 02</span>
        <div className="ss-panel-inner">
          <RevealDiv>
            <h2 className="ss-heading" style={{ marginBottom: '3rem' }}>
              THREE
              <br />
              PRINCIPLES
            </h2>
          </RevealDiv>
          <div className="ss-card-grid">
            {[
              { num: '01', title: 'TIMING', desc: 'Motion without rhythm is noise. Every easing curve chosen for maximum impact.' },
              { num: '02', title: 'PURPOSE', desc: 'Animation guides attention. Not decoration — direction. Where to look, when to look.' },
              { num: '03', title: 'RESTRAINT', desc: 'Less moves more. One well-placed transition beats twelve mediocre ones.' },
            ].map((card, i) => (
              <RevealDiv key={card.num} delay={i * 120}>
                <div className="ss-card card-line">
                  <div className="ss-card-num">{card.num}</div>
                  <div className="ss-card-title">{card.title}</div>
                  <div className="ss-card-desc">{card.desc}</div>
                </div>
              </RevealDiv>
            ))}
          </div>
        </div>
      </div>

      {/* PANEL 3 */}
      <div id="ss-panel-3" className="ss-panel">
        <span className="ss-section-label">SECTION 03</span>
        <div className="ss-panel-inner">
          <RevealDiv>
            <div className="ss-quote-block">
              <p className="ss-quote-text">
                FORM<br />
                FOLLOWS<br />
                <span style={{ color: '#c8f230' }}>SCROLL</span>
              </p>
              <p className="ss-quote-sub">
                The viewport is your canvas. Scrolling is the brush. Build experiences that feel inevitable — where every moment of motion was always meant to be exactly there.
              </p>
            </div>
          </RevealDiv>
        </div>
      </div>

      {/* PANEL 4 */}
      <div id="ss-panel-4" className="ss-panel" style={{ background: '#0d0d0d' }}>
        <span className="ss-section-label">SECTION 04 — GEOMETRY IN MOTION</span>
        <div className="ss-panel-inner">
          <RevealDiv>
            <h2 className="ss-heading" style={{ marginBottom: '1.5rem' }}>
              GEOMETRY<br />
              IN MOTION
            </h2>
            <p style={{ color: 'var(--on-surface-variant)', fontSize: '0.85rem', marginBottom: '2.5rem', fontFamily: 'var(--font-headline)' }}>
              ✦ SELECT ANY GEOMETRIC FIGURE BELOW TO TRANSFORM YOUR MOUSE POINTER &amp; ACTIVATE SHOCKWAVE PULSE ANIMATIONS:
            </p>
          </RevealDiv>
          <RevealDiv type="scale">
            <div className="ss-geo-grid">
              {SHAPES.map((shape) => {
                const isSelected = selectedShape === shape.label;
                return (
                  <div
                    key={shape.label}
                    className={`ss-geo-cell ${shape.accent ? 'accent' : ''} ${isSelected ? 'active-pointer-cell' : ''}`}
                    onClick={() => handleSelectShape(shape.label)}
                  >
                    <div className="ss-geo-svg">{shape.svg}</div>
                    <span className="ss-geo-label">{shape.label}</span>
                    {isSelected && <span className="active-pointer-badge">● ACTIVE POINTER</span>}
                  </div>
                );
              })}
            </div>
          </RevealDiv>
        </div>
      </div>

      {/* FINAL */}
      <section id="ss-final" className="ss-final">
        <RevealDiv>
          <h2 className="ss-final-title">
            THE<br />
            END<br />
            IS<br />
            START
          </h2>
        </RevealDiv>
        <RevealDiv delay={150}>
          <p className="ss-final-sub">FORMA — SCROLL EXPERIENCES</p>
        </RevealDiv>
        <RevealDiv delay={300}>
          <a
            href="#ss-hero"
            className="ss-final-btn"
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('ss-hero')?.scrollIntoView({ behavior: 'smooth' });
            }}
          >
            BACK TO TOP ↑
          </a>
        </RevealDiv>
      </section>

      {/* STYLES */}
      <style jsx>{`
        .ss-toast-banner {
          position: fixed;
          top: 20px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(200, 242, 48, 0.15);
          border: 1px solid #c8f230;
          color: #ffffff;
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.75rem;
          letter-spacing: 0.12em;
          padding: 10px 20px;
          z-index: 10000;
          backdrop-filter: blur(8px);
        }

        .ss-tag-reset {
          background: rgba(200, 242, 48, 0.1);
          border: 1px solid #c8f230;
          color: #c8f230;
          font-family: var(--font-headline);
          font-weight: 800;
          font-size: 0.6rem;
          padding: 4px 10px;
          cursor: pointer;
        }

        .ss-tag-reset:hover {
          background: #c8f230;
          color: #06060a;
        }

        .active-pointer-cell {
          border: 2px solid #c8f230 !important;
          box-shadow: 0 0 25px rgba(200, 242, 48, 0.35) !important;
          background: rgba(200, 242, 48, 0.06) !important;
          position: relative;
        }

        .active-pointer-badge {
          position: absolute;
          top: 8px;
          right: 8px;
          font-family: var(--font-headline);
          font-size: 0.5rem;
          font-weight: 900;
          color: #c8f230;
          background: rgba(6, 6, 10, 0.9);
          padding: 2px 6px;
          border: 1px solid #c8f230;
        }

        /* CLICK PARTICLE BURSTS */
        .click-burst-container {
          position: fixed;
          pointer-events: none;
          z-index: 99998;
          transform: translate(-50%, -50%);
        }

        .burst-ring {
          position: absolute;
          width: 20px;
          height: 20px;
          margin-left: -10px;
          margin-top: -10px;
          border: 2px solid #c8f230;
          border-radius: 50%;
          animation: burstExpand 0.6s ease-out forwards;
        }

        .burst-particle {
          position: absolute;
          width: 16px;
          height: 16px;
          margin-left: -8px;
          margin-top: -8px;
          animation: particleFly 0.65s ease-out forwards;
        }

        .particle-p0 { transform: rotate(0deg); }
        .particle-p1 { transform: rotate(45deg); }
        .particle-p2 { transform: rotate(90deg); }
        .particle-p3 { transform: rotate(135deg); }
        .particle-p4 { transform: rotate(180deg); }
        .particle-p5 { transform: rotate(225deg); }
        .particle-p6 { transform: rotate(270deg); }
        .particle-p7 { transform: rotate(315deg); }

        @keyframes burstExpand {
          0% { width: 10px; height: 10px; margin-left: -5px; margin-top: -5px; opacity: 1; border-color: #c8f230; }
          100% { width: 120px; height: 120px; margin-left: -60px; margin-top: -60px; opacity: 0; border-color: #ffffff; }
        }

        @keyframes particleFly {
          0% { opacity: 1; transform: translate(0, 0) scale(1) rotate(0deg); }
          100% { opacity: 0; transform: translate(60px, 60px) scale(0.3) rotate(180deg); }
        }
      `}</style>
    </div>
  );
}
