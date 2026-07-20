'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useUser } from '../context/UserContext';
import { createClient } from '../../utils/supabase/client';

const navItems = [
  { href: '/', icon: '⬡', label: 'Dashboard' },
  { href: '/analytics', icon: '◈', label: 'Perf Intelligence' },
  { href: '/schedule', icon: '▦', label: 'Schedule' },
  { href: '/workouts', icon: '⊕', label: 'Workouts' },
  { href: '/progress', icon: '↗', label: 'Progress' },
  { href: '/food-log', icon: '◎', label: 'Food Log' },
  { href: '/meal-plans', icon: '≡', label: 'Meal Plans' },
  { href: '/body-stats', icon: '─', label: 'Body Stats' },
  { href: '/leaderboard', icon: '◆', label: 'Leaderboard' },
  { href: '/coach', icon: '⚡', label: 'FitMind Core AI' },
];

export default function MobileNav() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  // Similar to Sidebar, we might not have a profile if UserProvider fails or on login
  if (pathname === '/login') return null;

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const supabase = createClient();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsOpen(false);
    router.push('/login');
    router.refresh();
  };

  const toggleOpen = () => setIsOpen(!isOpen);

  return (
    <>
      {/* Sticky Mobile Header */}
      <div className="mobile-header">
        <div className="mobile-logo">
          FitMind <span>AI</span>
        </div>
        <button className="hamburger-btn" onClick={toggleOpen}>
          {isOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Fullscreen Navigation Overlay */}
      <div className={`mobile-overlay ${isOpen ? 'open' : ''}`}>
        <div style={{ marginBottom: '32px', fontFamily: 'var(--font-headline)', color: 'var(--on-surface-variant)', fontSize: '0.75rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          Navigation Matrix
        </div>

        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`nav-item ${pathname === item.href ? 'active' : ''}`}
            onClick={() => setIsOpen(false)}
          >
            <span className="nav-icon" style={{ opacity: pathname === item.href ? 1 : 0.5 }}>{item.icon}</span>
            {item.label}
          </Link>
        ))}

        <div style={{ marginTop: 'auto', paddingTop: '32px' }}>
          <div 
            onClick={handleLogout}
            style={{ 
              background: 'var(--surface-high)', 
              color: '#ff5555', 
              padding: '16px', 
              textAlign: 'center', 
              fontFamily: 'var(--font-headline)', 
              fontWeight: 800, 
              fontSize: '1rem', 
              letterSpacing: '0.1em', 
              textTransform: 'uppercase', 
              cursor: 'pointer',
              border: '1px solid rgba(255,85,85,0.2)'
            }}>
            ⏏ TERMINATE SESSION
          </div>
        </div>
      </div>
    </>
  );
}
