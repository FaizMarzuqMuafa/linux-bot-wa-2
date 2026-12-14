import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "couplepp":
{
    try {
        const response = await axios.get('https://raw.githubusercontent.com/DGXeon/XeonMedia/main/couple.json', { timeout: 12000, maxContentLength: 2 * 1024 * 1024 });
        const list = Array.isArray(response.data) ? response.data : [];
        const item = list[Math.floor(Math.random() * list.length)];
        if (!item?.male || !item?.female) throw new Error('Data wallpaper tidak valid.');
        await conn.sendMessage(m.chat, { image: { url: item.male }, caption: '🖼️ PP Couple — gambar 1' }, { quoted: m });
        await conn.sendMessage(m.chat, { image: { url: item.female }, caption: '🖼️ PP Couple — gambar 2' }, { quoted: m });
        return;
    } catch (error) { return replyV1(\`❌ PP Couple gagal mengambil gambar: \${String(error?.message || error).slice(0, 160)}\`); }
}
}`;

export default createLegacyCommandPlugin({
  name: "command:couplepp",
  commands: ["couplepp"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
