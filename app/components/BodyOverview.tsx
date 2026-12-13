'use client';
import { useState } from 'react';
import {
  Accessibility as PersonArmsSpread,
  Smartphone as DeviceMobile,
  ChartLine,
} from 'lucide-react';
import { useUser } from '@/app/context/UserContext';
import { Card, Field, Metric } from './UI';
import { Segments, TrendChart } from './RichUI';
import { offsetDate } from '@/lib/domain';
const METRICS = [
  ['weight', 'Weight', 'kg'],
  ['fat_percentage', 'Body fat', '%'],
  ['waist', 'Waist', 'cm'],
  ['chest', 'Chest', 'cm'],
  ['hips', 'Hips', 'cm'],
  ['arm', 'Arm', 'cm'],
  ['thigh', 'Thigh', 'cm'],
  ['hrv_score', 'HRV', 'ms'],
  ['resting_hr', 'Resting heart rate', 'bpm'],
  ['body_water', 'Body water', '%'],
] as const;
type Key = (typeof METRICS)[number][0];
export default function BodyOverview() {
  const { data } = useUser();
  const [metric, setMetric] = useState<Key>('weight');
  const [range, setRange] = useState('90');
  const [view, setView] = useState('Front');
  const [compare, setCompare] = useState('');
  const rows = [...data.body].sort((a, b) => a.log_date.localeCompare(b.log_date));
  const latest = rows.at(-1),
    first = rows.find((b) => b.id === compare) || rows[0];
  const visible = rows.filter(
    (b) => range === 'all' || b.log_date >= offsetDate(1 - Number(range)),
  );
  const meta = METRICS.find((m) => m[0] === metric)!;
  const lean =
    latest?.fat_percentage !== null && latest?.fat_percentage !== undefined
      ? latest.weight * (1 - latest.fat_percentage / 100)
      : null;
  return (
    <div className="stack">
      <div className="metrics">
        {METRICS.map(([key, label, unit]) => (
          <Metric
            key={key}
            label={'Latest ' + label.toLowerCase()}
            value={
              latest?.[key] === null || latest?.[key] === undefined
                ? 'Not measured'
                : latest[key] + ' ' + unit
            }
            detail={latest?.log_date}
          />
        ))}
        <Metric
          label="Estimated fat-free mass"
          value={lean === null ? 'Need body fat' : lean.toFixed(1) + ' kg'}
          detail="Weight × (1 − fat fraction); includes water, organs and bone"
        />
        <Metric
          label="Weight target distance"
          value={
            latest && data.profile.target_weight
              ? Math.abs(latest.weight - data.profile.target_weight).toFixed(1) + ' kg'
              : 'Set a goal'
          }
        />
      </div>
      <div className="workspace-columns">
        <Card title="Body composition trends">
          <div className="row">
            <Field label="Body chart metric">
              <select value={metric} onChange={(e) => setMetric(e.target.value as Key)}>
                {METRICS.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Body chart period">
              <select value={range} onChange={(e) => setRange(e.target.value)}>
                {[
                  ['30', '30 days'],
                  ['90', '90 days'],
                  ['365', '1 year'],
                  ['all', 'All time'],
                ].map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <TrendChart
            label={meta[1] + ' measurements'}
            unit={meta[2]}
            points={visible.map((b) => ({ label: b.log_date, value: b[metric] ?? null }))}
          />
        </Card>
        <Card title="Measurement map">
          <Segments
            label="Body map view"
            options={['Front', 'Side', 'Back']}
            value={view}
            onChange={setView}
          />
          <div className="body-map">
            <svg
              viewBox="0 0 300 310"
              role="img"
              aria-label={view + ' body measurement reference diagram'}
            >
              <defs>
                <linearGradient id="body-fill" x1="0" x2="1">
                  <stop stopColor="#85ab8b" stopOpacity=".06" />
                  <stop offset=".5" stopColor="#85ab8b" stopOpacity=".22" />
                  <stop offset="1" stopColor="#85ab8b" stopOpacity=".06" />
                </linearGradient>
              </defs>
              <g fill="url(#body-fill)" stroke="var(--neon)" strokeWidth="1.5">
                {view === 'Side' ? (
                  <>
                    <ellipse cx="148" cy="37" rx="18" ry="23" />
                    <path d="M137 63 Q171 65 171 105 L162 155 Q170 180 158 201 L166 283 L148 287 L137 203 L133 170 L132 100 Z" />
                    <path d="M148 73 L160 135 L153 175 L143 170 L146 128 L135 85" />
                  </>
                ) : (
                  <>
                    <ellipse cx="150" cy="35" rx="20" ry="24" />
                    <path d="M140 60 L135 68 L108 73 L96 128 L86 168 L99 173 L118 130 L121 98 L125 153 L117 186 L128 282 L143 282 L150 204 L157 282 L172 282 L183 186 L175 153 L179 98 L182 130 L201 173 L214 168 L204 128 L192 73 L165 68 L160 60 Z" />
                    {view === 'Back' && (
                      <path d="M150 75 L150 155 M125 90 Q150 120 175 90" fill="none" />
                    )}
                  </>
                )}
              </g>
              {[
                ['Chest', 94, latest?.chest],
                ['Waist', 141, latest?.waist],
                ['Hips', 176, latest?.hips],
                ['Thigh', 224, latest?.thigh],
              ].map(([label, y, value]) => (
                <g key={String(label)}>
                  <line
                    x1="120"
                    x2="225"
                    y1={Number(y)}
                    y2={Number(y)}
                    stroke="var(--border)"
                    strokeDasharray="3 4"
                  />
                  <text x="228" y={Number(y) + 4} fill="var(--muted)" fontSize="10">
                    {value === undefined || value === null ? label : value + 'cm'}
                  </text>
                </g>
              ))}
            </svg>
            <p className="muted">
              Reference illustration. The shape does not simulate your body. Values come from your
              latest saved measurement.
            </p>
          </div>
        </Card>
      </div>
      <Card title="Compare your measurements">
        <Field label="Compare latest with">
          <select value={first?.id || ''} onChange={(e) => setCompare(e.target.value)}>
            {rows.map((b) => (
              <option key={b.id} value={b.id}>
                {b.log_date}
              </option>
            ))}
            {!rows.length && <option value="">No measurements</option>}
          </select>
        </Field>
        <div className="stat-pills">
          {METRICS.slice(0, 7).map(([key, label, unit]) => {
            const a = first?.[key],
              b = latest?.[key],
              change =
                a !== undefined && a !== null && b !== undefined && b !== null
                  ? Math.round((b - a) * 10) / 10
                  : null;
            return (
              <div className="stat-pill" key={key}>
                <span>{label}</span>
                <strong>
                  {change === null ? '—' : (change > 0 ? '+' : '') + change + ' ' + unit}
                </strong>
                <small>
                  {first?.log_date || 'Baseline'} → {latest?.log_date || 'Latest'}
                </small>
              </div>
            );
          })}
        </div>
      </Card>
      <Card title="Devices & measurement sources">
        <div className="feature-grid">
          <article className="feature-card">
            <PersonArmsSpread size={28} />
            <h3>Manual measurement</h3>
            <span className="badge">Available</span>
            <p className="muted">
              Use the expanded form below for body dimensions, resting heart rate and
              device-measured body water.
            </p>
          </article>
          <article className="feature-card">
            <DeviceMobile size={28} />
            <h3>Wearables & smart scales</h3>
            <span className="badge">No device connected</span>
            <p className="muted">
              Apple Health, Garmin and scale syncing need their own approved integrations. Enter
              measured readings manually for now.
            </p>
          </article>
          <article className="feature-card">
            <ChartLine size={28} />
            <h3>Your data, portable</h3>
            <p className="muted">
              Export measurements as CSV from Progress, or back up and restore the complete
              workspace in Settings.
            </p>
          </article>
        </div>
      </Card>
    </div>
  );
}
