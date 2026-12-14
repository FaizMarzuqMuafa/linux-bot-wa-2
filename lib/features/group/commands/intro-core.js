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

import fs from 'fs'
import path from 'path'
import { getMeta, isGroupAdmin, updateGroupSetting, formatGroupText } from '../../../platform/whatsapp/client.js'

const DIR = './database/media/intro'
const MAX_TEXT = 8000
const MAX_CAPTION = 1000

const DEFAULT_FILE = new URL('../../../../plugins/group/data/intro-default.txt', import.meta.url)
const FALLBACK_TEXT = '📌 *INTRO @group*\n\nHalo @user 👋\nBelum ada intro yang diatur di grup ini.\n\nAdmin bisa mengaturnya dengan .setintro <teks>'
const defaultText = () => {
    try { return fs.readFileSync(DEFAULT_FILE, 'utf-8').trim() || FALLBACK_TEXT } catch { return FALLBACK_TEXT }
}

const fileOf = (jid) => path.join(DIR, `${String(jid).replace(/[^a-z0-9-]/gi, '_')}.jpg`)
const getIntro = (jid) => global.db?.groups?.[jid]?.intro || {}

const hasImage = (intro) => !!intro.image && fs.existsSync(intro.image)

const removeImage = (intro) => {
    if (intro.image) fs.rm(intro.image, { force: true }, () => {})
}

async function render(sock, jid, sender, intro) {
    const meta = await getMeta(sock, jid).catch(() => null)
    const text = formatGroupText(intro.text || defaultText(), {
        user: `@${String(sender).split('@')[0]}`,
        group: meta?.subject || 'grup ini',
        count: meta?.participants?.length || '-',
        desc: meta?.desc
    })
    return text
}

async function sendIntro(sock, m, jid, sender) {
    const intro = getIntro(jid)
    const text = await render(sock, jid, sender, intro)
    const mentions = [sender]
    if (hasImage(intro)) {
        const image = fs.readFileSync(intro.image)
        if (text.length <= MAX_CAPTION) return sock.sendMessage(jid, { image, caption: text, mentions }, { quoted: m })
        await sock.sendMessage(jid, { image }, { quoted: m })
        return sock.sendMessage(jid, { text, mentions })
    }
    return sock.sendMessage(jid, { text, mentions }, { quoted: m })
}

const isImage = (msg) => !!msg?.isMedia && msg.mtype === 'imageMessage'

function help(p, intro) {
    return `╭─▣「 *INTRO GRUP* 」▣─╮
┃ ✦ Teks : ${intro.text ? 'custom' : 'bawaan'}
┃ ✦ Foto : ${hasImage(intro) ? 'ada' : 'tidak ada'}
╰─────────────➤

${p}intro → lihat intro (semua member)

*Khusus admin grup & owner:*
${p}setintro <teks> → ganti teks saja
Kirim / balas FOTO dengan ${p}setintro <teks> → ganti foto + teks
Balas FOTO dengan ${p}setintro (tanpa teks) → ganti foto saja
Balas pesan teks dengan ${p}setintro → pakai pesan itu sebagai teks
${p}intro hapusfoto → hapus foto, jadi teks saja
${p}intro reset → kembalikan ke bawaan

Variabel teks: @user @group @count @desc`
}

export async function isIntroAdmin(m, { sock, jid, sender, isOwner, isAdmin }) {
    if (isOwner || isAdmin) return true
    return !!(await isGroupAdmin(sock, jid, sender, m.sender, m.key?.participant, m.key?.participantAlt, m.key?.participantPn))
}

// Simpan intro baru (teks dan/atau foto) lalu kirim hasilnya. Dipakai "intro set" dan "setintro".
export async function applyIntro(m, { sock, prefix, jid, sender, reply }, text) {
    const p = prefix || '.'
    const intro = getIntro(jid)

    const source = isImage(m) ? m : (isImage(m.quoted) ? m.quoted : null)
    let newText = (text || '').trim()

    if (!newText && !source && m.quoted?.text) newText = m.quoted.text.trim()

    if (!newText && !source) return reply(help(p, intro))
    if (newText.length > MAX_TEXT) return reply(`Teks intro terlalu panjang (${newText.length}/${MAX_TEXT} karakter).`)

    const patch = {}
    if (newText) patch.text = newText

    if (source) {
        const buf = await source.download().catch(() => null)
        if (!buf?.length) return reply('Gagal mengunduh fotonya. Coba kirim ulang fotonya.')
        fs.mkdirSync(DIR, { recursive: true })
        const file = fileOf(jid)
        fs.writeFileSync(file, buf)
        patch.image = file
    }

    updateGroupSetting(jid, 'intro', patch)

    const parts = []
    if (patch.text) parts.push('teks')
    if (patch.image) parts.push('foto')
    await reply(`Intro grup berhasil diubah (${parts.join(' + ')}). Ini hasilnya:`)
    return sendIntro(sock, m, jid, sender)
}

export { getIntro, hasImage, removeImage, sendIntro, help }
