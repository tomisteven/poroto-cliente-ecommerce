import AccountView from '@/components/store/account-view';
import { getPublicSettings } from '@/lib/settings';

export const metadata = {
  title: 'Mi cuenta',
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const settings = await getPublicSettings();
  return (
    <div className="container-page py-8 sm:py-10">
      <AccountView site={settings?.site || {}} />
    </div>
  );
}
