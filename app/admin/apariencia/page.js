import { redirect } from 'next/navigation';

export default function AdminAppearancePage() {
  redirect('/admin/configuracion?tab=theme');
}
