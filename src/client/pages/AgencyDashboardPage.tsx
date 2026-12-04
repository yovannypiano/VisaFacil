import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  Plus,
  Users,
  Search,
  Filter,
  Archive,
  History,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  UserPlus,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { UI_STRINGS_ES } from '../../shared/i18n';
import { AppShell } from '../components/AppShell';

const ALLOWED_AGENCY_STATUSES = [
  'NUEVO',
  'EN_PREPARACION',
  'PENDIENTE_DE_INFORMACION',
  'EN_REVISION',
  'LISTO_PARA_SITIO_OFICIAL',
  'ARCHIVADO',
];

export function AgencyDashboardPage() {
  const { memberships, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [selectedAgencyId, setSelectedAgencyId] = useState<string>(
    memberships[0]?.agencyId || ''
  );
  const [agencyData, setAgencyData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filtros de búsqueda de expedientes
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('TODOS');
  const [onlyIncomplete, setOnlyIncomplete] = useState(false);

  // Pestañas del panel de agencia
  const [activeTab, setActiveTab] = useState<'EXPEDIENTES' | 'EQUIPO' | 'HISTORIAL'>('EXPEDIENTES');

  // Formulario para crear agencia si aún no tiene una
  const [newAgencyName, setNewAgencyName] = useState('');
  const [newAgencyEmail, setNewAgencyEmail] = useState('');
  const [newAgencyTaxId, setNewAgencyTaxId] = useState('');

  // Formulario para crear expediente de cliente
  const [showNewClientForm, setShowNewClientForm] = useState(false);
  const [clientFullName, setClientFullName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [visaCategory, setVisaCategory] = useState('B1/B2');
  const [clientAuthorized, setClientAuthorized] = useState(true);

  // Formulario para invitar empleado
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<'ADMIN' | 'AGENT' | 'REVIEWER'>('AGENT');

  // Formulario de observación rápida en expediente
  const [noteAppId, setNoteAppId] = useState<string | null>(null);
  const [noteContent, setNoteContent] = useState('');

  useEffect(() => {
    if (memberships.length > 0 && !selectedAgencyId) {
      setSelectedAgencyId(memberships[0].agencyId);
    }
  }, [memberships, selectedAgencyId]);

  const loadAgencyDetails = async () => {
    if (!selectedAgencyId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set('search', searchQuery.trim());
      if (statusFilter !== 'TODOS') params.set('status', statusFilter);
      if (onlyIncomplete) params.set('incomplete', 'true');

      const res = await apiRequest(`/api/agencies/${selectedAgencyId}?${params.toString()}`);
      setAgencyData(res);
    } catch (err: any) {
      setErrorMsg(err.message || 'No se pudo cargar la información de la agencia.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAgencyDetails();
  }, [selectedAgencyId, statusFilter, onlyIncomplete]);

  const handleCreateAgency = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      const res = await apiRequest('/api/agencies', {
        method: 'POST',
        body: JSON.stringify({
          name: newAgencyName,
          contactEmail: newAgencyEmail,
          taxId: newAgencyTaxId || undefined,
        }),
      });
      await refreshProfile();
      setSelectedAgencyId(res.agency.id);
      setSuccessMsg(`Agencia «${res.agency.name}» creada correctamente.`);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error al crear la agencia.');
    }
  };

  const handleCreateClientApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAgencyId) return;
    setErrorMsg(null);
    try {
      const res = await apiRequest('/api/applications', {
        method: 'POST',
        body: JSON.stringify({
          agencyId: selectedAgencyId,
          clientFullName,
          clientEmail,
          clientPhone,
          visaCategory,
          clientAuthorized,
          title: `Expediente DS-160 — ${clientFullName}`,
        }),
      });
      setShowNewClientForm(false);
      setClientFullName('');
      setClientEmail('');
      setClientPhone('');
      setSuccessMsg(`Expediente creado para ${clientFullName}.`);
      await loadAgencyDetails();
      navigate(`/asistente/${res.application.id}`);
    } catch (err: any) {
      setErrorMsg(err.message || 'No se pudo crear el expediente del cliente.');
    }
  };

  const handleStatusChange = async (appId: string, newStatus: string) => {
    setErrorMsg(null);
    try {
      await apiRequest(`/api/applications/${appId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      setSuccessMsg(`Estado actualizado a «${UI_STRINGS_ES.statuses[newStatus]}».`);
      await loadAgencyDetails();
    } catch (err: any) {
      setErrorMsg(err.message || 'No se pudo cambiar el estado.');
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteAppId || !noteContent.trim()) return;
    try {
      await apiRequest(`/api/applications/${noteAppId}/notes`, {
        method: 'POST',
        body: JSON.stringify({ content: noteContent.trim(), isInternal: true }),
      });
      setNoteContent('');
      setNoteAppId(null);
      setSuccessMsg('Observación registrada en el expediente.');
      await loadAgencyDetails();
    } catch (err: any) {
      setErrorMsg(err.message || 'No se pudo registrar la observación.');
    }
  };

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAgencyId) return;
    setErrorMsg(null);
    try {
      const res = await apiRequest(`/api/agencies/${selectedAgencyId}/invitations`, {
        method: 'POST',
        body: JSON.stringify({
          email: inviteEmail,
          fullName: inviteName,
          role: inviteRole,
        }),
      });
      setInviteEmail('');
      setInviteName('');
      setSuccessMsg(res.message);
      await loadAgencyDetails();
    } catch (err: any) {
      setErrorMsg(err.message || 'No se pudo invitar al empleado.');
    }
  };

  const handleRoleUpdate = async (memberId: string, newRole: string) => {
    if (!selectedAgencyId) return;
    try {
      await apiRequest(`/api/agencies/${selectedAgencyId}/members/${memberId}`, {
        method: 'PATCH',
        body: JSON.stringify({ role: newRole }),
      });
      setSuccessMsg('Rol de colaborador actualizado.');
      await loadAgencyDetails();
    } catch (err: any) {
      setErrorMsg(err.message || 'No tienes permisos para cambiar este rol.');
    }
  };

  // Si el usuario aún no pertenece a ninguna agencia, ofrecemos crear una agencia
  if (memberships.length === 0 && !selectedAgencyId) {
    return (
      <AppShell>
        <div className="max-w-xl mx-auto bg-white border border-line rounded-card shadow-card p-6 sm:p-9 space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-brand-light text-brand grid place-items-center">
            <Building2 className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-navy">
            Configura tu agencia en VisaFácil
          </h1>
          <p className="text-sm text-muted">
            Crea un espacio aislado para tu agencia de viajes o gestoría, invita a tu equipo y organiza los expedientes DS-160 de tus clientes.
          </p>

          {errorMsg && (
            <div role="alert" className="p-3.5 rounded-control bg-danger-light text-danger text-sm font-bold">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleCreateAgency} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="ag-name" className="block text-sm font-bold text-slate-700">
                Nombre comercial de la agencia *
              </label>
              <input
                id="ag-name"
                type="text"
                required
                value={newAgencyName}
                onChange={(e) => setNewAgencyName(e.target.value)}
                placeholder="Ej. Consultoría y Viajes Globales"
                className="w-full border border-slate-300 rounded-control px-3.5 py-2.5"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ag-email" className="block text-sm font-bold text-slate-700">
                Correo electrónico corporativo *
              </label>
              <input
                id="ag-email"
                type="email"
                required
                value={newAgencyEmail}
                onChange={(e) => setNewAgencyEmail(e.target.value)}
                placeholder="contacto@tuagencia.com"
                className="w-full border border-slate-300 rounded-control px-3.5 py-2.5"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="ag-tax" className="block text-sm font-bold text-slate-700">
                Identificación fiscal (RFC / NIT / CIF — Opcional)
              </label>
              <input
                id="ag-tax"
                type="text"
                value={newAgencyTaxId}
                onChange={(e) => setNewAgencyTaxId(e.target.value)}
                placeholder="Opcional"
                className="w-full border border-slate-300 rounded-control px-3.5 py-2.5"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-brand hover:bg-brand-hover text-white font-bold py-3 rounded-control shadow-primary"
            >
              Crear agencia ahora
            </button>
          </form>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Encabezado de la agencia */}
        <section className="bg-white border border-line rounded-card shadow-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <span className="text-xs font-extrabold uppercase tracking-wider text-brand">
                Panel para agencias y gestores
              </span>
              {agencyData?.currentUserRole && (
                <span className="text-xs font-bold bg-brand-light text-brand px-2.5 py-0.5 rounded-full">
                  Rol: {UI_STRINGS_ES.roles[agencyData.currentUserRole] || agencyData.currentUserRole}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy tracking-tight">
              {agencyData?.agency?.name || 'Mi Agencia'}
            </h1>
            <p className="text-xs sm:text-sm text-muted mt-1">
              Aislamiento estricto activo · Política de conservación de archivo: {agencyData?.agency?.retentionDays || 365} días.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {memberships.length > 1 && (
              <select
                aria-label="Cambiar de agencia"
                value={selectedAgencyId}
                onChange={(e) => setSelectedAgencyId(e.target.value)}
                className="border border-line rounded-control px-3 py-2.5 text-sm font-bold text-navy bg-slate-50"
              >
                {memberships.map((m) => (
                  <option key={m.agencyId} value={m.agencyId}>
                    {m.agency.name}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={() => setShowNewClientForm(!showNewClientForm)}
              className="bg-brand hover:bg-brand-hover text-white font-bold text-sm px-5 py-3 rounded-control shadow-primary inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo expediente de cliente</span>
            </button>
          </div>
        </section>

        {errorMsg && (
          <div role="alert" className="p-4 rounded-control bg-danger-light border border-danger-border text-danger text-sm font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div role="status" className="p-4 rounded-control bg-success-light border border-success-border text-success text-sm font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Formulario desplegable para crear expediente de cliente */}
        {showNewClientForm && (
          <section className="bg-white border border-brand-border rounded-card shadow-card p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-navy">
                Crear nuevo expediente de cliente
              </h2>
              <button
                type="button"
                onClick={() => setShowNewClientForm(false)}
                className="text-xs font-bold text-muted hover:text-navy"
              >
                Cancelar
              </button>
            </div>

            <form onSubmit={handleCreateClientApplication} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label htmlFor="cl-name" className="block text-xs font-bold text-slate-700">
                  Nombre completo del cliente *
                </label>
                <input
                  id="cl-name"
                  type="text"
                  required
                  value={clientFullName}
                  onChange={(e) => setClientFullName(e.target.value)}
                  placeholder="Ej. Laura Méndez Soto"
                  className="w-full border border-slate-300 rounded-control px-3 py-2 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="cl-email" className="block text-xs font-bold text-slate-700">
                  Correo del cliente
                </label>
                <input
                  id="cl-email"
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="cliente@correo.com"
                  className="w-full border border-slate-300 rounded-control px-3 py-2 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="cl-phone" className="block text-xs font-bold text-slate-700">
                  Teléfono del cliente
                </label>
                <input
                  id="cl-phone"
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="+52 55 1234 5678"
                  className="w-full border border-slate-300 rounded-control px-3 py-2 text-sm"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="cl-cat" className="block text-xs font-bold text-slate-700">
                  Categoría de visa
                </label>
                <select
                  id="cl-cat"
                  value={visaCategory}
                  onChange={(e) => setVisaCategory(e.target.value)}
                  className="w-full border border-slate-300 rounded-control px-3 py-2 text-sm bg-white"
                >
                  <option value="B1/B2">Turismo / Negocios (B1/B2)</option>
                  <option value="B2">Turismo / Médico (B2)</option>
                  <option value="F1">Estudiante (F1)</option>
                </select>
              </div>

              <div className="sm:col-span-2 lg:col-span-3 flex items-center gap-2.5 pt-1">
                <input
                  id="cl-auth"
                  type="checkbox"
                  checked={clientAuthorized}
                  onChange={(e) => setClientAuthorized(e.target.checked)}
                  className="accent-brand w-4 h-4"
                />
                <label htmlFor="cl-auth" className="text-xs text-slate-700 font-medium">
                  El cliente ha otorgado su autorización expresa para que la agencia recopile y revise su información para el formulario DS-160.
                </label>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="w-full bg-brand hover:bg-brand-hover text-white font-bold text-sm px-5 py-2.5 rounded-control"
                >
                  Crear y abrir asistente
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Navegación de secciones del panel de agencia */}
        <div className="flex flex-wrap gap-2 border-b border-line pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('EXPEDIENTES')}
            className={`px-4 py-2.5 rounded-control text-sm font-bold inline-flex items-center gap-2 ${
              activeTab === 'EXPEDIENTES'
                ? 'bg-brand text-white shadow-primary'
                : 'bg-white border border-line text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Expedientes de clientes ({agencyData?.applications?.length || 0})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('EQUIPO')}
            className={`px-4 py-2.5 rounded-control text-sm font-bold inline-flex items-center gap-2 ${
              activeTab === 'EQUIPO'
                ? 'bg-brand text-white shadow-primary'
                : 'bg-white border border-line text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Equipo y permisos ({agencyData?.members?.length || 0})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('HISTORIAL')}
            className={`px-4 py-2.5 rounded-control text-sm font-bold inline-flex items-center gap-2 ${
              activeTab === 'HISTORIAL'
                ? 'bg-brand text-white shadow-primary'
                : 'bg-white border border-line text-slate-700 hover:bg-slate-50'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Historial de acciones</span>
          </button>
        </div>

        {/* PESTAÑA 1: EXPEDIENTES CON BÚSQUEDA, FILTRO POR ESTADO E IDENTIFICACIÓN DE INCOMPLETOS */}
        {activeTab === 'EXPEDIENTES' && (
          <section className="bg-white border border-line rounded-card shadow-card p-6 space-y-5">
            {/* Controles de búsqueda y filtrado envueltos en elemento semántico <search> */}
            <search>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  loadAgencyDetails();
                }}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
              >
                <div className="md:col-span-5 space-y-1">
                  <label htmlFor="ag-search" className="block text-xs font-bold text-slate-700">
                    Buscar por nombre, código o correo
                  </label>
                  <div className="relative">
                    <input
                      id="ag-search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Ej. Javier Ramírez o VF-2026..."
                      className="w-full border border-slate-300 rounded-control pl-9 pr-3 py-2 text-sm"
                    />
                    <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                <div className="md:col-span-4 space-y-1">
                  <label htmlFor="ag-status-filter" className="block text-xs font-bold text-slate-700">
                    Filtrar por estado
                  </label>
                  <select
                    id="ag-status-filter"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full border border-slate-300 rounded-control px-3 py-2 text-sm bg-white"
                  >
                    <option value="TODOS">Todos los estados</option>
                    {ALLOWED_AGENCY_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {UI_STRINGS_ES.statuses[st]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-3 flex items-center justify-between gap-2 pb-1">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={onlyIncomplete}
                      onChange={(e) => setOnlyIncomplete(e.target.checked)}
                      className="accent-brand w-4 h-4"
                    />
                    <span>Solo solicitudes incompletas</span>
                  </label>
                  <button
                    type="submit"
                    className="bg-slate-100 hover:bg-slate-200 text-navy font-bold text-xs px-3.5 py-2.5 rounded-control inline-flex items-center gap-1"
                  >
                    <Filter className="w-3.5 h-3.5" />
                    <span>Buscar</span>
                  </button>
                </div>
              </form>
            </search>

            {/* Tabla responsiva con container queries y encabezados semánticos (modern-web-guidance: responsive-table) */}
            {loading ? (
              <div className="py-10 text-center text-sm text-muted">
                Cargando expedientes...
              </div>
            ) : !agencyData?.applications || agencyData.applications.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted">
                No se encontraron expedientes con los filtros seleccionados.
              </div>
            ) : (
              <div
                tabIndex={0}
                role="region"
                aria-labelledby="agency-applications-caption"
                className="table-wrapper"
              >
                <table className="responsive-agency-table text-left text-sm">
                  <caption id="agency-applications-caption" className="visually-hidden">
                    Directorio de expedientes DS-160 de clientes de la agencia
                  </caption>
                  <thead>
                    <tr className="border-b border-line bg-slate-50 text-xs font-extrabold uppercase text-slate-500">
                      <th className="py-3 px-4">Cliente / Código</th>
                      <th className="py-3 px-4">Estado del expediente</th>
                      <th className="py-3 px-4">Completitud y alertas</th>
                      <th className="py-3 px-4">Última modificación</th>
                      <th className="py-3 px-4 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {agencyData.applications.map((app: any) => (
                      <tr key={app.id} className="hover:bg-slate-50/70">
                        <th scope="row" className="py-4 px-4 font-bold text-navy">
                          <div className="text-xs font-extrabold text-brand">{app.code}</div>
                          <div className="text-sm font-extrabold">{app.clientFullName}</div>
                          {app.clientEmail && (
                            <div className="text-xs font-normal text-muted">{app.clientEmail}</div>
                          )}
                        </th>

                        <td data-label="Estado" className="py-4 px-4">
                          <select
                            aria-label={`Cambiar estado de ${app.clientFullName}`}
                            value={app.status}
                            onChange={(e) => handleStatusChange(app.id, e.target.value)}
                            className="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-navy bg-white"
                          >
                            {ALLOWED_AGENCY_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {UI_STRINGS_ES.statuses[st]}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td data-label="Progreso" className="py-4 px-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs font-bold">
                              <span className="text-navy">{app.completionPercent} %</span>
                              {app.isIncomplete ? (
                                <span className="bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded text-[11px]">
                                  Incompleta ({app.missingRequiredCount} pendientes)
                                </span>
                              ) : (
                                <span className="bg-success-light text-success border border-success-border px-2 py-0.5 rounded text-[11px]">
                                  Completa
                                </span>
                              )}
                            </div>
                            <div className="w-36 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-brand rounded-full"
                                style={{ width: `${app.completionPercent}%` }}
                              />
                            </div>
                          </div>
                        </td>

                        <td data-label="Actualizado" className="py-4 px-4 text-xs text-muted">
                          {new Date(app.updatedAt).toLocaleDateString('es-ES', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </td>

                        <td data-label="Acciones" className="py-4 px-4 text-right">
                          <div className="inline-flex flex-wrap items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setNoteAppId(noteAppId === app.id ? null : app.id)}
                              title="Registrar observación interna"
                              className="border border-line bg-white hover:bg-slate-50 text-navy text-xs font-bold px-2.5 py-2 rounded-lg inline-flex items-center gap-1"
                            >
                              <MessageSquare className="w-3.5 h-3.5 text-brand" />
                              <span>{app.notesCount || 0}</span>
                            </button>

                            {app.status !== 'ARCHIVADO' && (
                              <button
                                type="button"
                                onClick={() => handleStatusChange(app.id, 'ARCHIVADO')}
                                title="Archivar según política de conservación"
                                className="border border-line bg-white hover:bg-slate-50 text-muted hover:text-navy text-xs font-bold px-2.5 py-2 rounded-lg inline-flex items-center gap-1"
                              >
                                <Archive className="w-3.5 h-3.5" />
                              </button>
                            )}

                            <Link
                              to={`/asistente/${app.id}`}
                              className="bg-brand hover:bg-brand-hover text-white text-xs font-bold px-3.5 py-2 rounded-lg inline-flex items-center gap-1"
                            >
                              <span>Revisar</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Cuadro para añadir observación a un expediente seleccionado */}
            {noteAppId && (
              <form
                onSubmit={handleAddNote}
                className="p-4 rounded-xl bg-brand-subtle border border-brand-border space-y-3"
              >
                <div className="flex items-center justify-between">
                  <label htmlFor="note-input" className="text-xs font-extrabold text-navy">
                    Registrar observación en el expediente seleccionado
                  </label>
                  <button
                    type="button"
                    onClick={() => setNoteAppId(null)}
                    className="text-xs text-muted hover:text-navy font-bold"
                  >
                    Cerrar
                  </button>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    id="note-input"
                    type="text"
                    required
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    placeholder="Ej. Pendiente confirmar fecha exacta de expedición del pasaporte renovado..."
                    className="flex-1 border border-slate-300 rounded-control px-3.5 py-2 text-sm bg-white"
                  />
                  <button
                    type="submit"
                    className="bg-brand hover:bg-brand-hover text-white text-xs font-bold px-4 py-2.5 rounded-control shrink-0"
                  >
                    Guardar observación
                  </button>
                </div>
              </form>
            )}
          </section>
        )}

        {/* PESTAÑA 2: EQUIPO, INVITACIONES Y ROLES */}
        {activeTab === 'EQUIPO' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <section className="lg:col-span-7 bg-white border border-line rounded-card shadow-card p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-navy">
                Colaboradores activos en la agencia
              </h2>
              <div className="divide-y divide-line">
                {agencyData?.members?.map((m: any) => (
                  <div
                    key={m.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-extrabold text-navy">{m.user.fullName}</div>
                      <div className="text-xs text-muted">{m.user.email}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Rol de ${m.user.fullName}`}
                        value={m.role}
                        disabled={m.role === 'OWNER'}
                        onChange={(e) => handleRoleUpdate(m.id, e.target.value)}
                        className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs font-bold text-navy bg-white disabled:bg-slate-100"
                      >
                        <option value="OWNER">Titular (Owner)</option>
                        <option value="ADMIN">Administrador</option>
                        <option value="AGENT">Asesor / Gestor</option>
                        <option value="REVIEWER">Revisor de calidad</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="lg:col-span-5 bg-white border border-line rounded-card shadow-card p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-navy flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-brand" />
                <span>Invitar empleado a la agencia</span>
              </h2>
              <form onSubmit={handleInviteMember} className="space-y-4">
                <div className="space-y-1">
                  <label htmlFor="inv-name" className="block text-xs font-bold text-slate-700">
                    Nombre del colaborador *
                  </label>
                  <input
                    id="inv-name"
                    type="text"
                    required
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    placeholder="Ej. Roberto Sánchez"
                    className="w-full border border-slate-300 rounded-control px-3.5 py-2 text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="inv-email" className="block text-xs font-bold text-slate-700">
                    Correo electrónico *
                  </label>
                  <input
                    id="inv-email"
                    type="email"
                    required
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="colaborador@agencia.com"
                    className="w-full border border-slate-300 rounded-control px-3.5 py-2 text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="inv-role" className="block text-xs font-bold text-slate-700">
                    Rol y permisos *
                  </label>
                  <select
                    id="inv-role"
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value as any)}
                    className="w-full border border-slate-300 rounded-control px-3.5 py-2 text-sm bg-white"
                  >
                    <option value="AGENT">Asesor / Gestor (Crear y editar expedientes)</option>
                    <option value="REVIEWER">Revisor (Validar respuestas y observaciones)</option>
                    <option value="ADMIN">Administrador (Gestión total y equipo)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full bg-brand hover:bg-brand-hover text-white font-bold text-sm py-3 rounded-control shadow-primary"
                >
                  Invitar y asignar rol
                </button>
              </form>
            </section>
          </div>
        )}

        {/* PESTAÑA 3: HISTORIAL DE ACCIONES Y AUDITORÍA */}
        {activeTab === 'HISTORIAL' && (
          <section className="bg-white border border-line rounded-card shadow-card p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-navy">
              Historial de acciones de la agencia
            </h2>
            <div className="divide-y divide-line">
              {agencyData?.auditLogs?.map((log: any) => (
                <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="space-y-0.5">
                    <span className="font-extrabold text-navy">{log.action}</span>
                    <p className="text-slate-700">{log.details}</p>
                  </div>
                  <div className="text-muted shrink-0">
                    {log.actor?.fullName ? `${log.actor.fullName} · ` : ''}
                    {new Date(log.createdAt).toLocaleString('es-ES', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
