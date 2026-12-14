/**
✧ Name    : runcrm2
✧ Category: owner
**/

'use strict'

const {
    generateWAMessageFromContent
} = require('@whiskeysockets/baileys')
const config = require('../../config')

const pluginConfig = {
    name: 'runcrm2',
    alias: [],
    category: 'owner',
    description: 'Menjalankan file relay hasil crm2',
    usage: '.runcrm2',
    example: '.runcrm2',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true
}


/* ================================
   CLEAN MODULE EXPORT
================================ */

function rcCleanCode(t) {
    t = String(t || '').trim()

    t = t
        .replace(/^export\s+default\s+/i, '')
        .replace(/^module\.exports\s*=\s*/i, '')
        .trim()

    if (t.endsWith(';')) {
        t = t.slice(0, -1).trim()
    }

    return t
}


/* ================================
   PARSE CRM
================================ */

function rcParseRelayFile(t) {
    const clean = rcCleanCode(t)

    let json

    try {
        json = JSON.parse(clean)
    } catch (e) {
        throw new Error(
            'Isi relay.js bukan JSON CRM2 yang valid.'
        )
    }

    const payload =
        json?.payload ||
        json?.message ||
        json?.msg ||
        null

    if (!payload || typeof payload !== 'object') {
        throw new Error(
            'Payload relay tidak ditemukan.'
        )
    }

    return payload
}


/* ================================
   FIX INTERACTIVE
================================ */

function rcFixInteractiveMessage(payload) {

    if (!payload?.interactiveMessage) {
        return payload
    }

    const msg =
        JSON.parse(JSON.stringify(payload))

    const interactive =
        msg.interactiveMessage


    if (
        interactive.body?.footer &&
        !interactive.footer
    ) {
        interactive.footer =
            interactive.body.footer

        delete interactive.body.footer
    }


    if (
        interactive.body?.nativeFlowMessage &&
        !interactive.nativeFlowMessage
    ) {
        interactive.nativeFlowMessage =
            interactive.body.nativeFlowMessage

        delete interactive.body.nativeFlowMessage
    }


    if (
        interactive.body?.header &&
        !interactive.header
    ) {
        interactive.header =
            interactive.body.header

        delete interactive.body.header
    }


    if (
        !interactive.body ||
        typeof interactive.body !== 'object'
    ) {
        interactive.body = {
            text: String(
                interactive.body || ''
            )
        }
    }


    if (
        !interactive.nativeFlowMessage?.messageParamsJson
    ) {
        interactive.nativeFlowMessage = {
            ...(interactive.nativeFlowMessage || {}),
            messageParamsJson: '{}'
        }
    }


    if (
        Array.isArray(
            interactive.nativeFlowMessage?.buttons
        )
    ) {

        interactive.nativeFlowMessage.buttons =
            interactive.nativeFlowMessage.buttons.map(
                button => {

                    if (
                        button.buttonParamsJson &&
                        typeof button.buttonParamsJson !== 'string'
                    ) {
                        button.buttonParamsJson =
                            JSON.stringify(
                                button.buttonParamsJson
                            )
                    }

                    return button
                }
            )
    }

    return msg
}


/* ================================
   WRAP INTERACTIVE
================================ */

function rcWrapInteractive(payload) {

    if (!payload?.interactiveMessage) {
        return payload
    }

    return {
        viewOnceMessage: {
            message: {
                interactiveMessage:
                    payload.interactiveMessage
            }
        }
    }
}


/* ================================
   RELAY
================================ */

async function rcRelayCrmMessage(
    sock,
    jid,
    payload
) {
    const fixed =
        rcFixInteractiveMessage(payload)

    const wrapped =
        rcWrapInteractive(fixed)

    /*
     * Semua pesan dibuat menjadi WAMessage baru
     * sebelum direlay.
     */
    const waMsg =
        generateWAMessageFromContent(
            jid,
            wrapped,
            {
                userJid: sock.user?.id
            }
        )

    await sock.relayMessage(
        jid,
        waMsg.message,
        {
            messageId: waMsg.key.id
        }
    )
}


/* ================================
   HANDLER
================================ */

async function handler(m, { sock }) {

    await m.react('🕕')

    try {

        console.log(
            '[runcrm2] handler mulai'
        )


        /*
         * ============================
         * AMBIL TARGET
         * ============================
         */

        let rcTarget = null


        if (
            typeof m.resolveMediaTarget ===
            'function'
        ) {

            console.log(
                '[runcrm2] menggunakan resolveMediaTarget()'
            )

            rcTarget =
                m.resolveMediaTarget()

        } else {

            console.log(
                '[runcrm2] resolveMediaTarget tidak tersedia'
            )

            rcTarget =
                m.quoted
        }


        if (!rcTarget) {

            await m.react('❌')

            return m.reply(
                `❌ *ᴛᴀʀɢᴇᴛ ᴛɪᴅᴀᴋ ᴅɪᴛᴇᴍᴜᴋᴀɴ*\n\n` +
                `> Reply file *relay.js* hasil dari:\n` +
                `> ${m.prefix}crm2`
            )
        }


        console.log(
            '[runcrm2] target ditemukan'
        )

        console.log(
            '[runcrm2] target type:',
            typeof rcTarget
        )

        console.log(
            '[runcrm2] target download:',
            typeof rcTarget.download
        )


        /*
         * ============================
         * DOWNLOAD FILE
         * ============================
         */

        if (
            typeof rcTarget.download !==
            'function'
        ) {

            throw new Error(
                'Target tidak mempunyai fungsi download().'
            )
        }


        const rcBuf =
            await rcTarget.download()


        console.log(
            '[runcrm2] download berhasil'
        )

        console.log(
            '[runcrm2] buffer:',
            Buffer.isBuffer(rcBuf)
        )

        console.log(
            '[runcrm2] size:',
            rcBuf?.length
        )


        if (
            !rcBuf ||
            !Buffer.isBuffer(rcBuf)
        ) {
            throw new Error(
                'Hasil download bukan Buffer.'
            )
        }


        /*
         * ============================
         * BACA FILE
         * ============================
         */

        const rcRaw =
            rcBuf.toString('utf8')


        console.log(
            '[runcrm2] isi relay.js:',
            rcRaw.slice(0, 200)
        )


        if (!rcRaw.trim()) {
            throw new Error(
                'File relay.js kosong.'
            )
        }


        /*
         * ============================
         * PARSE
         * ============================
         */

        const rcPayload =
            rcParseRelayFile(rcRaw)


        console.log(
            '[runcrm2] payload berhasil diparse'
        )


        /*
         * ============================
         * RELAY
         * ============================
         */

        const relayMessage =
    rcPayload.message ||
    rcPayload.msg ||
    rcPayload

await rcRelayCrmMessage(
    sock,
    m.chat,
    relayMessage
)


        console.log(
            '[runcrm2] relay berhasil'
        )


        await m.react('✅')


    } catch (error) {

        console.error(
            '[runcrm2] ERROR:',
            error
        )

        await m.react('❌')

        return m.reply(
            `❌ *ɢᴀɢᴀʟ ᴍᴇɴᴊᴀʟᴀɴᴋᴀɴ ᴄʀᴍ2*\n\n` +
            `> ${error.message || error}`
        )
    }
}


module.exports = {
    config: pluginConfig,
    handler
}