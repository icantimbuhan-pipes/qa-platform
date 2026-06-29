import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { apiFetch } from '@/lib/auth';
import type { AuthUser } from '@qa/types';
import { AppShell } from '@/components/shell/app-shell';

type MeResponse = { data: AuthUser };

const ADMIN_NAV = [
  { label: 'Users', href: '/administration/users' },
  { label: 'Organisation', href: '/administration/settings' },
  { label: 'API Configurations', href: '/administration/api-configs' },
  { label: 'Providers', href: '/administration/providers' },
  { label: 'Audit Log', href: '/administration/audit-log' },
];

export default async function AdministrationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get('qa_token')?.value;
  if (!token) redirect('/login');

  const res = await apiFetch('/v1/auth/me', token, { cache: 'no-store' });
  if (!res.ok) redirect('/login');

  const { data: user } = (await res.json()) as MeResponse;
  if (user.role !== 'Admin') redirect('/unauthorized');

  return (
    <AppShell userEmail={user.email} userRole={user.role}>
      <div className="space-y-5">
        <div>
          <h1 className="text-lg font-semibold text-foreground">Administration</h1>
          <p className="text-sm text-muted-foreground">Manage users, settings, and integrations</p>
        </div>
        <nav className="flex gap-1 border-b border-border">
          {ADMIN_NAV.map((item) => (
            <AdminNavLink key={item.href} href={item.href} label={item.label} />
          ))}
        </nav>
        <div>{children}</div>
      </div>
    </AppShell>
  );
}

function AdminNavLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="border-b-2 border-transparent px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[active]:border-primary data-[active]:text-foreground"
    >
      {label}
    </Link>
  );
}
