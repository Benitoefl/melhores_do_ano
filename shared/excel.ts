import ExcelJS from 'exceljs';
import { CATEGORIES, EVENT_SUBTITLE, EVENT_TITLE } from './config.js';
import type { AdminResults } from './results.js';

const GALA_BLACK = 'FF14110E';
const GALA_DARK = 'FF1E1914';
const GALA_GOLD = 'FFD4AF37';
const GALA_GOLD_SOFT = 'FFFBF4DC';
const GALA_CREAM = 'FFF9F7F2';
const BORDER_GRAY = 'FFD9D2C5';
const TEXT_DARK = 'FF1A1612';
const TEXT_MUTED = 'FF5C5346';

function formatDateTimePtBr(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'medium',
    timeZone: 'America/Sao_Paulo',
  }).format(date);
}

function applyThinBorder(cell: ExcelJS.Cell, color = BORDER_GRAY): void {
  cell.border = {
    top: { style: 'thin', color: { argb: color } },
    left: { style: 'thin', color: { argb: color } },
    bottom: { style: 'thin', color: { argb: color } },
    right: { style: 'thin', color: { argb: color } },
  };
}

function addBanner(
  sheet: ExcelJS.Worksheet,
  title: string,
  subtitle: string,
  columnCount: number
): void {
  sheet.mergeCells(1, 1, 1, columnCount);
  const titleCell = sheet.getCell(1, 1);
  titleCell.value = title;
  titleCell.font = { name: 'Calibri', size: 16, bold: true, color: { argb: GALA_GOLD } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GALA_BLACK } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  sheet.getRow(1).height = 32;

  sheet.mergeCells(2, 1, 2, columnCount);
  const subCell = sheet.getCell(2, 1);
  subCell.value = subtitle;
  subCell.font = { name: 'Calibri', size: 10, italic: true, color: { argb: 'FFE7DEC8' } };
  subCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GALA_DARK } };
  subCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  sheet.getRow(2).height = 22;
}

function styleTableHeader(row: ExcelJS.Row): void {
  row.height = 26;
  row.eachCell((cell) => {
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: GALA_GOLD } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: GALA_BLACK } };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    applyThinBorder(cell, 'FF3B3328');
  });
}

export async function buildResultsWorkbook(results: AdminResults): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = EVENT_TITLE;
  workbook.created = new Date();

  const generatedAt = formatDateTimePtBr(new Date().toISOString());
  const statusLabel = results.votingOpen ? 'Votação Aberta' : 'Votação Encerrada';
  const metaLine = `${EVENT_SUBTITLE} • Total de Cédulas: ${results.totalBallots} • Status: ${statusLabel} • Gerado em: ${generatedAt}`;

  // ABA 1: Resumo dos Vencedores
  const summarySheet = workbook.addWorksheet('Resumo dos Vencedores', {
    views: [{ state: 'frozen', ySplit: 4 }],
  });

  addBanner(
    summarySheet,
    `${EVENT_TITLE.toUpperCase()} — RESUMO DOS VENCEDORES`,
    metaLine,
    9
  );
  summarySheet.addRow([]);

  const summaryHeader = summarySheet.addRow([
    '#',
    'Categoria',
    'Vencedor(a) / Empate',
    'Votos (1º)',
    'Total de Votos',
    '% do Vencedor',
    '2º Lugar',
    '3º Lugar',
    'Status',
  ]);
  styleTableHeader(summaryHeader);

  results.categories.forEach((cat, idx) => {
    const runnerUps = cat.standings.filter((s) => s.votes > 0 && !s.isLeader);
    const second = runnerUps[0] ? `${runnerUps[0].name} (${runnerUps[0].votes})` : '—';
    const third = runnerUps[1] ? `${runnerUps[1].name} (${runnerUps[1].votes})` : '—';

    const winnerText = cat.leaders.length > 0 ? cat.leaders.join(' / ') : 'Sem votos';
    const winnerPct =
      cat.totalVotes > 0 && cat.leaderVotes > 0
        ? cat.leaderVotes / cat.totalVotes
        : 0;
    const catStatus =
      cat.leaders.length === 0 ? 'Sem votos' : cat.isTie ? 'Empate' : 'Definido';

    const row = summarySheet.addRow([
      idx + 1,
      cat.title,
      winnerText,
      cat.leaderVotes,
      cat.totalVotes,
      winnerPct,
      second,
      third,
      catStatus,
    ]);
    row.height = 24;

    const bgColor = idx % 2 === 0 ? 'FFFFFFFF' : GALA_CREAM;
    row.eachCell((cell, colNum) => {
      cell.font = {
        name: 'Calibri',
        size: 11,
        bold: colNum === 3,
        color: { argb: TEXT_DARK },
      };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: colNum === 3 && cat.leaders.length > 0 ? GALA_GOLD_SOFT : bgColor },
      };
      cell.alignment = {
        vertical: 'middle',
        horizontal:
          colNum === 1 || colNum === 4 || colNum === 5 || colNum === 6 || colNum === 9
            ? 'center'
            : 'left',
        wrapText: true,
      };
      applyThinBorder(cell);
    });

    row.getCell(6).numFmt = '0.0%';
    if (catStatus === 'Empate') {
      row.getCell(9).font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFB45309' } };
    } else if (catStatus === 'Definido') {
      row.getCell(9).font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF15803D' } };
    } else {
      row.getCell(9).font = { name: 'Calibri', size: 11, color: { argb: TEXT_MUTED } };
    }
  });

  summarySheet.columns = [
    { width: 6 },
    { width: 28 },
    { width: 28 },
    { width: 13 },
    { width: 15 },
    { width: 15 },
    { width: 24 },
    { width: 24 },
    { width: 14 },
  ];

  // ABA 2: Ranking Completo por Categoria
  const rankingSheet = workbook.addWorksheet('Ranking Completo', {
    views: [{ state: 'frozen', ySplit: 4 }],
  });

  addBanner(
    rankingSheet,
    `${EVENT_TITLE.toUpperCase()} — RANKING COMPLETO POR CATEGORIA`,
    metaLine,
    6
  );
  rankingSheet.addRow([]);

  const rankHeader = rankingSheet.addRow([
    'Categoria',
    'Posição',
    'Participante',
    'Votos',
    '% na Categoria',
    'Destaque',
  ]);
  styleTableHeader(rankHeader);

  results.categories.forEach((cat) => {
    cat.standings.forEach((item, idx) => {
      const highlight = item.isLeader ? (cat.isTie ? 'Empate em 1º' : '1º Lugar') : '';
      const row = rankingSheet.addRow([
        cat.title,
        `${item.rank}º`,
        item.name,
        item.votes,
        cat.totalVotes > 0 ? item.votes / cat.totalVotes : 0,
        highlight,
      ]);
      row.height = 20;

      const rowBg = item.isLeader
        ? GALA_GOLD_SOFT
        : idx % 2 === 0
          ? 'FFFFFFFF'
          : GALA_CREAM;

      row.eachCell((cell, colNum) => {
        cell.font = {
          name: 'Calibri',
          size: 10.5,
          bold: item.isLeader,
          color: { argb: TEXT_DARK },
        };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: rowBg } };
        cell.alignment = {
          vertical: 'middle',
          horizontal: colNum === 2 || colNum === 4 || colNum === 5 || colNum === 6 ? 'center' : 'left',
        };
        applyThinBorder(cell);
      });
      row.getCell(5).numFmt = '0.0%';
    });
  });

  rankingSheet.autoFilter = {
    from: { row: 4, column: 1 },
    to: { row: 4 + results.categories.length * 15, column: 6 },
  };
  rankingSheet.columns = [
    { width: 28 },
    { width: 11 },
    { width: 22 },
    { width: 11 },
    { width: 16 },
    { width: 18 },
  ];

  // ABA 3: Matriz por Participante
  const matrixColCount = 3 + CATEGORIES.length;
  const matrixSheet = workbook.addWorksheet('Matriz por Participante', {
    views: [{ state: 'frozen', xSplit: 1, ySplit: 4 }],
  });

  addBanner(
    matrixSheet,
    `${EVENT_TITLE.toUpperCase()} — MATRIZ GERAL POR PARTICIPANTE`,
    metaLine,
    matrixColCount
  );
  matrixSheet.addRow([]);

  const matrixHeader = matrixSheet.addRow([
    'Participante',
    ...CATEGORIES.map((c) => c.title),
    'Total de Votos',
    'Prêmios em 1º',
  ]);
  styleTableHeader(matrixHeader);
  matrixHeader.height = 34;

  results.participants.forEach((participant, idx) => {
    const row = matrixSheet.addRow([
      participant.name,
      ...CATEGORIES.map((c) => participant.votesByCategory[c.id] ?? 0),
      participant.totalVotes,
      participant.firstPlaces,
    ]);
    row.height = 22;

    const bg = idx % 2 === 0 ? 'FFFFFFFF' : GALA_CREAM;
    row.eachCell((cell, colNum) => {
      const isSummaryCol = colNum >= matrixColCount - 1;
      cell.font = {
        name: 'Calibri',
        size: 10.5,
        bold: colNum === 1 || isSummaryCol,
        color: { argb: TEXT_DARK },
      };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: {
          argb:
            colNum === matrixColCount && participant.firstPlaces > 0
              ? GALA_GOLD_SOFT
              : bg,
        },
      };
      cell.alignment = {
        vertical: 'middle',
        horizontal: colNum === 1 ? 'left' : 'center',
      };
      applyThinBorder(cell);
    });
  });

  matrixSheet.columns = [
    { width: 20 },
    ...CATEGORIES.map(() => ({ width: 18 })),
    { width: 15 },
    { width: 15 },
  ];

  // ABA 4: Votos Detalhados (Cédulas)
  const ballotsColCount = 2 + CATEGORIES.length;
  const ballotsSheet = workbook.addWorksheet('Votos Detalhados', {
    views: [{ state: 'frozen', xSplit: 2, ySplit: 4 }],
  });

  addBanner(
    ballotsSheet,
    `${EVENT_TITLE.toUpperCase()} — REGISTRO DE CÉDULAS ANÔNIMAS`,
    metaLine,
    ballotsColCount
  );
  ballotsSheet.addRow([]);

  const ballotsHeader = ballotsSheet.addRow([
    'Cédula #',
    'Data e Hora',
    ...CATEGORIES.map((c) => c.title),
  ]);
  styleTableHeader(ballotsHeader);
  ballotsHeader.height = 34;

  results.ballots.forEach((ballot, idx) => {
    const row = ballotsSheet.addRow([
      idx + 1,
      formatDateTimePtBr(ballot.createdAt),
      ...CATEGORIES.map((c) => ballot.votes[c.id] ?? '—'),
    ]);
    row.height = 21;

    const bg = idx % 2 === 0 ? 'FFFFFFFF' : GALA_CREAM;
    row.eachCell((cell, colNum) => {
      cell.font = { name: 'Calibri', size: 10.5, color: { argb: TEXT_DARK } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
      cell.alignment = {
        vertical: 'middle',
        horizontal: colNum <= 2 ? 'center' : 'left',
      };
      applyThinBorder(cell);
    });
  });

  ballotsSheet.autoFilter = {
    from: { row: 4, column: 1 },
    to: { row: Math.max(4, 4 + results.ballots.length), column: ballotsColCount },
  };
  ballotsSheet.columns = [
    { width: 11 },
    { width: 22 },
    ...CATEGORIES.map(() => ({ width: 20 })),
  ];

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}
