import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "send":
{
if (!isCreator) return replyV1(mess.owner)
if (!m.isGroup) return replyV1("Fitur ini hanya untuk grup")
if (!m.quoted) return replyV1("Reply pesan yang ingin dispam\\nContoh .send 10")
if (!text) return replyV1("Contoh : .send 10")

let jumlah = parseInt(text)
if (isNaN(jumlah)) return replyV1("Masukkan angka")
if (jumlah > 20) return replyV1("Max spam 20")

let msg = m.quoted.message

for (let i = 0; i < jumlah; i++) {
await conn.relayMessage(m.chat, msg, {})
}

}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:send",
  commands: ["send"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
