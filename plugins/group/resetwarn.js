const { getDatabase } = require('../../src/lib/database')
const { getActiveWarnings } = require('./warn')

const pluginConfig = {
    name: 'resetwarn',
    alias: ['clearwarn', 'hapuswarn', 'delwarn'],
    category: 'group',
    description: 'Kurangi / reset warning member (warn biasa & antiswgc)',
    usage: '.resetwarn @user [jumlah] [warn/sw]',
    example: '.resetwarn @user 1 sw',
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    isAdmin: true,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

async function handler(m, { sock }) {
    const db = getDatabase()

    let targetUser = null
    if (m.quoted) {
        targetUser = m.quoted.sender
    } else if (m.mentionedJid && m.mentionedJid.length > 0) {
        targetUser = m.mentionedJid[0]
    }

    if (!targetUser) {
        await m.reply(
            `⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n` +
            `> \`${m.prefix}resetwarn @user\` → hapus semua warn\n` +
            `> \`${m.prefix}resetwarn @user 1\` → kurangi 1 warn\n` +
            `> \`${m.prefix}resetwarn @user 1 sw\` → khusus antiswgc\n` +
            `> \`${m.prefix}resetwarn @user 1 warn\` → khusus warn biasa\n` +
            `> Atau reply pesan user + \`${m.prefix}resetwarn 1\``
        )
        return
    }

    let groupData = db.getGroup(m.chat) || {}
    let warnings = groupData.warnings || {}
    let swWarns = groupData.antiswgcWarns || {}
    const maxWarns = groupData.maxWarnings || 3
    const swLimit = groupData.antiswgcLimit || 3

    const targetName = targetUser.split('@')[0]
    const clean = (j) => String(j || '').split('@')[0].split(':')[0]
    const args = (m.args || []).map(a => a.toLowerCase())

    const numArg = args.find(a => /^\d{1,2}$/.test(a))
    const scope = args.includes('sw') ? 'sw' : args.includes('warn') ? 'warn' : 'all'
    const amount = numArg ? parseInt(numArg) : null // null = hapus semua

    const swKey = Object.keys(swWarns).find(k => clean(k) === clean(targetUser))
    const prevSw = swKey ? swWarns[swKey] : 0
    const activeList = getActiveWarnings(warnings[targetUser])
    const prevCount = activeList.length

    const hasWarn = scope !== 'sw' && prevCount > 0
    const hasSw = scope !== 'warn' && prevSw > 0

    if (!hasWarn && !hasSw) {
        await m.reply(`✅ @${targetName} tidak memiliki warning.`, { mentions: [targetUser] })
        return
    }
    if (amount !== null && amount < 1) {
        await m.reply(`❌ Jumlah pengurangan minimal 1.`)
        return
    }

    let newCount = prevCount
    let newSw = prevSw

    if (hasWarn) {
        newCount = amount === null ? 0 : Math.max(0, prevCount - amount)
        if (newCount === 0) delete warnings[targetUser]
        else warnings[targetUser] = activeList.slice(0, newCount)
    }
    if (hasSw) {
        newSw = amount === null ? 0 : Math.max(0, prevSw - amount)
        if (newSw === 0) delete swWarns[swKey]
        else swWarns[swKey] = newSw
    }

    db.setGroup(m.chat, { ...groupData, warnings, antiswgcWarns: swWarns })

    let teks = `✅ *ᴡᴀʀɴɪɴɢ ᴅɪᴋᴜʀᴀɴɢɪ*\nWarning @${targetName} berhasil diperbarui!\n`
    if (hasWarn) teks += `Warn biasa: *${prevCount}/${maxWarns}* → *${newCount}/${maxWarns}*\n`
    if (hasSw) teks += `Warn antiswgc: *${prevSw}/${swLimit}* → *${newSw}/${swLimit}*\n`

    await m.reply(teks.trim(), { mentions: [targetUser] })
}

module.exports = {
    config: pluginConfig,
    handler
}