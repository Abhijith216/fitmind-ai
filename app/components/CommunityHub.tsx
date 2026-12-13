'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Trophy,
  Users,
  Heart,
  Zap as Lightning,
  Medal,
  Share2 as ShareNetwork,
} from 'lucide-react';
import { useUser } from '@/app/context/UserContext';
import { Action, AsyncForm, Card, Empty, Field, Metric } from './UI';
import { Modal, Segments, Ring } from './RichUI';
import { AchievementGallery } from './GoalHub';
import { score, weekDates } from '@/lib/insights';
import { download } from '@/lib/export';
type Member = {
  id: string;
  name: string;
  self: boolean;
  workouts: number;
  logging: number;
  checkins: number;
  points: number;
  kudos: number;
  liked: boolean;
};
type Challenge = {
  id: string;
  sender: string;
  recipient: string;
  incoming: boolean;
  status: string;
  week: string;
};
type Board = { joined: boolean; week: string; members: Member[]; challenges: Challenge[] };
function xml(value: string) {
  return value.replace(
    /[<>&"']/g,
    (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[c]!,
  );
}
export default function CommunityHub() {
  const { data, mode, mutate } = useUser();
  const [tab, setTab] = useState('Leaderboard');
  const [board, setBoard] = useState<Board | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('points');
  const [profile, setProfile] = useState<Member | null>(null);
  const [rules, setRules] = useState(false);
  const [share, setShare] = useState(false);
  const [copied, setCopied] = useState(false);
  const stats = score(data),
    week = weekDates(),
    weekly = {
      ...data,
      workouts: data.workouts.filter((w) => week.includes(w.log_date)),
      food: data.food.filter((f) => week.includes(f.log_date)),
      checkins: data.checkins.filter((c) => week.includes(c.log_date)),
    },
    myWeek = score(weekly);
  const tier =
      stats.points >= 5000
        ? 'Platinum'
        : stats.points >= 2500
          ? 'Gold'
          : stats.points >= 1000
            ? 'Silver'
            : 'Bronze',
    nextTier =
      stats.points >= 5000
        ? 10000
        : stats.points >= 2500
          ? 5000
          : stats.points >= 1000
            ? 2500
            : 1000;
  const challenges = [
    {
      id: 'training-three',
      title: 'Three sessions, one week',
      value: myWeek.workouts,
      target: 3,
      unit: 'completed workouts',
    },
    {
      id: 'logging-week',
      title: 'A week of awareness',
      value: myWeek.logging,
      target: 7,
      unit: 'food logging days',
    },
    {
      id: 'checkin-five',
      title: 'Check in with yourself',
      value: weekly.checkins.length,
      target: 5,
      unit: 'daily check-ins',
    },
  ];
  useEffect(() => {
    if (mode !== 'cloud') return;
    let cancelled = false;
    fetch('/api/community', { signal: AbortSignal.timeout(15000), cache: 'no-store' })
      .then(async (r) => {
        const result = await r.json();
        if (!r.ok) throw new Error(result.error || 'Community unavailable.');
        if (!cancelled) setBoard(result);
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [mode]);
  async function action(operation: string, target_id?: string, alias?: string) {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/community', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operation, target_id, alias }),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Action could not be saved.');
      setBoard(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Community unavailable.');
      throw e;
    } finally {
      setLoading(false);
    }
  }
  const members = (board?.members || [])
    .filter((m) => m.name.toLowerCase().includes(query.toLowerCase()))
    .sort(
      (a, b) =>
        (sort === 'workouts'
          ? b.workouts - a.workouts
          : sort === 'logging'
            ? b.logging - a.logging
            : b.points - a.points) || a.name.localeCompare(b.name),
    );
  const rank = board?.members.findIndex((m) => m.self) ?? -1;
  return (
    <div className="stack">
      <Card className="hero" title="Your consistency league">
        <div className="row between">
          <div>
            <p className="eyebrow">{tier} tier · Personal all-time score</p>
            <h3>Show up. Build momentum.</h3>
            <p className="muted">
              Celebrate the work you record. Community participation is always optional.
            </p>
            <div className="row">
              <button onClick={() => setRules(true)}>How scoring works</button>
              <button onClick={() => setShare(true)}>
                <ShareNetwork size={18} />
                Share my card
              </button>
            </div>
          </div>
          <Ring
            value={stats.points}
            max={nextTier}
            label="Personal consistency points"
            detail="points"
          />
        </div>
        <div className="metrics">
          <Metric label="Weekly consistency points" value={myWeek.points} />
          <Metric label="Community position" value={rank >= 0 ? '#' + (rank + 1) : 'Not ranked'} />
          <Metric label="Points to next milestone" value={Math.max(0, nextTier - stats.points)} />
          <Metric label="Active streak" value={stats.streak + ' days'} />
        </div>
      </Card>
      <Card title="Community & challenges">
        <Segments
          label="Community views"
          options={[
            'Leaderboard',
            'Weekly challenges',
            'Community feed',
            'Rival challenges',
            'Achievements',
          ]}
          value={tab}
          onChange={setTab}
        />
        {error && (
          <div className="notice error" role="alert">
            {error}
          </div>
        )}
        {tab === 'Leaderboard' && (
          <>
            {mode !== 'cloud' ? (
              <div className="notice">
                <Users size={24} />
                <p>
                  Sign in to see real members and choose whether to publish your weekly activity
                  counts. Local records stay on this browser.
                </p>
                <Link className="button" href="/login">
                  Sign in for community
                </Link>
              </div>
            ) : (
              <>
                <div className="notice">
                  <p>
                    Opt in to share an alias, weekly completed-workout count, food-logging days,
                    check-in days and calculated points with signed-in members. No meal details,
                    body measurements or exercise loads are shared.
                  </p>
                  <AsyncForm
                    success=""
                    onSubmit={async (f) => action('join', undefined, String(f.get('alias')).trim())}
                  >
                    <Field label="Community alias">
                      <input
                        name="alias"
                        required
                        maxLength={40}
                        defaultValue={data.profile.username}
                      />
                    </Field>
                    <button type="submit" className="primary" disabled={loading}>
                      {board?.joined ? 'Update public alias' : 'Join weekly leaderboard'}
                    </button>
                  </AsyncForm>
                  {board?.joined && (
                    <Action
                      onClick={async () => {
                        if (
                          window.confirm(
                            'Leave the community? Your public alias, kudos and rival invitations will be removed. Private records stay saved.',
                          )
                        )
                          await action('leave');
                      }}
                    >
                      Leave community
                    </Action>
                  )}
                </div>
                <div className="form-grid">
                  <Field label="Search community members">
                    <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} />
                  </Field>
                  <Field label="Rank community by">
                    <select value={sort} onChange={(e) => setSort(e.target.value)}>
                      <option value="points">Consistency points</option>
                      <option value="workouts">Completed workouts</option>
                      <option value="logging">Food logging days</option>
                    </select>
                  </Field>
                </div>
                {members.length ? (
                  <div className="list">
                    {members.map((m, i) => (
                      <div className="leader-row" key={m.id}>
                        <span className="rank-number">{i + 1}</span>
                        <button className="leader-profile" onClick={() => setProfile(m)}>
                          <span className="avatar">{m.name.slice(0, 2).toUpperCase()}</span>
                          <span>
                            <strong>
                              {m.name}
                              {m.self ? ' · You' : ''}
                            </strong>
                            <small>
                              {m.workouts} sessions · {m.logging} logging days
                            </small>
                          </span>
                        </button>
                        <strong>{m.points} pts</strong>
                        <Action
                          label={`Give kudos to ${m.name}`}
                          onClick={async () => {
                            if (m.self || m.liked)
                              throw new Error('Kudos can be given once per member per week.');
                            await action('kudos', m.id);
                          }}
                        >
                          <Heart size={18} strokeWidth={m.liked ? 2 : 1.5} />
                          {m.kudos}
                        </Action>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Empty
                    title={board ? 'A fresh community week' : 'Loading the community'}
                    description={
                      board
                        ? 'No matching opted-in members. Join to become part of this week.'
                        : 'Your private records remain available while the board loads.'
                    }
                  />
                )}
                <p className="muted">
                  Week of {board?.week || week[0]} · Top 200 opted-in members · Counts are based on
                  self-reported records.
                </p>
              </>
            )}
          </>
        )}
        {tab === 'Weekly challenges' && (
          <>
            <p className="muted">
              Personal weekly challenges use your saved records. Joining saves your choice;
              completion updates as you log activity.
            </p>
            <div className="feature-grid">
              {challenges.map((c) => {
                const key = week[0] + '|' + c.id,
                  joined = data.joined_challenges.includes(key);
                return (
                  <article className="feature-card" key={c.id}>
                    <Lightning size={30} />
                    <h3>{c.title}</h3>
                    <p className="muted">
                      {c.target} {c.unit}
                    </p>
                    <progress
                      aria-label={c.title + ' completion'}
                      max={c.target}
                      value={Math.min(c.value, c.target)}
                    />
                    <p>
                      {c.value} / {c.target} {c.value >= c.target ? '· Complete' : ''}
                    </p>
                    <Action
                      onClick={() =>
                        mutate((d) => ({
                          ...d,
                          joined_challenges: joined
                            ? d.joined_challenges.filter((x) => x !== key)
                            : [...d.joined_challenges.filter((x) => x.startsWith(week[0])), key],
                        }))
                      }
                    >
                      {joined ? 'Leave weekly challenge' : 'Join weekly challenge'}
                    </Action>
                  </article>
                );
              })}
            </div>
          </>
        )}
        {tab === 'Community feed' && (
          <>
            {board?.members.length ? (
              <div className="feature-grid">
                {board.members
                  .filter((m) => m.points > 0)
                  .map((m) => (
                    <article className="feature-card" key={m.id}>
                      <Medal size={28} />
                      <h3>{m.name}&apos;s weekly momentum</h3>
                      <p>
                        {m.workouts} sessions complete. {m.logging} food-logging days. {m.checkins}{' '}
                        daily check-ins.
                      </p>
                      <strong>{m.points} consistency points</strong>
                      <p className="muted">An aggregate activity summary, shared by choice.</p>
                      <button onClick={() => setProfile(m)}>View member</button>
                    </article>
                  ))}
              </div>
            ) : (
              <Empty
                title="A feed built from real activity"
                description="Opted-in members with logged activity appear here. Join the leaderboard to participate."
              />
            )}
          </>
        )}
        {tab === 'Rival challenges' && (
          <>
            <p className="muted">
              Invite an opted-in member to a friendly consistency comparison for the current
              calendar week. Invitations stay in the app; no messages or emails are sent.
            </p>
            {board?.challenges.length ? (
              board.challenges.map((c) => (
                <div className="list-item row between" key={c.id}>
                  <div>
                    <strong>
                      {c.sender} → {c.recipient}
                    </strong>
                    <p className="muted">
                      Week of {c.week} · {c.status}
                    </p>
                  </div>
                  {c.incoming && c.status === 'pending' && (
                    <div className="row">
                      <Action onClick={() => action('accept', c.id)}>Accept invitation</Action>
                      <Action onClick={() => action('decline', c.id)}>Decline invitation</Action>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <Empty
                title="A little friendly accountability"
                description="Select a member on the leaderboard to invite them. Each member decides whether to accept."
              />
            )}
          </>
        )}
        {tab === 'Achievements' && <AchievementGallery />}
      </Card>
      {profile && (
        <Modal title={profile.name} onClose={() => setProfile(null)}>
          <div className="row">
            <span className="avatar large">{profile.name.slice(0, 2).toUpperCase()}</span>
            <div>
              <p>{profile.points} weekly consistency points</p>
              <p className="muted">
                {profile.workouts} sessions · {profile.logging} food-logging days ·{' '}
                {profile.checkins} check-ins
              </p>
            </div>
          </div>
          {!profile.self && (
            <Action
              className="primary"
              onClick={async () => {
                await action('challenge', profile.id);
                setProfile(null);
                setTab('Rival challenges');
              }}
            >
              Invite to weekly rivalry
            </Action>
          )}
          <p className="muted">Only this member&apos;s opted-in aggregates are visible.</p>
        </Modal>
      )}
      {rules && (
        <Modal title="A fairer measure of showing up" onClose={() => setRules(false)}>
          <p>
            Completed workout: 100 points. Each unique training day: 20 points. Each food-logging
            day: 10 points. Each daily check-in: 5 points.
          </p>
          <p>
            Weekly rankings reset every Monday using the database&apos;s UTC calendar. Personal
            tiers use your all-time saved records: Bronze from 0, Silver from 1,000, Gold from 2,500
            and Platinum from 5,000 points.
          </p>
          <p className="muted">
            These are self-reported consistency scores, not verified competition results or health
            rankings. Missing records earn no points. Ties have equal scores; display order does not
            establish a winner.
          </p>
        </Modal>
      )}
      {share && (
        <Modal title="Share your momentum" onClose={() => setShare(false)}>
          <div className="share-preview">
            <Trophy size={48} />
            <h3>{data.profile.username}</h3>
            <strong>
              {stats.points} points · {tier}
            </strong>
            <p>
              {stats.workouts} completed sessions · {stats.streak} day streak
            </p>
          </div>
          <div className="row">
            <button
              onClick={() =>
                download(
                  'fitmind-consistency.svg',
                  `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="600"><rect width="1000" height="600" fill="#f4f6ef"/><text x="70" y="100" fill="#336443" font-family="sans-serif" font-size="28">FITMIND / MY CONSISTENCY</text><text x="70" y="230" fill="#1f2a1d" font-family="sans-serif" font-size="48">${xml(data.profile.username)}</text><text x="70" y="340" fill="#336443" font-family="sans-serif" font-size="68">${stats.points} points</text><text x="70" y="420" fill="#4b5b47" font-family="sans-serif" font-size="30">${stats.workouts} sessions / ${stats.streak} day streak / ${tier}</text><text x="70" y="520" fill="#4b5b47" font-family="sans-serif" font-size="20">Self-reported activity / ${week[0]}</text></svg>`,
                  'image/svg+xml',
                )
              }
            >
              Download share card
            </button>
            <Action
              onClick={async () => {
                await navigator.clipboard.writeText(
                  new URL('/leaderboard', window.location.origin).href,
                );
                setCopied(true);
              }}
            >
              Copy community link
            </Action>
          </div>
          {copied && <p role="status">Community link copied.</p>}
          <p className="muted">
            Your name and displayed activity counts appear on the downloaded card. Share it only
            where you choose.
          </p>
        </Modal>
      )}
    </div>
  );
}
