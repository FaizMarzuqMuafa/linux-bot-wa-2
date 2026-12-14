/*
 * Xeryuu-MD V18 | © Pix
 * Informasi bot dan konfigurasi: config.js
 */
const S = require('../../lib/settingsdb'), { B } = require('../../lib/style')
const MODES = { off: 'off', mati: 'off', 0: 'off', chat: 'chat', on: 'chat', aktif: 'chat', 1: 'chat' }
const label = { off: '✕ MATI', chat: '𓋹 AKTIF (dipulihkan di chat yang sama)' }
const norm = (v) => v === true || v === 'owner' ? 'chat' : (!v ? 'off' : v)

module.exports = {
  name: 'antidelete', menu: ['antidelete', 'antiviewonce', 'guardmsg'], alias: ['antiviewonce', 'antivo', 'antihapus', 'antitarik', 'guardmsg'], category: 'owner', desc: 'Pulihkan pesan yang ditarik & buka pesan sekali-lihat (off | chat)', owner: true,
  run: async ({ reply, command, args, prefix }) => {
    if (command === 'guardmsg') return reply(`${B('PENJAGA PESAN')}\n━━━━━━━━━━━━━━━━━━━━\n𓂀 antidelete   : ${label[norm(S.get('antidelete'))]}\n𓂀 antiviewonce : ${label[norm(S.get('antiviewonce'))]}\n\n_Ubah:_ ${prefix}antidelete off|chat\n_Ubah:_ ${prefix}antiviewonce off|chat`)
    const key = ['antiviewonce', 'antivo'].includes(command) ? 'antiviewonce' : 'antidelete'
    const v = MODES[String(args[0] || '').toLowerCase()]
    if (!v) return reply(`*${key}* sekarang: ${label[norm(S.get(key))]}\n\nPilih mode:\n𓏏 ${prefix}${command} chat  → pesan dipulihkan di chat yang sama\n𓏏 ${prefix}${command} off   → matikan`)
    S.set(key, v)
    reply(`𓋹 *${key}* sekarang ${label[v]}`)
  },
}
