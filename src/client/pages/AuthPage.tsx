import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { User, Building2, Eye, EyeOff, KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { AppShell } from '../components/AppShell';

type AuthMode = 'login' | 'registro' | 'recuperar';

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode = (searchParams.get('modo') as AuthMode) || 'login';
  const [mode, setMode] = useState<AuthMode>(
    ['login', 'registro', 'recuperar'].includes(initialMode) ? initialMode : 'login'
  );

  const [accountType, setAccountType] = useState<'PERSONAL' | 'AGENCY'>('PERSONAL');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [agencyName, setAgencyName] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Recuperación de contraseña
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetStep, setResetStep] = useState<'REQUEST' | 'CONFIRM'>('REQUEST');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const { loginWithToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const paramMode = searchParams.get('modo') as AuthMode;
    if (paramMode && ['login', 'registro', 'recuperar'].includes(paramMode)) {
      setMode(paramMode);
      setErrorMsg(null);
      setInfoMsg(null);
    }
  }, [searchParams]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      loginWithToken(res.token, res.user, res.memberships || []);
      if (res.user.accountType === 'AGENCY' || (res.memberships && res.memberships.length > 0)) {
        navigate('/agencia');
      } else {
        navigate('/panel');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'No fue posible iniciar sesión.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const res = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          email,
          password,
          fullName,
          accountType,
          agencyName: accountType === 'AGENCY' ? agencyName : undefined,
        }),
      });
      const memberships = res.agency
        ? [{ id: 'init', agencyId: res.agency.id, userId: res.user.id, role: 'OWNER' as const, active: true, agency: res.agency }]
        : [];
      loginWithToken(res.token, res.user, memberships);
      if (accountType === 'AGENCY') {
        navigate('/agencia');
      } else {
        navigate('/panel');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'No fue posible crear tu cuenta.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);
    try {
      const res = await apiRequest('/api/auth/request-password-reset', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setInfoMsg(res.message);
      if (res.devResetToken) {
        setResetToken(res.devResetToken);
      }
      setResetStep('CONFIRM');
    } catch (err: any) {
      setErrorMsg(err.message || 'No se pudo solicitar la recuperación.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);
    try {
      const res = await apiRequest('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email, token: resetToken, newPassword }),
      });
      setInfoMsg(res.message);
      setMode('login');
      setPassword('');
    } catch (err: any) {
      setErrorMsg(err.message || 'No se pudo restablecer la contraseña.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = (type: 'PERSONAL' | 'AGENCY') => {
    setMode('login');
    setErrorMsg(null);
    if (type === 'PERSONAL') {
      setEmail('solicitante@ejemplo.com');
      setPassword('VisaFacil2026!');
    } else {
      setEmail('agencia@visafacil.demo');
      setPassword('VisaFacil2026!');
    }
  };

  return (
    <AppShell>
      <div className="max-w-lg mx-auto">
        <div className="bg-white border border-line rounded-card shadow-card p-6 sm:p-9">
          {/* Selector de pestaña Inicio de sesión / Registro */}
          <div className="flex rounded-control bg-slate-100 p-1 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg(null);
              }}
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-colors ${
                mode === 'login' ? 'bg-white text-navy shadow-sm' : 'text-muted hover:text-navy'
              }`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('registro');
                setErrorMsg(null);
              }}
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-colors ${
                mode === 'registro' ? 'bg-white text-navy shadow-sm' : 'text-muted hover:text-navy'
              }`}
            >
              Crear cuenta
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-control bg-danger-light border border-danger-border text-danger text-sm font-medium flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div
              role="status"
              className="mb-5 p-3.5 rounded-control bg-success-light border border-success-border text-success text-sm font-medium flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} aria-labelledby="login-heading" className="space-y-5">
              <div>
                <h1 id="login-heading" className="text-2xl font-extrabold text-navy">
                  Bienvenido de nuevo
                </h1>
                <p className="text-sm text-muted mt-1">
                  Accede a tus solicitudes guardadas o al panel de tu agencia.
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-email" className="block text-sm font-bold text-slate-700">
                  Correo electrónico <span aria-hidden="true" className="text-danger">*</span>
                </label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu.correo@ejemplo.com"
                  className="w-full border border-slate-300 rounded-control px-3.5 py-2.5 text-ink"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="login-password" className="block text-sm font-bold text-slate-700">
                    Contraseña <span aria-hidden="true" className="text-danger">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('recuperar');
                      setResetStep('REQUEST');
                      setErrorMsg(null);
                    }}
                    className="text-xs font-bold text-brand hover:underline"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Introduce tu contraseña"
                    className="w-full border border-slate-300 rounded-control px-3.5 py-2.5 pr-11 text-ink"
                  />
                  <button
                    type="button"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-navy p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-brand hover:bg-brand-hover disabled:opacity-60 text-white font-bold py-3 rounded-control shadow-primary"
              >
                {submitting ? 'Iniciando sesión...' : 'Continuar a mi cuenta'}
              </button>

              {/* Acceso rápido a cuentas demostrativas preconfiguradas */}
              <div className="pt-4 border-t border-line">
                <div className="text-xs font-bold text-muted mb-2.5">
                  Cuentas de prueba preconfiguradas (1 clic):
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => fillDemoCredentials('PERSONAL')}
                    className="text-xs font-bold text-left p-2.5 rounded-lg border border-line hover:border-brand bg-slate-50 hover:bg-brand-subtle"
                  >
                    <span className="block text-navy">👤 Cuenta Personal</span>
                    <span className="text-muted font-normal">solicitante@ejemplo.com</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemoCredentials('AGENCY')}
                    className="text-xs font-bold text-left p-2.5 rounded-lg border border-line hover:border-brand bg-slate-50 hover:bg-brand-subtle"
                  >
                    <span className="block text-navy">🏢 Cuenta de Agencia</span>
                    <span className="text-muted font-normal">agencia@visafacil.demo</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {mode === 'registro' && (
            <form onSubmit={handleRegister} aria-labelledby="register-heading" className="space-y-5">
              <div>
                <h1 id="register-heading" className="text-2xl font-extrabold text-navy">
                  Crea tu cuenta en VisaFácil
                </h1>
                <p className="text-sm text-muted mt-1">
                  Elige la modalidad que necesitas para guardar y proteger tu información.
                </p>
              </div>

              <fieldset className="space-y-2">
                <legend className="text-sm font-bold text-slate-700 mb-1">
                  Modalidad de cuenta <span aria-hidden="true" className="text-danger">*</span>
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label
                    className={`flex items-start gap-3 p-3.5 rounded-control border cursor-pointer ${
                      accountType === 'PERSONAL'
                        ? 'border-brand bg-brand-light/60 text-navy'
                        : 'border-line bg-white text-muted'
                    }`}
                  >
                    <input
                      type="radio"
                      name="accountType"
                      value="PERSONAL"
                      checked={accountType === 'PERSONAL'}
                      onChange={() => setAccountType('PERSONAL')}
                      className="mt-1 accent-brand"
                    />
                    <div className="text-xs">
                      <span className="font-extrabold text-sm text-navy flex items-center gap-1.5">
                        <User className="w-4 h-4 text-brand" /> Cuenta personal
                      </span>
                      <span className="block mt-0.5 text-muted">
                        Para preparar mi propia solicitud o la de mi familia.
                      </span>
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-3 p-3.5 rounded-control border cursor-pointer ${
                      accountType === 'AGENCY'
                        ? 'border-brand bg-brand-light/60 text-navy'
                        : 'border-line bg-white text-muted'
                    }`}
                  >
                    <input
                      type="radio"
                      name="accountType"
                      value="AGENCY"
                      checked={accountType === 'AGENCY'}
                      onChange={() => setAccountType('AGENCY')}
                      className="mt-1 accent-brand"
                    />
                    <div className="text-xs">
                      <span className="font-extrabold text-sm text-navy flex items-center gap-1.5">
                        <Building2 className="w-4 h-4 text-brand" /> Cuenta de agencia
                      </span>
                      <span className="block mt-0.5 text-muted">
                        Para agencias de viajes, gestores y equipos de asesoría.
                      </span>
                    </div>
                  </label>
                </div>
              </fieldset>

              <div className="space-y-1.5">
                <label htmlFor="reg-fullname" className="block text-sm font-bold text-slate-700">
                  Tu nombre completo <span aria-hidden="true" className="text-danger">*</span>
                </label>
                <input
                  id="reg-fullname"
                  name="fullName"
                  type="text"
                  required
                  minLength={2}
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ej. María Fernanda García"
                  className="w-full border border-slate-300 rounded-control px-3.5 py-2.5 text-ink"
                />
              </div>

              {accountType === 'AGENCY' && (
                <div className="space-y-1.5">
                  <label htmlFor="reg-agency" className="block text-sm font-bold text-slate-700">
                    Nombre de tu agencia o empresa <span aria-hidden="true" className="text-danger">*</span>
                  </label>
                  <input
                    id="reg-agency"
                    name="agencyName"
                    type="text"
                    required
                    minLength={2}
                    autoComplete="organization"
                    value={agencyName}
                    onChange={(e) => setAgencyName(e.target.value)}
                    placeholder="Ej. Viajes y Trámites Horizonte"
                    className="w-full border border-slate-300 rounded-control px-3.5 py-2.5 text-ink"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="reg-email" className="block text-sm font-bold text-slate-700">
                  Correo electrónico <span aria-hidden="true" className="text-danger">*</span>
                </label>
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu.correo@ejemplo.com"
                  className="w-full border border-slate-300 rounded-control px-3.5 py-2.5 text-ink"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-password" className="block text-sm font-bold text-slate-700">
                  Contraseña <span aria-hidden="true" className="text-danger">*</span>
                </label>
                <span id="reg-password-hint" className="block text-xs text-muted">
                  Mínimo 8 caracteres.
                </span>
                <div className="relative">
                  <input
                    id="reg-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    aria-describedby="reg-password-hint"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Al menos 8 caracteres"
                    className="w-full border border-slate-300 rounded-control px-3.5 py-2.5 pr-11 text-ink"
                  />
                  <button
                    type="button"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-navy p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-brand hover:bg-brand-hover disabled:opacity-60 text-white font-bold py-3 rounded-control shadow-primary"
              >
                {submitting
                  ? 'Creando cuenta...'
                  : accountType === 'AGENCY'
                  ? 'Crear cuenta de agencia'
                  : 'Crear cuenta y comenzar'}
              </button>
            </form>
          )}

          {mode === 'recuperar' && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-extrabold text-navy flex items-center gap-2">
                  <KeyRound className="w-6 h-6 text-brand" />
                  <span>Recuperación segura de acceso</span>
                </h1>
                <p className="text-sm text-muted mt-1">
                  Genera un código de verificación para restablecer tu contraseña.
                </p>
              </div>

              {resetStep === 'REQUEST' ? (
                <form onSubmit={handleRequestReset} className="space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="reset-email" className="block text-sm font-bold text-slate-700">
                      Correo electrónico registrado
                    </label>
                    <input
                      id="reset-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="tu.correo@ejemplo.com"
                      className="w-full border border-slate-300 rounded-control px-3.5 py-2.5"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-brand hover:bg-brand-hover text-white font-bold py-3 rounded-control"
                  >
                    {submitting ? 'Enviando...' : 'Generar código de recuperación'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleConfirmReset} className="space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="reset-token" className="block text-sm font-bold text-slate-700">
                      Código de recuperación
                    </label>
                    <input
                      id="reset-token"
                      type="text"
                      required
                      value={resetToken}
                      onChange={(e) => setResetToken(e.target.value)}
                      placeholder="Introduce el código recibido"
                      className="w-full border border-slate-300 rounded-control px-3.5 py-2.5 font-mono text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="reset-new-pwd" className="block text-sm font-bold text-slate-700">
                      Nueva contraseña (mínimo 8 caracteres)
                    </label>
                    <input
                      id="reset-new-pwd"
                      type="password"
                      required
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Escribe tu nueva contraseña"
                      className="w-full border border-slate-300 rounded-control px-3.5 py-2.5"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-brand hover:bg-brand-hover text-white font-bold py-3 rounded-control"
                  >
                    {submitting ? 'Actualizando...' : 'Guardar nueva contraseña'}
                  </button>
                </form>
              )}

              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-xs font-bold text-muted hover:text-navy"
              >
                ← Volver al inicio de sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
