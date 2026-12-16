import { useEffect, useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import { fetchConfig, submitBallot } from './api';
import type { AppConfigResponse, VotesMap } from './types';
import { WelcomeScreen } from './components/WelcomeScreen';
import { CategoryStep } from './components/CategoryStep';
import { ReviewScreen } from './components/ReviewScreen';
import { SuccessScreen } from './components/SuccessScreen';
import { AdminPanel } from './components/AdminPanel';

type Screen = 'welcome' | 'voting' | 'review' | 'success' | 'admin';

const DRAFT_STORAGE_KEY = 'confra_votes_draft_v1';
const VOTED_STORAGE_KEY = 'confra_already_voted_v1';

function loadDraft(): VotesMap {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as VotesMap) : {};
  } catch {
    return {};
  }
}

export function App() {
  const [config, setConfig] = useState<AppConfigResponse | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [screen, setScreen] = useState<Screen>(() =>
    window.location.pathname.startsWith('/admin') ? 'admin' : 'welcome'
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [votes, setVotes] = useState<VotesMap>(() => loadDraft());
  const [editingFromReview, setEditingFromReview] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [lastBallotId, setLastBallotId] = useState('');
  const [alreadyVotedOnDevice, setAlreadyVotedOnDevice] = useState<boolean>(
    () => Boolean(localStorage.getItem(VOTED_STORAGE_KEY))
  );

  const loadAppConfig = async () => {
    setLoadError(null);
    try {
      const data = await fetchConfig();
      setConfig(data);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Não foi possível conectar ao servidor.'
      );
    }
  };

  useEffect(() => {
    void loadAppConfig();
  }, []);

  useEffect(() => {
    const onPopState = () => {
      if (window.location.pathname.startsWith('/admin')) {
        setScreen('admin');
      } else {
        setScreen('welcome');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(votes));
    } catch {
      // ignore storage quota errors
    }
  }, [votes]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [screen, stepIndex]);

  const navigateTo = (target: Screen) => {
    if (target === 'admin' && !window.location.pathname.startsWith('/admin')) {
      window.history.pushState({}, '', '/admin');
    } else if (target !== 'admin' && window.location.pathname.startsWith('/admin')) {
      window.history.pushState({}, '', '/');
    }
    setScreen(target);
  };

  const handleStartFresh = () => {
    setVotes({});
    setStepIndex(0);
    setEditingFromReview(false);
    setSubmitError(null);
    navigateTo('voting');
  };

  const handleResumeDraft = () => {
    if (!config) return;
    const firstUnanswered = config.categories.findIndex((c) => !votes[c.id]);
    if (firstUnanswered === -1) {
      navigateTo('review');
    } else {
      setStepIndex(firstUnanswered);
      setEditingFromReview(false);
      navigateTo('voting');
    }
  };

  const handleSelectNominee = (categoryId: string, nominee: string) => {
    setVotes((prev) => ({ ...prev, [categoryId]: nominee }));
  };

  const handlePrevStep = () => {
    if (editingFromReview) {
      setEditingFromReview(false);
      navigateTo('review');
      return;
    }
    if (stepIndex === 0) {
      navigateTo('welcome');
    } else {
      setStepIndex((i) => i - 1);
    }
  };

  const handleNextStep = () => {
    if (!config) return;
    if (stepIndex < config.categories.length - 1) {
      setStepIndex((i) => i + 1);
    } else {
      navigateTo('review');
    }
  };

  const handleEditFromReview = (idx: number) => {
    setStepIndex(idx);
    setEditingFromReview(true);
    navigateTo('voting');
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await submitBallot(votes);
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      localStorage.setItem(VOTED_STORAGE_KEY, res.ballotId);
      setAlreadyVotedOnDevice(true);
      setVotes({});
      setLastBallotId(res.ballotId);
      navigateTo('success');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Erro ao enviar votos.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadError) {
    return (
      <div className="min-h-dvh gala-spotlight flex flex-col items-center justify-center px-4 text-center">
        <p className="text-sm text-red-300 mb-4">{loadError}</p>
        <button
          type="button"
          onClick={() => void loadAppConfig()}
          className="px-5 py-3 rounded-xl gold-gradient text-[#171209] font-bold text-sm flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Tentar novamente</span>
        </button>
      </div>
    );
  }

  if (!config) {
    return (
      <div className="min-h-dvh gala-spotlight flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-[#e7c454] animate-spin" />
        <p className="text-xs text-[#a99c85] tracking-wider uppercase">
          Preparando a premiação...
        </p>
      </div>
    );
  }

  const hasDraft =
    Object.keys(votes).length > 0 &&
    config.categories.some((c) => Boolean(votes[c.id]));

  const currentCategory = config.categories[stepIndex];

  return (
    <div className="min-h-dvh gala-spotlight">
      {screen === 'welcome' && (
        <WelcomeScreen
          eventTitle={config.eventTitle}
          eventSubtitle={config.eventSubtitle}
          votingOpen={config.votingOpen}
          alreadyVotedOnDevice={alreadyVotedOnDevice}
          hasDraft={hasDraft}
          onStart={handleStartFresh}
          onResumeDraft={handleResumeDraft}
          onOpenAdmin={() => navigateTo('admin')}
        />
      )}

      {screen === 'voting' && currentCategory && (
        <CategoryStep
          category={currentCategory}
          stepIndex={stepIndex}
          totalSteps={config.categories.length}
          nominees={config.nominees}
          selectedNominee={votes[currentCategory.id]}
          editingFromReview={editingFromReview}
          onSelect={(nominee) => handleSelectNominee(currentCategory.id, nominee)}
          onPrev={handlePrevStep}
          onNext={handleNextStep}
          onReturnToReview={() => {
            setEditingFromReview(false);
            navigateTo('review');
          }}
        />
      )}

      {screen === 'review' && (
        <ReviewScreen
          categories={config.categories}
          votes={votes}
          submitting={submitting}
          error={submitError}
          onEditCategory={handleEditFromReview}
          onBack={() => {
            setStepIndex(config.categories.length - 1);
            navigateTo('voting');
          }}
          onSubmit={handleSubmit}
        />
      )}

      {screen === 'success' && (
        <SuccessScreen
          ballotId={lastBallotId}
          onGoHome={() => {
            void loadAppConfig();
            navigateTo('welcome');
          }}
        />
      )}

      {screen === 'admin' && (
        <AdminPanel
          onBackToVoting={() => {
            void loadAppConfig();
            navigateTo('welcome');
          }}
        />
      )}
    </div>
  );
}

export default App;
