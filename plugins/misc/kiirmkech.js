import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "kiirmkech":
{
    if (!isCreator) return replyV1(mess.owner);

    const targetChannel = text?.trim();
    if (!targetChannel) return replyV1(\`Gunakan: *\${prefix}upch 131xxxx@newsletter* + Reply media/audio/teks\`);

    const isQuoted = quoted && quoted.message;
    const contentText = !isQuoted ? text?.split(' ').slice(1).join(' ') : '';

    if (!isQuoted && !contentText) {
        return replyV1(\`Balas audio/media atau tulis teks agar bot bisa mengirim ke newsletter \${targetChannel}\`);
    }

    conn.sendMessage(m.chat, { react: { text: '🕐', key: m.key } });

    const ppuser = await getBuffer(
        await conn.profilePictureUrl(m.sender, 'image').catch(() => 'https://raw.githubusercontent.com/NdikzDatabase/Database/main/Database/1768135147436-rs436r.jpg')
    );

    const ctx = {
        mentionedJid: [m.sender],
        forwardingScore: 9999,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
            newsletterJid: targetChannel,
            serverMessageId: 20,
            newsletterName: '$ cd ./root/¡χηαℓz¿ 彡'
        },
        externalAdReply: {
            title: \`⭐ message from XnalzNotDev\`,
            body: \`Runtime: \${runtime(process.uptime())} ⚙️\`,
            thumbnail: ppuser,
            mediaType: 1,
            sourceUrl: 'https://t.me/XnalzNotDev'
        }
    };

    if (isQuoted) {
        const type = Object.keys(quoted.message || {}).find(key => quoted.message[key] && typeof quoted.message[key] === 'object');
        if (!type) return replyV1("Pesan yang dibalas tidak berisi media yang dapat dikirim.");
        const media = await conn.downloadAndSaveMediaMessage(quoted);
        const fileName = quoted?.fileName || 'File.unknown';

        switch (type) {
            case 'audioMessage':
                await conn.sendMessage(targetChannel, {
                    audio: { url: media },
                    mimetype: 'audio/mp4',
                    ptt: quoted.message.audioMessage?.ptt || false,
                    contextInfo: ctx
                });
                break;
            case 'imageMessage':
                await conn.sendMessage(targetChannel, { image: { url: media }, caption: contentText || '', contextInfo: ctx });
                break;
            case 'videoMessage':
                await conn.sendMessage(targetChannel, { video: { url: media }, caption: contentText || '', contextInfo: ctx });
                break;
            case 'stickerMessage':
                await conn.sendMessage(targetChannel, { sticker: { url: media }, contextInfo: ctx });
                break;
            case 'documentMessage':
                await conn.sendMessage(targetChannel, { document: { url: media }, mimetype: quoted.mimetype || 'application/octet-stream', fileName: fileName, contextInfo: ctx });
                break;
            default:
                await conn.sendMessage(targetChannel, { document: { url: media }, mimetype: 'application/octet-stream', fileName: fileName, contextInfo: ctx });
                break;
        }
    } else if (contentText) {
        await conn.sendMessage(targetChannel, { text: contentText, contextInfo: ctx });
    }

    conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:kiirmkech",
  commands: ["kiirmkech"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
