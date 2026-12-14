const pluginConfig = {
    name: 'ceklink',
    alias: ['resolvelink', 'expandlink', 'unshort', 'cekurl'],
    category: 'utility',
    description: 'Resolve shortlink / lacak redirect chain URL sampai tujuan akhir',
    usage: '.ceklink <url>',
    example: '.ceklink https://bit.ly/xxxxx',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

const MAX_HOPS = 8

const SHORTENER_HOSTS = new Set([
    'bit.ly', 'bit.do', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd',
    'buff.ly', 'adf.ly', 'bitly.com', 'cutt.ly', 'shorturl.at', 'rb.gy',
    's.id', 'rebrand.ly', 'tiny.cc', 'short.io', 'lnk.to', 't.ly',
    'linktr.ee', 'telegra.ph', 'wa.me', 'chat.whatsapp.com'
])

function line(label, value) {
    const v = (value === undefined || value === null || value === '') ? '-' : value
    return `┃ ${label.padEnd(9, ' ')}: ${v}\n`
}

function normalizeUrl(input) {
    let url = String(input || '').trim()
    if (!url) return null
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url
    try {
        const u = new URL(url)
        if (!['http:', 'https:'].includes(u.protocol)) return null
        if (!u.hostname.includes('.')) return null
        return u.toString()
    } catch { return null }
}

function isShortener(url) {
    try {
        const host = new URL(url).hostname.replace(/^www\./, '').toLowerCase()
        return SHORTENER_HOSTS.has(host)
    } catch { return false }
}

async function resolveChain(startUrl) {
    const chain = []
    let current = startUrl

    for (let i = 0; i < MAX_HOPS; i++) {
        const res = await fetch(current, {
            method: 'GET',
            redirect: 'manual',
            headers: {
                'User-Agent': 'Mozilla/5.0 (compatible; Itsuki-Bot/1.0)',
                'Accept': 'text/html,*/*'
            },
            signal: AbortSignal.timeout(10000)
        })

        const status = res.status
        const location = res.headers.get('location')

        chain.push({ url: current, status })

        if (status >= 300 && status < 400 && location) {
            try {
                current = new URL(location, current).toString()
            } catch {
                break
            }
            continue
        }
        break
    }

    return chain
}

async function handler(m) {
    const input = (m.args?.[0] || '').trim()

    if (!input) {
        return m.reply(
            `🔗 *ᴄᴇᴋ ʟɪɴᴋ — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* 🔗\n\n` +
            `> Lacak shortlink / redirect sampai URL tujuan akhir\n\n` +
            `*ᴄᴏɴᴛᴏʜ:*\n` +
            `> \`${m.prefix}ceklink https://bit.ly/xxxxx\`\n` +
            `> \`${m.prefix}ceklink s.id/abc\``
        )
    }

    const url = normalizeUrl(input)
    if (!url) {
        return m.reply(
            `❌ *ᴜʀʟ ᴛɪᴅᴀᴋ ᴠᴀʟɪᴅ*\n\n` +
            `> \`${input}\` bukan URL yang bener~\n` +
            `> _Harus http/https dan punya domain valid_`
        )
    }

    await m.react('🔗')

    try {
        const chain = await resolveChain(url)

        if (!chain.length) {
            await m.react('❌')
            return m.reply(`❌ *ɢᴀɢᴀʟ ᴍᴇᴍʙᴀᴄᴀ ʟɪɴᴋ*\n\n> Nggak ada response~ 💕`)
        }

        const first = chain[0]
        const last  = chain[chain.length - 1]
        const hops  = chain.length - 1
        const short = isShortener(url)

        let teks =
            `🔗 *ᴄᴇᴋ ʟɪɴᴋ — ɪᴛsᴜᴋɪ ɴᴀᴋᴀɴᴏ* 🔗\n\n` +
            `╭┈┈⬡「 📋 *ɪɴꜰᴏ* 」\n` +
            line('sᴛᴀᴛᴜs', `${first.status}${first.status >= 200 && first.status < 300 ? ' ✅ ok' : first.status >= 300 && first.status < 400 ? ' ↪ redirect' : first.status >= 400 ? ' ❌ error' : ' ⚠️'}`) +
            line('sʜᴏʀᴛ', short ? '✅ iya' : '❌ bukan') +
            line('ʀᴇᴅɪʀᴇᴄᴛ', `${hops} hop`) +
            `╰┈┈⬡\n\n`

        teks +=
            `╭┈┈⬡「 🔗 *ᴄʜᴀɪɴ* 」\n`
        chain.forEach((hop, i) => {
            const tag = i === 0 ? 'sᴛᴀʀᴛ' : i === chain.length - 1 ? 'ᴀᴋʜɪʀ' : `ʜᴏᴘ ${i}`
            teks += `┃ ${tag.padEnd(6, ' ')} [${hop.status}]\n┃   ${hop.url}\n`
        })
        teks += `╰┈┈⬡\n\n`

        if (hops > 0) {
            teks +=
                `╭┈┈⬡「 🎯 *ᴛᴜᴊᴜᴀɴ ᴀᴋʜɪʀ* 」\n` +
                `┃ \`${last.url}\`\n` +
                `╰┈┈⬡\n\n`
        }

        teks += `> _${short ? 'Link shortlink terdeteksi' : 'Bukan shortlink populer'}~ 💕🌸_`

        await m.react('✅')
        return m.reply(teks)

    } catch (e) {
        await m.react('💔')
        return m.reply(
            `💔 *ɢᴀɢᴀʟ ᴍᴇʟᴀᴄᴀᴋ ʟɪɴᴋ*\n\n` +
            `> _${e.message}_\n\n` +
            `> Link mungkin mati, diblokir, atau butuh login~ 💕`
        )
    }
}

module.exports = {
    config: pluginConfig,
    handler
}