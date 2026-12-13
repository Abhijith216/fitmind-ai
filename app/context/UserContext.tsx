'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { AuthChangeEvent } from '@supabase/supabase-js';
import { createClient } from '@/utils/supabase/client';
import { emptyWorkspace, errorMessage, workspaceSchema, type Workspace } from '@/lib/domain';
import { LOCAL_KEY, readLocal, writeLocal, type Snapshot } from '@/lib/local-storage';

type Mode = 'local' | 'cloud' | 'anonymous';
interface Context {
  data: Workspace;
  mode: Mode;
  loading: boolean;
  saving: boolean;
  error: string;
  refreshData: () => Promise<void>;
  mutate: (change: (current: Workspace) => Workspace) => Promise<void>;
}
const UserContext = createContext<Context | null>(null);
export function UserProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Workspace>(emptyWorkspace);
  const [mode, setMode] = useState<Mode>('anonymous');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const snapshot = useRef<Snapshot>({ data: emptyWorkspace(), revision: 0 });
  const currentMode = useRef<Mode>('anonymous');
  const ready = useRef(false);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const generation = useRef(0);

  const refreshData = useCallback(async () => {
    const token = ++generation.current;
    ready.current = false;
    setLoading(true);
    setError('');
    // Drop private account data immediately before loading another session.
    setData(emptyWorkspace());
    try {
      const isLocal = document.cookie.split(';').some((c) => c.trim() === 'guest_mode=true');
      if (isLocal) {
        const saved = readLocal(localStorage);
        if (token !== generation.current) return;
        snapshot.current = saved;
        currentMode.current = 'local';
        setMode('local');
        setData(saved.data);
        ready.current = true;
        return;
      }
      const client = createClient();
      if (!client) {
        currentMode.current = 'anonymous';
        setMode('anonymous');
        return;
      }
      const {
        data: { session },
      } = await client.auth.getSession();
      if (!session) {
        currentMode.current = 'anonymous';
        setMode('anonymous');
        return;
      }
      const response = await fetch('/api/workspace', {
        cache: 'no-store',
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to load cloud data.');
      if (token !== generation.current) return;
      const saved = { data: workspaceSchema.parse(result.data), revision: result.revision };
      snapshot.current = saved;
      currentMode.current = 'cloud';
      setMode('cloud');
      setData(saved.data);
      ready.current = true;
    } catch (cause) {
      if (token === generation.current) setError(errorMessage(cause));
    } finally {
      if (token === generation.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    queueMicrotask(() => {
      if (mounted) void refreshData();
    });
    const onStorage = (event: StorageEvent) => {
      if (event.key === LOCAL_KEY && currentMode.current === 'local') void refreshData();
    };
    window.addEventListener('storage', onStorage);
    const client = createClient();
    const listener = client?.auth.onAuthStateChange((event: AuthChangeEvent) => {
      if (event === 'SIGNED_OUT' && currentMode.current !== 'local') {
        generation.current++;
        ready.current = false;
        currentMode.current = 'anonymous';
        snapshot.current = { data: emptyWorkspace(), revision: 0 };
        setData(emptyWorkspace());
        setMode('anonymous');
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
      window.removeEventListener('storage', onStorage);
      listener?.data.subscription.unsubscribe();
    };
  }, [refreshData]);

  const mutate = useCallback((change: (current: Workspace) => Workspace): Promise<void> => {
    const token = generation.current;
    const operation = queue.current
      .catch(() => {})
      .then(async () => {
        if (!ready.current || currentMode.current === 'anonymous' || token !== generation.current)
          throw new Error('Reload your workspace or sign in before saving.');
        setSaving(true);
        try {
          const next = workspaceSchema.parse(change(structuredClone(snapshot.current.data)));
          let saved: Snapshot;
          if (currentMode.current === 'local')
            saved = writeLocal(localStorage, next, snapshot.current.revision);
          else {
            const response = await fetch('/api/workspace', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ data: next, revision: snapshot.current.revision }),
              signal: AbortSignal.timeout(15000),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.error || 'Changes could not be saved.');
            saved = { data: next, revision: result.revision };
          }
          if (token !== generation.current)
            throw new Error('Your session changed. Reload to see the latest data.');
          snapshot.current = saved;
          setData(saved.data);
        } catch (cause) {
          const message = errorMessage(cause);
          throw new Error(message);
        } finally {
          setSaving(false);
        }
      });
    queue.current = operation;
    return operation;
  }, []);

  return (
    <UserContext.Provider value={{ data, mode, loading, saving, error, refreshData, mutate }}>
      {children}
    </UserContext.Provider>
  );
}
export function useUser() {
  const context = useContext(UserContext);
  if (!context) throw new Error('UserProvider is required.');
  return context;
}
