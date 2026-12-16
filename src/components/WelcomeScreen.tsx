import { Award, CheckCircle2, ShieldCheck, Sparkles, Trophy } from 'lucide-react';

interface WelcomeScreenProps {
  eventTitle: string;
  eventSubtitle: string;
  votingOpen: boolean;
  alreadyVotedOnDevice: boolean;
  hasDraft: boolean;
  onStart: () => void;
  onResumeDraft: () => void;
  onOpenAdmin: () => void;
}

export function WelcomeScreen({
  eventTitle,
  eventSubtitle,
  votingOpen,
  alreadyVotedOnDevice,
  hasDraft,
  onStart,
  onResumeDraft,
  onOpenAdmin,
}: WelcomeScreenProps) {
  return (
    <div className="min-h-dvh flex flex-col justify-between px-4 py-6 sm:py-10 max-w-xl mx-auto animate-step">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onOpenAdmin}
          className="text-xs text-[#a99c85] hover:text-[#f3d97d] transition-colors px-3 py-1.5 rounded-full border border-[#d4af37]/20 bg-[#16120e]/80 cursor-pointer"
        >
          Área do Organizador
        </button>
      </div>

      <main className="my-auto py-6 flex flex-col items-center text-center">
        <div className="relative mb-6">
          <div className="absolute -inset-4 rounded-full bg-[#d4af37]/15 blur-2xl" />
          <div className="relative w-20 h-20 rounded-2xl border border-[#d4af37]/40 bg-gradient-to-b from-[#251e15] to-[#120e0a] flex items-center justify-center shadow-[0_0_40px_rgba(212,175,55,0.2)]">
            <Trophy className="w-10 h-10 text-[#e7c454]" />
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] uppercase tracking-[0.2em] font-semibold text-[#f3d97d] bg-[#d4af37]/10 border border-[#d4af37]/30 mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          Edição Especial
        </span>

        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-wide gold-text-gradient leading-tight">
          {eventTitle}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#cfc3ae] font-medium">
          {eventSubtitle}
        </p>

        <div className="mt-8 w-full rounded-2xl border border-[#d4af37]/20 bg-[#15110d]/90 p-5 text-left shadow-xl">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#d4af37] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#f7f1e5]">Votação 100% anônima</p>
              <p className="text-xs text-[#a99c85] mt-0.5">
                Não precisa se identificar. No final, você confere o resumo antes de confirmar.
              </p>
            </div>
          </div>
        </div>

        {!votingOpen ? (
          <div className="mt-7 w-full rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 text-center">
            <Award className="w-7 h-7 text-amber-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-amber-200">
              A votação foi encerrada pelo organizador!
            </p>
            <p className="text-xs text-amber-200/75 mt-1">
              Os vencedores serão anunciados na premiação. Fique ligado!
            </p>
          </div>
        ) : (
          <div className="mt-7 w-full space-y-3">
            {alreadyVotedOnDevice && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 flex items-center gap-2.5 text-left">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <p className="text-xs text-emerald-200 leading-relaxed">
                  Seu voto já foi registrado neste aparelho.
                </p>
              </div>
            )}

            {hasDraft ? (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={onResumeDraft}
                  className="w-full py-4 px-6 rounded-2xl gold-gradient text-[#171209] font-bold text-base shadow-[0_10px_30px_rgba(212,175,55,0.28)] active:scale-[0.99] transition-transform cursor-pointer"
                >
                  Continuar Votação em Andamento
                </button>
                <button
                  type="button"
                  onClick={onStart}
                  className="w-full py-3 px-6 rounded-2xl border border-[#d4af37]/30 bg-[#19140f] text-[#e7d8be] font-semibold text-sm hover:border-[#d4af37]/60 transition-colors cursor-pointer"
                >
                  Recomeçar do Zero
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onStart}
                className="w-full py-4 px-6 rounded-2xl gold-gradient text-[#171209] font-bold text-base shadow-[0_10px_30px_rgba(212,175,55,0.28)] active:scale-[0.99] transition-transform cursor-pointer"
              >
                Começar Votação
              </button>
            )}
          </div>
        )}
      </main>

      <footer className="text-center text-[11px] text-[#7e725e] pt-4">
        Prêmio Melhores do Ano • Boa sorte a todos os indicados!
      </footer>
    </div>
  );
}
