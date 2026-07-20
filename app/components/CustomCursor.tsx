'use client';

import React, { useEffect, useRef, useState } from 'react';

const SHAPE_SVGS: Record<string, React.ReactNode> = {
  SQUARE: (
    <svg viewBox="0 0 40 40" width="48" height="48" fill="none" stroke="var(--neon)" strokeWidth="2.5">
      <rect x="6" y="6" width="28" height="28" />
      <rect x="13" y="13" width="14" height="14" stroke="#ffffff" strokeWidth="1.5" />
    </svg>
  ),
  CIRCLE: (
    <svg viewBox="0 0 40 40" width="48" height="48" fill="none" stroke="var(--neon)" strokeWidth="2.5">
      <circle cx="20" cy="20" r="16" />
      <circle cx="20" cy="20" r="8" stroke="#ffffff" strokeWidth="1.5" />
    </svg>
  ),
  TRIANGLE: (
    <svg viewBox="0 0 40 40" width="48" height="48" fill="none" stroke="var(--neon)" strokeWidth="2.5">
      <polygon points="20,4 36,36 4,36" />
      <polygon points="20,14 30,32 10,32" stroke="#ffffff" strokeWidth="1.5" />
    </svg>
  ),
  CROSS: (
    <svg viewBox="0 0 40 40" width="48" height="48" fill="none" stroke="var(--neon)" strokeWidth="2.5">
      <line x1="4" y1="20" x2="36" y2="20" />
      <line x1="20" y1="4" x2="20" y2="36" />
      <line x1="8" y1="8" x2="32" y2="32" stroke="#ffffff" strokeWidth="1.5" />
      <line x1="32" y1="8" x2="8" y2="32" stroke="#ffffff" strokeWidth="1.5" />
    </svg>
  ),
  PENTAGON: (
    <svg viewBox="0 0 40 40" width="48" height="48" fill="none" stroke="var(--neon)" strokeWidth="2.5">
      <polygon points="20,4 37,16 30,36 10,36 3,16" />
      <polygon points="20,12 30,20 25,32 15,32 10,20" stroke="#ffffff" strokeWidth="1.5" />
    </svg>
  ),
  STAR: (
    <svg viewBox="0 0 40 40" width="48" height="48" fill="none" stroke="var(--neon)" strokeWidth="2.5">
      <polygon points="20,2 25,14 38,14 27,22 31,35 20,27 9,35 13,22 2,14 15,14" />
    </svg>
  ),
  ELLIPSE: (
    <svg viewBox="0 0 40 40" width="52" height="34" fill="none" stroke="var(--neon)" strokeWidth="2.5">
      <ellipse cx="20" cy="17" rx="18" ry="11" />
      <ellipse cx="20" cy="17" rx="10" ry="5" stroke="#ffffff" strokeWidth="1.5" />
    </svg>
  ),
  HEXAGON: (
    <svg viewBox="0 0 40 40" width="48" height="48" fill="none" stroke="var(--neon)" strokeWidth="2.5">
      <polygon points="12,4 28,4 36,20 28,36 12,36 4,20" />
      <polygon points="16,10 24,10 30,20 24,30 16,30 10,20" stroke="#ffffff" strokeWidth="1.5" />
    </svg>
  ),
};

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const shapeRef = useRef<HTMLDivElement>(null);

  const [large, setLarge] = useState(false);
  const [activeShape, setActiveShape] = useState<string | null>(null);
  const [isMouseDown, setIsMouseDown] = useState(false);

  useEffect(() => {
    // Disable on touch devices
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let mx = -100,
      my = -100,
      rx = -100,
      ry = -100;
    let raf: number;

    const onMove = (e: MouseEvent) => {
      mx = e.clientX;
      my = e.clientY;
    };
    document.addEventListener('mousemove', onMove);

    const onMouseDown = () => setIsMouseDown(true);
    const onMouseUp = () => setIsMouseDown(false);

    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mouseup', onMouseUp);

    // Animation Loop
    const animate = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;

      if (dotRef.current) {
        dotRef.current.style.left = mx + 'px';
        dotRef.current.style.top = my + 'px';
      }
      if (ringRef.current) {
        ringRef.current.style.left = rx + 'px';
        ringRef.current.style.top = ry + 'px';
      }
      if (shapeRef.current) {
        shapeRef.current.style.left = mx + 'px';
        shapeRef.current.style.top = my + 'px';
      }
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);

    // Hover detection for interactive elements
    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('a, button, [role="button"], .nav-item, .cta-btn, .cta-btn-ghost, .card, .ss-geo-cell')) {
        setLarge(true);
      }
    };
    const onOut = () => setLarge(false);

    document.addEventListener('mouseover', onOver);
    document.addEventListener('mouseout', onOut);

    // Listen to shape change custom event or mutation observer
    const handleShapeChange = (e: Event) => {
      const customEvt = e as CustomEvent;
      if (customEvt.detail?.shape !== undefined) {
        setActiveShape(customEvt.detail.shape);
      } else {
        const bodyShape = document.body.getAttribute('data-cursor-shape');
        setActiveShape(bodyShape);
      }
    };

    window.addEventListener('set-cursor-shape', handleShapeChange);

    // Mutation observer for data-cursor-shape on body
    const observer = new MutationObserver(() => {
      const bodyShape = document.body.getAttribute('data-cursor-shape');
      setActiveShape(bodyShape);
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['data-cursor-shape'] });

    // Hide default system cursor
    document.documentElement.style.cursor = 'none';
    document.body.style.cursor = 'none';

    return () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseout', onOut);
      window.removeEventListener('set-cursor-shape', handleShapeChange);
      observer.disconnect();
      cancelAnimationFrame(raf);
      document.documentElement.style.cursor = '';
      document.body.style.cursor = '';
    };
  }, []);

  return (
    <>
      {/* If a custom geometric shape is active */}
      {activeShape && SHAPE_SVGS[activeShape] ? (
        <div
          ref={shapeRef}
          className={`custom-shape-cursor ${isMouseDown ? 'clicking' : ''}`}
          style={{
            position: 'fixed',
            pointerEvents: 'none',
            zIndex: 999999,
            transform: `translate(-50%, -50%) ${isMouseDown ? 'scale(0.8) rotate(-15deg)' : 'scale(1) rotate(0deg)'}`,
            filter: 'drop-shadow(0 0 12px rgba(223, 255, 0, 0.9))',
            transition: 'transform 0.08s ease-out',
          }}
        >
          {SHAPE_SVGS[activeShape]}
          <div
            style={{
              fontFamily: 'var(--font-headline)',
              fontSize: '0.45rem',
              fontWeight: 900,
              color: 'var(--neon)',
              letterSpacing: '0.12em',
              textAlign: 'center',
              marginTop: '2px',
              background: 'rgba(6, 6, 10, 0.9)',
              padding: '1px 5px',
              border: '1px solid var(--neon)',
              whiteSpace: 'nowrap',
            }}
          >
            {activeShape} MODE
          </div>
        </div>
      ) : (
        /* Default Cursor Dot & Ring */
        <>
          <div ref={dotRef} className={`custom-cursor-dot ${large ? 'large' : ''}`} />
          <div ref={ringRef} className={`custom-cursor-ring ${large ? 'large' : ''}`} />
        </>
      )}
    </>
  );
}
