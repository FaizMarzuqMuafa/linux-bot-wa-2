
let handler = m => m

handler.before = async function (m, { conn }) {
  try {
    if (!m.isGroup) return true

    let chat = global.db?.data?.chats?.[m.chat]
    if (!chat?.antiunadmin) return true

    if (!m.messageStubType) return true

    const DEMOTE = 30
    if (m.messageStubType !== DEMOTE) return true

    let meta = await conn.groupMetadata(m.chat)

    let botNumber = conn.user.id.split(':')[0] + '@s.whatsapp.net'

    let pelaku = m.participant
    let korban = m.messageStubParameters?.[0]

    if (!pelaku || !korban) return true

    if (pelaku === botNumber) return true
    if (pelaku === korban) return true
    if (pelaku === meta.owner) return true
    if (korban === meta.owner) return true

    let pelakuData = meta.participants.find(
      p => p.id === pelaku
    )

    if (!pelakuData?.admin) return true

    try {
      await conn.groupParticipantsUpdate(
        m.chat,
        [korban],
        'promote'
      )

      await new Promise(resolve => setTimeout(resolve, 800))

      await conn.groupParticipantsUpdate(
        m.chat,
        [pelaku],
        'demote'
      )

      await new Promise(resolve => setTimeout(resolve, 800))

      await conn.groupParticipantsUpdate(
        m.chat,
        [pelaku],
        'remove'
      )

      await conn.sendMessage(m.chat, {
        text:
          `🚨 *ANTI UNADMIN AKTIF!*\n\n` +
          `👤 Pelaku: @${pelaku.split('@')[0]}\n` +
          `🎯 Korban: @${korban.split('@')[0]}\n\n` +
          `✅ Admin korban dikembalikan\n` +
          `❌ Pelaku dikeluarkan`,
        mentions: [pelaku, korban]
      })

    } catch (e) {
      console.log('[ANTI UNADMIN] Execution Error:', e)

      try {
        await conn.groupParticipantsUpdate(
          m.chat,
          [korban],
          'promote'
        )
      } catch {}
    }

  } catch (e) {
    console.log('[ANTI UNADMIN] Error:', e)
  }

  return true
}

export default handler