'use client';
import { useEffect, useState } from 'react';

interface Props {
    onComplete?: () => void;
}

const readouts = [
    'SYNCING NEURAL FEED........',
    'LOADING BODY STATS.........',
    'CALIBRATING AI ENGINE......',
    'FETCHING PROTOCOLS.........',
    'COMPILING MACRO PROFILE....',
];

export default function LoadingScreen({ onComplete }: Props) {
    const [pct, setPct] = useState(0);
    const [line, setLine] = useState(0);
    const [exiting, setExiting] = useState(false);

    useEffect(() => {
        // Drive percentage from 0 → 100 over ~1.6 s
        const start = performance.now();
        const duration = 1600;
        let raf: number;

        const tick = (now: number) => {
            const p = Math.min((now - start) / duration, 1);
            const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
            setPct(Math.floor(eased * 100));
            if (p < 1) {
                raf = requestAnimationFrame(tick);
            } else {
                // Pause briefly then fade out
                setTimeout(() => {
                    setExiting(true);
                    setTimeout(() => onComplete?.(), 600);
                }, 250);
            }
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [onComplete]);

    // Cycle readout lines
    useEffect(() => {
        const id = setInterval(() => setLine((l) => (l + 1) % readouts.length), 320);
        return () => clearInterval(id);
    }, []);

    return (
        <div className={`fm-loader${exiting ? ' fm-loader--exit' : ''}`}>
            {/* Geometric grid lines */}
            <div className="fm-loader__grid" />

            {/* Outer decorative rings */}
            <div className="fm-loader__ring fm-loader__ring--1" />
            <div className="fm-loader__ring fm-loader__ring--2" />
            <div className="fm-loader__ring fm-loader__ring--3" />

            {/* Corner brackets */}
            <span className="fm-loader__corner fm-loader__corner--tl" />
            <span className="fm-loader__corner fm-loader__corner--tr" />
            <span className="fm-loader__corner fm-loader__corner--bl" />
            <span className="fm-loader__corner fm-loader__corner--br" />

            {/* Centre logo mark */}
            <div className="fm-loader__core">
                <div className="fm-loader__mark">FM</div>
            </div>

            {/* Main headline */}
            <div className="fm-loader__headline">
                <span className="fm-loader__sub">INITIALIZING //</span>
                FITMIND AI
            </div>

            {/* Scrolling readout */}
            <div className="fm-loader__readout">{readouts[line]}</div>

            {/* Progress bar + percentage */}
            <div className="fm-loader__bar-wrap">
                <div className="fm-loader__bar-track">
                    <div className="fm-loader__bar-fill" style={{ width: `${pct}%` }} />
                </div>
                <div className="fm-loader__pct">{String(pct).padStart(3, '0')}%</div>
            </div>

            {/* Bottom coords */}
            <div className="fm-loader__coords">
                LAT 28.6139° N &nbsp;·&nbsp; LON 77.2090° E &nbsp;·&nbsp; ALT PHASE 1
            </div>
        </div>
    );
}
