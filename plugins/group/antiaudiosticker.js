/**

* Kaguya Multi Device — WhatsApp & Tele Bot
* 
* Library      : whiskeysockets baileys
* Type         : Plugins | ESM Modules
* Creator      : YannRzy Tech
* Owner        : ImYanXian
* Recode       : (Your Name)
* 
* Developer Channels:
* • https://whatsapp.com/channel/0029VaoMGuLA89MbfGh62V16
*
* Info Update Kaguya Channels:
* • https://whatsapp.com/channel/0029VabymHd4CrfnqPLPzk3n
* 
* License      : Proprietary (lihat LICENSE)
* Copyright © YannRzy Tech 2026
* All Rights Reserved.
*
* Dilarang menghapus credit, menjual ulang, atau menyebarkan
* script ini tanpa izin tertulis dari YannRzy Tech.

**/

import { gdata, save, onMessage } from '../../lib/features/group/admin-tools.js'
import { isExempt, punish } from '../../lib/features/group/group-shield.js'
import { stickerKey } from '../../lib/utils/audio-sticker-registry.js'

// ---------- deteksi audio sticker ----------
const NEST = (c) =>
    c.audioStickerMessage?.message || c.ephemeralMessage?.message || c.viewOnceMessage?.message ||
    c.viewOnceMessageV2?.message || c.viewOnceMessageV2Extension?.message ||
    c.documentWithCaptionMessage?.message || c.editedMessage?.message

// Balikin objek stickerMessage kalau pesan adalah audio sticker, selain itu null.
function findAudioSticker(message) {
    let cur = message
    for (let i = 0; i < 8 && cur; i++) {
        const asm = cur.audioStickerMessage
        const stk = cur.stickerMessage || asm?.message?.stickerMessage
        if (asm || stk?.audioMessage) return stk || {}
        cur = NEST(cur)
    }
    return null
}

const hashOf = (stk) => { try { return stickerKey(stk) || '' } catch { return '' } }

const getCfg = (jid, create = true) => {
    const g = gdata(jid, create)
    if (!g) return null
    if (!create && !g.antistickeraudio) return null
    const cfg = (g.antistickeraudio ||= {})
    cfg.on ??= false
    cfg.mode ||= 'all'
    cfg.warn ??= true
    cfg.kick ??= false
    cfg.list ||= []
    return cfg
}

// ---------- hook: cek tiap pesan grup ----------
onMessage('antistickeraudio', async (sock, m, ctx = {}) => {
    const jid = m.chat || m.key?.remoteJid
    if (!jid?.endsWith('@g.us') || m.key?.fromMe) return false
    const cfg = getCfg(jid, false)
    if (!cfg?.on) return false

    const stk = findAudioSticker(m.message)
    if (!stk) return false
    if (await isExempt(sock, jid, m, ctx)) return false

    if (cfg.mode === 'blacklist') {
        const h = hashOf(stk)
        if (!h || !cfg.list.includes(h)) return false
    }

    await punish(
        sock, m, jid,
        'dilarang mengirim audio sticker di grup ini.',
        { warn: cfg.warn !== false, kick: !!cfg.kick },
        ctx.sender
    )
    return true
})

// ---------- command ----------
let handler = async (m, { text, prefix, command, jid, reply }) => {
    const cfg = getCfg(jid)
    const [sub, a] = String(text || '').trim().toLowerCase().split(/\s+/)

    // alias lama: addblstcaudio / delblstcaudio / listblstcaudio
    const act =
        /^addblstcaudio$/i.test(command) ? 'add' :
        /^delblstcaudio$/i.test(command) ? 'del' :
        /^listblstcaudio$/i.test(command) ? 'list' : sub

    if (act === 'on' || act === 'off') {
        cfg.on = act === 'on'
        save()
        return reply(`Anti audio sticker: *${act.toUpperCase()}*\nMode: *${cfg.mode === 'all' ? 'SEMUA audio sticker' : 'BLACKLIST saja'}*`)
    }

    if (act === 'mode') {
        if (!['all', 'blacklist'].includes(a)) return reply(`Pakai: ${prefix}antistickeraudio mode all / blacklist`)
        cfg.mode = a
        save()
        return reply(a === 'all'
            ? 'Mode *ALL*: semua audio sticker dari member dihapus.'
            : `Mode *BLACKLIST*: hanya audio sticker yang ada di daftar yang dihapus.\nTambah daftar: reply audio sticker dengan *${prefix}antistickeraudio add*`)
    }

    if (act === 'warn' || act === 'kick') {
        const v = act === sub ? a : 'on'
        if (!['on', 'off'].includes(v)) return reply(`Pakai: ${prefix}antistickeraudio ${act} on / off`)
        cfg[act] = v === 'on'
        save()
        return reply(`Anti audio sticker ${act}: *${v.toUpperCase()}*`)
    }

    if (act === 'add' || act === 'del') {
        const stk = findAudioSticker(m.quoted?.raw) || findAudioSticker(m.message)
        if (!stk) return reply(`Reply *audio sticker* yang mau ${act === 'add' ? 'dimasukkan ke' : 'dihapus dari'} blacklist dengan *${prefix}antistickeraudio ${act}*`)
        const h = hashOf(stk)
        if (!h) return reply('Audio sticker ini tidak bisa dibaca hash-nya, coba kirim ulang stikernya.')
        const i = cfg.list.indexOf(h)
        if (act === 'add') {
            if (i >= 0) return reply('Audio sticker ini sudah ada di blacklist.')
            cfg.list.push(h)
            save()
            return reply(`Audio sticker dimasukkan ke blacklist (total ${cfg.list.length}).${cfg.mode === 'all' ? '\n_Mode sekarang ALL, ganti ke blacklist kalau mau hanya yang terdaftar._' : ''}`)
        }
        if (i < 0) return reply('Audio sticker ini tidak ada di blacklist.')
        cfg.list.splice(i, 1)
        save()
        return reply(`Audio sticker dihapus dari blacklist (sisa ${cfg.list.length}).`)
    }

    if (act === 'list') {
        if (!cfg.list.length) return reply('Blacklist audio sticker masih kosong.')
        return reply(`*▢ BLACKLIST AUDIO STICKER* (${cfg.list.length})\n\n` + cfg.list.map((h, i) => `${i + 1}. ${h.slice(0, 12)}…`).join('\n'))
    }

    if (act === 'reset') {
        cfg.list = []
        save()
        return reply('Blacklist audio sticker dikosongkan.')
    }

    return reply(
        `*▢ ANTI AUDIO STICKER*\n` +
        `Status : *${cfg.on ? 'ON' : 'OFF'}*\n` +
        `Mode   : *${cfg.mode === 'all' ? 'ALL' : 'BLACKLIST'}* (${cfg.list.length} terdaftar)\n` +
        `Warn   : ${cfg.warn !== false ? 'ON' : 'OFF'}   Kick: ${cfg.kick ? 'ON' : 'OFF'}\n\n` +
        `${prefix}antistickeraudio on / off\n` +
        `${prefix}antistickeraudio mode all / blacklist\n` +
        `${prefix}antistickeraudio add  (reply audio sticker)\n` +
        `${prefix}antistickeraudio del  (reply audio sticker)\n` +
        `${prefix}antistickeraudio list / reset\n` +
        `${prefix}antistickeraudio warn on / off\n` +
        `${prefix}antistickeraudio kick on / off\n\n` +
        `_Audio sticker dari member dihapus. Admin dan owner dikecualikan._`
    )
}

handler.command = ['antistickeraudio', 'antistcaudio', 'addblstcaudio', 'delblstcaudio', 'listblstcaudio']
handler.help = ['antistickeraudio on/off', 'antistickeraudio mode all/blacklist', 'antistickeraudio add/del/list']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
