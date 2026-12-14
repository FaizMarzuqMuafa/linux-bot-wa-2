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
import*as e from"@whiskeysockets/baileys";let s=null;const t=[];s=await async function(){try{const{createRequire:e}=await(import("node:module")),s=e(import.meta.resolve("@whiskeysockets/baileys"))("protobufjs/minimal");if(s?.Reader)return t.push("reader:via-baileys"),s.Reader}catch(e){t.push("via-baileys-gagal:"+e.message.slice(0,60))}try{const e=await(import("protobufjs/minimal.js")),s=e.Reader||e.default?.Reader;if(s)return t.push("reader:import"),s}catch(e){t.push("import-gagal:"+e.message.slice(0,60))}return null}();const o=e.proto||e.WAProto||e.default?.proto;function scanUnknownField(e,t,o,a,i=s){if(!i||!e||o<=t)return null;try{const s=new i(e);for(s.pos=t;s.pos<o;){const t=s.uint32(),i=7&t;if(t>>>3===a&&2===i){const t=s.uint32(),a=s.pos,i=s.pos+t;return i<=o?e.subarray(a,i):null}s.skipType(i)}}catch{}return null}o||t.push("proto-tidak-ditemukan");export function patchAudioStickerProto(e=o){const a=e?.Message;if(a&&!a.__audioStickerDecodePatchedV4){if(a.StickerMessage){if(!a.__audioStickerPatchedV3){const e=a.StickerMessage.encode;if(a.StickerMessage.encode=function(s,t){const o=s?.audioMessage;o&&Object.prototype.hasOwnProperty.call(s,"audioMessage")&&delete s.audioMessage;const i=e.call(this,s,t);return o&&a.AudioMessage&&(s.audioMessage=o,a.AudioMessage.encode(o,i.uint32(210).fork()).ldelim()),i},"function"==typeof a.StickerMessage.fromObject){const e=a.StickerMessage.fromObject;a.StickerMessage.fromObject=function(s){const t=e.call(this,s);return s?.audioMessage&&(t.audioMessage=a.AudioMessage?.fromObject?a.AudioMessage.fromObject(s.audioMessage):s.audioMessage),t}}}if("function"==typeof a.StickerMessage.decode&&a.AudioMessage?.decode){const e=a.StickerMessage.decode;a.StickerMessage.decode=function(t,o){const i=t&&"function"==typeof t.uint32?t:s?s.create(t):null;if(!i)return e.call(this,t,o);const c=i.pos,r=e.call(this,i,o),n=i.pos;if(!r.audioMessage&&i.buf){const e=scanUnknownField(i.buf,c,n,26,i.constructor);if(e&&e.length)try{r.audioMessage=a.AudioMessage.decode(e)}catch{}}return r}}}if(!a.__audioStickerPatchedV3){const e=a.encode;if(a.encode=function(s,t){const o=s?.audioStickerMessage;o&&(Object.prototype.hasOwnProperty.call(s,"stickerMessage")&&delete s.stickerMessage,Object.prototype.hasOwnProperty.call(s,"audioStickerMessage")&&delete s.audioStickerMessage);const i=e.call(this,s,t);return o&&a.FutureProofMessage&&(s.audioStickerMessage=o,a.FutureProofMessage.encode(o,i.uint32(1074).fork()).ldelim()),i},"function"==typeof a.fromObject){const e=a.fromObject;a.fromObject=function(s){const t=e.call(this,s);if(s?.audioStickerMessage){const e=s.audioStickerMessage.message||s.audioStickerMessage;e?.stickerMessage&&s.audioStickerMessage.message?.stickerMessage?.audioMessage&&(e.stickerMessage.audioMessage=s.audioStickerMessage.message.stickerMessage.audioMessage),t.audioStickerMessage={message:e},delete t.stickerMessage,e&&Object.setPrototypeOf(t,e)}return t}}}if("function"==typeof a.decode&&a.FutureProofMessage?.decode){const e=a.decode;a.decode=function(t,o){const i=t&&"function"==typeof t.uint32?t:s?s.create(t):null;if(!i)return e.call(this,t,o);const c=i.pos,r=e.call(this,i,o),n=i.pos;if(!r.audioStickerMessage&&i.buf){const e=scanUnknownField(i.buf,c,n,134,i.constructor);if(e&&e.length)try{const s=a.FutureProofMessage.decode(e);r.audioStickerMessage=s,!r.stickerMessage&&s?.message?.stickerMessage&&(r.stickerMessage=s.message.stickerMessage)}catch{}}return r}}a.__audioStickerPatchedV3=!0,a.__audioStickerDecodePatchedV4=!0,t.push("patched"),console.log("[AUDIO-STICKER-PROTO] patch terpasang:",t.join(" | "))}}export function ensureAudioStickerProtoPatched(){patchAudioStickerProto(o),e?.default?.proto&&patchAudioStickerProto(e.default.proto)}ensureAudioStickerProtoPatched(),globalThis.__audioStickerProtoStatus=()=>t.join(" | ");