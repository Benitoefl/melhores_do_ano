import { useCallback, useEffect, useRef, useState } from 'react';
import { Award, Download, Image as ImageIcon, Printer, Sparkles } from 'lucide-react';
import type { CategoryResult } from '../types';
import { getNomineePhotoUrl } from './NomineeAvatar';

interface CertificateStudioProps {
  categories: CategoryResult[];
}

type PlaceTier = 1 | 2 | 3;

interface TierTheme {
  label: string;
  badgeText: string;
  primary: string;
  highlight: string;
  shadow: string;
  defaultQuote: string;
}

const TIER_THEMES: Record<PlaceTier, TierTheme> = {
  1: {
    label: '1º Lugar (Ouro)',
    badgeText: '1º LUGAR • VENCEDOR(A)',
    highlight: '#FFF1B8',
    primary: '#D4AF37',
    shadow: '#8D6B19',
    defaultQuote:
      'Eleito(a) como grande destaque da categoria pelo voto da galera na confraternização.',
  },
  2: {
    label: '2º Lugar (Prata)',
    badgeText: '2º LUGAR • PÓDIO OFICIAL',
    highlight: '#F8FAFC',
    primary: '#CBD5E1',
    shadow: '#64748B',
    defaultQuote:
      'Conquistou a medalha de prata com grande reconhecimento da galera na confraternização.',
  },
  3: {
    label: '3º Lugar (Bronze)',
    badgeText: '3º LUGAR • PÓDIO OFICIAL',
    highlight: '#FDE0C6',
    primary: '#D68B56',
    shadow: '#854B24',
    defaultQuote:
      'Garantiu lugar de honra no pódio oficial pelo voto da galera na confraternização.',
  },
};

function drawSparkles(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Deterministic coordinates so preview doesn't flicker while typing
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 65; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 1 + rand() * 2.6;
    const alpha = 0.08 + rand() * 0.25;
    ctx.fillStyle = `rgba(243, 217, 125, ${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  color: string
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCornerOrnament(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sx: number,
  sy: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;

  // Outer L bracket
  ctx.beginPath();
  ctx.moveTo(0, 95);
  ctx.lineTo(0, 0);
  ctx.lineTo(95, 0);
  ctx.stroke();

  // Inner corner geometric step
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(18, 65);
  ctx.lineTo(18, 18);
  ctx.lineTo(65, 18);
  ctx.stroke();

  // Diagonal accent
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(36, 36);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(36, 36, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLaurelWreath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  tier: TierTheme
) {
  ctx.save();
  const grad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
  grad.addColorStop(0, tier.highlight);
  grad.addColorStop(0.5, tier.primary);
  grad.addColorStop(1, tier.shadow);

  // Draw left & right laurel leaves
  for (const side of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      const angle = (Math.PI * 0.62) - t * (Math.PI * 0.72);
      const lx = cx + side * Math.sin(angle) * (radius + 28);
      const ly = cy + Math.cos(angle) * (radius + 20);
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(side * (-angle + Math.PI * 0.35));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 23, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Center crest circle
  ctx.fillStyle = '#14100b';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 6;
  ctx.strokeStyle = grad;
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  if (words.length === 0 || (words.length === 1 && words[0] === '')) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const next = `${current} ${words[i]}`;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

export function CertificateStudio({ categories }: CertificateStudioProps) {
  const firstCat = categories[0];
  const [selectedCatId, setSelectedCatId] = useState<string>(firstCat?.id ?? '');
  const [place, setPlace] = useState<PlaceTier>(1);
  const [winnerName, setWinnerName] = useState<string>(
    firstCat?.leaders[0] || 'Nome do Vencedor(a)'
  );
  const [categoryTitle, setCategoryTitle] = useState<string>(
    firstCat?.title || 'Categoria'
  );
  const [editionLine, setEditionLine] = useState<string>(
    'Confraternização de Fim de Ano • 2026'
  );
  const [quote, setQuote] = useState<string>(TIER_THEMES[1].defaultQuote);
  const [signature, setSignature] = useState<string>('Organização da Confra');
  const [includePhoto, setIncludePhoto] = useState<boolean>(true);
  const [loadedPhoto, setLoadedPhoto] = useState<HTMLImageElement | null>(null);
  const [fontsReady, setFontsReady] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    void document.fonts.ready.then(() => setFontsReady(true));
  }, []);

  // Try loading participant photo whenever winnerName or includePhoto changes
  useEffect(() => {
    if (!includePhoto || !winnerName.trim()) {
      setLoadedPhoto(null);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!cancelled) setLoadedPhoto(img);
    };
    img.onerror = () => {
      if (!cancelled) setLoadedPhoto(null);
    };
    img.src = getNomineePhotoUrl(winnerName);

    return () => {
      cancelled = true;
    };
  }, [winnerName, includePhoto]);

  const applyCategoryPreset = (catId: string, targetPlace: PlaceTier) => {
    setSelectedCatId(catId);
    setPlace(targetPlace);
    setQuote(TIER_THEMES[targetPlace].defaultQuote);

    const cat = categories.find((c) => c.id === catId);
    if (!cat) return;
    setCategoryTitle(cat.title);

    // Pick nominee matching rank/order
    const candidate =
      targetPlace === 1
        ? cat.leaders[0] || cat.standings[0]?.name
        : cat.standings.filter((s) => !s.isLeader)[targetPlace - 2]?.name ||
          cat.standings[targetPlace - 1]?.name;

    if (candidate) {
      setWinnerName(candidate);
    }
  };

  const renderCertificate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 2400;
    const H = 1697;
    if (canvas.width !== W) canvas.width = W;
    if (canvas.height !== H) canvas.height = H;

    const tier = TIER_THEMES[place];

    // 1. Deep Gala Background
    ctx.fillStyle = '#0b0907';
    ctx.fillRect(0, 0, W, H);

    // Top spotlight glow
    const topGlow = ctx.createRadialGradient(W / 2, 160, 40, W / 2, 320, 1250);
    topGlow.addColorStop(0, 'rgba(212, 175, 55, 0.22)');
    topGlow.addColorStop(0.45, 'rgba(212, 175, 55, 0.06)');
    topGlow.addColorStop(1, 'rgba(11, 9, 7, 0)');
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, W, H);

    // Bottom subtle glow
    const bottomGlow = ctx.createRadialGradient(W / 2, H - 80, 20, W / 2, H - 80, 900);
    bottomGlow.addColorStop(0, 'rgba(179, 135, 40, 0.14)');
    bottomGlow.addColorStop(1, 'rgba(11, 9, 7, 0)');
    ctx.fillStyle = bottomGlow;
    ctx.fillRect(0, 0, W, H);

    // Subtle Gala dust sparkles
    drawSparkles(ctx, W, H);

    // 2. Luxury Ornamental Frame
    const frameGrad = ctx.createLinearGradient(80, 80, W - 80, H - 80);
    frameGrad.addColorStop(0, '#a67f24');
    frameGrad.addColorStop(0.25, '#f6de88');
    frameGrad.addColorStop(0.5, '#d4af37');
    frameGrad.addColorStop(0.75, '#f6de88');
    frameGrad.addColorStop(1, '#9d761e');

    ctx.strokeStyle = frameGrad;
    ctx.lineWidth = 6;
    ctx.strokeRect(72, 72, W - 144, H - 144);

    ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(98, 98, W - 196, H - 196);

    // Art Deco Corners
    drawCornerOrnament(ctx, 118, 118, 1, 1, '#e7c454');
    drawCornerOrnament(ctx, W - 118, 118, -1, 1, '#e7c454');
    drawCornerOrnament(ctx, 118, H - 118, 1, -1, '#e7c454');
    drawCornerOrnament(ctx, W - 118, H - 118, -1, -1, '#e7c454');

    // 3. Top Crest / Laurel Wreath with Place Number
    drawLaurelWreath(ctx, W / 2, 235, 76, tier);

    const crestGrad = ctx.createLinearGradient(W / 2 - 40, 195, W / 2 + 40, 275);
    crestGrad.addColorStop(0, tier.highlight);
    crestGrad.addColorStop(0.5, tier.primary);
    crestGrad.addColorStop(1, tier.shadow);

    ctx.fillStyle = crestGrad;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 58px "Cinzel", Georgia, serif';
    ctx.fillText(`${place}º`, W / 2, 237);

    // 4. Event Eyebrow & Certificate Heading
    ctx.fillStyle = '#e7c454';
    ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('PRÊMIO MELHORES DO ANO', W / 2, 368);

    const titleGrad = ctx.createLinearGradient(W / 2 - 450, 410, W / 2 + 450, 470);
    titleGrad.addColorStop(0, '#faeaab');
    titleGrad.addColorStop(0.5, '#d4af37');
    titleGrad.addColorStop(1, '#faeaab');
    ctx.fillStyle = titleGrad;
    ctx.font = '800 74px "Cinzel", Georgia, serif';
    ctx.fillText('CERTIFICADO DE PREMIAÇÃO', W / 2, 438);

    // Decorative Divider with Star
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 360, 505);
    ctx.lineTo(W / 2 - 38, 505);
    ctx.moveTo(W / 2 + 38, 505);
    ctx.lineTo(W / 2 + 360, 505);
    ctx.stroke();
    drawFourPointStar(ctx, W / 2, 505, 16, 6, '#f3d97d');

    // 5. Place Pill Badge
    const pillW = 540;
    const pillH = 54;
    const pillX = W / 2 - pillW / 2;
    const pillY = 544;
    ctx.fillStyle = 'rgba(212, 175, 55, 0.10)';
    ctx.strokeStyle = tier.primary;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 27);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = tier.highlight;
    ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(tier.badgeText, W / 2, pillY + pillH / 2 + 1);

    // 6. Optional Winner Photo + Intro + Winner Name
    let nameY = 765;
    if (loadedPhoto) {
      const photoR = 82;
      const photoY = 702;
      ctx.save();
      ctx.beginPath();
      ctx.arc(W / 2, photoY, photoR, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      // Cover crop
      const scale = Math.max(
        (photoR * 2) / loadedPhoto.width,
        (photoR * 2) / loadedPhoto.height
      );
      const dw = loadedPhoto.width * scale;
      const dh = loadedPhoto.height * scale;
      ctx.drawImage(loadedPhoto, W / 2 - dw / 2, photoY - dh / 2, dw, dh);
      ctx.restore();

      ctx.strokeStyle = tier.primary;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(W / 2, photoY, photoR + 3, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#cfc3ae';
      ctx.font = '500 28px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('Conferido com honra a', W / 2, 825);
      nameY = 918;
    } else {
      ctx.fillStyle = '#cfc3ae';
      ctx.font = '500 30px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('Conferido com honra e reconhecimento a', W / 2, 678);
      nameY = 785;
    }

    // Winner Name (auto-sized if long)
    const displayWinner = (winnerName || 'Nome do Vencedor(a)').trim();
    let nameFontSize = 112;
    ctx.font = `700 ${nameFontSize}px "Cinzel", Georgia, serif`;
    while (ctx.measureText(displayWinner).width > 1750 && nameFontSize > 56) {
      nameFontSize -= 4;
      ctx.font = `700 ${nameFontSize}px "Cinzel", Georgia, serif`;
    }

    const nameGrad = ctx.createLinearGradient(W / 2 - 500, nameY - 50, W / 2 + 500, nameY + 40);
    nameGrad.addColorStop(0, '#fffdf6');
    nameGrad.addColorStop(0.5, '#faeaab');
    nameGrad.addColorStop(1, '#fffdf6');

    ctx.save();
    ctx.shadowColor = 'rgba(212, 175, 55, 0.35)';
    ctx.shadowBlur = 24;
    ctx.fillStyle = nameGrad;
    ctx.fillText(displayWinner, W / 2, nameY);
    ctx.restore();

    // Underline below Winner Name
    const nameWidth = Math.min(1100, Math.max(460, ctx.measureText(displayWinner).width + 120));
    const underlineY = nameY + 62;
    const ulGrad = ctx.createLinearGradient(
      W / 2 - nameWidth / 2,
      underlineY,
      W / 2 + nameWidth / 2,
      underlineY
    );
    ulGrad.addColorStop(0, 'rgba(212,175,55,0)');
    ulGrad.addColorStop(0.5, 'rgba(212,175,55,0.75)');
    ulGrad.addColorStop(1, 'rgba(212,175,55,0)');
    ctx.strokeStyle = ulGrad;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W / 2 - nameWidth / 2, underlineY);
    ctx.lineTo(W / 2 + nameWidth / 2, underlineY);
    ctx.stroke();

    // 7. Category Section
    const catLabelY = underlineY + 65;
    ctx.fillStyle = '#b9ab94';
    ctx.font = '500 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`Pela conquista do ${place}º lugar na categoria`, W / 2, catLabelY);

    const catTitleY = catLabelY + 72;
    const displayCat = (categoryTitle || 'Categoria').trim().toUpperCase();
    ctx.fillStyle = '#f3d97d';
    ctx.font = '800 54px "Cinzel", Georgia, serif';
    ctx.fillText(displayCat, W / 2, catTitleY);

    // 8. Dedication Quote
    ctx.fillStyle = '#c8bca7';
    ctx.font = '400 27px "Plus Jakarta Sans", system-ui, sans-serif';
    const quoteLines = wrapTextLines(ctx, quote, 1520).slice(0, 2);
    quoteLines.forEach((line, idx) => {
      ctx.fillText(line, W / 2, catTitleY + 70 + idx * 38);
    });

    // 9. Footer: Edition / Official Seal / Signature
    const footerY = 1485;

    // Left signature block
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(270, footerY - 22);
    ctx.lineTo(790, footerY - 22);
    ctx.stroke();

    ctx.fillStyle = '#f3d97d';
    ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(editionLine || 'Confraternização 2026', 530, footerY + 14);
    ctx.fillStyle = '#8f826c';
    ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('EDIÇÃO OFICIAL', 530, footerY + 46);

    // Center Official Seal
    const sealX = W / 2;
    const sealY = footerY + 6;
    ctx.save();
    ctx.fillStyle = '#18130d';
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(sealX, sealY, 64, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(243, 217, 125, 0.55)';
    ctx.beginPath();
    ctx.arc(sealX, sealY, 52, 0, Math.PI * 2);
    ctx.stroke();

    drawFourPointStar(ctx, sealX, sealY - 18, 12, 5, '#f3d97d');
    ctx.fillStyle = '#f3d97d';
    ctx.font = '700 16px "Cinzel", Georgia, serif';
    ctx.fillText('OFICIAL', sealX, sealY + 12);
    ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = '#b9ab94';
    ctx.fillText('2026', sealX, sealY + 32);
    ctx.restore();

    // Right signature block
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W - 790, footerY - 22);
    ctx.lineTo(W - 270, footerY - 22);
    ctx.stroke();

    ctx.fillStyle = '#f3d97d';
    ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(signature || 'Organização da Confra', W - 530, footerY + 14);
    ctx.fillStyle = '#8f826c';
    ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('COMISSÃO ORGANIZADORA', W - 530, footerY + 46);
  }, [
    place,
    winnerName,
    categoryTitle,
    editionLine,
    quote,
    signature,
    loadedPhoto,
    fontsReady,
  ]);

  useEffect(() => {
    renderCertificate();
  }, [renderCertificate]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const safeName = (winnerName || 'vencedor')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-');
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `Certificado_${place}Lugar_${safeName}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handlePrintPdf = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`<!doctype html>
      <html>
        <head>
          <title>Certificado - ${winnerName}</title>
          <style>
            @page { size: A4 landscape; margin: 0; }
            body { margin: 0; background: #0b0907; display: flex; align-items: center; justify-content: center; height: 100vh; }
            img { width: 100%; height: 100%; object-fit: contain; }
          </style>
        </head>
        <body>
          <img src="${dataUrl}" onload="window.print()" />
        </body>
      </html>`);
    win.document.close();
  };

  const selectedCat = categories.find((c) => c.id === selectedCatId);

  return (
    <div className="mt-5 space-y-5">
      {/* Quick Auto-fill from Results */}
      <div className="rounded-2xl border border-[#d4af37]/20 bg-[#15110d] p-4 sm:p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#e7c454]">
          <Sparkles className="w-4 h-4" />
          <span>Preencher rápido com os resultados ou editar livremente</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#c9bca4] mb-1.5">
              Puxar da Categoria
            </label>
            <select
              value={selectedCatId}
              onChange={(e) => applyCategoryPreset(e.target.value, place)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e0b09] border border-[#d4af37]/25 text-sm text-[#f7f1e5] focus:outline-none focus:border-[#e7c454]"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#c9bca4] mb-1.5">
              Colocação (1º, 2º ou 3º)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {([1, 2, 3] as PlaceTier[]).map((tierNum) => (
                <button
                  key={tierNum}
                  type="button"
                  onClick={() => applyCategoryPreset(selectedCatId, tierNum)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    place === tierNum
                      ? 'gold-gradient text-[#171209] border-transparent'
                      : 'bg-[#0e0b09] text-[#d9ccb4] border-[#d4af37]/25 hover:border-[#d4af37]/50'
                  }`}
                >
                  {tierNum}º Lugar
                </button>
              ))}
            </div>
          </div>
        </div>

        {selectedCat && selectedCat.totalVotes > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#a99c85]">
            <span>Pódio atual em {selectedCat.title}:</span>
            {selectedCat.standings.slice(0, 3).map((s, i) => (
              <button
                key={s.name}
                type="button"
                onClick={() => {
                  const p = (i + 1) as PlaceTier;
                  setPlace(p);
                  setQuote(TIER_THEMES[p].defaultQuote);
                  setCategoryTitle(selectedCat.title);
                  setWinnerName(s.name);
                }}
                className="px-2.5 py-1 rounded-lg bg-[#1e1812] border border-[#d4af37]/25 text-[#f3d97d] hover:border-[#d4af37] cursor-pointer"
              >
                {i + 1}º {s.name} ({s.votes})
              </button>
            ))}
          </div>
        )}

        {/* Manual editable fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#d4af37]/10">
          <div>
            <label className="block text-xs font-semibold text-[#c9bca4] mb-1">
              Nome do Vencedor(a)
            </label>
            <input
              type="text"
              value={winnerName}
              onChange={(e) => setWinnerName(e.target.value)}
              placeholder="Ex: Benito"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e0b09] border border-[#d4af37]/25 text-sm text-[#f7f1e5] focus:outline-none focus:border-[#e7c454]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#c9bca4] mb-1">
              Nome da Categoria no Certificado
            </label>
            <input
              type="text"
              value={categoryTitle}
              onChange={(e) => setCategoryTitle(e.target.value)}
              placeholder="Ex: Fofoqueiro(a) do ano"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e0b09] border border-[#d4af37]/25 text-sm text-[#f7f1e5] focus:outline-none focus:border-[#e7c454]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#c9bca4] mb-1">
              Edição / Data (rodapé esquerdo)
            </label>
            <input
              type="text"
              value={editionLine}
              onChange={(e) => setEditionLine(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e0b09] border border-[#d4af37]/25 text-sm text-[#f7f1e5] focus:outline-none focus:border-[#e7c454]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#c9bca4] mb-1">
              Assinatura (rodapé direito)
            </label>
            <input
              type="text"
              value={signature}
              onChange={(e) => setSignature(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e0b09] border border-[#d4af37]/25 text-sm text-[#f7f1e5] focus:outline-none focus:border-[#e7c454]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#c9bca4] mb-1">
              Texto de Homenagem
            </label>
            <input
              type="text"
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e0b09] border border-[#d4af37]/25 text-sm text-[#f7f1e5] focus:outline-none focus:border-[#e7c454]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-xs text-[#cfc3ae] cursor-pointer">
            <input
              type="checkbox"
              checked={includePhoto}
              onChange={(e) => setIncludePhoto(e.target.checked)}
              className="accent-[#d4af37] w-4 h-4"
            />
            <ImageIcon className="w-3.5 h-3.5 text-[#d4af37]" />
            <span>Incluir foto do participante (se existir em public/participantes/)</span>
          </label>

          <span className="text-[11px] text-[#8f826c] flex items-center gap-1">
            <Award className="w-3.5 h-3.5 text-[#d4af37]" />
            {TIER_THEMES[place].label}
          </span>
        </div>
      </div>

      {/* Live High-Res Canvas Preview */}
      <div className="rounded-2xl border border-[#d4af37]/30 bg-[#120e0a] p-2 sm:p-4 shadow-2xl">
        <canvas
          ref={canvasRef}
          className="w-full aspect-[2400/1697] rounded-xl block"
        />
      </div>

      {/* Download / Print Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={handleDownloadPng}
          className="flex-1 py-3.5 px-5 rounded-2xl gold-gradient text-[#171209] font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(212,175,55,0.25)] cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Baixar Certificado PNG (Alta Resolução)</span>
        </button>

        <button
          type="button"
          onClick={handlePrintPdf}
          className="py-3.5 px-5 rounded-2xl border border-[#d4af37]/30 bg-[#16120e] text-[#f3d97d] font-semibold text-sm flex items-center justify-center gap-2 hover:border-[#d4af37]/60 cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Imprimir / Salvar PDF</span>
        </button>
      </div>
    </div>
  );
}
