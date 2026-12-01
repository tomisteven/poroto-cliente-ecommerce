import AccountView from '@/components/store/account-view';

export const metadata = {
  title: 'Mi cuenta',
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return (
    <div className="container-page py-10">
      <AccountView />
    </div>
  );
}
