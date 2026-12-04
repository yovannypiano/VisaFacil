import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  Eye,
  ArrowLeft,
  Check,
} from 'lucide-react';
import {
  buildPhase1TransferPayload,
  CeacPhase1TransferPayload,
} from '../../shared/ceacMapping';
import {
  executeCeacDomTransferPhase1,
  inspectCeacDomForPhase1,
  Phase1DomTransferReport,
} from '../../shared/ceacDomEngine';
import { AppShell } from '../components/AppShell';

const FICTITIOUS_PRESETS: Record<
  string,
  {
    name: string;
    description: string;
    answers: {
      surname: string;
      givenNames: string;
      birthDate: string;
      passportNumber: string;
    };
  }
> = {
  STANDARD_FICTITIOUS: {
    name: 'Caso Ficticio 1: Estándar (15/06/1990 · TEST123456)',
    description: 'Datos ficticios ilustrativos con fecha 15/06/1990 y pasaporte TEST123456.',
    answers: {
      surname: 'TEST SURNAME',
      givenNames: 'TEST USER',
      birthDate: '15/06/1990',
      passportNumber: 'TEST123456',
    },
  },
  LEADING_ZEROS_FICTITIOUS: {
    name: 'Caso Ficticio 2: Ceros iniciales (05/01/1985 · 00123456)',
    description: 'Verifica que no se pierdan los ceros iniciales ni en el día (05) ni en el pasaporte (00123456).',
    answers: {
      surname: 'GARCIA NUNEZ',
      givenNames: 'TEST ZERO',
      birthDate: '05/01/1985',
      passportNumber: '00123456',
    },
  },
};

export function CeacSimulatorPage() {
  const [selectedPresetKey, setSelectedPresetKey] = useState<string>('STANDARD_FICTITIOUS');
  const [customPayload, setCustomPayload] = useState<CeacPhase1TransferPayload>(() =>
    buildPhase1TransferPayload(
      'VF-TEST-FICTICIO',
      FICTITIOUS_PRESETS.STANDARD_FICTITIOUS.answers
    )
  );

  // Modo del simulador: 'COMBINED' (Personal 1 + Passport juntos), 'PERSONAL_ONLY' (solo Personal 1, Pasaporte ausente)
  const [pageLayoutMode, setPageLayoutMode] = useState<'COMBINED' | 'PERSONAL_ONLY'>('COMBINED');
  const [userConfirmed, setUserConfirmed] = useState(false);
  const [report, setReport] = useState<Phase1DomTransferReport | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [formSubmittedAttempt, setFormSubmittedAttempt] = useState(false);

  const simulatorFormRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    // Si el usuario viene de pulsar "Transferir al DS-160" en su solicitud, ofrecemos cargarla o usar los casos ficticios
    try {
      const staged = sessionStorage.getItem('visafacil_phase1_test_payload');
      if (staged) {
        const parsed = JSON.parse(staged);
        if (parsed && parsed.phase === 'PHASE_1_THREE_FIELDS') {
          // Mantenemos por defecto el caso ficticio requerido por PASO 3, pero permitimos alternar
        }
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSelectPreset = (key: string) => {
    setSelectedPresetKey(key);
    setErrorBanner(null);
    setUserConfirmed(false);
    const preset = FICTITIOUS_PRESETS[key];
    if (preset) {
      const nextPayload = buildPhase1TransferPayload('VF-TEST-FICTICIO', preset.answers);
      setCustomPayload(nextPayload);
      resetDomFields();
      setReport(null);
    }
  };

  const resetDomFields = () => {
    const form = simulatorFormRef.current;
    if (!form) return;
    form.reset();
    // Asegurar que el campo no identificado conserve su valor intacto para probar que no se toca
    const unrelated = document.getElementById(
      'ctl00_SiteContentPlaceHolder_FormView1_tbxUNRELATED_FIELD'
    ) as HTMLInputElement | null;
    if (unrelated) {
      unrelated.value = 'VALOR_PREVIO_INTACTO';
    }
    setFormSubmittedAttempt(false);
  };

  const handleInspectPreview = () => {
    setErrorBanner(null);
    const inspection = inspectCeacDomForPhase1(document, customPayload);
    setReport(inspection);
  };

  const handleExecuteTransfer = () => {
    setErrorBanner(null);
    try {
      const execution = executeCeacDomTransferPhase1(document, customPayload, {
        userConfirmed,
      });
      setReport(execution);
    } catch (err: any) {
      setErrorBanner(err.message || 'Se requiere confirmación del usuario antes de transferir.');
    }
  };

  const days = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Aviso prominente de Entorno de Pruebas con Datos Ficticios */}
        <section className="bg-amber-50 border-2 border-amber-300 rounded-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-amber-800 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-amber-950">
              <strong className="font-extrabold block text-base">
                Entorno Local de Pruebas DS-160 (Exclusivamente con Datos Ficticios)
              </strong>
              Esta página reproduce los identificadores exactos del DOM oficial CEAC (
              <code>ctl00_SiteContentPlaceHolder_FormView1_...</code>) para validar tanto la{' '}
              <strong>Extensión de Chrome de VisaFácil (Manifest V3)</strong> como el motor de transferencia de Fase 1 sin enviar datos reales al portal gubernamental.
            </div>
          </div>
          <Link
            to="/panel"
            className="bg-white border border-amber-300 hover:bg-amber-100 text-amber-950 font-bold text-xs px-4 py-2.5 rounded-control inline-flex items-center gap-1.5 shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a VisaFácil</span>
          </Link>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Columna izquierda: Panel de control de la prueba y vista previa */}
          <div className="lg:col-span-5 bg-white border border-line rounded-card shadow-card p-6 space-y-5">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-brand">
                Paso 3 · Banco de Pruebas Fase 1
              </span>
              <h1 className="text-xl font-extrabold text-navy mt-0.5">
                Vista previa y control del usuario
              </h1>
              <p className="text-xs text-muted mt-1">
                Puedes activar aquí el icono de la extensión Chrome de VisaFácil o utilizar el simulador integrado que ejecuta exactamente el mismo motor de verificación DOM.
              </p>
            </div>

            {/* Selector de lote de datos ficticios */}
            <div className="space-y-2">
              <label className="block text-xs font-extrabold text-navy">
                Selecciona el conjunto de datos ficticios de prueba:
              </label>
              <div className="space-y-2">
                {Object.entries(FICTITIOUS_PRESETS).map(([key, preset]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectPreset(key)}
                    className={`w-full text-left p-3 rounded-xl border text-xs transition-colors ${
                      selectedPresetKey === key
                        ? 'border-brand bg-brand-light/70 text-navy font-bold'
                        : 'border-line bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="font-extrabold text-navy">{preset.name}</div>
                    <div className="text-[11px] text-muted mt-0.5">{preset.description}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Selector de pantalla CEAC simulada */}
            <div className="space-y-1.5">
              <label className="block text-xs font-extrabold text-navy">
                Escenario de página CEAC a simular:
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPageLayoutMode('COMBINED');
                    setReport(null);
                  }}
                  className={`p-2.5 rounded-lg border text-xs font-bold ${
                    pageLayoutMode === 'COMBINED'
                      ? 'border-brand bg-brand text-white'
                      : 'border-line bg-white text-slate-700'
                  }`}
                >
                  Completa (3 grupos presentes)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPageLayoutMode('PERSONAL_ONLY');
                    setReport(null);
                  }}
                  className={`p-2.5 rounded-lg border text-xs font-bold ${
                    pageLayoutMode === 'PERSONAL_ONLY'
                      ? 'border-brand bg-brand text-white'
                      : 'border-line bg-white text-slate-700'
                  }`}
                >
                  Solo Personal 1 (Sin pasaporte)
                </button>
              </div>
            </div>

            {/* Vista previa obligatoria antes de transferir */}
            <div className="p-4 rounded-xl bg-brand-subtle border border-brand-border space-y-2.5">
              <div className="text-xs font-extrabold text-navy flex items-center justify-between">
                <span>Vista previa de datos a transferir</span>
                <span className="text-[11px] bg-white px-2 py-0.5 rounded border border-brand-border text-brand">
                  {customPayload.applicationCode}
                </span>
              </div>
              <dl className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <dt className="text-muted font-semibold">1. Apellidos (tbxAPP_SURNAME):</dt>
                  <dd className="font-extrabold text-navy font-mono">{customPayload.summary.surname}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted font-semibold">1b. Nombres (tbxAPP_GIVEN_NAME):</dt>
                  <dd className="font-extrabold text-navy font-mono">{customPayload.summary.givenNames}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted font-semibold">2. Fecha de nacimiento:</dt>
                  <dd className="font-extrabold text-navy font-mono">
                    {customPayload.summary.birthDateFormatted}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted font-semibold">3. Pasaporte (tbxPPT_NUM):</dt>
                  <dd className="font-extrabold text-navy font-mono">
                    {customPayload.summary.passportNumber}
                  </dd>
                </div>
              </dl>
            </div>

            {errorBanner && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-danger-light border border-danger-border text-danger text-xs font-bold"
              >
                {errorBanner}
              </div>
            )}

            {/* Controles de inspección, confirmación obligatoria y transferencia */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleInspectPreview}
                className="w-full border border-line bg-slate-100 hover:bg-slate-200 text-navy font-bold text-xs py-2.5 px-4 rounded-control inline-flex items-center justify-center gap-2"
              >
                <Eye className="w-4 h-4 text-brand" />
                <span>1. Inspeccionar campos compatibles en la página</span>
              </button>

              <label className="flex items-start gap-2.5 p-3 rounded-xl border border-line bg-slate-50 text-xs cursor-pointer">
                <input
                  id="simulator-user-confirm-checkbox"
                  type="checkbox"
                  checked={userConfirmed}
                  onChange={(e) => setUserConfirmed(e.target.checked)}
                  className="mt-0.5 accent-brand w-4 h-4"
                />
                <span className="text-slate-700 font-medium">
                  <strong>Confirmación obligatoria del usuario:</strong> He revisado la vista previa y autorizo completar únicamente los campos oficiales identificados y verificados.
                </span>
              </label>

              <div className="flex gap-2">
                <button
                  id="simulator-execute-transfer-btn"
                  type="button"
                  onClick={handleExecuteTransfer}
                  className="flex-1 bg-brand hover:bg-brand-hover text-white font-bold text-xs py-3 px-4 rounded-control shadow-primary inline-flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4" />
                  <span>2. Confirmar y transferir datos</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetDomFields();
                    setReport(null);
                    setErrorBanner(null);
                  }}
                  title="Vaciar campos del simulador"
                  className="border border-line bg-white hover:bg-slate-100 text-navy font-bold text-xs py-3 px-3.5 rounded-control inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Reporte pos-transferencia: cuáles se completaron y cuáles requieren intervención manual */}
            {report && (
              <div className="border border-line rounded-xl p-4 bg-slate-50 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-extrabold text-navy uppercase">
                    {report.mode === 'TRANSFER_EXECUTED'
                      ? 'Resultado de la transferencia'
                      : 'Vista previa de compatibilidad DOM'}
                  </h2>
                  <span className="text-[11px] font-bold text-brand">
                    {report.mode === 'TRANSFER_EXECUTED'
                      ? `${report.completedCount} completados · ${report.manualInterventionCount} manuales`
                      : `${report.readyCount} listos · ${report.manualInterventionCount} manuales`}
                  </span>
                </div>

                <ul className="space-y-2 text-xs">
                  {report.items.map((item) => (
                    <li
                      key={item.controlKey}
                      className={`p-2.5 rounded-lg border ${
                        item.status === 'COMPLETED'
                          ? 'bg-success-light border-success-border text-navy'
                          : item.status === 'READY_TO_FILL'
                          ? 'bg-brand-light border-brand-border text-navy'
                          : 'bg-warning-light border-warning-border text-amber-950'
                      }`}
                    >
                      <div className="flex items-center justify-between font-extrabold">
                        <span>{item.labelEs}</span>
                        <span>
                          {item.status === 'COMPLETED'
                            ? '✓ Completado'
                            : item.status === 'READY_TO_FILL'
                            ? '● Identificado'
                            : '⚠️ Intervención manual'}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-slate-600 mt-0.5">
                        Selector: #{item.ceacId} → Valor: {item.valuePreview}
                      </div>
                      <div className="text-[11px] mt-0.5 opacity-90">{item.reasonEs}</div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Columna derecha: Simulador del DOM oficial CEAC DS-160 */}
          <div className="lg:col-span-7 bg-white border-2 border-slate-300 rounded-card shadow-card overflow-hidden">
            <div className="bg-navy text-white px-6 py-4 flex items-center justify-between">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-blue-200 font-bold">
                  Simulador Técnico de Selectores Oficiales CEAC
                </div>
                <h2 className="text-base font-extrabold">
                  Online Nonimmigrant Visa Application (DS-160) — Sandbox Local
                </h2>
              </div>
              <span className="text-[11px] bg-white/15 px-2.5 py-1 rounded font-mono">
                Sin conexión gubernamental
              </span>
            </div>

            <form
              ref={simulatorFormRef}
              onSubmit={(e) => {
                e.preventDefault();
                setFormSubmittedAttempt(true);
              }}
              className="p-6 space-y-6"
            >
              {/* Sección Oficial 1: Personal Information 1 */}
              <fieldset className="border border-slate-200 rounded-xl p-5 space-y-4">
                <legend className="text-xs font-extrabold uppercase tracking-wider text-brand px-2">
                  Sección CEAC: Personal Information 1
                </legend>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label
                      htmlFor="ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_SURNAME"
                      className="block text-xs font-extrabold text-navy"
                    >
                      Surnames (Apellidos)
                    </label>
                    <code className="block text-[10px] text-muted">
                      #ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_SURNAME
                    </code>
                    <input
                      id="ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_SURNAME"
                      name="ctl00$SiteContentPlaceHolder$FormView1$tbxAPP_SURNAME"
                      type="text"
                      placeholder="Surnames..."
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_GIVEN_NAME"
                      className="block text-xs font-extrabold text-navy"
                    >
                      Given Names (Nombres)
                    </label>
                    <code className="block text-[10px] text-muted">
                      #ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_GIVEN_NAME
                    </code>
                    <input
                      id="ctl00_SiteContentPlaceHolder_FormView1_tbxAPP_GIVEN_NAME"
                      name="ctl00$SiteContentPlaceHolder$FormView1$tbxAPP_GIVEN_NAME"
                      type="text"
                      placeholder="Given Names..."
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono"
                    />
                  </div>
                </div>

                {/* Fecha de nacimiento dividida en los 3 controles reales de CEAC */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="text-xs font-extrabold text-navy">
                    Date of Birth (Fecha de nacimiento — 3 controles oficiales CEAC)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label
                        htmlFor="ctl00_SiteContentPlaceHolder_FormView1_ddlDOBDay"
                        className="block text-[11px] font-bold text-slate-700"
                      >
                        Day (ddlDOBDay)
                      </label>
                      <select
                        id="ctl00_SiteContentPlaceHolder_FormView1_ddlDOBDay"
                        name="ctl00$SiteContentPlaceHolder$FormView1$ddlDOBDay"
                        className="w-full border border-slate-300 rounded-lg px-2.5 py-2 text-sm font-mono bg-white"
                      >
                        <option value="">- Day -</option>
                        {days.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="ctl00_SiteContentPlaceHolder_FormView1_ddlDOBMonth"
                        className="block text-[11px] font-bold text-slate-700"
                      >
                        Month (ddlDOBMonth)
                      </label>
                      <select
                        id="ctl00_SiteContentPlaceHolder_FormView1_ddlDOBMonth"
                        name="ctl00$SiteContentPlaceHolder$FormView1$ddlDOBMonth"
                        className="w-full border border-slate-300 rounded-lg px-2.5 py-2 text-sm font-mono bg-white"
                      >
                        <option value="">- Month -</option>
                        {months.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label
                        htmlFor="ctl00_SiteContentPlaceHolder_FormView1_tbxDOBYear"
                        className="block text-[11px] font-bold text-slate-700"
                      >
                        Year (tbxDOBYear)
                      </label>
                      <input
                        id="ctl00_SiteContentPlaceHolder_FormView1_tbxDOBYear"
                        name="ctl00$SiteContentPlaceHolder$FormView1$tbxDOBYear"
                        type="text"
                        maxLength={4}
                        placeholder="YYYY"
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono"
                      />
                    </div>
                  </div>
                </div>
              </fieldset>

              {/* Sección Oficial 2: Passport Information (puede ocultarse para probar campos ausentes que requieren intervención manual) */}
              {pageLayoutMode === 'COMBINED' ? (
                <fieldset className="border border-slate-200 rounded-xl p-5 space-y-3">
                  <legend className="text-xs font-extrabold uppercase tracking-wider text-brand px-2">
                    Sección CEAC: Passport Information
                  </legend>
                  <div className="space-y-1">
                    <label
                      htmlFor="ctl00_SiteContentPlaceHolder_FormView1_tbxPPT_NUM"
                      className="block text-xs font-extrabold text-navy"
                    >
                      Passport/Travel Document Number (Número de pasaporte)
                    </label>
                    <code className="block text-[10px] text-muted">
                      #ctl00_SiteContentPlaceHolder_FormView1_tbxPPT_NUM
                    </code>
                    <input
                      id="ctl00_SiteContentPlaceHolder_FormView1_tbxPPT_NUM"
                      name="ctl00$SiteContentPlaceHolder$FormView1$tbxPPT_NUM"
                      type="text"
                      placeholder="Passport Number..."
                      className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono"
                    />
                  </div>
                </fieldset>
              ) : (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  <strong>Simulación de pantalla parcial:</strong> En este modo, el campo de pasaporte (
                  <code>tbxPPT_NUM</code>) no está presente en el DOM actual para comprobar que la extensión rellena Nombre y Fecha de nacimiento y reporta el Pasaporte como{' '}
                  <em>«Intervención manual / En otra sección»</em> sin fallar.
                </div>
              )}

              {/* Campo de control NO identificado / ajeno a Fase 1 para demostrar que se deja intacto */}
              <fieldset className="border border-dashed border-slate-300 rounded-xl p-4 bg-slate-50 space-y-2">
                <legend className="text-[11px] font-extrabold uppercase text-slate-500 px-2">
                  Verificación de Seguridad: Campo ajeno / No incluido en Fase 1
                </legend>
                <div className="space-y-1">
                  <label
                    htmlFor="ctl00_SiteContentPlaceHolder_FormView1_tbxUNRELATED_FIELD"
                    className="block text-xs font-bold text-slate-700"
                  >
                    Campo no perteneciente a Fase 1 (debe permanecer intacto tras la transferencia)
                  </label>
                  <input
                    id="ctl00_SiteContentPlaceHolder_FormView1_tbxUNRELATED_FIELD"
                    name="ctl00$SiteContentPlaceHolder$FormView1$tbxUNRELATED_FIELD"
                    type="text"
                    defaultValue="VALOR_PREVIO_INTACTO"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono bg-white text-slate-600"
                  />
                </div>
              </fieldset>

              {/* Botón de envío oficial simulado (para verificar que la transferencia NUNCA lo pulsa automáticamente) */}
              <div className="pt-3 border-t border-line flex items-center justify-between">
                <div className="text-xs text-muted">
                  Estado de envío/firma:{' '}
                  <strong id="simulator-submit-status" className="text-success">
                    {formSubmittedAttempt
                      ? 'Pulsado manualmente por usuario'
                      : 'NO enviado ni firmado automáticamente ✓'}
                  </strong>
                </div>
                <button
                  id="ctl00_SiteContentPlaceHolder_UpdateButton3"
                  type="submit"
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold px-4 py-2 rounded-lg"
                >
                  Save / Next (Botón oficial CEAC — No se pulsa solo)
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
