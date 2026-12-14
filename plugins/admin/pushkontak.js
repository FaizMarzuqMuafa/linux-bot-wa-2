import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "pushkontak":
{
if (!isOwner) return replyV1(mess.owner)
if (!text) return replyV1(example("pesannya"))
const meta = await conn.groupFetchAllParticipating()
let dom = await Object.keys(meta)
global.textpushkontak = text
let list = []
for (let i of dom) {
await list.push({
title: meta[i].subject,
id: \`.respushkontak \${i}\`,
description: \`\${meta[i].participants.length} Member\`
})
}
return conn.sendMessage(m.chat, {
  buttons: [
    {
    buttonId: 'action',
    buttonText: { displayText: 'ini pesan interactiveMeta' },
    type: 4,
    nativeFlowInfo: {
        name: 'single_select',
        paramsJson: JSON.stringify({
          title: 'Pilih Grup',
          sections: [
            {
              title: 'List Grup Chat',
              rows: [...list]
            }
          ]
        })
      }
      }
  ],
  footer: \`© 2025 \${botname}\`,
  headerType: 1,
  viewOnce: true,
  text: "Pilih Target Grup Pushkontak\\n",
  contextInfo: {
   isForwarded: true,
   mentionedJid: [m.sender, global.owner+"@s.whatsapp.net"],
  },
}, {quoted: m})
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:pushkontak",
  commands: ["pushkontak"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
