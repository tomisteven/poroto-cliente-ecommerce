import ResetPasswordForm from '@/components/store/reset-password-form';

export const metadata = {
  title: 'Restablecer contraseña',
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage({ searchParams }) {
  const { token } = await searchParams;

  return (
    <div className="container-page py-12">
      <ResetPasswordForm token={token || ''} />
    </div>
  );
}
