"use client";
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

type Agent = { id: string; matricule: string; fullName: string; email: string; activity: string; team: string; score: number };
const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4001/api/v1';

export default function AgentsPage() {
  const qc = useQueryClient();
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({ matricule: '', fullName: '', email: '', activity: '', team: '', score: 80 });
  const [editId, setEditId] = useState<string | null>(null);
  const { data } = useQuery<Agent[]>({ queryKey: ['agents'], queryFn: async () => (await fetch(`${api}/agents`)).json() });

  const create = useMutation({ mutationFn: async () => fetch(`${api}/agents`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) }), onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['agents'] }); setMsg('Agent ajoute'); } });
  const update = useMutation({ mutationFn: async (a: Agent) => fetch(`${api}/agents/${a.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(a) }), onSuccess: async () => { setEditId(null); await qc.invalidateQueries({ queryKey: ['agents'] }); setMsg('Agent modifie'); } });
  const remove = useMutation({ mutationFn: async (id: string) => fetch(`${api}/agents/${id}`, { method: 'DELETE' }), onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['agents'] }); setMsg('Agent supprime'); } });

  return <div className="space-y-4">
    <div className="glass rounded-2xl p-6">
      <h2 className="text-2xl font-semibold">Agents Management</h2>
      {msg && <p className="mt-2 text-sm text-emerald-700">{msg}</p>}
      <div className="mt-4 grid gap-2 md:grid-cols-3">
        {Object.entries(form).map(([k, v]) => <input key={k} className="rounded-lg border p-2" placeholder={k} value={String(v)} onChange={(e) => setForm((s) => ({ ...s, [k]: k === 'score' ? Number(e.target.value) : e.target.value }))} />)}
      </div>
      <button onClick={() => create.mutate()} className="mt-3 rounded-lg bg-brand-500 px-4 py-2 text-white">Add Agent</button>
    </div>
    <div className="glass rounded-2xl p-6 space-y-2">
      {(data || []).map((a) => <div key={a.id} className="rounded-lg border p-3">
        {editId === a.id ? (
          <div className="grid gap-2 md:grid-cols-4">
            <input className="rounded border p-2" value={a.fullName} onChange={(e)=>{a.fullName=e.target.value; qc.setQueryData(['agents'], [...(data||[])]);}} />
            <input className="rounded border p-2" value={a.activity} onChange={(e)=>{a.activity=e.target.value; qc.setQueryData(['agents'], [...(data||[])]);}} />
            <input className="rounded border p-2" value={a.team} onChange={(e)=>{a.team=e.target.value; qc.setQueryData(['agents'], [...(data||[])]);}} />
            <input className="rounded border p-2" value={a.score} onChange={(e)=>{a.score=Number(e.target.value); qc.setQueryData(['agents'], [...(data||[])]);}} />
          </div>
        ) : <span>{a.fullName} ({a.activity}) - {a.team} - {a.score}</span>}
        <div className="mt-2 flex gap-2">
          {editId === a.id ? <button onClick={() => update.mutate(a)} className="rounded bg-emerald-600 px-3 py-1 text-white">Save</button> : <button onClick={() => setEditId(a.id)} className="rounded bg-amber-500 px-3 py-1 text-white">Edit</button>}
          <button onClick={() => remove.mutate(a.id)} className="rounded bg-red-500 px-3 py-1 text-white">Delete</button>
        </div>
      </div>)}
    </div>
  </div>;
}
