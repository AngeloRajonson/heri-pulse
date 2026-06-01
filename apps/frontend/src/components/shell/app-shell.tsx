"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, Calendar, ShieldCheck, FileBarChart2, MonitorSmartphone, ScrollText } from 'lucide-react';

const links = [
  { href: '/en', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/en/activities', label: 'Activities', icon: LayoutDashboard },
  { href: '/en/agents', label: 'Agents', icon: Users },
  { href: '/en/kpis', label: 'KPIs', icon: FileBarChart2 },
  { href: '/en/planning', label: 'Planning', icon: Calendar },
  { href: '/en/qa', label: 'QA & Coaching', icon: ShieldCheck },
  { href: '/en/reporting', label: 'Reporting', icon: FileBarChart2 },
  { href: '/en/audit', label: 'Audit', icon: ScrollText },
  { href: '/en/wallboard', label: 'Wallboard', icon: MonitorSmartphone }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="min-h-screen bg-hero">
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-6 p-6 lg:grid-cols-[260px_1fr]">
        <aside className="glass rounded-2xl p-4">
          <h1 className="mb-4 text-xl font-semibold text-brand-700">HERi Pulse</h1>
          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              const active = pathname === link.href;
              return (
                <Link key={link.href} href={link.href as any} className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm ${active ? 'bg-brand-500 text-white' : 'hover:bg-white/60'}`}>
                  <Icon className="h-4 w-4" /> {link.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <section>{children}</section>
      </div>
    </div>
  );
}
