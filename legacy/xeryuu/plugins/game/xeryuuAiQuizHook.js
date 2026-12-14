const Q = require('../../lib/xeryuuAiQuiz')
module.exports = {
  name: 'anya-quiz-hook',
  hook: true,
  passive: async ({ sock, msg, from, sender, body, prefix }) => {
    if (!Q.games.has(from) || msg.key.fromMe || !body || body.startsWith(prefix)) return false

    const info = (msg.message && msg.message.extendedTextMessage && msg.message.extendedTextMessage.contextInfo) || {}
    const angka = jid => String(jid || '').split(':')[0].split('@')[0]
    const nomorBot = [sock.user && sock.user.id, sock.user && sock.user.lid].map(angka).filter(Boolean)
    if (!info.stanzaId || !nomorBot.includes(angka(info.participant))) return false
    return Q.answer(sock, from, sender, msg, body)
  }
}
