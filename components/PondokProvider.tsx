'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { createInitialDatabase } from '@/lib/seed';
import { PondokDatabase } from '@/lib/types';

interface PondokContextValue {
  db: PondokDatabase | null;
  loading: boolean;
  busy: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  runAction: <T = unknown>(
    action: string,
    payload?: Record<string, unknown>
  ) => Promise<{ ok: boolean; error?: string; data?: T }>;
}

const PondokContext = createContext<PondokContextValue | null>(null);

const CACHE_KEY = 'pondokdigital_db_cache_v1';

function readCachedDb(): PondokDatabase | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as PondokDatabase) : null;
  } catch {
    return null;
  }
}

function writeCachedDb(data: PondokDatabase) {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors
  }
}

export function PondokProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<PondokDatabase | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/db', { cache: 'no-store' });
      if (!res.ok) throw new Error('Gagal memuat data pondok');
      const data = (await res.json()) as PondokDatabase;
      setDb(data);
      writeCachedDb(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      if (cancelled) return;
      const cached = readCachedDb();
      if (cached) {
        setDb(cached);
        setLoading(false);
      }
    }, 0);

    fetch('/api/db', { cache: 'no-store' })
      .then(async (res) => {
        if (!res.ok) throw new Error('Gagal memuat data pondok');
        return (await res.json()) as PondokDatabase;
      })
      .then((data) => {
        if (!cancelled) {
          setDb(data);
          writeCachedDb(data);
          setError(null);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Terjadi kesalahan');
          setDb((prev) => prev ?? createInitialDatabase());
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  const runAction = useCallback(
    async <T = unknown,>(action: string, payload?: Record<string, unknown>) => {
      setBusy(true);
      try {
        const res = await fetch('/api/db', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action, payload }),
        });
        const json = await res.json();
        if (!res.ok) {
          return { ok: false, error: json.error || 'Aksi gagal dijalankan' };
        }
        if (json.db) {
          const nextDb = json.db as PondokDatabase;
          setDb(nextDb);
          writeCachedDb(nextDb);
        }
        return { ok: true, data: json as T };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Gagal terhubung ke server',
        };
      } finally {
        setBusy(false);
      }
    },
    []
  );

  return (
    <PondokContext.Provider value={{ db, loading, busy, error, refresh, runAction }}>
      {children}
    </PondokContext.Provider>
  );
}

export function usePondok() {
  const ctx = useContext(PondokContext);
  if (!ctx) {
    throw new Error('usePondok harus digunakan di dalam PondokProvider');
  }
  return ctx;
}
