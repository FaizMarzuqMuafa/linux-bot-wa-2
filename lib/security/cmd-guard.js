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
import{folderOf as e}from"../core/plugin-engine.js";import{tempBanUser as t}from"./access-control.js";import{jidNumber as n}from"../core/runtime.js";const o={enabled:!0,categories:{download:10,ai:5},commands:{},premiumFactor:.5,burst:{max:8,windowSec:10},spam:{strikes:5,windowSec:60,banMinutes:10,maxBanMinutes:1440,repeatDecayHours:24}},s=new Map,a=new Map,r=new Map,i=new Map,m=new Set,c=5e3,u=9e5;function fmtMinutes(e){if(e<60)return`${e} menit`;const t=Math.floor(e/60),n=e%60;return n?`${t} jam ${n} menit`:`${t} jam`}function windowed(e,t,n,o){const s=(e.get(t)||[]).filter(e=>n-e<o);return s.push(n),e.set(t,s),s.length}export async function guardCommand(d,l,{plugin:f,command:w,sender:g,isOwner:p=!1,isPremium:b=!1}){const M=function(){const e=global.cmdguard||{};return{...o,...e,categories:{...o.categories,...e.categories||{}},commands:{...o.commands,...e.commands||{}},burst:{...o.burst,...e.burst||{}},spam:{...o.spam,...e.spam||{}}}}();if(!1===M.enabled||p)return{ok:!0};const h=n(g);if(!h)return{ok:!0};const k=Date.now();!function(e){if(s.size>c)for(const[t,n]of s)e-n>u&&s.delete(t);if(a.size>c)for(const[t,n]of a)(!n.length||e-n[n.length-1]>u)&&a.delete(t);if(r.size>c)for(const[t,n]of r)(!n.length||e-n[n.length-1]>u)&&r.delete(t);if(m.size>c&&m.clear(),i.size>c)for(const[t,n]of i)e-n.at>864e5&&i.delete(t)}(k);const $=windowed(a,h,k,1e3*M.burst.windowSec),x=M.burst.max>0&&$>M.burst.max;let j=0,S=function(t,n,o){const s=String(n||"").toLowerCase();return Object.prototype.hasOwnProperty.call(o.commands,s)?Number(o.commands[s])||0:Number(o.categories[e(t)])||0}(f,w,M);const y=`${h}|${String(w||"").toLowerCase()}`;if(!x&&S>0&&(b&&(S*=M.premiumFactor),j=(s.get(y)||0)+1e3*S-k),!x&&j<=0)return S>0&&s.set(y,k),m.delete(y),{ok:!0};const z=await async function(e,n,o,s,m,c,u){const d=u.spam,l=windowed(r,s,c,1e3*d.windowSec);if(l<d.strikes)return{count:l};r.delete(s),a.delete(s);const f=i.get(s),w=f&&c-f.at<36e5*d.repeatDecayHours?f.n+1:1;i.set(s,{n:w,at:c});const g=Math.min(d.maxBanMinutes,d.banMinutes*2**(w-1));return await t(e,n,o,{minutes:g,reason:`Auto: spam command (${m})${w>1?` x${w}`:""}`}).catch(()=>null)?{count:l,banned:!0,minutes:g}:{count:l}}(d,l,g,h,w,k,M);return z.banned?{ok:!1,msg:`🚫 Kamu terdeteksi spam command, jadi diblokir sementara selama *${fmtMinutes(z.minutes)}*.`}:x||m.has(y)?{ok:!1}:(m.add(y),{ok:!1,msg:`⏳ Tunggu *${Math.max(1,Math.ceil(j/1e3))}* detik lagi sebelum memakai *${w}*.`})}