'use client';

import { useEffect, useRef } from 'react';

/**
 * ScrollProgress — A thin neon progress bar fixed at the top of the viewport.
 * Tracks scroll position within the .main-content container.
 */
export default function ScrollProgress() {
    const barRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const onScroll = () => {
            const scrollEl = document.querySelector('.main-content');
            if (!scrollEl || !barRef.current) return;
            const pct = scrollEl.scrollTop / (scrollEl.scrollHeight - scrollEl.clientHeight);
            barRef.current.style.width = `${Math.min(pct * 100, 100)}%`;
        };

        const scrollEl = document.querySelector('.main-content');
        scrollEl?.addEventListener('scroll', onScroll, { passive: true });
        return () => scrollEl?.removeEventListener('scroll', onScroll);
    }, []);

    return <div ref={barRef} className="scroll-progress-bar" />;
}
