// Runner bersama untuk plugin VamxAPI otomatis (plugins/vamx/*.js)
const { vamxGet, vamxPost } = require('./vamx')

const MEDIA = {
    image: /\.(jpg|jpeg|png|webp|gif)(\?|$)/i,
    video: /\.(mp4|webm|mkv|mov)(\?|$)/i,
    audio: /\.(mp3|m4a|ogg|opus|wav|aac)(\?|$)/i
}

function collectUrls(o, out = []) {
    if (typeof o === 'string') {
        if (/^https?:\/\//i.test(o)) out.push(o)
    } else if (o && typeof o === 'object') {
        for (const v of Object.values(o)) collectUrls(v, out)
    }
    return out
}

// "key=value" dipisah jadi parameter; sisa teks masuk ke defaultKey
function parseArgs(text, defaultKey) {
    const params = {}
    const rest = []
    for (const tok of String(text || '').trim().split(/\s+/).filter(Boolean)) {
        const eq = tok.indexOf('=')
        if (eq > 0 && /^[a-zA-Z_][\w-]*$/.test(tok.slice(0, eq))) {
            params[tok.slice(0, eq)] = tok.slice(eq + 1)
        } else {
            rest.push(tok)
        }
    }
    if (rest.length && defaultKey) {
        params[defaultKey] = (params[defaultKey] ? params[defaultKey] + ' ' : '') + rest.join(' ')
    }
    return params
}

async function runVamx(m, sock, opts) {
    const text = (m.text || '').trim()
    if (!text) {
        return m.reply(
            `📦 *${opts.title}*\n\n` +
            `> ${opts.usage}\n\n` +
            `*ᴄᴏɴᴛᴏʜ:*\n> ${opts.example}`
        )
    }

    const params = parseArgs(text, opts.defaultKey)
    m.react('🕕')

    try {
        const result = opts.method === 'POST'
            ? await vamxPost(opts.path, params, { timeout: 120000 })
            : await vamxGet(opts.path, params, { timeout: 120000 })

        const urls = collectUrls(result)
        const pick = re => urls.find(u => re.test(u))
        const vid = pick(MEDIA.video)
        const img = pick(MEDIA.image)
        const aud = pick(MEDIA.audio)

        if (vid) {
            await sock.sendMedia(m.chat, vid, opts.title, m, { type: 'video' })
        } else if (img) {
            await sock.sendMedia(m.chat, img, opts.title, m, { type: 'image' })
        } else if (aud) {
            await sock.sendMessage(m.chat, { audio: { url: aud }, mimetype: 'audio/mpeg' }, { quoted: m })
        } else {
            const txt = JSON.stringify(result, null, 2).slice(0, 3500)
            await m.reply(`✅ *${opts.title}*\n\n` + '```' + txt + '```')
        }

        m.react('✅')
    } catch (e) {
        m.react('❌')
        return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> ${e.message}`)
    }
}

module.exports = { runVamx, parseArgs, collectUrls }
