// ============================================================================
//  Xeryuu-MD — modul catur bersama (dipakai chess, catur, fchess, richbattlechess, chess-youhu)
//
//  Papan rich HTML TIDAK diubah: tanpa argumen, setiap command tetap membuka papan aslinya.
//  Modul ini menambahkan sisi bot:
//    - mabar 1v1 lewat mention (.chess @user) dengan persetujuan lawan (reply iya / tidak)
//    - mabar lewat kode undangan (.chess buat -> .chess gabung KODE)
//    - lawan AI: grandmaster dunia level 1-10 + Stockfish (UCI asli bila terpasang)
//  Papan rich HTML berjalan di sandbox WhatsApp tanpa jalur balik ke bot, jadi dua pemain tidak bisa
//  disinkronkan lewat papan itu. Mabar dijalankan bot: papan digambar sebagai gambar tiap langkah.
//
//  File ini juga menjadi "worker" mesin pencari (worker_threads) supaya AI berpikir tanpa memblokir bot.
//  Karena itu import di bagian atas hanya modul bawaan Node.
// ============================================================================
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const MODULE_FILE = fileURLToPath(import.meta.url);
const PROJECT_ROOT = path.resolve(path.dirname(MODULE_FILE), '..', '..');
const WORKER_ROLE = 'xeryuu-chess-engine';

// ─────────────────────────────── ATURAN CATUR ───────────────────────────────
// Papan 64 kotak, indeks 0 = a8 ... 63 = h1. Putih positif, hitam negatif: P=1 N=2 B=3 R=4 Q=5 K=6.
const WHITE = 1;
const BLACK = -1;
const FILES = 'abcdefgh';
const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const F_DBL = 1;
const F_EP = 2;
const F_CK = 3;
const F_CQ = 4;
const KNIGHT_D = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const KING_D = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const BISHOP_D = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const ROOK_D = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const CASTLE_MASK = new Int8Array(64).fill(15);
CASTLE_MASK[60] = 15 & ~3;
CASTLE_MASK[63] = 15 & ~1;
CASTLE_MASK[56] = 15 & ~2;
CASTLE_MASK[4] = 15 & ~12;
CASTLE_MASK[7] = 15 & ~4;
CASTLE_MASK[0] = 15 & ~8;

const sqName = sq => FILES[sq & 7] + (8 - (sq >> 3));
const nameSq = name => (8 - Number(name[1])) * 8 + FILES.indexOf(name[0]);
const PIECE_CHARS = ' pnbrqk';
const pieceChar = v => (v > 0 ? PIECE_CHARS[v].toUpperCase() : PIECE_CHARS[-v]);

// Zobrist (xorshift32 berbiji tetap supaya hash konsisten antar thread)
let zSeed = 0x2545f491;
const rnd32 = () => { zSeed ^= zSeed << 13; zSeed ^= zSeed >>> 17; zSeed ^= zSeed << 5; return zSeed | 0; };
const Z_PIECE1 = new Int32Array(13 * 64);
const Z_PIECE2 = new Int32Array(13 * 64);
const Z_CASTLE1 = new Int32Array(16);
const Z_CASTLE2 = new Int32Array(16);
const Z_EP1 = new Int32Array(8);
const Z_EP2 = new Int32Array(8);
for (let i = 0; i < Z_PIECE1.length; i += 1) { Z_PIECE1[i] = rnd32(); Z_PIECE2[i] = rnd32(); }
for (let i = 0; i < 16; i += 1) { Z_CASTLE1[i] = rnd32(); Z_CASTLE2[i] = rnd32(); }
for (let i = 0; i < 8; i += 1) { Z_EP1[i] = rnd32(); Z_EP2[i] = rnd32(); }
const Z_SIDE1 = rnd32();
const Z_SIDE2 = rnd32();

function computeHash(st) {
  let h1 = 0;
  let h2 = 0;
  for (let sq = 0; sq < 64; sq += 1) {
    const p = st.b[sq];
    if (p) { const i = (p + 6) * 64 + sq; h1 ^= Z_PIECE1[i]; h2 ^= Z_PIECE2[i]; }
  }
  if (st.turn < 0) { h1 ^= Z_SIDE1; h2 ^= Z_SIDE2; }
  h1 ^= Z_CASTLE1[st.castle]; h2 ^= Z_CASTLE2[st.castle];
  if (st.ep >= 0) { h1 ^= Z_EP1[st.ep & 7]; h2 ^= Z_EP2[st.ep & 7]; }
  st.h1 = h1;
  st.h2 = h2;
  return st;
}

function parseFen(fen) {
  const parts = String(fen || START_FEN).trim().split(/\s+/);
  const b = new Int8Array(64);
  const k = [-1, -1];
  let sq = 0;
  for (const ch of parts[0]) {
    if (ch === '/') continue;
    if (/\d/.test(ch)) { sq += Number(ch); continue; }
    const idx = PIECE_CHARS.indexOf(ch.toLowerCase());
    if (idx < 1) throw new Error(`FEN tidak valid: ${ch}`);
    const v = ch === ch.toUpperCase() ? idx : -idx;
    b[sq] = v;
    if (idx === 6) k[v > 0 ? 0 : 1] = sq;
    sq += 1;
  }
  let castle = 0;
  const flags = parts[2] || '-';
  if (flags.includes('K')) castle |= 1;
  if (flags.includes('Q')) castle |= 2;
  if (flags.includes('k')) castle |= 4;
  if (flags.includes('q')) castle |= 8;
  const ep = parts[3] && parts[3] !== '-' ? nameSq(parts[3]) : -1;
  return computeHash({
    b, turn: parts[1] === 'b' ? BLACK : WHITE, castle, ep,
    half: Number(parts[4]) || 0, full: Number(parts[5]) || 1, k
  });
}

function toFen(st) {
  let rows = '';
  for (let r = 0; r < 8; r += 1) {
    let empty = 0;
    for (let c = 0; c < 8; c += 1) {
      const v = st.b[r * 8 + c];
      if (!v) { empty += 1; continue; }
      if (empty) { rows += empty; empty = 0; }
      rows += pieceChar(v);
    }
    if (empty) rows += empty;
    if (r < 7) rows += '/';
  }
  const flags = `${st.castle & 1 ? 'K' : ''}${st.castle & 2 ? 'Q' : ''}${st.castle & 4 ? 'k' : ''}${st.castle & 8 ? 'q' : ''}` || '-';
  return `${rows} ${st.turn > 0 ? 'w' : 'b'} ${flags} ${st.ep >= 0 ? sqName(st.ep) : '-'} ${st.half} ${st.full}`;
}

const positionKey = st => toFen(st).split(' ').slice(0, 4).join(' ');

function attacked(b, sq, by) {
  const r = sq >> 3;
  const c = sq & 7;
  if (by > 0) {
    if (r < 7) { if (c > 0 && b[sq + 7] === 1) return true; if (c < 7 && b[sq + 9] === 1) return true; }
  } else if (r > 0) {
    if (c > 0 && b[sq - 9] === -1) return true;
    if (c < 7 && b[sq - 7] === -1) return true;
  }
  const knight = 2 * by;
  for (let i = 0; i < 8; i += 1) {
    const nr = r + KNIGHT_D[i][0];
    const nc = c + KNIGHT_D[i][1];
    if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr * 8 + nc] === knight) return true;
  }
  const king = 6 * by;
  for (let i = 0; i < 8; i += 1) {
    const nr = r + KING_D[i][0];
    const nc = c + KING_D[i][1];
    if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr * 8 + nc] === king) return true;
  }
  const bishop = 3 * by;
  const rook = 4 * by;
  const queen = 5 * by;
  for (let i = 0; i < 4; i += 1) {
    let nr = r + BISHOP_D[i][0];
    let nc = c + BISHOP_D[i][1];
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const v = b[nr * 8 + nc];
      if (v) { if (v === bishop || v === queen) return true; break; }
      nr += BISHOP_D[i][0];
      nc += BISHOP_D[i][1];
    }
    nr = r + ROOK_D[i][0];
    nc = c + ROOK_D[i][1];
    while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
      const v = b[nr * 8 + nc];
      if (v) { if (v === rook || v === queen) return true; break; }
      nr += ROOK_D[i][0];
      nc += ROOK_D[i][1];
    }
  }
  return false;
}

const inCheck = st => attacked(st.b, st.k[st.turn > 0 ? 0 : 1], -st.turn);
const mk = (from, to, p, cap, promo, flag) => ({ from, to, p, cap, promo, flag });

function genMoves(st, capsOnly = false) {
  const moves = [];
  const b = st.b;
  const us = st.turn;
  for (let sq = 0; sq < 64; sq += 1) {
    const p = b[sq];
    if (!p || (p > 0) !== (us > 0)) continue;
    const t = p > 0 ? p : -p;
    const r = sq >> 3;
    const c = sq & 7;
    if (t === 1) {
      const dir = us > 0 ? -1 : 1;
      const startRow = us > 0 ? 6 : 1;
      const promoRow = us > 0 ? 0 : 7;
      const nr = r + dir;
      if (nr < 0 || nr > 7) continue;
      if (!capsOnly || nr === promoRow) {
        const to = nr * 8 + c;
        if (!b[to]) {
          if (nr === promoRow) { for (const promo of [5, 4, 3, 2]) moves.push(mk(sq, to, p, 0, promo, 0)); }
          else {
            moves.push(mk(sq, to, p, 0, 0, 0));
            const to2 = (r + 2 * dir) * 8 + c;
            if (r === startRow && !b[to2]) moves.push(mk(sq, to2, p, 0, 0, F_DBL));
          }
        }
      }
      for (const dc of [-1, 1]) {
        const nc = c + dc;
        if (nc < 0 || nc > 7) continue;
        const to = nr * 8 + nc;
        const q = b[to];
        if (q && (q > 0) !== (us > 0)) {
          if (nr === promoRow) { for (const promo of [5, 4, 3, 2]) moves.push(mk(sq, to, p, q, promo, 0)); }
          else moves.push(mk(sq, to, p, q, 0, 0));
        } else if (!q && to === st.ep) moves.push(mk(sq, to, p, -us, 0, F_EP));
      }
    } else if (t === 2 || t === 6) {
      const dirs = t === 2 ? KNIGHT_D : KING_D;
      for (let i = 0; i < 8; i += 1) {
        const nr = r + dirs[i][0];
        const nc = c + dirs[i][1];
        if (nr < 0 || nr > 7 || nc < 0 || nc > 7) continue;
        const to = nr * 8 + nc;
        const q = b[to];
        if (q && (q > 0) === (us > 0)) continue;
        if (capsOnly && !q) continue;
        moves.push(mk(sq, to, p, q, 0, 0));
      }
      if (t === 6 && !capsOnly) {
        if (us > 0 && sq === 60) {
          if ((st.castle & 1) && !b[61] && !b[62] && b[63] === 4 && !attacked(b, 60, -1) && !attacked(b, 61, -1) && !attacked(b, 62, -1)) moves.push(mk(60, 62, p, 0, 0, F_CK));
          if ((st.castle & 2) && !b[59] && !b[58] && !b[57] && b[56] === 4 && !attacked(b, 60, -1) && !attacked(b, 59, -1) && !attacked(b, 58, -1)) moves.push(mk(60, 58, p, 0, 0, F_CQ));
        } else if (us < 0 && sq === 4) {
          if ((st.castle & 4) && !b[5] && !b[6] && b[7] === -4 && !attacked(b, 4, 1) && !attacked(b, 5, 1) && !attacked(b, 6, 1)) moves.push(mk(4, 6, p, 0, 0, F_CK));
          if ((st.castle & 8) && !b[3] && !b[2] && !b[1] && b[0] === -4 && !attacked(b, 4, 1) && !attacked(b, 3, 1) && !attacked(b, 2, 1)) moves.push(mk(4, 2, p, 0, 0, F_CQ));
        }
      }
    } else {
      const dirs = t === 3 ? BISHOP_D : t === 4 ? ROOK_D : null;
      const lists = dirs ? [dirs] : [BISHOP_D, ROOK_D];
      for (const list of lists) {
        for (let i = 0; i < 4; i += 1) {
          let nr = r + list[i][0];
          let nc = c + list[i][1];
          while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
            const to = nr * 8 + nc;
            const q = b[to];
            if (q) {
              if ((q > 0) !== (us > 0)) moves.push(mk(sq, to, p, q, 0, 0));
              break;
            }
            if (!capsOnly) moves.push(mk(sq, to, p, 0, 0, 0));
            nr += list[i][0];
            nc += list[i][1];
          }
        }
      }
    }
  }
  return moves;
}

function applyMove(st, m) {
  const b = Int8Array.from(st.b);
  const us = st.turn;
  let h1 = st.h1;
  let h2 = st.h2;
  const toggle = (piece, sq) => { const i = (piece + 6) * 64 + sq; h1 ^= Z_PIECE1[i]; h2 ^= Z_PIECE2[i]; };
  const k = [st.k[0], st.k[1]];

  toggle(m.p, m.from);
  b[m.from] = 0;
  if (m.flag === F_EP) {
    const capSq = m.to + (us > 0 ? 8 : -8);
    toggle(b[capSq], capSq);
    b[capSq] = 0;
  } else if (m.cap) {
    toggle(m.cap, m.to);
  }
  const placed = m.promo ? m.promo * us : m.p;
  b[m.to] = placed;
  toggle(placed, m.to);
  if (m.flag === F_CK || m.flag === F_CQ) {
    const rookFrom = m.flag === F_CK ? m.to + 1 : m.to - 2;
    const rookTo = m.flag === F_CK ? m.to - 1 : m.to + 1;
    const rook = b[rookFrom];
    toggle(rook, rookFrom);
    b[rookFrom] = 0;
    b[rookTo] = rook;
    toggle(rook, rookTo);
  }
  if (m.p === 6 || m.p === -6) k[us > 0 ? 0 : 1] = m.to;

  const castle = st.castle & CASTLE_MASK[m.from] & CASTLE_MASK[m.to];
  h1 ^= Z_CASTLE1[st.castle] ^ Z_CASTLE1[castle];
  h2 ^= Z_CASTLE2[st.castle] ^ Z_CASTLE2[castle];
  if (st.ep >= 0) { h1 ^= Z_EP1[st.ep & 7]; h2 ^= Z_EP2[st.ep & 7]; }
  let ep = -1;
  if (m.flag === F_DBL) {
    ep = (m.from + m.to) >> 1;
    h1 ^= Z_EP1[ep & 7];
    h2 ^= Z_EP2[ep & 7];
  }
  h1 ^= Z_SIDE1;
  h2 ^= Z_SIDE2;
  const pawnOrCapture = m.p === 1 || m.p === -1 || m.cap;
  return {
    b, turn: -us, castle, ep, half: pawnOrCapture ? 0 : st.half + 1,
    full: st.full + (us < 0 ? 1 : 0), k, h1, h2
  };
}

const leavesKingInCheck = (child, mover) => attacked(child.b, child.k[mover > 0 ? 0 : 1], -mover);

function legalMoves(st) {
  const out = [];
  for (const m of genMoves(st)) {
    const child = applyMove(st, m);
    if (!leavesKingInCheck(child, st.turn)) out.push(m);
  }
  return out;
}

const hasLegalMove = st => {
  for (const m of genMoves(st)) if (!leavesKingInCheck(applyMove(st, m), st.turn)) return true;
  return false;
};

function insufficientMaterial(st) {
  const minors = [];
  for (let sq = 0; sq < 64; sq += 1) {
    const v = Math.abs(st.b[sq]);
    if (!v || v === 6) continue;
    if (v === 1 || v === 4 || v === 5) return false;
    minors.push({ v, shade: ((sq >> 3) + (sq & 7)) & 1 });
  }
  if (minors.length <= 1) return true;
  return minors.every(x => x.v === 3 && x.shade === minors[0].shade);
}

const uci = m => sqName(m.from) + sqName(m.to) + (m.promo ? PIECE_CHARS[m.promo] : '');

function san(st, m, legal = legalMoves(st)) {
  const t = Math.abs(m.p);
  let out;
  if (m.flag === F_CK) out = 'O-O';
  else if (m.flag === F_CQ) out = 'O-O-O';
  else {
    const capture = Boolean(m.cap);
    if (t === 1) out = (capture ? FILES[m.from & 7] + 'x' : '') + sqName(m.to) + (m.promo ? '=' + pieceChar(m.promo * 1).toUpperCase() : '');
    else {
      out = pieceChar(t);
      const rivals = legal.filter(o => !(o.from === m.from && o.to === m.to) && o.to === m.to && Math.abs(o.p) === t);
      if (rivals.length) {
        const sameFile = rivals.some(o => (o.from & 7) === (m.from & 7));
        const sameRank = rivals.some(o => (o.from >> 3) === (m.from >> 3));
        if (!sameFile) out += FILES[m.from & 7];
        else if (!sameRank) out += String(8 - (m.from >> 3));
        else out += sqName(m.from);
      }
      if (capture) out += 'x';
      out += sqName(m.to);
    }
  }
  const child = applyMove(st, m);
  if (inCheck(child)) out += hasLegalMove(child) ? '+' : '#';
  return out;
}

// Mencocokkan teks user (koordinat e2e4 / e2-e4 / e2 e4 atau SAN: Nf3, exd5, O-O, e8=Q) ke langkah legal.
function parseMoveInput(st, raw) {
  const legal = legalMoves(st);
  let t = String(raw || '').trim().replace(/[!?]+$/g, '').replace(/[+#]$/g, '');
  if (!t) return { error: 'kosong', legal };
  const castleText = t.replace(/0/g, 'O').toUpperCase();
  if (/^O-?O-?O$/.test(castleText)) { const m = legal.find(x => x.flag === F_CQ); return m ? { move: m, legal } : { error: 'ilegal', legal }; }
  if (/^O-?O$/.test(castleText)) { const m = legal.find(x => x.flag === F_CK); return m ? { move: m, legal } : { error: 'ilegal', legal }; }

  const coord = t.toLowerCase().match(/^([a-h][1-8])\s*[-x:]?\s*([a-h][1-8])\s*=?\s*([qrbn])?$/);
  if (coord) {
    const from = nameSq(coord[1]);
    const to = nameSq(coord[2]);
    const matches = legal.filter(x => x.from === from && x.to === to);
    if (!matches.length) return { error: 'ilegal', legal };
    if (matches.length > 1) {
      const wanted = coord[3] ? PIECE_CHARS.indexOf(coord[3]) : 5;
      return { move: matches.find(x => x.promo === wanted) || matches[0], legal };
    }
    return { move: matches[0], legal };
  }

  if (!/^[a-hKQRBNkqrbnO][a-h1-8x=KQRBNqrbn-]*$/.test(t)) return { error: 'bukan-langkah', legal };
  const strip = s => s.replace(/x/gi, '').replace(/=/g, '').replace(/-/g, '');
  const wanted = strip(t);
  const entries = legal.map(m => ({ m, san: strip(san(st, m, legal).replace(/[+#]$/, '')) }));
  let found = entries.filter(e => e.san === wanted);
  if (!found.length) found = entries.filter(e => e.san.toLowerCase() === wanted.toLowerCase());
  if (found.length > 1 && /^[a-h]/.test(t)) {
    const pawns = found.filter(e => Math.abs(e.m.p) === 1);
    if (pawns.length) found = pawns;
  }
  if (found.length === 1) return { move: found[0].m, legal };
  if (found.length > 1) return { error: 'ambigu', legal };
  return { error: 'ilegal', legal };
}

// ───────────────────────── MESIN PENCARI (alpha-beta) ─────────────────────────
const MATE = 100000;
const INF = 1000000;
const VAL = [0, 100, 320, 330, 500, 900, 20000];
const PST = {
  1: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
  2: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
  3: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
  4: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
  5: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
  6: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20]
};
const KING_END = [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50];

function evaluate(st) {
  const b = st.b;
  let score = 0;
  let nonPawn = 0;
  let wBishops = 0;
  let bBishops = 0;
  for (let sq = 0; sq < 64; sq += 1) {
    const p = b[sq];
    if (!p) continue;
    const t = p > 0 ? p : -p;
    if (t > 1 && t < 6) nonPawn += VAL[t];
    if (t === 3) { if (p > 0) wBishops += 1; else bBishops += 1; }
  }
  const endgame = nonPawn < 2600;
  for (let sq = 0; sq < 64; sq += 1) {
    const p = b[sq];
    if (!p) continue;
    const t = p > 0 ? p : -p;
    const table = t === 6 && endgame ? KING_END : PST[t];
    if (p > 0) score += VAL[t] + table[sq];
    else score -= VAL[t] + table[sq ^ 56];
  }
  if (wBishops > 1) score += 30;
  if (bBishops > 1) score -= 30;
  return (score + 10 * st.turn) * st.turn;
}

const TT_BITS = 18;
const TT_SIZE = 1 << TT_BITS;
let ttKey = null;
let ttDepth;
let ttFlag;
let ttScore;
let ttMove;
let nodes = 0;
let deadline = 0;
let stopped = false;
let killers = [];

function ensureTT() {
  if (ttKey) return;
  ttKey = new Int32Array(TT_SIZE);
  ttDepth = new Int8Array(TT_SIZE).fill(-1);
  ttFlag = new Int8Array(TT_SIZE);
  ttScore = new Int32Array(TT_SIZE);
  ttMove = new Int32Array(TT_SIZE);
}

const packMove = m => m.from | (m.to << 6) | (m.promo << 12);

function orderMoves(moves, ttm, ply) {
  const k1 = killers[ply]?.[0] ?? -1;
  const k2 = killers[ply]?.[1] ?? -1;
  for (const m of moves) {
    const packed = packMove(m);
    let s = 0;
    if (packed === ttm) s = 2_000_000;
    else if (m.cap) s = 1_000_000 + 10 * VAL[Math.abs(m.cap)] - VAL[Math.abs(m.p)] / 10;
    else if (m.promo) s = 900_000 + VAL[m.promo];
    else if (packed === k1) s = 800_000;
    else if (packed === k2) s = 700_000;
    m.s = s;
  }
  moves.sort((a, b) => b.s - a.s);
}

function qsearch(st, alpha, beta, ply, qd) {
  nodes += 1;
  if ((nodes & 2047) === 0 && Date.now() > deadline) stopped = true;
  if (stopped) return 0;
  const stand = evaluate(st);
  if (stand >= beta) return stand;
  if (stand > alpha) alpha = stand;
  if (qd >= 6) return stand;
  const moves = genMoves(st, true);
  orderMoves(moves, -1, ply);
  for (const m of moves) {
    if (!m.promo && stand + VAL[Math.abs(m.cap)] + 200 < alpha) continue;
    const child = applyMove(st, m);
    if (leavesKingInCheck(child, st.turn)) continue;
    const score = -qsearch(child, -beta, -alpha, ply + 1, qd + 1);
    if (stopped) return 0;
    if (score >= beta) return score;
    if (score > alpha) alpha = score;
  }
  return alpha;
}

function negamax(st, depth, alpha, beta, ply) {
  nodes += 1;
  if ((nodes & 2047) === 0 && Date.now() > deadline) stopped = true;
  if (stopped) return 0;
  const checked = inCheck(st);
  if (checked) depth += 1;
  if (ply > 0 && st.half >= 100) return 0;
  if (depth <= 0) return qsearch(st, alpha, beta, ply, 0);

  const idx = (st.h1 >>> 0) & (TT_SIZE - 1);
  let ttm = -1;
  const alpha0 = alpha;
  if (ttKey[idx] === st.h2 && ttDepth[idx] >= 0) {
    ttm = ttMove[idx];
    if (ply > 0 && ttDepth[idx] >= depth) {
      let s = ttScore[idx];
      if (s > MATE - 200) s -= ply; else if (s < -MATE + 200) s += ply;
      const flag = ttFlag[idx];
      if (flag === 0) return s;
      if (flag === 1 && s >= beta) return s;
      if (flag === 2 && s <= alpha) return s;
    }
  }

  const moves = genMoves(st);
  orderMoves(moves, ttm, ply);
  let legal = 0;
  let best = -INF;
  let bestMove = -1;
  for (let i = 0; i < moves.length; i += 1) {
    const m = moves[i];
    const child = applyMove(st, m);
    if (leavesKingInCheck(child, st.turn)) continue;
    legal += 1;
    let score;
    const quiet = !m.cap && !m.promo;
    if (legal > 4 && depth >= 3 && quiet && !checked && !inCheck(child)) {
      score = -negamax(child, depth - 2, -alpha - 1, -alpha, ply + 1);
      if (score > alpha && !stopped) score = -negamax(child, depth - 1, -beta, -alpha, ply + 1);
    } else {
      score = -negamax(child, depth - 1, -beta, -alpha, ply + 1);
    }
    if (stopped) return 0;
    if (score > best) { best = score; bestMove = packMove(m); }
    if (score > alpha) alpha = score;
    if (alpha >= beta) {
      if (quiet) {
        const slot = killers[ply] || (killers[ply] = [-1, -1]);
        if (slot[0] !== packMove(m)) { slot[1] = slot[0]; slot[0] = packMove(m); }
      }
      break;
    }
  }
  if (!legal) return checked ? -MATE + ply : 0;

  let stored = best;
  if (stored > MATE - 200) stored += ply; else if (stored < -MATE + 200) stored -= ply;
  ttKey[idx] = st.h2;
  ttDepth[idx] = Math.min(depth, 100);
  ttScore[idx] = stored;
  ttMove[idx] = bestMove;
  ttFlag[idx] = best <= alpha0 ? 2 : best >= beta ? 1 : 0;
  return best;
}

// cfg: { depth, ms, noise, blunder, style }
function searchBest(st, cfg) {
  ensureTT();
  const rootMoves = legalMoves(st);
  if (!rootMoves.length) return null;
  if (rootMoves.length === 1) return { from: rootMoves[0].from, to: rootMoves[0].to, promo: rootMoves[0].promo, score: 0, depth: 0 };
  if (cfg.blunder && Math.random() < cfg.blunder) {
    const r = rootMoves[Math.floor(Math.random() * rootMoves.length)];
    return { from: r.from, to: r.to, promo: r.promo, score: 0, depth: 0, blunder: true };
  }

  nodes = 0;
  stopped = false;
  killers = [];
  deadline = Date.now() + Math.max(80, cfg.ms || 500);
  const window = Math.max(cfg.noise || 0, 6);
  let results = rootMoves.map(m => ({ m, score: 0 }));
  let reached = 0;

  for (let depth = 1; depth <= (cfg.depth || 3); depth += 1) {
    const scored = [];
    let bestScore = -INF;
    const ordered = results.map(r => r.m);
    for (const m of ordered) {
      const child = applyMove(st, m);
      const alpha = scored.length ? bestScore - window : -INF;
      const score = -negamax(child, depth - 1, -INF, -alpha, 1);
      if (stopped) break;
      scored.push({ m, score });
      if (score > bestScore) bestScore = score;
    }
    if (stopped) break;
    scored.sort((a, b) => b.score - a.score);
    results = scored;
    reached = depth;
    if (Math.abs(bestScore) > MATE - 100) break;
    if (Date.now() > deadline) break;
  }

  const top = results[0].score;
  let pool = results.filter(r => r.score > top - window);
  if (!pool.length) pool = [results[0]];
  let choice = pool[0];
  let choiceValue = -Infinity;
  for (const r of pool) {
    let bonus = 0;
    if (cfg.style === 'attack' && (r.m.cap || inCheck(applyMove(st, r.m)))) bonus = 14;
    const value = r.score + bonus + (cfg.noise ? Math.random() * cfg.noise : Math.random() * 4);
    if (value > choiceValue) { choiceValue = value; choice = r; }
  }
  return { from: choice.m.from, to: choice.m.to, promo: choice.m.promo, score: choice.score, depth: reached, nodes };
}

if (!isMainThread && workerData?.role === WORKER_ROLE) {
  parentPort.on('message', request => {
    try {
      const result = searchBest(parseFen(request.fen), request.cfg);
      parentPort.postMessage({ id: request.id, ok: true, result });
    } catch (error) {
      parentPort.postMessage({ id: request.id, ok: false, error: String(error?.message || error) });
    }
  });
}

// ──────────────────────────── LEVEL AI & STOCKFISH ────────────────────────────
// Level naik = mesin mencari lebih dalam, lebih lama, dan makin sedikit "salah langkah" acak.
// Nama grandmaster hanya penanda gaya/urutan kesulitan (tidak meniru permainan aslinya).
export const GM_LEVELS = Object.freeze([
  { lv: 1, name: 'Paul Morphy', style: 'attack', note: 'penyerang romantis, sering ceroboh', depth: 1, ms: 250, noise: 350, blunder: 0.35 },
  { lv: 2, name: 'Wilhelm Steinitz', style: 'solid', note: 'bertahan rapat', depth: 2, ms: 350, noise: 220, blunder: 0.2 },
  { lv: 3, name: 'José Raúl Capablanca', style: 'positional', note: 'sederhana dan efisien', depth: 2, ms: 500, noise: 140, blunder: 0.1 },
  { lv: 4, name: 'Mikhail Tal', style: 'attack', note: 'penyerang penuh pengorbanan', depth: 3, ms: 700, noise: 80, blunder: 0.05 },
  { lv: 5, name: 'Bobby Fischer', style: 'universal', note: 'tajam dan akurat', depth: 4, ms: 1000, noise: 45, blunder: 0 },
  { lv: 6, name: 'Anatoly Karpov', style: 'positional', note: 'pencekik posisi', depth: 4, ms: 1400, noise: 25, blunder: 0 },
  { lv: 7, name: 'Garry Kasparov', style: 'attack', note: 'dinamis dan agresif', depth: 5, ms: 1900, noise: 12, blunder: 0 },
  { lv: 8, name: 'Viswanathan Anand', style: 'universal', note: 'cepat dan tepat', depth: 6, ms: 2500, noise: 6, blunder: 0 },
  { lv: 9, name: 'Magnus Carlsen', style: 'universal', note: 'ulet di semua fase', depth: 7, ms: 3300, noise: 0, blunder: 0 },
  { lv: 10, name: 'Fabiano Caruana', style: 'universal', note: 'hampir tanpa celah', depth: 9, ms: 4500, noise: 0, blunder: 0 }
]);
export const STOCKFISH_LEVEL = Object.freeze({ lv: 11, name: 'Stockfish', stockfish: true, note: 'mesin catur terkuat' });
const FALLBACK_STOCKFISH_CFG = Object.freeze({ depth: 12, ms: 5000, noise: 0, blunder: 0, style: 'universal' });

export function resolveLevel(input) {
  const t = String(input || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!t) return null;
  if (/^(sf|stockfish|stock|fish)/.test(t)) return STOCKFISH_LEVEL;
  const n = Number(t.replace(/^(gm|lv|level)/, ''));
  if (Number.isInteger(n) && n >= 1 && n <= 10) return GM_LEVELS[n - 1];
  const byName = GM_LEVELS.find(l => l.name.toLowerCase().replace(/[^a-z0-9]/g, '').includes(t));
  return byName || null;
}

let engineWorker = null;
let engineSeq = 0;
const enginePending = new Map();

function dropWorker(error) {
  const failed = new Error(String(error?.message || error || 'worker berhenti'));
  for (const { reject, timer } of enginePending.values()) { clearTimeout(timer); reject(failed); }
  enginePending.clear();
  try { engineWorker?.terminate(); } catch {}
  engineWorker = null;
}

function getWorker() {
  if (engineWorker) return engineWorker;
  engineWorker = new Worker(MODULE_FILE, { workerData: { role: WORKER_ROLE } });
  engineWorker.unref();
  engineWorker.on('message', message => {
    const pending = enginePending.get(message.id);
    if (!pending) return;
    enginePending.delete(message.id);
    clearTimeout(pending.timer);
    if (message.ok) pending.resolve(message.result);
    else pending.reject(new Error(message.error));
  });
  engineWorker.on('error', dropWorker);
  engineWorker.on('exit', () => dropWorker(new Error('worker catur berhenti')));
  return engineWorker;
}

function askWorker(fen, cfg) {
  return new Promise((resolve, reject) => {
    let worker;
    try { worker = getWorker(); } catch (error) { reject(error); return; }
    const id = (engineSeq += 1);
    const timer = setTimeout(() => {
      enginePending.delete(id);
      dropWorker(new Error('mesin catur melewati batas waktu'));
      reject(new Error('mesin catur melewati batas waktu'));
    }, (cfg.ms || 1000) + 10_000);
    enginePending.set(id, { resolve, reject, timer });
    worker.postMessage({ id, fen, cfg });
  });
}

async function builtinBestMove(st, cfg) {
  let result;
  try {
    result = await askWorker(toFen(st), cfg);
  } catch (error) {
    console.warn('[CHESS] worker gagal, mesin dijalankan di thread utama dengan waktu singkat:', error?.message || error);
    result = searchBest(st, { ...cfg, ms: Math.min(cfg.ms || 600, 700), depth: Math.min(cfg.depth || 3, 4) });
  }
  return result;
}

// Stockfish asli lewat UCI. Dicari berurutan: STOCKFISH_PATH, file stockfish di folder bot, PATH sistem,
// lalu paket npm "stockfish" (optionalDependencies). Tidak ada -> mesin bawaan level tertinggi dipakai.
function stockfishCandidates() {
  const list = [];
  if (process.env.STOCKFISH_PATH) list.push({ cmd: process.env.STOCKFISH_PATH, args: [] });
  for (const rel of ['stockfish', 'bin/stockfish', 'stockfish/stockfish', 'stockfish.exe', 'bin/stockfish.exe']) {
    const file = path.join(PROJECT_ROOT, rel);
    try { if (fs.statSync(file).isFile()) list.push({ cmd: file, args: [] }); } catch {}
  }
  list.push({ cmd: 'stockfish', args: [] }, { cmd: '/usr/games/stockfish', args: [] }, { cmd: '/usr/bin/stockfish', args: [] }, { cmd: '/usr/local/bin/stockfish', args: [] });
  try {
    const dir = path.join(PROJECT_ROOT, 'node_modules', 'stockfish', 'src');
    const scripts = fs.readdirSync(dir).filter(f => /\.js$/.test(f) && /stockfish/i.test(f));
    scripts.sort((a, b) => Number(/single/.test(b)) - Number(/single/.test(a)) || Number(/lite/.test(b)) - Number(/lite/.test(a)));
    for (const file of scripts) list.push({ cmd: process.execPath, args: [path.join(dir, file)] });
  } catch {}
  return list;
}

class UciEngine {
  constructor(proc, label) {
    this.proc = proc;
    this.label = label;
    this.name = 'Stockfish';
    this.buffer = '';
    this.waiters = [];
    this.dead = false;
    proc.stdout.on('data', chunk => this.onData(String(chunk)));
    proc.on('error', () => this.kill());
    proc.on('exit', () => this.kill());
  }

  onData(text) {
    this.buffer += text;
    let idx;
    while ((idx = this.buffer.indexOf('\n')) >= 0) {
      const line = this.buffer.slice(0, idx).trim();
      this.buffer = this.buffer.slice(idx + 1);
      if (line.startsWith('id name ')) this.name = line.slice(8).trim() || this.name;
      for (const waiter of [...this.waiters]) {
        if (waiter.test(line)) { this.waiters.splice(this.waiters.indexOf(waiter), 1); waiter.resolve(line); }
      }
    }
  }

  kill() {
    if (this.dead) return;
    this.dead = true;
    for (const waiter of this.waiters) waiter.reject(new Error('mesin UCI berhenti'));
    this.waiters = [];
    try { this.proc.kill(); } catch {}
  }

  send(line) { if (!this.dead) this.proc.stdin.write(line + '\n'); }

  waitFor(test, ms) {
    return new Promise((resolve, reject) => {
      const waiter = { test, resolve: line => { clearTimeout(timer); resolve(line); }, reject: error => { clearTimeout(timer); reject(error); } };
      const timer = setTimeout(() => { this.waiters.splice(this.waiters.indexOf(waiter), 1); reject(new Error('UCI timeout')); }, ms);
      this.waiters.push(waiter);
    });
  }

  async init() {
    this.send('uci');
    await this.waitFor(line => line === 'uciok', 8000);
    this.send('setoption name Threads value 1');
    this.send('setoption name Hash value 32');
    this.send('isready');
    await this.waitFor(line => line === 'readyok', 8000);
  }

  async best(movesUci, ms) {
    this.send('ucinewgame');
    this.send(`position startpos${movesUci.length ? ' moves ' + movesUci.join(' ') : ''}`);
    this.send(`go movetime ${ms}`);
    const line = await this.waitFor(l => l.startsWith('bestmove'), ms + 8000);
    const move = line.split(/\s+/)[1];
    return move && move !== '(none)' ? move : null;
  }
}

let uciPromise = null;
let uciFailedAt = 0;
let uciQueue = Promise.resolve();

async function getUci() {
  if (uciPromise) {
    const engine = await uciPromise.catch(() => null);
    if (engine && !engine.dead) return engine;
    uciPromise = null;
  }
  if (Date.now() - uciFailedAt < 10 * 60_000) return null;
  uciPromise = (async () => {
    for (const candidate of stockfishCandidates()) {
      try {
        const proc = spawn(candidate.cmd, candidate.args, { stdio: ['pipe', 'pipe', 'ignore'], cwd: PROJECT_ROOT });
        const spawned = await new Promise(resolve => { proc.once('spawn', () => resolve(true)); proc.once('error', () => resolve(false)); });
        if (!spawned) continue;
        const engine = new UciEngine(proc, candidate.cmd);
        try { await engine.init(); return engine; } catch { engine.kill(); }
      } catch {}
    }
    throw new Error('stockfish tidak ditemukan');
  })();
  try {
    return await uciPromise;
  } catch {
    uciPromise = null;
    uciFailedAt = Date.now();
    return null;
  }
}

function stockfishMove(movesUci, ms = 1500) {
  const job = uciQueue.then(async () => {
    const engine = await getUci();
    if (!engine) return null;
    try {
      const move = await engine.best(movesUci, ms);
      return move ? { move, name: engine.name } : null;
    } catch (error) {
      console.warn('[CHESS] Stockfish gagal:', error?.message || error);
      engine.kill();
      return null;
    }
  });
  uciQueue = job.catch(() => null);
  return job;
}

// Pilih langkah untuk satu level (dipakai sesi). Mengembalikan { move (objek legal), label, engine }.
export async function chooseAiMove(st, level, movesUci) {
  const legal = legalMoves(st);
  if (!legal.length) return null;
  const match = text => {
    const from = nameSq(text.slice(0, 2));
    const to = nameSq(text.slice(2, 4));
    const promo = text[4] ? PIECE_CHARS.indexOf(text[4]) : 0;
    return legal.find(m => m.from === from && m.to === to && (m.promo || 0) === promo) || legal.find(m => m.from === from && m.to === to && (!promo));
  };
  if (level.stockfish) {
    const sf = await stockfishMove(movesUci, 1500);
    const move = sf && match(sf.move);
    if (move) return { move, engine: sf.name };
    const fallback = await builtinBestMove(st, FALLBACK_STOCKFISH_CFG);
    const fb = fallback && legal.find(m => m.from === fallback.from && m.to === fallback.to && (m.promo || 0) === (fallback.promo || 0));
    return { move: fb || legal[0], engine: 'mesin bawaan (Stockfish belum terpasang)', fallback: true };
  }
  const result = await builtinBestMove(st, level);
  const move = result && legal.find(m => m.from === result.from && m.to === result.to && (m.promo || 0) === (result.promo || 0));
  return { move: move || legal[0], engine: level.name };
}

// ─────────────────────────────── GAMBAR PAPAN ───────────────────────────────
let canvasApi = null;
let fontReady = false;

async function loadCanvas() {
  if (canvasApi) return canvasApi;
  try {
    canvasApi = await import('@napi-rs/canvas');
    if (!fontReady) {
      try { canvasApi.GlobalFonts.registerFromPath(path.join(PROJECT_ROOT, 'assets', 'fonts', 'DejaVuSans.ttf'), 'ChessDejaVu'); } catch {}
      fontReady = true;
    }
  } catch (error) {
    console.warn('[CHESS] canvas tidak tersedia, papan dikirim sebagai teks:', error?.message || error);
    canvasApi = { unavailable: true };
  }
  return canvasApi;
}

const GLYPH = { 1: '\u265F', 2: '\u265E', 3: '\u265D', 4: '\u265C', 5: '\u265B', 6: '\u265A' };

export async function renderBoardImage(st, { last = null, flipped = false, whiteName = 'Putih', blackName = 'Hitam', footer = '' } = {}) {
  const api = await loadCanvas();
  if (api.unavailable) return null;
  const sq = 80;
  const margin = 34;
  const head = 54;
  const foot = 46;
  const size = sq * 8 + margin * 2;
  const canvas = api.createCanvas(size, size + head + foot);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#1b1722';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textBaseline = 'middle';
  ctx.font = 'bold 22px ChessDejaVu, sans-serif';
  const topName = flipped ? whiteName : blackName;
  const bottomName = flipped ? blackName : whiteName;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#d8d2e6';
  ctx.fillText(`${flipped ? '\u25CB' : '\u25CF'} ${topName}`.slice(0, 34), margin, head / 2);
  ctx.fillText(`${flipped ? '\u25CF' : '\u25CB'} ${bottomName}`.slice(0, 34), margin, head + size - margin * 2 + margin + foot / 2 - 6);

  const ox = margin;
  const oy = head + 4;
  const kingSq = inCheck(st) ? st.k[st.turn > 0 ? 0 : 1] : -1;
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 8; c += 1) {
      const rr = flipped ? 7 - r : r;
      const cc = flipped ? 7 - c : c;
      const idx = rr * 8 + cc;
      const x = ox + c * sq;
      const y = oy + r * sq;
      ctx.fillStyle = (rr + cc) % 2 === 0 ? '#eadcc4' : '#a9714f';
      ctx.fillRect(x, y, sq, sq);
      if (last && (idx === last.from || idx === last.to)) { ctx.fillStyle = 'rgba(255, 214, 64, 0.5)'; ctx.fillRect(x, y, sq, sq); }
      if (idx === kingSq) {
        const grad = ctx.createRadialGradient(x + sq / 2, y + sq / 2, 4, x + sq / 2, y + sq / 2, sq / 1.6);
        grad.addColorStop(0, 'rgba(255, 40, 70, 0.95)');
        grad.addColorStop(1, 'rgba(255, 40, 70, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, sq, sq);
      }
      const v = st.b[idx];
      if (v) {
        ctx.font = `${Math.round(sq * 0.82)}px ChessDejaVu, sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 3;
        ctx.strokeStyle = v > 0 ? '#2a2018' : '#f4ead6';
        ctx.strokeText(GLYPH[Math.abs(v)], x + sq / 2, y + sq / 2 + 4);
        ctx.fillStyle = v > 0 ? '#ffffff' : '#141014';
        ctx.fillText(GLYPH[Math.abs(v)], x + sq / 2, y + sq / 2 + 4);
      }
    }
  }
  ctx.font = 'bold 15px ChessDejaVu, sans-serif';
  ctx.fillStyle = '#b9b0c9';
  ctx.textAlign = 'center';
  for (let i = 0; i < 8; i += 1) {
    const file = FILES[flipped ? 7 - i : i];
    const rank = String(flipped ? i + 1 : 8 - i);
    ctx.fillText(file, ox + i * sq + sq / 2, oy + sq * 8 + 14);
    ctx.fillText(rank, ox - 16, oy + i * sq + sq / 2);
  }
  if (footer) {
    ctx.font = 'bold 19px ChessDejaVu, sans-serif';
    ctx.fillStyle = '#ffd6e8';
    ctx.fillText(String(footer).slice(0, 46), size / 2, canvas.height - 20);
  }
  return canvas.toBuffer('image/png');
}

export function boardAsText(st, flipped = false) {
  const lines = [];
  for (let r = 0; r < 8; r += 1) {
    const rr = flipped ? 7 - r : r;
    const cells = [];
    for (let c = 0; c < 8; c += 1) {
      const cc = flipped ? 7 - c : c;
      const v = st.b[rr * 8 + cc];
      cells.push(v ? (v > 0 ? String.fromCodePoint(0x2654 + (6 - v)) : String.fromCodePoint(0x265A + (6 + v))) : ((rr + cc) % 2 === 0 ? '\u00B7' : '\u2022'));
    }
    lines.push(`${flipped ? rr + 1 : 8 - rr} ${cells.join(' ')}`);
  }
  lines.push(`  ${(flipped ? [...FILES].reverse() : [...FILES]).join(' ')}`);
  return '```\n' + lines.join('\n') + '\n```';
}

// ───────────────────────────── SESI & PERINTAH ─────────────────────────────
const INVITE_TTL_MS = 5 * 60_000;
const ROOM_TTL_MS = 10 * 60_000;
const GAME_IDLE_MS = 30 * 60_000;
const VARIANT_TITLE = Object.freeze({
  chess: 'CHESS', catur: 'CATUR', fchess: 'CHESS ULTIMATE', richbattlechess: 'BATTLE CHESS', 'chess-youhu': 'CHESS'
});
const ACCEPT_RE = /^(iya+|iy+a|ya+|yaa+|y|yes|yup|yoi|ok|oke|okay|okey|gas+|gass+|ayo|ayok|yuk|terima|mau|siap|boleh|sip|lanjut|hayuk)\b/i;
const DECLINE_RE = /^(tidak|tdk|nggak|ngga|enggak|engga|gak|ga|g|no|nope|nah|tolak|ogah|skip|gamau|ga mau|gak mau|nggak mau)\b/i;

const invites = new Map();   // id pesan undangan -> undangan
const rooms = new Map();     // kode -> ruang
const games = new Map();     // id game -> game
let gameSeq = 0;

const digitsOf = jid => String(jid || '').split('@')[0].split(':')[0].replace(/\D/g, '');
const tagOf = jid => `@${digitsOf(jid)}`;
const isLid = jid => /@lid$/i.test(String(jid || ''));

async function identityIds(conn, chat, jid) {
  const ids = new Set([digitsOf(jid)]);
  if (isLid(jid)) {
    try {
      const mod = await import('../../library/mentionResolver.js');
      const info = await mod.resolveToPhoneJid(conn, chat, jid);
      const pn = digitsOf(info?.pn || '');
      if (pn) ids.add(pn);
    } catch {}
  }
  return ids;
}

async function makePlayer(conn, chat, jid, name) {
  return { jid, tag: tagOf(jid), chat, ids: await identityIds(conn, chat, jid), name: name || tagOf(jid) };
}

async function matchesPlayer(conn, chat, player, jid) {
  if (!player || !jid) return false;
  if (player.ids.has(digitsOf(jid))) return true;
  if (!isLid(jid) && !isLid(player.jid)) return false;
  const ids = await identityIds(conn, chat, jid);
  for (const id of ids) if (player.ids.has(id)) return true;
  return false;
}

function findGameByPlayerSync(jid) {
  const d = digitsOf(jid);
  for (const game of games.values()) {
    for (const side of ['w', 'b']) if (game.players[side].ids?.has(d)) return { game, side };
  }
  return null;
}

async function findGameByPlayer(conn, chat, jid) {
  const quick = findGameByPlayerSync(jid);
  if (quick) return quick;
  if (!isLid(jid) && !games.size) return null;
  const ids = await identityIds(conn, chat, jid);
  for (const game of games.values()) {
    for (const side of ['w', 'b']) {
      const p = game.players[side];
      if (p.ids) for (const id of ids) if (p.ids.has(id)) return { game, side };
    }
  }
  return null;
}

function newGame(variant, white, black, extra = {}) {
  const st = parseFen(START_FEN);
  const game = {
    id: (gameSeq += 1), variant, players: { w: white, b: black }, st, moves: [], sans: [], last: null,
    seen: new Map([[positionKey(st), 1]]), busy: false, drawOffer: null, over: false, updated: Date.now(), ...extra
  };
  games.set(game.id, game);
  return game;
}

const gameChats = game => [...new Set([game.players.w.chat, game.players.b.chat].filter(Boolean))];
const sideName = side => (side === 'w' ? 'Putih' : 'Hitam');
const sideIcon = side => (side === 'w' ? '\u26AA' : '\u26AB');
const playerLabel = p => (p.ai ? `\uD83E\uDD16 ${p.name}` : p.tag);
const mentionsOf = game => ['w', 'b'].map(s => game.players[s]).filter(p => p && !p.ai).map(p => p.jid);

function finishState(game) {
  const st = game.st;
  if (!hasLegalMove(st)) {
    if (inCheck(st)) {
      const winner = st.turn > 0 ? 'b' : 'w';
      return { over: true, winner, text: `\u265A *SKAKMAT!* ${sideIcon(winner)} ${playerLabel(game.players[winner])} menang.` };
    }
    return { over: true, winner: null, text: '\uD83E\uDD1D *Remis (stalemate)* \u2014 tidak ada langkah legal.' };
  }
  if (insufficientMaterial(st)) return { over: true, winner: null, text: '\uD83E\uDD1D *Remis* \u2014 materi tidak cukup untuk skakmat.' };
  if (st.half >= 100) return { over: true, winner: null, text: '\uD83E\uDD1D *Remis* \u2014 aturan 50 langkah.' };
  if ((game.seen.get(positionKey(st)) || 0) >= 3) return { over: true, winner: null, text: '\uD83E\uDD1D *Remis* \u2014 posisi sama 3 kali.' };
  return { over: false };
}

function removeGame(game) { games.delete(game.id); game.over = true; }

function moveListText(game) {
  const parts = [];
  for (let i = 0; i < game.sans.length; i += 2) parts.push(`${i / 2 + 1}. ${game.sans[i]}${game.sans[i + 1] ? ' ' + game.sans[i + 1] : ''}`);
  return parts.slice(-6).join('  ');
}

async function sendText(conn, chat, text, mentions = [], quoted) {
  return conn.sendMessage(chat, { text, mentions }, quoted ? { quoted } : {});
}

async function sendBoard(conn, game, headline, { quoted } = {}) {
  const turnSide = game.st.turn > 0 ? 'w' : 'b';
  const footer = game.over ? 'Permainan selesai' : `Giliran ${sideName(turnSide)}`;
  const mentions = mentionsOf(game);
  const caption =
    `\u265F\uFE0F *${VARIANT_TITLE[game.variant] || 'CHESS'}* ${game.players.b.ai || game.players.w.ai ? '\u2022 VS AI' : '\u2022 1v1'}\n` +
    `${sideIcon('w')} ${playerLabel(game.players.w)}\n${sideIcon('b')} ${playerLabel(game.players.b)}\n\n` +
    `${headline}\n` +
    (game.sans.length ? `\n\uD83D\uDCDC ${moveListText(game)}\n` : '') +
    (game.over ? '' : `\n\u27A1\uFE0F Giliran: ${sideIcon(turnSide)} ${playerLabel(game.players[turnSide])}\n\uD83D\uDCAC Ketik langkah, contoh *e2e4* atau *Nf3*`);
  const humanSide = game.players.b.ai ? 'w' : game.players.w.ai ? 'b' : null;
  const flipped = humanSide === 'b';
  let image = null;
  try {
    image = await renderBoardImage(game.st, {
      last: game.last, flipped,
      whiteName: game.players.w.ai ? game.players.w.name : (game.players.w.name || 'Putih'),
      blackName: game.players.b.ai ? game.players.b.name : (game.players.b.name || 'Hitam'),
      footer
    });
  } catch (error) {
    console.warn('[CHESS] gagal menggambar papan:', error?.message || error);
  }
  for (const chat of gameChats(game)) {
    try {
      if (image) await conn.sendMessage(chat, { image, caption, mentions }, quoted && quoted.key?.remoteJid === chat ? { quoted } : {});
      else await conn.sendMessage(chat, { text: `${caption}\n\n${boardAsText(game.st, flipped)}`, mentions }, quoted && quoted.key?.remoteJid === chat ? { quoted } : {});
    } catch (error) {
      console.warn('[CHESS] gagal mengirim papan ke', chat, error?.message || error);
    }
  }
}

async function announceOver(conn, game, result) {
  removeGame(game);
  await sendBoard(conn, game, result.text);
}

async function playMove(conn, game, move, m) {
  const mover = game.st.turn > 0 ? 'w' : 'b';
  const legal = legalMoves(game.st);
  const notation = san(game.st, move, legal);
  game.st = applyMove(game.st, move);
  game.moves.push(uci(move));
  game.sans.push(notation);
  game.last = { from: move.from, to: move.to };
  game.seen.set(positionKey(game.st), (game.seen.get(positionKey(game.st)) || 0) + 1);
  game.updated = Date.now();
  game.drawOffer = null;
  const result = finishState(game);
  if (result.over) { await announceOver(conn, game, { text: `${sideIcon(mover)} ${playerLabel(game.players[mover])}: *${notation}*\n${result.text}` }); return true; }
  const headline = `${sideIcon(mover)} ${playerLabel(game.players[mover])} bermain *${notation}*${inCheck(game.st) ? ' \u2014 SKAK!' : ''}`;
  const next = game.st.turn > 0 ? 'w' : 'b';
  if (game.players[next].ai) {
    // Lawan AI: satu papan saja berisi langkahmu dan balasan AI (hemat kiriman supaya tidak kena rate limit).
    await aiTurn(conn, game, headline, m);
  } else {
    await sendBoard(conn, game, headline, { quoted: m });
  }
  return true;
}

async function aiTurn(conn, game, lead = '', quoted) {
  const side = game.st.turn > 0 ? 'w' : 'b';
  const ai = game.players[side];
  if (!ai?.ai || game.over) return;
  game.busy = true;
  try {
    const choice = await chooseAiMove(game.st, ai.level, game.moves);
    if (game.over || !choice) return;
    const notation = san(game.st, choice.move);
    game.st = applyMove(game.st, choice.move);
    game.moves.push(uci(choice.move));
    game.sans.push(notation);
    game.last = { from: choice.move.from, to: choice.move.to };
    game.seen.set(positionKey(game.st), (game.seen.get(positionKey(game.st)) || 0) + 1);
    game.updated = Date.now();
    const result = finishState(game);
    const engineLine = ai.level.stockfish ? `\n\u2699\uFE0F ${choice.engine}` : '';
    const prefixLine = lead ? `${lead}\n` : '';
    if (result.over) { await announceOver(conn, game, { text: `${prefixLine}\uD83E\uDD16 ${ai.name}: *${notation}*${engineLine}\n${result.text}` }); return; }
    await sendBoard(conn, game, `${prefixLine}\uD83E\uDD16 *${ai.name}* bermain *${notation}*${inCheck(game.st) ? ' \u2014 SKAK!' : ''}${engineLine}`, { quoted });
  } catch (error) {
    console.error('[CHESS AI]', error?.stack || error);
    await sendText(conn, game.players[side === 'w' ? 'b' : 'w'].chat, '\u26A0\uFE0F AI sedang bermasalah. Coba kirim langkahmu lagi atau pakai *batal*.');
  } finally {
    game.busy = false;
  }
}

function purgeExpired() {
  const now = Date.now();
  for (const [id, invite] of invites) if (now - invite.created > INVITE_TTL_MS) invites.delete(id);
  for (const [code, room] of rooms) if (now - room.created > ROOM_TTL_MS) rooms.delete(code);
  for (const game of games.values()) if (now - game.updated > GAME_IDLE_MS) removeGame(game);
}

if (isMainThread) {
  const timer = setInterval(purgeExpired, 60_000);
  timer.unref?.();
}

const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function newRoomCode() {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    let code = '';
    for (let i = 0; i < 5; i += 1) code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
    if (!rooms.has(code)) return code;
  }
  return String(Date.now()).slice(-5);
}

async function startPvp(conn, variant, a, b, quoted) {
  const whiteFirst = Math.random() < 0.5;
  const game = newGame(variant, whiteFirst ? a : b, whiteFirst ? b : a);
  await sendBoard(conn, game, '\uD83C\uDFB2 Warna dibagi acak. Selamat bermain!', { quoted });
  return game;
}

function helpText(prefix, variant) {
  const cmd = `${prefix}${variant === 'chess-youhu' ? 'chess' : variant}`;
  return (
    `\u265F\uFE0F *${VARIANT_TITLE[variant] || 'CHESS'} \u2014 MABAR & AI*\n\n` +
    `\u2022 *${cmd}* \u2192 buka papan rich (solo)\n` +
    `\u2022 *${cmd} @user* \u2192 tantang teman (dia harus setuju)\n` +
    `\u2022 *${cmd} buat* \u2192 bikin kode undangan\n` +
    `\u2022 *${cmd} gabung KODE* \u2192 masuk lewat kode\n` +
    `\u2022 *${cmd} ai 1-10* \u2192 lawan grandmaster (lihat *${cmd} level*)\n` +
    `\u2022 *${cmd} ai stockfish* \u2192 lawan Stockfish\n` +
    `\u2022 *${cmd} papan* \u2192 lihat papan, *${cmd} seri* \u2192 tawar remis\n` +
    `\u2022 *${cmd} menyerah* / *${cmd} batal*\n\n` +
    `Langkah: ketik langsung *e2e4*, *Nf3*, *O-O*, *e8=Q* saat giliranmu.`
  );
}

function levelsText(prefix, variant) {
  const cmd = `${prefix}${variant === 'chess-youhu' ? 'chess' : variant}`;
  const lines = GM_LEVELS.map(l => `${String(l.lv).padStart(2, ' ')}. ${l.name} \u2014 ${l.note}`);
  return (
    `\uD83E\uDDE0 *LEVEL AI GRANDMASTER*\n\n${lines.join('\n')}\n11. Stockfish \u2014 ${STOCKFISH_LEVEL.note}\n\n` +
    `Contoh: *${cmd} ai 5*, *${cmd} ai 9 hitam*, *${cmd} ai stockfish*\n` +
    `Nama hanyalah penanda urutan kesulitan dan gaya; level makin tinggi mesin makin dalam menghitung.`
  );
}

export async function handleChessCommand(ctx, variant = 'chess', openBoard) {
  const { conn, m } = ctx;
  const prefix = ctx.prefix || '.';
  const args = Array.isArray(ctx.args) && ctx.args.length ? ctx.args.map(String) : String(ctx.text || '').trim().split(/\s+/).filter(Boolean);
  const sub = (args[0] || '').toLowerCase();
  const chat = m.chat;
  const sender = m.sender;
  const botId = digitsOf(conn?.user?.id || conn?.user?.lid || '');
  const say = (text, mentions = []) => sendText(conn, chat, text, mentions, m);
  const cmd = `${prefix}${variant === 'chess-youhu' ? 'chess' : variant}`;
  purgeExpired();

  const challengeWord = /^(tantang|vs|lawan|duel|challenge|main|mabar)$/.test(sub);
  const mentioned = (m.mentionedJid || []).filter(j => digitsOf(j) !== botId);
  let target = mentioned[0] || null;
  if (!target && /^@?\+?\d{8,16}$/.test(sub)) target = `${sub.replace(/\D/g, '')}@s.whatsapp.net`;
  if (!target && challengeWord && m.quoted?.sender) target = m.quoted.sender;
  if (!target && challengeWord && args[1] && /^@?\+?\d{8,16}$/.test(args[1])) target = `${args[1].replace(/\D/g, '')}@s.whatsapp.net`;

  // ── tantang lewat mention ──
  if (target) {
    if (digitsOf(target) === digitsOf(sender)) { await say('\u274C Tidak bisa menantang dirimu sendiri.'); return true; }
    const meGame = await findGameByPlayer(conn, chat, sender);
    if (meGame) { await say(`\u26A0\uFE0F Kamu masih punya permainan chess yang berjalan. Selesaikan dulu atau ketik *${cmd} menyerah*.`); return true; }
    const taken = await findGameByPlayer(conn, chat, target);
    if (taken) { await say(`\u26A0\uFE0F ${tagOf(target)} sedang bermain chess dengan orang lain.`, [target]); return true; }
    for (const invite of invites.values()) {
      if (invite.chat === chat && digitsOf(invite.from.jid) === digitsOf(sender) && digitsOf(invite.to.jid) === digitsOf(target)) {
        await say('\u23F3 Tantanganmu masih menunggu jawaban. Tunggu sebentar ya.');
        return true;
      }
    }
    const from = await makePlayer(conn, chat, sender, m.pushName);
    const to = await makePlayer(conn, chat, target);
    const text =
      `*\uD83D\uDCE5ups, ada yang nantangin kamu nih*\n\n` +
      `pesan dari bot : kamu ingin menerima chess 1v1 melawan ${from.tag}? jika iya reply pesan ini dengan jawaban iya, jika tidak reply pesan ini dengan jawaban tidak\n\n` +
      `\uD83D\uDC64 ${to.tag} \u2022 berlaku 5 menit`;
    const sent = await conn.sendMessage(chat, { text, mentions: [sender, target] }, { quoted: m });
    const id = sent?.key?.id;
    if (!id) { await say('\u274C Undangan belum terkirim. Coba lagi sebentar.'); return true; }
    invites.set(id, { id, chat, variant, from, to, created: Date.now(), quoted: m });
    return true;
  }

  switch (sub) {
    case '':
      if (typeof openBoard === 'function') { await openBoard(); return true; }
      await say(helpText(prefix, variant));
      return true;
    case 'help': case 'bantuan': case 'menu': case 'cara':
      await say(helpText(prefix, variant));
      return true;
    case 'level': case 'levels': case 'gm': case 'daftar':
      await say(levelsText(prefix, variant));
      return true;
    case 'buat': case 'kode': case 'room': case 'create': case 'host': case 'undang': {
      if (await findGameByPlayer(conn, chat, sender)) { await say(`\u26A0\uFE0F Kamu masih punya permainan chess yang berjalan. Ketik *${cmd} menyerah* dulu.`); return true; }
      for (const [code, room] of rooms) if (digitsOf(room.host.jid) === digitsOf(sender)) rooms.delete(code);
      const code = newRoomCode();
      rooms.set(code, { code, variant, host: await makePlayer(conn, chat, sender, m.pushName), created: Date.now() });
      await say(
        `\uD83C\uDF9F\uFE0F *KODE UNDANGAN CHESS*\n\n` +
        `Kode: *${code}*\n` +
        `Teman kirim: *${cmd} gabung ${code}*\n` +
        `(bisa dari grup mana pun atau chat pribadi dengan bot)\n\n\u23F3 Berlaku 10 menit.`
      );
      return true;
    }
    case 'gabung': case 'join': case 'masuk': {
      const code = String(args[1] || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (!code) { await say(`Format: *${cmd} gabung KODE*`); return true; }
      const room = rooms.get(code);
      if (!room || Date.now() - room.created > ROOM_TTL_MS) { rooms.delete(code); await say('\u274C Kode tidak ditemukan atau sudah kedaluwarsa.'); return true; }
      if (digitsOf(room.host.jid) === digitsOf(sender)) { await say('\u274C Itu kodemu sendiri. Bagikan ke temanmu.'); return true; }
      if (await findGameByPlayer(conn, chat, sender)) { await say(`\u26A0\uFE0F Kamu masih punya permainan chess yang berjalan. Ketik *${cmd} menyerah* dulu.`); return true; }
      if (await findGameByPlayer(conn, room.host.chat, room.host.jid)) { rooms.delete(code); await say('\u274C Pembuat kode sedang dalam permainan lain.'); return true; }
      rooms.delete(code);
      const guest = await makePlayer(conn, chat, sender, m.pushName);
      await startPvp(conn, room.variant || variant, room.host, guest, m);
      return true;
    }
    case 'ai': case 'bot': case 'komputer': case 'cpu': case 'vsai': {
      if (await findGameByPlayer(conn, chat, sender)) { await say(`\u26A0\uFE0F Kamu masih punya permainan chess yang berjalan. Ketik *${cmd} menyerah* dulu.`); return true; }
      const rest = args.slice(1);
      let colorWord = '';
      const levelWords = [];
      for (const word of rest) {
        if (/^(putih|white|w|hitam|black|b|acak|random)$/i.test(word)) colorWord = word.toLowerCase();
        else levelWords.push(word);
      }
      const level = resolveLevel(levelWords.join(''));
      if (!level) { await say(levelsText(prefix, variant)); return true; }
      let humanSide = /^(hitam|black|b)$/.test(colorWord) ? 'b' : /^(putih|white|w)$/.test(colorWord) ? 'w' : (Math.random() < 0.5 ? 'w' : 'b');
      const human = await makePlayer(conn, chat, sender, m.pushName);
      const bot = { ai: true, level, name: level.name, chat, jid: 'ai', tag: level.name, ids: new Set() };
      const game = newGame(variant, humanSide === 'w' ? human : bot, humanSide === 'w' ? bot : human);
      const intro = `\uD83E\uDD16 Lawanmu: *${level.name}* (${level.note}). Kamu main ${humanSide === 'w' ? 'Putih' : 'Hitam'}.`;
      if (humanSide === 'b') await aiTurn(conn, game, intro, m);
      else await sendBoard(conn, game, intro, { quoted: m });
      return true;
    }
    case 'menyerah': case 'resign': case 'nyerah': case 'surrender': {
      const found = await findGameByPlayer(conn, chat, sender);
      if (!found) { await say('\u274C Kamu sedang tidak bermain chess.'); return true; }
      const { game, side } = found;
      const winner = side === 'w' ? 'b' : 'w';
      await announceOver(conn, game, { text: `\uD83C\uDFF3\uFE0F ${sideIcon(side)} ${playerLabel(game.players[side])} menyerah.\n\uD83C\uDFC6 ${sideIcon(winner)} ${playerLabel(game.players[winner])} menang.` });
      return true;
    }
    case 'seri': case 'draw': case 'remis': {
      const found = await findGameByPlayer(conn, chat, sender);
      if (!found) { await say('\u274C Kamu sedang tidak bermain chess.'); return true; }
      const { game, side } = found;
      if (game.players.w.ai || game.players.b.ai) { await say('\uD83E\uDD16 AI tidak menerima remis. Lanjut main atau *menyerah*.'); return true; }
      if (game.drawOffer && game.drawOffer !== side) { await announceOver(conn, game, { text: '\uD83E\uDD1D *Remis* \u2014 disepakati kedua pemain.' }); return true; }
      game.drawOffer = side;
      const other = game.players[side === 'w' ? 'b' : 'w'];
      await sendText(conn, other.chat, `\uD83E\uDD1D ${playerLabel(game.players[side])} menawarkan remis. ${other.tag}, ketik *${cmd} seri* untuk menerima atau lanjut bermain untuk menolak.`, [other.jid]);
      if (other.chat !== chat) await say('\uD83E\uDD1D Tawaran remis terkirim.');
      return true;
    }
    case 'batal': case 'cancel': case 'stop': case 'keluar': {
      let done = false;
      for (const [code, room] of rooms) if (digitsOf(room.host.jid) === digitsOf(sender)) { rooms.delete(code); done = true; }
      for (const [id, invite] of invites) if (digitsOf(invite.from.jid) === digitsOf(sender)) { invites.delete(id); done = true; }
      const found = await findGameByPlayer(conn, chat, sender);
      if (found) {
        const { game } = found;
        if (game.players.w.ai || game.players.b.ai || !game.moves.length) { removeGame(game); done = true; }
        else { await say(`\u26A0\uFE0F Permainan 1v1 sudah berjalan. Gunakan *${cmd} menyerah* atau *${cmd} seri*.`); return true; }
      }
      await say(done ? '\u2705 Dibatalkan.' : '\u274C Tidak ada yang bisa dibatalkan.');
      return true;
    }
    case 'papan': case 'board': case 'status': case 'lihat': {
      const found = await findGameByPlayer(conn, chat, sender);
      if (!found) { await say('\u274C Kamu sedang tidak bermain chess.'); return true; }
      await sendBoard(conn, found.game, '\uD83D\uDCCB Posisi saat ini', { quoted: m });
      return true;
    }
    case 'terima': case 'accept': case 'tolak': case 'decline': {
      for (const invite of invites.values()) {
        if (await matchesPlayer(conn, chat, invite.to, sender)) {
          await resolveInvite(conn, invite, /^(terima|accept)$/.test(sub), m);
          return true;
        }
      }
      await say('\u274C Tidak ada tantangan yang menunggu jawabanmu.');
      return true;
    }
    default: {
      const found = await findGameByPlayer(conn, chat, sender);
      if (found) return playerInput(conn, m, args.join(' '), true);
      if (typeof openBoard === 'function' && !args.length) { await openBoard(); return true; }
      await say(helpText(prefix, variant));
      return true;
    }
  }
}

async function resolveInvite(conn, invite, accepted, m) {
  if (!invites.has(invite.id)) return;
  invites.delete(invite.id);
  if (Date.now() - invite.created > INVITE_TTL_MS) { await sendText(conn, invite.chat, '\u23F3 Tantangan sudah kedaluwarsa.', [], m); return; }
  if (!accepted) {
    await sendText(conn, invite.chat, `\u274C ${invite.to.tag} menolak tantangan chess dari ${invite.from.tag}.`, [invite.to.jid, invite.from.jid], m);
    return;
  }
  const busy = await findGameByPlayer(conn, invite.chat, invite.from.jid);
  if (busy) { await sendText(conn, invite.chat, `\u26A0\uFE0F ${invite.from.tag} sudah masuk permainan lain, tantangan batal.`, [invite.from.jid], m); return; }
  const accepter = { ...invite.to, name: m.pushName || invite.to.name };
  await sendText(conn, invite.chat, `\u2705 ${invite.to.tag} menerima tantangan ${invite.from.tag}!`, [invite.to.jid, invite.from.jid], m);
  await startPvp(conn, invite.variant, invite.from, accepter, m);
}

async function playerInput(conn, m, textInput, explicit = false) {
  const found = await findGameByPlayer(conn, m.chat, m.sender);
  if (!found) return false;
  const { game, side } = found;
  if (!gameChats(game).includes(m.chat)) return false;
  const turnSide = game.st.turn > 0 ? 'w' : 'b';
  const parsedPreview = parseMoveInput(game.st, textInput);
  const looksLikeMove = /^[a-h][1-8]\s*[-x:]?\s*[a-h][1-8]\s*=?\s*[qrbn]?$/i.test(String(textInput).trim());
  if (turnSide !== side) {
    if (explicit || looksLikeMove) await sendText(conn, m.chat, `\u23F3 Bukan giliranmu. Sekarang giliran ${sideIcon(turnSide)} ${playerLabel(game.players[turnSide])}.`, [], m);
    return explicit || looksLikeMove;
  }
  if (game.busy) { if (explicit || looksLikeMove) await sendText(conn, m.chat, '\uD83E\uDD14 AI masih berpikir, tunggu sebentar.', [], m); return explicit || looksLikeMove; }
  if (!parsedPreview.move) {
    if (parsedPreview.error === 'ilegal' && (explicit || looksLikeMove || /^[KQRBNa-h][a-h1-8x=]*[1-8]$/.test(String(textInput).trim()))) {
      await sendText(conn, m.chat, '\u274C Langkah tidak legal. Coba langkah lain (contoh: *e2e4* atau *Nf3*).', [], m);
      return true;
    }
    if (parsedPreview.error === 'ambigu') { await sendText(conn, m.chat, '\u2753 Langkahnya ambigu, tulis dengan koordinat, contoh *g1f3*.', [], m); return true; }
    if (explicit) { await sendText(conn, m.chat, '\u274C Langkah tidak dikenali. Contoh: *e2e4*, *Nf3*, *O-O*.', [], m); return true; }
    return false;
  }
  await playMove(conn, game, parsedPreview.move, m);
  return true;
}

// Dipanggil engine untuk pesan biasa (bukan command): jawaban iya/tidak pada undangan dan langkah catur.
export async function handleChessIncoming({ conn, m, body }) {
  const text = String(m?.text || body || '').trim();
  if (!text || m?.key?.fromMe) return false;
  if (!invites.size && !games.size) return false;

  if (m.quoted?.id && invites.has(m.quoted.id)) {
    const invite = invites.get(m.quoted.id);
    if (await matchesPlayer(conn, m.chat, invite.to, m.sender)) {
      const word = text.toLowerCase();
      if (ACCEPT_RE.test(word)) { await resolveInvite(conn, invite, true, m); return true; }
      if (DECLINE_RE.test(word)) { await resolveInvite(conn, invite, false, m); return true; }
      await sendText(conn, m.chat, 'Balas pesan tantangan dengan *iya* atau *tidak* ya.', [], m);
      return true;
    }
  }
  if (!games.size) return false;
  if (text.length > 14) return false;
  return playerInput(conn, m, text, false);
}

export function chessWantsMessage(m) {
  if (!m || m.key?.fromMe) return false;
  if (invites.size && m.quoted?.id && invites.has(m.quoted.id)) return true;
  return games.size > 0;
}

if (isMainThread) {
  globalThis.__xeryuuChess = { handleIncoming: handleChessIncoming, wantsMessage: chessWantsMessage };
}

// Hanya untuk pengujian (tidak dipakai bot).
export const __test = { parseFen, toFen, legalMoves, applyMove, searchBest, parseMoveInput, san, uci, inCheck, hasLegalMove, finishState, games, invites, rooms, insufficientMaterial };

// Plugin command "chess" (papan rich asli dibuka bila tanpa argumen)
export default {
  name: 'chess',
  commands: ['chess'],
  async execute(context = {}) {
    const { conn, m } = context;
    const reply = context.replyV1 || context.reply;
    await handleChessCommand(context, 'chess', async () => {
      try {
        const richhtml = await import('../../library/richhtml.js');
        await richhtml.default.sendRichHtmlGame(conn, m.chat, 'chess');
      } catch (error) {
        console.error('[RICHHTML chess]', error?.stack || error);
        await reply(`❌ Gagal membuka Mini Chess: ${error?.message || error}`);
      }
    });
    return true;
  }
};
