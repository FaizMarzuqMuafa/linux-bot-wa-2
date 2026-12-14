import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "skiplink":
{
    if (!text) return replyV1(\`Contoh : .skiplink https://sub4unlock.co/S9oU0\`);
    await replyV1('wett')
    try {
        let api = \`https://fgsi.koyeb.app/api/tools/skip/sub4unlock?apikey=APIKEY&url=\${encodeURIComponent(text)}\`;
        let { data: json } = await axios.get(api);

        if (!json.status || !json.data?.linkGo) {
            return replyV1('Lu masukin url apa tu woy 😂');
        }

        await replyV1(\`\${json.data.linkGo}\`);
    } catch (err) {
        await replyV1(\`Eror kak : \${err.message}\`)
    }
}
;
break
const fb = async (urlFesnuk) => {
    if (typeof urlFesnuk !== "string") throw Error(\`mana url nya\`)
    const r = await fetch("https://fdown.net/download.php", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ URLz: urlFesnuk })
    })
    if (!r.ok) {
        const txt = await r.text()
        throw Error(\`\${r.status} \${r.statusText} \${(txt || \`(respond body kosong)\`).substring(0, 100)}\`)
    }
    const html = await r.text()
    const hd = html.match(/id="hdlink" href="(.+?)" download/)?.[1]?.replaceAll("&amp;", "&")
    const sd = html.match(/id="sdlink" href="(.+?)" download/)?.[1]?.replaceAll("&amp;", "&")
    if (!hd && !sd) throw Error(\`tidak ada video yang bisa di download\`)
    return { hd, sd }
}
}`;

export default createLegacyCommandPlugin({
  name: "command:skiplink",
  commands: ["skiplink"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
