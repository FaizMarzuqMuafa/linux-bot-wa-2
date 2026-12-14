
const MESSAGE = [
  '⚠️ Generator token login Netflix tidak tersedia melalui bot ini.',
  'Token login dapat memberikan akses ke akun pihak ketiga. Gunakan login dan pengelolaan langganan resmi Netflix.'
].join('\n\n')

async function handler(m, { replyV1, reply } = {}) {
  const send = typeof replyV1 === 'function' ? replyV1 : reply
  if (typeof send === 'function') {
    await send(MESSAGE)
  } else if (typeof m?.reply === 'function') {
    await m.reply(MESSAGE)
  }
  return true
}

handler.help = ['nftoken']
handler.tags = ['tools']
handler.command = /^(nftoken|nft|netflixtoken)$/i
handler.limit = true

export default handler
