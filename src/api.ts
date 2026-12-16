import type { AdminResultsResponse, AppConfigResponse, VotesMap } from './types';

async function parseJson<T>(res: Response): Promise<T> {
  const rawText = await res.text();
  let data: Record<string, unknown> = {};
  try {
    data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
  } catch {
    // Resposta não veio em JSON (ex: erro 500/404 de servidor)
  }

  if (!res.ok) {
    const serverMsg = typeof data.error === 'string' ? data.error : '';
    const snippet =
      rawText && !rawText.trim().startsWith('<')
        ? ` (${rawText.trim().slice(0, 140)})`
        : '';
    throw new Error(
      serverMsg || `Erro HTTP ${res.status} na requisição${snippet}.`
    );
  }
  return data as T;
}

export async function fetchConfig(): Promise<AppConfigResponse> {
  const res = await fetch('/api/config');
  return parseJson<AppConfigResponse>(res);
}

export async function submitBallot(
  votes: VotesMap
): Promise<{ ok: true; ballotId: string; createdAt: string }> {
  const res = await fetch('/api/votes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ votes }),
  });
  return parseJson(res);
}

export async function adminLogin(password: string): Promise<void> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  await parseJson(res);
}

export async function fetchAdminResults(password: string): Promise<AdminResultsResponse> {
  const res = await fetch('/api/admin/results', {
    headers: { 'x-admin-password': password },
  });
  return parseJson<AdminResultsResponse>(res);
}

export async function toggleVotingStatus(
  password: string,
  open: boolean
): Promise<{ ok: true; votingOpen: boolean }> {
  const res = await fetch('/api/admin/voting-status', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-admin-password': password,
    },
    body: JSON.stringify({ open }),
  });
  return parseJson(res);
}

export async function resetAllVotes(
  password: string
): Promise<{ ok: true; deleted: number }> {
  const res = await fetch('/api/admin/reset', {
    method: 'POST',
    headers: { 'x-admin-password': password },
  });
  return parseJson(res);
}

export async function deleteSingleBallot(
  password: string,
  id: string
): Promise<{ ok: true; id: string }> {
  const res = await fetch('/api/admin/delete-ballot', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-admin-password': password,
    },
    body: JSON.stringify({ id }),
  });
  return parseJson(res);
}

export async function downloadExcelReport(password: string): Promise<void> {
  const res = await fetch('/api/admin/export', {
    headers: { 'x-admin-password': password },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      (err as { error?: string }).error || `Erro HTTP ${res.status} ao baixar planilha.`
    );
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `Melhores_do_Ano_Resultados_${new Date().toISOString().slice(0, 10)}.xlsx`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
