import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "spotifyfind":
{
    const query = String(text || '').trim();
    if (!query) return replyV1(\`🎧 *Spotify Search*\\n\\nContoh: \${prefix}spsearch NIKI lowkey\`);
    try {
        await conn.sendMessage(m.chat, { react: { text: '🔎', key: m.key } }).catch(() => {});
        const tracks = await searchSpotifyTracks(query, 8);
        if (!Array.isArray(tracks) || !tracks.length) return replyV1('❌ Tidak ada track Spotify yang cocok dengan kata kunci tersebut.');
        const rows = tracks.map(track => ({
            title: \`🎵 \${String(track.title || 'Track').replace(/[\\r\\n]/g, ' ').slice(0, 55)}\`,
            description: \`\${String(track.artist || 'Unknown Artist').slice(0, 40)} • \${track.duration || '-'}\`.slice(0, 72),
            id: \`\${prefix}spdl \${track.url}\`
        }));
        const fallbackText = \`🎧 *HASIL PENCARIAN SPOTIFY*\\nKata kunci: *\${query.slice(0, 120)}*\\n\\n\` + tracks.map((track, i) =>
            \`*\${i + 1}.* \${track.title}\\n👤 \${track.artist}\\n⏱️ \${track.duration || '-'}\\n🔗 \${track.url}\`
        ).join('\\n\\n') + \`\\n\\nGunakan \${prefix}spdl <link Spotify> untuk mengunduh.\`;
        try {
            const waMessage = generateWAMessageFromContent(m.chat, {
                viewOnceMessage: {
                    message: {
                        messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
                        interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                            body: proto.Message.InteractiveMessage.Body.fromObject({ text: \`🎧 *Hasil Spotify untuk:* \${query.slice(0, 120)}\\n\\nPilih track yang ingin diunduh.\` }),
                            footer: proto.Message.InteractiveMessage.Footer.fromObject({ text: 'Xeryuu-Md V18 × Sendrich • Spotify Downloader' }),
                            header: proto.Message.InteractiveMessage.Header.fromObject({ title: '🎶 Pilih Track', hasMediaAttachment: false }),
                            nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
                                buttons: [{
                                    name: 'single_select',
                                    buttonParamsJson: JSON.stringify({ title: 'Pilih track', sections: [{ title: 'Hasil Spotify', rows }] })
                                }],
                                messageParamsJson: '{}'
                            })
                        })
                    }
                }
            }, { quoted: m, userJid: m.sender });
            await conn.relayMessage(m.chat, waMessage.message, { messageId: waMessage.key.id });
        } catch (buttonError) {
            console.error('[SPOTIFY SEARCH BUTTON FALLBACK]', buttonError?.message || buttonError);
            await conn.sendMessage(m.chat, { text: fallbackText }, { quoted: m });
        }
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
    } catch (error) {
        console.error('[SPOTIFY SEARCH ERROR]', error?.stack || error);
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
        return replyV1(\`❌ Pencarian Spotify gagal. \${error?.message || 'Coba lagi beberapa saat nanti.'}\`);
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:spotifyfind",
  commands: ["spotifyfind"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
