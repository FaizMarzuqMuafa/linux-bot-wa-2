/**
✦ KAGUYA MD PREMIUM ✦
━━━━━━━━━━━━━━━━━━

✧ SPECIAL PROMO

╎ KAGUYA NO UPDATE
╎ /Rp15.000/ → Rp10.000

╎ KAGUYA FREE UPDATE
╎ /Rp25.000/ → Rp20.000

< Harga spesial promo! Manfaatkan kesempatan ini sebelum kembali ke harga normal. >

✧ INFORMASI PRODUK
╎ Source Code Bot WhatsApp, Telegram & Discord
╎ 2.000+ File Plugins
╎ 3.000+ Fitur Command
╎ Modular ESM Source Code

✧ FITUR & SPESIFIKASI
╎ Database SQLite3 (Fast & Secure)
╎ Support External ESM Plugins
╎ Buttons, Catalog, Event & Poll
╎ AI Rich Integration
╎ Auto Order Ready
╎ Downloader, RPG & Mini Games
╎ Store System & Automation
╎ Fast Response & Simple Handlers
╎ Clean UI & Lightweight Performance

✧ FITUR UNGGULAN
╎ Badge & AutoBadge
╎ Thema GC
╎ Audio Sticker
╎ React Sticker
╎ Deletemsg & Fakemsg
╎ CRM & SPR
╎ Gacha Nokos
╎ Reseller Panel
╎ Reseller Premku
╎ Brat Opsi & QC Opsi
╎ AmPrem, AmBulk & SearchPresetAm
╎ NetflixPrem & ViuPrem
╎ GetContact
╎ ReactCh, VoteCh & SwGroup
╎ 33+ Category Game
╎ RPG, Fun, Downloader, Group, dll.
╎ Game Rich HTML

━━━━━━━━━━━━━━━━━━
✧ CONTACT & ORDER
╎ Telegram : t.me/yanncoder

━━━━━━━━━━━━━━━━━━
KAGUYA MD — PREMIUM
**/
import e from"node:fs";import t from"node:path";import{AsyncLocalStorage as n}from"node:async_hooks";export const credCtx=new n;export const SERVICES={github:{main:"token",fields:["token"],label:"GitHub"},vercel:{main:"token",fields:["token","teamId"],label:"Vercel"},digitalocean:{main:"token",fields:["token"],label:"DigitalOcean"},panel:{main:"plta",fields:["domain","plta","pltc","node"],label:"Panel Pterodactyl"}};const numOf=e=>String(e||"").split("@")[0].split(":")[0].replace(/\D/g,""),o=t.join(process.cwd(),"database","tokens.json");let r=null,a=null;const flush=()=>{a=null;try{e.mkdirSync(t.dirname(o),{recursive:!0});const n=o+".tmp";e.writeFileSync(n,JSON.stringify({_meta:{desc:"Token pribadi tiap user (GitHub, Vercel, DigitalOcean, panel). RAHASIA, jangan dibagikan.",updatedAt:(new Date).toISOString()},users:r},null,2),{mode:384}),e.renameSync(n,o)}catch(e){console.error("[ USERCREDS ] gagal simpan:",e?.message||e)}},save=()=>{a||(a=setTimeout(flush,300))};process.on("exit",()=>{a&&(clearTimeout(a),flush())});const users=()=>{if(r)return r;r={};try{const t=JSON.parse(e.readFileSync(o,"utf8"));t?.users&&"object"==typeof t.users&&(r=t.users)}catch{}try{const e=global.db?.userCreds;if(e&&"object"==typeof e&&Object.keys(e).length){for(const[t,n]of Object.entries(e))r[t]={...n,...r[t]||{}};delete global.db.userCreds,save()}}catch{}return r};export function getOwn(e,t){const n=numOf(e),o=n?users()[n]?.[t]:null,r=SERVICES[t];return o&&r&&o[r.main]?{...o}:null}export function allOwn(e){const t={};for(const n of Object.keys(SERVICES)){const o=getOwn(e,n);o&&(t[n]=o)}return t}export function setOwn(e,t,n){const o=numOf(e),r=SERVICES[t];if(!o||!r)return!1;const a=users(),l=a[o]||={},i=!!l[t]?.[r.main],s={...l[t]||{}};for(const e of r.fields)void 0!==n[e]&&(s[e]=String(n[e]).trim());return s.updatedAt=Date.now(),l[t]=s,save(),i?"diganti":"baru"}export function delOwn(e,t,n){const o=numOf(e),r=users(),a=o?r[o]:null;if(!a)return!1;if(t){if(!a[t])return!1;n?delete a[t][n]:delete a[t],Object.keys(a).length||delete r[o]}else delete r[o];return save(),!0}const fromConfig=e=>"github"===e?{token:global.token?.github||""}:"vercel"===e?{token:global.token?.vercel||"",teamId:global.token?.vercelTeamId||""}:"digitalocean"===e?{token:global.digitalocean?.token||""}:"panel"===e?{domain:global.panel?.domain||"",plta:global.panel?.plta||"",pltc:global.panel?.pltc||""}:{};export function resolve(e){const t=credCtx.getStore();if(!t?.sender){const t=fromConfig(e);return{...t,source:t[SERVICES[e].main]?"config":"none"}}const n=getOwn(t.sender,e);if(n)return{...n,source:"user"};if(t.isOwner){const t=fromConfig(e);return{...t,source:t[SERVICES[e].main]?"config":"none"}}return{source:"none"}}export const mask=e=>{const t=String(e||"");return t?t.length<=12?t.slice(0,2)+"••••":`${t.slice(0,6)}••••${t.slice(-4)}`:"(kosong)"};export async function secretGuard(e,t,n){return!t.isGroup||(await n("⚠️ Jangan kirim token di grup. Buka *chat pribadi* dengan bot lalu ulangi perintahnya."),!1)}export async function wipeMessage(e,t){try{await e.sendMessage(t.chat,{delete:t.key})}catch{}}