'use client';

import { useState, useCallback } from 'react';
import { useUser } from '../context/UserContext';

type Exercise = {
  name: string;
  sets: number;
  reps: string;
  rpe: number;
  notes: string;
};

type AIWorkout = {
  workout_title: string;
  focus: string;
  estimated_duration: string;
  warmup: string;
  exercises: Exercise[];
  cooldown: string;
  ai_note: string;
  error?: string;
};

export function useAIWorkout() {
  const { profile, scheduledProtocols } = useUser();
  const [workout, setWorkout] = useState<AIWorkout | null>(null);
  const [loading, setLoading] = useState(false);

  const generateWorkout = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    try {
      const res = await fetch('/api/ai/workouts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userContext: profile,
          scheduledProtocols: scheduledProtocols.slice(0, 7),
        }),
      });
      if (!res.ok) throw new Error('Workout generation failed');
      const data: AIWorkout = await res.json();
      setWorkout(data);
    } catch {
      setWorkout({ workout_title: 'ERROR', focus: '', estimated_duration: '', warmup: '', exercises: [], cooldown: '', ai_note: '', error: 'AI offline' });
    } finally {
      setLoading(false);
    }
  }, [profile, scheduledProtocols]);

  return { workout, loading, generateWorkout };
}
