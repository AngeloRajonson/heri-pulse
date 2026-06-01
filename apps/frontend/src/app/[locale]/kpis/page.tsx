"use client";
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

type Kpi = { id: string; name: string; activity: string; formula: string; objective: number; threshold: number; weight: number; version: number };
const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4001/api/v1';

export default function KpisPage() {
  const qc = useQueryClient();
  const [msg, setMsg] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', activity: '', formula: 'IF(total>0,ok/total*100,0)', objective: 80, threshold: 70, weight: 1 });
  const { data } = useQuery<Kpi[]>({ queryKey: ['kpis'], queryFn: async () => (await fetch(`${api}/kpis`)).json() });
  const create = useMutation({ mutationFn: async () => fetch(`${api}/kpis`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) }), onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['kpis'] }); setMsg('KPI cree'); } });
  const update = useMutation({ mutationFn: async (k: Kpi) => fetch(`${api}/kpis/${k.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(k) }), onSuccess: async () => { setEditId(null); await qc.invalidateQueries({ queryKey: ['kpis'] }); setMsg('KPI modifie'); } });
  const clone = useMutation({ mutationFn: async (id: string) => fetch(`${api}/kpis/clone`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) }), onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['kpis'] }); setMsg('KPI clone'); } });
  const archive = useMutation({ mutationFn: async (id: string) => fetch(`${api}/kpis/${id}`, { method: 'DELETE' }), onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['kpis'] }); setMsg('KPI archive'); } });

  return <div className="space-y-4">
    <div className="glass rounded-2xl p-6">
      <h2 className="text-2xl font-semibold">KPI Engine</h2>
      {msg && <p className="mt-2 text-sm text-emerald-700">{msg}</p>}
      <div className="mt-3 grid gap-2 md:grid-cols-3">{Object.entries(form).map(([k, v]) => <input key={k} className="rounded-lg border p-2" placeholder={k} value={String(v)} onChange={(e) => setForm((s) => ({ ...s, [k]: ['objective', 'threshold', 'weight'].includes(k) ? Number(e.target.value) : e.target.value }))} />)}</div>
      <button onClick={() => create.mutate()} className="mt-3 rounded-lg bg-brand-500 px-4 py-2 text-white">Create KPI</button>
    </div>
    <div className="glass rounded-2xl p-6 space-y-2">
      {(data || []).map((k) => <div key={k.id} className="rounded-lg border p-3">
        {editId === k.id ? <div className="grid gap-2 md:grid-cols-3"><input className="rounded border p-2" value={k.name} onChange={(e)=>{k.name=e.target.value; qc.setQueryData(['kpis'], [...(data||[])]);}} /><input className="rounded border p-2" value={k.activity} onChange={(e)=>{k.activity=e.target.value; qc.setQueryData(['kpis'], [...(data||[])]);}} /><input className="rounded border p-2" value={k.objective} onChange={(e)=>{k.objective=Number(e.target.value); qc.setQueryData(['kpis'], [...(data||[])]);}} /></div> : <span>{k.name} - {k.activity} - obj {k.objective} - v{k.version}</span>}
        <div className="mt-2 flex gap-2">
          {editId === k.id ? <button onClick={() => update.mutate(k)} className="rounded bg-emerald-600 px-3 py-1 text-white">Save</button> : <button onClick={() => setEditId(k.id)} className="rounded bg-amber-500 px-3 py-1 text-white">Edit</button>}
          <button onClick={() => clone.mutate(k.id)} className="rounded bg-sky-600 px-3 py-1 text-white">Clone</button>
          <button onClick={() => archive.mutate(k.id)} className="rounded bg-red-500 px-3 py-1 text-white">Archive</button>
        </div>
      </div>)}
    </div>
  </div>;
}
