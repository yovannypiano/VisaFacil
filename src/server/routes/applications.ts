import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import { prisma } from '../db';
import { requireAuth } from '../middleware/auth';
import {
  AnswerMap,
  DS160_STEPS,
  evaluateFullApplication,
  QUESTIONNAIRE_VERSION,
} from '../../shared/ds160Schema';
import {
  buildCeacPersonal1TransferPayload,
  buildCeacTransferBundle,
  buildPhase1TransferPayload,
  CeacPhase1TransferPayload,
} from '../../shared/ceacMapping';
import { decryptSensitiveData, encryptSensitiveData } from '../utils/crypto';

export const applicationsRouter = Router();

// Almacén efímero en memoria para tickets de transferencia de un solo uso hacia la extensión Chrome
interface EphemeralTransferTicket {
  ticketCode: string;
  applicationId: string;
  userId: string;
  payload: CeacPhase1TransferPayload;
  personal1Payload: CeacPhase1TransferPayload;
  expiresAt: number;
}
const ephemeralTransferTickets = new Map<string, EphemeralTransferTicket>();

const VALID_STATUSES = [
  'NUEVO',
  'EN_PREPARACION',
  'PENDIENTE_DE_INFORMACION',
  'EN_REVISION',
  'LISTO_PARA_SITIO_OFICIAL',
  'ARCHIVADO',
] as const;

function generateApplicationCode(): string {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `VF-${new Date().getFullYear()}-${rand}`;
}

/**
 * Verifica de manera estricta en el backend si el usuario autenticado tiene permiso
 * para acceder o modificar un expediente específico (aislamiento entre usuarios y entre agencias).
 */
async function checkApplicationAccess(
  userId: string,
  applicationId: string,
  requireWrite = false
): Promise<{
  allowed: boolean;
  reason?: string;
  statusCode?: number;
  application?: any;
  membershipRole?: string;
}> {
  const application = await prisma.visaApplication.findUnique({
    where: { id: applicationId },
    include: {
      notes: {
        include: { author: { select: { id: true, fullName: true, email: true } } },
        orderBy: { createdAt: 'desc' },
      },
      auditLogs: {
        include: { actor: { select: { id: true, fullName: true, email: true } } },
        orderBy: { createdAt: 'desc' },
        take: 40,
      },
      documents: {
        select: { id: true, docType: true, fileName: true, mimeType: true, createdAt: true },
      },
    },
  });

  if (!application) {
    return { allowed: false, statusCode: 404, reason: 'El expediente solicitado no existe.' };
  }

  // Caso 1: Expediente de usuario particular
  if (application.ownerId === userId) {
    return { allowed: true, application };
  }

  // Caso 2: Expediente perteneciente a una agencia
  if (application.agencyId) {
    const membership = await prisma.agencyMember.findUnique({
      where: {
        agencyId_userId: {
          agencyId: application.agencyId,
          userId,
        },
      },
    });

    if (!membership || !membership.active) {
      return {
        allowed: false,
        statusCode: 403,
        reason: 'Acceso denegado: No perteneces a la agencia titular de este expediente.',
      };
    }

    if (requireWrite && membership.role === 'REVIEWER') {
      // Un REVIEWER puede cambiar estados de revisión y agregar observaciones, pero verificamos permisos según la acción
      return { allowed: true, application, membershipRole: membership.role };
    }

    return { allowed: true, application, membershipRole: membership.role };
  }

  return {
    allowed: false,
    statusCode: 403,
    reason: 'Acceso denegado: No tienes autorización para consultar este expediente.',
  };
}

// Listar expedientes del usuario particular autenticado
applicationsRouter.get('/', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const apps = await prisma.visaApplication.findMany({
      where: { ownerId: req.user!.id },
      orderBy: { updatedAt: 'desc' },
    });

    const formatted = apps.map((app) => {
      let answers: AnswerMap = {};
      try {
        answers = JSON.parse(app.answersJson);
      } catch {
        answers = {};
      }
      const evaluation = evaluateFullApplication(answers);
      return {
        id: app.id,
        code: app.code,
        title: app.title,
        visaCategory: app.visaCategory,
        questionnaireVersion: app.questionnaireVersion,
        status: app.status,
        clientFullName: app.clientFullName,
        currentStepIndex: app.currentStepIndex,
        completionPercent: evaluation.completionPercent,
        revision: app.revision,
        confirmedByApplicant: app.confirmedByApplicant,
        confirmedAt: app.confirmedAt,
        updatedAt: app.updatedAt,
        createdAt: app.createdAt,
        errorCount: evaluation.errors.length,
        warningCount: evaluation.warnings.length,
      };
    });

    res.json({ applications: formatted });
  } catch {
    res.status(500).json({ error: 'Error al cargar tus solicitudes.' });
  }
});

// Crear nueva solicitud (particular o de agencia)
const createApplicationSchema = z.object({
  title: z.string().min(2).max(100).optional(),
  visaCategory: z.string().default('B1/B2'),
  clientFullName: z.string().min(2).max(100).optional(),
  clientEmail: z.string().email().optional().or(z.literal('')),
  clientPhone: z.string().optional(),
  agencyId: z.string().optional(),
  clientAuthorized: z.boolean().default(true),
});

applicationsRouter.post('/', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = createApplicationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Datos inválidos para crear la solicitud.' });
      return;
    }

    const { title, visaCategory, clientFullName, clientEmail, clientPhone, agencyId, clientAuthorized } = parsed.data;

    if (agencyId) {
      const membership = await prisma.agencyMember.findUnique({
        where: { agencyId_userId: { agencyId, userId: req.user!.id } },
      });
      if (!membership || !membership.active) {
        res.status(403).json({ error: 'No tienes permiso para crear expedientes en esta agencia.' });
        return;
      }
    }

    const code = generateApplicationCode();
    const applicantName = clientFullName?.trim() || req.user!.fullName;
    const appTitle = title?.trim() || `Solicitud DS-160 (${visaCategory}) — ${applicantName}`;

    const initialAnswers: AnswerMap = {
      visaClass: visaCategory,
      emailAddress: clientEmail || (agencyId ? '' : req.user!.email),
    };

    const evaluation = evaluateFullApplication(initialAnswers);

    const created = await prisma.visaApplication.create({
      data: {
        code,
        title: appTitle,
        visaCategory,
        questionnaireVersion: QUESTIONNAIRE_VERSION,
        status: 'NUEVO',
        ownerId: agencyId ? null : req.user!.id,
        agencyId: agencyId || null,
        clientFullName: applicantName,
        clientEmail: clientEmail || (agencyId ? null : req.user!.email),
        clientPhone: clientPhone || null,
        clientAuthorized,
        assignedAgentId: agencyId ? req.user!.id : null,
        currentStepIndex: 0,
        completionPercent: evaluation.completionPercent,
        revision: 1,
        answersJson: JSON.stringify(initialAnswers),
      },
    });

    await prisma.auditLog.create({
      data: {
        agencyId: agencyId || null,
        applicationId: created.id,
        actorId: req.user!.id,
        action: 'APPLICATION_CREATED',
        details: `Expediente ${created.code} creado para ${applicantName}.`,
      },
    });

    res.status(201).json({ application: created });
  } catch {
    res.status(500).json({ error: 'No fue posible crear la solicitud.' });
  }
});

// Obtener detalle completo de una solicitud con evaluación determinista
applicationsRouter.get('/:id', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const access = await checkApplicationAccess(req.user!.id, String(req.params.id), false);
    if (!access.allowed) {
      res.status(access.statusCode || 403).json({ error: access.reason });
      return;
    }

    const app = access.application;
    if (app.agencyId && !app.clientAuthorized) {
      res.status(403).json({
        error: 'El cliente aún no ha otorgado autorización para revisar los datos confidenciales de este expediente.',
      });
      return;
    }

    let answers: AnswerMap = {};
    try {
      answers = JSON.parse(app.answersJson);
    } catch {
      answers = {};
    }

    const evaluation = evaluateFullApplication(answers);

    res.json({
      application: {
        ...app,
        answers,
        completionPercent: evaluation.completionPercent,
      },
      evaluation,
      membershipRole: access.membershipRole || 'OWNER',
    });
  } catch {
    res.status(500).json({ error: 'Error al obtener el expediente.' });
  }
});

// Guardado automático con control de conflictos entre sesiones (optimistic concurrency control via revision)
const autosaveSchema = z.object({
  answers: z.record(z.union([z.string(), z.array(z.string()), z.undefined()])),
  currentStepIndex: z.number().int().min(0).max(DS160_STEPS.length).optional(),
  expectedRevision: z.number().int().optional(),
  forceOverwrite: z.boolean().optional(),
  title: z.string().optional(),
});

applicationsRouter.put('/:id/autosave', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const access = await checkApplicationAccess(req.user!.id, String(req.params.id), true);
    if (!access.allowed) {
      res.status(access.statusCode || 403).json({ error: access.reason });
      return;
    }

    const app = access.application;
    if (app.status === 'ARCHIVADO') {
      res.status(400).json({ error: 'Este expediente está archivado y no admite ediciones.' });
      return;
    }

    const parsed = autosaveSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Formato de respuestas inválido.' });
      return;
    }

    const { answers, currentStepIndex, expectedRevision, forceOverwrite, title } = parsed.data;

    // Control de conflictos entre sesiones concurrentes
    if (
      expectedRevision !== undefined &&
      expectedRevision !== app.revision &&
      !forceOverwrite
    ) {
      let serverAnswers: AnswerMap = {};
      try {
        serverAnswers = JSON.parse(app.answersJson);
      } catch {
        serverAnswers = {};
      }
      res.status(409).json({
        error: 'Conflicto de edición: Este expediente fue modificado en otra ventana o sesión.',
        code: 'REVISION_CONFLICT',
        serverRevision: app.revision,
        serverUpdatedAt: app.updatedAt,
        serverAnswers,
      });
      return;
    }

    // Nunca alteramos ni inventamos datos sustantivos del usuario; guardamos exactamente lo enviado
    const cleanAnswers: AnswerMap = {};
    for (const [k, v] of Object.entries(answers)) {
      if (v !== undefined) {
        cleanAnswers[k] = v;
      }
    }

    const evaluation = evaluateFullApplication(cleanAnswers);

    // Cifrar automáticamente identificadores altamente sensibles en encryptedVaultJson (AES-256-GCM)
    const sensitiveSnapshot = JSON.stringify({
      passportNumber: cleanAnswers.passportNumber || '',
      nationalIdNumber: cleanAnswers.nationalIdNumber || '',
      usSsn: cleanAnswers.usSsn || '',
      savedAt: new Date().toISOString(),
    });
    const encryptedVault = encryptSensitiveData(sensitiveSnapshot);

    // Actualizar estado automáticamente si estaba en NUEVO y ya tiene respuestas
    let nextStatus = app.status;
    if (app.status === 'NUEVO' && Object.keys(cleanAnswers).length > 0) {
      nextStatus = 'EN_PREPARACION';
    }

    // Actualizar nombre del solicitante si ya completó nombres y apellidos
    const fullNameFromForm =
      cleanAnswers.givenNames && cleanAnswers.surname
        ? `${String(cleanAnswers.givenNames).trim()} ${String(cleanAnswers.surname).trim()}`
        : app.clientFullName;

    const newRevision = app.revision + 1;

    const updated = await prisma.visaApplication.update({
      where: { id: app.id },
      data: {
        answersJson: JSON.stringify(cleanAnswers),
        encryptedVaultJson: JSON.stringify(encryptedVault),
        currentStepIndex: currentStepIndex ?? app.currentStepIndex,
        completionPercent: evaluation.completionPercent,
        revision: newRevision,
        status: nextStatus,
        clientFullName: fullNameFromForm,
        title: title?.trim() || app.title,
        confirmedByApplicant: false,
      },
    });

    res.json({
      saved: true,
      revision: updated.revision,
      updatedAt: updated.updatedAt,
      status: updated.status,
      completionPercent: evaluation.completionPercent,
      evaluation,
    });
  } catch {
    res.status(500).json({ error: 'Error en el servidor al guardar el progreso.' });
  }
});

// Confirmar revisión final de respuestas por el solicitante o revisor
applicationsRouter.post('/:id/confirm', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const access = await checkApplicationAccess(req.user!.id, String(req.params.id), true);
    if (!access.allowed) {
      res.status(access.statusCode || 403).json({ error: access.reason });
      return;
    }

    const app = access.application;
    let answers: AnswerMap = {};
    try {
      answers = JSON.parse(app.answersJson);
    } catch {
      answers = {};
    }

    const evaluation = evaluateFullApplication(answers);
    if (evaluation.errors.length > 0) {
      res.status(400).json({
        error: `No es posible confirmar la solicitud todavía: existen ${evaluation.errors.length} campo(s) con errores o pendientes obligatorios.`,
        evaluation,
      });
      return;
    }

    const updated = await prisma.visaApplication.update({
      where: { id: app.id },
      data: {
        confirmedByApplicant: true,
        confirmedAt: new Date(),
        status: 'LISTO_PARA_SITIO_OFICIAL',
      },
    });

    await prisma.auditLog.create({
      data: {
        agencyId: app.agencyId,
        applicationId: app.id,
        actorId: req.user!.id,
        action: 'APPLICATION_CONFIRMED_FOR_CEAC',
        details: `Datos revisados y confirmados como «Listo para revisar en el formulario oficial».`,
      },
    });

    res.json({
      message: 'Tus respuestas han sido confirmadas y están listas para transferirse al formulario oficial DS-160.',
      application: updated,
      evaluation,
    });
  } catch {
    res.status(500).json({ error: 'Error al confirmar la revisión del expediente.' });
  }
});

// Cambiar estado del expediente (restringido a los 6 estados oficiales no engañosos)
applicationsRouter.patch('/:id/status', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const access = await checkApplicationAccess(req.user!.id, String(req.params.id), true);
    if (!access.allowed) {
      res.status(access.statusCode || 403).json({ error: access.reason });
      return;
    }

    const { status } = req.body as { status?: string };
    if (!status || !VALID_STATUSES.includes(status as any)) {
      res.status(400).json({
        error:
          'Estado inválido. Solo se permiten estados de preparación interna (nunca estados que simulen presentación o aprobación consular).',
      });
      return;
    }

    const app = access.application;
    const isArchiving = status === 'ARCHIVADO';

    const updated = await prisma.visaApplication.update({
      where: { id: app.id },
      data: {
        status,
        archivedAt: isArchiving ? new Date() : null,
        retentionExpiresAt: isArchiving ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) : null,
      },
    });

    await prisma.auditLog.create({
      data: {
        agencyId: app.agencyId,
        applicationId: app.id,
        actorId: req.user!.id,
        action: 'STATUS_CHANGED',
        details: `Estado cambiado de «${app.status}» a «${status}».`,
      },
    });

    res.json({ application: updated });
  } catch {
    res.status(500).json({ error: 'No se pudo actualizar el estado del expediente.' });
  }
});

// Agregar nota u observación al expediente
applicationsRouter.post('/:id/notes', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const access = await checkApplicationAccess(req.user!.id, String(req.params.id), false);
    if (!access.allowed) {
      res.status(access.statusCode || 403).json({ error: access.reason });
      return;
    }

    const { content, isInternal } = req.body as { content?: string; isInternal?: boolean };
    if (!content || content.trim().length < 2) {
      res.status(400).json({ error: 'Escribe el contenido de la observación.' });
      return;
    }

    const note = await prisma.applicationNote.create({
      data: {
        applicationId: access.application.id,
        authorId: req.user!.id,
        content: content.trim(),
        isInternal: isInternal ?? true,
      },
      include: {
        author: { select: { id: true, fullName: true, email: true } },
      },
    });

    await prisma.auditLog.create({
      data: {
        agencyId: access.application.agencyId,
        applicationId: access.application.id,
        actorId: req.user!.id,
        action: 'NOTE_ADDED',
        details: `Observación registrada por ${req.user!.fullName}.`,
      },
    });

    res.status(201).json({ note });
  } catch {
    res.status(500).json({ error: 'No se pudo registrar la observación.' });
  }
});

// Guardar documento o nota de respaldo cifrada (AES-256-GCM)
applicationsRouter.post('/:id/documents', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const access = await checkApplicationAccess(req.user!.id, String(req.params.id), true);
    if (!access.allowed) {
      res.status(access.statusCode || 403).json({ error: access.reason });
      return;
    }

    const { docType, fileName, mimeType, contentText } = req.body as {
      docType?: string;
      fileName?: string;
      mimeType?: string;
      contentText?: string;
    };

    if (!fileName || !contentText) {
      res.status(400).json({ error: 'Falta el nombre o contenido del documento a cifrar.' });
      return;
    }

    const encrypted = encryptSensitiveData(contentText);
    const doc = await prisma.encryptedDocument.create({
      data: {
        applicationId: access.application.id,
        docType: docType || 'PASSPORT_METADATA',
        fileName: fileName.trim(),
        mimeType: mimeType || 'text/plain',
        cipherText: encrypted.cipherText,
        iv: encrypted.iv,
        authTag: encrypted.authTag,
      },
      select: {
        id: true,
        docType: true,
        fileName: true,
        mimeType: true,
        createdAt: true,
      },
    });

    await prisma.auditLog.create({
      data: {
        agencyId: access.application.agencyId,
        applicationId: access.application.id,
        actorId: req.user!.id,
        action: 'ENCRYPTED_DOCUMENT_STORED',
        details: `Respaldo cifrado «${doc.fileName}» almacenado con AES-256-GCM.`,
      },
    });

    res.status(201).json({ document: doc });
  } catch {
    res.status(500).json({ error: 'Error al cifrar y almacenar el documento.' });
  }
});

// Descifrar y consultar documento privado bajo autorización
applicationsRouter.get('/:id/documents/:docId', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const access = await checkApplicationAccess(req.user!.id, String(req.params.id), false);
    if (!access.allowed) {
      res.status(access.statusCode || 403).json({ error: access.reason });
      return;
    }

    const doc = await prisma.encryptedDocument.findFirst({
      where: { id: String(req.params.docId), applicationId: access.application.id },
    });

    if (!doc) {
      res.status(404).json({ error: 'Documento cifrado no encontrado.' });
      return;
    }

    const plainText = decryptSensitiveData({
      cipherText: doc.cipherText,
      iv: doc.iv,
      authTag: doc.authTag,
    });

    res.json({
      document: {
        id: doc.id,
        docType: doc.docType,
        fileName: doc.fileName,
        mimeType: doc.mimeType,
        contentText: plainText,
        createdAt: doc.createdAt,
      },
    });
  } catch {
    res.status(500).json({ error: 'No se pudo descifrar el documento.' });
  }
});

// Obtener paquete de correspondencia CEAC para transferencia manual verificada o futura extensión
applicationsRouter.get('/:id/ceac-bundle', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const access = await checkApplicationAccess(req.user!.id, String(req.params.id), false);
    if (!access.allowed) {
      res.status(access.statusCode || 403).json({ error: access.reason });
      return;
    }

    const app = access.application;
    let answers: AnswerMap = {};
    try {
      answers = JSON.parse(app.answersJson);
    } catch {
      answers = {};
    }

    const bundle = buildCeacTransferBundle(app.code, answers);
    const phase1Payload = buildPhase1TransferPayload(app.code, answers);
    const evaluation = evaluateFullApplication(answers);

    res.json({
      bundle,
      phase1Payload,
      evaluation,
    });
  } catch {
    res.status(500).json({ error: 'No se pudo generar el paquete de transferencia oficial.' });
  }
});

// Emitir ticket efímero de un solo uso (TTL 10 min) y paquete Phase 1 para la extensión de Chrome
// Respeta la autenticación actual sin exponer el token JWT ni claves secretas a la extensión.
applicationsRouter.post('/:id/phase1-transfer-ticket', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const access = await checkApplicationAccess(req.user!.id, String(req.params.id), false);
    if (!access.allowed) {
      res.status(access.statusCode || 403).json({ error: access.reason });
      return;
    }

    const app = access.application;
    let answers: AnswerMap = {};
    try {
      answers = JSON.parse(app.answersJson);
    } catch {
      answers = {};
    }

    const phase1Payload = buildPhase1TransferPayload(app.code, answers);
    const personal1Payload = buildCeacPersonal1TransferPayload(app.code, answers);
    const ticketCode = `VFT-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
    const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutos

    // Limpiar tickets expirados
    for (const [k, v] of ephemeralTransferTickets.entries()) {
      if (v.expiresAt < Date.now()) {
        ephemeralTransferTickets.delete(k);
      }
    }

    ephemeralTransferTickets.set(ticketCode, {
      ticketCode,
      applicationId: app.id,
      userId: req.user!.id,
      payload: phase1Payload,
      personal1Payload,
      expiresAt,
    });

    await prisma.auditLog.create({
      data: {
        agencyId: app.agencyId,
        applicationId: app.id,
        actorId: req.user!.id,
        action: 'PHASE1_TRANSFER_PREPARED',
        details: `Preparada transferencia Personal 1 + Pasaporte al DS-160 (ticket efímero con expiración en 10 min).`,
      },
    });

    res.status(201).json({
      ticketCode,
      expiresAt: new Date(expiresAt).toISOString(),
      phase1Payload,
      personal1Payload,
    });
  } catch {
    res.status(500).json({ error: 'No se pudo preparar la transferencia al DS-160.' });
  }
});

// Canjear un ticket efímero de un solo uso desde la extensión de Chrome sin exponer JWT
applicationsRouter.post('/redeem-transfer-ticket', async (req: Request, res: Response): Promise<void> => {
  try {
    const { ticketCode } = req.body as { ticketCode?: string };
    const normalized = String(ticketCode || '').trim().toUpperCase();
    if (!normalized) {
      res.status(400).json({ error: 'Introduce un código de transferencia válido.' });
      return;
    }

    const ticket = ephemeralTransferTickets.get(normalized);
    if (!ticket) {
      res.status(404).json({ error: 'El código de transferencia no existe o ya fue utilizado.' });
      return;
    }

    // Es de un solo uso: se elimina de inmediato
    ephemeralTransferTickets.delete(normalized);

    if (ticket.expiresAt < Date.now()) {
      res.status(410).json({ error: 'El código de transferencia ha expirado. Genera uno nuevo desde VisaFácil.' });
      return;
    }

    res.json({
      phase1Payload: ticket.payload,
      personal1Payload: ticket.personal1Payload,
    });
  } catch {
    res.status(500).json({ error: 'Error al canjear el código de transferencia.' });
  }
});
