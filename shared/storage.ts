import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { VotesMap } from './config.js';
import { computeResultsFromData, type AdminResults, type BallotRecord } from './results.js';

export interface StorageAdapter {
  isVotingOpen(): Promise<boolean>;
  setVotingOpen(open: boolean): Promise<void>;
  insertBallot(votes: VotesMap, userAgent?: string): Promise<BallotRecord>;
  listBallots(): Promise<BallotRecord[]>;
  deleteBallot(id: string): Promise<boolean>;
  clearBallots(): Promise<number>;
}

let cachedSupabase: SupabaseClient | null = null;
let fallbackAdapter: StorageAdapter | null = null;

export function registerFallbackStorage(adapter: StorageAdapter): void {
  fallbackAdapter = adapter;
}

function getSupabaseCredentials(): { url: string; key: string } | null {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    ''
  ).trim();
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ''
  ).trim();
  if (!url || !key) return null;
  return { url, key };
}

function hasSupabaseConfig(): boolean {
  return getSupabaseCredentials() !== null;
}

function getSupabase(): SupabaseClient {
  if (cachedSupabase) return cachedSupabase;

  const creds = getSupabaseCredentials();
  if (!creds) {
    throw new Error(
      'Variáveis SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY não configuradas na Vercel.'
    );
  }

  cachedSupabase = createClient(creds.url, creds.key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cachedSupabase;
}

function requireAdapter(): StorageAdapter | null {
  if (hasSupabaseConfig()) return null;
  if (fallbackAdapter) return fallbackAdapter;
  throw new Error(
    'Banco de dados não configurado. Defina SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY nas Environment Variables da Vercel.'
  );
}

export async function isVotingOpen(): Promise<boolean> {
  const local = requireAdapter();
  if (local) return local.isVotingOpen();

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('app_settings')
    .select('value')
    .eq('key', 'voting_open')
    .maybeSingle();

  if (error) {
    throw new Error(`Erro ao consultar Supabase: ${error.message}`);
  }
  return data ? data.value !== 'false' : true;
}

export async function setVotingOpen(open: boolean): Promise<void> {
  const local = requireAdapter();
  if (local) return local.setVotingOpen(open);

  const supabase = getSupabase();
  const { error } = await supabase.from('app_settings').upsert(
    { key: 'voting_open', value: open ? 'true' : 'false' },
    { onConflict: 'key' }
  );
  if (error) {
    throw new Error(`Erro ao atualizar status no Supabase: ${error.message}`);
  }
}

export async function insertBallot(
  votes: VotesMap,
  userAgent?: string
): Promise<BallotRecord> {
  const local = requireAdapter();
  if (local) return local.insertBallot(votes, userAgent);

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('ballots')
    .insert({
      user_agent: userAgent?.slice(0, 250) ?? null,
      votes,
    })
    .select('id, created_at, votes')
    .single();

  if (error || !data) {
    throw new Error(`Erro ao salvar voto no Supabase: ${error?.message || 'desconhecido'}`);
  }

  return {
    id: String(data.id),
    createdAt: String(data.created_at),
    votes: data.votes as VotesMap,
  };
}

export async function listBallots(): Promise<BallotRecord[]> {
  const local = requireAdapter();
  if (local) return local.listBallots();

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('ballots')
    .select('id, created_at, votes')
    .order('created_at', { ascending: true });

  if (error) {
    throw new Error(`Erro ao listar votos no Supabase: ${error.message}`);
  }

  return (data ?? []).map((row) => ({
    id: String(row.id),
    createdAt: String(row.created_at),
    votes: row.votes as VotesMap,
  }));
}

export async function deleteBallot(id: string): Promise<boolean> {
  if (!id || typeof id !== 'string') {
    return false;
  }

  const local = requireAdapter();
  if (local) return local.deleteBallot(id);

  const supabase = getSupabase();
  const { count, error } = await supabase
    .from('ballots')
    .delete({ count: 'exact' })
    .eq('id', id);

  if (error) {
    throw new Error(`Erro ao apagar resposta no Supabase: ${error.message}`);
  }
  return (count ?? 0) > 0;
}

export async function clearBallots(): Promise<number> {
  const local = requireAdapter();
  if (local) return local.clearBallots();

  const supabase = getSupabase();
  const { count, error } = await supabase
    .from('ballots')
    .delete({ count: 'exact' })
    .not('id', 'is', null);

  if (error) {
    throw new Error(`Erro ao limpar votos no Supabase: ${error.message}`);
  }
  return count ?? 0;
}

export async function computeResults(): Promise<AdminResults> {
  const [ballots, votingOpen] = await Promise.all([listBallots(), isVotingOpen()]);
  return computeResultsFromData(ballots, votingOpen);
}
