const { getDatabase } = require('../../src/lib/database.js')

const pluginConfig = {
    name: 'autoreactsw',
    alias: ['autoreaksi', 'reactsw', 'autoreactstory'],
    category: 'owner',
    description: 'Auto react semua status/story WA (multi emoji, delay, whitelist/blacklist)',
    usage: '.autoreactsw <on|off|emoji|random|delay|mode|add|del|list|view|stats|reset>',
    example: '.autoreactsw on 🔥 😍 💖',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true
}

const DEFAULTS = {
    enabled: false,
    emojis: ['🔥'],
    random: true,
    delayMin: 2,
    delayMax: 6,
    mode: 'all', // all | whitelist | blacklist
    whitelist: [],
    blacklist: [],
    skipOwn: true,
    autoView: true,
    count: 0,
    lastAt: 0
}

const EMOJI_RE = /\p{Extended_Pictographic}/u
const reacted = new Set()

const sleep = ms => new Promise(r => setTimeout(r, ms))
const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a
const pick = arr => arr[Math.floor(Math.random() * arr.length)]
const num = jid => String(jid || '').split('@')[0].split(':')[0]

function getCfg() {
    const raw = getDatabase().setting('autoReactSW') || {}
    const cfg = { ...DEFAULTS, ...raw }
    // kompatibel dengan format lama: { enabled, emoji }
    if (raw.emoji && !raw.emojis) cfg.emojis = [raw.emoji]
    if (!Array.isArray(cfg.emojis) || !cfg.emojis.length) cfg.emojis = ['🔥']
    delete cfg.emoji
    return cfg
}

function saveCfg(cfg) {
    const db = getDatabase()
    db.setting('autoReactSW', cfg)
    db.save()
}

function parseEmojis(list) {
    return list.filter(t => EMOJI_RE.test(t)).slice(0, 10)
}

function parseTarget(m, args) {
    const raw = m.mentionedJid?.[0] || m.quoted?.sender || args[1]
    if (!raw) return null
    const n = num(raw).replace(/\D/g, '')
    return n.length >= 8 ? n : null
}

/**
 * Dipanggil dari handler untuk setiap pesan status@broadcast.
 * Jangan di-await di handler utama supaya delay tidak nahan pesan lain.
 */
async function processStatus(sock, m) {
    try {
        const cfg = getCfg()
        if (!cfg.enabled) return false
        if (m.key?.remoteJid !== 'status@broadcast') return false

        const id = m.key.id
        if (reacted.has(id)) return false
        reacted.add(id)
        if (reacted.size > 500) reacted.delete(reacted.values().next().value)

        const sender = m.key.participant || m.sender
        if (!sender) return false
        if (m.key.fromMe && cfg.skipOwn) return false

        const n = num(sender)
        if (cfg.mode === 'whitelist' && !cfg.whitelist.includes(n)) return false
        if (cfg.mode === 'blacklist' && cfg.blacklist.includes(n)) return false

        if (cfg.delayMax > 0) await sleep(rand(cfg.delayMin, cfg.delayMax) * 1000)

        // status harus dilihat dulu supaya react masuk
        if (cfg.autoView) await sock.readMessages([m.key]).catch(() => {})

        const emoji = cfg.random ? pick(cfg.emojis) : cfg.emojis[0]
        const me = sock.user?.id?.replace(/:\d+@/, '@')

        await sock.sendMessage(
            'status@broadcast',
            { react: { text: emoji, key: m.key } },
            { statusJidList: [sender, me].filter(Boolean) }
        )

        const fresh = getCfg()
        fresh.count = (fresh.count || 0) + 1
        fresh.lastAt = Date.now()
        saveCfg(fresh)
        return true
    } catch (e) {
        console.error('[autoreactsw]', e.message)
        return false
    }
}

async function handler(m) {
    const args = m.args || []
    const action = (args[0] || '').toLowerCase()
    const cfg = getCfg()
    const P = m.prefix

    if (!action) {
        return m.reply(
            `👁️ *ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ sᴛᴏʀʏ ʀᴇᴀᴄᴛ*\n\n` +
            `"Mau tau status react-ku sekarang?" 🌟\n\n` +
            `> Status: *${cfg.enabled ? '✅ ON' : '❌ OFF'}*\n` +
            `> Emoji: *${cfg.emojis.join(' ')}* (${cfg.random ? 'random' : 'urut pertama'})\n` +
            `> Delay: *${cfg.delayMin}-${cfg.delayMax}s*\n` +
            `> Mode: *${cfg.mode}*\n` +
            `> Auto view: *${cfg.autoView ? 'ON' : 'OFF'}*\n\n` +
            `*ᴄᴀʀᴀ ᴘᴀᴋᴀɪ:*\n` +
            `> \`${P}autoreactsw on [emoji...]\`\n` +
            `> \`${P}autoreactsw off\`\n` +
            `> \`${P}autoreactsw emoji 🔥 😍 💖\`\n` +
            `> \`${P}autoreactsw random on/off\`\n` +
            `> \`${P}autoreactsw delay 2 6\` (detik)\n` +
            `> \`${P}autoreactsw mode all/whitelist/blacklist\`\n` +
            `> \`${P}autoreactsw add/del @user\` (ikut mode aktif)\n` +
            `> \`${P}autoreactsw list\` · \`stats\` · \`view on/off\` · \`reset\``
        )
    }

    switch (action) {
        case 'on': {
            const emojis = parseEmojis(args.slice(1))
            if (emojis.length) cfg.emojis = emojis
            cfg.enabled = true
            saveCfg(cfg)
            await m.react('⭐')
            return m.reply(
                `✅ *ᴀᴜᴛᴏ ʀᴇᴀᴄᴛ sᴛᴏʀʏ ᴀᴋᴛɪꜰ*\n\n` +
                `"Siap! Aku akan react semua story pakai ${cfg.emojis.join(' ')} ya~" 💖`
            )
        }

        case 'off': {
            cfg.enabled = false
            saveCfg(cfg)
            await m.react('✅')
            return m.reply(
                `❌ *ᴀᴜᴛᴏ ʀᴇᴀᴄᴛ sᴛᴏʀʏ ᴅɪᴍᴀᴛɪᴋᴀɴ*\n\n"Oke, aku istirahat react dulu ya..." 😴`
            )
        }

        case 'emoji': {
            const emojis = parseEmojis(args.slice(1))
            if (!emojis.length) return m.reply(`💔 Kasih minimal 1 emoji ya, Sayang!\n> Contoh: \`${P}autoreactsw emoji 🔥 😍 💖\``)
            cfg.emojis = emojis
            saveCfg(cfg)
            return m.reply(`🌟 *ᴇᴍᴏᴊɪ ᴅɪᴜʙᴀʜ*\n\n> Pool: *${emojis.join(' ')}*`)
        }

        case 'random': {
            const v = (args[1] || '').toLowerCase()
            if (!['on', 'off'].includes(v)) return m.reply(`💔 Pakai \`${P}autoreactsw random on/off\``)
            cfg.random = v === 'on'
            saveCfg(cfg)
            return m.reply(`🎲 Random emoji: *${cfg.random ? 'ON' : 'OFF'}*`)
        }

        case 'delay': {
            const a = parseInt(args[1]), b = parseInt(args[2] ?? args[1])
            if (isNaN(a) || isNaN(b) || a < 0 || b < a || b > 120)
                return m.reply(`💔 Format: \`${P}autoreactsw delay <min> <max>\` (detik, maks 120)\n> \`delay 0 0\` = tanpa delay`)
            cfg.delayMin = a
            cfg.delayMax = b
            saveCfg(cfg)
            return m.reply(`⏱️ Delay react: *${a}-${b} detik*`)
        }

        case 'mode': {
            const v = (args[1] || '').toLowerCase()
            if (!['all', 'whitelist', 'blacklist'].includes(v))
                return m.reply(`💔 Mode: \`all\`, \`whitelist\`, atau \`blacklist\``)
            cfg.mode = v
            saveCfg(cfg)
            return m.reply(`🎯 Mode: *${v}*`)
        }

        case 'add':
        case 'del': {
            if (cfg.mode === 'all')
                return m.reply(`💔 Mode masih *all*. Ganti dulu ke whitelist/blacklist.`)
            const n = parseTarget(m, args)
            if (!n) return m.reply(`💔 Tag, reply, atau tulis nomornya ya!`)
            const key = cfg.mode === 'whitelist' ? 'whitelist' : 'blacklist'
            if (action === 'add') {
                if (!cfg[key].includes(n)) cfg[key].push(n)
            } else {
                cfg[key] = cfg[key].filter(x => x !== n)
            }
            saveCfg(cfg)
            return m.reply(`✅ ${action === 'add' ? 'Ditambah ke' : 'Dihapus dari'} *${key}*: ${n}\n> Total: *${cfg[key].length}*`)
        }

        case 'list': {
            const fmt = a => a.length ? a.map((x, i) => `> ${i + 1}. ${x}`).join('\n') : '> (kosong)'
            return m.reply(
                `📋 *ᴅᴀꜰᴛᴀʀ ᴋᴏɴᴛᴀᴋ*\n\n` +
                `*Whitelist:*\n${fmt(cfg.whitelist)}\n\n*Blacklist:*\n${fmt(cfg.blacklist)}`
            )
        }

        case 'view': {
            const v = (args[1] || '').toLowerCase()
            if (!['on', 'off'].includes(v)) return m.reply(`💔 Pakai \`${P}autoreactsw view on/off\``)
            cfg.autoView = v === 'on'
            saveCfg(cfg)
            return m.reply(`👀 Auto view status: *${cfg.autoView ? 'ON' : 'OFF'}*`)
        }

        case 'stats': {
            const last = cfg.lastAt ? new Date(cfg.lastAt).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) : '-'
            return m.reply(
                `📊 *sᴛᴀᴛɪsᴛɪᴋ ʀᴇᴀᴄᴛ*\n\n> Total react: *${cfg.count}*\n> Terakhir: *${last}*`
            )
        }

        case 'reset': {
            saveCfg({ ...DEFAULTS, enabled: cfg.enabled })
            return m.reply(`♻️ Setting direset ke default (status ON/OFF tetap).`)
        }
    }

    return m.reply(
        `💔 *ᴇʀʀᴏʀ ᴘᴀɴɢɢᴜɴɢ*\n\n"Eh, itu apa? Aku nggak ngerti~" 🎤\n\n` +
        `> Ketik \`${P}autoreactsw\` buat lihat semua perintah, Sayang!`
    )
}

module.exports = { config: pluginConfig, handler, processStatus }