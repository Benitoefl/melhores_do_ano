import type { Category, VotesMap } from '../shared/config';

export type { Category, VotesMap };

export interface AppConfigResponse {
  eventTitle: string;
  eventSubtitle: string;
  categories: Category[];
  nominees: string[];
  votingOpen: boolean;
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

export interface BallotRecord {
  id: string;
  createdAt: string;
  votes: VotesMap;
}

export interface AdminResultsResponse {
  totalBallots: number;
  votingOpen: boolean;
  lastVoteAt: string | null;
  categories: CategoryResult[];
  participants: ParticipantSummary[];
  ballots: BallotRecord[];
}
