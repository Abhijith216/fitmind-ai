'use client';
import { useState } from 'react';
import Link from 'next/link';
import {
  ChartLine,
  ArrowLeftRight as ArrowsLeftRight,
  Zap as Lightning,
  Target,
  History as ClockCounterClockwise,
} from 'lucide-react';
import { useUser } from '@/app/context/UserContext';
import { Card, Empty, Field, Metric } from './UI';
import { Segments, TrendChart, Modal } from './RichUI';
import {
  correlations,
  dailyRows,
  insights,
  muscleDistribution,
  timeline,
  trendEstimate,
  streak,
} from '@/lib/insights';
import { nutritionTotals, offsetDate, personalRecords, workoutVolume } from '@/lib/domain';
export function TrainingDistribution() {
  const { data } = useUser();
  const groups = muscleDistribution(data),
    total = groups.reduce((s, g) => s + g.value, 0);
  return (
    <Card title="Training balance">
      {groups.length ? (
        groups.map((g) => (
          <div className="progress-row" key={g.label}>
            <div className="row between">
              <span>{g.label}</span>
              <strong>
                {g.value} sets · {Math.round((g.value / total) * 100)}%
              </strong>
            </div>
            <progress aria-label={g.label + ' recorded sets'} max={total} value={g.value} />
          </div>
        ))
      ) : (
        <Empty
          title="Your training mix"
          description="Finish a workout to see recorded sets by muscle group. Custom movements without a library match appear under Other."
        />
      )}
      <p className="muted">
        Recorded sets, not a measure of muscle growth. Exercise library matches determine the
        primary group.
      </p>
    </Card>
  );
}
export function ActivityTimeline() {
  const { data } = useUser();
  const rows = timeline(data);
  return (
    <Card title="Activity timeline">
      {rows.length ? (
        <div className="activity-timeline">
          {rows.map((r) => (
            <div className="timeline-entry" key={r.type + r.id}>
              <span className="timeline-dot" />
              <div>
                <small>
                  {r.date} · {r.type}
                </small>
                <h3>{r.title}</h3>
                <p className="muted">{r.detail}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Empty
          title="Your story starts with an entry"
          description="Recorded meals, measurements and finished sessions appear here."
        />
      )}
    </Card>
  );
}
export function ScenarioPlanner() {
  const { data } = useUser();
  const [days, setDays] = useState(data.profile.workout_days || 3);
  const [minutes, setMinutes] = useState(45);
  const [protein, setProtein] = useState(data.profile.protein_target || 100);
  const [weeks, setWeeks] = useState(4);
  return (
    <Card title="What-if planner">
      <p className="muted">
        Explore time and food-planning commitments. These are arithmetic scenarios, not predictions
        of body composition or health outcomes.
      </p>
      <div className="scenario-controls">
        <Field label={'Sessions per week: ' + days}>
          <input
            type="range"
            min="1"
            max="7"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
          />
        </Field>
        <Field label={'Minutes per session: ' + minutes}>
          <input
            type="range"
            min="10"
            max="120"
            step="5"
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
          />
        </Field>
        <Field label={'Daily protein planning target: ' + protein + ' g'}>
          <input
            type="range"
            min="20"
            max="250"
            step="5"
            value={protein}
            onChange={(e) => setProtein(Number(e.target.value))}
          />
        </Field>
        <Field label="Planning horizon">
          <select value={weeks} onChange={(e) => setWeeks(Number(e.target.value))}>
            {[1, 4, 8, 12].map((n) => (
              <option key={n} value={n}>
                {n} weeks
              </option>
            ))}
          </select>
        </Field>
      </div>
      <div className="stat-pills">
        <div className="stat-pill">
          <span>Sessions to plan</span>
          <strong>{days * weeks}</strong>
        </div>
        <div className="stat-pill">
          <span>Training time</span>
          <strong>{Math.round(((days * minutes * weeks) / 60) * 10) / 10} h</strong>
        </div>
        <div className="stat-pill">
          <span>Protein across period</span>
          <strong>{protein * 7 * weeks} g</strong>
        </div>
      </div>
      <Link href="/schedule" className="button">
        Put it on my calendar
      </Link>
    </Card>
  );
}
export default function Intelligence() {
  const { data } = useUser();
  const [tab, setTab] = useState('Overview');
  const [range, setRange] = useState(30);
  const [metric, setMetric] = useState('weight');
  const [compare, setCompare] = useState(false);
  const [detail, setDetail] = useState<string | null>(null);
  const days = dailyRows(data, range),
    previous = dailyRows(data, range, offsetDate(-range));
  const pairs = correlations(data),
    forecast = trendEstimate(data),
    records = personalRecords(data.workouts);
  const logged = days.filter((d) => d.logged),
    training = days.reduce((s, d) => s + d.sessions, 0);
  const value = (r: (typeof days)[number]) =>
    metric === 'weight'
      ? r.weight
      : metric === 'volume'
        ? r.sessions
          ? r.volume
          : null
        : metric === 'protein'
          ? r.logged
            ? r.protein
            : null
          : metric === 'sleep'
            ? r.sleep
            : metric === 'water'
              ? r.water
              : r.logged
                ? r.cals
                : null;
  const unit =
    metric === 'weight' || metric === 'volume'
      ? 'kg'
      : metric === 'protein'
        ? 'g'
        : metric === 'sleep'
          ? 'h'
          : metric === 'water'
            ? 'ml'
            : 'kcal';
  return (
    <div className="stack history-panel">
      <Card title="Performance intelligence">
        <div className="row between">
          <Segments
            label="Intelligence views"
            options={['Overview', 'Correlations', 'Personal bests', 'What-if', 'Weekly report']}
            value={tab}
            onChange={setTab}
          />
          <button onClick={() => window.print()}>Print executive report</button>
        </div>
        {tab === 'Overview' && (
          <>
            <div className="row">
              <Field label="Intelligence chart period">
                <select value={range} onChange={(e) => setRange(Number(e.target.value))}>
                  {[7, 30, 90, 365].map((n) => (
                    <option key={n} value={n}>
                      Last {n} days
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Intelligence metric">
                <select value={metric} onChange={(e) => setMetric(e.target.value)}>
                  {[
                    ['weight', 'Body weight'],
                    ['volume', 'Training volume'],
                    ['cals', 'Calories'],
                    ['protein', 'Protein'],
                    ['sleep', 'Sleep'],
                    ['water', 'Hydration'],
                  ].map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </select>
              </Field>
              <label className="row">
                <input
                  type="checkbox"
                  checked={compare}
                  onChange={(e) => setCompare(e.target.checked)}
                />
                Compare previous period
              </label>
            </div>
            <TrendChart
              label={metric === 'weight' ? 'Body weight trend' : metric + ' trend'}
              unit={unit}
              bars={metric === 'volume'}
              points={days.map((d, i) => ({
                label: d.date,
                value: value(d),
                ...(compare ? { compare: value(previous[i]) } : {}),
              }))}
            />
            {compare && (
              <p className="muted">
                Dashed line: preceding {range} days, aligned by day in the period.
              </p>
            )}
            <div className="metrics">
              <Metric label="Activity streak" value={streak(data) + ' days'} />
              <Metric
                label="Training frequency"
                value={Math.round((training / range) * 7 * 10) / 10 + ' / week'}
              />
              <Metric
                label="Protein per logged day"
                value={
                  logged.length
                    ? Math.round(logged.reduce((s, d) => s + d.protein, 0) / logged.length) + ' g'
                    : 'No records'
                }
              />
              <Metric
                label="Check-ins recorded"
                value={data.checkins.filter((c) => c.log_date >= days[0].date).length}
              />
              <Metric
                label="Body measurements"
                value={days.filter((d) => d.weight !== null).length}
              />
              <Metric
                label="Hydration logging days"
                value={days.filter((d) => d.water !== null).length}
              />
              <Metric
                label="Sleep per check-in"
                value={
                  days.some((d) => d.sleep !== null)
                    ? (
                        days.reduce((s, d) => s + (d.sleep || 0), 0) /
                        days.filter((d) => d.sleep !== null).length
                      ).toFixed(1) + ' h'
                    : 'No records'
                }
              />
              <Metric
                label="Training sets in period"
                value={data.workouts
                  .filter(
                    (w) =>
                      w.finished_at &&
                      w.log_date >= days[0].date &&
                      w.log_date <= days.at(-1)!.date,
                  )
                  .reduce((s, w) => s + w.sets.length, 0)}
              />
            </div>
            <div className="feature-grid">
              <article className="feature-card">
                <ChartLine size={26} />
                <h3>Observed weight trend</h3>
                {forecast ? (
                  <>
                    <strong>
                      {forecast.weeklyChange > 0 ? '+' : ''}
                      {forecast.weeklyChange} kg / week
                    </strong>
                    <p className="muted">
                      {forecast.samples} measurements across {forecast.days} days. A linear
                      estimate, not a promised result.
                    </p>
                    <button onClick={() => setDetail('forecast')}>Explore estimate</button>
                  </>
                ) : (
                  <p className="muted">
                    Record at least three measurements spanning 14 days before fitting a trend.
                  </p>
                )}
              </article>
              <article className="feature-card">
                <Lightning size={26} />
                <h3>Habits with context</h3>
                <p className="muted">
                  {logged.length} food-logging days and {training} completed sessions in this
                  period. Missing logs cannot establish missed targets.
                </p>
                <Link href="/coach">Discuss my plan</Link>
              </article>
              <article className="feature-card">
                <Target size={26} />
                <h3>Next useful action</h3>
                <p>{insights(data)[0].body}</p>
                <Link href={insights(data)[0].href}>{insights(data)[0].action}</Link>
              </article>
            </div>
          </>
        )}
        {tab === 'Correlations' && (
          <>
            <p className="muted">
              Patterns across matching dates in the last 90 days. At least seven paired observations
              and variation in both measures are required. Association does not show causation.
            </p>
            {pairs.map((c) => (
              <button className="correlation-row" key={c.label} onClick={() => setDetail(c.label)}>
                <ArrowsLeftRight size={22} />
                <span>
                  <strong>{c.label}</strong>
                  <small>{c.pairs} paired days</small>
                </span>
                <strong>
                  {c.value === null
                    ? 'More data needed'
                    : (c.value > 0 ? '+' : '') + c.value.toFixed(2)}
                </strong>
              </button>
            ))}
          </>
        )}
        {tab === 'Personal bests' &&
          (records.length ? (
            <div className="feature-grid">
              {records.map((r) => (
                <article className="feature-card" key={r.exercise}>
                  <BarbellMark />
                  <h3>{r.exercise}</h3>
                  <strong>
                    {r.weight} kg × {r.reps}
                  </strong>
                  <p className="muted">{r.date} · best load, then reps at that load</p>
                </article>
              ))}
            </div>
          ) : (
            <Empty
              title="Personal bests come from your sets"
              description="Complete a workout to establish your first benchmark."
              href="/workouts"
              action="Open workouts"
            />
          ))}
        {tab === 'What-if' && <ScenarioPlanner />}
        {tab === 'Weekly report' && (
          <>
            <p className="eyebrow">
              Last seven days · {offsetDate(-6)} to {offsetDate(0)}
            </p>
            <h3>{data.profile.username}&apos;s weekly review</h3>
            <div className="metrics">
              <Metric
                label="Sessions completed this week"
                value={
                  data.workouts.filter(
                    (w) =>
                      w.finished_at && w.log_date >= offsetDate(-6) && w.log_date <= offsetDate(0),
                  ).length
                }
              />
              <Metric
                label="Volume recorded this week"
                value={
                  data.workouts
                    .filter(
                      (w) =>
                        w.finished_at &&
                        w.log_date >= offsetDate(-6) &&
                        w.log_date <= offsetDate(0),
                    )
                    .reduce((s, w) => s + workoutVolume(w), 0)
                    .toLocaleString() + ' kg'
                }
              />
              <Metric
                label="Meals logged this week"
                value={
                  data.food.filter(
                    (f) => f.log_date >= offsetDate(-6) && f.log_date <= offsetDate(0),
                  ).length
                }
              />
              <Metric
                label="Calories logged this week"
                value={Math.round(
                  nutritionTotals(
                    data.food.filter(
                      (f) => f.log_date >= offsetDate(-6) && f.log_date <= offsetDate(0),
                    ),
                  ).cals,
                )}
              />
            </div>
            <h3>Next week&apos;s focus</h3>
            <ul>
              {insights(data).map((i) => (
                <li key={i.title}>{i.body}</li>
              ))}
            </ul>
            <p className="muted">
              Self-reported records only. Print this view or use Export report below for the daily
              CSV.
            </p>
          </>
        )}
      </Card>
      <div className="workspace-columns">
        <TrainingDistribution />
        <ActivityTimeline />
      </div>
      {detail && (
        <Modal
          title={detail === 'forecast' ? 'Trend estimate' : detail}
          onClose={() => setDetail(null)}
        >
          {detail === 'forecast' ? (
            <>
              <p>
                A least-squares line through your recorded body weights estimates{' '}
                {forecast?.weeklyChange} kg per week.
              </p>
              <p>
                {forecast?.goalDays
                  ? 'Continuing that exact slope would reach your saved target in about ' +
                    forecast.goalDays +
                    ' days.'
                  : 'Your saved target does not have a usable forward intersection with this trend.'}
              </p>
              <p className="muted">
                This extrapolation does not account for changing physiology, measurement error or
                behavior. It is not a goal deadline or medical advice.
              </p>
            </>
          ) : (
            <>
              <p>
                {pairs.find((c) => c.label === detail)?.pairs} paired dates. Pearson correlation
                ranges from −1 to +1. Values near zero indicate little linear association in this
                sample.
              </p>
              <p className="muted">
                Logging patterns, unrelated changes and small samples can influence this number. Do
                not treat it as a cause or use it for medical decisions.
              </p>
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
function BarbellMark() {
  return <ClockCounterClockwise size={28} />;
}
