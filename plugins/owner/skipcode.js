import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `function extractId(url) {
    try {
        const parts = new URL(url).pathname.split('/').filter(Boolean);
        const id = parts.pop();
        return id || null;
    } catch (e) {
        return null;
    }
}
 switch (String(command || '').toLowerCase()) {
case "skipcode":
{
    try {
        let [link, type] = text.split(" ");
        if (!link.includes("github")) return replyV1(\`⚠️ Masukan Link Gits Code!
 \\\`--doc\\\` kirim pesan code pake document\`);

        const id = extractId(link)
        const getRaw = await (await axios.get(\`https://api.github.com/gists/\${id}\`)).data;
        const files = Object.values(getRaw?.files || []);

        for (let i = 0; files.length > 0 && i < files.length; i++) {
            const file = files[i]

            if (type?.endsWith("--doc")) {
                const buffer = Buffer.from(file.content, "utf-8")

                await conn.sendMessage(m.chat, {
                    document: buffer,
                    fileName: file.filename,
                    mimetype: file.type
                }, {
                    quoted: m
                })
            } else {
                await replyV1(file.content)
            };
        };

    } catch (e) {
        await replyV1("❌ Gomene Error Mungkin lu kebanyakan request");
        console.error(e);
    };
}
;
break
}`;

export default createLegacyCommandPlugin({
  name: "command:skipcode",
  commands: ["skipcode"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
