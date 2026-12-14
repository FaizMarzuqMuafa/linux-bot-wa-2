/**

* Kaguya Multi Device — WhatsApp & Tele Bot
* 
* Library      : whiskeysockets baileys
* Type         : Plugins | ESM Modules
* Creator      : YannRzy Tech
* Owner        : ImYanXian
* Recode       : (Your Name)
* 
* Developer Channels:
* • https://whatsapp.com/channel/0029VaoMGuLA89MbfGh62V16
*
* Info Update Kaguya Channels:
* • https://whatsapp.com/channel/0029VabymHd4CrfnqPLPzk3n
* 
* License      : Proprietary (lihat LICENSE)
* Copyright © YannRzy Tech 2026
* All Rights Reserved.
*
* Dilarang menghapus credit, menjual ulang, atau menyebarkan
* script ini tanpa izin tertulis dari YannRzy Tech.

**/

import { rbRun, rbRegister } from '../../lib/core/plugin-engine.js'


const feature = async ({ rbG, rbLib }) => {


  const handler = async (m, { sock, jid, isOwner }) => {
      if (!isOwner) return

      const react = async (emoji) => {
          try {
              await sock.sendMessage(jid, { react: { text: emoji, key: m.key } })
          } catch (e) {}
      }

      const q = m.quoted || m.message?.extendedTextMessage?.contextInfo?.quotedMessage || m.msg?.contextInfo?.quotedMessage

      if (!q) {
          return m.reply("Reply pesan nya, dan masukan text nya")
      }

      let rawText = m.text || m.body || m.message?.conversation || m.message?.extendedTextMessage?.text || ''
      let text = rawText.replace(/^[^\w\s]*(fmsg|fakemsg)\s*/i, '').trim()

      if (!text) {
          return m.reply("Mana text ganti nya? Contoh: .fmsg hai")
      }

      const stanzaId = q.id || q.key?.id || q.raw?.key?.id || m.message?.extendedTextMessage?.contextInfo?.stanzaId || m.msg?.contextInfo?.stanzaId

      if (!stanzaId) {
          return m.reply("Gagal mengambil ID pesan yang direply.")
      }

      try {
          const tempId = await sock.relayMessage(
              jid,
              {
                  extendedTextMessage: {
                      text: '',
                      contextInfo: {
                          isGroupStatus: true,
                      },
                  },
              },
              {}
          )

          const tempId2 = await sock.relayMessage(
              jid,
              {
                  protocolMessage: {
                      key: {
                          jid: jid,
                          fromMe: true,
                          id: tempId,
                      },
                      type: 14,
                      editedMessage: {
                          extendedTextMessage: {
                              text: text,
                              contextInfo: {
                                  isGroupStatus: false,
                              },
                          },
                      },
                  },
              },
              {
                  messageId: stanzaId,
              }
          )

          await Promise.allSettled([
              sock.sendMessage(jid, {
                  delete: {
                      remoteJid: jid,
                      id: tempId,
                      fromMe: true,
                  },
              }),
              sock.sendMessage(jid, {
                  delete: {
                      remoteJid: jid,
                      id: tempId2,
                      fromMe: true,
                  },
              }),
          ])

          await react("")

      } catch (e) {
          console.error('[fmsg error]', e)
          await react("")
          await m.reply(' Error: ' + (e?.message || e))
      }
  }

  handler.help = ['fmsg <text>']
  handler.tags = ['owner']
  handler.command = ['fmsg', 'fakemsg']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/fmsg", feature)

let handler = (m, ctx) => rbRun("owner/fmsg", m, ctx)

handler.command = ['fmsg', 'fakemsg']
handler.help = ['fmsg <text>']
handler.tags = ['owner']
handler.owner = true

export default handler
