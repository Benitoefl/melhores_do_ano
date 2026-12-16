import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import { CATEGORIES, EVENT_SUBTITLE, EVENT_TITLE, NOMINEES } from '../shared/config.js';
import { extractAdminPassword, isAuthorizedAdmin } from '../shared/auth.js';
import { validateVotes } from '../shared/results.js';
import {
  clearBallots,
  computeResults,
  deleteBallot,
  insertBallot,
  isVotingOpen,
  registerFallbackStorage,
  setVotingOpen,
} from '../shared/storage.js';
import { buildResultsWorkbook } from '../shared/excel.js';
import { createSqliteAdapter } from './local-sqlite.js';

const hasSupa = Boolean(
  (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY)
);
if (!hasSupa) {
  registerFallbackStorage(createSqliteAdapter());
}

const PORT = Number(process.env.PORT || 3001);

const app = express();
app.use(cors());
app.use(express.json({ limit: '64kb' }));

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const provided = extractAdminPassword(
    req.headers as Record<string, string | string[] | undefined>,
    typeof req.query.password === 'string' ? req.query.password : undefined
  );
  if (!isAuthorizedAdmin(provided)) {
    res.status(401).json({ error: 'Senha de organizador inválida.' });
    return;
  }
  next();
}

app.get('/api/health', async (_req, res, next) => {
  try {
    res.json({ ok: true, votingOpen: await isVotingOpen() });
  } catch (err) {
    next(err);
  }
});

app.get('/api/config', async (_req, res, next) => {
  try {
    res.json({
      eventTitle: EVENT_TITLE,
      eventSubtitle: EVENT_SUBTITLE,
      categories: CATEGORIES,
      nominees: NOMINEES,
      votingOpen: await isVotingOpen(),
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/votes', async (req, res, next) => {
  try {
    if (!(await isVotingOpen())) {
      res.status(403).json({
        error: 'A votação já foi encerrada pelo organizador.',
      });
      return;
    }

    const validation = validateVotes(req.body?.votes);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const ballot = await insertBallot(validation.clean, req.header('user-agent'));
    res.status(201).json({
      ok: true,
      ballotId: ballot.id,
      createdAt: ballot.createdAt,
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/admin/login', (req, res) => {
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!isAuthorizedAdmin(password)) {
    res.status(401).json({ error: 'Senha incorreta. Tente novamente.' });
    return;
  }
  res.json({ ok: true });
});

app.get('/api/admin/results', requireAdmin, async (_req, res, next) => {
  try {
    const results = await computeResults();
    res.json({
      totalBallots: results.totalBallots,
      votingOpen: results.votingOpen,
      lastVoteAt: results.lastVoteAt,
      categories: results.categories,
      participants: results.participants,
      ballots: results.ballots,
    });
  } catch (err) {
    next(err);
  }
});

app.post('/api/admin/delete-ballot', requireAdmin, async (req, res, next) => {
  try {
    const id = typeof req.body?.id === 'string' ? req.body.id.trim() : '';
    if (!id) {
      res.status(400).json({ error: 'ID da resposta é obrigatório.' });
      return;
    }
    const deleted = await deleteBallot(id);
    if (!deleted) {
      res.status(404).json({ error: 'Resposta não encontrada.' });
      return;
    }
    res.json({ ok: true, id });
  } catch (err) {
    next(err);
  }
});

app.post('/api/admin/voting-status', requireAdmin, async (req, res, next) => {
  try {
    const open = Boolean(req.body?.open);
    await setVotingOpen(open);
    res.json({ ok: true, votingOpen: await isVotingOpen() });
  } catch (err) {
    next(err);
  }
});

app.post('/api/admin/reset', requireAdmin, async (_req, res, next) => {
  try {
    const deleted = await clearBallots();
    res.json({ ok: true, deleted });
  } catch (err) {
    next(err);
  }
});

app.get('/api/admin/export', requireAdmin, async (_req, res, next) => {
  try {
    const results = await computeResults();
    const buffer = await buildResultsWorkbook(results);
    const filename = `Melhores_do_Ano_Resultados_${new Date().toISOString().slice(0, 10)}.xlsx`;

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  } catch (err) {
    next(err);
  }
});

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  const message = err instanceof Error ? err.message : 'Erro interno no servidor.';
  res.status(500).json({ error: message });
});

const distDir = path.resolve('dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (req, res) => {
    if (req.path.startsWith('/api/')) {
      res.status(404).json({ error: 'Rota não encontrada.' });
      return;
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor Melhores do Ano ativo em http://localhost:${PORT}`);
});
