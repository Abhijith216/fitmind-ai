'use client';

import { useState, useCallback } from 'react';
import { useUser } from '../context/UserContext';

type MealStatus = 'ON_TRACK' | 'DEFICIT' | 'SURPLUS' | 'CRITICAL';

type AIMealRec = {
  status: MealStatus;
  headline: string;
  protein_gap: string;
  calorie_gap: string;
  priority_food: string;
  timing_note: string;
  error?: string;
};

// Session cache so it doesn't re-fire on every render
const CACHE_KEY = 'fitmind_meal_rec';
const CACHE_TTL_MS = 20 * 60 * 1000; // 20 minutes

export function useAIMealRec() {
  const { profile, foodEntries } = useUser();
  const [rec, setRec] = useState<AIMealRec | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchRec = useCallback(async () => {
    if (!profile) return;

    // Check session cache
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (cached) {
      try {
        const { data, timestamp } = JSON.parse(cached);
        if (Date.now() - timestamp < CACHE_TTL_MS) {
          setRec(data);
          return;
        }
      } catch { /* stale, refetch */ }
    }

    setLoading(true);
    try {
      const targetCalories = profile.current_phase?.toLowerCase().includes('hypertrophy')
        ? 3200
        : profile.current_phase?.toLowerCase().includes('cut')
        ? 2000
        : 2500;

      const res = await fetch('/api/ai/meals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userContext: profile,
          foodEntries: foodEntries.slice(0, 15),
          targetCalories,
        }),
      });

      if (!res.ok) throw new Error('Meal rec failed');
      const data: AIMealRec = await res.json();
      setRec(data);

      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ data, timestamp: Date.now() }));
    } catch {
      setRec({
        status: 'ON_TRACK',
        headline: 'AI nutrition analysis offline.',
        protein_gap: 'Log your meals to activate AI recommendations.',
        calorie_gap: 'Connect to NVIDIA API to get live analysis.',
        priority_food: 'Ensure protein sources are logged.',
        timing_note: 'Consistent meal timing is critical for your phase.',
        error: 'AI offline',
      });
    } finally {
      setLoading(false);
    }
  }, [profile, foodEntries]);

  return { rec, loading, fetchRec };
}
