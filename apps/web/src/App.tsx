import { useEffect, useState } from 'react';
import type { ApiError, HealthResponse } from '@repo/shared';
import { fetchHealth } from './lib/api';
import { useAppStore } from './stores/app-store';

export default function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { counter, increment, decrement } = useAppStore();

  useEffect(() => {
    fetchHealth()
      .then(setHealth)
      .catch((err: ApiError) => setError(err.message.toString()));
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-8">
      <section className="mx-auto max-w-2xl space-y-6 rounded-xl bg-slate-900 p-6 shadow-lg">
        <h1 className="text-3xl font-semibold">
          Generalized Full-Stack Monorepo
        </h1>
        <p className="text-slate-300">
          React + Vite + Tailwind + Zustand frontend paired with a NestJS API.
        </p>
        <div className="rounded-lg border border-slate-700 p-4">
          <h2 className="text-xl font-medium">API Health</h2>
          {health && (
            <p className="mt-2 text-emerald-400">
              {health.service}: {health.status}
            </p>
          )}
          {error && <p className="mt-2 text-rose-400">{error}</p>}
          {!health && !error && <p className="mt-2 text-slate-400">Loading…</p>}
        </div>
        <div className="rounded-lg border border-slate-700 p-4">
          <h2 className="text-xl font-medium">Zustand Counter</h2>
          <p className="my-2 text-2xl">{counter}</p>
          <div className="space-x-2">
            <button
              className="rounded bg-slate-200 px-3 py-2 text-slate-900"
              onClick={decrement}
            >
              -1
            </button>
            <button
              className="rounded bg-cyan-400 px-3 py-2 text-slate-950"
              onClick={increment}
            >
              +1
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
