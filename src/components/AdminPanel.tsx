import { useCallback, useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Crown,
  Download,
  FileText,
  Loader2,
  Lock,
  LogOut,
  Power,
  QrCode,
  RefreshCw,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../../shared/config';
import {
  adminLogin,
  deleteSingleBallot,
  downloadExcelReport,
  fetchAdminResults,
  resetAllVotes,
  toggleVotingStatus,
} from '../api';
import type { AdminResultsResponse } from '../types';
import { CertificateStudio } from './CertificateStudio';
import { NomineeAvatar } from './NomineeAvatar';

interface AdminPanelProps {
  onBackToVoting: () => void;
}

const ADMIN_SESSION_KEY = 'confra_admin_pw_v1';

export function AdminPanel({ onBackToVoting }: AdminPanelProps) {
  const [password, setPassword] = useState<string>(
    () => sessionStorage.getItem(ADMIN_SESSION_KEY) || ''
  );
  const [passwordInput, setPasswordInput] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [results, setResults] = useState<AdminResultsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [togglingStatus, setTogglingStatus] = useState(false);

  const [activeTab, setActiveTab] = useState<
    'categories' | 'participants' | 'ballots' | 'certificates'
  >('categories');
  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({});
  const [expandedBallots, setExpandedBallots] = useState<Record<string, boolean>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  const [showQrModal, setShowQrModal] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState(false);

  const shareUrl = window.location.origin;

  const loadResults = useCallback(async (pw: string) => {
    setLoading(true);
    setActionError(null);
    try {
      const data = await fetchAdminResults(pw);
      setResults(data);
      setAuthenticated(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erro ao carregar resultados.';
      if (msg.toLowerCase().includes('senha')) {
        sessionStorage.removeItem(ADMIN_SESSION_KEY);
        setAuthenticated(false);
        setPassword('');
      }
      setActionError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (password) {
      void loadResults(password);
    }
  }, [password, loadResults]);

  const duplicateSignatures = useMemo(() => {
    const counts = new Map<string, number>();
    if (!results?.ballots) return counts;
    for (const ballot of results.ballots) {
      const sig = CATEGORIES.map((c) => ballot.votes[c.id] || '').join('|');
      counts.set(sig, (counts.get(sig) ?? 0) + 1);
    }
    return counts;
  }, [results?.ballots]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setAuthError(null);
    try {
      await adminLogin(passwordInput);
      sessionStorage.setItem(ADMIN_SESSION_KEY, passwordInput);
      setPassword(passwordInput);
      setPasswordInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Falha ao autenticar.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setPassword('');
    setAuthenticated(false);
    setResults(null);
  };

  const handleDownload = async () => {
    setDownloading(true);
    setActionError(null);
    try {
      await downloadExcelReport(password);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Erro ao gerar Excel.');
    } finally {
      setDownloading(false);
    }
  };

  const handleToggleVoting = async () => {
    if (!results) return;
    setTogglingStatus(true);
    setActionError(null);
    try {
      const nextOpen = !results.votingOpen;
      await toggleVotingStatus(password, nextOpen);
      await loadResults(password);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Erro ao alterar status.');
    } finally {
      setTogglingStatus(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    setActionError(null);
    try {
      await resetAllVotes(password);
      setConfirmReset(false);
      await loadResults(password);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Erro ao zerar votos.');
    } finally {
      setResetting(false);
    }
  };

  const handleDeleteBallot = async (id: string) => {
    setDeletingId(id);
    setActionError(null);
    try {
      await deleteSingleBallot(password, id);
      setConfirmDeleteId(null);
      await loadResults(password);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Erro ao apagar resposta.');
    } finally {
      setDeletingId(null);
    }
  };

  const handleOpenQr = async () => {
    try {
      const dataUrl = await QRCode.toDataURL(shareUrl, {
        width: 320,
        margin: 2,
        color: { dark: '#14110e', light: '#ffffff' },
      });
      setQrDataUrl(dataUrl);
      setShowQrModal(true);
    } catch {
      setActionError('Não foi possível gerar o QR Code.');
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setActionError('Não foi possível copiar automaticamente.');
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-dvh flex flex-col justify-center px-4 py-10 max-w-md mx-auto animate-step">
        <button
          type="button"
          onClick={onBackToVoting}
          className="self-start mb-6 text-xs text-[#b8aa92] hover:text-[#f3d97d] flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para votação</span>
        </button>

        <div className="rounded-3xl border border-[#d4af37]/25 bg-[#15110d] p-6 sm:p-8 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl border border-[#d4af37]/35 bg-[#211a12] flex items-center justify-center text-[#e7c454] mb-4">
            <Lock className="w-7 h-7" />
          </div>

          <h1 className="font-display text-2xl font-bold gold-text-gradient">
            Painel do Organizador
          </h1>
          <p className="text-xs sm:text-sm text-[#a99c85] mt-1.5">
            Digite a senha administrativa para acompanhar os votos, gerenciar respostas e baixar a planilha Excel.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#d9ccb4] mb-1.5">
                Senha do Organizador
              </label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Digite a senha..."
                className="w-full px-4 py-3 rounded-xl bg-[#0e0b09] border border-[#d4af37]/25 text-[#f7f1e5] placeholder:text-[#6f6351] focus:outline-none focus:border-[#e7c454]"
              />
            </div>

            {authError && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn || !passwordInput}
              className="w-full py-3.5 rounded-xl gold-gradient text-[#171209] font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {loggingIn ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              <span>Entrar no Painel</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const orderedBallots = (results?.ballots ?? [])
    .map((ballot, idx) => ({ ballot, number: idx + 1 }))
    .reverse();

  return (
    <div className="min-h-dvh max-w-4xl mx-auto px-4 py-6 pb-16 animate-step">
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#d4af37]/15">
        <div>
          <button
            type="button"
            onClick={onBackToVoting}
            className="text-xs text-[#b8aa92] hover:text-[#f3d97d] flex items-center gap-1 mb-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Ir para o formulário</span>
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold gold-text-gradient">
            Apuração • Melhores do Ano
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadResults(password)}
            disabled={loading}
            className="px-3 py-2 rounded-xl border border-[#d4af37]/25 bg-[#16120e] text-xs font-semibold text-[#e7decb] flex items-center gap-1.5 hover:border-[#d4af37]/50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Atualizar</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="px-3 py-2 rounded-xl border border-[#d4af37]/20 bg-[#16120e] text-xs font-semibold text-[#a99c85] hover:text-red-300 flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sair</span>
          </button>
        </div>
      </header>

      {actionError && (
        <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs sm:text-sm text-red-200">
          {actionError}
        </div>
      )}

      {/* KPIs */}
      <section className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="rounded-2xl border border-[#d4af37]/20 bg-[#15110d] p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#9c8e78]">
            Cédulas Enviadas
          </p>
          <p className="mt-1 text-2xl sm:text-3xl font-bold text-[#f7f1e5]">
            {results?.totalBallots ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-[#d4af37]/20 bg-[#15110d] p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#9c8e78]">
            Status da Votação
          </p>
          <div className="mt-1.5 flex items-center gap-2">
            <span
              className={`inline-block w-2.5 h-2.5 rounded-full ${
                results?.votingOpen ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            <span className="text-sm sm:text-base font-bold text-[#f7f1e5]">
              {results?.votingOpen ? 'Aberta' : 'Encerrada'}
            </span>
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 rounded-2xl border border-[#d4af37]/20 bg-[#15110d] p-4">
          <p className="text-[11px] uppercase tracking-wider text-[#9c8e78]">
            Último Voto Recebido
          </p>
          <p className="mt-1 text-sm font-semibold text-[#e7decb]">
            {results?.lastVoteAt
              ? new Intl.DateTimeFormat('pt-BR', {
                  dateStyle: 'short',
                  timeStyle: 'short',
                }).format(new Date(results.lastVoteAt))
              : 'Nenhum voto ainda'}
          </p>
        </div>
      </section>

      {/* Main Actions */}
      <section className="mt-5 flex flex-col sm:flex-row gap-2.5">
        <button
          type="button"
          onClick={handleDownload}
          disabled={downloading}
          className="flex-1 py-3.5 px-5 rounded-2xl gold-gradient text-[#171209] font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(212,175,55,0.25)] disabled:opacity-60 cursor-pointer"
        >
          {downloading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          <span>Baixar Planilha Completa (.xlsx)</span>
        </button>

        <button
          type="button"
          onClick={handleOpenQr}
          className="py-3.5 px-4 rounded-2xl border border-[#d4af37]/30 bg-[#16120e] text-[#f3d97d] font-semibold text-sm flex items-center justify-center gap-2 hover:border-[#d4af37]/60 cursor-pointer"
        >
          <QrCode className="w-4 h-4" />
          <span>QR Code / Link</span>
        </button>

        <button
          type="button"
          onClick={handleToggleVoting}
          disabled={togglingStatus || !results}
          className="py-3.5 px-4 rounded-2xl border border-[#d4af37]/25 bg-[#16120e] text-[#dfd4be] font-semibold text-sm flex items-center justify-center gap-2 hover:border-[#d4af37]/50 cursor-pointer"
        >
          <Power className="w-4 h-4" />
          <span>{results?.votingOpen ? 'Encerrar Votação' : 'Reabrir Votação'}</span>
        </button>
      </section>

      {/* Reset confirmation */}
      <div className="mt-3 flex justify-end">
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="text-xs text-[#9e8872] hover:text-red-400 flex items-center gap-1.5 py-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Zerar todos os votos</span>
          </button>
        ) : (
          <div className="w-full sm:w-auto rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 flex flex-wrap items-center gap-3 text-xs">
            <span className="text-red-200 font-medium">
              Apagar todas as {results?.totalBallots ?? 0} cédulas permanentemente?
            </span>
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 rounded-lg bg-[#1c1712] text-[#dfd4be] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={resetting}
                onClick={handleReset}
                className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-bold cursor-pointer"
              >
                {resetting ? 'Apagando...' : 'Sim, zerar tudo'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-[#d4af37]/15 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('categories')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer ${
            activeTab === 'categories'
              ? 'gold-gradient text-[#171209]'
              : 'bg-[#16120e] text-[#b8aa92] border border-[#d4af37]/15'
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>Por Categoria</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('participants')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer ${
            activeTab === 'participants'
              ? 'gold-gradient text-[#171209]'
              : 'bg-[#16120e] text-[#b8aa92] border border-[#d4af37]/15'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Quadro Geral</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ballots')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer ${
            activeTab === 'ballots'
              ? 'gold-gradient text-[#171209]'
              : 'bg-[#16120e] text-[#b8aa92] border border-[#d4af37]/15'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Respostas ({results?.totalBallots ?? 0})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('certificates')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer ${
            activeTab === 'certificates'
              ? 'gold-gradient text-[#171209]'
              : 'bg-[#16120e] text-[#b8aa92] border border-[#d4af37]/15'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Certificados</span>
        </button>
      </div>

      {/* Tab 1: Categories */}
      {activeTab === 'categories' && (
        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          {results?.categories.map((cat, idx) => {
            const isExpanded = Boolean(expandedCats[cat.id]);
            const visibleStandings = isExpanded
              ? cat.standings
              : cat.standings.slice(0, 4);

            return (
              <div
                key={cat.id}
                className="rounded-2xl border border-[#d4af37]/20 bg-[#15110d] p-4 sm:p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-[#9c8e78]">
                        Categoria {idx + 1}
                      </span>
                      <h3 className="font-display text-lg font-bold text-[#f7f1e5]">
                        {cat.title}
                      </h3>
                    </div>

                    {cat.leaders.length > 0 ? (
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                          cat.isTie
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            : 'bg-[#d4af37]/15 text-[#f3d97d] border border-[#d4af37]/35'
                        }`}
                      >
                        {cat.isTie ? 'Empate' : 'Líder'}
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-[11px] bg-[#221b14] text-[#8d7f6a]">
                        Sem votos
                      </span>
                    )}
                  </div>

                  {cat.leaders.length > 0 && (
                    <div className="mb-4 rounded-xl bg-[#1d1710] border border-[#d4af37]/25 px-3.5 py-2.5 flex items-center gap-2.5">
                      <Crown className="w-4 h-4 text-[#e7c454] shrink-0" />
                      <span className="text-sm font-bold text-[#fff5d6]">
                        {cat.leaders.join(' & ')}
                      </span>
                      <span className="ml-auto text-xs text-[#c7b89c] font-semibold">
                        {cat.leaderVotes} {cat.leaderVotes === 1 ? 'voto' : 'votos'}
                      </span>
                    </div>
                  )}

                  <div className="space-y-2.5">
                    {visibleStandings.map((item) => (
                      <div key={item.name}>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span
                            className={`font-medium ${
                              item.isLeader ? 'text-[#f3d97d] font-bold' : 'text-[#ded3be]'
                            }`}
                          >
                            {item.rank}º {item.name}
                          </span>
                          <span className="text-[#a99c85]">
                            {item.votes} ({item.percentage}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-[#241d15] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              item.isLeader ? 'gold-gradient' : 'bg-[#6f5b35]'
                            }`}
                            style={{ width: `${item.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setExpandedCats((prev) => ({ ...prev, [cat.id]: !prev[cat.id] }))
                  }
                  className="mt-4 text-xs font-semibold text-[#d4af37] hover:underline self-start cursor-pointer"
                >
                  {isExpanded ? 'Mostrar menos' : 'Ver todos os 15 participantes'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 2: Participants */}
      {activeTab === 'participants' && (
        <div className="mt-5 rounded-2xl border border-[#d4af37]/20 bg-[#15110d] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#1d1711] text-[#e7c454] uppercase text-[11px] tracking-wider">
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Participante</th>
                  <th className="px-4 py-3 text-center">Prêmios em 1º</th>
                  <th className="px-4 py-3 text-center">Total de Votos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#d4af37]/10">
                {results?.participants.map((p, idx) => (
                  <tr key={p.name} className="hover:bg-[#1b1610]">
                    <td className="px-4 py-3 text-[#9c8e78] font-semibold">{idx + 1}º</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <NomineeAvatar name={p.name} size="sm" />
                        <span className="font-bold text-[#f7f1e5]">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          p.firstPlaces > 0
                            ? 'bg-[#d4af37]/20 text-[#f3d97d]'
                            : 'bg-[#221b14] text-[#8a7c67]'
                        }`}
                      >
                        {p.firstPlaces}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-[#ded3be] font-semibold">
                      {p.totalVotes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Individual Ballots (Delete individual responses) */}
      {activeTab === 'ballots' && (
        <div className="mt-5 space-y-3">
          <p className="text-xs sm:text-sm text-[#a99c85]">
            Aqui você vê cada cédula enviada (da mais recente para a mais antiga) e pode apagar alguma resposta caso alguém tenha votado repetido sem querer.
          </p>

          {orderedBallots.length === 0 ? (
            <div className="rounded-2xl border border-[#d4af37]/15 bg-[#15110d] p-8 text-center text-sm text-[#8d7f6a]">
              Nenhuma resposta registrada ainda.
            </div>
          ) : (
            orderedBallots.map(({ ballot, number }) => {
              const sig = CATEGORIES.map((c) => ballot.votes[c.id] || '').join('|');
              const isIdenticalToAnother = (duplicateSignatures.get(sig) ?? 0) > 1;
              const isExpanded = Boolean(expandedBallots[ballot.id]);
              const isConfirming = confirmDeleteId === ballot.id;
              const isDeleting = deletingId === ballot.id;

              const formattedDate = new Intl.DateTimeFormat('pt-BR', {
                dateStyle: 'short',
                timeStyle: 'medium',
              }).format(new Date(ballot.createdAt));

              return (
                <div
                  key={ballot.id}
                  className="rounded-2xl border border-[#d4af37]/20 bg-[#15110d] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-[#221a12] border border-[#d4af37]/25 text-xs font-bold text-[#f3d97d]">
                        Cédula #{number}
                      </span>
                      <span className="text-xs font-mono text-[#9c8e78]">
                        {ballot.id.slice(0, 8).toUpperCase()}
                      </span>
                      <span className="text-xs text-[#cfc3ae]">• {formattedDate}</span>

                      {isIdenticalToAnother && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-[11px] font-semibold text-amber-300">
                          <AlertTriangle className="w-3 h-3" />
                          Votos idênticos a outra cédula
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedBallots((prev) => ({
                            ...prev,
                            [ballot.id]: !prev[ballot.id],
                          }))
                        }
                        className="px-3 py-1.5 rounded-xl border border-[#d4af37]/20 bg-[#1b150f] text-xs font-semibold text-[#e7decb] flex items-center gap-1 cursor-pointer"
                      >
                        <span>{isExpanded ? 'Ocultar votos' : 'Ver votos'}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {!isConfirming ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(ballot.id)}
                          className="px-3 py-1.5 rounded-xl border border-red-500/30 bg-red-500/10 text-xs font-semibold text-red-300 hover:bg-red-500/20 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Apagar</span>
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#221b14] text-xs text-[#dfd4be] cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => void handleDeleteBallot(ballot.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-red-600 text-xs font-bold text-white flex items-center gap-1 cursor-pointer"
                          >
                            {isDeleting ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : null}
                            <span>Confirmar</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t border-[#d4af37]/10 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {CATEGORIES.map((cat) => (
                        <div
                          key={cat.id}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#110d0a] border border-[#d4af37]/10"
                        >
                          <span className="text-[#9c8e78] truncate">{cat.title}</span>
                          <span className="font-bold text-[#f7f1e5] shrink-0">
                            {ballot.votes[cat.id] || '—'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tab 4: Certificates */}
      {activeTab === 'certificates' && results && (
        <CertificateStudio categories={results.categories} />
      )}

      {/* QR Code Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl border border-[#d4af37]/35 bg-[#15110d] p-6 text-center relative">
            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              className="absolute top-4 right-4 text-[#a99c85] hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-display text-xl font-bold gold-text-gradient">
              Compartilhar Votação
            </h3>
            <p className="text-xs text-[#a99c85] mt-1">
              Mostre este QR Code ou envie o link para a galera votar no celular.
            </p>

            {qrDataUrl && (
              <div className="mt-5 inline-block p-3 rounded-2xl bg-white">
                <img src={qrDataUrl} alt="QR Code da votação" className="w-52 h-52" />
              </div>
            )}

            <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#d4af37]/25 bg-[#0e0b09] px-3 py-2">
              <span className="text-xs text-[#d9ccb4] truncate flex-1 text-left">
                {shareUrl}
              </span>
              <button
                type="button"
                onClick={handleCopyLink}
                className="px-3 py-1.5 rounded-lg gold-gradient text-[#171209] text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
