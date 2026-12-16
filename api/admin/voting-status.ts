import type { VercelRequest, VercelResponse } from '@vercel/node';
import { isVotingOpen, setVotingOpen } from '../../shared/storage.js';
import { assertAdmin, assertMethod, sendServerError } from '../../shared/http.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!assertMethod(req, res, 'POST')) return;
  if (!assertAdmin(req, res)) return;
  try {
    const open = Boolean(req.body?.open);
    await setVotingOpen(open);
    res.status(200).json({ ok: true, votingOpen: await isVotingOpen() });
  } catch (err) {
    sendServerError(res, err);
  }
}
