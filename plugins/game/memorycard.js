/**
✧ Name    : memorycard
✧ Category: game
**/

'use strict'

const { AIRich } = require('nakano')

/* =========================================================
 * PLUGIN CONFIG
 * ========================================================= */
const pluginConfig = {
    name: 'memorycard',
    alias: ['memory', 'kartumemori', 'nkmemory'],
    category: 'game',
    description: 'Game memory card interaktif (HTML) bertema Itsuki: Solo, Duet, Time Attack',
    usage: '.memorycard [RxC] [solo|duet|time] [Assistent|hewan|manis]',
    example: '.memorycard 4x5 duet Assistent',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

/* =========================================================
 * PARSER ARGUMEN (preset awal game)
 * ========================================================= */
const MIN_SIZE = 2
const MAX_SIZE = 8

const MODE_ALIAS = {
    solo: 1, '1p': 1,
    duet: 2, '2p': 2, vs: 2,
    time: 3, timer: 3, waktu: 3, ta: 3
}

const THEME_ALIAS = {
    Assistent: 'panggung', panggung: 'panggung',
    hewan: 'hewan', animal: 'hewan',
    manis: 'manis', makanan: 'manis', food: 'manis'
}

const MODE_LABEL = { 1: 'Solo', 2: 'Duet', 3: 'Time Attack' }

function clampSize(n) {
    return Math.max(MIN_SIZE, Math.min(MAX_SIZE, n))
}

function parseArgs(text = '') {
    const preset = { rows: 4, cols: 4, mode: 1, theme: 'panggung' }

    for (const raw of String(text).toLowerCase().split(/\s+/).filter(Boolean)) {
        const size = raw.match(/^(\d{1,2})[x×*](\d{1,2})$/)
        if (size) {
            preset.rows = clampSize(Number(size[1]))
            preset.cols = clampSize(Number(size[2]))
        } else if (MODE_ALIAS[raw]) {
            preset.mode = MODE_ALIAS[raw]
        } else if (THEME_ALIAS[raw]) {
            preset.theme = THEME_ALIAS[raw]
        }
    }

    // Jumlah kotak harus genap (kartu berpasangan)
    if ((preset.rows * preset.cols) % 2 !== 0) {
        preset.cols = preset.cols < MAX_SIZE ? preset.cols + 1 : preset.cols - 1
    }
    return preset
}

/* =========================================================
 * HTML GAME
 * ========================================================= */
function createMemoryGame(preset) {
    const presetJson = JSON.stringify(preset).replace(/</g, '\\u003c')

    return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Itsuki · Memory Stage</title>
<style>
:root{--bg1:#140a2e;--bg2:#3a0f5c;--fg:#f6eeff;--mut:#bba6e6;--glass:rgba(255,255,255,.08);--line:rgba(200,170,255,.3);--pink:#ff5fd2;--vio:#8b5cff;--gold:#ffd86b;--cyan:#6fd8ff;--face1:#fff;--face2:#efe3ff;--ink:#2a1450;color-scheme:dark}
*{box-sizing:border-box}
[hidden]{display:none!important}
body{margin:0;min-height:100vh;color:var(--fg);font-family:ui-rounded,system-ui,sans-serif;background:radial-gradient(ellipse at 50% -10%,var(--bg2),var(--bg1) 70%) fixed;overflow-x:hidden}
body::before{content:"";position:fixed;inset:0 0 auto;height:55vh;background:conic-gradient(from 180deg at 50% -10%,transparent 150deg,rgba(255,95,210,.18) 175deg,transparent 180deg,rgba(139,92,255,.2) 185deg,transparent 210deg);pointer-events:none}
.stars{position:fixed;inset:0;pointer-events:none}
.stars i{position:absolute;color:var(--gold);animation:tw 3s ease-in-out infinite;opacity:.15}
@keyframes tw{50%{opacity:.9;transform:scale(1.4)}}
.app{position:relative;width:100%;max-width:480px;margin:0 auto;padding:14px 16px 28px}
header{text-align:center;margin:6px 0 14px}
.logo{letter-spacing:.3em;font-size:.72rem;color:var(--gold);font-weight:700}
h1{margin:2px 0;font-size:2rem;font-weight:900;background:linear-gradient(90deg,var(--pink),var(--vio),var(--gold));-webkit-background-clip:text;background-clip:text;color:transparent}
header p{margin:0;color:var(--mut);font-size:.82rem}
.panel{background:var(--glass);border:1px solid var(--line);border-radius:18px;padding:12px;margin-bottom:12px}
.panel h2{margin:0 0 8px;font-size:.78rem;letter-spacing:.15em;color:var(--mut);text-transform:uppercase}
button{font:inherit;color:inherit;border:1px solid var(--line);background:var(--glass);border-radius:12px;padding:10px 12px;cursor:pointer}
.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.tile{display:flex;flex-direction:column;align-items:center;gap:2px;font-weight:700;font-size:.85rem}
.tile i{font-style:normal;font-size:1.5rem}
.chip.sel,.tog.on{border-color:var(--pink);background:linear-gradient(135deg,rgba(255,95,210,.35),rgba(139,92,255,.35));box-shadow:0 0 14px rgba(255,95,210,.45)}
.sizes{display:flex;gap:10px}
.sz{flex:1;text-align:center;font-size:.75rem;color:var(--mut)}
.step{display:flex;align-items:center;justify-content:space-between;margin-top:4px}
.step b{font-size:1.6rem;color:var(--fg)}
.step button{width:42px;padding:6px;font-size:1.2rem}
.info{text-align:center;margin-top:8px;font-size:.8rem;color:var(--mut)}
.row{display:flex;gap:8px}
.row>*{flex:1}
.tog{font-size:.85rem}
.go{width:100%;padding:14px;font-size:1.1rem;font-weight:900;border:0;color:#fff;background:linear-gradient(90deg,var(--pink),var(--vio));box-shadow:0 6px 24px rgba(255,95,210,.45)}
.hud{display:flex;gap:8px;margin-bottom:12px}
.pill{flex:1;text-align:center;background:var(--glass);border:1px solid var(--line);border-radius:14px;padding:6px 8px;transition:.2s}
.pill b{display:block;font-size:1.15rem}
.pill span{font-size:.7rem;color:var(--mut)}
.pill.on{transform:scale(1.05)}
.pill.s0.on{border-color:var(--pink);box-shadow:0 0 14px var(--pink)}
.pill.s1.on{border-color:var(--cyan);box-shadow:0 0 14px var(--cyan)}
.grid{display:grid;gap:8px}
.c{aspect-ratio:1;perspective:600px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.in{position:relative;width:100%;height:100%;transition:transform .4s;transform-style:preserve-3d}
.c.open .in,.c.done .in,.c.peek .in{transform:rotateY(180deg)}
.f,.b{position:absolute;inset:0;border-radius:14px;display:flex;align-items:center;justify-content:center;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.b{background:linear-gradient(145deg,#4a1d96,#b3278f);border:2px solid rgba(255,255,255,.28)}
.b::before{content:"";position:absolute;width:64%;aspect-ratio:1;border-radius:50%;border:2px solid rgba(255,216,107,.6);box-shadow:inset 0 0 14px rgba(255,95,210,.8)}
.b::after{content:"✦";color:#ffe27a;font-size:var(--fs2,1.6rem);text-shadow:0 0 10px var(--pink)}
.f{background:linear-gradient(160deg,var(--face1),var(--face2));transform:rotateY(180deg);font-size:var(--fs,2rem);color:var(--ink);border:2px solid transparent}
.c.done .f{border-color:var(--gold);box-shadow:0 0 14px rgba(255,216,107,.8)}
.c.done.w0 .f{border-color:var(--pink);box-shadow:0 0 14px var(--pink)}
.c.done.w1 .f{border-color:var(--cyan);box-shadow:0 0 14px var(--cyan)}
.c.bad .f{animation:flash .5s}
@keyframes flash{50%{box-shadow:0 0 22px #ff3b6b;background:#ffd0dc}}
.msg{text-align:center;margin:12px 0 4px;min-height:1.5em;font-weight:700;color:var(--gold)}
.dock{display:flex;gap:8px;margin-top:8px}
.dock button{flex:1;font-size:.85rem}
#modal{position:fixed;inset:0;background:rgba(10,4,25,.7);display:flex;align-items:center;justify-content:center;padding:20px;z-index:20}
.box{max-width:340px;width:100%;text-align:center;border-radius:22px;padding:22px;background:linear-gradient(160deg,#2b1058,#5a1670);border:1px solid var(--gold);box-shadow:0 0 40px rgba(255,95,210,.5);color:#fff}
.box h2{margin:0 0 6px;font-size:1.5rem;color:var(--gold)}
.box p{margin:0 0 16px}
.box button{color:#fff}
.fall{position:fixed;top:-40px;pointer-events:none;animation:fall 2.6s linear forwards;z-index:30}
@keyframes fall{to{transform:translateY(110vh) rotate(540deg)}}
</style>
</head>
<body>
<div class="stars" id="stars"></div>
<div class="app">
  <header>
    <div class="logo">✦ ITSUKI ✦</div>
    <h1>Memory Stage</h1>
    <p>Temukan pasangan bintangmu di atas panggung</p>
  </header>

  <section id="menu">
    <div class="panel"><h2>Mode panggung</h2>
      <div class="tiles">
        <button class="chip tile sel" data-g="mode" data-v="1"><i>🎤</i>Solo</button>
        <button class="chip tile" data-g="mode" data-v="2"><i>👯</i>Duet</button>
        <button class="chip tile" data-g="mode" data-v="3"><i>⏳</i>Time Attack</button>
      </div>
    </div>
    <div class="panel"><h2>Ukuran panggung (2–8)</h2>
      <div class="sizes">
        <div class="sz">Baris<div class="step"><button data-k="rows" data-d="-1">−</button><b id="vrows">4</b><button data-k="rows" data-d="1">+</button></div></div>
        <div class="sz">Kolom<div class="step"><button data-k="cols" data-d="-1">−</button><b id="vcols">4</b><button data-k="cols" data-d="1">+</button></div></div>
      </div>
      <div class="info" id="info"></div>
    </div>
    <div class="panel"><h2>Tema kartu</h2>
      <div class="tiles">
        <button class="chip tile sel" data-g="theme" data-v="panggung"><i>🎀</i>Assistent</button>
        <button class="chip tile" data-g="theme" data-v="hewan"><i>🦊</i>Hewan</button>
        <button class="chip tile" data-g="theme" data-v="manis"><i>🍓</i>Manis</button>
      </div>
    </div>
    <div class="panel"><h2>Opsi</h2>
      <div class="row">
        <button class="tog on" id="tPeek">👀 Intip awal</button>
        <button class="tog on" id="tSnd">🔊 Suara</button>
      </div>
    </div>
    <button class="go" id="bStart">✦ MULAI PANGGUNG ✦</button>
  </section>

  <section id="play" hidden>
    <div class="hud" id="hud"></div>
    <div class="grid" id="grid"></div>
    <div class="msg" id="msg"></div>
    <div class="dock">
      <button id="bMenu">🏠 Menu</button>
      <button id="bHint">💡 Petunjuk</button>
      <button id="bRe">🔁 Ulang</button>
    </div>
  </section>
</div>

<div id="modal" hidden>
  <div class="box">
    <h2 id="mt"></h2><p id="mp"></p>
    <div class="row"><button class="go" id="mAgain">Encore!</button><button id="mMenu">Menu</button></div>
  </div>
</div>

<script>
const THEMES={
panggung:["🎤","🎧","🎸","🎹","🎺","🥁","🎷","🎻","🎼","🎵","🎶","💃","🕺","👑","💎","💖","💜","⭐","🌟","✨","🌙","🎀","🌸","🦋","🔮","🎪","🎭","🎨","🎬","🎁","🎈","🍓"],
hewan:["🐶","🐱","🦊","🐼","🐸","🐵","🦁","🐯","🐙","🦄","🐧","🐢","🐳","🦋","🐰","🐨","🐮","🐷","🐔","🦉","🐝","🐞","🦀","🐬","🦒","🐘","🦓","🦈","🐊","🦜","🐺","🐻"],
manis:["🍎","🍌","🍇","🍓","🍒","🍑","🍍","🥝","🍉","🍔","🍟","🍕","🌮","🍩","🍪","🍰","🍫","🍿","🥐","🍣","🍜","🥑","🌽","🥕","🍋","🥥","🍦","🧁","🥨","🍙","🍤","🍗"]
};
const PRESET=${presetJson};
const MIN=2,MAX=8;
const $=id=>document.getElementById(id);
const cfg={rows:4,cols:4,theme:"panggung",mode:1,peek:true,sound:true};
Object.assign(cfg,PRESET);
let first=null,lock=false,moves=0,matched=0,total=0,timer=null,sec=0,started=false,cur=0,sc=[0,0],left=0,streak=0,ac=null;

(function(){const s=$("stars");for(let i=0;i<34;i++){const e=document.createElement("i");e.textContent=i%3?"✦":"★";e.style.left=Math.random()*100+"%";e.style.top=Math.random()*100+"%";e.style.fontSize=(6+Math.random()*12)+"px";e.style.animationDelay=Math.random()*3+"s";s.appendChild(e)}})();

function tone(f,d,type,delay){
  if(!cfg.sound)return;
  try{
    ac=ac||new (window.AudioContext||window.webkitAudioContext)();
    if(ac.state==="suspended")ac.resume();
    const t=ac.currentTime+(delay||0),o=ac.createOscillator(),g=ac.createGain();
    o.type=type||"sine";o.frequency.value=f;
    g.gain.setValueAtTime(.4,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
    o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d);
  }catch(e){}
}
const sFlip=()=>tone(560,.08,"triangle");
const sOk=()=>{tone(660,.12);tone(880,.12,"sine",.1);tone(1175,.2,"sine",.2)};
const sBad=()=>tone(170,.25,"sawtooth");
const sWin=()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,.28,"triangle",i*.13));
document.addEventListener("pointerdown",()=>{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch(e){}},{once:true});

const bestKey=()=>"itsukinakano-memory-best-"+cfg.rows+"x"+cfg.cols;
function getBest(){try{return localStorage.getItem(bestKey())||""}catch(e){return""}}
function saveBest(){try{const v=parseInt(localStorage.getItem(bestKey())||"0",10);if(!v||moves<v){localStorage.setItem(bestKey(),moves);return true}}catch(e){}return false}

const clamp=v=>Math.max(MIN,Math.min(MAX,v));
function sync(){
  $("vrows").textContent=cfg.rows;$("vcols").textContent=cfg.cols;
  const n=cfg.rows*cfg.cols;
  const b=getBest();
  $("info").textContent=n+" kartu · "+n/2+" pasangan"+(b?" · rekor "+b+" langkah":"");
}
document.querySelectorAll("[data-k]").forEach(b=>b.addEventListener("click",()=>{
  const k=b.dataset.k,o=k==="rows"?"cols":"rows";
  cfg[k]=clamp(cfg[k]+parseInt(b.dataset.d,10));
  if((cfg.rows*cfg.cols)%2)cfg[o]=cfg[o]<MAX?cfg[o]+1:cfg[o]-1;
  sync();
}));
document.querySelectorAll(".chip").forEach(b=>b.addEventListener("click",()=>{
  const g=b.dataset.g;
  document.querySelectorAll('.chip[data-g="'+g+'"]').forEach(x=>x.classList.remove("sel"));
  b.classList.add("sel");
  cfg[g]=g==="mode"?parseInt(b.dataset.v,10):b.dataset.v;
}));
$("tPeek").addEventListener("click",()=>{cfg.peek=!cfg.peek;$("tPeek").classList.toggle("on",cfg.peek)});
$("tSnd").addEventListener("click",()=>{cfg.sound=!cfg.sound;$("tSnd").classList.toggle("on",cfg.sound);$("tSnd").textContent=(cfg.sound?"🔊":"🔇")+" Suara"});

function hud(){
  const t='<div class="pill"><b id="time">'+(cfg.mode===3?left:sec)+'s</b><span>'+(cfg.mode===3?"Sisa waktu":"Waktu")+'</span></div>';
  if(cfg.mode===2){
    $("hud").innerHTML=[0,1].map(i=>'<div class="pill s'+i+(cur===i?" on":"")+'"><b>'+sc[i]+'</b><span>Pemain '+(i+1)+(cur===i?" ✦":"")+'</span></div>').join("")+t;
  }else if(cfg.mode===3){
    $("hud").innerHTML='<div class="pill"><b>'+moves+'</b><span>Langkah</span></div>'+t+'<div class="pill"><b>'+matched+'/'+total+'</b><span>Pasangan</span></div>';
  }else{
    $("hud").innerHTML='<div class="pill"><b>'+moves+'</b><span>Langkah</span></div>'+t+'<div class="pill"><b>'+(getBest()||"-")+'</b><span>Rekor</span></div>';
  }
}

function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function show(v){$("menu").hidden=v!=="menu";$("play").hidden=v!=="play"}

function start(){
  clearInterval(timer);
  document.querySelectorAll(".fall").forEach(e=>e.remove());
  first=null;lock=false;moves=0;matched=0;sec=0;started=false;cur=0;sc=[0,0];streak=0;
  const r=cfg.rows,c=cfg.cols;
  total=r*c/2;left=Math.ceil(total*8);
  $("msg").textContent=cfg.mode===2?"Giliran Pemain 1 ✦":"";
  $("modal").hidden=true;
  $("bHint").style.opacity=cfg.mode===2?.4:1;
  show("play");
  const deck=shuffle([...shuffle(THEMES[cfg.theme].slice()).slice(0,total)].flatMap(e=>[e,e]));
  const g=$("grid");
  g.innerHTML="";
  g.style.gridTemplateColumns="repeat("+c+",1fr)";
  g.style.setProperty("--fs",c>=7?"1.2rem":c>=5?"1.7rem":"2.3rem");
  g.style.setProperty("--fs2",c>=7?"1rem":"1.6rem");
  deck.forEach(e=>{
    const d=document.createElement("div");
    d.className="c";d.dataset.e=e;
    d.innerHTML='<div class="in"><div class="b"></div><div class="f">'+e+'</div></div>';
    d.addEventListener("click",()=>flip(d));
    g.appendChild(d);
  });
  hud();
  if(cfg.peek){
    lock=true;
    const cs=[...g.children];
    cs.forEach(x=>x.classList.add("peek"));
    setTimeout(()=>{cs.forEach(x=>x.classList.remove("peek"));if(cs[0]&&cs[0].isConnected)lock=false},1000+total*60);
  }
}

function flip(card){
  if(lock||card.classList.contains("open")||card.classList.contains("done"))return;
  if(!started){
    started=true;
    timer=setInterval(()=>{
      sec++;
      if(cfg.mode===3){left--;if(left<=0){left=0;lose()}}
      const t=$("time");if(t)t.textContent=(cfg.mode===3?left:sec)+"s";
    },1000);
  }
  card.classList.add("open");sFlip();
  if(!first){first=card;return}
  const a=first,b=card;first=null;
  if(cfg.mode!==2){moves++;hud()}
  if(a.dataset.e===b.dataset.e){
    setTimeout(sOk,200);
    [a,b].forEach(x=>{x.classList.replace("open","done");x.classList.add("w"+cur)});
    matched++;streak++;
    if(cfg.mode===3&&streak>=2)left+=2;
    if(cfg.mode===2)sc[cur]++;
    hud();
    if(streak>=2&&cfg.mode!==2)$("msg").textContent="🔥 Combo x"+streak+(cfg.mode===3?" (+2 detik)":"")+"!";
    if(matched===total)win();
  }else{
    lock=true;
    setTimeout(()=>{a.classList.add("bad");b.classList.add("bad");sBad()},300);
    setTimeout(()=>{
      a.classList.remove("open","bad");b.classList.remove("open","bad");lock=false;
      streak=0;
      if(cfg.mode===2){cur=1-cur;hud();$("msg").textContent="Giliran Pemain "+(cur+1)+" ✦"}else $("msg").textContent="";
    },900);
  }
}

function hint(){
  if(lock||cfg.mode===2||matched===total)return;
  const cs=[...$("grid").children].filter(x=>!x.classList.contains("done"));
  const e=first?first.dataset.e:cs[Math.floor(Math.random()*cs.length)].dataset.e;
  const pair=cs.filter(x=>x.dataset.e===e&&x!==first);
  pair.forEach(x=>x.classList.add("peek"));
  if(cfg.mode===1)moves+=2;else left=Math.max(1,left-5);
  hud();lock=true;
  setTimeout(()=>{pair.forEach(x=>x.classList.remove("peek"));lock=false},900);
}

function result(t,p){$("mt").textContent=t;$("mp").textContent=p;setTimeout(()=>{$("modal").hidden=false},700)}
function lose(){
  clearInterval(timer);lock=true;sBad();
  result("⏰ Waktu habis!","Kamu dapat "+matched+" dari "+total+" pasangan. Coba lagi, bintangku!");
}
function rain(){
  const em=["✦","★","✨","💖","💜","⭐"];
  for(let i=0;i<34;i++){
    const s=document.createElement("span");
    s.className="fall";s.textContent=em[i%em.length];
    s.style.left=Math.random()*100+"vw";
    s.style.fontSize=(14+Math.random()*18)+"px";
    s.style.color=["#ffd86b","#ff5fd2","#8b5cff","#6fd8ff"][i%4];
    s.style.animationDelay=Math.random()*.9+"s";
    document.body.appendChild(s);
    setTimeout(()=>s.remove(),4000);
  }
}
function win(){
  clearInterval(timer);
  if(cfg.mode===2){
    result(sc[0]===sc[1]?"🤝 Seri!":"👑 Pemain "+(sc[0]>sc[1]?1:2)+" menang!","Skor akhir "+sc[0]+" - "+sc[1]);
  }else if(cfg.mode===3){
    result("🌟 Sukses!","Selesai dengan sisa waktu "+left+" detik.");
  }else{
    const rec=saveBest();
    result("🌟 Encore!",moves+" langkah, "+sec+" detik"+(rec?" — rekor baru!":""));
    hud();
  }
  setTimeout(sWin,400);rain();
}

$("bStart").addEventListener("click",start);
$("bRe").addEventListener("click",start);
$("mAgain").addEventListener("click",start);
$("bHint").addEventListener("click",hint);
const toMenu=()=>{clearInterval(timer);$("modal").hidden=true;show("menu");sync()};
$("bMenu").addEventListener("click",toMenu);
$("mMenu").addEventListener("click",toMenu);

document.querySelectorAll(".chip").forEach(b=>{
  b.classList.toggle("sel",String(cfg[b.dataset.g])===b.dataset.v);
});
sync();
</script>
</body>
</html>`
}

/* =========================================================
 * HANDLER UTAMA
 * ========================================================= */
async function handler(m, { sock }) {
    await m.react('🃏')

    try {
        const preset = parseArgs(m.text)
        const html = createMemoryGame(preset)

        const rich = new AIRich(sock)
            .setTitle('🃏 MEMORY STAGE')
            .setFooter('Menyiapkan panggung...')

        try {
            await rich.send(m.chat, { quoted: m, bypassDownload: false })
        } catch {
            rich.addText('Memuat...', { id: 'memorycard_load' })
            await rich.send(m.chat, { quoted: m, bypassDownload: false })
        }

        console.log('[memorycard] preset:', JSON.stringify(preset), '| html KB:', Math.round(Buffer.byteLength(html) / 1024))

        rich.setFooter(`${preset.rows}x${preset.cols} • ${MODE_LABEL[preset.mode]} • Itsuki`)
        rich.addSection({
            view_model: {
                __typename: 'GenAISingleLayoutViewModel',
                primitive: {
                    __typename: 'GenAIaeacdsnwHtmlPrimitive',
                    trusted_sources: [],
                    payload: html
                }
            }
        })

        await rich.sendEdit()
        await m.react('✅')
    } catch (error) {
        console.error('[memorycard] Error:', error)
        await m.react('❌')
        return m.reply(`❌ *Gagal*: ${error?.message}`)
    }
}

module.exports = {
    config: pluginConfig,
    handler
}