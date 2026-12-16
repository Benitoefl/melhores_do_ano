import type { VercelRequest, VercelResponse } from '@vercel/node';
import { extractAdminPassword, isAuthorizedAdmin } from './auth.js';

export function assertMethod(
  req: VercelRequest,
  res: VercelResponse,
  allowed: 'GET' | 'POST'
): boolean {
  if (req.method !== allowed) {
    res.setHeader('Allow', allowed);
    res.status(405).json({ error: 'Método não permitido.' });
    return false;
  }
  return true;
}

export function assertAdmin(req: VercelRequest, res: VercelResponse): boolean {
  const provided = extractAdminPassword(req.headers, req.query.password);
  if (!isAuthorizedAdmin(provided)) {
    res.status(401).json({ error: 'Senha de organizador inválida.' });
    return false;
  }
  return true;
}

export function sendServerError(res: VercelResponse, err: unknown): void {
  console.error(err);
  const message =
    err instanceof Error ? err.message : 'Erro interno no servidor.';
  res.status(500).json({ error: message });
}
