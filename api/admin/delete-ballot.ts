import type { VercelRequest, VercelResponse } from '@vercel/node';
import { deleteBallot } from '../../shared/storage.js';
import { assertAdmin, assertMethod, sendServerError } from '../../shared/http.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!assertMethod(req, res, 'POST')) return;
  if (!assertAdmin(req, res)) return;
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

    res.status(200).json({ ok: true, id });
  } catch (err) {
    sendServerError(res, err);
  }
}
