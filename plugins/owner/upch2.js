const config = require('../../config')

// Isi ID saluran tes di sini, contoh: '120363412274875891@newsletter'
// Kosongkan ('') untuk pakai config.saluran.id
const TEST_CHANNEL_ID = ''

const pluginConfig = {
    name: 'upch2',
    alias: ['upch2'],
    category: 'owner',
    description: 'Upload audio sticker ke WhatsApp Channel',
    usage: '.upch2 [id@newsletter] (reply audio sticker)',
    isOwner: true
}

async function handler(m, { sock }) {
    try {
        const argId = (m.args || []).find(a => /@newsletter$/i.test(a))
        const channelId = argId || TEST_CHANNEL_ID || config.saluran?.id
        const channelName = argId || TEST_CHANNEL_ID ? channelId : (config.saluran?.name || 'Channel')

        if (!channelId) return m.reply('❌ ID channel belum diatur (TEST_CHANNEL_ID / config.saluran.id)')
        if (!/@newsletter$/i.test(channelId)) return m.reply('❌ ID channel harus berakhiran @newsletter')

        const quoted = m.quoted
        if (!quoted) return m.reply('⚠️ Reply audio sticker yang dibuat dengan .saudio, lalu ketik .upch2')

        const messageId = quoted.id || quoted.key?.id || quoted.key?.messageId
        if (!messageId) return m.reply('❌ ID pesan yang di-reply tidak ditemukan.')

        const cache = globalThis.__audioStickerPayloads
        const relay = globalThis.__audioStickerRelayToChannel
        if (!(cache instanceof Map) || typeof relay !== 'function') {
            return m.reply('❌ Plugin .saudio belum diperbarui / belum dimuat.')
        }

        const saved = cache.get(messageId)
        if (!saved?.raw) {
            return m.reply(
                '❌ Data audio sticker tidak ditemukan.\n\n' +
                '• Stiker dibuat sebelum plugin diperbarui\n' +
                '• Bot sudah restart\n' +
                '• Cache kedaluwarsa (10 menit)\n\n' +
                'Buat ulang dengan .saudio, lalu reply dengan .upch2.'
            )
        }

        if (Date.now() - saved.createdAt > 10 * 60 * 1000) {
            cache.delete(messageId)
            return m.reply('⌛ Cache audio sticker sudah kedaluwarsa. Buat ulang stikernya ya.')
        }

        // DEBUG: cek versi relay yang sedang jalan
        const relaySrc = relay.toString()
        await m.reply(
            `🔎 DEBUG\n` +
            `• relay baru (newsletter:true): ${relaySrc.includes('newsletter: true')}\n` +
            `• ada cek mediaKey: ${relaySrc.includes('masih terenkripsi')}\n` +
            `• channel: ${channelId}`
        )

        await m.react('🕒')
        const sentId = await relay(sock, channelId, saved.raw)
        await m.react('✅')

        return m.reply(
            `╭┈┈⬡ 「 🔊 *AUDIO STICKER UPLOAD* 」\n` +
            `┃ ◦ Status : *Berhasil dikirim*\n` +
            `┃ ◦ Channel : *${channelName}*\n` +
            `┃ ◦ ID pesan : *${sentId || '-'}*\n` +
            `┃ ◦ Tipe : *Audio Sticker*\n` +
            `╰┈┈⬡`
        )
    } catch (error) {
        console.error('[UPCH2 ERROR]', error)
        await m.react('❌')
        return m.reply(`❌ Gagal mengirim audio sticker.\nAlasan: ${error?.message || String(error)}`)
    }
}

module.exports = { config: pluginConfig, handler }