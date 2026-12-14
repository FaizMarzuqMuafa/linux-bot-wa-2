import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "totalchat":
{
  if (!m.isGroup) return replyV1('Fitur ini hanya bisa digunakan di grup.');
  const stats = getTodayStats(m.chat)
  if (Object.keys(stats).length === 0) return replyV1('Belum ada data chat hari ini.')
  let teks = \`*Statistik Chat Hari Ini:*\\n\\n\`
  const sorted = Object.entries(stats).sort((a, b) => b[1] - a[1])
  let i = 1
  for (const [user, total] of sorted) {
    const name = conn.getName ? await conn.getName(user) : user.split('@')[0]
    teks += \`\${i++}. \${name} - \${total} chat\\n\`
  }
  await replyV1(teks)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:totalchat",
  commands: ["totalchat"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
