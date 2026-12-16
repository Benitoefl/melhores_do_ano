import { CheckCircle2, Sparkles, Trophy } from 'lucide-react';

interface SuccessScreenProps {
  ballotId: string;
  onGoHome: () => void;
}

export function SuccessScreen({ ballotId, onGoHome }: SuccessScreenProps) {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-4 py-10 max-w-lg mx-auto text-center animate-step">
      <div className="relative mb-6">
        <div className="absolute -inset-6 rounded-full bg-[#d4af37]/20 blur-2xl" />
        <div className="relative w-24 h-24 rounded-3xl border border-[#d4af37]/50 bg-gradient-to-b from-[#292014] to-[#130f0a] flex items-center justify-center shadow-[0_0_50px_rgba(212,175,55,0.25)]">
          <Trophy className="w-12 h-12 text-[#f3d97d]" />
        </div>
      </div>

      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 mb-4">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Voto Confirmado
      </span>

      <h1 className="font-display text-3xl font-bold gold-text-gradient">
        Obrigado por Participar!
      </h1>
      <p className="mt-3 text-sm sm:text-base text-[#cfc3ae] leading-relaxed">
        Sua cédula anônima foi computada com sucesso. Prepare a torcida e aproveite a confraternização!
      </p>

      <div className="mt-6 w-full rounded-2xl border border-[#d4af37]/20 bg-[#15110d] p-4 flex items-center justify-between text-xs">
        <span className="text-[#9e907a] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
          Código da cédula
        </span>
        <span className="font-mono font-semibold text-[#f3d97d]">
          #{ballotId.slice(0, 8).toUpperCase()}
        </span>
      </div>

      <div className="mt-8 w-full">
        <button
          type="button"
          onClick={onGoHome}
          className="w-full py-3.5 px-6 rounded-2xl gold-gradient text-[#171209] font-bold text-sm sm:text-base shadow-[0_8px_24px_rgba(212,175,55,0.25)] cursor-pointer"
        >
          Voltar para a Tela Inicial
        </button>
      </div>
    </div>
  );
}
