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
import{AsyncLocalStorage as t}from"async_hooks";const e=/^3A.{18}$/,n=new t;export const isIosMsg=t=>e.test(String(t?.key?.id||t?.id||""));export function runWithDevice(t,e){return n.run({ios:isIosMsg(t)},e)}export function isIosContext(){return!1!==global.iosAutoConvert&&!0===n.getStore()?.ios}export function isNoButton(){return isIosContext()}const o=["image","video","document"],i=["nativeFlow","buttons","interactiveButtons","templateButtons"];function lineOf(t){if(!t||"object"!=typeof t)return"";if(t.name&&t.buttonParamsJson){const e=function(t){if(t&&"object"==typeof t)return t;try{return JSON.parse(t)}catch{return{}}}(t.buttonParamsJson);return"quick_reply"===t.name?`▢ ${e.id||e.display_text||""}`:"cta_url"===t.name?`🔗 ${e.display_text}: ${e.url}`:"cta_copy"===t.name?`📋 ${e.display_text}: ${e.copy_code}`:"cta_call"===t.name?`📞 ${e.display_text}: ${e.phone_number}`:"single_select"===t.name?(e.sections||[]).flatMap(t=>t.rows||[]).map(t=>`▢ ${t.id||t.title}`).join("\n"):""}return t.buttonId?`▢ ${t.buttonId}`:t.quickReplyButton?`▢ ${t.quickReplyButton.id||t.quickReplyButton.displayText||""}`:t.urlButton?`🔗 ${t.urlButton.displayText||""}: ${t.urlButton.url||""}`:t.id?`▢ ${t.id}`:t.url?`🔗 ${t.text||t.displayText||""}: ${t.url}`:""}export function applyButtonMode(t){if(!t||"object"!=typeof t||!isNoButton())return t;isIosContext()&&function(t){if(Array.isArray(t.sections)){const e=((t=[])=>t.flatMap(t=>[t.title&&`*${t.title}*`,...(t.rows||[]).map(t=>`▢ ${t.rowId||t.id||t.title}${t.description?` — ${t.description}`:""}`)]).filter(Boolean).join("\n"))(t.sections);t.text=[t.text,e,t.footer].filter(t=>"string"==typeof t&&t.trim()).join("\n\n")||" ",delete t.sections,delete t.buttonText,delete t.title,delete t.footer}if(Array.isArray(t.cards)){const e=t.cards.map(t=>[t.title,t.body||t.text,t.footer].filter(Boolean).join("\n")).filter(Boolean).join("\n\n");t.text=[t.text,e].filter(t=>"string"==typeof t&&t.trim()).join("\n\n")||" ",delete t.cards}const e=t.contextInfo?.externalAdReply;if(!e)return;const n=o.some(e=>t[e]),i=Buffer.isBuffer(e.thumbnail)?e.thumbnail:e.thumbnailUrl?{url:e.thumbnailUrl}:null;if(delete t.contextInfo.externalAdReply,Object.keys(t.contextInfo).length||delete t.contextInfo,!n&&i&&"string"==typeof t.text){const n=[e.title&&`*${e.title}*`,e.body,e.sourceUrl].filter(Boolean);t.image=i,t.caption=[t.text,...n].filter(t=>"string"==typeof t&&t.trim()).join("\n\n"),delete t.text}}(t);const e=i.filter(e=>Array.isArray(t[e]));if(!e.length)return t;const n=e.flatMap(e=>t[e].map(lineOf)).filter(Boolean);for(const n of e)delete t[n];delete t.headerType;const r=o.some(e=>t[e])?"caption":"text";return t[r]=[t[r],n.join("\n"),t.footer].filter(t=>"string"==typeof t&&t.trim()).join("\n\n")||" ",delete t.footer,t}