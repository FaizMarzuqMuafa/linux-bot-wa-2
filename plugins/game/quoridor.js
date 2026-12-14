/**
✧ Name    : quoridor
✧ Category: game
**/

'use strict'

// require dependency yang dibutuhin plugin ini.
const config = require('../../config')
const { proto, generateWAMessageFromContent, generateMessageIDV2 } = require('baileys')

/* =========================================================
 * pluginConfig = metadata plugin, dipakai handler.js buat registrasi command
 * ========================================================= */

const pluginConfig = {
    name: 'quoridor',
    alias: ['quoridor', 'mazerace'],
    category: 'game',
    description: 'Quoridor - game strategi maze race 10x10, 2 pemain dalam 1 perangkat.',
    usage: '.quoridor',
    example: '.quoridor',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

/* =========================================================
 * CONFIG INTERNAL
 * ========================================================= */

const WEB_URL =
    'https://radiant-cucurucho-428266.netlify.app'
const BOT_JID =
    '0@bot'

/* =========================================================
 * HELPER
 * ========================================================= */

function escapeForScript(text = '') {
    return JSON.stringify(String(text))
        .replace(/</g, '\\u003C')
        .replace(/>/g, '\\u003E')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029')
}

function jidToPhoneNumber(jid = '') {
    const raw = String(jid || '').split('@')[0].split(':')[0]
    const digits = raw.replace(/\D/g, '')
    if (!digits) return ''
    return '+' + digits
}

function getWhatsAppIdentity(m) {
    const pushName = String(m?.pushName || m?.pushname || m?.notifyName || '').trim()
    if (pushName) return pushName.slice(0, 16)
    const jid = m?.sender || m?.key?.participant || m?.key?.remoteJid || m?.chat || ''
    const phone = jidToPhoneNumber(jid)
    if (phone) return phone
    return 'Player 1'
}

/* =========================================================
 * CREATE HTML
 *
 * Game 100% lokal (tanpa WebSocket / room / chat / server).
 * Dua pemain gantian pakai 1 perangkat yang sama. Semua
 * logic (giliran, langkah, tembok, validasi BFS jalur)
 * jalan di sisi client.
 * Catatan: JANGAN pakai backtick atau dollar-kurung-kurawal
 * di dalam script client karena ini template literal.
 * ========================================================= */

function createGameHTML(playerIdentity = '') {
    const safeIdentity = escapeForScript(playerIdentity)
    return `
<style>
* { box-sizing:border-box; -webkit-tap-highlight-color:transparent; }
html,body { margin:0; padding:0; background:transparent; color:#eef6ff;
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif; }
button,input { font-family:inherit; }
button { user-select:none; cursor:pointer; }
.wrap { width:100%; max-width:460px; margin:auto; padding:8px; }
.hidden { display:none !important; }
.card { position:relative; overflow:hidden; padding:16px; border-radius:20px;
  background:linear-gradient(150deg,rgba(30,20,55,.9),rgba(10,14,26,.92));
  border:1px solid rgba(157,120,255,.22); box-shadow:0 18px 50px rgba(0,0,0,.5); }
.glow { position:absolute; width:180px; height:180px; top:-90px; right:-60px; border-radius:50%;
  background:rgba(124,247,255,.14); filter:blur(60px); pointer-events:none; }
h1 { margin:0 0 2px; font-size:21px; letter-spacing:3px; text-align:center; font-weight:900;
  background:linear-gradient(90deg,#7cf7ff,#c9a8ff,#ffcf5c); -webkit-background-clip:text;
  background-clip:text; color:transparent; }
.subtitle { text-align:center; font-size:10px; letter-spacing:3px; color:#8fa3c9; margin:0 0 14px; }
input[type=text] { width:100%; padding:12px 13px; border-radius:12px;
  border:1px solid rgba(157,120,255,.28); background:rgba(0,0,0,.28); color:#fff; font-size:14px;
  margin-bottom:9px; outline:none; }
input::placeholder { color:#6f7fa0; }
.lbl { font-size:10px; letter-spacing:1.5px; color:#8fa3c9; margin:0 0 4px 2px; }
.lbl.p1 { color:#7cc4ff; }
.lbl.p2 { color:#ff9d9d; }
.btnPrimary { width:100%; padding:13px; border:none; border-radius:12px; font-weight:800; font-size:13px;
  letter-spacing:1px; color:#0c0620; background:linear-gradient(90deg,#7cf7ff,#c9a8ff); margin-bottom:8px; }
.btnGhost { width:100%; padding:11px; border-radius:12px; font-weight:700; font-size:12px;
  color:#cfe0ff; background:rgba(157,120,255,.1); border:1px solid rgba(157,120,255,.25); margin-bottom:8px; }
.rules { font-size:11px; line-height:1.6; color:#a9bcdd; background:rgba(255,255,255,.04);
  border:1px solid rgba(255,255,255,.07); border-radius:12px; padding:10px 12px; margin:4px 0 12px; }
.playersRow { display:grid; grid-template-columns:1fr 1fr; gap:7px; margin-bottom:8px; }
.playerCard { padding:9px 8px; border-radius:12px; background:rgba(255,255,255,.045);
  border:1px solid rgba(255,255,255,.08); text-align:center; position:relative; }
.playerCard.turn { border-color:#7cf7ff; }
.playerCard.p1.turn { animation:auraPulseP1 1.3s ease-in-out infinite; }
.playerCard.p2.turn { animation:auraPulseP2 1.3s ease-in-out infinite; }
@keyframes auraPulseP1 {
  0%,100% { transform:scale(1); box-shadow:0 0 0 1px rgba(124,196,255,.9) inset, 0 0 12px 2px rgba(124,196,255,.4); }
  50% { transform:scale(1.025); box-shadow:0 0 0 1.5px rgba(124,196,255,1) inset, 0 0 26px 7px rgba(124,196,255,.8); }
}
@keyframes auraPulseP2 {
  0%,100% { transform:scale(1); box-shadow:0 0 0 1px rgba(255,110,110,.9) inset, 0 0 12px 2px rgba(255,110,110,.4); }
  50% { transform:scale(1.025); box-shadow:0 0 0 1.5px rgba(255,110,110,1) inset, 0 0 26px 7px rgba(255,110,110,.8); }
}
.playerCard.p1 .sym { color:#7cc4ff; }
.playerCard.p2 .sym { color:#ff9d9d; }
.sym { font-size:15px; font-weight:900; }
.pname { margin-top:2px; font-size:10.5px; color:#dbe6f8; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.pmeta { margin-top:3px; font-size:9px; color:#8fa3c9; }
.turnPill { display:none; margin-top:4px; font-size:8px; font-weight:800; letter-spacing:.5px;
  padding:2px 6px; border-radius:20px; background:#4be08a; color:#04260f; }
.turnPill.show { display:inline-block; }
.statusText { text-align:center; font-size:12px; color:#dbe6f8; min-height:16px; margin-bottom:8px; font-weight:600; }
.statusText.err { color:#ff8a8a; }
.boardWrap { display:flex; justify-content:center; margin:6px 0 10px; position:relative; }
.boardGrid { display:grid; background:rgba(0,0,0,.35); padding:6px; border-radius:12px;
  border:1px solid rgba(157,120,255,.18); }
.cell { background:rgba(255,255,255,.045); border-radius:4px; position:relative;
  display:flex; align-items:center; justify-content:center; font-size:14px; }
.cell.goalRow { background:rgba(255,207,92,.16); }
.cell.startRow { background:rgba(124,247,255,.08); }
.wallSlotH,.wallSlotV { background:rgba(255,255,255,.045); border-radius:3px; border:none; padding:0; }
.wallSlotH.on,.wallSlotV.on { background:linear-gradient(90deg,#c9a8ff,#ffcf5c); }
.wallSlotH.preview,.wallSlotV.preview { background:rgba(255,207,92,.65); z-index:2; animation:wallAura .9s ease-in-out infinite; }
@keyframes wallAura {
  0%,100% { box-shadow:0 0 8px 2px rgba(255,207,92,.7); }
  50% { box-shadow:0 0 14px 5px rgba(255,207,92,1), 0 0 26px 9px rgba(255,207,92,.5); }
}
.wallSlotH.clickable,.wallSlotV.clickable { background:rgba(124,247,255,.18); }
.corner { background:transparent; }
.controls { margin-top:6px; }
.wallCount { text-align:center; font-size:11px; color:#c7d8e6; margin-bottom:8px; }
.modeButtons { display:flex; gap:8px; margin-bottom:10px; }
.modeBtn { flex:1; padding:10px; border-radius:10px; font-size:12px; font-weight:800;
  background:rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.13); color:#cfe0ff; }
.modeBtn.active { background:linear-gradient(90deg,#7cf7ff,#c9a8ff); color:#0c0620; }
.dpad { display:grid; grid-template-columns:54px 54px 54px; grid-template-rows:54px 54px;
  justify-content:center; gap:6px; margin-bottom:6px; }
.dirBtn { font-size:19px; border-radius:12px; border:1px solid rgba(255,255,255,.15);
  background:rgba(255,255,255,.06); color:#fff; }
.dirBtn.up { grid-column:2; grid-row:1; }
.dirBtn.left { grid-column:1; grid-row:2; }
.dirBtn.right { grid-column:3; grid-row:2; }
.dirBtn.down { grid-column:2; grid-row:2; }
.dirBtn:disabled { opacity:.25; }
.wallHint { text-align:center; font-size:11px; color:#8fa3c9; margin-bottom:6px; }
.wallPreviewBox { display:none; gap:8px; margin-bottom:8px; }
.wallPreviewBox.show { display:flex; }
.wallPreviewBox button { flex:1; padding:9px; border-radius:10px; font-size:11.5px; font-weight:800; border:none; }
.btnConfirmWall { background:linear-gradient(90deg,#4be08a,#37c477); color:#04260f; }
.btnConfirmWall:disabled { opacity:.4; }
.btnCancelWall { background:rgba(255,255,255,.1); color:#fff; }
.footRow { display:flex; gap:8px; margin-top:10px; }
.footRow button { flex:1; padding:9px; border-radius:10px; font-size:11px; font-weight:800;
  background:rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.13); color:#cfe0ff; }
.overlay { position:absolute; inset:0; background:rgba(6,4,16,.92); backdrop-filter:blur(2px);
  display:flex; align-items:center; justify-content:center; z-index:6; border-radius:20px; }
.overlayCard { text-align:center; padding:18px; width:88%; }
.winIcon { font-size:54px; animation:iconPop .7s cubic-bezier(.17,1.4,.4,1) both; }
@keyframes iconPop { 0% { opacity:0; transform:scale(.2) rotate(-25deg); }
  60% { opacity:1; transform:scale(1.3) rotate(8deg); } 100% { opacity:1; transform:scale(1) rotate(0deg); } }
.winTitle { font-size:20px; font-weight:900; margin:6px 0 4px; color:#ffd66b; text-shadow:0 0 18px rgba(255,214,107,.7); }
.winSub { font-size:12px; color:#c7d8e6; margin-bottom:16px; }
.overlayRow { display:flex; gap:8px; }
.overlayRow button { flex:1; padding:11px; border-radius:10px; font-weight:800; font-size:12px; border:none; }
.btnRematch { background:linear-gradient(90deg,#4be08a,#37c477); color:#04260f; }
.btnExit { background:rgba(255,255,255,.1); color:#fff; }
.confetti { position:absolute; inset:0; pointer-events:none; overflow:hidden; }
.confetti i { position:absolute; top:-8%; width:7px; height:11px; border-radius:2px; opacity:0;
  animation:fall linear forwards; }
@keyframes fall { 0% { transform:translateY(0) rotate(0deg); opacity:0; } 8% { opacity:1; }
  100% { transform:translateY(520px) rotate(540deg); opacity:0; } }
</style>

<div class="wrap">
  <div class="card">
    <div class="glow"></div>
    <h1>QUORIDOR</h1>
    <div class="subtitle">MAZE RACE · 2 PEMAIN · 1 HP</div>

    <div id="pageSetup">
      <div class="lbl p1">🔵 PLAYER 1</div>
      <input type="text" id="nameP1In" maxlength="16" placeholder="Nama Player 1" autocomplete="off">
      <div class="lbl p2">🔴 PLAYER 2</div>
      <input type="text" id="nameP2In" maxlength="16" placeholder="Nama Player 2" autocomplete="off">
      <div class="rules">
        🏁 Capai <b>baris paling atas</b> (kotak emas) lebih dulu.<br>
        🚶 Tiap giliran: <b>jalan 1 langkah</b> ATAU <b>pasang 1 tembok</b>.<br>
        🧱 Tembok tidak boleh menutup total jalur siapa pun ke finish.<br>
        📱 Oper HP ke lawan tiap ganti giliran.
      </div>
      <button class="btnPrimary" id="btnStart">▶ MULAI MAIN</button>
    </div>

    <div id="pageGame" class="hidden">
      <div class="playersRow">
        <div class="playerCard p1" id="cardP1">
          <div class="sym">🔵 P1</div>
          <div class="pname" id="nameP1">-</div>
          <div class="pmeta">tembok: <span id="wallsP1">0</span></div>
          <div class="turnPill" id="turnPillP1">GILIRAN</div>
        </div>
        <div class="playerCard p2" id="cardP2">
          <div class="sym">🔴 P2</div>
          <div class="pname" id="nameP2">-</div>
          <div class="pmeta">tembok: <span id="wallsP2">0</span></div>
          <div class="turnPill" id="turnPillP2">GILIRAN</div>
        </div>
      </div>

      <div class="statusText" id="statusText"></div>

      <div class="boardWrap"><div class="boardGrid" id="boardGrid"></div></div>

      <div class="controls" id="controls">
        <div class="modeButtons">
          <button class="modeBtn active" id="btnModeMove">🚶 LANGKAH</button>
          <button class="modeBtn" id="btnModeWall">🧱 TEMBOK</button>
        </div>
        <div class="dpad" id="dpad">
          <button class="dirBtn up" id="dirUp">⬆️</button>
          <button class="dirBtn left" id="dirLeft">⬅️</button>
          <button class="dirBtn down" id="dirDown">⬇️</button>
          <button class="dirBtn right" id="dirRight">➡️</button>
        </div>
        <div class="wallHint hidden" id="wallHint">Ketuk celah antar kotak untuk menaruh tembok, lalu konfirmasi.</div>
        <div class="wallPreviewBox" id="wallPreviewBox">
          <button class="btnConfirmWall" id="btnConfirmWall">PASANG TEMBOK</button>
          <button class="btnCancelWall" id="btnCancelWall">BATAL</button>
        </div>
      </div>

      <div class="footRow">
        <button id="btnRestart">↻ ULANG GAME</button>
        <button id="btnBackSetup">✎ GANTI NAMA</button>
      </div>
    </div>

    <div class="overlay hidden" id="winOverlay">
      <div class="confetti" id="confetti"></div>
      <div class="overlayCard">
        <div class="winIcon">🏆</div>
        <div class="winTitle" id="winTitle"></div>
        <div class="winSub" id="winSub">Berhasil mencapai FINISH!</div>
        <div class="overlayRow">
          <button class="btnRematch" id="btnRematch">↻ MAIN LAGI</button>
          <button class="btnExit" id="btnExit">✎ GANTI NAMA</button>
        </div>
      </div>
    </div>
  </div>
</div>

<script>
(function () {
'use strict';

function $(id) { return document.getElementById(id); }

var pageSetup = $('pageSetup'), pageGame = $('pageGame');
var nameP1In = $('nameP1In'), nameP2In = $('nameP2In'), btnStart = $('btnStart');
var cardP1 = $('cardP1'), cardP2 = $('cardP2');
var nameP1El = $('nameP1'), nameP2El = $('nameP2');
var wallsP1 = $('wallsP1'), wallsP2 = $('wallsP2');
var turnPillP1 = $('turnPillP1'), turnPillP2 = $('turnPillP2');
var statusText = $('statusText'), boardGrid = $('boardGrid');
var controls = $('controls');
var btnModeMove = $('btnModeMove'), btnModeWall = $('btnModeWall');
var dirUp = $('dirUp'), dirDown = $('dirDown'), dirLeft = $('dirLeft'), dirRight = $('dirRight');
var wallHint = $('wallHint'), wallPreviewBox = $('wallPreviewBox');
var btnConfirmWall = $('btnConfirmWall'), btnCancelWall = $('btnCancelWall');
var btnRestart = $('btnRestart'), btnBackSetup = $('btnBackSetup');
var winOverlay = $('winOverlay'), winTitleEl = $('winTitle'), confettiEl = $('confetti');
var btnRematch = $('btnRematch'), btnExit = $('btnExit');

var DEFAULT_P1 = ${safeIdentity};

/* ---- BOARD CONSTANTS ---- */
var SIZE = 10;
var CELL_PX = 27;
var WALL_PX = 11;
var GOAL_ROW = 0;
var START_ROW = SIZE - 1;
var P1_START = { r: SIZE - 1, c: 4 };
var P2_START = { r: SIZE - 1, c: 5 };

/* ---- LOCAL STATE ---- */
var names = { P1: 'Player 1', P2: 'Player 2' };
var state = null;
var uiMode = 'move';
var pendingWallEdge = null;
var statusErrTimer = null;

function newState(firstTurn) {
  return {
    phase: 'playing',
    currentTurn: firstTurn,
    positions: { P1: { r: P1_START.r, c: P1_START.c }, P2: { r: P2_START.r, c: P2_START.c } },
    walls: [],
    winner: null
  };
}

/* ---- PATHFINDING / WALL LOGIC ---- */
function wallsPlacedBy(symbol, st) {
  return (st.walls || []).filter(function (w) { return w.by === symbol; }).length;
}
function buildWallSet(wallsArr) {
  var set = new Set();
  (wallsArr || []).forEach(function (w) { set.add((w.orient === 'H' ? 'h' : 'v') + w.r + '_' + w.c); });
  return set;
}
function inBounds(r, c) { return r >= 0 && r < SIZE && c >= 0 && c < SIZE; }
function isEdgeBlocked(wallSet, r, c, dir) {
  if (dir === 'up') return wallSet.has('h' + (r - 1) + '_' + c);
  if (dir === 'down') return wallSet.has('h' + r + '_' + c);
  if (dir === 'left') return wallSet.has('v' + r + '_' + (c - 1));
  if (dir === 'right') return wallSet.has('v' + r + '_' + c);
  return true;
}
function stepTarget(r, c, dir) {
  if (dir === 'up') return { r: r - 1, c: c };
  if (dir === 'down') return { r: r + 1, c: c };
  if (dir === 'left') return { r: r, c: c - 1 };
  if (dir === 'right') return { r: r, c: c + 1 };
  return null;
}
function bfsHasPath(startR, startC, targetRow, wallSet) {
  var visited = new Set([startR + '_' + startC]);
  var queue = [{ r: startR, c: startC }];
  var dirs = ['up', 'down', 'left', 'right'];
  while (queue.length) {
    var cur = queue.shift();
    if (cur.r === targetRow) return true;
    for (var i = 0; i < dirs.length; i++) {
      if (isEdgeBlocked(wallSet, cur.r, cur.c, dirs[i])) continue;
      var t = stepTarget(cur.r, cur.c, dirs[i]);
      if (!inBounds(t.r, t.c)) continue;
      var key = t.r + '_' + t.c;
      if (visited.has(key)) continue;
      visited.add(key);
      queue.push(t);
    }
  }
  return false;
}
function legalDirsFor(symbol, st) {
  var wallSet = buildWallSet(st.walls);
  var pos = st.positions[symbol];
  var opp = st.positions[symbol === 'P1' ? 'P2' : 'P1'];
  var out = {};
  ['up', 'down', 'left', 'right'].forEach(function (dir) {
    if (isEdgeBlocked(wallSet, pos.r, pos.c, dir)) { out[dir] = false; return; }
    var t = stepTarget(pos.r, pos.c, dir);
    if (!inBounds(t.r, t.c)) { out[dir] = false; return; }
    if (opp && opp.r === t.r && opp.c === t.c) { out[dir] = false; return; }
    out[dir] = true;
  });
  return out;
}
function edgeInRange(orient, r, c) {
  if (orient === 'H') return r >= 0 && r <= SIZE - 2 && c >= 0 && c <= SIZE - 1;
  if (orient === 'V') return r >= 0 && r <= SIZE - 1 && c >= 0 && c <= SIZE - 2;
  return false;
}
function wallWouldBlockPaths(st, orient, r, c) {
  var trial = buildWallSet(st.walls);
  trial.add((orient === 'H' ? 'h' : 'v') + r + '_' + c);
  var p1ok = bfsHasPath(st.positions.P1.r, st.positions.P1.c, GOAL_ROW, trial);
  var p2ok = bfsHasPath(st.positions.P2.r, st.positions.P2.c, GOAL_ROW, trial);
  return !(p1ok && p2ok);
}

/* ---- ACTIONS ---- */
function flashError(text) {
  statusText.textContent = text;
  statusText.classList.add('err');
  if (statusErrTimer) clearTimeout(statusErrTimer);
  statusErrTimer = setTimeout(function () {
    statusText.classList.remove('err');
    render();
  }, 2200);
}

function tryMove(dir) {
  if (!state || state.phase !== 'playing') return;
  var symbol = state.currentTurn;
  var wallSet = buildWallSet(state.walls);
  var pos = state.positions[symbol];
  if (isEdgeBlocked(wallSet, pos.r, pos.c, dir)) { flashError('Jalan tertutup tembok.'); return; }
  var t = stepTarget(pos.r, pos.c, dir);
  if (!t || !inBounds(t.r, t.c)) { flashError('Di luar papan.'); return; }
  var oppSym = symbol === 'P1' ? 'P2' : 'P1';
  var opp = state.positions[oppSym];
  if (opp.r === t.r && opp.c === t.c) { flashError('Kotak diisi lawan.'); return; }
  state.positions[symbol] = t;
  if (t.r === GOAL_ROW) {
    state.winner = symbol;
    state.phase = 'ended';
  } else {
    state.currentTurn = oppSym;
  }
  uiMode = 'move';
  pendingWallEdge = null;
  render();
}

function tryPlaceWall() {
  if (!state || state.phase !== 'playing' || !pendingWallEdge) return;
  var symbol = state.currentTurn;
  var orient = pendingWallEdge.orient, r = pendingWallEdge.r, c = pendingWallEdge.c;
  if (!edgeInRange(orient, r, c)) { flashError('Posisi tembok di luar papan.'); return; }
  var wallSet = buildWallSet(state.walls);
  var key = (orient === 'H' ? 'h' : 'v') + r + '_' + c;
  if (wallSet.has(key)) { flashError('Sudah ada tembok di posisi itu.'); return; }
  if (wallWouldBlockPaths(state, orient, r, c)) {
    flashError('❌ Posisi tembok tidak valid. Jalur menuju finish harus tetap tersedia.');
    return;
  }
  state.walls.push({ orient: orient, r: r, c: c, by: symbol });
  state.currentTurn = symbol === 'P1' ? 'P2' : 'P1';
  uiMode = 'move';
  pendingWallEdge = null;
  render();
}

function startGame() {
  var first = Math.random() < 0.5 ? 'P1' : 'P2';
  state = newState(first);
  uiMode = 'move';
  pendingWallEdge = null;
  winOverlay.classList.add('hidden');
  confettiEl.innerHTML = '';
  render();
  flashInfo('🎲 Undian: ' + names[first] + ' jalan duluan!');
}

function flashInfo(text) {
  statusText.classList.remove('err');
  statusText.textContent = text;
  if (statusErrTimer) clearTimeout(statusErrTimer);
  statusErrTimer = setTimeout(function () { render(); }, 2200);
}

function showSetup() {
  state = null;
  winOverlay.classList.add('hidden');
  pageGame.classList.add('hidden');
  pageSetup.classList.remove('hidden');
}

function spawnConfetti() {
  var colors = ['#ffe08a', '#ffb84d', '#7cf7ff', '#c9a8ff', '#ff9dd6', '#9dffb8'];
  var html = '';
  for (var i = 0; i < 46; i++) {
    var left = Math.floor(Math.random() * 100);
    var delay = (Math.random() * 1.4).toFixed(2);
    var dur = (2 + Math.random() * 2).toFixed(2);
    var col = colors[i % colors.length];
    html += '<i style="left:' + left + '%;background:' + col + ';animation-delay:' + delay + 's;animation-duration:' + dur + 's"></i>';
  }
  confettiEl.innerHTML = html;
}

/* ---- RENDER: BOARD ---- */
function trackList() {
  var tracks = [];
  for (var i = 0; i < SIZE; i++) { tracks.push(CELL_PX + 'px'); if (i < SIZE - 1) tracks.push(WALL_PX + 'px'); }
  return tracks.join(' ');
}
function renderBoard() {
  if (!state) { boardGrid.innerHTML = ''; return; }
  boardGrid.style.gridTemplateColumns = trackList();
  boardGrid.style.gridTemplateRows = trackList();
  var wallSet = buildWallSet(state.walls);
  var canAct = state.phase === 'playing';
  var html = '';
  var tracks = SIZE * 2 - 1;
  for (var i = 0; i < tracks; i++) {
    for (var j = 0; j < tracks; j++) {
      var pos = 'grid-column:' + (j + 1) + ';grid-row:' + (i + 1);
      if (i % 2 === 0 && j % 2 === 0) {
        var r = i / 2, c = j / 2;
        var cls = 'cell';
        if (r === GOAL_ROW) cls += ' goalRow';
        if (r === START_ROW) cls += ' startRow';
        var token = '';
        if (state.positions.P1.r === r && state.positions.P1.c === c) token = '🔵';
        else if (state.positions.P2.r === r && state.positions.P2.c === c) token = '🔴';
        html += '<div class="' + cls + '" style="' + pos + '">' + token + '</div>';
      } else if (i % 2 === 1 && j % 2 === 0) {
        var er = (i - 1) / 2, ec = j / 2;
        var on = wallSet.has('h' + er + '_' + ec);
        var pv = pendingWallEdge && pendingWallEdge.orient === 'H' && pendingWallEdge.r === er && pendingWallEdge.c === ec;
        var cl = uiMode === 'wall' && canAct && !on;
        html += '<div class="wallSlotH' + (on ? ' on' : '') + (pv ? ' preview' : '') + (cl ? ' clickable' : '') +
          '" data-orient="H" data-r="' + er + '" data-c="' + ec + '" style="' + pos + '"></div>';
      } else if (i % 2 === 0 && j % 2 === 1) {
        var er2 = i / 2, ec2 = (j - 1) / 2;
        var on2 = wallSet.has('v' + er2 + '_' + ec2);
        var pv2 = pendingWallEdge && pendingWallEdge.orient === 'V' && pendingWallEdge.r === er2 && pendingWallEdge.c === ec2;
        var cl2 = uiMode === 'wall' && canAct && !on2;
        html += '<div class="wallSlotV' + (on2 ? ' on' : '') + (pv2 ? ' preview' : '') + (cl2 ? ' clickable' : '') +
          '" data-orient="V" data-r="' + er2 + '" data-c="' + ec2 + '" style="' + pos + '"></div>';
      } else {
        html += '<div class="corner" style="' + pos + '"></div>';
      }
    }
  }
  boardGrid.innerHTML = html;
  if (uiMode === 'wall' && canAct) {
    var slots = boardGrid.querySelectorAll('.wallSlotH.clickable, .wallSlotV.clickable');
    for (var k = 0; k < slots.length; k++) {
      slots[k].onclick = function () {
        pendingWallEdge = {
          orient: this.getAttribute('data-orient'),
          r: parseInt(this.getAttribute('data-r'), 10),
          c: parseInt(this.getAttribute('data-c'), 10)
        };
        render();
      };
    }
  }
}

/* ---- RENDER: ROOT ---- */
function render() {
  if (!state) return;
  nameP1El.textContent = names.P1;
  nameP2El.textContent = names.P2;
  wallsP1.textContent = wallsPlacedBy('P1', state);
  wallsP2.textContent = wallsPlacedBy('P2', state);
  var playing = state.phase === 'playing';
  cardP1.classList.toggle('turn', playing && state.currentTurn === 'P1');
  cardP2.classList.toggle('turn', playing && state.currentTurn === 'P2');
  turnPillP1.classList.toggle('show', playing && state.currentTurn === 'P1');
  turnPillP2.classList.toggle('show', playing && state.currentTurn === 'P2');

  statusText.classList.remove('err');
  if (playing) {
    var icon = state.currentTurn === 'P1' ? '🔵' : '🔴';
    statusText.textContent = icon + ' Giliran ' + names[state.currentTurn] + '!';
  } else {
    statusText.textContent = '🏆 ' + names[state.winner] + ' menang!';
  }

  controls.classList.toggle('hidden', !playing);
  if (playing) {
    var sym = state.currentTurn;
    btnModeMove.classList.toggle('active', uiMode === 'move');
    btnModeWall.classList.toggle('active', uiMode === 'wall');
    var legal = legalDirsFor(sym, state);
    dirUp.disabled = !legal.up;
    dirDown.disabled = !legal.down;
    dirLeft.disabled = !legal.left;
    dirRight.disabled = !legal.right;
    dirUp.textContent = legal.up ? '⬆️' : '⬆️❌';
    dirDown.textContent = legal.down ? '⬇️' : '⬇️❌';
    dirLeft.textContent = legal.left ? '⬅️' : '⬅️❌';
    dirRight.textContent = legal.right ? '➡️' : '➡️❌';
    $('dpad').classList.toggle('hidden', uiMode === 'wall');
    wallHint.classList.toggle('hidden', uiMode !== 'wall');
    wallPreviewBox.classList.toggle('show', !!(pendingWallEdge && uiMode === 'wall'));
    if (pendingWallEdge) {
      var blocked = wallWouldBlockPaths(state, pendingWallEdge.orient, pendingWallEdge.r, pendingWallEdge.c);
      btnConfirmWall.disabled = blocked;
      btnConfirmWall.textContent = blocked ? 'POSISI TIDAK VALID' : 'PASANG TEMBOK';
    }
  }

  if (state.phase === 'ended') {
    winTitleEl.textContent = names[state.winner] + ' Menang!';
    if (winOverlay.classList.contains('hidden')) {
      spawnConfetti();
      winOverlay.classList.remove('hidden');
    }
  } else {
    winOverlay.classList.add('hidden');
  }

  renderBoard();
}

/* ---- EVENTS ---- */
btnModeMove.onclick = function () { uiMode = 'move'; pendingWallEdge = null; render(); };
btnModeWall.onclick = function () { uiMode = 'wall'; pendingWallEdge = null; render(); };
dirUp.onclick = function () { tryMove('up'); };
dirDown.onclick = function () { tryMove('down'); };
dirLeft.onclick = function () { tryMove('left'); };
dirRight.onclick = function () { tryMove('right'); };
btnConfirmWall.onclick = function () { tryPlaceWall(); };
btnCancelWall.onclick = function () { pendingWallEdge = null; render(); };
btnRestart.onclick = function () { startGame(); };
btnBackSetup.onclick = function () { showSetup(); };
btnRematch.onclick = function () { startGame(); };
btnExit.onclick = function () { showSetup(); };

btnStart.onclick = function () {
  var a = (nameP1In.value || '').trim().slice(0, 16) || 'Player 1';
  var b = (nameP2In.value || '').trim().slice(0, 16) || 'Player 2';
  if (a.toLowerCase() === b.toLowerCase()) b = b + ' (2)';
  names.P1 = a;
  names.P2 = b;
  pageSetup.classList.add('hidden');
  pageGame.classList.remove('hidden');
  startGame();
};

/* ---- START ---- */
if (DEFAULT_P1) nameP1In.value = DEFAULT_P1;
nameP2In.placeholder = 'Nama Player 2 (teman)';
})();
</script>
`
}

/* =========================================================
 * SEND RICH RESPONSE
 * ========================================================= */

async function sendQuoridor(sock, m, html) {
    const responseId = generateMessageIDV2()
    const sources = [
        {
            source_type: 'THIRD_PARTY',
            source_display_name: 'Quoridor',
            source_subtitle: '2 Pemain · 1 Perangkat',
            source_url: WEB_URL
        }
    ]
    const unifiedData = Buffer.from(
        JSON.stringify({
            response_id: responseId,
            sections: [
                {
                    view_model: {
                        primitive: {
                            __typename: 'GenAIaeacdsnwHtmlPrimitive',
                            payload: html,
                            trusted_sources: [WEB_URL]
                        },
                        __typename: 'GenAISingleLayoutViewModel'
                    }
                }
            ]
        })
    ).toString('base64')
    const isi = {
        messageContextInfo: {
            deviceListMetadata: {},
            deviceListMetadataVersion: 2,
            botMetadata: {
                messageDisclaimerText: 'Quoridor',
                botResponseId: responseId,
                richResponseSourcesMetadata: { sources }
            }
        },
        botForwardedMessage: {
            message: {
                richResponseMessage: {
                    messageType: 1,
                    submessages: [
                        {
                            messageType: proto.AIRichResponseSubMessageType.AI_RICH_RESPONSE_TEXT,
                            messageText: 'Quoridor'
                        }
                    ],
                    unifiedResponse: { data: unifiedData },
                    contextInfo: {
                        forwardingScore: 1,
                        isForwarded: true,
                        forwardedAiBotMessageInfo: { botJid: BOT_JID },
                        forwardOrigin: 4
                    }
                }
            }
        }
    }
    const msg = generateWAMessageFromContent(m.chat, isi, { messageId: generateMessageIDV2() })
    await sock.relayMessage(m.chat, msg.message, { messageId: msg.key.id })
}

/* =========================================================
 * HANDLER
 * ========================================================= */

// handler = fungsi utama yang dijalanin tiap kali command ke-trigger.
// m    = objek pesan (m.text, m.sender, m.chat, m.reply(), m.react(), dll)
// sock = instance socket Baileys (buat relay/kirim HTML card custom)
async function handler(m, { sock }) {
    await m.react('🧩')

    try {
        const playerIdentity = getWhatsAppIdentity(m)
        const html = createGameHTML(playerIdentity)
        await sendQuoridor(sock, m, html)

        await m.react('✅')
    } catch (error) {
        console.error('[quoridor] Error:', error)
        await m.react('❌')

        return m.reply(
            `❌ *ᴀᴅᴜʜ, ɢᴀɢᴀʟ ɴɢɪʀɪᴍ ǫᴜᴏʀɪᴅᴏʀ*\n\n` +
            `> ${error?.message || 'Unknown error'}\n\n` +
            `> Coba lagi ya, いつき～なかの✨ janji next take bakal lebih bagus~ 🧩`
        )
    }
}

// Wajib export { config, handler } biar plugin loader (handler.js) bisa
// baca metadata dan manggil fungsi handler-nya
module.exports = {
    config: pluginConfig,
    handler
}