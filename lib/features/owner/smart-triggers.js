// Balasan otomatis ringan untuk chat biasa (bukan command).
// Aktif jika global.features.smartTriggers (command .smarttrigger) bernilai true.
export const smartTriggersOn = () => global.features?.smartTriggers === true

const num = (jid) => String(jid || '').split('@')[0].split(':')[0]

const RULES = [
    { when: ({ mention }) => mention, say: ({ bot, tag }) => `Ada yang manggil ${bot}?\n\nAda apa manggil aku ${tag}?` },
    { when: ({ low }) => low === 'p', say: ({ tag }) => `Hai ${tag}, salam dulu dong sebelum ngobrol~` },
    { when: ({ low }) => low === 'bot', say: ({ bot, tag }) => `Hai ${tag}, ${bot} aktif ✅` },
    { when: ({ low }) => low.includes('assalamualaikum'), say: ({ tag }) => `Waalaikumsalam ${tag}` },
    { when: ({ low }) => low.includes('hallo'), say: ({ tag }) => `Halo juga kak ${tag}` }
]

export async function runSmartTriggers(sock, m, { body, isCmd } = {}) {
    if (isCmd || m.fromMe || !smartTriggersOn()) return false
    const text = String(body || m.text || '').trim()
    if (!text) return false

    const mine = [sock.user?.id, sock.user?.lid].filter(Boolean).map(num)
    const info = {
        low: text.toLowerCase(),
        bot: global.namebot || 'Bot',
        tag: `@${num(m.sender)}`,
        mention: Array.isArray(m.mentionedJid) && m.mentionedJid.some(j => mine.includes(num(j)))
    }

    const rule = RULES.find(r => r.when(info))
    if (!rule) return false
    await sock.sendMessage(m.chat, { text: rule.say(info), mentions: [m.sender] }, { quoted: m }).catch(() => null)
    return true
}
