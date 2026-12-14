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
          return m.reply("Reply pesan nya sayang~ 📥")
      }

      const stanzaId = q.id || q.key?.id || q.raw?.key?.id || m.message?.extendedTextMessage?.contextInfo?.stanzaId || m.msg?.contextInfo?.stanzaId

      if (!stanzaId) {
          return m.reply("Gagal mengambil ID pesan yang direply.")
      }

      try {
          const tempId = await sock.relayMessage(
              jid,
              {
                  groupStatusMessageV2: {
                      message: {
                          extendedTextMessage: {
                              text: '',
                              contextInfo: {
                                  isGroupStatus: true,
                              },
                          },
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
                              text: '\0',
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

          await react("✅")

      } catch (e) {
          console.error('[dmsg error]', e)
          await react("❌")
          await m.reply('❌ Error: ' + (e?.message || e))
      }
  }

  handler.help = ['dmsg']
  handler.tags = ['owner']
  handler.command = ['dmsg', 'del']
  handler.owner = true

  handler.native = true
  return handler
}

rbRegister("owner/dmsg", feature)

let handler = (m, ctx) => rbRun("owner/dmsg", m, ctx)

handler.command = ['dmsg', 'del']
handler.help = ['dmsg']
handler.tags = ['owner']
handler.owner = true

export default handler
