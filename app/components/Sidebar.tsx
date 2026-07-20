'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useUser } from '../context/UserContext';
import { createClient } from '../../utils/supabase/client';

const navItems = [
  { href: '/', icon: '⬡', label: 'Dashboard', desc: 'Your daily command center' },
  { href: '/analytics', icon: '◈', label: 'Perf Intelligence', desc: 'AI-driven deep analytics engine' },
  { href: '/schedule', icon: '▦', label: 'Schedule', desc: 'Plan your weekly grind' },
  { href: '/workouts', icon: '⊕', label: 'Workouts', desc: 'Build strength, stay consistent' },
  { href: '/progress', icon: '↗', label: 'Progress', desc: 'Visualize your evolution' },
  { href: '/food-log', icon: '◎', label: 'Food Log', desc: 'Fuel logged, goals met' },
  { href: '/meal-plans', icon: '≡', label: 'Meal Plans', desc: 'AI-curated nutrition plans' },
  { href: '/body-stats', icon: '─', label: 'Body Stats', desc: 'Real-time body metrics' },
  { href: '/leaderboard', icon: '◆', label: 'Leaderboard', desc: 'Compete, dominate, repeat' },
  { href: '/coach', icon: '⚡', label: 'FitMind Core AI', desc: 'Your neural fitness engine' },
  { href: '/scroll-showcase', icon: '✦', label: 'Scroll Lab', desc: 'Motion & scroll experiments' },
];

function getInitials(name: string) {
  return name
    .split(/[\s_@]+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, openOnboarding } = useUser();
  const supabase = createClient();

  if (pathname === '/login') return null;

  const handleLogout = async () => {
    // Clear guest mode cookie
    document.cookie = 'guest_mode=; path=/; max-age=0';
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  const initials = getInitials(profile?.username ?? 'G U');

  return (
    <nav className="sidebar" aria-label="Main navigation">
      {/* ── Logo ─────────────────────────────────────────── */}
      <div className="sidebar-logo">
        <span className="sidebar-logo__mark">FM</span>
        <div className="sidebar-logo__text">
          FitMind AI
          <span>Elite Performance System</span>
        </div>
      </div>

      {/* ── Nav section label ────────────────────────────── */}
      <div className="sidebar-section">Navigation</div>

      {/* ── Nav items ────────────────────────────────────── */}
      <div className="sidebar-nav">
        {navItems.map((item, i) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item${isActive ? ' active' : ''}`}
              style={{ animationDelay: `${i * 55}ms` }}
            >
              {/* tooltip visible only when sidebar is collapsed */}
              <span className="nav-tooltip" aria-hidden="true">{item.label}</span>

              {/* active neon border stripe */}
              <span className="nav-stripe" aria-hidden="true" />

              <span className="nav-icon">{item.icon}</span>

              <span className="nav-text-wrap">
                <span className="nav-label">{item.label}</span>
                <span className="nav-desc">{item.desc}</span>
              </span>
            </Link>
          );
        })}
      </div>

      {/* ── User section ─────────────────────────────────── */}
      <div className="sidebar-user">
        <div
          className="user-avatar"
          aria-hidden="true"
          onClick={openOnboarding}
          style={{ cursor: 'pointer' }}
          title="Click to recalibrate profile data"
        >
          {initials}
        </div>
        <div className="user-info" onClick={openOnboarding} style={{ cursor: 'pointer' }} title="Click to recalibrate profile data">
          <div className="user-name">{profile?.username ?? 'GUEST OPERATOR'}</div>
          <div className="user-meta">
            {profile?.body_weight ?? '--'}KG · {profile?.current_phase ?? 'Unassigned'}
          </div>
        </div>
        <button
          className="sidebar-logout"
          onClick={handleLogout}
          aria-label="Log out"
        >
          ⏏ LOG OUT
        </button>
      </div>
    </nav>
  );
}
