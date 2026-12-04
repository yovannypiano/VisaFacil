import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, ArrowRight, Settings, Calendar, CheckCircle2, FileText } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { UI_STRINGS_ES } from '../../shared/i18n';
import { AppShell } from '../components/AppShell';

interface ApplicationSummary {
  id: string;
  code: string;
  title: string;
  visaCategory: string;
  status: string;
  clientFullName: string;
  currentStepIndex: number;
  completionPercent: number;
  confirmedByApplicant: boolean;
  updatedAt: string;
  errorCount: number;
  warningCount: number;
}

export function PersonalDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [applications, setApplications] = useState<ApplicationSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<{ applications: ApplicationSummary[] }>('/api/applications');
      setApplications(data.applications || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'No se pudieron cargar tus solicitudes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  useEffect(() => {
    if (searchParams.get('nueva') === '1' && !creating && !loading) {
      setSearchParams({});
      handleCreateApplication();
    }
  }, [searchParams, loading]);

  const handleCreateApplication = async () => {
    setCreating(true);
    setErrorMsg(null);
    try {
      const res = await apiRequest<{ application: { id: string } }>('/api/applications', {
        method: 'POST',
        body: JSON.stringify({
          visaCategory: 'B1/B2',
          clientFullName: user?.fullName || 'Solicitante',
        }),
      });
      navigate(`/asistente/${res.application.id}`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al crear una nueva solicitud.');
      setCreating(false);
    }
  };

  const firstName = user?.fullName?.split(' ')[0] || 'Hola';

  return (
    <AppShell>
      <div className="space-y-7">
        {/* Encabezado limpio con saludo sencillo, botón Nueva solicitud y acceso a configuración */}
        <section className="bg-white border border-line rounded-card shadow-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-brand mb-1">
              Tu espacio personal
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy tracking-tight">
              Hola, {firstName}
            </h1>
            <p className="text-sm text-muted mt-1">
              Aquí puedes retomar tu preparación del formulario DS-160 o iniciar una nueva solicitud.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/cuenta"
              className="border border-line bg-slate-50 hover:bg-slate-100 text-navy font-bold text-sm px-4 py-3 rounded-control inline-flex items-center gap-2"
            >
              <Settings className="w-4 h-4 text-muted" />
              <span>Configuración de la cuenta</span>
            </Link>

            <button
              type="button"
              disabled={creating}
              onClick={handleCreateApplication}
              className="bg-brand hover:bg-brand-hover disabled:opacity-60 text-white font-bold text-sm px-5 py-3 rounded-control shadow-primary inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>{creating ? 'Creando...' : 'Nueva solicitud'}</span>
            </button>
          </div>
        </section>

        {errorMsg && (
          <div role="alert" className="p-4 rounded-control bg-danger-light border border-danger-border text-danger text-sm font-medium">
            {errorMsg}
          </div>
        )}

        {/* Lista de solicitudes guardadas sin paneles de estadísticas irrelevantes */}
        <section aria-labelledby="saved-apps-heading" className="space-y-4">
          <h2 id="saved-apps-heading" className="text-lg font-extrabold text-navy">
            Solicitudes guardadas
          </h2>

          {loading ? (
            <div className="bg-white border border-line rounded-card p-8 text-center text-sm text-muted">
              Cargando tus solicitudes...
            </div>
          ) : applications.length === 0 ? (
            <div className="bg-white border border-line rounded-card shadow-card p-8 sm:p-10 text-center max-w-xl mx-auto space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-brand-light text-brand grid place-items-center mx-auto">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-extrabold text-navy">
                Aún no tienes ninguna solicitud iniciada
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                Comienza ahora paso a paso. Tu progreso se guardará automáticamente para que puedas avanzar a tu ritmo.
              </p>
              <button
                type="button"
                disabled={creating}
                onClick={handleCreateApplication}
                className="bg-brand hover:bg-brand-hover text-white font-bold text-sm px-6 py-3.5 rounded-control shadow-primary inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Nueva solicitud</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {applications.map((app) => {
                const formattedDate = new Date(app.updatedAt).toLocaleString('es-ES', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                });

                return (
                  <article
                    key={app.id}
                    className="bg-white border border-line rounded-card shadow-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
                  >
                    <div className="space-y-2.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-xs font-extrabold uppercase tracking-wider bg-brand-light text-brand px-2.5 py-1 rounded-md">
                          {app.code}
                        </span>
                        <span className="text-xs font-bold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md">
                          {UI_STRINGS_ES.statuses[app.status] || app.status}
                        </span>
                        {app.confirmedByApplicant && (
                          <span className="text-xs font-bold bg-success-light text-success border border-success-border px-2.5 py-1 rounded-md inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Revisada y confirmada</span>
                          </span>
                        )}
                      </div>

                      <h3 className="text-xl font-extrabold text-navy">
                        {app.title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Última actualización: {formattedDate}</span>
                        </span>
                        <span>Categoría: Visa {app.visaCategory}</span>
                      </div>

                      {/* Barra de progreso clara */}
                      <div className="pt-1 max-w-md">
                        <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                          <span className="text-slate-700">Progreso del cuestionario</span>
                          <span className="text-brand">{app.completionPercent} % completado</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-brand rounded-full transition-all"
                            style={{ width: `${app.completionPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <Link
                        to={`/asistente/${app.id}`}
                        className="w-full md:w-auto justify-center bg-brand hover:bg-brand-hover text-white font-bold text-sm px-6 py-3.5 rounded-control shadow-primary inline-flex items-center gap-2"
                      >
                        <span>Continuar</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
