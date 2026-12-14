/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const HC = require('../../lib/htmlcard')
const E = HC.escapeHtml
const cache = new Map()
const lastByChat = new Map()
const num = (j) => String(j || '').split('@')[0].split(':')[0]

function short(v, depth = 0) {
  if (v == null || typeof v === 'number' || typeof v === 'boolean') return v
  if (typeof v === 'string') return v.length > 28 ? v.slice(0, 24) + '...' : v
  if (v && (v.type === 'Buffer' || v instanceof Uint8Array)) return '<buffer>'
  if (Array.isArray(v)) return v.length > 2 ? [...v.slice(0, 2).map(x => short(x, depth + 1)), `...+${v.length - 2}`] : v.map(x => short(x, depth + 1))
  if (typeof v === 'object') { const o = {}; for (const k of Object.keys(v)) if (v[k] != null && k !== 'contextInfo') o[k] = short(v[k], depth + 1); return o }
  return String(v)
}
const toCode = (type, node, chatExpr = 'm.chat') =>
  `=> conn.relayMessage(\n  ${chatExpr},\n  ${JSON.stringify({ [type]: short(node) }, null, 2).replace(/\n/g, '\n  ')},\n  {}\n)`

module.exports = {
  name: 'crm', alias: ['run'], category: 'owner', owner: true, noLimit: true, cmds: ['crm', 'run'],
  desc: '.crm --snipp (reply pesan) = kartu Relay Snippet • .run --crm = kirim ulang pesan hasil snippet',
  run: async ({ sock, m, args, command, prefix, reply }) => {
    const flag = (args[0] || '').toLowerCase().replace(/^-{0,2}/, '')
    const isSnip = /^snip/.test(flag), isRunCrm = flag === 'crm'

    if (command === 'run') {
      if (!isRunCrm) return reply(`Pakai: ${prefix}run --crm [id]`)
      const c = cache.get(args[1]) || cache.get(lastByChat.get(m.chat))
      if (!c) return reply(`Belum ada snippet. Balas pesan lalu kirim ${prefix}crm --snipp`)
      try { await sock.relayMessage(m.chat, c.raw, {}); return } catch (e) { return reply('Gagal relay: ' + e.message) }
    }

    const ci = m.msg?.contextInfo, raw = ci?.quotedMessage
    if (!isSnip && !(raw && !flag)) return reply(`Balas sebuah pesan lalu kirim:\n${prefix}crm --snipp\n\nSetelah itu kirim ${prefix}run --crm untuk mengeksekusinya.`)
    if (!raw) return reply('Balas pesan yang mau diambil snippet-nya.')
    const type = Object.keys(raw).find(k => k !== 'messageContextInfo')
    if (!type) return reply('Tipe pesan tidak dikenali.')
    const node = raw[type], id = ci.stanzaId || '-'
    cache.set(id, { raw, chat: m.chat, type }); lastByChat.set(m.chat, id)
    if (cache.size > 30) cache.delete(cache.keys().next().value)

    const rows = [
      ['Type', type], ['Source', 'quotedObj'], ['Chat', m.chat], ['ID', id], ['Sender', num(ci.participant || m.chat)],
      ['Attrs', Object.keys(node && typeof node === 'object' ? node : {}).length],
      ['Children', Array.isArray(node?.stickers) ? node.stickers.length : 0],
      ['Cached', `ya (kirim ${prefix}run --crm untuk execute)`],
    ]
    const code = toCode(type, node)
    const html = `<style>*{margin:0;padding:0;box-sizing:border-box}html,body{background:transparent;color:#e6e9ee;font-family:-apple-system,Roboto,Arial,sans-serif}
.w{padding:12px 10px}.h{font-size:22px;font-weight:700;margin-bottom:12px}.r{font-size:14px;color:#aeb6c2;line-height:1.7}.r b{color:#e6e9ee;font-weight:500}
.cp{display:flex;gap:8px;overflow-x:auto;margin:14px 0}.c{flex:none;border:1px solid #3a414c;border-radius:20px;padding:9px 16px;font-size:13px;color:#cfd5de}
.k{border:1px solid #3a414c;border-radius:12px;overflow:hidden}.kh{padding:12px 14px;border-bottom:1px solid #3a414c;font-size:15px;color:#cfd5de}
pre{padding:12px 14px;font-family:monospace;font-size:12.5px;color:#d6dbe3;overflow-x:auto;white-space:pre}</style>
<div class="w"><div class="h">Relay Snippet</div>${rows.map(([k, v]) => `<div class="r">${E(k)} : <b>${E(v)}</b></div>`).join('')}
<div class="cp"><div class="c">${E(type)}</div><div class="c">${E(m.chat)}</div><div class="c">${E(id)}</div></div>
<div class="k"><div class="kh">JavaScript kode</div><pre>${E(code)}</pre></div></div>`
    const text = `Relay Snippet\n${rows.map(r => r.join(' : ')).join('\n')}`
    try { await sock.relayMessage(m.chat, HC.buildRichHtmlPayload(html, text, { quoted: m }), {}) }
    catch (e) { console.log('[crm] kartu gagal:', e.message); await reply(text + '\n\n' + code) }
  },
}
