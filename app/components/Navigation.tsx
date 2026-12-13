'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Dumbbell,
  House,
  TrendingUp,
  Utensils,
  ListChecks,
  Scale,
  Trophy,
  Sparkles,
  Settings,
  Menu,
  X,
  LogOut,
  LogIn,
  UserPlus,
  UserRound,
  MoveRight,
} from 'lucide-react';
import { createClient } from '@/utils/supabase/client';
import { useUser } from '@/app/context/UserContext';
import ProfileSetup from './ProfileSetup';
const items = [
  ['/', 'Dashboard', House],
  ['/workouts', 'Workouts', Dumbbell],
  ['/schedule', 'Schedule', CalendarDays],
  ['/food-log', 'Food log', Utensils],
  ['/meal-plans', 'Meal plans', ListChecks],
  ['/body-stats', 'Body stats', Scale],
  ['/progress', 'Progress', TrendingUp],
  ['/analytics', 'Analytics', BarChart3],
  ['/leaderboard', 'Leaderboard', Trophy],
  ['/coach', 'AI coach', Sparkles],
  ['/scroll-showcase', 'Motion lab', Sparkles],
  ['/settings', 'Settings', Settings],
] as const;
export default function Navigation() {
  const path = usePathname();
  const { data, mode } = useUser();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const home = path === '/',
    auth = path === '/login' || path.startsWith('/auth/');
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 30);
    const frame = requestAnimationFrame(update);
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
    };
  }, []);
  useEffect(() => {
    const node = dialog.current;
    if (open) {
      node?.showModal();
      const previous = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = previous;
      };
    } else node?.close();
  }, [open]);
  return (
    <>
      <header
        className={
          'reference-navigation ' +
          (home ? 'over-hero' : 'over-page') +
          (scrolled ? ' is-scrolled' : '')
        }
      >
        <Link href="/" className="reference-brand" aria-label="FitMind AI home">
          FitMind<sup>AI</sup>
          <span className="brand-pip" />
        </Link>
        <nav className="reference-pill" aria-label="Main navigation">
          <Link
            className={path === '/workouts' ? 'active' : ''}
            aria-current={path === '/workouts' ? 'page' : undefined}
            href="/workouts"
          >
            Training
          </Link>
          <Link
            className={path === '/meal-plans' || path === '/food-log' ? 'active' : ''}
            aria-current={path === '/meal-plans' ? 'page' : undefined}
            href="/meal-plans"
          >
            Nutrition
          </Link>
          <Link
            className={path === '/progress' || path === '/analytics' ? 'active' : ''}
            aria-current={path === '/progress' ? 'page' : undefined}
            href="/progress"
          >
            Progress
          </Link>
          <Link
            className="button primary pill-cta"
            href={auth || mode === 'anonymous' ? '/login#local-mode' : '/#workspace'}
          >
            {auth || mode === 'anonymous' ? 'Try it Live' : 'My day'}
            <ArrowUpRight size={15} />
          </Link>
        </nav>
        <div className="reference-account">
          {mode === 'cloud' ? (
            <Link className="account-link" href="/settings">
              <UserRound size={16} />
              <span>{data.profile.username}</span>
            </Link>
          ) : (
            <>
              <Link className="account-link" href="/login?mode=signup">
                <UserPlus size={16} />
                <span>Sign Me Up!</span>
              </Link>
              <Link className="account-link" href="/login">
                <LogIn size={16} />
                <span>Enter</span>
              </Link>
            </>
          )}
          <button
            ref={trigger}
            className={'navigation-toggle ' + (open ? 'is-open' : '')}
            aria-label="Open navigation"
            aria-expanded={open}
            aria-controls="workspace-navigation"
            onClick={() => setOpen(true)}
          >
            <Menu className="menu-icon" size={20} />
            <X className="close-icon" size={20} />
          </button>
        </div>
      </header>
      <dialog
        ref={dialog}
        id="workspace-navigation"
        className="reference-drawer"
        aria-label="Explore FitMind"
        onCancel={() => setOpen(false)}
        onClose={() => {
          setOpen(false);
          trigger.current?.focus();
        }}
        onClick={(e) => {
          if (
            e.target === e.currentTarget &&
            e.clientX < e.currentTarget.getBoundingClientRect().left
          )
            setOpen(false);
        }}
      >
        <div className="drawer-heading">
          <Link href="/" className="reference-brand" onClick={() => setOpen(false)}>
            FitMind<sup>AI</sup>
          </Link>
          <button
            autoFocus
            className={'navigation-toggle ' + (open ? 'is-open' : '')}
            aria-label="Close navigation"
            onClick={() => setOpen(false)}
          >
            <Menu className="menu-icon" size={20} />
            <X className="close-icon" size={20} />
          </button>
        </div>
        <div className="drawer-main">
          <p className="reference-section-label">A little space for every part of you.</p>
          <nav aria-label="All workspace pages">
            {items.map(([href, label, Icon], i) => (
              <Link
                key={href}
                href={href}
                prefetch={false}
                className={path === href ? 'active' : ''}
                aria-current={path === href ? 'page' : undefined}
                onClick={() => setOpen(false)}
                style={{ '--link-delay': 150 + i * 45 + 'ms' } as CSSProperties}
              >
                <span className="drawer-link-icon">
                  <Icon size={21} strokeWidth={1.5} />
                </span>
                <span>{label}</span>
                <MoveRight size={18} />
              </Link>
            ))}
          </nav>
        </div>
        <div className="drawer-footer">
          <div className="drawer-identity">
            <span>
              {mode === 'anonymous' ? 'Your next chapter starts here.' : data.profile.username}
            </span>
            <small>
              {mode === 'local'
                ? 'Local workspace · Saved in this browser'
                : mode === 'cloud'
                  ? 'Cloud account · Confirmed saves'
                  : 'Local mode or a cloud account. Your choice.'}
            </small>
          </div>
          {mode === 'anonymous' ? (
            <div className="row">
              <Link className="button primary" href="/login" onClick={() => setOpen(false)}>
                Enter
                <LogIn size={16} />
              </Link>
              <Link className="button" href="/login?mode=signup" onClick={() => setOpen(false)}>
                Sign Me Up!
                <UserPlus size={16} />
              </Link>
            </div>
          ) : (
            <div className="drawer-tools">
              <ProfileSetup />
              <Logout />
            </div>
          )}
          <Link href="/privacy" className="drawer-privacy" onClick={() => setOpen(false)}>
            Your privacy, by design
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </dialog>
    </>
  );
}
function Logout() {
  const { mode } = useUser();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  return (
    <>
      <button
        className="logout"
        disabled={pending}
        onClick={async () => {
          setPending(true);
          setError('');
          try {
            if (mode === 'cloud') {
              const result = await createClient()?.auth.signOut();
              if (result?.error) throw result.error;
            }
            document.cookie = 'guest_mode=; path=/; max-age=0; SameSite=Lax';
            sessionStorage.clear();
            window.location.assign(new URL('/login', window.location.origin).href);
          } catch {
            setError('Could not sign out. Please try again.');
            setPending(false);
          }
        }}
      >
        <LogOut size={16} />
        {pending ? 'Signing out...' : 'Sign out'}
      </button>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
    </>
  );
}
