import type { VercelRequest, VercelResponse } from '@vercel/node';
import { isVotingOpen } from '../shared/storage.js';
import { assertMethod, sendServerError } from '../shared/http.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!assertMethod(req, res, 'GET')) return;
  try {
    const votingOpen = await isVotingOpen();
    res.status(200).json({ ok: true, votingOpen });
  } catch (err) {
    sendServerError(res, err);
  }
}
