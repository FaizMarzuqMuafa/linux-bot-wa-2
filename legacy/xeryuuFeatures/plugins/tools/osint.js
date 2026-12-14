/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const net = require('net')
const FL = require('../../lib/flowui'), HC = require('../../lib/htmlcard'), O = require('../../lib/osint'), GU = require('../../lib/grouputil')

const HELP = (p) => `𓂀 OSINT (sumber publik)\n━━━━━━━━━━━━━━━━━━━━\n${p}osint nomor <nomor / @mention / reply>\n${p}osint ip <ip atau host>\n${p}osint domain <domain>\n${p}osint username <nama>\n${p}osint email <alamat>\n${p}osint url <tautan>\n${p}osint grup <tautan grup WA>\n\nHanya membaca informasi yang memang terbuka untuk umum.`
const busy = new Set()

module.exports = {
  name: 'osint', alias: ['cekosint', 'telusur'], category: 'tools', owner: true, noLimit: true,
  desc: 'OSINT sumber publik: nomor, IP, domain, username, email, URL, tautan grup',
  run: async ({ sock, m, args, text, prefix, reply }) => {
    const sub = (args[0] || '').toLowerCase(), arg = args.slice(1).join(' ').trim()
    if (!sub) return reply(HELP(prefix))
    if (busy.has(m.sender)) return reply('Penelusuran sebelumnya masih berjalan.')
    let work, label = arg
    if (sub === 'nomor' || sub === 'number' || sub === 'hp') {
      const t = GU.targets(m, arg)[0]; const d = t ? String(t).split('@')[0].split(':')[0].replace(/\D/g, '') : arg.replace(/\D/g, '')
      if (d.length < 8 || d.length > 15) return reply(`Contoh: ${prefix}osint nomor 628123456789 (atau reply / mention orangnya)`)
      label = '+' + d; work = () => O.nomor(sock, d)
    } else if (sub === 'ip') {
      if (!arg) return reply(`Contoh: ${prefix}osint ip 8.8.8.8`)
      const target = arg.split(/\s+/)[0]
      if (net.isIP(target) && O.isPrivateAddress(target)) return reply('Alamat IP privat/lokal tidak bisa ditelusuri melalui OSINT publik. Gunakan alamat IP publik.')
      work = () => O.ip(target)
    }
    else if (sub === 'domain' || sub === 'dns') { if (!arg) return reply(`Contoh: ${prefix}osint domain example.com`); work = () => O.domain(arg.split(/\s+/)[0]) }
    else if (sub === 'username' || sub === 'user') { if (!arg) return reply(`Contoh: ${prefix}osint username budi123`); work = () => O.username(arg.split(/\s+/)[0]) }
    else if (sub === 'email') { if (!arg) return reply(`Contoh: ${prefix}osint email nama@gmail.com`); work = () => O.email(arg.split(/\s+/)[0]) }
    else if (sub === 'url' || sub === 'link') { if (!arg) return reply(`Contoh: ${prefix}osint url bit.ly/xxxx`); work = () => O.url(arg.split(/\s+/)[0]) }
    else if (sub === 'grup' || sub === 'gc') { if (!arg) return reply(`Contoh: ${prefix}osint grup https://chat.whatsapp.com/xxxx`); work = () => O.grup(sock, arg) }
    else return reply(HELP(prefix))

    busy.add(m.sender)
    try {
      const result = await work()
      const html = FL.renderSections(result.title, result.sections)
      const reportText = `𓂀 ${result.title}\n━━━━━━━━━━━━━━━━━━━━\n${result.text}`
      try {
        await sock.relayMessage(m.chat, HC.buildRichHtmlPayload(html, reportText.slice(0, 1100)), {})
      } catch (sendError) {
        console.log('[osint] kartu gagal dikirim:', sendError && sendError.message ? sendError.message : sendError)
        await sock.sendMessage(m.chat, { text: reportText }, { quoted: m })
        await sock.sendMessage(m.chat, { text: 'Kartu tabel gagal dikirim. Fitur ini butuh WhatsApp versi terbaru.' })
      }
    } catch (e) {
      console.log('[osint]', e.message)
      reply('Penelusuran gagal: ' + (e && e.message ? e.message : 'tidak diketahui'))
    } finally {
      busy.delete(m.sender)
    }
  },
}
