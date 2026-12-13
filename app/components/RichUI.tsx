'use client';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { X, ArrowUpRight, ChartLine } from 'lucide-react';
export function Segments<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="segments" role="group" aria-label={label}>
      {options.map((option) => (
        <button
          type="button"
          key={option}
          aria-pressed={value === option}
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="feature-modal"
      aria-labelledby={id}
      onCancel={onClose}
      onClose={onClose}
    >
      <div className="modal-heading">
        <div>
          <p className="eyebrow">FitMind workspace</p>
          <h2 id={id}>{title}</h2>
        </div>
        <button type="button" aria-label="Close dialog" onClick={onClose}>
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Ring({
  value,
  max = 100,
  label,
  detail,
  size = 140,
}: {
  value: number;
  max?: number;
  label: string;
  detail?: string;
  size?: number;
}) {
  const pct = Math.max(0, Math.min(1, value / (max || 1)));
  return (
    <div className="ring-widget" style={{ width: size }}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="51" className="ring-track" />
        <circle
          cx="60"
          cy="60"
          r="51"
          className="ring-value"
          strokeDasharray={320.44}
          strokeDashoffset={320.44 * (1 - pct)}
        />
      </svg>
      <div className="ring-center">
        <strong>{Math.round(value)}</strong>
        <small>{detail || label}</small>
      </div>
      <span className="sr-only">
        {label}: {Math.round(value)} of {max}
      </span>
    </div>
  );
}
export function SectionTitle({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        <h2>{title}</h2>
        {description && <p className="muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
export function StatPill({
  label,
  value,
  trend,
}: {
  label: string;
  value: ReactNode;
  trend?: string;
}) {
  return (
    <div className="stat-pill">
      <span>{label}</span>
      <strong>{value}</strong>
      {trend && (
        <small>
          <ArrowUpRight size={13} />
          {trend}
        </small>
      )}
    </div>
  );
}
export type ChartPoint = { label: string; value: number | null; compare?: number | null };
export function TrendChart({
  points,
  label,
  unit = '',
  bars = false,
}: {
  points: ChartPoint[];
  label: string;
  unit?: string;
  bars?: boolean;
}) {
  const id = useId().replaceAll(':', '');
  const [hover, setHover] = useState<number | null>(null);
  const values = points
    .flatMap((p) => [p.value, p.compare ?? null])
    .filter((n): n is number => n !== null);
  if (!values.length)
    return (
      <div className="chart-empty">
        <ChartLine size={32} />
        <strong>Your next entry starts this chart</strong>
        <span>Only recorded values are plotted.</span>
      </div>
    );
  const min = bars ? 0 : Math.min(...values) * 0.96,
    max = Math.max(...values) * 1.02,
    span = max - min || 1;
  const x = (i: number) => 40 + (i * 720) / Math.max(1, points.length - 1),
    y = (v: number) => 200 - ((v - min) / span) * 160;
  const path = (key: 'value' | 'compare') => {
    let started = false;
    return points
      .map((p, i) => {
        const v = p[key];
        if (v === null || v === undefined) {
          started = false;
          return '';
        }
        const segment = `${started ? 'L' : 'M'} ${x(i)} ${y(v)}`;
        started = true;
        return segment;
      })
      .join(' ');
  };
  const point =
    (hover === null ? undefined : points[hover]) || points.filter((p) => p.value !== null).at(-1);
  return (
    <div className="trend-chart">
      <div className="chart-readout">
        <span>{label}</span>
        <strong>
          {point?.value === null
            ? 'Not logged'
            : `${point?.value?.toLocaleString(undefined, { maximumFractionDigits: 1 })} ${unit}`}
        </strong>
        <small>{point?.label}</small>
      </div>
      <svg viewBox="0 0 800 240" role="img" aria-label={label}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--neon)" stopOpacity=".22" />
            <stop offset="100%" stopColor="var(--neon)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[40, 80, 120, 160, 200].map((v) => (
          <line
            key={v}
            x1="40"
            x2="780"
            y1={v}
            y2={v}
            stroke="var(--border)"
            strokeDasharray="3 6"
          />
        ))}
        {points.some((p) => p.compare !== undefined) && (
          <path
            d={path('compare')}
            fill="none"
            stroke="#7d9381"
            strokeWidth="2"
            strokeDasharray="6 5"
          />
        )}
        {bars ? (
          points.map(
            (p, i) =>
              p.value !== null && (
                <rect
                  key={i}
                  x={x(i) - Math.min(10, 280 / points.length)}
                  y={y(p.value)}
                  width={Math.min(20, 560 / points.length)}
                  height={Math.max(2, 200 - y(p.value))}
                  rx="3"
                  fill={hover === i ? '#85ab8b' : 'var(--neon)'}
                  onMouseEnter={() => setHover(i)}
                />
              ),
          )
        ) : (
          <path
            d={path('value')}
            fill="none"
            stroke="var(--neon)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {points.map(
          (p, i) =>
            p.value !== null && (
              <circle
                key={i}
                cx={x(i)}
                cy={y(p.value)}
                r={hover === i ? 6 : 3}
                fill="var(--neon)"
                onMouseEnter={() => setHover(i)}
              >
                <title>
                  {p.label}: {p.value} {unit}
                </title>
              </circle>
            ),
        )}
        {points
          .filter(
            (_, i) => i === 0 || i === points.length - 1 || i === Math.floor(points.length / 2),
          )
          .map((p) => (
            <text
              key={p.label}
              x={x(points.indexOf(p))}
              y="230"
              textAnchor="middle"
              fill="var(--muted)"
              fontSize="12"
            >
              {p.label.slice(5)}
            </text>
          ))}
      </svg>
      <details className="chart-data">
        <summary>View chart data</summary>
        <div className="table-wrap" tabIndex={0} role="region" aria-label="Scrollable data table">
          <table>
            <caption>{label} data</caption>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Recorded value ({unit})</th>
              </tr>
            </thead>
            <tbody>
              {points.map((p) => (
                <tr key={p.label}>
                  <td>{p.label}</td>
                  <td>{p.value ?? 'Not logged'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
