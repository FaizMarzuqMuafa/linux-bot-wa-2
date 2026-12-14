/**
✧ Name    : crm2
✧ Category: owner
**/

'use strict'

const config = require('../../config')

const pluginConfig = {
    name: 'crm2',
    alias: [],
    category: 'owner',
    description: 'Membuat file relay dari pesan yang direply',
    usage: '.crm2',
    example: '.crm2',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true
}

function crmHasViewOnce(obj) {
    if (!obj || typeof obj !== 'object') return false

    if (
        obj.viewOnceMessage ||
        obj.viewOnceMessageV2 ||
        obj.viewOnceMessageV2Extension
    ) {
        return true
    }

    for (const value of Object.values(obj)) {
        if (crmHasViewOnce(value)) {
            return true
        }
    }

    return false
}

async function handler(m, { sock }) {

    if (!m.quoted) {
        return m.reply(
            `📦 *ᴄʀᴍ2* 🎤✨\n\n` +
            `> Reply pesan target dulu, lalu kirim:\n` +
            `> ${m.prefix}crm2`
        )
    }

    await m.react('🕕')

    try {

        const quoted = m.quoted

        if (crmHasViewOnce(quoted)) {
            await m.react('❌')

            return m.reply(
                `❌ *ᴘᴇsᴀɴ ᴠɪᴇᴡ-ᴏɴᴄᴇ ᴛɪᴅᴀᴋ ʙɪsᴀ ᴅɪsɪᴍᴘᴀɴ*`
            )
        }

        /*
         * Ambil MESSAGE CONTENT saja.
         *
         * Jangan simpan:
         * key
         * pushName
         * messageTimestamp
         * status
         * dll.
         */

       const crmPayload =
    JSON.parse(
        JSON.stringify(quoted)
    )

        if (
            !crmPayload ||
            typeof crmPayload !== 'object' ||
            !Object.keys(crmPayload).length
        ) {
            throw new Error(
                'Isi message target tidak ditemukan.'
            )
        }

        const crmData = {
            type: 'bot-crm-relay',
            version: 2,
            createdAt: new Date().toISOString(),
            creator: config.botname || 'Rinn MD',
            payload: crmPayload
        }

        const crmCode =
            `module.exports = ${JSON.stringify(
                crmData,
                null,
                2
            )};\n`

        await sock.sendMessage(
            m.chat,
            {
                document: Buffer.from(crmCode),
                mimetype: 'application/javascript',
                fileName: 'relay.js',
                caption:
                    `✅ *ᴄʀᴍ2 ʙᴇʀʜᴀsɪʟ ᴅɪʙᴜᴀᴛ* 🌸\n\n` +
                    `> Reply file *relay.js* ini lalu kirim:\n` +
                    `> *${m.prefix}runcrm2*`
            },
            {
                quoted: m
            }
        )

        await m.react('✅')

    } catch (error) {

        console.error(
            '[crm2] ERROR:',
            error
        )

        await m.react('❌')

        return m.reply(
            `❌ *ɢᴀɢᴀʟ ᴍᴇᴍʙᴜᴀᴛ ᴄʀᴍ2*\n\n` +
            `> ${error.message || error}`
        )
    }
}

module.exports = {
    config: pluginConfig,
    handler
}