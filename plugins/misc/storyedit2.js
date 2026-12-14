import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "storyedit2":
{
    const input = String(text || '').trim()
    if (!input || /^(help|menu|--help)$/i.test(input)) {
        return replyV1(
            \`╭─〔 🎬 STORY EDIT GENERATOR 〕\\n\` +
            \`│ Buat video story vertikal otomatis dari foto yang relevan.\\n\` +
            \`│\\n\` +
            \`│ Cara pakai:\\n\` +
            \`│ \${prefix}storyedit2 <judul> | <deskripsi>\\n\` +
            \`│ lagu: Nama lagu - Artis\\n\` +
            \`│ lirik: kutipan pendek yang kamu sediakan\\n\` +
            \`│ hp: Infinix Hot 50\\n\` +
            \`│ typography: satz\\n\` +
            \`│ lokasi: Gunung Kembang\\n\` +
            \`│ durasi: 5\\n\` +
            \`│ Durasi: 5–20 detik (default 5 detik).\\n\` +
            \`│\\n\` +
            \`│ Musik ambient original tersedia otomatis.\\n\` +
            \`│ Untuk memakai lagu tertentu, balas pesan audio yang kamu punya hak gunakan.\\n\` +
            \`│ Foto bersumber dari Wikimedia Commons dan atribusinya dikirim setelah video.\\n\` +
            \`╰────────────────────\`,
            { noAdReply: true }
        )
    }

    let storyOptions
    try {
        storyOptions = storyEditService.parseStoryEditInput(input)
    } catch (parseError) {
        return replyV1(\`❌ \${parseError?.message || 'Format Story Edit tidak valid.'}\\nKetik \${prefix}storyedit help untuk contoh.\`, { noAdReply: true })
    }
    const query = storyOptions.query
    const description = storyOptions.description
    const duration = storyOptions.duration
    const song = storyOptions.song
    const lyric = storyOptions.lyric
    const device = storyOptions.device
    const typography = storyOptions.typography
    const location = storyOptions.location
    const play = storyOptions.play
    const headline = storyOptions.headline

    if (query.length < 2) {
        return replyV1(\`❌ Judul atau kata kunci terlalu pendek.\\nContoh: \${prefix}storyedit Gunung Kembang | Pesona alam yang indah\\ndurasi: 5\`, { noAdReply: true })
    }
    if (query.length > 100 || description.length > 220 || song.length > 120 || lyric.length > 150) {
        return replyV1('❌ Judul maksimal 100 karakter, deskripsi 220 karakter, lagu 120 karakter, dan lirik 150 karakter.', { noAdReply: true })
    }

    let audioBuffer = null
    const quotedAudio = m.quoted
    const quotedAudioMessage = quotedAudio?.msg || quotedAudio
    const quotedAudioMime = String(quotedAudioMessage?.mimetype || quotedAudio?.mimetype || '')
    if (/^audio\\//i.test(quotedAudioMime)) {
        try {
            audioBuffer = typeof quotedAudio.download === 'function'
                ? await quotedAudio.download()
                : await conn.downloadMediaMessage(quotedAudio)
            if (!Buffer.isBuffer(audioBuffer) || !audioBuffer.length) {
                throw new Error('Pesan audio tidak menghasilkan data yang valid.')
            }
            if (audioBuffer.length > 18 * 1024 * 1024) {
                throw new Error('Ukuran audio maksimal 18 MB.')
            }
        } catch (audioError) {
            console.error('[STORYEDIT AUDIO DOWNLOAD]', audioError?.stack || audioError)
            return replyV1(\`❌ Audio yang kamu balas tidak bisa dibaca. Kirim audio MP3/OGG yang valid lalu balas dengan command Story Edit.\\nDetail: \${audioError?.message || audioError}\`, { noAdReply: true })
        }
    }

    await replyV1(
        \`⏳ *STORY EDIT SEDANG DIPROSES*\\n\\n\` +
        \`🎬 Tema: \${headline}\\n\` +
        \`📍 Lokasi: \${location || query}\\n\` +
        \`🖼️ Sedang mencari foto yang relevan...\\n\` +
        \`🎞️ Durasi: \${duration} detik\\n\` +
        \`\${audioBuffer ? '🎵 Musik: audio yang kamu kirim' : '🎵 Musik: ambient original otomatis'}\\n\` +
        \`\${song ? \`🎧 Track diminta: \${song}\${audioBuffer ? '' : ' (judul dicatat; audio lagu tidak diunduh otomatis)'}\` : ''}\\n\\n\` +
        \`Proses dapat memerlukan waktu karena foto diunduh dan video dirender langsung oleh bot.\`,
        { noAdReply: true }
    )

    let result
    try {
        result = await storyEditService.generateStoryEdit({
            query,
            title: headline,
            description,
            duration,
            audioBuffer,
            song,
            lyric,
            device,
            typography,
            location,
            play,
            chatKey: m.chat,
            senderKey: m.sender
        })
    } catch (error) {
        console.error('[STORYEDIT GENERATOR]', error?.stack || error)
        return replyV1(\`❌ *STORY EDIT GAGAL*\\n\\n\${error?.message || 'Terjadi kesalahan saat membuat video.'}\\n\\nKetik \${prefix}storyedit help untuk panduan.\`, { noAdReply: true })
    }

    const safeTitle = query.replace(/[\\r\\n]/g, ' ').slice(0, 65)
    try {
        await conn.sendMessage(m.chat, {
            video: result.video,
            mimetype: 'video/mp4',
            fileName: \`Xeryuu-StoryEdit-\${Date.now()}.mp4\`,
            caption: \`🎬 *XERYUU STORY EDIT*\\n\\n✦ Tema: \${headline}\\n✦ Objek: \${safeTitle}\\n✦ Lokasi: \${location || safeTitle}\\n✦ Typography: \${typography || 'satz'}\\n\${device ? \`✦ Device: \${device}\\n\` : ''}✦ Durasi: \${result.duration} detik\\n✦ Resolusi: 720 × 1280 (vertikal)\\n✦ 3 foto diperindah, perpindahan langsung tanpa fade in/out\\n\${song ? \`✦ Lagu diminta: \${song}\\n\` : ''}\${play ? \`✦ Cue: \${play}\\n\` : ''}\${result.audioIncluded ? (audioBuffer ? '✦ Audio: musik pilihan pengguna' : '✦ Audio: musik ambient original') : '✦ Audio: tidak tersedia; balas pesan audio dengan .storyedit untuk menambahkan musik'}\\n\${lyric ? \`✦ Teks lirik dari pengguna: \${lyric}\\n\` : ''}\\nDibuat otomatis oleh Xeryuu-Md V18 × Sendrich.\`,
        }, { quoted: m })
    } catch (sendError) {
        console.error('[STORYEDIT SEND VIDEO]', sendError?.stack || sendError)
        return replyV1(\`❌ Video berhasil dirender, tetapi WhatsApp gagal mengirim file. Coba ulangi setelah koneksi stabil.\\nDetail: \${sendError?.message || sendError}\`, { noAdReply: true })
    }

    try {
        await conn.sendMessage(m.chat, {
            image: result.cover,
            mimetype: 'image/jpeg',
            caption: \`🖼️ *STORY EDIT — PHOTO BOARD*\\n\\n\${headline}\\n\${safeTitle}\\n\${description || 'Komposisi foto pilihan untuk story edit.'}\\n📍 \${location || safeTitle}\${song ? \`\\n🎵 \${song}\` : ''}\${device ? \`\\n📱 \${device}\` : ''}\\n\\nFoto yang dipakai pada video di atas.\`
        }, { quoted: m })
    } catch (coverError) {
        console.error('[STORYEDIT SEND COVER]', coverError?.stack || coverError)
    }

    try {
        await conn.sendMessage(m.chat, {
            text: storyEditService.formatAttribution(result.sources)
        }, { quoted: m })
    } catch (sourceError) {
        console.error('[STORYEDIT SEND ATTRIBUTION]', sourceError?.stack || sourceError)
        try { await replyV1('⚠️ Video sudah terkirim, tetapi daftar atribusi foto gagal dikirim. Silakan hubungi developer untuk memperoleh daftar sumbernya.', { noAdReply: true }) } catch (error) {}
    }
    break
}
}`;

export default createLegacyCommandPlugin({
  name: "command:storyedit2",
  commands: ["storyedit2"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
