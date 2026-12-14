import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "searchsticker":
{
    if (!text) return replyV1('Sticker Apa Yg Kamu Cari?')
    await replyV1('_Sedang Mencari Sticker..._');

    try {
        let apiUrl = \`https://api.agatz.xyz/api/sticker?message=\${encodeURIComponent(text)}\`;
        const res = await fetch(apiUrl);
        const response = await res.json();

        if (!response.data?.sticker_url || response.data.sticker_url.length === 0) {
            return replyV1('Tidak ditemukan sticker yang sesuai');
        }

        const packNames = [
            "Sticker Keren ",
            "Sticker Lucu ",
            "Created ",
            "Special Sticker ",
            "Random Sticker ",
            "Koleksi Sticker ",
            "Sticker Pack ",
            "Daily Sticker ",
            "Magic Sticker ",
            "Cute Sticker "
        ];

        let packInfo = \`*Hasil Pencarian Sticker \${text}*\\n\` +
                      \`- *Title:* \${response.data.title}\\n\` +
                      \`- *Creator:* \${response.creator}\\n\` +
                      \`- *Jumlah Sticker:* \${response.data.sticker_url.length}\\n\` +
                      \`_Mengirim Sticker Harap Tunggu..._\`;

        await conn.sendMessage(m.chat, { text: packInfo }, { quoted: m });
        let allStickers = [...response.data.sticker_url];
        allStickers.sort(() => Math.random() - 0.5);
        const maxStickers = Math.min(10, allStickers.length);
        let successCount = 0;
        let attemptCount = 0;

        while (successCount < maxStickers && attemptCount < allStickers.length) {
            try {
                const stickerUrl = allStickers[attemptCount];
                const randomPackname = packNames[Math.floor(Math.random() * packNames.length)];

                await conn.sendAsSticker(m.chat, stickerUrl, m, {
                    packname: randomPackname,
                    author: \`By \${global.namaOwner}\`
                });

                successCount++;
                await new Promise(resolve => setTimeout(resolve, 500));
            } catch (stickerError) {
                console.log(\`Error sending sticker:\`, stickerError);
            }
            attemptCount++;
        }

        if (successCount < maxStickers) {
            await replyV1(\`Berhasil mengirim \${successCount} sticker dari \${maxStickers} yang dicoba\`);
        } else if (response.data.sticker_url.length > 10) {
            await replyV1(\`Menampilkan \${successCount} sticker random dari \${response.data.sticker_url.length} sticker yang ditemukan\`);
        }

    } catch (e) {
        console.error('Error in stickersearch:', e);
        await replyV1('Terjadi kesalahan saat mencari sticker');
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:searchsticker",
  commands: ["searchsticker"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
