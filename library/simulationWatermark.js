const DEFAULT_LABEL = 'SIMULASI • BUKAN BUKTI PEMBAYARAN';

export function createSimulationWatermarkSvg(width, height, label = DEFAULT_LABEL) {
  const w = Math.max(1, Math.round(Number(width) || 1));
  const h = Math.max(1, Math.round(Number(height) || 1));
  const fontSize = Math.max(14, Math.min(56, Math.floor(w / 25)));
  const safeLabel = String(label || DEFAULT_LABEL)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><g transform="translate(${w / 2} ${h / 2}) rotate(-27)" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="${fontSize}" paint-order="stroke" stroke="rgba(255,255,255,0.96)" stroke-width="${Math.max(2, Math.round(fontSize / 12))}"><text fill="rgba(190,25,35,0.92)">${safeLabel}</text></g><rect x="0" y="${h - Math.max(24, fontSize + 10)}" width="${w}" height="${Math.max(24, fontSize + 10)}" fill="rgba(0,0,0,0.68)"/><text x="${w / 2}" y="${h - Math.max(7, Math.round(fontSize / 5))}" text-anchor="middle" font-family="Arial, sans-serif" font-size="${Math.max(12, Math.min(25, fontSize - 4))}" font-weight="700" fill="#fff">SIMULASI • BUKAN BUKTI TRANSAKSI</text></svg>`;
}

export default { createSimulationWatermarkSvg };
