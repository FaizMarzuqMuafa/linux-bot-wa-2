import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "enchtml":
{
if (!m.quoted) return replyV1("Reply file HTML")

let media = await m.quoted.download()
let html = media.toString()

let enc = Buffer.from(html).toString("base64")

let hasil = \`<script>
document.write(atob("\${enc}"))
</script>\`

await conn.sendMessage(m.chat, {
document: Buffer.from(hasil),
mimetype: "text/html",
fileName: "enc.html"
}, { quoted: m })

}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:enchtml",
  commands: ["enchtml"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
