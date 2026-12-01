import AdminShell from '@/components/admin/admin-shell';

export const metadata = {
  title: 'Panel de administración',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
