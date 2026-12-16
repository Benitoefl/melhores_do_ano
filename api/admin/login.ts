import type { VercelRequest, VercelResponse } from '@vercel/node';
import { isAuthorizedAdmin } from '../../shared/auth.js';
import { assertMethod } from '../../shared/http.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (!assertMethod(req, res, 'POST')) return;
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!isAuthorizedAdmin(password)) {
    res.status(401).json({ error: 'Senha incorreta. Tente novamente.' });
    return;
  }
  res.status(200).json({ ok: true });
}
