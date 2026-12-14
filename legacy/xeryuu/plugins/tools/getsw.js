const S = require('../../lib/sahril')
let handler = async (m, { sock }) => {
  let ctx = m.message?.[m.mtype]?.contextInfo
  let quotedMsg = ctx?.quotedMessage

  if (!quotedMsg) {
    return m.reply('Reply status/story nya')
  }

  try {
    let type = Object.keys(quotedMsg).find(key => !['messageContextInfo', 'senderKeyDistributionMessage'].includes(key) && quotedMsg[key] && typeof quotedMsg[key] === 'object')
    let content = quotedMsg
    if (!type) return m.reply('Isi status/story tidak tersedia atau formatnya tidak didukung.')

    if (type === 'groupStatusMessageV2') {
      content = quotedMsg[type]?.message
      if (!content || typeof content !== 'object') return m.reply('Isi status/story tidak tersedia.')
      type = Object.keys(content).find(key => !['messageContextInfo', 'senderKeyDistributionMessage'].includes(key) && content[key] && typeof content[key] === 'object')
      if (!type) return m.reply('Media status/story tidak ditemukan.')
    }

    if (content?.[type]?.contextInfo) {
      delete content[type].contextInfo
    }

    await sock.relayMessage(m.chat, content, {})
    m.reply('Berhasil mengambil story')
  } catch (e) {
    console.error(e)
    m.reply('Gagal mengambil story\n\n' + e.message)
  }
}

handler.command = ['getsw', 'gsw']

module.exports = S.wrap(handler, {"category": "tools"})
