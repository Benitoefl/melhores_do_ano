import { AlertCircle, ChevronLeft, Edit3, Loader2, Send, Sparkles } from 'lucide-react';
import type { Category, VotesMap } from '../types';
import { CategoryIcon } from './CategoryIcon';
import { NomineeAvatar } from './NomineeAvatar';

interface ReviewScreenProps {
  categories: Category[];
  votes: VotesMap;
  submitting: boolean;
  error: string | null;
  onEditCategory: (index: number) => void;
  onBack: () => void;
  onSubmit: () => void;
}

export function ReviewScreen({
  categories,
  votes,
  submitting,
  error,
  onEditCategory,
  onBack,
  onSubmit,
}: ReviewScreenProps) {
  const missingCount = categories.filter((c) => !votes[c.id]).length;

  return (
    <div className="min-h-dvh flex flex-col max-w-2xl mx-auto">
      <header className="sticky top-0 z-20 backdrop-blur-md bg-[#0b0907]/90 border-b border-[#d4af37]/15 px-4 py-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#e7c454] font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Etapa Final
            </span>
            <h2 className="font-display text-xl sm:text-2xl font-bold gold-text-gradient">
              Resumo dos seus Votos
            </h2>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-[#1a1510] border border-[#d4af37]/25 text-[#d9ccb4]">
            {categories.length - missingCount}/{categories.length}
          </span>
        </div>
      </header>

      <main className="flex-1 px-4 pt-5 pb-32 space-y-2.5 animate-step">
        <p className="text-xs sm:text-sm text-[#b9ab94] mb-3">
          Confira suas escolhas abaixo. Se quiser mudar alguma categoria, toque em{' '}
          <strong className="text-[#f3d97d]">Alterar</strong> antes de enviar.
        </p>

        {error && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3.5 flex items-start gap-2.5 text-red-200 text-xs sm:text-sm">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <div className="space-y-2">
          {categories.map((cat, idx) => {
            const chosen = votes[cat.id];
            return (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-[#d4af37]/18 bg-[#15110d]/95"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {chosen ? (
                    <NomineeAvatar name={chosen} selected size="sm" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-[#201912] border border-[#d4af37]/25 flex items-center justify-center text-[#e7c454] shrink-0">
                      <CategoryIcon name={cat.icon} className="w-4 h-4" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-[#9c8e78] font-medium">
                      {idx + 1}. {cat.title}
                    </p>
                    <p
                      className={`text-sm sm:text-base font-bold truncate ${
                        chosen ? 'text-[#fff7e2]' : 'text-red-400'
                      }`}
                    >
                      {chosen || 'Não selecionado'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => onEditCategory(idx)}
                  className="px-3 py-2 rounded-xl border border-[#d4af37]/25 bg-[#1d1711] hover:border-[#d4af37]/60 text-xs font-semibold text-[#f3d97d] flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Alterar</span>
                </button>
              </div>
            );
          })}
        </div>
      </main>

      <footer className="fixed bottom-0 inset-x-0 z-20 backdrop-blur-md bg-[#0b0907]/95 border-t border-[#d4af37]/15 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <button
            type="button"
            disabled={submitting}
            onClick={onBack}
            className="px-4 py-3.5 rounded-xl border border-[#d4af37]/25 bg-[#17130e] text-[#dfd4be] text-sm font-semibold flex items-center justify-center gap-1.5 hover:border-[#d4af37]/50 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Voltar</span>
          </button>

          <button
            type="button"
            disabled={submitting || missingCount > 0}
            onClick={onSubmit}
            className="flex-1 py-3.5 px-5 rounded-xl gold-gradient text-[#171209] font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_8px_28px_rgba(212,175,55,0.3)] disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.99] transition cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Enviando votos...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Confirmar e Enviar Votos</span>
              </>
            )}
          </button>
        </div>
      </footer>
    </div>
  );
}
