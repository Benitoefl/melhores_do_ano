import { CATEGORIES, NOMINEES, type VotesMap } from './config.js';

export interface BallotRecord {
  id: string;
  createdAt: string;
  votes: VotesMap;
}

export interface NomineeTally {
  name: string;
  votes: number;
  percentage: number;
  rank: number;
  isLeader: boolean;
}

export interface CategoryResult {
  id: string;
  title: string;
  totalVotes: number;
  leaders: string[];
  leaderVotes: number;
  isTie: boolean;
  standings: NomineeTally[];
}

export interface ParticipantSummary {
  name: string;
  totalVotes: number;
  firstPlaces: number;
  votesByCategory: Record<string, number>;
}

export interface AdminResults {
  totalBallots: number;
  votingOpen: boolean;
  lastVoteAt: string | null;
  categories: CategoryResult[];
  participants: ParticipantSummary[];
  ballots: BallotRecord[];
}

export function validateVotes(
  votes: unknown
): { ok: true; clean: VotesMap } | { ok: false; error: string } {
  if (!votes || typeof votes !== 'object' || Array.isArray(votes)) {
    return { ok: false, error: 'Formato de votos inválido.' };
  }

  const input = votes as Record<string, unknown>;
  const clean: VotesMap = {};
  const nomineeSet = new Set(NOMINEES);

  for (const category of CATEGORIES) {
    const chosen = input[category.id];
    if (typeof chosen !== 'string' || !nomineeSet.has(chosen)) {
      return {
        ok: false,
        error: `Selecione um participante válido para "${category.title}".`,
      };
    }
    clean[category.id] = chosen;
  }

  return { ok: true, clean };
}

export function computeResultsFromData(
  ballots: BallotRecord[],
  votingOpen: boolean
): AdminResults {
  const totalBallots = ballots.length;
  const lastVoteAt = totalBallots > 0 ? ballots[totalBallots - 1].createdAt : null;

  const participantMap = new Map<string, ParticipantSummary>();
  for (const name of NOMINEES) {
    participantMap.set(name, {
      name,
      totalVotes: 0,
      firstPlaces: 0,
      votesByCategory: {},
    });
  }

  const categories: CategoryResult[] = CATEGORIES.map((category) => {
    const counts = new Map<string, number>();
    for (const nominee of NOMINEES) {
      counts.set(nominee, 0);
    }

    for (const ballot of ballots) {
      const picked = ballot.votes[category.id];
      if (picked && counts.has(picked)) {
        counts.set(picked, (counts.get(picked) ?? 0) + 1);
      }
    }

    const totalVotes = Array.from(counts.values()).reduce((sum, n) => sum + n, 0);

    const sorted = Array.from(counts.entries())
      .map(([name, votes]) => ({ name, votes }))
      .sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name, 'pt-BR'));

    const leaderVotes = sorted[0]?.votes ?? 0;
    const leaders =
      leaderVotes > 0
        ? sorted.filter((item) => item.votes === leaderVotes).map((item) => item.name)
        : [];
    const isTie = leaders.length > 1;

    let currentRank = 0;
    let lastVotes = -1;
    const standings: NomineeTally[] = sorted.map((item, idx) => {
      if (item.votes !== lastVotes) {
        currentRank = idx + 1;
        lastVotes = item.votes;
      }
      const isLeader = leaderVotes > 0 && item.votes === leaderVotes;

      const summary = participantMap.get(item.name)!;
      summary.totalVotes += item.votes;
      summary.votesByCategory[category.id] = item.votes;
      if (isLeader) {
        summary.firstPlaces += 1;
      }

      return {
        name: item.name,
        votes: item.votes,
        percentage: totalVotes > 0 ? Number(((item.votes / totalVotes) * 100).toFixed(1)) : 0,
        rank: currentRank,
        isLeader,
      };
    });

    return {
      id: category.id,
      title: category.title,
      totalVotes,
      leaders,
      leaderVotes,
      isTie,
      standings,
    };
  });

  const participants = Array.from(participantMap.values()).sort(
    (a, b) =>
      b.firstPlaces - a.firstPlaces ||
      b.totalVotes - a.totalVotes ||
      a.name.localeCompare(b.name, 'pt-BR')
  );

  return {
    totalBallots,
    votingOpen,
    lastVoteAt,
    categories,
    participants,
    ballots,
  };
}
