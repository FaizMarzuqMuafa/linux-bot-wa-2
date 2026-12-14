const { getDatabase } = require('../../src/lib/database')
const { getContentType } = require('nakano')
const sPR = require('../../src/lib/sPR.js')

const pluginConfig = {
    name: 'controlgrup',
    alias: ['ctrlgc', 'controlgc'],
    category: 'owner',
    description: 'Kontrol grup jarak jauh',
    usage: '.ctrlgc <id/index> <aksi>',
    example: '.ctrlgc 1203xxxxx@g.us #close',
    isOwner: true,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    isEnabled: true
}

const delay = ms => new Promise(res => setTimeout(res, ms))
const getQuotedText = (q) => q?.text || q?.body || q?.caption || ''

const isImage = (q) => {
    if (!q?.message) return false
    const type = getContentType(q.message)
    return type === 'imageMessage'
}

async function handler(m, { sock }) {
    try {
        if (m.fromMe) return

        let text = m.args?.join(' ') || m.text || ''

        if (!text) {
            return m.reply(
`🌸 *Itsuki Control*

╭┈┈⬡「 📖 CARA PAKAI 」
┃ .ctrlgc <id/index> <aksi>
╰┈┈⬡

╭┈┈⬡「 ⚙️ AKSI 」
┃ #open | #close | #leave
┃ #ignore (Mute/Unmute bot)
┃ #setname | #setdesk (reply)
┃ #setpp (reply gambar)
┃ #faketag nomor|tag|pesan
┃ #spr nomor pesan (Private Relay)
┃ bebas teks
╰┈┈⬡`
            )
        }

        let split = text.trim().split(' ')
        if (split.length < 2) return m.reply('❌ Format salah!')

        let input = split[0]
        let action = split.slice(1).join(' ')
        let target

        // ================= TARGET =================
        if (input.endsWith('@g.us')) {
            target = input
        } else if (!isNaN(input)) {
            if (!global.gcMap || !global.gcMap[input]) {
                return m.reply('❌ ID tidak ditemukan! Jalankan .listgc dulu')
            }
            target = global.gcMap[input]
        } else {
            return m.reply('❌ Format salah!')
        }

        const makeNotif = (msg) => {
            return `🌸 *Itsuki Notification*\n\n╭┈┈⬡「 📢 INFO 」\n┃ Pesan dari owner:\n┃\n┃ "${msg}" 💌\n╰┈┈⬡`
        }

        // ================= AKSI IGNORE =================
        if (action === '#ignore') {
            const db = getDatabase()
            const group = db.getGroup(target) || {}
            const newState = !group.ignore
            db.setGroup(target, { ...group, ignore: newState })
            return m.reply(`✅ *STATUS IGNORE DIUBAH*\n\n🎯 Target: ${target}\n📢 Status: ${newState ? 'AKTIF (Bot Diam)' : 'NON-AKTIF (Bot Respon)'}`)
        }

        // ================= FAKETAG =================
        if (action.startsWith('#faketag')) {
            let raw = action.replace('#faketag', '').trim()
            if (!raw.includes('|')) return m.reply('❌ Format faketag salah!')
            let [nomor, pesanTag, pesan] = raw.split('|')
            nomor = nomor.replace(/[^0-9]/g, '')
            let jid = nomor + '@s.whatsapp.net'
            let fakeQuoted = {
                key: { fromMe: false, participant: jid, remoteJid: target },
                message: { conversation: pesanTag }
            }
            await sock.sendMessage(target, {
                text: pesan,
                contextInfo: { mentionedJid: [jid], quotedMessage: fakeQuoted.message, participant: jid }
            }, { quoted: fakeQuoted })
            return m.reply(`✅ FAKETAG TERKIRIM ke ${target}`)
        }

        // ================= AKSI SPR =================
        if (action.startsWith('#spr')) {
            let raw = action.replace('#spr', '').trim()
            let sprParts = raw.split(' ')
            
            if (sprParts.length < 2) return m.reply('❌ Format salah!\nContoh: .ctrlgc <id/index> #spr 628xxx 628yyy Halo kalian')

            let targetJids = []
            let textIndex = 0

            for (let i = 0; i < sprParts.length; i++) {
                let part = sprParts[i]
                if (/^[0-9]+$/.test(part) && part.length > 8) {
                    let targetNumber = part.replace(/[^0-9]/g, '')
                    if (targetNumber.startsWith('0')) targetNumber = '62' + targetNumber.slice(1)
                    targetJids.push(targetNumber + '@s.whatsapp.net')
                    textIndex = i + 1
                } else {
                    break
                }
            }

            let sprText = sprParts.slice(textIndex).join(' ')
            if (targetJids.length === 0 || !sprText) return m.reply('❌ Format salah!\nPastikan ada nomor target dan teks pesannya.')

            const messagePayload = {
                extendedTextMessage: {
                    text: sprText,
                    contextInfo: { mentionedJid: targetJids }
                }
            }

            try {
                const msgId = await sPR(sock, target, messagePayload, {
                    mode: "include",
                    target: targetJids
                })
                return m.reply(`✅ *SPR TERKIRIM*\n\n🎯 Grup: ${target}\n👤 Target: ${targetJids.length} nomor\n🆔 ID: \`${msgId}\``)
            } catch (e) {
                return m.reply(`❌ Gagal SPR: ${e.message}`)
            }
        }

        // ================= AKSI LAIN =================
        if (action === '#close') {
            await sock.groupSettingUpdate(target, 'announcement')
            await sock.sendMessage(target, { text: makeNotif('Grup ditutup oleh owner') })
            return m.reply(`✅ Close: ${target}`)
        }

        if (action === '#open') {
            await sock.groupSettingUpdate(target, 'not_announcement')
            await sock.sendMessage(target, { text: makeNotif('Grup dibuka kembali') })
            return m.reply(`✅ Open: ${target}`)
        }

        if (action === '#leave') {
            await sock.sendMessage(target, { text: makeNotif('Bot keluar 👋') })
            await delay(1000)
            await sock.groupLeave(target)
            return m.reply(`👋 Keluar: ${target}`)
        }

        if (action.startsWith('#setname')) {
            if (!m.quoted) return m.reply('❌ Reply teks!')
            await sock.groupUpdateSubject(target, getQuotedText(m.quoted))
            return m.reply('✅ Nama diubah')
        }

        if (action.startsWith('#setdesk')) {
            if (!m.quoted) return m.reply('❌ Reply teks!')
            await sock.groupUpdateDescription(target, getQuotedText(m.quoted))
            return m.reply('✅ Deskripsi diubah')
        }

        if (action.startsWith('#setpp')) {
            if (!m.quoted || !isImage(m.quoted)) return m.reply('❌ Reply gambar!')
            let media = await m.quoted.download()
            await sock.updateProfilePicture(target, media)
            return m.reply('✅ PP diubah')
        }

        // ================= DEFAULT =================
        await sock.sendMessage(target, { text: makeNotif(action) })
        return m.reply(`✅ Pesan terkirim ke ${target}`)

    } catch (err) {
        console.error('[CTRLGC ERROR]', err)
        m.reply(`❌ Error: ${err.message}`)
    }
}

module.exports = { config: pluginConfig, handler }