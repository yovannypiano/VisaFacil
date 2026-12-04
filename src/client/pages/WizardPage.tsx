import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Check,
  AlertTriangle,
  AlertCircle,
  HelpCircle,
  ExternalLink,
  Copy,
  Download,
  Lock,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  FileCheck,
  Plus,
  Trash2,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import {
  AnswerMap,
  DS160_STEPS,
  evaluateFullApplication,
  isQuestionVisible,
  parseRepeatableItems,
  QuestionDefinition,
  serializeRepeatableItems,
  validateQuestionAnswer,
  ValidationIssue,
} from '../../shared/ds160Schema';
import {
  buildCeacPersonal1TransferPayload,
  buildCeacTransferBundle,
  CeacPhase1TransferPayload,
  CeacTransferBundle,
} from '../../shared/ceacMapping';
import { AppShell, SaveIndicatorState } from '../components/AppShell';
import { openPrintablePdfSummary } from '../lib/pdfSummary';
import { UI_STRINGS_ES } from '../../shared/i18n';

export function WizardPage() {
  const { id } = useParams<{ id: string }>();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [appMeta, setAppMeta] = useState<{
    id: string;
    code: string;
    title: string;
    status: string;
    agencyId?: string | null;
    clientFullName: string;
    confirmedByApplicant: boolean;
  } | null>(null);

  const [answers, setAnswers] = useState<AnswerMap>({});
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [revision, setRevision] = useState<number>(1);
  const [saveState, setSaveState] = useState<SaveIndicatorState>('IDLE');
  const [conflictData, setConflictData] = useState<{
    serverRevision: number;
    serverAnswers: AnswerMap;
  } | null>(null);

  // Control de campos tocados (blurred) para no mostrar errores prematuros mientras el usuario escribe
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [openHelpIds, setOpenHelpIds] = useState<Record<string, boolean>>({});

  // Vista activa en el paso final: 'RESUMEN' o 'TRANSFERENCIA_CEAC'
  const [finalTab, setFinalTab] = useState<'RESUMEN' | 'TRANSFERENCIA_CEAC'>('RESUMEN');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmMessage, setConfirmMessage] = useState<string | null>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  // Estado para el flujo de «Transferir al DS-160» (Fase 1 — Extensión Chrome y Simulador Local)
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [transferTicketCode, setTransferTicketCode] = useState<string | null>(null);
  const [transferTicketLoading, setTransferTicketLoading] = useState(false);
  const [extensionStagedOk, setExtensionStagedOk] = useState(false);

  // Almacenamiento cifrado de respaldo (nota/metadatos de pasaporte)
  const [vaultNote, setVaultNote] = useState('');
  const [vaultSaving, setVaultSaving] = useState(false);
  const [vaultDocs, setVaultDocs] = useState<
    Array<{ id: string; docType: string; fileName: string; createdAt: string }>
  >([]);
  const [decryptedPreview, setDecryptedPreview] = useState<string | null>(null);

  const stepHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestAnswersRef = useRef<AnswerMap>({});
  const latestRevisionRef = useRef<number>(1);

  const totalStepsWithReview = DS160_STEPS.length + 1;
  const isReviewStep = currentStepIdx === DS160_STEPS.length;

  useEffect(() => {
    const loadApplication = async () => {
      if (!id) return;
      setLoading(true);
      setLoadError(null);
      try {
        const res = await apiRequest(`/api/applications/${id}`);
        const app = res.application;
        setAppMeta({
          id: app.id,
          code: app.code,
          title: app.title,
          status: app.status,
          agencyId: app.agencyId,
          clientFullName: app.clientFullName,
          confirmedByApplicant: app.confirmedByApplicant,
        });
        const loadedAnswers = app.answers || {};
        setAnswers(loadedAnswers);
        latestAnswersRef.current = loadedAnswers;
        setRevision(app.revision || 1);
        latestRevisionRef.current = app.revision || 1;
        setCurrentStepIdx(
          typeof app.currentStepIndex === 'number' && app.currentStepIndex <= DS160_STEPS.length
            ? app.currentStepIndex
            : 0
        );
        setVaultDocs(app.documents || []);
      } catch (err: any) {
        setLoadError(err.message || 'No fue posible abrir esta solicitud.');
      } finally {
        setLoading(false);
      }
    };
    loadApplication();
  }, [id]);

  const performServerSave = useCallback(
    async (
      answersToSave: AnswerMap,
      stepIndexToSave: number,
      forceOverwrite = false
    ): Promise<boolean> => {
      if (!id) return false;
      setSaveState('SAVING');
      try {
        const res = await apiRequest(`/api/applications/${id}/autosave`, {
          method: 'PUT',
          body: JSON.stringify({
            answers: answersToSave,
            currentStepIndex: stepIndexToSave,
            expectedRevision: latestRevisionRef.current,
            forceOverwrite,
          }),
        });
        // Solo mostramos "Guardado" tras recibir confirmación explícita del servidor
        if (res.saved) {
          setRevision(res.revision);
          latestRevisionRef.current = res.revision;
          setConflictData(null);
          setSaveState('SAVED');
          return true;
        }
        setSaveState('ERROR');
        return false;
      } catch (err: any) {
        if (err.status === 409 && err.data?.code === 'REVISION_CONFLICT') {
          setSaveState('CONFLICT');
          setConflictData({
            serverRevision: err.data.serverRevision,
            serverAnswers: err.data.serverAnswers || {},
          });
        } else {
          setSaveState('ERROR');
        }
        return false;
      }
    },
    [id]
  );

  const scheduleAutosave = useCallback(
    (nextAnswers: AnswerMap, nextStepIdx: number) => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      setSaveState('SAVING');
      debounceTimerRef.current = setTimeout(() => {
        performServerSave(nextAnswers, nextStepIdx, false);
      }, 650);
    },
    [performServerSave]
  );

  const handleFieldChange = (fieldId: string, value: string) => {
    const updated = { ...answers, [fieldId]: value };
    setAnswers(updated);
    latestAnswersRef.current = updated;
    scheduleAutosave(updated, currentStepIdx);
  };

  const handleFieldBlur = (fieldId: string) => {
    setTouchedFields((prev) => ({ ...prev, [fieldId]: true }));
  };

  const goToStep = async (targetIdx: number) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    await performServerSave(latestAnswersRef.current, targetIdx, false);
    setCurrentStepIdx(targetIdx);
    setTimeout(() => {
      stepHeadingRef.current?.focus();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 30);
  };

  const handleConfirmApplication = async () => {
    if (!id) return;
    setConfirmMessage(null);
    setConfirmError(null);
    await performServerSave(latestAnswersRef.current, currentStepIdx, false);
    try {
      const res = await apiRequest(`/api/applications/${id}/confirm`, {
        method: 'POST',
      });
      setConfirmMessage(res.message);
      setAppMeta((prev) =>
        prev ? { ...prev, confirmedByApplicant: true, status: 'LISTO_PARA_SITIO_OFICIAL' } : prev
      );
      setFinalTab('TRANSFERENCIA_CEAC');
    } catch (err: any) {
      setConfirmError(err.message || 'Todavía existen campos obligatorios o inconsistencias por resolver.');
    }
  };

  const handleStoreEncryptedBackup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !vaultNote.trim()) return;
    setVaultSaving(true);
    try {
      const res = await apiRequest(`/api/applications/${id}/documents`, {
        method: 'POST',
        body: JSON.stringify({
          docType: 'PASSPORT_METADATA',
          fileName: `Respaldo-Pasaporte-${new Date().toISOString().slice(0, 10)}.txt`,
          mimeType: 'text/plain',
          contentText: vaultNote.trim(),
        }),
      });
      setVaultDocs((prev) => [res.document, ...prev]);
      setVaultNote('');
    } catch {
      // handled silently or via alert
    } finally {
      setVaultSaving(false);
    }
  };

  const handleDecryptDocument = async (docId: string) => {
    if (!id) return;
    try {
      const res = await apiRequest(`/api/applications/${id}/documents/${docId}`);
      setDecryptedPreview(res.document.contentText);
    } catch {
      setDecryptedPreview('No fue posible descifrar el documento.');
    }
  };

  const handleCopyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleDownloadCeacJson = (bundle: CeacTransferBundle) => {
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${bundle.applicationCode}-ceac-bundle.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrepareTransferToDs160 = async () => {
    if (!id || !appMeta) return;
    setTransferTicketLoading(true);
    setTransferModalOpen(true);
    setFinalTab('TRANSFERENCIA_CEAC');
    await performServerSave(latestAnswersRef.current, currentStepIdx, false);

    try {
      const res = await apiRequest<{
        ticketCode: string;
        expiresAt: string;
        phase1Payload: CeacPhase1TransferPayload;
        personal1Payload?: CeacPhase1TransferPayload;
      }>(`/api/applications/${id}/phase1-transfer-ticket`, {
        method: 'POST',
      });
      setTransferTicketCode(res.ticketCode);
      const chosenPayload = res.personal1Payload || res.phase1Payload;

      // Guardar también en sessionStorage local para el entorno de pruebas en la misma ventana/pestaña
      try {
        sessionStorage.setItem('visafacil_phase1_test_payload', JSON.stringify(chosenPayload));
      } catch {
        // ignore storage restrictions
      }

      // Enviar el paquete sanitizado (Personal 1 completo + Pasaporte) al content-script de la extensión Chrome si está instalada
      window.postMessage(
        {
          source: 'VISAFACIL_WEB_APP',
          type: 'STAGE_PHASE1_FOR_EXTENSION',
          payload: chosenPayload,
        },
        window.location.origin
      );
    } catch {
      setTransferTicketCode(null);
    } finally {
      setTransferTicketLoading(false);
    }
  };

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window) return;
      if (
        event.data?.source === 'VISAFACIL_CHROME_EXTENSION' &&
        event.data?.type === 'PHASE1_STAGED_CONFIRMATION'
      ) {
        setExtensionStagedOk(Boolean(event.data.ok));
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  if (loading) {
    return (
      <AppShell>
        <div className="bg-white border border-line rounded-card p-10 text-center text-sm text-muted">
          Cargando asistente DS-160...
        </div>
      </AppShell>
    );
  }

  if (loadError || !appMeta) {
    return (
      <AppShell>
        <div className="bg-white border border-line rounded-card p-8 max-w-lg mx-auto text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-danger mx-auto" />
          <h1 className="text-xl font-extrabold text-navy">No se pudo acceder al expediente</h1>
          <p className="text-sm text-muted">{loadError}</p>
          <Link
            to="/panel"
            className="inline-flex items-center gap-2 bg-brand text-white font-bold text-sm px-5 py-2.5 rounded-control"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a mi panel</span>
          </Link>
        </div>
      </AppShell>
    );
  }

  const evaluation = evaluateFullApplication(answers);
  const currentStep = !isReviewStep ? DS160_STEPS[currentStepIdx] : null;
  const ceacBundle = buildCeacTransferBundle(appMeta.code, answers);
  const phase1Payload = buildCeacPersonal1TransferPayload(appMeta.code, answers);

  return (
    <AppShell
      saveState={saveState}
      onRetrySave={() => performServerSave(latestAnswersRef.current, currentStepIdx, false)}
    >
      {/* Alerta de conflicto entre sesiones concurrentes */}
      {conflictData && (
        <div
          role="alert"
          className="mb-6 bg-warning-light border border-warning-border rounded-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <h2 className="text-sm font-extrabold text-amber-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-warning" />
              <span>Conflicto detectado entre sesiones abiertas</span>
            </h2>
            <p className="text-xs text-amber-800">
              Este expediente fue actualizado desde otra ventana o por otro colaborador (versión {conflictData.serverRevision}). Elige si deseas cargar los datos más recientes del servidor o conservar tus cambios actuales.
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setAnswers(conflictData.serverAnswers);
                latestAnswersRef.current = conflictData.serverAnswers;
                setRevision(conflictData.serverRevision);
                latestRevisionRef.current = conflictData.serverRevision;
                setConflictData(null);
                setSaveState('SAVED');
              }}
              className="text-xs font-bold bg-white border border-amber-300 text-amber-900 px-3.5 py-2 rounded-control"
            >
              Cargar versión del servidor
            </button>
            <button
              type="button"
              onClick={() => performServerSave(latestAnswersRef.current, currentStepIdx, true)}
              className="text-xs font-bold bg-brand text-white px-3.5 py-2 rounded-control"
            >
              Conservar mis cambios
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Barra lateral de navegación por pasos con estado claro Completo / Pendiente */}
        <aside className="lg:col-span-4 xl:col-span-3 bg-white border border-line rounded-card shadow-card p-5 lg:sticky lg:top-24">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              Expediente {appMeta.code}
            </span>
            <Link
              to={appMeta.agencyId ? `/agencia` : `/panel`}
              className="text-xs font-bold text-brand hover:underline"
            >
              Salir al panel
            </Link>
          </div>

          <div className="text-sm font-extrabold text-navy truncate mb-4" title={appMeta.title}>
            {appMeta.title}
          </div>

          <nav aria-label="Pasos del formulario DS-160" className="space-y-1">
            {DS160_STEPS.map((step, idx) => {
              const st = evaluation.stepStatuses[step.id];
              const isActive = idx === currentStepIdx;
              const isDone = st?.complete;
              const hasError = (st?.errorCount || 0) > 0 && !isDone;

              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => goToStep(idx)}
                  aria-current={isActive ? 'step' : undefined}
                  className={`w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs transition-colors ${
                    isActive
                      ? 'bg-brand-light text-brand font-extrabold'
                      : 'text-muted hover:bg-slate-50 hover:text-navy font-semibold'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg border grid place-items-center text-xs font-extrabold shrink-0 ${
                      isDone
                        ? 'bg-success-light text-success border-success-border'
                        : isActive
                        ? 'bg-brand text-white border-brand'
                        : 'bg-white text-slate-600 border-slate-200'
                    }`}
                  >
                    {isDone ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate">{step.title}</div>
                    <div className="text-[11px] font-normal text-slate-400 truncate">
                      {isDone
                        ? 'Completa'
                        : `${st?.missingCount || 0} pendiente(s)${hasError ? ' · revisar' : ''}`}
                    </div>
                  </div>
                </button>
              );
            })}

            {/* Paso final: Revisión y preparación oficial */}
            <button
              type="button"
              onClick={() => goToStep(DS160_STEPS.length)}
              aria-current={isReviewStep ? 'step' : undefined}
              className={`w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs transition-colors ${
                isReviewStep
                  ? 'bg-brand-light text-brand font-extrabold'
                  : 'text-muted hover:bg-slate-50 hover:text-navy font-semibold'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg border grid place-items-center text-xs font-extrabold shrink-0 ${
                  evaluation.errors.length === 0
                    ? 'bg-success-light text-success border-success-border'
                    : isReviewStep
                    ? 'bg-brand text-white border-brand'
                    : 'bg-white text-slate-600 border-slate-200'
                }`}
              >
                {DS160_STEPS.length + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate">Revisión final y transferencia</div>
                <div className="text-[11px] font-normal text-slate-400 truncate">
                  {evaluation.errors.length === 0
                    ? 'Sin errores pendientes'
                    : `${evaluation.errors.length} pendiente(s) por revisar`}
                </div>
              </div>
            </button>
          </nav>

          <div className="mt-5 p-3.5 rounded-xl bg-brand-subtle border border-brand-border text-xs text-slate-600 leading-relaxed">
            Puedes regresar a cualquier paso anterior en cualquier momento sin perder tus respuestas. Todo avance se guarda en el servidor.
          </div>
        </aside>

        {/* Área principal del formulario o revisión */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-6">
          <section className="bg-white border border-line rounded-card shadow-card p-6 sm:p-9">
            {/* Barra superior de progreso del asistente */}
            <div className="flex items-center justify-between text-xs font-bold text-muted mb-2">
              <span>
                Paso {currentStepIdx + 1} de {totalStepsWithReview}
              </span>
              <span className="text-brand">{evaluation.completionPercent} % completado</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden mb-7">
              <div
                className="h-full bg-brand rounded-full transition-all duration-200"
                style={{ width: `${evaluation.completionPercent}%` }}
              />
            </div>

            {!isReviewStep && currentStep ? (
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-brand">
                    {currentStep.sectionTitle}
                  </span>
                  {currentStep.mode === 'SINGLE_COMPLEX' && (
                    <span className="text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full">
                      Pregunta individual con guía explicativa
                    </span>
                  )}
                </div>

                <h1
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className="text-2xl sm:text-3xl font-extrabold text-navy tracking-tight mb-2 outline-none"
                >
                  {currentStep.title}
                </h1>
                <p className="text-sm sm:text-base text-muted mb-7 max-w-2xl">
                  {currentStep.description}
                </p>

                {/* Renderizado dinámico de preguntas visibles según condiciones */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {currentStep.questions
                    .filter((q) => isQuestionVisible(q, answers))
                    .map((question) => {
                      const val = String(answers[question.id] || '');
                      const issue = validateQuestionAnswer(question, answers);
                      const isTouched = !!touchedFields[question.id];
                      const showError = isTouched && issue && issue.severity === 'ERROR';

                      return (
                        <QuestionFieldControl
                          key={question.id}
                          question={question}
                          value={val}
                          issue={showError ? issue : null}
                          isHelpOpen={!!openHelpIds[question.id]}
                          onToggleHelp={() =>
                            setOpenHelpIds((prev) => ({
                              ...prev,
                              [question.id]: !prev[question.id],
                            }))
                          }
                          onChange={(newVal) => handleFieldChange(question.id, newVal)}
                          onBlur={() => handleFieldBlur(question.id)}
                        />
                      );
                    })}
                </div>

                {/* Caja de ayuda tranquila y contextual */}
                <div className="mt-8 p-4 rounded-xl bg-brand-subtle border border-brand-border flex items-start gap-3 text-xs sm:text-sm text-slate-700">
                  <span className="w-6 h-6 rounded-lg bg-blue-100 text-brand font-black grid place-items-center shrink-0 mt-0.5">
                    ?
                  </span>
                  <div>
                    <strong className="text-navy">Consejo de preparación:</strong> Responde siempre con datos reales verificables en tus documentos. Si desconoces un dato ahora mismo, puedes dejarlo pendiente y avanzar al siguiente paso.
                  </div>
                </div>
              </div>
            ) : (
              /* PASO FINAL: REVISIÓN DE RESPUESTAS Y PREPARACIÓN PARA EL FORMULARIO OFICIAL CEAC */
              <div className="space-y-7">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-brand">
                    Verificación y entrega
                  </span>
                  <h1
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="text-2xl sm:text-3xl font-extrabold text-navy tracking-tight mt-1 mb-2 outline-none"
                  >
                    Revisión de respuestas y preparación para el DS-160 oficial
                  </h1>
                  <p className="text-sm sm:text-base text-muted">
                    Revisa tus respuestas organizadas por sección, corrige cualquier dato pendiente y consulta la hoja de transferencia verificada para el portal oficial CEAC.
                  </p>
                </div>

                {/* Pestañas entre Resumen de Revisión y Guía de Transferencia Oficial CEAC */}
                <div className="flex flex-wrap gap-2 border-b border-line pb-3">
                  <button
                    type="button"
                    onClick={() => setFinalTab('RESUMEN')}
                    className={`px-4 py-2.5 rounded-control text-sm font-bold ${
                      finalTab === 'RESUMEN'
                        ? 'bg-brand text-white shadow-primary'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    1. Resumen y validación ({evaluation.errors.length} errores · {evaluation.warnings.length} advertencias)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFinalTab('TRANSFERENCIA_CEAC')}
                    className={`px-4 py-2.5 rounded-control text-sm font-bold ${
                      finalTab === 'TRANSFERENCIA_CEAC'
                        ? 'bg-brand text-white shadow-primary'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    2. Guía de transferencia al sitio oficial CEAC
                  </button>
                </div>

                {confirmMessage && (
                  <div
                    role="status"
                    className="p-4 rounded-control bg-success-light border border-success-border text-success text-sm font-bold flex items-center gap-2.5"
                  >
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>{confirmMessage}</span>
                  </div>
                )}

                {confirmError && (
                  <div
                    role="alert"
                    className="p-4 rounded-control bg-danger-light border border-danger-border text-danger text-sm font-bold flex items-center gap-2.5"
                  >
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <span>{confirmError}</span>
                  </div>
                )}

                {finalTab === 'RESUMEN' ? (
                  <div className="space-y-6">
                    {/* Distinción clara entre Errores comprobables y Advertencias que requieren revisión humana */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div
                        className={`p-4 rounded-xl border ${
                          evaluation.errors.length === 0
                            ? 'bg-success-light border-success-border text-success'
                            : 'bg-danger-light border-danger-border text-danger'
                        }`}
                      >
                        <div className="font-extrabold text-sm flex items-center gap-2 mb-1">
                          {evaluation.errors.length === 0 ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              <span>0 errores comprobables o campos obligatorios pendientes</span>
                            </>
                          ) : (
                            <>
                              <AlertCircle className="w-4 h-4" />
                              <span>
                                {evaluation.errors.length} campo(s) obligatorio(s) o error(es) comprobable(s)
                              </span>
                            </>
                          )}
                        </div>
                        <p className="text-xs opacity-90">
                          {evaluation.errors.length === 0
                            ? 'Todos los campos obligatorios y formatos requeridos están completos.'
                            : 'Debes completar o corregir estos puntos antes de confirmar el expediente para el formulario oficial.'}
                        </p>
                      </div>

                      <div className="p-4 rounded-xl border bg-warning-light border-warning-border text-amber-900">
                        <div className="font-extrabold text-sm flex items-center gap-2 mb-1">
                          <AlertTriangle className="w-4 h-4 text-warning" />
                          <span>
                            {evaluation.warnings.length} advertencia(s) para revisión humana
                          </span>
                        </div>
                        <p className="text-xs text-amber-800">
                          Observaciones preventivas que no bloquean tu solicitud pero conviene verificar con tus documentos.
                        </p>
                      </div>
                    </div>

                    {/* Lista detallada de errores y advertencias con botón para ir directamente al paso */}
                    {evaluation.issues.length > 0 && (
                      <div className="border border-line rounded-xl p-5 bg-slate-50 space-y-3">
                        <h2 className="text-sm font-extrabold text-navy">
                          Diagnóstico determinista de tu solicitud
                        </h2>
                        <ul className="space-y-2.5">
                          {evaluation.issues.map((iss, idx) => {
                            const stepIndex = DS160_STEPS.findIndex((s) => s.id === iss.stepId);
                            return (
                              <li
                                key={`${iss.fieldId}-${idx}`}
                                className={`p-3 rounded-lg border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                  iss.severity === 'ERROR'
                                    ? 'bg-white border-danger-border text-danger'
                                    : 'bg-white border-warning-border text-amber-900'
                                }`}
                              >
                                <div className="space-y-0.5">
                                  <span className="font-extrabold block">
                                    {iss.severity === 'ERROR' ? '❌ Error / Obligatorio: ' : '⚠️ Advertencia: '}
                                    {iss.label}
                                  </span>
                                  <span className="text-slate-700 block">{iss.message}</span>
                                </div>
                                {stepIndex >= 0 && (
                                  <button
                                    type="button"
                                    onClick={() => goToStep(stepIndex)}
                                    className="text-xs font-extrabold text-brand hover:underline shrink-0"
                                  >
                                    Ir al paso {stepIndex + 1} →
                                  </button>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}

                    {/* Resumen organizado por paso con botón Editar */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {DS160_STEPS.map((step, sIdx) => {
                        const visibleQuestions = step.questions.filter((q) =>
                          isQuestionVisible(q, answers)
                        );
                        return (
                          <div
                            key={step.id}
                            className="border border-line rounded-xl p-5 bg-white space-y-3"
                          >
                            <div className="flex items-center justify-between border-b border-line pb-2.5">
                              <div>
                                <span className="text-[11px] font-extrabold uppercase text-brand block">
                                  {step.sectionTitle}
                                </span>
                                <h3 className="text-sm font-extrabold text-navy">{step.title}</h3>
                              </div>
                              <button
                                type="button"
                                onClick={() => goToStep(sIdx)}
                                className="text-xs font-bold border border-line bg-slate-50 hover:bg-slate-100 text-navy px-3 py-1.5 rounded-lg"
                              >
                                Editar
                              </button>
                            </div>

                            <dl className="space-y-2 text-xs">
                              {visibleQuestions.map((q) => {
                                const rawVal = String(answers[q.id] || '').trim();
                                let displayVal = q.options?.find((o) => o.value === rawVal)?.label || rawVal;
                                if (q.type === 'repeatable_group') {
                                  const items = parseRepeatableItems(answers[q.id]);
                                  displayVal =
                                    items.length === 0
                                      ? 'Ninguno adicional'
                                      : items
                                          .map((it, idx) => {
                                            const summary = Object.values(it)
                                              .map((v) => v.trim())
                                              .filter(Boolean)
                                              .join(' · ');
                                            return `#${idx + 2}: ${summary || 'Sin datos'}`;
                                          })
                                          .join(' | ');
                                }
                                return (
                                  <div key={q.id} className="flex flex-col">
                                    <dt className="font-bold text-slate-600">{q.label}:</dt>
                                    <dd className="text-navy font-medium break-words">
                                      {displayVal ? (
                                        displayVal
                                      ) : q.required ? (
                                        <span className="text-warning font-bold">Pendiente</span>
                                      ) : (
                                        <span className="text-slate-400">Opcional</span>
                                      )}
                                    </dd>
                                  </div>
                                );
                              })}
                            </dl>
                          </div>
                        );
                      })}
                    </div>

                    {/* Bóveda privada cifrada (AES-256-GCM) para respaldar datos de documentos */}
                    <div className="border border-line rounded-xl p-5 bg-slate-50 space-y-4">
                      <div className="flex items-start gap-3">
                        <Lock className="w-5 h-5 text-brand shrink-0 mt-0.5" />
                        <div>
                          <h3 className="text-sm font-extrabold text-navy">
                            Respaldo documental privado y cifrado (AES-256-GCM)
                          </h3>
                          <p className="text-xs text-muted mt-0.5">
                            Si necesitas conservar notas de respaldo de tus documentos (como recibo de pago consular, folio CAS o referencias de pasaporte anterior), se guardan cifradas en el servidor.
                          </p>
                        </div>
                      </div>

                      <form onSubmit={handleStoreEncryptedBackup} className="flex flex-col sm:flex-row gap-2.5">
                        <input
                          type="text"
                          value={vaultNote}
                          onChange={(e) => setVaultNote(e.target.value)}
                          placeholder="Ej. Folio de recibo consular o nota privada de documento..."
                          className="flex-1 border border-slate-300 rounded-control px-3.5 py-2 text-sm bg-white"
                        />
                        <button
                          type="submit"
                          disabled={vaultSaving || !vaultNote.trim()}
                          className="bg-navy hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold px-4 py-2.5 rounded-control shrink-0"
                        >
                          {vaultSaving ? 'Cifrando...' : 'Guardar con cifrado'}
                        </button>
                      </form>

                      {vaultDocs.length > 0 && (
                        <div className="space-y-2 pt-2">
                          <div className="text-xs font-bold text-slate-600">
                            Respaldos cifrados almacenados:
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {vaultDocs.map((doc) => (
                              <button
                                key={doc.id}
                                type="button"
                                onClick={() => handleDecryptDocument(doc.id)}
                                className="text-xs font-bold bg-white border border-line hover:border-brand px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5"
                              >
                                <Lock className="w-3 h-3 text-brand" />
                                <span>{doc.fileName} (Ver contenido)</span>
                              </button>
                            ))}
                          </div>
                          {decryptedPreview && (
                            <div className="p-3 rounded-lg bg-white border border-brand-border text-xs text-navy">
                              <strong>Contenido descifrado:</strong> {decryptedPreview}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Botón para confirmar revisión final y botón «Transferir al DS-160» */}
                    <div className="p-5 sm:p-6 rounded-xl bg-brand-subtle border border-brand-border space-y-4">
                      <div className="space-y-1">
                        <strong className="text-sm sm:text-base text-navy block">
                          Confirmación antes de transferir al formulario oficial
                        </strong>
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          Confirmo que he revisado mis respuestas y que los datos son verdaderos y exactos.
                        </p>
                      </div>

                      <div className="pt-4 border-t border-brand-border/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            openPrintablePdfSummary({
                              applicationCode: appMeta.code,
                              title: appMeta.title,
                              clientFullName: appMeta.clientFullName,
                              status: appMeta.status,
                              confirmedByApplicant: appMeta.confirmedByApplicant,
                              answers,
                            })
                          }
                          className="bg-white border border-slate-300 text-navy hover:bg-slate-50 font-bold text-sm px-4 py-2.5 rounded-control inline-flex items-center justify-center gap-2"
                        >
                          <Download className="w-4 h-4 text-brand" />
                          <span>Descargar resumen PDF</span>
                        </button>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                          <button
                            type="button"
                            onClick={handleConfirmApplication}
                            className="bg-white border border-brand text-brand hover:bg-brand-light font-bold text-sm px-5 py-2.5 rounded-control inline-flex items-center justify-center gap-2"
                          >
                            <FileCheck className="w-4 h-4" />
                            <span>Confirmar datos</span>
                          </button>
                          <button
                            type="button"
                            onClick={handlePrepareTransferToDs160}
                            className="bg-brand hover:bg-brand-hover text-white font-bold text-sm px-6 py-2.5 rounded-control shadow-primary inline-flex items-center justify-center gap-2"
                          >
                            <ExternalLink className="w-4 h-4" />
                            <span>Transferir al DS-160</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* PESTAÑA 2: CAPA DE CORRESPONDENCIA OFICIAL CEAC Y EXTENSIÓN CHROME FASE 1 */
                  <div className="space-y-6">
                    {/* Puente DOM sanitizado (sin tokens ni secretos) para que la extensión Chrome lea únicamente los 3 campos de Fase 1 */}
                    <div
                      id="visafacil-extension-bridge"
                      data-phase1-payload={JSON.stringify(phase1Payload)}
                      className="hidden"
                      aria-hidden="true"
                    />

                    {/* Panel interactivo de Transferencia Fase 1 al DS-160 */}
                    <div className="p-6 rounded-xl bg-white border-2 border-brand shadow-card space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-4">
                        <div>
                          <span className="text-xs font-extrabold uppercase tracking-wider text-brand">
                            Integración con Extensión de Chrome (Fase 1 · 3 campos verificados)
                          </span>
                          <h2 className="text-lg font-extrabold text-navy mt-0.5">
                            Transferir tus datos al formulario DS-160
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={handlePrepareTransferToDs160}
                          disabled={transferTicketLoading}
                          className="bg-brand hover:bg-brand-hover text-white font-bold text-sm px-5 py-3 rounded-control shadow-primary inline-flex items-center gap-2 shrink-0"
                        >
                          <RefreshCw className={`w-4 h-4 ${transferTicketLoading ? 'animate-spin' : ''}`} />
                          <span>Transferir al DS-160</span>
                        </button>
                      </div>

                      {/* Vista previa de los 3 campos de Fase 1 */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="p-3.5 rounded-xl bg-brand-subtle border border-brand-border">
                          <div className="text-[11px] font-bold text-muted uppercase">
                            1. Nombre y apellidos (CEAC)
                          </div>
                          <div className="text-xs font-extrabold text-navy mt-1">
                            Apellidos: <span className="text-brand">{phase1Payload.summary.surname || 'Pendiente'}</span>
                          </div>
                          <div className="text-xs font-extrabold text-navy">
                            Nombres: <span className="text-brand">{phase1Payload.summary.givenNames || 'Pendiente'}</span>
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-brand-subtle border border-brand-border">
                          <div className="text-[11px] font-bold text-muted uppercase">
                            2. Fecha de nacimiento (Día/Mes/Año)
                          </div>
                          <div className="text-sm font-extrabold text-brand mt-1">
                            {phase1Payload.summary.birthDateFormatted || 'Pendiente'}
                          </div>
                          <div className="text-[11px] text-muted">
                            Controles: ddlDOBDay, ddlDOBMonth, tbxDOBYear
                          </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-brand-subtle border border-brand-border">
                          <div className="text-[11px] font-bold text-muted uppercase">
                            3. Número de pasaporte
                          </div>
                          <div className="text-sm font-extrabold text-brand mt-1 font-mono">
                            {phase1Payload.summary.passportNumber || 'Pendiente'}
                          </div>
                          <div className="text-[11px] text-muted">
                            Control: tbxPPT_NUM (conserva ceros iniciales)
                          </div>
                        </div>
                      </div>

                      {/* Instrucciones paso a paso cuando el usuario pulsa Transferir al DS-160 */}
                      {transferModalOpen && (
                        <div className="p-4 rounded-xl bg-slate-50 border border-line space-y-3 text-xs sm:text-sm">
                          <div className="font-extrabold text-navy">
                            ¿Cómo completar la transferencia paso a paso?
                          </div>
                          <ol className="list-decimal list-inside space-y-1.5 text-slate-700">
                            <li>
                              <strong>Activa la extensión de Chrome de VisaFácil</strong> (o copia el código efímero de un solo uso de abajo).
                              {extensionStagedOk && (
                                <span className="ml-2 inline-flex items-center gap-1 text-xs font-bold text-success bg-success-light px-2 py-0.5 rounded">
                                  ✓ Datos recibidos por la extensión Chrome
                                </span>
                              )}
                            </li>
                            <li>
                              <strong>Abre el formulario oficial DS-160</strong> en{' '}
                              <code className="text-navy font-bold">ceac.state.gov/genniv/</code>, supera el CAPTCHA manualmente e ingresa a la sección <em>Personal Information 1</em> o <em>Passport Information</em> (o abre primero nuestro{' '}
                              <Link to="/simulador-ceac" className="text-brand font-extrabold underline">
                                Entorno de Pruebas Local DS-160 con datos ficticios
                              </Link>{' '}
                              para ensayar sin riesgo).
                            </li>
                            <li>
                              <strong>Abre el icono de la extensión VisaFácil</strong>, revisa la vista previa de tus datos, marca la casilla de confirmación y pulsa <strong>«Confirmar y transferir a esta página»</strong>.
                            </li>
                            <li>
                              <strong>Revisa los campos completados:</strong> La extensión solo rellenará los controles verificados en esa pantalla y te indicará cuáles requieren intervención manual. Nunca enviará ni firmará la solicitud por ti.
                            </li>
                          </ol>

                          {transferTicketCode && (
                            <div className="p-3 rounded-lg bg-white border border-brand-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div>
                                <span className="text-xs font-bold text-muted block">
                                  Código efímero de un solo uso (expira en 10 min, no expone tu sesión):
                                </span>
                                <code className="text-base font-black text-brand tracking-wider">
                                  {transferTicketCode}
                                </code>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleCopyText('ticket', transferTicketCode)}
                                className="border border-line bg-slate-50 hover:bg-slate-100 text-navy font-bold text-xs px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 shrink-0"
                              >
                                <Copy className="w-3.5 h-3.5 text-brand" />
                                <span>{copiedId === 'ticket' ? '¡Código copiado!' : 'Copiar código'}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <Link
                          to="/simulador-ceac"
                          className="bg-navy hover:bg-slate-800 text-white font-bold text-xs sm:text-sm px-4 py-3 rounded-control inline-flex items-center gap-2"
                        >
                          <span>Probar transferencia en Simulador Local DS-160 (Datos ficticios)</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                        <a
                          href="https://ceac.state.gov/genniv/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-brand hover:bg-brand-hover text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-control shadow-primary inline-flex items-center gap-2"
                        >
                          <span>Abrir sitio oficial DS-160 (CEAC)</span>
                          <ExternalLink className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDownloadCeacJson(ceacBundle)}
                          className="bg-white border border-line hover:bg-slate-50 text-navy font-bold text-xs sm:text-sm px-4 py-3 rounded-control inline-flex items-center gap-2"
                        >
                          <Download className="w-4 h-4 text-brand" />
                          <span>Descargar paquete (.JSON)</span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {ceacBundle.items.map((item) => (
                        <div
                          key={item.internalFieldId}
                          className="border border-line rounded-xl p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1 min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[11px] font-extrabold uppercase bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                                {item.officialSectionEn}
                              </span>
                              <code className="text-[11px] text-muted bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200">
                                {item.ceacSelectorId}
                              </code>
                              {item.verifiedStatus === 'DOCUMENTED_LIMITATION' && (
                                <span className="text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded">
                                  Alcance con nota oficial
                                </span>
                              )}
                            </div>
                            <div className="text-xs font-bold text-muted">
                              {item.labelEs} → <span className="text-navy">{item.officialQuestionEn}</span>
                            </div>
                            <div className="text-sm font-extrabold text-brand break-all">
                              {item.transformedCeacValue || (
                                <span className="text-warning">Pendiente de completar</span>
                              )}
                            </div>
                            {item.limitationNote && (
                              <div className="text-[11px] text-amber-800 bg-amber-50/70 p-2 rounded mt-1">
                                Nota: {item.limitationNote}
                              </div>
                            )}
                          </div>

                          {item.transformedCeacValue && (
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyText(item.internalFieldId, item.transformedCeacValue)
                              }
                              className="border border-line bg-slate-50 hover:bg-slate-100 text-navy font-bold text-xs px-3.5 py-2 rounded-lg inline-flex items-center gap-1.5 shrink-0"
                            >
                              <Copy className="w-3.5 h-3.5 text-brand" />
                              <span>
                                {copiedId === item.internalFieldId ? '¡Copiado!' : 'Copiar valor CEAC'}
                              </span>
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Barra inferior de acciones del paso */}
            <div className="mt-9 pt-6 border-t border-line flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => {
                  if (currentStepIdx > 0) {
                    goToStep(currentStepIdx - 1);
                  }
                }}
                disabled={currentStepIdx === 0}
                enterKeyHint="previous"
                className={`text-sm font-bold inline-flex items-center gap-1.5 px-4 py-3 rounded-control ${
                  currentStepIdx === 0
                    ? 'invisible'
                    : 'text-muted hover:text-navy hover:bg-slate-100'
                }`}
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Atrás</span>
              </button>

              <span className="text-xs text-muted hidden sm:inline">
                {saveState === 'SAVING'
                  ? 'Guardando cambios en el servidor...'
                  : saveState === 'SAVED'
                  ? 'Progreso guardado en el servidor'
                  : 'Tus cambios se guardan automáticamente'}
              </span>

              {!isReviewStep ? (
                <button
                  type="button"
                  onClick={() => goToStep(currentStepIdx + 1)}
                  enterKeyHint="next"
                  className="bg-brand hover:bg-brand-hover text-white font-bold text-sm px-6 py-3.5 rounded-control shadow-primary inline-flex items-center gap-2"
                >
                  <span>Siguiente sección</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <Link
                  to={appMeta.agencyId ? '/agencia' : '/panel'}
                  className="bg-navy hover:bg-slate-800 text-white font-bold text-sm px-6 py-3.5 rounded-control inline-flex items-center gap-2"
                >
                  <span>Finalizar y volver al panel</span>
                </Link>
              )}
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}

interface QuestionFieldControlProps {
  question: QuestionDefinition;
  value: string;
  issue: ValidationIssue | null;
  isHelpOpen: boolean;
  onToggleHelp: () => void;
  onChange: (value: string) => void;
  onBlur: () => void;
}

function QuestionFieldControl({
  question,
  value,
  issue,
  isHelpOpen,
  onToggleHelp,
  onChange,
  onBlur,
}: QuestionFieldControlProps) {
  const hintId = `${question.id}-hint`;
  const errorId = `${question.id}-error`;

  // Construimos aria-describedby referenciando el error únicamente cuando está visible
  const describedByParts: string[] = [];
  if (question.helperText) describedByParts.push(hintId);
  if (issue) describedByParts.push(errorId);
  const ariaDescribedBy = describedByParts.length > 0 ? describedByParts.join(' ') : undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${question.fullWidth || question.type === 'yes_no' ? 'md:col-span-2' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <label htmlFor={question.id} className="text-sm font-bold text-slate-800 leading-snug">
          {question.label}{' '}
          {question.required && (
            <span aria-hidden="true" className="text-danger font-extrabold">
              *
            </span>
          )}
        </label>

        {question.contextualExplanation && (
          <button
            type="button"
            onClick={onToggleHelp}
            aria-expanded={isHelpOpen}
            className="text-xs font-bold text-brand hover:underline inline-flex items-center gap-1 shrink-0"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{isHelpOpen ? 'Ocultar explicación' : '¿Qué significa?'}</span>
          </button>
        )}
      </div>

      {/* Instrucciones de formato colocadas arriba del campo para que el teclado móvil o autocompletado no las cubran */}
      {question.helperText && (
        <span id={hintId} className="text-xs text-muted">
          {question.helperText}
        </span>
      )}

      {(isHelpOpen || question.stepId.includes('othernames') || question.stepId.includes('security')) &&
        question.contextualExplanation && (
          <div className="p-3.5 rounded-xl bg-brand-subtle border border-brand-border text-xs text-slate-700 leading-relaxed mb-1">
            <strong className="text-navy block mb-0.5">Explicación contextual:</strong>
            {question.contextualExplanation}
          </div>
        )}

      {/* Control según tipo de campo */}
      {question.type === 'repeatable_group' ? (
        (() => {
          const items = parseRepeatableItems(value);
          const subFields = question.repeatableFields || [];
          const maxItems = question.repeatableMaxItems ?? 4;

          const updateItem = (idx: number, key: string, nextVal: string) => {
            const next = items.map((item, i) => (i === idx ? { ...item, [key]: nextVal } : item));
            onChange(serializeRepeatableItems(next));
          };

          const addItem = () => {
            if (items.length >= maxItems) return;
            const empty: Record<string, string> = {};
            for (const sf of subFields) empty[sf.key] = '';
            onChange(serializeRepeatableItems([...items, empty]));
          };

          const removeItem = (idx: number) => {
            const next = items.filter((_, i) => i !== idx);
            onChange(serializeRepeatableItems(next));
          };

          return (
            <div className="space-y-3 pt-1">
              {items.map((item, idx) => (
                <div
                  key={`${question.id}-item-${idx}`}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-2">
                    <span className="text-xs font-extrabold text-navy">
                      {question.repeatableItemLabel || 'Registro adicional'} #{idx + 2}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-danger hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Eliminar</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {subFields.map((sf) => {
                      const fieldVal = item[sf.key] || '';
                      const inputId = `${question.id}-${idx}-${sf.key}`;
                      return (
                        <div
                          key={sf.key}
                          className={`flex flex-col gap-1 ${sf.fullWidth ? 'md:col-span-2' : ''}`}
                        >
                          <label htmlFor={inputId} className="text-xs font-bold text-slate-700">
                            {sf.label}
                          </label>
                          {sf.type === 'select' ? (
                            <select
                              id={inputId}
                              value={fieldVal}
                              onChange={(e) => updateItem(idx, sf.key, e.target.value)}
                              onBlur={onBlur}
                              className="w-full border border-slate-300 rounded-control px-3 py-2 bg-white text-sm text-ink"
                            >
                              <option value="">Selecciona una opción...</option>
                              {sf.options?.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          ) : sf.type === 'textarea' ? (
                            <textarea
                              id={inputId}
                              rows={2}
                              value={fieldVal}
                              placeholder={sf.placeholder || ''}
                              onChange={(e) => updateItem(idx, sf.key, e.target.value)}
                              onBlur={onBlur}
                              className="w-full border border-slate-300 rounded-control px-3 py-2 bg-white text-sm text-ink"
                            />
                          ) : (
                            <input
                              id={inputId}
                              type={sf.type === 'date' ? 'date' : 'text'}
                              value={fieldVal}
                              placeholder={sf.placeholder || ''}
                              onChange={(e) => updateItem(idx, sf.key, e.target.value)}
                              onBlur={onBlur}
                              className="w-full border border-slate-300 rounded-control px-3 py-2 bg-white text-sm text-ink"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              {items.length < maxItems && (
                <button
                  type="button"
                  onClick={addItem}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-control border border-dashed border-brand text-brand bg-brand-subtle hover:bg-brand-light text-xs font-extrabold transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>{question.repeatableAddLabel || '+ Agregar otro registro'}</span>
                </button>
              )}
            </div>
          );
        })()
      ) : question.type === 'select' ? (
        <select
          id={question.id}
          name={question.id}
          required={question.required}
          value={value}
          aria-invalid={issue ? 'true' : 'false'}
          aria-describedby={ariaDescribedBy}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className="w-full border border-slate-300 rounded-control px-3.5 py-2.5 bg-white text-ink"
        >
          <option value="">Selecciona una opción...</option>
          {question.options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : question.type === 'yes_no' ? (
        /* Botones de radio claros para opciones binarias Sí / No (2 opciones mutuamente excluyentes) */
        <div
          role="radiogroup"
          aria-labelledby={question.id}
          className="grid grid-cols-2 sm:max-w-xs gap-3 pt-1"
        >
          {[
            { val: 'NO', label: 'No' },
            { val: 'SI', label: 'Sí' },
          ].map((choice) => {
            const active = value === choice.val;
            return (
              <label
                key={choice.val}
                className={`flex items-center justify-center gap-2.5 px-4 py-3 rounded-control border font-bold text-sm cursor-pointer transition-colors ${
                  active
                    ? 'border-brand bg-brand-light text-brand'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name={question.id}
                  value={choice.val}
                  checked={active}
                  onChange={() => {
                    onChange(choice.val);
                    onBlur();
                  }}
                  className="accent-brand"
                />
                <span>{choice.label}</span>
              </label>
            );
          })}
        </div>
      ) : question.type === 'radio' ? (
        <div role="radiogroup" className="grid grid-cols-2 gap-3 pt-1">
          {question.options?.map((opt) => {
            const active = value === opt.value;
            return (
              <label
                key={opt.value}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-control border font-bold text-sm cursor-pointer ${
                  active
                    ? 'border-brand bg-brand-light text-brand'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name={question.id}
                  value={opt.value}
                  checked={active}
                  onChange={() => {
                    onChange(opt.value);
                    onBlur();
                  }}
                  className="accent-brand"
                />
                <span>{opt.label}</span>
              </label>
            );
          })}
        </div>
      ) : question.type === 'textarea' || question.type === 'address' ? (
        <textarea
          id={question.id}
          name={question.id}
          rows={question.type === 'address' ? 2 : 3}
          required={question.required}
          value={value}
          placeholder={question.placeholder || ''}
          aria-invalid={issue ? 'true' : 'false'}
          aria-describedby={ariaDescribedBy}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className="w-full border border-slate-300 rounded-control px-3.5 py-2.5 bg-white text-ink"
        />
      ) : (
        <input
          id={question.id}
          name={question.id}
          type={
            question.type === 'date'
              ? 'date'
              : question.type === 'email'
              ? 'email'
              : question.type === 'phone'
              ? 'tel'
              : 'text'
          }
          inputMode={question.type === 'phone' ? 'tel' : undefined}
          autoCorrect={
            ['passport', 'email', 'phone'].includes(question.type) ? 'off' : undefined
          }
          autoCapitalize={question.type === 'email' ? 'none' : undefined}
          spellCheck={
            ['passport', 'email', 'phone'].includes(question.type) ? false : undefined
          }
          required={question.required}
          value={value}
          placeholder={question.placeholder || ''}
          aria-invalid={issue ? 'true' : 'false'}
          aria-describedby={ariaDescribedBy}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className="w-full border border-slate-300 rounded-control px-3.5 py-2.5 bg-white text-ink"
        />
      )}

      {issue && (
        <div
          id={errorId}
          className="text-xs font-bold text-danger flex items-center gap-1.5 mt-0.5"
        >
          <span role="img" aria-label="Error">
            ❌
          </span>
          <span>{issue.message}</span>
        </div>
      )}
    </div>
  );
}
