import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Building2, CheckCircle2, AlertCircle, Loader2, LogOut, Settings, User, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UI_STRINGS_ES } from '../../shared/i18n';

export type SaveIndicatorState = 'IDLE' | 'SAVING' | 'SAVED' | 'ERROR' | 'CONFLICT';

interface AppShellProps {
  children: React.ReactNode;
  saveState?: SaveIndicatorState;
  onRetrySave?: () => void;
}

export function AppShell({ children, saveState = 'IDLE', onRetrySave }: AppShellProps) {
  const { user, memberships, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const hasAgencyAccess = user?.accountType === 'AGENCY' || memberships.length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-surface text-ink">
      <header className="h-[72px] bg-white border-b border-line sticky top-0 z-20 px-4 sm:px-8 lg:px-14 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center shrink-0" aria-label="VisaFácil inicio">
            <img
              src="/visafacil-wordmark.png"
              alt="VisaFácil"
              className="h-9 sm:h-10 w-auto object-contain"
            />
          </Link>

          {user && (
            <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-1 text-sm font-semibold">
              <Link
                to="/panel"
                className={`px-3.5 py-2 rounded-control flex items-center gap-2 ${
                  location.pathname === '/panel'
                    ? 'bg-brand-light text-brand'
                    : 'text-muted hover:text-navy hover:bg-slate-100'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Mis solicitudes</span>
              </Link>

              {hasAgencyAccess && (
                <Link
                  to="/agencia"
                  className={`px-3.5 py-2 rounded-control flex items-center gap-2 ${
                    location.pathname.startsWith('/agencia')
                      ? 'bg-brand-light text-brand'
                      : 'text-muted hover:text-navy hover:bg-slate-100'
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                  <span>Panel de agencia</span>
                </Link>
              )}

              <Link
                to="/cuenta"
                className={`px-3.5 py-2 rounded-control flex items-center gap-2 ${
                  location.pathname === '/cuenta'
                    ? 'bg-brand-light text-brand'
                    : 'text-muted hover:text-navy hover:bg-slate-100'
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>Cuenta</span>
              </Link>
            </nav>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Indicador de guardado automático confirmado por el servidor */}
          {saveState !== 'IDLE' && (
            <div role="status" aria-live="polite" className="flex items-center">
              {saveState === 'SAVING' && (
                <span className="inline-flex items-center gap-1.5 bg-brand-light text-brand text-xs font-bold px-3 py-1.5 rounded-full">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>{UI_STRINGS_ES.autosave.saving}</span>
                </span>
              )}
              {saveState === 'SAVED' && (
                <span className="inline-flex items-center gap-1.5 bg-success-light text-success border border-success-border text-xs font-bold px-3 py-1.5 rounded-full">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{UI_STRINGS_ES.autosave.saved}</span>
                </span>
              )}
              {(saveState === 'ERROR' || saveState === 'CONFLICT') && (
                <div className="inline-flex items-center gap-2 bg-danger-light text-danger border border-danger-border text-xs font-bold px-3 py-1.5 rounded-full">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>
                    {saveState === 'CONFLICT'
                      ? UI_STRINGS_ES.autosave.conflict
                      : UI_STRINGS_ES.autosave.error}
                  </span>
                  {onRetrySave && (
                    <button
                      type="button"
                      onClick={onRetrySave}
                      className="underline font-extrabold ml-1 hover:text-navy"
                    >
                      {UI_STRINGS_ES.autosave.retry}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {user ? (
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                to="/cuenta"
                className="hidden sm:flex items-center gap-2 text-xs font-bold text-navy bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-control"
              >
                <User className="w-3.5 h-3.5 text-brand" />
                <span className="max-w-[160px] truncate">{user.fullName}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Cerrar sesión"
                className="text-xs font-bold text-muted hover:text-navy border border-line bg-white px-3 py-2 rounded-control flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Salir</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/acceso?modo=login"
                className="text-sm font-bold text-navy hover:bg-slate-100 px-3.5 py-2.5 rounded-control"
              >
                Iniciar sesión
              </Link>
              <Link
                to="/acceso?modo=registro"
                className="text-sm font-bold bg-brand hover:bg-brand-hover text-white px-4 py-2.5 rounded-control shadow-primary"
              >
                Crear cuenta
              </Link>
            </div>
          )}
        </div>
      </header>

      {user && (
        <div className="md:hidden bg-white border-b border-line px-4 py-2 flex items-center gap-2 overflow-x-auto">
          <Link
            to="/panel"
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
              location.pathname === '/panel' ? 'bg-brand-light text-brand' : 'text-muted'
            }`}
          >
            Mis solicitudes
          </Link>
          {hasAgencyAccess && (
            <Link
              to="/agencia"
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                location.pathname.startsWith('/agencia') ? 'bg-brand-light text-brand' : 'text-muted'
              }`}
            >
              Panel de agencia
            </Link>
          )}
          <Link
            to="/cuenta"
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
              location.pathname === '/cuenta' ? 'bg-brand-light text-brand' : 'text-muted'
            }`}
          >
            Configuración de cuenta
          </Link>
        </div>
      )}

      <main className="flex-1 max-w-[1140px] w-full mx-auto px-4 sm:px-6 py-8">
        {children}
      </main>

      <footer className="border-t border-line bg-white py-6 px-4 mt-12">
        <div className="max-w-[1140px] mx-auto text-center space-y-2">
          <p className="text-xs text-muted max-w-3xl mx-auto leading-relaxed">
            {UI_STRINGS_ES.independentDisclaimer}
          </p>
          <p className="text-[11px] text-slate-400">
            VisaFácil · Esquema verificable DS160-2026.1 · Los datos se validan mediante reglas deterministas y se resguardan con cifrado privado.
          </p>
        </div>
      </footer>
    </div>
  );
}
