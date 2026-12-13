'use client';
import { useUser } from '@/app/context/UserContext';
import { useToday } from '@/lib/use-today';
import { Action, Meter } from './UI';
export default function Hydration() {
  const { data, mutate } = useUser();
  const today = useToday();
  const ml = data.hydration.find((h) => h.log_date === today)?.ml || 0;
  async function adjust(amount: number) {
    await mutate((current) => {
      const old = current.hydration.find((h) => h.log_date === today)?.ml || 0;
      current.hydration = [
        ...current.hydration.filter((h) => h.log_date !== today),
        { log_date: today, ml: Math.max(0, old + amount) },
      ];
      return current;
    });
  }
  return (
    <>
      <Meter label="Water today" value={ml} target={data.profile.water_target} unit="ml" />
      <div className="row">
        <Action onClick={() => adjust(250)}>Add 250 ml</Action>
        <Action onClick={() => adjust(500)}>Add 500 ml</Action>
        <Action onClick={() => adjust(-250)}>Undo 250 ml</Action>
      </div>
    </>
  );
}
