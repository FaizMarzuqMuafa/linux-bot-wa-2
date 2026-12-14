import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "legacy-toptv":
{
  const { downloadContentFromMessage } = (baileysModule.default ?? baileysModule)

  const type = Object.keys(m.message || {})[0]
  const context = m.message?.[type]?.contextInfo

  if (!context?.quotedMessage)
    return replyV1('Reply videonya dengan .toptv')

  const quoted = context.quotedMessage
  const qType = Object.keys(quoted)[0]

  if (qType !== 'videoMessage')
    return replyV1('Itu bukan video')

  const duration = quoted.videoMessage?.seconds || 0

  if (duration > 60)
    return replyV1(\`❌ Video terlalu panjang (\${duration} detik).
Maksimal 60 detik.\`)

  const stream = await downloadContentFromMessage(
    quoted.videoMessage,
    'video'
  )

  let buffer = Buffer.from([])
  for await (const chunk of stream) {
    buffer = Buffer.concat([buffer, chunk])
  }

  await conn.sendMessage(m.chat, {
    video: buffer,
    ptv: true
  }, { quoted: m })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:toptv",
  commands: ["legacy-toptv"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
