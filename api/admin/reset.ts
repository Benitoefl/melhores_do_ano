import type { VercelRequest, VercelResponse } from '@vercel/node';
import { clearBallots } from '../../shared/storage.js';
import { assertAdmin, assertMethod, sendServerError } from '../../shared/http.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!assertMethod(req, res, 'POST')) return;
  if (!assertAdmin(req, res)) return;
  try {
    const deleted = await clearBallots();
    res.status(200).json({ ok: true, deleted });
  } catch (err) {
    sendServerError(res, err);
  }
}
