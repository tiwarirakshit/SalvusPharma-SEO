import { AdminShell } from '@/admin/Shell';

export default function Panel({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
