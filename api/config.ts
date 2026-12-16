import type { VercelRequest, VercelResponse } from '@vercel/node';
import { CATEGORIES, EVENT_SUBTITLE, EVENT_TITLE, NOMINEES } from '../shared/config.js';
import { isVotingOpen } from '../shared/storage.js';
import { assertMethod, sendServerError } from '../shared/http.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!assertMethod(req, res, 'GET')) return;
  try {
    const votingOpen = await isVotingOpen();
    res.status(200).json({
      eventTitle: EVENT_TITLE,
      eventSubtitle: EVENT_SUBTITLE,
      categories: CATEGORIES,
      nominees: NOMINEES,
      votingOpen,
    });
  } catch (err) {
    sendServerError(res, err);
  }
}
