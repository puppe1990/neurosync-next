import { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { getCurrentSession } from '@/lib/auth/current-user';

export default async function AuthenticatedLayout({ children }: { children: ReactNode }) {
  const session = await getCurrentSession();

  if (!session) {
    redirect('/login');
  }

  return <DashboardShell email={session.email}>{children}</DashboardShell>;
}
