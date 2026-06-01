"use client";
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
const api = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4001/api/v1';

export default function ReportingPage() {
  const qc = useQueryClient();
  const { data } = useQuery<any[]>({ queryKey: ['report-jobs'], queryFn: async () => (await fetch(`${api}/reporting/jobs`)).json() });
  const run = useMutation({ mutationFn: async (type: string) => (await fetch(`${api}/reporting/export?type=${type}`)).json(), onSuccess: async () => qc.invalidateQueries({ queryKey: ['report-jobs'] }) });
  return <div className="space-y-4">
    <div className="glass rounded-2xl p-6"><h2 className="text-2xl font-semibold">Reporting</h2><div className="mt-3 flex gap-2"><button className="rounded bg-brand-600 px-3 py-2 text-white" onClick={()=>run.mutate('csv')}>Export CSV</button><button className="rounded bg-brand-600 px-3 py-2 text-white" onClick={()=>run.mutate('xlsx')}>Export XLSX</button><button className="rounded bg-brand-600 px-3 py-2 text-white" onClick={()=>run.mutate('pdf')}>Export PDF</button></div></div>
    <div className="glass rounded-2xl p-6 space-y-2">{(data||[]).map((j)=> <div key={j.id} className="rounded border p-2 text-sm flex items-center justify-between"><span>{j.type.toUpperCase()} - {j.status} - {new Date(j.createdAt).toLocaleString()}</span>{j.filename ? <a className="text-brand-700 underline" href={`${api}/reporting/download/${j.filename}`} target="_blank">Download</a> : <span/>}</div>)}</div>
  </div>;
}
