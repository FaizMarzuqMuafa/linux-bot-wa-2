import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "totelanjang":
{
    const q = m.quoted ? m.quoted : m;
    const mime = (q.msg || q).mimetype || '';

    if (!/image/.test(mime)) {
        return replyV1(\`mana foto nya?\`);
    }
let media = await conn.downloadAndSaveMediaMessage(quoted);
let directLink = String(await uploaden(media)).replace(/%2f/gi, '/');
const api = await fetchJson(\`https://api.baguss.xyz/api/edits/tobugil?image=\${directLink}\`)
const result= api.url
await conn.sendMessage(
        m.chat,
        {
            image: { url: result },
            caption: "Done."
        },
        { quoted: qtoko }
    );
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:totelanjang",
  commands: ["totelanjang"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
