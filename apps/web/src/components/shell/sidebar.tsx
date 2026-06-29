'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Play,
  FileCheck2,
  FolderCheck,
  BarChart2,
  TrendingUp,
  Zap,
  Shield,
  Settings,
  Clock,
} from 'lucide-react';
import type { Role } from '@qa/types';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  allowedRoles?: Role[];
}

interface NavSection {
  title?: string;
  items: NavItem[];
}

const NAV: NavSection[] = [
  {
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Daily QA',
    items: [
      { label: 'Run',        href: '/qa/daily-run',  icon: Play      },
      { label: 'Checklists', href: '/qa/checklists', icon: FileCheck2 },
      { label: 'History',    href: '/qa/history',    icon: Clock     },
    ],
  },
  {
    title: 'QA Center',
    items: [
      { label: 'Test Runs',   href: '/runs',   icon: Play        },
      { label: 'Test Cases',  href: '/cases',  icon: FileCheck2  },
      { label: 'Test Suites', href: '/suites', icon: FolderCheck },
    ],
  },
  {
    title: 'Reports',
    items: [
      { label: 'Summary', href: '/reports/summary', icon: BarChart2  },
      { label: 'Trends',  href: '/reports/trends',  icon: TrendingUp },
    ],
  },
  {
    title: 'Platform',
    items: [
      { label: 'Automation',     href: '/automation',     icon: Zap,     allowedRoles: ['Admin', 'QALead'] },
      { label: 'Administration', href: '/administration', icon: Shield,  allowedRoles: ['Admin'] },
      { label: 'Settings',       href: '/settings',       icon: Settings },
    ],
  },
];

interface SidebarProps {
  userRole: Role;
}

export function Sidebar({ userRole }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="flex w-[220px] shrink-0 flex-col bg-sidebar">
      {/* Brand */}
      <div className="flex h-12 items-center gap-2.5 border-b border-sidebar-border px-4">
        <div className="flex h-6 w-6 items-center justify-center rounded bg-primary text-[11px] font-bold text-primary-foreground">
          P
        </div>
        <span className="text-sm font-semibold text-sidebar-foreground">Pipes.ai</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3">
        {NAV.map((section, si) => {
          const visibleItems = section.items.filter(
            (item) => !item.allowedRoles || item.allowedRoles.includes(userRole),
          );
          if (visibleItems.length === 0) return null;

          return (
            <div key={si} className={cn('px-3', si > 0 && 'mt-1')}>
              {section.title && (
                <p className="mb-1 mt-3 px-2 text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/40">
                  {section.title}
                </p>
              )}
              {visibleItems.map((item) => {
                const active = pathname === item.href || pathname.startsWith(item.href + '/');
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex h-9 items-center gap-2.5 rounded px-2 text-[13px] transition-colors',
                      active
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                        : 'text-sidebar-foreground/60 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground',
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Bottom spacer — user is in Header */}
      <div className="h-3 border-t border-sidebar-border" />
    </aside>
  );
}
