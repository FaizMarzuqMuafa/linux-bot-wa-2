const pluginConfig = {
    name: 'delete',
    alias: ['del', 'hapus', 'd'],
    category: 'group',
    description: 'Hapus pesan dengan reply',
    usage: '.delete (reply pesan)',
    example: '.delete',
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    isAdmin: false,
    isBotAdmin: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true
}

async function handler(m, { sock }) {
    if (!m.quoted) {
        return m.reply('⚠️ *Reply pesan yang ingin dihapus!*')
    }

    const quotedKey = m.quoted.key || {}
    const quotedId = quotedKey.id || m.quoted.id
    const quotedSender = m.quoted.sender || quotedKey.participant

    if (!quotedId) {
        return m.reply('⚠️ *ID pesan tidak ditemukan!*')
    }

    const botJid = sock.user?.id?.split(':')[0] + '@s.whatsapp.net'
    const isBotMessage = !!quotedKey.fromMe || quotedSender === botJid
    const isOwnMessage = quotedSender === m.sender

    if (!isBotMessage && !isOwnMessage) {
        if (!m.isBotAdmin) {
            return m.reply('⚠️ *Bot harus jadi admin untuk hapus pesan orang lain!*')
        }
        if (!m.isAdmin && !m.isOwner) {
            return m.reply('⚠️ *Hanya admin yang bisa hapus pesan orang lain!*')
        }
    }

    const isGroupStatus =
        m.quoted.type === 'groupStatusMessageV2' ||
        !!m.quoted.message?.groupStatusMessageV2 ||
        !!m.quoted.message?.groupStatusMessage

    try {
        // ===== STATUS GRUP =====
        if (isGroupStatus) {
            if (isBotMessage) {
                // Status buatan bot sendiri: jalur yang sudah terbukti jalan
                await sock.sendMessage(m.chat, {
                    delete: { remoteJid: m.chat, fromMe: true, id: quotedId }
                })
            } else {
                // Status orang lain: revoke dibungkus groupStatusMessageV2
                await sock.relayMessage(
                    m.chat,
                    {
                        groupStatusMessageV2: {
                            message: {
                                protocolMessage: {
                                    key: { remoteJid: m.chat, fromMe: false, id: quotedId },
                                    type: 0
                                }
                            }
                        }
                    },
                    {
                        additionalAttributes: { edit: '8', addressing_mode: 'lid' },
                        additionalNodes: [
                            { tag: 'meta', attrs: { is_group_status: 'true' } }
                        ]
                    }
                )
            }
            return m.react('✅')
        }

        // ===== PESAN BIASA =====
        await sock.sendMessage(m.chat, {
            delete: {
                remoteJid: m.chat,
                fromMe: isBotMessage,
                id: quotedId,
                participant: quotedSender
            }
        })
        await m.react('✅')
    } catch (err) {
        console.error('[delete]', err)
        if (err.message?.includes('not found') || err.message?.includes('forbidden')) {
            await m.reply('❌ *Gagal menghapus!*\n> Pesan mungkin sudah dihapus atau terlalu lama.')
        } else {
            await m.react('❌')
        }
    }
}

module.exports = {
    config: pluginConfig,
    handler
}