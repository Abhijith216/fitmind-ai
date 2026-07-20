'use client';

import { useState, useEffect, useCallback } from 'react';
import { useUser } from '../context/UserContext';

type AIInsights = {
  directive: string | null;
  warning: string | null;
  priority: string | null;
  phase_tip: string | null;
  error?: string;
};

// Session-level cache key
const CACHE_KEY = 'fitmind_ai_insights';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

export function useAIInsights() {
  const { profile, statsHistory, foodEntries, scheduledProtocols } = useUser();
  const [insights, setInsights] = useState<AIInsights | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchInsights = useCallback(async () => {
    if (!profile) return;

    // Check session cache first
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (cached) {
      try {
        const { data, timestamp } = JSON.parse(cached);
        if (Date.now() - timestamp < CACHE_TTL_MS) {
          setInsights(data);
          return;
        }
      } catch { /* stale cache, refetch */ }
    }

    setLoading(true);
    try {
      const res = await fetch('/api/ai/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userContext: profile,
          bodyStats: statsHistory.slice(0, 3),
          foodEntries: foodEntries.slice(0, 10),
          scheduledProtocols: scheduledProtocols.slice(0, 7),
        }),
      });

      if (!res.ok) throw new Error('Insights fetch failed');
      const data: AIInsights = await res.json();
      setInsights(data);

      // Cache result
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ data, timestamp: Date.now() }));
    } catch {
      setInsights({ directive: null, warning: null, priority: null, phase_tip: null, error: 'AI offline' });
    } finally {
      setLoading(false);
    }
  }, [profile, statsHistory, foodEntries, scheduledProtocols]);

  useEffect(() => {
    if (profile) fetchInsights();
  }, [profile, fetchInsights]);

  return { insights, loading, refetch: fetchInsights };
}
