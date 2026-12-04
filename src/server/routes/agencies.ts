import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import { prisma } from '../db';
import { requireAuth } from '../middleware/auth';
import { AnswerMap, evaluateFullApplication } from '../../shared/ds160Schema';

export const agenciesRouter = Router();

async function getAgencyMembership(userId: string, agencyId: string) {
  return prisma.agencyMember.findUnique({
    where: {
      agencyId_userId: {
        agencyId,
        userId,
      },
    },
    include: { agency: true },
  });
}

// Listar agencias a las que pertenece el usuario
agenciesRouter.get('/', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const memberships = await prisma.agencyMember.findMany({
      where: { userId: req.user!.id, active: true },
      include: {
        agency: {
          include: {
            _count: {
              select: { applications: true, members: true },
            },
          },
        },
      },
    });

    res.json({ memberships });
  } catch {
    res.status(500).json({ error: 'Error al consultar agencias.' });
  }
});

// Crear una nueva agencia
const createAgencySchema = z.object({
  name: z.string().min(2, 'El nombre de la agencia debe tener al menos 2 caracteres.').max(100),
  taxId: z.string().optional(),
  contactEmail: z.string().email('Introduce un correo de contacto válido.'),
  contactPhone: z.string().optional(),
  retentionDays: z.number().int().min(30).max(1825).default(365),
});

agenciesRouter.post('/', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = createAgencySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Datos de agencia inválidos.' });
      return;
    }

    const { name, taxId, contactEmail, contactPhone, retentionDays } = parsed.data;

    const agency = await prisma.agency.create({
      data: {
        name: name.trim(),
        taxId: taxId?.trim() || null,
        contactEmail: contactEmail.toLowerCase().trim(),
        contactPhone: contactPhone?.trim() || null,
        retentionDays,
        members: {
          create: {
            userId: req.user!.id,
            role: 'OWNER',
            active: true,
          },
        },
      },
    });

    // Asegurar que el usuario tenga modalidad AGENCY habilitada
    await prisma.user.update({
      where: { id: req.user!.id },
      data: { accountType: 'AGENCY' },
    });

    await prisma.auditLog.create({
      data: {
        agencyId: agency.id,
        actorId: req.user!.id,
        action: 'AGENCY_CREATED',
        details: `Agencia «${agency.name}» creada por ${req.user!.fullName}.`,
      },
    });

    res.status(201).json({ agency });
  } catch {
    res.status(500).json({ error: 'No se pudo crear la agencia.' });
  }
});

// Obtener panel completo de una agencia con aislamiento estricto de datos
agenciesRouter.get('/:agencyId', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const agencyId = String(req.params.agencyId);
    const membership = await getAgencyMembership(req.user!.id, agencyId);

    if (!membership || !membership.active) {
      res.status(403).json({
        error: 'Acceso denegado: No perteneces a esta agencia ni tienes autorización para ver sus expedientes.',
      });
      return;
    }

    const search = String(req.query.search || '').trim().toLowerCase();
    const statusFilter = String(req.query.status || '').trim();
    const onlyIncomplete = req.query.incomplete === 'true';

    const whereClause: any = { agencyId };
    if (statusFilter && statusFilter !== 'TODOS') {
      whereClause.status = statusFilter;
    } else if (statusFilter !== 'ARCHIVADO') {
      // Si es TODOS, incluimos todos los estados para que puedan filtrarse
    }

    const rawApplications = await prisma.visaApplication.findMany({
      where: whereClause,
      orderBy: { updatedAt: 'desc' },
      include: {
        _count: { select: { notes: true } },
      },
    });

    const enrichedApplications = rawApplications
      .map((app) => {
        let answers: AnswerMap = {};
        try {
          answers = JSON.parse(app.answersJson);
        } catch {
          answers = {};
        }
        const evaluation = evaluateFullApplication(answers);
        const isIncomplete = evaluation.completionPercent < 100 || evaluation.errors.length > 0;
        return {
          id: app.id,
          code: app.code,
          title: app.title,
          visaCategory: app.visaCategory,
          status: app.status,
          clientFullName: app.clientFullName,
          clientEmail: app.clientEmail,
          clientPhone: app.clientPhone,
          clientAuthorized: app.clientAuthorized,
          completionPercent: evaluation.completionPercent,
          missingRequiredCount: evaluation.totalRequired - evaluation.completedRequired,
          errorCount: evaluation.errors.length,
          warningCount: evaluation.warnings.length,
          isIncomplete,
          notesCount: app._count.notes,
          updatedAt: app.updatedAt,
          createdAt: app.createdAt,
          archivedAt: app.archivedAt,
        };
      })
      .filter((item) => {
        if (onlyIncomplete && !item.isIncomplete) return false;
        if (!search) return true;
        return (
          item.clientFullName.toLowerCase().includes(search) ||
          item.code.toLowerCase().includes(search) ||
          (item.clientEmail && item.clientEmail.toLowerCase().includes(search)) ||
          item.title.toLowerCase().includes(search)
        );
      });

    const members = await prisma.agencyMember.findMany({
      where: { agencyId },
      include: {
        user: { select: { id: true, fullName: true, email: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    const invitations = await prisma.agencyInvitation.findMany({
      where: { agencyId, status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
    });

    const auditLogs = await prisma.auditLog.findMany({
      where: { agencyId },
      include: {
        actor: { select: { id: true, fullName: true, email: true } },
        application: { select: { id: true, code: true, clientFullName: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    res.json({
      agency: membership.agency,
      currentUserRole: membership.role,
      applications: enrichedApplications,
      members,
      invitations,
      auditLogs,
    });
  } catch {
    res.status(500).json({ error: 'Error al cargar los datos de la agencia.' });
  }
});

// Invitar empleado a la agencia y asignar rol
const inviteMemberSchema = z.object({
  email: z.string().email('Introduce un correo electrónico válido.'),
  fullName: z.string().min(2, 'Introduce el nombre del colaborador.'),
  role: z.enum(['ADMIN', 'AGENT', 'REVIEWER']).default('AGENT'),
});

agenciesRouter.post('/:agencyId/invitations', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const agencyId = String(req.params.agencyId);
    const membership = await getAgencyMembership(req.user!.id, agencyId);

    if (!membership || !membership.active || !['OWNER', 'ADMIN'].includes(membership.role)) {
      res.status(403).json({
        error: 'Permiso denegado: Solo el titular o administrador de la agencia puede invitar colaboradores.',
      });
      return;
    }

    const parsed = inviteMemberSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Datos de invitación inválidos.' });
      return;
    }

    const { email, fullName, role } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();

    // Si el usuario ya existe en el sistema, lo vinculamos directamente como miembro activo
    const existingUser = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existingUser) {
      const member = await prisma.agencyMember.upsert({
        where: { agencyId_userId: { agencyId, userId: existingUser.id } },
        create: {
          agencyId,
          userId: existingUser.id,
          role,
          active: true,
        },
        update: {
          role,
          active: true,
        },
        include: {
          user: { select: { id: true, fullName: true, email: true } },
        },
      });

      await prisma.auditLog.create({
        data: {
          agencyId,
          actorId: req.user!.id,
          action: 'MEMBER_ADDED',
          details: `Colaborador ${existingUser.fullName} (${normalizedEmail}) incorporado con rol ${role}.`,
        },
      });

      res.status(201).json({
        addedDirectly: true,
        member,
        message: `${existingUser.fullName} ya tenía cuenta y fue añadido al equipo con el rol seleccionado.`,
      });
      return;
    }

    const token = crypto.randomBytes(16).toString('hex');
    const invitation = await prisma.agencyInvitation.create({
      data: {
        agencyId,
        email: normalizedEmail,
        fullName: fullName.trim(),
        role,
        token,
        invitedBy: req.user!.id,
        expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      },
    });

    await prisma.auditLog.create({
      data: {
        agencyId,
        actorId: req.user!.id,
        action: 'MEMBER_INVITED',
        details: `Invitación enviada a ${fullName.trim()} (${normalizedEmail}) con rol ${role}.`,
      },
    });

    res.status(201).json({
      addedDirectly: false,
      invitation,
      message: `Invitación registrada para ${normalizedEmail}. Se activará automáticamente cuando cree su cuenta.`,
    });
  } catch {
    res.status(500).json({ error: 'No se pudo procesar la invitación.' });
  }
});

// Cambiar rol o estado de un empleado de la agencia
agenciesRouter.patch('/:agencyId/members/:memberId', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const agencyId = String(req.params.agencyId);
    const memberId = String(req.params.memberId);
    const callerMembership = await getAgencyMembership(req.user!.id, agencyId);

    if (!callerMembership || !callerMembership.active || !['OWNER', 'ADMIN'].includes(callerMembership.role)) {
      res.status(403).json({
        error: 'Permiso denegado: Solo administradores o titulares pueden modificar roles y permisos.',
      });
      return;
    }

    const { role, active } = req.body as { role?: string; active?: boolean };
    const targetMember = await prisma.agencyMember.findFirst({
      where: { id: memberId, agencyId },
      include: { user: { select: { fullName: true, email: true } } },
    });

    if (!targetMember) {
      res.status(404).json({ error: 'Miembro no encontrado en esta agencia.' });
      return;
    }

    if (targetMember.role === 'OWNER' && callerMembership.role !== 'OWNER') {
      res.status(403).json({ error: 'No puedes modificar los permisos del titular de la agencia.' });
      return;
    }

    const updated = await prisma.agencyMember.update({
      where: { id: targetMember.id },
      data: {
        role: role && ['OWNER', 'ADMIN', 'AGENT', 'REVIEWER'].includes(role) ? role : targetMember.role,
        active: active !== undefined ? active : targetMember.active,
      },
      include: { user: { select: { id: true, fullName: true, email: true } } },
    });

    await prisma.auditLog.create({
      data: {
        agencyId,
        actorId: req.user!.id,
        action: 'MEMBER_ROLE_UPDATED',
        details: `Permisos de ${(targetMember as any).user?.fullName || 'colaborador'} actualizados a rol=${updated.role}, activo=${updated.active}.`,
      },
    });

    res.json({ member: updated });
  } catch {
    res.status(500).json({ error: 'No se pudieron actualizar los permisos del empleado.' });
  }
});
