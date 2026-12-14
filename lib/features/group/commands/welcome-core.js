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

import { getGroupSetting, updateGroupSetting, isGroupAdmin, formatGroupText } from '../../../platform/whatsapp/client.js'

const LABEL = { welcome: 'Welcome', goodbye: 'Goodbye' }

// Dipakai "welcome", "goodbye", "setwelcome", "setgoodbye".
// type: 'welcome' | 'goodbye'; forceSet: true untuk setwelcome / setgoodbye (teks langsung jadi isi).
export async function welcomeCommand(type, forceSet, m, ctx) {
    let { sock, text, prefix, jid, sender, isOwner, isAdmin, reply } = ctx
    if (!isOwner && !isAdmin) {
        isAdmin = await isGroupAdmin(sock, jid, sender, m.sender, m.key?.participant, m.key?.participantAlt, m.key?.participantPn)
    }
    if (!isOwner && !isAdmin) return reply(global.mess.admin)

    const raw = (text || '').trim()
    let sub, value

    if (forceSet) {
        sub = 'set'
        value = raw
    } else {
        const first = raw.split(/\s+/)[0] || ''
        sub = first.toLowerCase()
        value = raw.slice(first.length).trim()
    }

    const label = LABEL[type]
    const setting = getGroupSetting(jid)[type]

    if (['on', 'aktif', 'enable'].includes(sub)) {
        updateGroupSetting(jid, type, { on: true })
        return reply(`Fitur *${label}* di grup ini berhasil diaktifkan.`)
    }

    if (['off', 'nonaktif', 'disable', 'mati'].includes(sub)) {
        updateGroupSetting(jid, type, { on: false })
        return reply(`Fitur *${label}* di grup ini berhasil dimatikan.`)
    }

    if (sub === 'set') {
        if (!value) {
            return reply(`Teksnya belum diisi.\n\nContoh:\n${prefix}${type} set Halo @user, selamat datang di @group!\n\nVariabel: @user @group @count @desc`)
        }
        updateGroupSetting(jid, type, { text: value })
        return reply(`Teks *${label}* berhasil diubah.\n\n${value}\n\nKetik ${prefix}${type} test untuk melihat contoh hasilnya.`)
    }

    if (sub === 'reset') {
        updateGroupSetting(jid, type, { text: undefined })
        return reply(`Teks *${label}* dikembalikan ke bawaan.`)
    }

    if (sub === 'test') {
        const preview = formatGroupText(setting.text, {
            user: `@${sender.split('@')[0]}`,
            group: (await sock.groupMetadata(jid).catch(() => null))?.subject || 'grup ini',
            count: '1',
            desc: '-'
        })
        return sock.sendMessage(jid, { text: preview, mentions: [sender] }, { quoted: m })
    }

    return reply(
`╭─▣「 *${label.toUpperCase()} GRUP* 」▣─╮
│ Status : *${setting.on ? 'ON' : 'OFF'}*
│ Teks   : ${setting.custom ? 'custom' : 'bawaan'}
╰─────────────➤

${setting.text}

Perintah:
${prefix}${type} on
${prefix}${type} off
${prefix}${type} set <teks>
${prefix}${type} reset
${prefix}${type} test

Variabel teks: @user @group @count @desc
Khusus owner dan admin grup.`)
}
