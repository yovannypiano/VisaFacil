import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { z } from 'zod';
import { prisma } from '../db';
import { requireAuth, signAuthToken } from '../middleware/auth';

export const authRouter = Router();

const registerSchema = z.object({
  email: z.string().email('Introduce un correo electrónico válido.'),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres.'),
  fullName: z.string().min(2, 'Introduce tu nombre completo.'),
  accountType: z.enum(['PERSONAL', 'AGENCY']).default('PERSONAL'),
  agencyName: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email('Introduce un correo electrónico válido.'),
  password: z.string().min(1, 'Introduce tu contraseña.'),
});

authRouter.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Datos de registro inválidos.' });
      return;
    }

    const { email, password, fullName, accountType, agencyName } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      res.status(409).json({ error: 'Ya existe una cuenta registrada con este correo electrónico.' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const verificationToken = crypto.randomBytes(16).toString('hex');

    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        passwordHash,
        fullName: fullName.trim(),
        accountType,
        verificationToken,
        emailVerified: false,
      },
    });

    let createdAgency = null;
    if (accountType === 'AGENCY') {
      const nameToUse = agencyName?.trim() || `Agencia de ${fullName.trim()}`;
      createdAgency = await prisma.agency.create({
        data: {
          name: nameToUse,
          contactEmail: normalizedEmail,
          members: {
            create: {
              userId: user.id,
              role: 'OWNER',
              active: true,
            },
          },
        },
      });

      await prisma.auditLog.create({
        data: {
          agencyId: createdAgency.id,
          actorId: user.id,
          action: 'AGENCY_CREATED',
          details: `Agencia «${createdAgency.name}» creada al registrar cuenta.`,
        },
      });
    }

    // Verificar si existen invitaciones pendientes para este correo
    const pendingInvites = await prisma.agencyInvitation.findMany({
      where: { email: normalizedEmail, status: 'PENDING' },
    });
    for (const inv of pendingInvites) {
      await prisma.agencyMember.upsert({
        where: { agencyId_userId: { agencyId: inv.agencyId, userId: user.id } },
        create: {
          agencyId: inv.agencyId,
          userId: user.id,
          role: inv.role,
          active: true,
        },
        update: { role: inv.role, active: true },
      });
      await prisma.agencyInvitation.update({
        where: { id: inv.id },
        data: { status: 'ACCEPTED' },
      });
    }

    const token = signAuthToken({
      userId: user.id,
      email: user.email,
      accountType: user.accountType,
    });

    res.cookie('visafacil_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        accountType: user.accountType,
        emailVerified: user.emailVerified,
        verificationTokenPreview: verificationToken,
      },
      agency: createdAgency,
    });
  } catch (err) {
    res.status(500).json({ error: 'No fue posible completar el registro.' });
  }
});

authRouter.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Credenciales inválidas.' });
      return;
    }

    const { email, password } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();

    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (!user) {
      res.status(401).json({ error: 'Correo electrónico o contraseña incorrectos.' });
      return;
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: 'Correo electrónico o contraseña incorrectos.' });
      return;
    }

    const token = signAuthToken({
      userId: user.id,
      email: user.email,
      accountType: user.accountType,
    });

    res.cookie('visafacil_token', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    const memberships = await prisma.agencyMember.findMany({
      where: { userId: user.id, active: true },
      include: { agency: true },
    });

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        accountType: user.accountType,
        emailVerified: user.emailVerified,
      },
      memberships,
    });
  } catch {
    res.status(500).json({ error: 'Error interno al iniciar sesión.' });
  }
});

authRouter.post('/logout', (_req: Request, res: Response): void => {
  res.clearCookie('visafacil_token');
  res.json({ message: 'Sesión cerrada correctamente.' });
});

authRouter.get('/me', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        fullName: true,
        accountType: true,
        emailVerified: true,
        verificationToken: true,
        createdAt: true,
      },
    });

    const memberships = await prisma.agencyMember.findMany({
      where: { userId: req.user!.id, active: true },
      include: { agency: true },
    });

    res.json({ user, memberships });
  } catch {
    res.status(500).json({ error: 'Error al obtener perfil de usuario.' });
  }
});

authRouter.post('/verify-email', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { token } = req.body as { token?: string };
    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) {
      res.status(404).json({ error: 'Usuario no encontrado.' });
      return;
    }

    if (token && user.verificationToken && token !== user.verificationToken) {
      res.status(400).json({ error: 'El código de verificación no coincide.' });
      return;
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: true, verificationToken: null },
    });

    res.json({
      message: 'Correo electrónico verificado correctamente.',
      emailVerified: updated.emailVerified,
    });
  } catch {
    res.status(500).json({ error: 'Error al verificar el correo electrónico.' });
  }
});

authRouter.post('/request-password-reset', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body as { email?: string };
    if (!email) {
      res.status(400).json({ error: 'Introduce tu correo electrónico.' });
      return;
    }

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (!user) {
      // Respuesta uniforme por seguridad pero indicando token de prueba en desarrollo
      res.json({
        message: 'Si el correo está registrado, recibirás las instrucciones de recuperación.',
      });
      return;
    }

    const resetToken = crypto.randomBytes(16).toString('hex');
    const expiry = new Date(Date.now() + 60 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetPasswordToken: resetToken,
        resetPasswordExpiry: expiry,
      },
    });

    res.json({
      message: 'Se ha generado un código temporal de recuperación de acceso.',
      devResetToken: process.env.NODE_ENV !== 'production' ? resetToken : undefined,
    });
  } catch {
    res.status(500).json({ error: 'No se pudo procesar la solicitud de recuperación.' });
  }
});

authRouter.post('/reset-password', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, token, newPassword } = req.body as {
      email?: string;
      token?: string;
      newPassword?: string;
    };

    if (!email || !token || !newPassword || newPassword.length < 8) {
      res.status(400).json({ error: 'Datos incompletos o contraseña menor a 8 caracteres.' });
      return;
    }

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (
      !user ||
      !user.resetPasswordToken ||
      user.resetPasswordToken !== token ||
      !user.resetPasswordExpiry ||
      user.resetPasswordExpiry < new Date()
    ) {
      res.status(400).json({ error: 'Código de recuperación inválido o expirado.' });
      return;
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetPasswordToken: null,
        resetPasswordExpiry: null,
      },
    });

    res.json({ message: 'Tu contraseña se ha actualizado correctamente. Ya puedes iniciar sesión.' });
  } catch {
    res.status(500).json({ error: 'Error al restablecer la contraseña.' });
  }
});

authRouter.patch('/profile', requireAuth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { fullName, currentPassword, newPassword } = req.body as {
      fullName?: string;
      currentPassword?: string;
      newPassword?: string;
    };

    const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
    if (!user) {
      res.status(404).json({ error: 'Usuario no encontrado.' });
      return;
    }

    const updateData: { fullName?: string; passwordHash?: string } = {};
    if (fullName && fullName.trim().length >= 2) {
      updateData.fullName = fullName.trim();
    }

    if (newPassword) {
      if (!currentPassword) {
        res.status(400).json({ error: 'Introduce tu contraseña actual para cambiarla.' });
        return;
      }
      const valid = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!valid) {
        res.status(401).json({ error: 'La contraseña actual no es correcta.' });
        return;
      }
      if (newPassword.length < 8) {
        res.status(400).json({ error: 'La nueva contraseña debe tener al menos 8 caracteres.' });
        return;
      }
      updateData.passwordHash = await bcrypt.hash(newPassword, 10);
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
      select: { id: true, email: true, fullName: true, accountType: true, emailVerified: true },
    });

    res.json({ user: updated, message: 'Configuración de cuenta actualizada.' });
  } catch {
    res.status(500).json({ error: 'No se pudo actualizar la cuenta.' });
  }
});
