import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ArrowRight, ShieldCheck, Building2, Clock, FileCheck2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UI_STRINGS_ES } from '../../shared/i18n';
import { AppShell } from '../components/AppShell';

export function WelcomePage() {
  const { user, memberships } = useAuth();
  const navigate = useNavigate();

  const handleStartNew = () => {
    if (!user) {
      navigate('/acceso?modo=registro');
    } else if (user.accountType === 'AGENCY' || memberships.length > 0) {
      navigate('/agencia');
    } else {
      navigate('/panel?nueva=1');
    }
  };

  const handleContinue = () => {
    if (!user) {
      navigate('/acceso?modo=login');
    } else if (user.accountType === 'AGENCY' || memberships.length > 0) {
      navigate('/agencia');
    } else {
      navigate('/panel');
    }
  };

  return (
    <AppShell>
      {/* Cabecera principal inspirada en el prototipo y pulida para máxima claridad */}
      <section className="rounded-card bg-navy text-white p-7 sm:p-10 mb-7 shadow-card border border-navy/10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="max-w-2xl">
            <div className="text-xs font-extrabold uppercase tracking-widest text-blue-200 mb-2">
              Asistente paso a paso para tu trámite consular
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight mb-4">
              {UI_STRINGS_ES.welcomeTitle}
            </h1>
            <p className="text-blue-100 text-base sm:text-lg leading-relaxed mb-7 max-w-2xl">
              {UI_STRINGS_ES.welcomeDescription}
            </p>
            <div className="flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={handleStartNew}
                className="bg-brand hover:bg-brand-hover text-white font-bold text-base px-6 py-3.5 rounded-control shadow-primary inline-flex items-center gap-2"
              >
                <span>{UI_STRINGS_ES.primaryCta}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleContinue}
                className="bg-white/10 hover:bg-white/20 text-white border border-white/25 font-bold text-base px-6 py-3.5 rounded-control inline-flex items-center gap-2"
              >
                <span>{UI_STRINGS_ES.secondaryCta}</span>
              </button>
            </div>
          </div>

          <div className="hidden md:flex items-center justify-center shrink-0">
            <div className="vf-logo-float w-40 h-40 lg:w-44 lg:h-44 rounded-full bg-white p-2 shadow-xl ring-4 ring-white/15 overflow-hidden flex items-center justify-center">
              <img
                src="/visafacil-logo.jpg"
                alt="VisaFácil"
                className="w-full h-full rounded-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Tarjeta principal con propuesta de valor clara */}
      <section className="bg-white border border-line rounded-card shadow-card p-6 sm:p-9 mb-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="text-xs font-extrabold uppercase tracking-wider text-brand">
              Empecemos por lo sencillo
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy tracking-tight">
              Tu solicitud, a tu propio ritmo y en español claro.
            </h2>
            <p className="text-muted text-base leading-relaxed">
              El formulario oficial DS-160 suele cerrarse por tiempo de inactividad y presenta decenas de preguntas técnicas en inglés. Con VisaFácil preparas y verificas cada dato con calma antes de pasarlo al sitio oficial.
            </p>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3 text-sm sm:text-base text-slate-700">
                <span className="w-6 h-6 rounded-full bg-success-light text-success grid place-items-center font-black shrink-0 mt-0.5">
                  <Check className="w-4 h-4" />
                </span>
                <span>
                  <strong className="text-navy">Preguntas claras y agrupadas con sentido:</strong> Presentamos de 3 a 6 preguntas sencillas por paso, y dedicamos pantallas individuales con explicación a las preguntas delicadas.
                </span>
              </div>
              <div className="flex items-start gap-3 text-sm sm:text-base text-slate-700">
                <span className="w-6 h-6 rounded-full bg-success-light text-success grid place-items-center font-black shrink-0 mt-0.5">
                  <Check className="w-4 h-4" />
                </span>
                <span>
                  <strong className="text-navy">Guardado automático confirmado en servidor:</strong> Puedes pausar y retomar desde cualquier dispositivo sin perder tus respuestas.
                </span>
              </div>
              <div className="flex items-start gap-3 text-sm sm:text-base text-slate-700">
                <span className="w-6 h-6 rounded-full bg-success-light text-success grid place-items-center font-black shrink-0 mt-0.5">
                  <Check className="w-4 h-4" />
                </span>
                <span>
                  <strong className="text-navy">Revisión inteligente de inconsistencias:</strong> Detectamos fechas incongruentes, pasaportes próximos a vencer o campos obligatorios pendientes sin alterar tus respuestas.
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-brand-subtle border border-brand-border rounded-card p-6 space-y-5">
              <h3 className="text-base font-extrabold text-navy">
                ¿Cómo funciona el servicio?
              </h3>
              <ol className="space-y-4 text-sm text-slate-700">
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-brand text-white font-extrabold text-xs grid place-items-center shrink-0 mt-0.5">
                    1
                  </span>
                  <div>
                    <strong className="text-navy block">Completa el asistente en español</strong>
                    Responde solo las preguntas que corresponden a tu perfil personal, familiar y de viaje.
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-brand text-white font-extrabold text-xs grid place-items-center shrink-0 mt-0.5">
                    2
                  </span>
                  <div>
                    <strong className="text-navy block">Revisa y corrige alertas</strong>
                    Verifica en un resumen ordenado que no falte ningún dato obligatorio ni existan errores de formato.
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-7 h-7 rounded-lg bg-brand text-white font-extrabold text-xs grid place-items-center shrink-0 mt-0.5">
                    3
                  </span>
                  <div>
                    <strong className="text-navy block">Transfiere tus datos al DS-160 oficial</strong>
                    Consulta la guía campo por campo con su equivalencia exacta en inglés para el portal CEAC.
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/*Dos modalidades claras: Personas físicas y Agencias */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-7">
        <div className="bg-white border border-line rounded-card p-6 shadow-card">
          <div className="w-10 h-10 rounded-xl bg-brand-light text-brand grid place-items-center mb-4">
            <Clock className="w-5 h-5" />
          </div>
          <h3 className="text-base font-extrabold text-navy mb-2">Para solicitantes particulares</h3>
          <p className="text-sm text-muted leading-relaxed">
            Prepara tu propia solicitud o la de tu familia sin tecnicismos, con ejemplos claros y total control de tu información.
          </p>
        </div>

        <div className="bg-white border border-line rounded-card p-6 shadow-card">
          <div className="w-10 h-10 rounded-xl bg-brand-light text-brand grid place-items-center mb-4">
            <Building2 className="w-5 h-5" />
          </div>
          <h3 className="text-base font-extrabold text-navy mb-2">Para agencias y gestores</h3>
          <p className="text-sm text-muted leading-relaxed">
            Organiza expedientes de clientes, asigna roles a tu equipo, registra observaciones y filtra solicitudes pendientes con aislamiento estricto.
          </p>
        </div>

        <div className="bg-white border border-line rounded-card p-6 shadow-card">
          <div className="w-10 h-10 rounded-xl bg-brand-light text-brand grid place-items-center mb-4">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <h3 className="text-base font-extrabold text-navy mb-2">Correspondencia oficial CEAC</h3>
          <p className="text-sm text-muted leading-relaxed">
            Cada pregunta cuenta con su equivalencia documentada frente al formulario oficial DS-160 para una transferencia transparente y segura.
          </p>
        </div>
      </section>

      {/* Aviso claro de independencia */}
      <section className="bg-white border border-line rounded-card p-5 flex items-start gap-3.5 text-xs sm:text-sm text-muted">
        <ShieldCheck className="w-5 h-5 text-brand shrink-0 mt-0.5" />
        <div>
          <strong className="text-navy">Plataforma independiente de preparación:</strong> VisaFácil no es un servicio gubernamental, no está afiliada al Gobierno ni a las embajadas de los Estados Unidos y no garantiza la aprobación de ninguna visa. La presentación final y firma electrónica del formulario DS-160 se realiza exclusivamente por el solicitante en el portal oficial CEAC (<code className="text-navy font-semibold">ceac.state.gov</code>).
        </div>
      </section>
    </AppShell>
  );
}
