/**
 * Category navigator helper for menu variants.
 * Sends a simple, compatible category picker message.
 */
const { proto, generateWAMessageFromContent } = require('nakano')

async function sendCategoryNavigator(sock, m, opts = {}) {
  const {
    botConfig = {},
    imageBuffer = null,
    categories = [],
    title = 'Menu',
    subtitle = 'Kategori',
    body = 'Pilih kategori:',
    footer = '',
    prefix = '.',
    label = 'Pilih Kategori',
    extraButtons = [],
    quoted = null
  } = opts

  const botName = botConfig.bot?.name || 'Bot'
  const saluranId = botConfig.saluran?.id || '120363208449943317@newsletter'
  const saluranName = botConfig.saluran?.name || botName

  const rows = (categories || []).filter(Boolean).slice(0, 30).map((c) => {
    const name = typeof c === 'string' ? c : (c.name || String(c))
    const count = typeof c === 'object' && c && c.count != null ? ` (${c.count})` : ''
    return {
      title: `${name}${count}`,
      id: `${prefix}menucat ${name}`
    }
  })

  // Fallback: plain text list when no categories/buttons possible
  if (!rows.length) {
    const text = `*${title}*\n${body}`
    if (imageBuffer) return sock.sendMessage(m.chat, { image: imageBuffer, caption: text }, { quoted: quoted || m })
    return sock.sendMessage(m.chat, { text }, { quoted: quoted || m })
  }

  // Try interactive single_select list message
  try {
    const sections = [{ title: subtitle || 'Kategori', rows }]
    const buttons = [
      {
        name: 'single_select',
        buttonParamsJson: JSON.stringify({ title: label, sections })
      },
      ...((Array.isArray(extraButtons) ? extraButtons : []).slice(0, 2))
    ]

    const msg = generateWAMessageFromContent(m.chat, {
      viewOnceMessage: {
        message: {
          messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
          interactiveMessage: proto.Message.InteractiveMessage.fromObject({
            body: proto.Message.InteractiveMessage.Body.fromObject({ text: `*${title}*\n\n${body}` }),
            footer: proto.Message.InteractiveMessage.Footer.fromObject({ text: footer || `© ${botName}` }),
            header: imageBuffer
              ? proto.Message.InteractiveMessage.Header.fromObject({
                  hasMediaAttachment: true,
                  imageMessage: { url: 'https://mmg.whatsapp.net', mimetype: 'image/jpeg' } // placeholder; actual media sent below when possible
                })
              : undefined,
            nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({ buttons }),
            contextInfo: {
              forwardingScore: 9999,
              isForwarded: true,
              forwardedNewsletterMessageInfo: { newsletterJid: saluranId, newsletterName: saluranName, serverMessageId: 127 }
            }
          })
        }
      }
    }, { quoted: quoted || m })

    // If we have an image, send as image+caption with simple buttons fallback is safer across clients.
    // But we already built interactive; to avoid broken header media, prefer simple image+buttons message.
    if (imageBuffer) {
      // Simple fallback that works widely: image + caption + buttons (single_select)
      return await sock.sendMessage(m.chat, {
        image: imageBuffer,
        caption: `*${title}*\n\n${body}`,
        footer: footer || `© ${botName}`,
        title: subtitle || title,
        interactiveButtons: buttons,
        contextInfo: {
          forwardingScore: 9999,
          isForwarded: true,
          forwardedNewsletterMessageInfo: { newsletterJid: saluranId, newsletterName: saluranName, serverMessageId: 127 }
        }
      }, { quoted: quoted || m })
    }

    await sock.relayMessage(m.chat, msg.message, { messageId: msg.key.id })
    return msg
  } catch (e) {
    // Final fallback: plain text
    const lines = rows.map((r, i) => `${i + 1}. ${prefix}menucat ${r.title.replace(/ \(\d+\)$/, '')}`)
    const text = `*${title}*\n\n${body}\n\n${lines.join('\n')}\n\n${footer ? `_${footer}_` : ''}`
    if (imageBuffer) return sock.sendMessage(m.chat, { image: imageBuffer, caption: text }, { quoted: quoted || m })
    return sock.sendMessage(m.chat, { text }, { quoted: quoted || m })
  }
}

module.exports = { sendCategoryNavigator }
