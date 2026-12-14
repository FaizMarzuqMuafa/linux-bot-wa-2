import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "iqccustom":
{
    const input = String(text || '').trim();
    if (!input) {
        return replyV1(
            \`📱 *ɪᴘʜᴏɴᴇ ǫᴜᴏᴛᴇ ᴄᴜsᴛᴏᴍ*\\n\\n\` +
            \`Atur jam, persentase baterai, dan pesan pada gambar.\\n\\n\` +
            \`Format: *\${prefix}iqccustom jam|baterai|pesan*\\n\` +
            \`Contoh: *\${prefix}iqccustom 18:00|40|Jangan menyerah hari ini ♡*\`
        );
    }

    const parts = input.split('|');
    if (parts.length < 3) {
        return replyV1(
            \`⚠️ *Format IQC Custom belum benar*\\n\\n\` +
            \`Gunakan: *\${prefix}iqccustom jam|baterai|pesan*\\n\` +
            \`Contoh: *\${prefix}iqccustom 18:00|40|Jangan menyerah hari ini ♡*\`
        );
    }

    const time = String(parts.shift() || '').trim();
    const batteryText = String(parts.shift() || '').trim();
    const messageText = parts.join('|').trim();
    const battery = Number(batteryText);

    if (!/^(?:[01]?\\d|2[0-3]):[0-5]\\d$/.test(time)) {
        return replyV1('⏰ Format jam tidak valid. Gunakan format 24 jam, contoh: *18:00*.');
    }
    if (!/^\\d{1,3}$/.test(batteryText) || !Number.isInteger(battery) || battery < 0 || battery > 100) {
        return replyV1('🔋 Persentase baterai harus berupa angka dari 0 sampai 100.');
    }
    if (!messageText) return replyV1('💬 Teks quote tidak boleh kosong.');
    if (messageText.length > 4000) return replyV1('💬 Pesan terlalu panjang. Maksimal 4000 karakter.');

    try {
        await conn.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => {});
        const apiUrl =
            \`https://brat.siputzx.my.id/iphone-quoted?time=\${encodeURIComponent(time)}\` +
            \`&batteryPercentage=\${encodeURIComponent(String(battery))}\` +
            \`&carrierName=INDOSAT&messageText=\${encodeURIComponent(messageText)}&emojiStyle=apple\`;
        const response = await axios.get(apiUrl, {
            responseType: 'arraybuffer',
            timeout: 30000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (compatible; Xeryuu-Md/18.0)',
                'Accept': 'image/avif,image/webp,image/apng,image/*,application/json,*/*'
            },
            validateStatus: status => status >= 200 && status < 300
        });

        const image = Buffer.from(response.data || []);
        const contentType = String(response.headers?.['content-type'] || '').toLowerCase();
        const isImage = image.length >= 200 && (
            /^image\\//i.test(contentType) ||
            (image[0] === 0x89 && image[1] === 0x50 && image[2] === 0x4e && image[3] === 0x47) ||
            (image[0] === 0xff && image[1] === 0xd8 && image[2] === 0xff) ||
            image.toString('ascii', 0, 3) === 'GIF' ||
            (image.toString('ascii', 0, 4) === 'RIFF' && image.toString('ascii', 8, 12) === 'WEBP')
        );
        if (!isImage) {
            throw new Error(\`Respons API bukan gambar (\${contentType || 'tipe tidak diketahui'}).\`);
        }

        const displayMessage = messageText.replace(/\\s+/g, ' ').trim();
        const messageCaption = displayMessage.length > 260 ? \`\${displayMessage.slice(0, 257)}…\` : displayMessage;
        const caption =
            \`╭─「 📱 *ɪᴘʜᴏɴᴇ ǫᴜᴏᴛᴇ ᴄᴜsᴛᴏᴍ* 」\\n\` +
            \`│ ✦ ᴅᴇsᴀɪɴ ʙᴇʀʜᴀsɪʟ ᴅɪʙᴜᴀᴛ\\n\` +
            \`╰──────────────\\n\\n\` +
            \`💬 *ᴘᴇsᴀɴ ᴋᴀᴍᴜ*\\n\` +
            \`> \${messageCaption}\\n\\n\` +
            \`🕒 Jam: \${time}  ·  🔋 Baterai: \${battery}%\\n\\n\` +
            \`✧ ᴍᴀᴅᴇ ᴡɪᴛʜ 𝐗ᴇʀʏᴜᴜ ♡\\n\` +
            \`> \\\`ᴄʀᴇᴀᴛᴇᴅ 𝐛𝐲: 𝐗𝐧𝐚𝐥𝐳𝐍𝐨𝐭𝐃𝐞𝐯\\\`\`;

        await conn.sendMessage(m.chat, { image, caption }, { quoted: m });
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {});
    } catch (error) {
        console.error('[XERYUU IQC CUSTOM]', error?.stack || error);
        await conn.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => {});
        const reason = String(error?.message || 'Terjadi kesalahan saat memproses IQC Custom').slice(0, 150);
        return replyV1(
            \`╭─「 ⚠️ *ɪǫᴄ ᴄᴜsᴛᴏᴍ ɢᴀɢᴀʟ* 」\\n\` +
            \`│ Quote belum berhasil dibuat.\\n\` +
            \`│ Alasan: \${reason}\\n\` +
            \`╰ Coba lagi beberapa saat ya. ♡\`
        );
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:iqccustom",
  commands: ["iqccustom"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
