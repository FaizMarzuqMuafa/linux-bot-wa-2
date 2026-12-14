import fs from 'fs'
import path from 'path'
import te from '../../src/lib/xeryuuModulesError.js'
import { updateAssetUrl } from '../../src/lib/xeryuuModulesUploader.js'
const pluginConfig = {
    name: 'ganti-xeryuu-modules-levelup.jpg',
    alias: ['gantiourinlevelup', 'setourinlevelup'],
    category: 'owner',
    description: 'Ganti gambar xeryuu-modules-levelup.jpg',
    usage: '.ganti-xeryuu-modules-levelup.jpg (reply/kirim gambar)',
    example: '.ganti-xeryuu-modules-levelup.jpg',
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

async function handler(m, { sock }) {
    const isImage = m.isImage || (m.quoted && m.quoted.type === 'imageMessage')
    if (!isImage) return m.reply(`🖼️ *ɢᴀɴᴛɪ OURIN-LEVELUP.JPG*\n\n> Kirim/reply gambar untuk mengganti\n> File: assets/images/ourin-levelup.jpg`)
    try {
        let buffer = m.quoted && m.quoted.isMedia ? await m.quoted.download() : await m.download()
        if (!buffer) return m.reply('❌ Gagal mendownload gambar')
        await m.reply(`⏳ Sedang mengupload gambar...`)
        try {
            const newUrl = await updateAssetUrl('ourin-levelup', buffer, 'xeryuu-modules-levelup.jpg')
            m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> Gambar ourin-levelup.jpg telah diganti ke URL baru:\n> ${newUrl}\n> Config telah diupdate secara realtime!`)
        } catch (e) {
            m.reply(`❌ Gagal mengupload gambar: ${e.message}`)
        }
    } catch (error) {
        await m.reply(te(m.prefix, m.command, m.pushName))
    }
}

export { pluginConfig as config, handler }