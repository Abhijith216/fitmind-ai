'use client';
import { useEffect, useState } from 'react';
import { localDate } from './domain';

export function useToday() {
  const [today, setToday] = useState(localDate);
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    function update() {
      if (!active) return;
      const now = new Date();
      setToday(localDate(now));
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      timer = setTimeout(update, midnight.getTime() - now.getTime() + 25);
    }
    const visibility = () => {
      if (document.visibilityState === 'visible') {
        clearTimeout(timer);
        update();
      }
    };
    queueMicrotask(update);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      active = false;
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);
  return today;
}
