import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "delidch":
{
    if (!isCreator) return replyV1(mess.owner);
    if (!text) return replyV1("Harap masukkan nomor atau ID saluran yang ingin dihapus!");

    global.channels = loadChannels();

    if (!isNaN(text)) {
        let index = parseInt(text.trim()) - 1;

        if (index < 0 || index >= global.channels.length) {
            return replyV1("Nomor urut tidak valid!");
        }

        let removed = global.channels.splice(index, 1);
        saveChannels(global.channels);

        await replyV1(\`Berhasil menghapus ID Saluran: *\${removed[0]}*\`);
    } else {
        let channelId = text.trim();

        if (!global.channels.includes(channelId)) {
            return replyV1("ID Saluran tidak ditemukan!");
        }

        global.channels = global.channels.filter((id) => id !== channelId);
        saveChannels(global.channels);

        await replyV1(\`Berhasil menghapus ID Saluran: \${channelId}\`);
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:delidch",
  commands: ["delidch"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
