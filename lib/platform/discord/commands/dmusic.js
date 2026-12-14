/**
* Musik di voice channel Discord.
*
* Perintah (prefix mengikuti config, contoh .dplay):
*   dplay <judul | link>   putar / tambah ke antrean   (alias: vplay, dp)
*   dskip   dstop   dpause   dresume   dnp   dqueue (dq)
*   dloop [off|track|queue]   dshuffle   dremove <no>   dleave (dlv)
*
* Syarat: bot di server Discord, user sedang berada di voice channel, dan paket
*   npm i @discordjs/voice @snazzah/davey
* sudah terpasang (DAVE wajib untuk voice Discord sejak Maret 2026).
*/

import axios from 'axios'
import yts from 'yt-search'
import { ytdl } from '../../../services/scraper.js'
import { primaryPrefix } from '../../../core/plugin-engine.js'

const TOKEN = Symbol('dmusic')
const maxMinutes = () => Number(global.discord?.music?.maxMinutes ?? 120)

export const deps = {
    /** Cari lagu dari judul / link. */
    async search(query) {
        const yt = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/|embed\/))([\w-]{11})/i.exec(query)
        if (yt) {
            const v = await yts({ videoId: yt[1] }).catch(() => null)
            if (v?.title) return { title: v.title, url: v.url || `https://youtu.be/${yt[1]}`, seconds: v.seconds || 0, timestamp: v.timestamp, thumbnail: v.thumbnail, author: v.author?.name }
            return { title: `YouTube ${yt[1]}`, url: `https://youtu.be/${yt[1]}`, seconds: 0 }
        }
        if (/^https?:\/\//i.test(query)) {
            let name = query
            try { name = decodeURIComponent(new URL(query).pathname.split('/').filter(Boolean).pop() || new URL(query).hostname) } catch { }
            return { title: name.slice(0, 100), url: query, seconds: 0, direct: true }
        }
        const res = await yts(query)
        const v = (res.videos || []).find(x => x.seconds > 0) || res.videos?.[0]
        if (!v) return null
        return { title: v.title, url: v.url, seconds: v.seconds || 0, timestamp: v.timestamp, thumbnail: v.thumbnail, author: v.author?.name }
    },

    /** URL audio yang bisa dibaca ffmpeg. */
    async getAudio(url) {
        try {
            const { data } = await axios.get(`https://my.izuka-api.xyz/api/downloader/ytmp3?url=${encodeURIComponent(url)}`, { timeout: 60000 })
            const download = data?.result?.download_url || data?.result?.download
            if (download) return download
        } catch (e) {
            console.error('[DMUSIC API]', e.message)
        }
        const fallback = await ytdl(url, 'mp3')
        if (fallback?.status && fallback?.dl) return fallback.dl
        throw new Error(fallback?.mess || 'Gagal mendapatkan audio')
    }
}

const ALIAS = {
    dplay: 'play', vplay: 'play', dp: 'play',
    dskip: 'skip', vskip: 'skip', dstop: 'stop', vstop: 'stop',
    dpause: 'pause', dresume: 'resume', dnp: 'np',
    dqueue: 'queue', dq: 'queue', dloop: 'loop', dshuffle: 'shuffle',
    dremove: 'remove', dleave: 'leave', dlv: 'leave'
}

const dur = (sec) => {
    sec = Math.max(0, Math.floor(Number(sec) || 0))
    if (!sec) return 'live/tidak diketahui'
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60
    return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`
}

const btn = (label, id) => ({ name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: label, id }) })
const clean = (t) => String(t || '').replace(/[*_~`]/g, '')

function announce(ev) {
    const sock = global.dcSock
    if (!sock || !ev.textJid) return
    const p = primaryPrefix() || '/'
    const send = (content) => sock.sendMessage(ev.textJid, content).catch(() => null)
    const t = ev.track

    if (ev.type === 'start') {
        return send({
            text: `▶️ *Sekarang memutar*\n${clean(t.title)}\n⏱ ${dur(t.seconds)}${t.author ? ` • ${clean(t.author)}` : ''}\n🙋 Diminta oleh ${clean(t.requester || '-')}`,
            footer: 'Kontrol musik',
            buttons: [btn('⏭ Skip', `${p}dskip`), btn('⏸ Pause', `${p}dpause`), btn('▶ Lanjut', `${p}dresume`), btn('📜 Antrean', `${p}dqueue`), btn('⏹ Stop', `${p}dstop`)]
        })
    }
    if (ev.type === 'error') return send({ text: `⚠️ Gagal memutar *${clean(t?.title || 'lagu')}*: ${String(ev.error || 'error').slice(0, 200)}` })
    if (ev.type === 'queue-end') {
        const sec = Number(global.discord?.music?.idleLeaveSec ?? 180)
        return send({ text: `✅ Antrean selesai.${sec ? ` Bot keluar dari voice dalam ${Math.round(sec / 60) || 1} menit kalau tidak ada lagu baru.` : ''}` })
    }
    if (ev.type === 'closed') {
        const why = { idle: '👋 Keluar dari voice karena tidak ada lagu.', kicked: '👋 Bot dikeluarkan dari voice channel, antrean dihapus.', disconnected: '⚠️ Koneksi voice terputus, antrean dihapus.' }[ev.reason]
        if (why) return send({ text: why })
    }
}

function bind(voice) {
    if (voice._dmusicBound === TOKEN) return
    voice.events.removeAllListeners('event')
    voice.events.on('event', announce)
    voice._dmusicBound = TOKEN
}

let handler = async (m, { sock, text, command, prefix, reply, isOwner, isAdmin }) => {
    if (sock.platform !== 'discord') return reply('❌ Musik voice hanya tersedia di Discord.')
    if (!m.isGroup || !m.guildId) return reply('❌ Pakai perintah ini di channel server Discord, bukan di DM.')
    const voice = sock.dc?.voice
    if (!voice) return reply('❌ Modul voice belum aktif.')
    bind(voice)

    const p = prefix || primaryPrefix() || '.'
    const act = ALIAS[String(command).toLowerCase()] || 'play'
    const guildId = m.guildId
    const userId = String(m.sender).split('@')[0]
    const userCh = voice.userChannel(guildId, userId)
    const st = voice.state(guildId)

    try {
        if (act === 'play') {
            const q = String(text || '').trim()
            if (!q) return reply(`🎧 *Musik Voice*\n\nContoh:\n${p}dplay lagu hits 2026\n${p}dplay https://youtu.be/xxxxxxxxxxx\n\nKontrol: ${p}dskip ${p}dpause ${p}dresume ${p}dstop ${p}dqueue ${p}dloop ${p}dshuffle ${p}dleave`)
            if (!userCh) return reply('🎧 Masuk ke voice channel dulu, baru putar musik.')
            await sock.sendPresenceUpdate('composing', m.chat).catch(() => null)

            const info = await deps.search(q)
            if (!info) return reply('❌ Lagu tidak ditemukan.')
            if (info.seconds && info.seconds > maxMinutes() * 60) return reply(`❌ Durasi terlalu panjang (maks ${maxMinutes()} menit).`)

            const track = { ...info, requester: m.pushName, resolve: async () => (info.direct ? info.url : deps.getAudio(info.url)) }
            const r = await voice.enqueue(guildId, userCh, track, { textJid: m.chat })
            if (!r.started) return reply(`➕ Masuk antrean *#${r.position}*\n${clean(info.title)} (${dur(info.seconds)})`)
            return
        }

        if (!st) return reply('ℹ️ Bot tidak sedang memutar apa pun.')
        if (!isOwner && !isAdmin && userCh !== st.channelId) return reply('🎧 Kamu harus berada di voice channel yang sama dengan bot.')

        if (act === 'skip') { const was = voice.skip(guildId); return reply(was ? `⏭ Dilewati: ${clean(was.title)}` : 'ℹ️ Tidak ada lagu yang diputar.') }
        if (act === 'stop') { voice.stop(guildId); return reply('⏹ Musik dihentikan dan antrean dikosongkan.') }
        if (act === 'pause') { voice.pause(guildId); return reply('⏸ Dijeda.') }
        if (act === 'resume') { voice.resume(guildId); return reply('▶️ Dilanjutkan.') }
        if (act === 'leave') { voice.leave(guildId); return reply('👋 Keluar dari voice channel.') }
        if (act === 'shuffle') { const n = voice.shuffle(guildId); return reply(n ? `🔀 ${n} lagu di antrean diacak.` : 'ℹ️ Antrean kosong.') }
        if (act === 'remove') {
            const i = parseInt(String(text).trim(), 10)
            if (!i) return reply(`Contoh: ${p}dremove 2`)
            const gone = voice.remove(guildId, i)
            return reply(`🗑 Dihapus dari antrean: ${clean(gone.title)}`)
        }
        if (act === 'loop') {
            const arg = String(text || '').trim().toLowerCase()
            const mode = ['off', 'track', 'queue'].includes(arg) ? arg : (st.loop === 'off' ? 'track' : st.loop === 'track' ? 'queue' : 'off')
            voice.setLoop(guildId, mode)
            return reply(`🔁 Loop: *${{ off: 'mati', track: 'satu lagu', queue: 'seluruh antrean' }[mode]}*`)
        }
        if (act === 'np') {
            const c = st.current
            return reply(c ? `🎶 *Sedang diputar*${st.paused ? ' (dijeda)' : ''}\n${clean(c.title)}\n⏱ ${dur(c.seconds)}\n🙋 ${clean(c.requester || '-')}\n🔁 Loop: ${st.loop}` : 'ℹ️ Tidak ada lagu yang diputar.')
        }
        if (act === 'queue') {
            const lines = []
            if (st.current) lines.push(`🎶 *Sekarang:* ${clean(st.current.title)} (${dur(st.current.seconds)})`)
            st.queue.slice(0, 15).forEach((t, i) => lines.push(`${i + 1}. ${clean(t.title)} (${dur(t.seconds)})`))
            if (st.queue.length > 15) lines.push(`...dan ${st.queue.length - 15} lagu lagi`)
            return reply(lines.length ? `📜 *Antrean musik*\n\n${lines.join('\n')}` : 'ℹ️ Antrean kosong.')
        }
    } catch (e) {
        if (e?.name === 'VoiceError') return reply(`❌ ${e.message}`)
        console.error('[DMUSIC]', e)
        return reply(`❌ Terjadi error: ${e?.message || e}`)
    }
}

handler.command = Object.keys(ALIAS)
handler.tags = ['discord']
handler.platform = 'discord' // hanya aktif & tampil di Discord
handler.help = ['dplay <judul|link>', 'dskip', 'dstop', 'dpause', 'dresume', 'dqueue', 'dnp', 'dloop', 'dshuffle', 'dremove <no>', 'dleave']

export default handler
