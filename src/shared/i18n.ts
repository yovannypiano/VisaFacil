export const UI_STRINGS_ES = {
  appName: 'VisaFácil',
  tagline: 'Prepara tu DS-160 paso a paso, sin complicaciones',
  welcomeTitle: 'Prepara tu DS-160 sin complicaciones',
  welcomeDescription:
    'Organiza tu información paso a paso, guarda tu progreso y revisa tus respuestas antes de continuar con el formulario oficial.',
  primaryCta: 'Comenzar mi solicitud',
  secondaryCta: 'Continuar mi solicitud',
  independentDisclaimer:
    'Aviso legal: VisaFácil es una plataforma privada e independiente de preparación y organización de información. No es un servicio gubernamental, no está afiliada al Gobierno ni al Departamento de Estado de los Estados Unidos y no garantiza la aprobación de ninguna visa.',
  autosave: {
    saving: 'Guardando...',
    saved: 'Guardado',
    error: 'Error al guardar. Revisa tu conexión.',
    conflict: 'Se detectó una modificación más reciente en otra sesión.',
    retry: 'Reintentar guardado',
  },
  statuses: {
    NUEVO: 'Nuevo',
    EN_PREPARACION: 'En preparación',
    PENDIENTE_DE_INFORMACION: 'Pendiente de información',
    EN_REVISION: 'En revisión',
    LISTO_PARA_SITIO_OFICIAL: 'Listo para revisar en el formulario oficial',
    ARCHIVADO: 'Archivado',
  } as Record<string, string>,
  roles: {
    OWNER: 'Titular de agencia',
    ADMIN: 'Administrador',
    AGENT: 'Asesor / Gestor',
    REVIEWER: 'Revisor de calidad',
  } as Record<string, string>,
};
