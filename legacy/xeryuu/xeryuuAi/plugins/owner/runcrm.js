

import __xeryuuKiuurBaileys from '@whiskeysockets/baileys';
const { generateWAMessageFromContent } = __xeryuuKiuurBaileys;
const handler = async (m, {
    conn,
    text,
    usedPrefix,
    command,
    isOwner,
    isPemilik
}) => {

    if (!isOwner && !isPemilik) {
        return m.reply(
            'fitur khusus owner/pemilik xeryuu'
        )
    }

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

    function rcParseRelayFile(t) {
        const clean = rcCleanCode(t)
        let json;

        try {

            json = JSON.parse(clean)
        } catch (err) {
            try {

                json = eval('(' + clean + ')')
            } catch (evalErr) {
                throw new Error('Format file tidak dikenali sebagai JSON atau Object JS yang valid.\n\nError: ' + err.message)
            }
        }

        if (typeof json === 'function') {
             throw new Error('File ini berisi function, bukan payload object. Cek kembali output .crm')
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

    function rcFixInteractiveMessage(payload) {
        if (!payload.interactiveMessage) {
            return payload
        }

        const msg = JSON.parse(
            JSON.stringify(payload)
        )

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
            !interactive.nativeFlowMessage
                ?.messageParamsJson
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

    function rcWrapInteractive(payload) {
        if (!payload.interactiveMessage) {
            return payload
        }

        return {
            viewOnceMessage: {
                message: {
                    messageContextInfo: {
                        deviceListMetadata: {},
                        deviceListMetadataVersion: 2
                    },
                    interactiveMessage:
                        payload.interactiveMessage
                }
            }
        }
    }

    async function rcRelayCrmMessage(jid, payload) {

        const fixed =
            rcFixInteractiveMessage(payload)

        const wrapped =
            rcWrapInteractive(fixed)

        const waMsg =
            generateWAMessageFromContent(
                jid,
                wrapped,
                {
                    userJid: conn.user?.id
                }
            )

        await conn.relayMessage(
            jid,
            waMsg.message,
            {
                messageId: waMsg.key.id
            }
        )
    }

    try {

        let rcRaw =
            String(text || '').trim()

        if (!rcRaw) {

            let rcTarget = null

            if (
                typeof m.resolveMediaTarget ===
                'function'
            ) {
                rcTarget =
                    m.resolveMediaTarget()
            }

            if (!rcTarget && m.quoted) {
                rcTarget = m.quoted
            }

            if (!rcTarget) {
                return m.reply(
                    `Reply file relay.js hasil dari *${usedPrefix}crm*, lalu kirim:\n` +
                    `*${usedPrefix}runcrm*`
                )
            }

            if (
                typeof rcTarget.download !==
                'function'
            ) {
                throw new Error(
                    'Target tidak memiliki fungsi download.'
                )
            }

            const rcBuf =
                await rcTarget.download()

            if (!rcBuf) {
                throw new Error(
                    'Gagal mengunduh file relay.js.'
                )
            }

            rcRaw =
                rcBuf.toString('utf8')
        }

        const rcPayload =
            rcParseRelayFile(rcRaw)

        await rcRelayCrmMessage(
            m.chat,
            rcPayload
        )

        await conn.sendMessage(
            m.chat,
            {
                react: {
                    text: '✅',
                    key: m.key
                }
            }
        )

    } catch (e) {

        console.error(
            'RUNCRM ERROR:',
            e
        )

        try {
            if (
                typeof global.sendAdminLog ===
                'function'
            ) {
                await global.sendAdminLog(
                    conn,
                    'runcrm',
                    m.sender?.split('@')[0] ||
                    m.sender,
                    e
                )
            }
        } catch {}

        return m.reply(
            '❌ Gagal menjalankan CRM.\n\n' +
            (e?.message || String(e))
        )
    }
}

handler.help = ['runcrm']
handler.tags = ['owner']
handler.command = /^runcrm$/i
handler.owner = true

export default handler