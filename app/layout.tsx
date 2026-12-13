import type { Metadata } from 'next';
import './globals.css';
import './restoration.css';
import './studio.css';
import './reference.css';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import { UserProvider } from './context/UserContext';

export const metadata: Metadata = {
  title: { default: 'FitMind AI - Your fitness workspace', template: '%s | FitMind AI' },
  description:
    'Track your meals, workouts, hydration and body measurements. Plan your week and see progress from your own records.',
  robots: { index: false, follow: false },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <UserProvider>
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <Navigation />
          <div className="app-shell">
            <main id="main" className="main-content" tabIndex={-1}>
              {children}
            </main>
            <Footer />
          </div>
        </UserProvider>
      </body>
    </html>
  );
}
