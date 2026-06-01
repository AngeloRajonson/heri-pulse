"use client";

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { BarChart3, Bell, Users } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip } from 'recharts';

type Kpi = {
  id: string;
  name: string;
  activity: string;
  objective: number;
  threshold: number;
  weight: number;
  version: number;
};

const series = [
  { d: 'Mon', v: 34 },
  { d: 'Tue', v: 37 },
  { d: 'Wed', v: 40 },
  { d: 'Thu', v: 38 },
  { d: 'Fri', v: 42 }
];

const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4001/api/v1';

export default function DashboardPage() {
  const { data, isLoading, isError } = useQuery<Kpi[]>({
    queryKey: ['kpis'],
    queryFn: async () => {
      const res = await fetch(`${api}/kpis`, { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to fetch KPIs');
      return res.json();
    },
    refetchInterval: 15000
  });

  const kpis = useMemo(() => (data || []).slice(0, 3), [data]);

  return (
    <main className="min-h-screen bg-hero p-6 md:p-10">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold">HERi Pulse Command Center</h1>
          <p className="text-slate-600 dark:text-slate-300">Real-time call center supervision for HERi Madagascar</p>
        </div>
        <div className="glass rounded-2xl p-3"><Bell /></div>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        {isLoading && [1, 2, 3].map((i) => (
          <article key={i} className="glass animate-pulse rounded-2xl p-5">
            <div className="h-4 w-24 rounded bg-slate-200" />
            <div className="mt-3 h-8 w-20 rounded bg-slate-200" />
          </article>
        ))}

        {isError && (
          <article className="glass rounded-2xl p-5 text-red-600 md:col-span-3">
            API KPI indisponible. Verifie le backend sur le port 4001.
          </article>
        )}

        {!isLoading && !isError && kpis.map((k) => {
          const health = k.objective >= k.threshold ? 'On target' : 'Below target';
          return (
            <motion.article
              key={k.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass rounded-2xl p-5 shadow-sm"
            >
              <p className="text-sm text-slate-600">{k.name}</p>
              <p className="mt-2 text-3xl font-bold text-brand-700">{k.objective}%</p>
              <p className="text-sm text-emerald-600">{health} - v{k.version} - w{k.weight}</p>
            </motion.article>
          );
        })}
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-3">
        <article className="glass col-span-2 rounded-2xl p-5">
          <div className="mb-4 flex items-center gap-2"><BarChart3 className="h-4 w-4" /><h2 className="font-medium">Productivity Trend</h2></div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}><XAxis dataKey="d" /><Tooltip /><Area type="monotone" dataKey="v" stroke="#2f8f4e" fill="#a8e0b8" /></AreaChart>
            </ResponsiveContainer>
          </div>
        </article>
        <article className="glass rounded-2xl p-5">
          <div className="mb-3 flex items-center gap-2"><Users className="h-4 w-4" /><h2 className="font-medium">Activity Split</h2></div>
          <ul className="space-y-2 text-sm">
            {(data || []).map((k) => (
              <li key={k.id}>{k.activity}: {k.name}</li>
            ))}
          </ul>
        </article>
      </section>
    </main>
  );
}