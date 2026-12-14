import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "attp":
{

const quo = args.length >= 1 ? args.join(" ") : m.quoted?.text || m.quoted?.caption || m.quoted?.description || null;
 if (!quo) return replyV1("masukan teksnya woii");

async function brat(text) {
 try {
 return await new Promise((resolve, reject) => {
 if(!text) return reject("missing text input");
 axios.get(\`https://anabot.my.id/api/maker/attp?text=\${text}&apikey=freeApikey\`, {
 params: {
 },
 responseType: "arraybuffer"
 }).then(res => {
 const image = Buffer.from(res.data);
 if(image.length <= 10240) return reject("failed generate brat");
 return resolve({
 success: true,
 image
 })
 })
 })
 } catch (e) {
 return {
 success: false,
 errors: e
 }
 delete conn.enhancer[sender];
 conn.sendMessage(m.chat, { react: { text: '✅', key: m.key }})
 }
}

const buf = await brat(quo);
await conn.sendImageAsSticker(m.chat, buf.image, m, { packname: "", author: "" })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:attp",
  commands: ["attp"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
