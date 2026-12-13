import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <Link href="/" className="reference-brand">
          FitMind<sup>AI</sup>
        </Link>
        <p>
          A little more intention.
          <br />A rhythm that feels like you.
        </p>
      </div>
      <nav aria-label="Footer navigation">
        <Link href="/privacy">
          Privacy & data
          <ArrowUpRight size={14} />
        </Link>
        <Link href="/settings">
          Settings
          <ArrowUpRight size={14} />
        </Link>
        <Link href="/coach">
          AI coach
          <ArrowUpRight size={14} />
        </Link>
        <a href="https://www.onlinewebfonts.com/fonts" target="_blank" rel="noreferrer">
          Web Fonts
          <ArrowUpRight size={14} />
        </a>
      </nav>
      <small>
        Fitness tracking and educational information. Seek qualified advice for medical concerns.
      </small>
    </footer>
  );
}
