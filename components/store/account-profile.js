'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { useAuthStore } from '@/lib/auth-store';
import Spinner from '@/components/ui/spinner';

const emptyPassword = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

export default function AccountProfile({ user }) {
  const setUser = useAuthStore((state) => state.setUser);
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    dni: user?.dni || '',
  });
  const [password, setPassword] = useState(emptyPassword);
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    setForm({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      dni: user?.dni || '',
    });
  }, [user?._id, user?.name, user?.email, user?.phone, user?.dni]);

  const saveProfile = async (event) => {
    event.preventDefault();
    setSavingProfile(true);
    setProfileError('');
    setProfileMessage('');
    try {
      const data = await apiFetch('/api/account/profile', {
        method: 'PATCH',
        body: form,
      });
      setUser(data.user);
      setProfileMessage('Tus datos se actualizaron correctamente.');
    } catch (error) {
      setProfileError(error.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (event) => {
    event.preventDefault();
    setPasswordError('');
    setPasswordMessage('');

    if (password.newPassword !== password.confirmPassword) {
      setPasswordError('La nueva contraseña y su confirmación no coinciden.');
      return;
    }

    setSavingPassword(true);
    try {
      const data = await apiFetch('/api/account/password', {
        method: 'PATCH',
        body: {
          currentPassword: password.currentPassword,
          newPassword: password.newPassword,
        },
      });
      setUser(data.user);
      setPassword(emptyPassword);
      setPasswordMessage(data.message || 'Contraseña actualizada.');
    } catch (error) {
      setPasswordError(error.message);
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-5">
      <section className="surface-card p-6">
        <h2 className="text-lg font-extrabold">Mis datos</h2>
        <p className="mt-1 text-sm text-muted">
          Usamos estos datos para agilizar tus compras y contactarte por tus pedidos. Con tu DNI o
          teléfono podés ingresar a tu cuenta.
        </p>

        <form className="mt-5 space-y-4" onSubmit={saveProfile}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="profile-name">Nombre y apellido</label>
              <input
                id="profile-name"
                required
                minLength={2}
                maxLength={120}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className="field-input"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="profile-email">Email (opcional)</label>
              <input
                id="profile-email"
                type="email"
                maxLength={160}
                autoComplete="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                className="field-input"
                placeholder="Para recuperar tu contraseña"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="profile-phone">Teléfono</label>
              <input
                id="profile-phone"
                maxLength={30}
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                className="field-input"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="profile-dni">DNI</label>
              <input
                id="profile-dni"
                maxLength={20}
                inputMode="numeric"
                value={form.dni}
                onChange={(event) => setForm({ ...form, dni: event.target.value })}
                className="field-input"
              />
            </div>
          </div>
          <p className="rounded-base bg-surface p-3 text-xs leading-5 text-muted">
            Ingresás con tu DNI o teléfono. Si cargaste tu DNI, teléfono o email en una compra o
            suscripción anterior, la vinculamos automáticamente a tu cuenta.
          </p>

          {profileError ? <p className="text-sm text-error">{profileError}</p> : null}
          {profileMessage ? <p className="text-sm text-primary-ink">{profileMessage}</p> : null}

          <button type="submit" disabled={savingProfile} className="btn-primary">
            {savingProfile ? <Spinner className="h-4 w-4" /> : null}
            {savingProfile ? 'Guardando...' : 'Guardar datos'}
          </button>
        </form>
      </section>

      <section className="surface-card p-6">
        <h2 className="text-lg font-extrabold">Seguridad</h2>
        <p className="mt-1 text-sm text-muted">
          Al cambiar la contraseña se cierran las sesiones abiertas en otros dispositivos.
        </p>

        <form className="mt-5 space-y-4" onSubmit={savePassword}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="password-current">Contraseña actual</label>
              <input
                id="password-current"
                type="password"
                required
                autoComplete="current-password"
                value={password.currentPassword}
                onChange={(event) => setPassword({ ...password, currentPassword: event.target.value })}
                className="field-input"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="password-new">Nueva contraseña</label>
              <input
                id="password-new"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password.newPassword}
                onChange={(event) => setPassword({ ...password, newPassword: event.target.value })}
                className="field-input"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="password-confirm">Repetir nueva contraseña</label>
              <input
                id="password-confirm"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password.confirmPassword}
                onChange={(event) => setPassword({ ...password, confirmPassword: event.target.value })}
                className="field-input"
              />
            </div>
          </div>

          {passwordError ? <p className="text-sm text-error">{passwordError}</p> : null}
          {passwordMessage ? <p className="text-sm text-primary-ink">{passwordMessage}</p> : null}

          <button type="submit" disabled={savingPassword} className="btn-primary">
            {savingPassword ? <Spinner className="h-4 w-4" /> : null}
            {savingPassword ? 'Actualizando...' : 'Cambiar contraseña'}
          </button>
        </form>
      </section>
    </div>
  );
}
