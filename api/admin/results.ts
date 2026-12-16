import type { VercelRequest, VercelResponse } from '@vercel/node';
import { computeResults } from '../../shared/storage.js';
import { assertAdmin, assertMethod, sendServerError } from '../../shared/http.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!assertMethod(req, res, 'GET')) return;
  if (!assertAdmin(req, res)) return;
  try {
    const results = await computeResults();
    res.status(200).json({
      totalBallots: results.totalBallots,
      votingOpen: results.votingOpen,
      lastVoteAt: results.lastVoteAt,
      categories: results.categories,
      participants: results.participants,
      ballots: results.ballots,
    });
  } catch (err) {
    sendServerError(res, err);
  }
}
