import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Shield, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../lib/api';
import { AppShell } from '../components/AppShell';

export function AccountSettingsPage() {
  const { user, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setErrorMsg(null);
    try {
      const res = await apiRequest('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName,
          currentPassword: currentPassword || undefined,
          newPassword: newPassword || undefined,
        }),
      });
      setMessage(res.message);
      setCurrentPassword('');
      setNewPassword('');
      await refreshProfile();
    } catch (err: any) {
      setErrorMsg(err.message || 'No se pudo actualizar la cuenta.');
    } finally {
      setSaving(false);
    }
  };

  const handleVerifyEmail = async () => {
    setVerifying(true);
    setMessage(null);
    setErrorMsg(null);
    try {
      const res = await apiRequest('/api/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({}),
      });
      setMessage(res.message);
      await refreshProfile();
    } catch (err: any) {
      setErrorMsg(err.message || 'No se pudo verificar el correo.');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="bg-white border border-line rounded-card shadow-card p-6 sm:p-8 space-y-6">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-brand mb-1">
              Seguridad y perfil
            </div>
            <h1 className="text-2xl font-extrabold text-navy">
              Configuración de la cuenta
            </h1>
            <p className="text-sm text-muted mt-1">
              Administra tus datos de acceso y el estado de verificación de tu correo electrónico.
            </p>
          </div>

          {message && (
            <div role="status" className="p-3.5 rounded-control bg-success-light border border-success-border text-success text-sm font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {errorMsg && (
            <div role="alert" className="p-3.5 rounded-control bg-danger-light border border-danger-border text-danger text-sm font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Estado de verificación de correo */}
          <div className="p-4 rounded-control bg-brand-subtle border border-brand-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-brand shrink-0 mt-0.5" />
              <div className="text-sm">
                <div className="font-bold text-navy">{user?.email}</div>
                <div className="text-xs text-muted mt-0.5">
                  Estado:{' '}
                  {user?.emailVerified ? (
                    <span className="text-success font-bold">Correo electrónico verificado ✓</span>
                  ) : (
                    <span className="text-warning font-bold">Pendiente de verificación</span>
                  )}
                </div>
              </div>
            </div>

            {!user?.emailVerified && (
              <button
                type="button"
                disabled={verifying}
                onClick={handleVerifyEmail}
                className="bg-brand hover:bg-brand-hover text-white text-xs font-bold px-4 py-2.5 rounded-control shrink-0"
              >
                {verifying ? 'Verificando...' : 'Confirmar correo ahora'}
              </button>
            )}
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-5">
            <div className="space-y-1.5">
              <label htmlFor="acc-name" className="block text-sm font-bold text-slate-700">
                Nombre completo
              </label>
              <input
                id="acc-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full border border-slate-300 rounded-control px-3.5 py-2.5"
              />
            </div>

            <div className="pt-4 border-t border-line space-y-4">
              <h2 className="text-base font-extrabold text-navy flex items-center gap-2">
                <Shield className="w-4 h-4 text-brand" />
                <span>Cambiar contraseña (opcional)</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="acc-curr-pwd" className="block text-sm font-bold text-slate-700">
                    Contraseña actual
                  </label>
                  <input
                    id="acc-curr-pwd"
                    type="password"
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Solo si deseas cambiarla"
                    className="w-full border border-slate-300 rounded-control px-3.5 py-2.5"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="acc-new-pwd" className="block text-sm font-bold text-slate-700">
                    Nueva contraseña
                  </label>
                  <input
                    id="acc-new-pwd"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Mínimo 8 caracteres"
                    className="w-full border border-slate-300 rounded-control px-3.5 py-2.5"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="bg-brand hover:bg-brand-hover text-white font-bold text-sm px-6 py-3 rounded-control shadow-primary"
              >
                {saving ? 'Guardando cambios...' : 'Guardar cambios'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
