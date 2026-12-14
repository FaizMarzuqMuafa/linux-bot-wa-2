import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "song":
{
if (!text) {
return replyV1(\`*Penggunaan Salah!*\\n\\n + Contoh: \${cmd} Night Changes\`)
  }
try {
    const ytsSearchh = await yts(text)
    const searchItems = Array.isArray(ytsSearchh?.videos) ? ytsSearchh.videos : (ytsSearchh?.all || [])
    const results = searchItems.filter(v => normalizeYouTubeUrl(v?.url)).slice(0, 10)
    if (!results || results.length === 0) {
        return replyV1("❌ Result Not Found")
    }
    if (!global.playSearch) {
        global.playSearch = {}
    }
    global.playSearch[playSessionKey] = {
        chat: m.chat,
        sender: m.sender,
        createdAt: Date.now(),
        results,
        stage: 'track',
        selectedTrack: null,
        formatToken: '',
        processing: false
    }
    const queryLabel = String(text).replace(/[\\r\\n\`]/g, ' ').slice(0, 120);
    const listLines = results.map((v, i) => {
        const title = String(v.title || 'Judul tidak diketahui').replace(/[\\r\\n\`]/g, ' ').slice(0, 90);
        const artist = String(v.author?.name || '-').replace(/[\\r\\n\`]/g, ' ').slice(0, 48);
        const duration = String(v.timestamp || '-').replace(/[\\r\\n\`]/g, ' ').slice(0, 12);
        return \`\${String(i + 1).padStart(2, '0')}. \${title}\\n    \${artist} • \${duration}\`;
    }).join('\\n\\n');
    let teks = \`🎧 *XERYUU MUSIC SEARCH*\\n\`;
    teks += \`🔎 Kata kunci: *\${queryLabel}*\\n\\n\`;
    teks += \`\\\`\\\`\\\`\\n『 \\\`HASIL PENCARIAN\\\` 』\\n\${listLines}\\n\\n\\\`\\\`\\\`\\n\\n\`;
    teks += \`Pilih melalui tombol di bawah atau balas angka 1-\${results.length}.\\n\`;
    teks += \`⏳ Pilihan berlaku 10 menit.\`;

    const rows = results.map((v, i) => ({
        title: \`🎵 \${String(v.title || 'Lagu').replace(/[\\r\\n]/g, ' ').slice(0, 55)}\`,
        description: \`\${v.timestamp || '-'} • \${(v.author?.name || '-').toString().slice(0, 48)}\`.slice(0, 72),

        id: String(i + 1)
    }));

    try {
        const waMessage = generateWAMessageFromContent(m.chat, {
            viewOnceMessage: {
                message: {
                    messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
                    interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                        body: proto.Message.InteractiveMessage.Body.fromObject({ text: teks }),
                        footer: proto.Message.InteractiveMessage.Footer.fromObject({ text: 'Xeryuu-Md V18 × Sendrich • Music Downloader' }),
                        header: proto.Message.InteractiveMessage.Header.fromObject({ title: '🎧 Pilih Lagu', hasMediaAttachment: false }),
                        nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
                            buttons: [{
                                name: 'single_select',
                                buttonParamsJson: JSON.stringify({
                                    title: 'Pilih lagu',
                                    sections: [{ title: 'Hasil pencarian YouTube', rows }]
                                })
                            }],
                            messageParamsJson: '{}'
                        })
                    })
                }
            }
        }, { quoted: m, userJid: m.sender });
        await conn.relayMessage(m.chat, waMessage.message, { messageId: waMessage.key.id });
        return;
    } catch (interactiveError) {
        console.error('[PLAY MENU BUTTON FALLBACK]', interactiveError?.message || interactiveError);
        return replyV1(teks);
    }
} catch (err) {
    console.error("PLAY SEARCH ERROR:", err)
    return replyV1(\`❌ Terjadi kesalahan saat mencari lagu! mungkin ada kesalahan di kode: \${err.message || err}\`)
  }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:song",
  commands: ["song"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
