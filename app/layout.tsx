import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "./components/Sidebar";
import MobileNav from "./components/MobileNav";
import ScrollReveal from "./components/ScrollReveal";
import CustomCursor from "./components/CustomCursor";
import ScrollProgress from "./components/ScrollProgress";
import ErrorBoundary from "./components/ErrorBoundary";
import OnboardingModal from "./components/OnboardingModal";
import { UserProvider } from "./context/UserContext";

export const metadata: Metadata = {
  title: "FitMind AI — Elite Performance Dashboard",
  description: "Your AI-powered fitness command center. Track workouts, nutrition, analytics and personal records.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <UserProvider>
          <OnboardingModal />
          <div className="app-shell">
            <Sidebar />
            <MobileNav />
            <ScrollReveal />
            <CustomCursor />
            <ScrollProgress />
            <main className="main-content">
              <ErrorBoundary>
                {children}
              </ErrorBoundary>
            </main>
          </div>
        </UserProvider>
      </body>
    </html>
  );
}
