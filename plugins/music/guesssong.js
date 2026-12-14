import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "guesssong":
{
    const normalizedGameCommand = command === 'rank' ? 'gamerank' : command === 'cepat' ? 'cepattepat' : command === 'f100' ? 'family100' : command === 'tebakbenderav2' ? 'tebakbendera' : command === 'guesssong' ? 'tebaklagu' : command
    let handled
    const legacyNames = new Set(['asahotak','tebakkata','tebakemoji','siapaaku','cepattepat','susunkata','tebakgambar','tebakbendera','tebakkimia','family100','tebaklagu','tebakanime','tebakanimasi'])
    const commonCtx = {
        conn,
        m,
        args,
        text,
        prefix,
        reply: async (message, extra = {}) => {
            const options = extra && typeof extra === 'object' && !Array.isArray(extra) ? { ...extra } : {}
            const allowedReplyOptions = new Set(['mentions', 'contextInfo', 'noAdReply', 'includeSenderMention', 'quoted', 'fallbackQuoted', 'chatOverride'])
            const textOnlyReply = Object.keys(options).every(key => allowedReplyOptions.has(key))
            if (textOnlyReply) {
                const mentionList = Array.isArray(options.mentions) ? options.mentions : []
                if (mentionList.length) {
                    options.contextInfo = {
                        ...(options.contextInfo && typeof options.contextInfo === 'object' ? options.contextInfo : {}),
                        mentionedJid: mentionList
                    }
                }
                return replyV1(message, options)
            }
            const payload = { text: String(message ?? ''), ...options }
            if (!payload.contextInfo && Array.isArray(payload.mentions) && payload.mentions.length) {
                payload.contextInfo = { mentionedJid: payload.mentions }
            }
            try {
                return await conn.sendMessage(m.chat, payload, { quoted: m })
            } catch (sendError) {
                console.error('[GAME REPLY SEND]', sendError?.stack || sendError)
                throw sendError
            }
        }
    }
    if (legacyNames.has(normalizedGameCommand)) {
        handled = await gameHub.startLegacyGameForCase(normalizedGameCommand, commonCtx)
    } else {
        handled = await gameHub.handle(normalizedGameCommand, commonCtx)
    }
    if (handled !== false) return
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:guesssong",
  commands: ["guesssong"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
