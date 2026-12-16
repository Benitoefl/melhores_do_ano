import type { VercelRequest, VercelResponse } from '@vercel/node';
import { buildResultsWorkbook } from '../../shared/excel.js';
import { computeResults } from '../../shared/storage.js';
import { assertAdmin, assertMethod, sendServerError } from '../../shared/http.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!assertMethod(req, res, 'GET')) return;
  if (!assertAdmin(req, res)) return;
  try {
    const results = await computeResults();
    const buffer = await buildResultsWorkbook(results);
    const filename = `Melhores_do_Ano_Resultados_${new Date().toISOString().slice(0, 10)}.xlsx`;

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.status(200).send(buffer);
  } catch (err) {
    sendServerError(res, err);
  }
}
