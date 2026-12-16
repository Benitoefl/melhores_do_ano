import type { VercelRequest, VercelResponse } from '@vercel/node';
import { validateVotes } from '../shared/results.js';
import { insertBallot, isVotingOpen } from '../shared/storage.js';
import { assertMethod, sendServerError } from '../shared/http.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!assertMethod(req, res, 'POST')) return;
  try {
    const votingOpen = await isVotingOpen();
    if (!votingOpen) {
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

    const ua = typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : undefined;
    const ballot = await insertBallot(validation.clean, ua);

    res.status(201).json({
      ok: true,
      ballotId: ballot.id,
      createdAt: ballot.createdAt,
    });
  } catch (err) {
    sendServerError(res, err);
  }
}
