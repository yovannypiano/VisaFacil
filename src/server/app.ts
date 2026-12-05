import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import fs from 'fs';
import { authRouter } from './routes/auth';
import { applicationsRouter } from './routes/applications';
import { agenciesRouter } from './routes/agencies';
import { DS160_STEPS, QUESTIONNAIRE_VERSION } from '../shared/ds160Schema';

export const app = express();

app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'VisaFácil API',
    questionnaireVersion: QUESTIONNAIRE_VERSION,
    timestamp: new Date().toISOString(),
  });
});

// Endpoint público con la definición tipada del cuestionario DS-160 y sus correspondencias CEAC
app.get('/api/questionnaire', (_req, res) => {
  res.json({
    version: QUESTIONNAIRE_VERSION,
    steps: DS160_STEPS,
  });
});

app.use('/api/auth', authRouter);
app.use('/api/applications', applicationsRouter);
app.use('/api/agencies', agenciesRouter);

// En producción (cuando existe dist/client/index.html), servir la app React compilada
const clientDistDir = path.resolve(process.cwd(), 'dist/client');
const clientIndexHtml = path.join(clientDistDir, 'index.html');
if (fs.existsSync(clientIndexHtml)) {
  app.use(express.static(clientDistDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
      next();
      return;
    }
    res.sendFile(clientIndexHtml);
  });
}
