"use client";
import { useQuery } from '@tanstack/react-query';
const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4001/api/v1';

export default function AuditPage() {
  const { data } = useQuery<any[]>({ queryKey: ['audit'], queryFn: async () => (await fetch(`${api}/audit/logs`)).json(), refetchInterval: 10000 });
  return <div className="glass rounded-2xl p-6"><h2 className="text-2xl font-semibold">Audit Center</h2><div className="mt-4 space-y-2">{(data||[]).map((a)=> <div key={a.id} className="rounded border p-2 text-sm">[{new Date(a.createdAt).toLocaleString()}] {a.module} - {a.action} - {a.actorEmail}</div>)}</div></div>;
}
