import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tovoice":
{
    try {
        const quotedMsg = m.quoted?.message;
        if (!quotedMsg) return replyV1('⚠️ Reply audio atau dokumen audio yang ingin dijadikan PTT!');

        const isAudio = quotedMsg.audioMessage;
        const isDocumentAudio = quotedMsg.documentMessage?.mimetype?.startsWith('audio/');

        if (!isAudio && !isDocumentAudio)
            return replyV1(\`⚠️ Reply audio atau dokumen audio dengan caption \${prefix + command}\`);

        const buffer = await m.quoted.download();
        if (!buffer || buffer.length === 0)
            return replyV1('❌ Gagal download audio.');

        await conn.sendMessage(m.chat, {
            audio: buffer,
            mimetype: 'audio/mpeg',
            ptt: true
        }, { quoted: m });

        await replyV1('✅ Audio berhasil dikonversi menjadi PTT!');
    } catch (err) {
        console.error(err);
        await replyV1('❌ Terjadi kesalahan saat mengkonversi audio menjadi PTT.');
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:tovoice",
  commands: ["tovoice"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
