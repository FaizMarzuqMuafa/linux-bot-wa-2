/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const dion = require('../../lib/dion')

const sleep = (ms) => new Promise(r => setTimeout(r, ms))
const lastTalk = new Map()
const FOLLOW_MS = 5 * 60 * 1000
const RESET = new Set(['reset', 'clear', 'lupa', 'lupakan', 'hapus', 'ulang'])

const queues = new Map()
const enqueue = (chat, fn) => { const prev = queues.get(chat) || Promise.resolve(); const next = prev.catch(() => {}).then(fn); queues.set(chat, next); next.finally(() => { if (queues.get(chat) === next) queues.delete(chat) }).catch(() => {}); return next }
async function withTyping(sock, m, fn) {
  const tick = () => sock.sendPresenceUpdate('composing', m.chat).catch(() => {})
  tick(); const t = setInterval(tick, 6000)
  try { return await fn() } finally { clearInterval(t); sock.sendPresenceUpdate('paused', m.chat).catch(() => {}) }
}
async function retry(fn) { try { return await fn() } catch (e) { await sleep(1500); return fn().catch(() => { throw e }) } }
function chunks(text, max = 3500) {
  const out = []; let rest = String(text || '').trim()
  while (rest.length > max) { let cut = rest.lastIndexOf('\n\n', max); if (cut < max * 0.5) cut = rest.lastIndexOf('\n', max); if (cut < max * 0.5) cut = rest.lastIndexOf(' ', max); if (cut < 1) cut = max; out.push(rest.slice(0, cut).trim()); rest = rest.slice(cut).trim() }
  if (rest) out.push(rest); return out
}
async function say(ctx, text) { const parts = chunks(text); for (let i = 0; i < parts.length; i++) { if (i === 0) await ctx.reply(parts[i]); else await ctx.sock.sendMessage(ctx.m.chat, { text: parts[i] }) } }

const fail = (e, ctx) => {
  console.log('[dion]', e.message, e.details || '')
  return ctx.reply(`Dion belum bisa menjawab sekarang. Coba lagi sebentar ya.${e.details && e.details.length ? '\n\n_Detail:_\n' + e.details.slice(0, 3).map(x => '- ' + x).join('\n') : '\n\n_' + e.message + '_'}`)
}

async function talkNow(ctx, text) {
  const { sock, m, reply } = ctx
  const quoted = (m.quoted && (m.quoted.text || m.quoted.caption)) || ''
  const AJ = require('../../lib/ajaib')
  const media = (() => { try { return AJ.pickNode(m, ['image']) } catch { return null } })()
  lastTalk.set(m.chat, Date.now())

  if (!text && !quoted && !media) return reply(dion.greet())
  await typing(sock, m)

  if (media) {
    if (Number(media.node.fileLength) > 15 * 1024 * 1024) return reply('Gambarnya kegedean, kak (maks 15 MB)~ 🥺')
    try { const IG = require('../kreasi/aigambar'), it = IG.intent(text, true); if (it) return IG.chat(ctx, it) } catch (e) { console.log('[dion gambar intent]', e.message) }
    try {
      const img = await AJ.download(media)
      const r = await retry(() => dion.vision({ image: img, mime: String(media.mime || 'image/jpeg').split(';')[0], prompt: text || 'Jelaskan isi gambar ini secara singkat dan jelas. Jika ada teks penting, sebutkan.' }))
      return say(ctx, r.text)
    } catch (e) { return fail(e, ctx) }
  }

  if (text) { try { const IG = require('../kreasi/aigambar'), it = IG.intent(text, false); if (it) return IG.chat(ctx, it) } catch (e) { console.log('[dion gambar intent]', e.message) } }

  try {
    const prompt = text && quoted ? `Konteks (pesan yang dibalas):\n"""${quoted.slice(0, 6000)}"""\n\nPermintaan: ${text}` : (text || `Tolong tanggapi pesan ini:\n"""${quoted.slice(0, 6000)}"""`)
    const r = await retry(() => dion.ask({ jid: m.sender, text: prompt }))
    try { if (await require('../../lib/codeblock').sendAnswer(sock, m, r.text)) return } catch (e) { console.log('[dion codeblock]', e.message) }
    return say(ctx, r.text)
  } catch (e) { return fail(e, ctx) }
}

const talk = (ctx, text) => enqueue(ctx.m.chat, () => withTyping(ctx.sock, ctx.m, () => talkNow(ctx, text)))

module.exports = {
  name: 'dion', alias: ['dionreset', 'dionclear'], category: 'ai', cmds: ['dion'],
  desc: 'Dion, asisten AI pribadi untuk tanya jawab, coding, dan analisis gambar (khusus owner, tanpa prefix)',
  owner: true, noLimit: true, noPrefixOnly: true,

  run: async (ctx) => {
    const { m, reply, args, command } = ctx
    if (command === 'dionreset' || command === 'dionclear' || (args.length === 1 && RESET.has(args[0].toLowerCase()))) {
      dion.clear(m.sender); return reply('Riwayat percakapan Dion sudah dihapus.')
    }
    return talk(ctx, ctx.text)
  },

  before: async (ctx) => {
    const { m, budy, isCreator } = ctx
    if (!isCreator || !budy || !m.quoted || !m.quoted.key || !m.quoted.key.fromMe) return false
    if (Date.now() - (lastTalk.get(m.chat) || 0) > FOLLOW_MS) return false
    if ((global.prefixList || []).some(p => budy.trim().startsWith(p))) return false
    const first = budy.trim().split(/\s+/)[0].toLowerCase()
    if (require('../../lib/pluginloader').get(first)) return false
    try { await talk({ ...ctx, text: budy.trim(), args: budy.trim().split(/ +/) }, budy.trim()) } catch (e) { console.log('[dion follow]', e.message) }
    return true
  },
}
