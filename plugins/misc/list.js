import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "list":
{

const mine = listResponList(m.sender)
if (!mine.length) return replyV1(\`Kamu belum punya list.\\n\\nTambah dengan:\\n\${prefix}addlist produk | isi produk\\n\\nContoh:\\n\${prefix}addlist amprem | am prem murah\\n5k/tahun\`)
const botName = (typeof name !== 'undefined' && name) ? name : 'Xeryuu-MD'
const shown = mine.slice(0, 50)
const rows = shown.map(v => ({
  header: 'List Produk',
  title: v.key.toUpperCase().slice(0, 24),
  description: String(v.response || '').split('\\n')[0].slice(0, 72) || 'Tekan untuk melihat isi',
  id: v.key
}))
const sections = []
for (let i = 0; i < rows.length; i += 10) {
  sections.push({ title: \`\${botName} (\${Math.floor(i / 10) + 1})\`, rows: rows.slice(i, i + 10) })
}
try {
  const msg = generateWAMessageFromContent(m.chat, {
    viewOnceMessage: {
      message: {
        messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
        interactiveMessage: proto.Message.InteractiveMessage.create({
          body: proto.Message.InteractiveMessage.Body.create({
            text: \`Halo \${pushname}, berikut list produk kamu (\${mine.length}).\\nTekan tombol di bawah lalu pilih produk, atau ketik nama produknya langsung.\`
          }),
          footer: proto.Message.InteractiveMessage.Footer.create({ text: botName }),
          header: proto.Message.InteractiveMessage.Header.create({
            title: 'LIST PRODUK',
            subtitle: botName,
            hasMediaAttachment: false
          }),
          nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
            buttons: [{
              name: 'single_select',
              buttonParamsJson: JSON.stringify({ title: 'Pilih Produk', sections })
            }]
          }),
          contextInfo: { mentionedJid: [m.sender] }
        })
      }
    }
  }, { quoted: qtoko })
  await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id })
} catch (err) {
  console.error('[LIST BUTTON]', err?.message || err)
  await replyV1(\`📋 *LIST PRODUK KAMU*\\n\\n\${shown.map((v, i) => \`\${i + 1}. \${v.key}\`).join('\\n')}\\n\\nKetik nama produknya untuk melihat isinya.\`)
}

}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:list",
  commands: ["list"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
