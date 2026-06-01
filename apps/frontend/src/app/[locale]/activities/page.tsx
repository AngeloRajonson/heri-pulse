"use client";
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

type Activity = { id: string; name: string; code: string };
const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4001/api/v1';

export default function ActivitiesPage() {
  const qc = useQueryClient();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const { data } = useQuery<Activity[]>({ queryKey: ['activities'], queryFn: async () => (await fetch(`${api}/activities`)).json() });

  const create = useMutation({ mutationFn: async () => fetch(`${api}/activities`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, code }) }), onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['activities'] }); setName(''); setCode(''); setMsg('Activite ajoutee'); } });
  const update = useMutation({ mutationFn: async (a: Activity) => fetch(`${api}/activities/${a.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(a) }), onSuccess: async () => { setEditId(null); await qc.invalidateQueries({ queryKey: ['activities'] }); setMsg('Activite modifiee'); } });
  const remove = useMutation({ mutationFn: async (id: string) => fetch(`${api}/activities/${id}`, { method: 'DELETE' }), onSuccess: async () => { await qc.invalidateQueries({ queryKey: ['activities'] }); setMsg('Activite supprimee'); } });

  return <div className="space-y-4">
    <div className="glass rounded-2xl p-6">
      <h2 className="text-2xl font-semibold">Activity Management</h2>
      {msg && <p className="mt-2 text-sm text-emerald-700">{msg}</p>}
      <div className="mt-3 grid gap-2 md:grid-cols-2">
        <input className="rounded-lg border p-2" placeholder="name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="rounded-lg border p-2" placeholder="code" value={code} onChange={(e) => setCode(e.target.value)} />
      </div>
      <button onClick={() => create.mutate()} className="mt-3 rounded-lg bg-brand-500 px-4 py-2 text-white">Add Activity</button>
    </div>
    <div className="glass rounded-2xl p-6 space-y-2">
      {(data || []).map((a) => <div key={a.id} className="rounded-lg border p-3">
        {editId === a.id ? <div className="grid gap-2 md:grid-cols-2"><input className="rounded border p-2" value={a.name} onChange={(e)=>{a.name=e.target.value; qc.setQueryData(['activities'], [...(data||[])]);}} /><input className="rounded border p-2" value={a.code} onChange={(e)=>{a.code=e.target.value; qc.setQueryData(['activities'], [...(data||[])]);}} /></div> : <span>{a.name} ({a.code})</span>}
        <div className="mt-2 flex gap-2">
          {editId === a.id ? <button onClick={() => update.mutate(a)} className="rounded bg-emerald-600 px-3 py-1 text-white">Save</button> : <button onClick={() => setEditId(a.id)} className="rounded bg-amber-500 px-3 py-1 text-white">Edit</button>}
          <button onClick={() => remove.mutate(a.id)} className="rounded bg-red-500 px-3 py-1 text-white">Delete</button>
        </div>
      </div>)}
    </div>
  </div>;
}
