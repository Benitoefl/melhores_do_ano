import { Check, ChevronLeft, ChevronRight, ClipboardCheck } from 'lucide-react';
import type { Category } from '../types';
import { CategoryIcon } from './CategoryIcon';
import { NomineeAvatar } from './NomineeAvatar';

interface CategoryStepProps {
  category: Category;
  stepIndex: number;
  totalSteps: number;
  nominees: string[];
  selectedNominee?: string;
  editingFromReview: boolean;
  onSelect: (nominee: string) => void;
  onPrev: () => void;
  onNext: () => void;
  onReturnToReview: () => void;
}

export function CategoryStep({
  category,
  stepIndex,
  totalSteps,
  nominees,
  selectedNominee,
  editingFromReview,
  onSelect,
  onPrev,
  onNext,
  onReturnToReview,
}: CategoryStepProps) {
  const progressPct = Math.round(((stepIndex + 1) / totalSteps) * 100);
  const isLastStep = stepIndex === totalSteps - 1;

  return (
    <div className="min-h-dvh flex flex-col max-w-2xl mx-auto">
      <header className="sticky top-0 z-20 backdrop-blur-md bg-[#0b0907]/90 border-b border-[#d4af37]/15 px-4 pt-3.5 pb-3">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-semibold text-[#e7c454] uppercase tracking-wider">
            Categoria {stepIndex + 1} de {totalSteps}
          </span>
          <span className="text-[#a99c85] font-medium">{progressPct}%</span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[#241d15] overflow-hidden">
          <div
            className="h-full gold-gradient rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      <main key={category.id} className="flex-1 px-4 pt-6 pb-28 animate-step">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-13 h-13 rounded-2xl border border-[#d4af37]/35 bg-[#1b150f] flex items-center justify-center text-[#e7c454] mb-3 shadow-[0_0_25px_rgba(212,175,55,0.12)]">
            <CategoryIcon name={category.icon} className="w-6 h-6" />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold gold-text-gradient leading-snug">
            {category.title}
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-[#b9ab94] max-w-md">
            {category.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
          {nominees.map((nominee) => {
            const isSelected = selectedNominee === nominee;
            return (
              <button
                key={nominee}
                type="button"
                onClick={() => onSelect(nominee)}
                aria-pressed={isSelected}
                className={`group relative flex items-center gap-2.5 p-2.5 sm:p-3 rounded-2xl border text-left transition-all cursor-pointer min-h-[64px] active:scale-[0.98] ${
                  isSelected
                    ? 'border-[#e7c454] bg-gradient-to-br from-[#2a2012] to-[#1a140c] shadow-[0_0_20px_rgba(212,175,55,0.22)]'
                    : 'border-[#d4af37]/15 bg-[#15110d]/90 hover:border-[#d4af37]/40 hover:bg-[#1c1610]'
                }`}
              >
                <NomineeAvatar name={nominee} selected={isSelected} size="md" />
                <span
                  className={`text-sm sm:text-[15px] font-semibold truncate flex-1 ${
                    isSelected ? 'text-[#fff7e2]' : 'text-[#e7decb]'
                  }`}
                >
                  {nominee}
                </span>
                {isSelected && (
                  <span className="w-5 h-5 rounded-full bg-[#e7c454] text-[#171209] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </main>

      <footer className="fixed bottom-0 inset-x-0 z-20 backdrop-blur-md bg-[#0b0907]/95 border-t border-[#d4af37]/15 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={onPrev}
            className="px-4 py-3.5 rounded-xl border border-[#d4af37]/25 bg-[#17130e] text-[#dfd4be] text-sm font-semibold flex items-center justify-center gap-1.5 hover:border-[#d4af37]/50 active:scale-[0.98] transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Anterior</span>
          </button>

          {editingFromReview ? (
            <button
              type="button"
              disabled={!selectedNominee}
              onClick={onReturnToReview}
              className="flex-1 py-3.5 px-5 rounded-xl gold-gradient text-[#171209] font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(212,175,55,0.25)] disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.99] transition cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>Voltar para Revisão</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={!selectedNominee}
              onClick={onNext}
              className="flex-1 py-3.5 px-5 rounded-xl gold-gradient text-[#171209] font-bold text-sm sm:text-base flex items-center justify-center gap-1.5 shadow-[0_8px_24px_rgba(212,175,55,0.25)] disabled:opacity-35 disabled:cursor-not-allowed active:scale-[0.99] transition cursor-pointer"
            >
              <span>{isLastStep ? 'Revisar Votos' : 'Próxima Categoria'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
