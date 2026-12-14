import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "motivasi":
{
  try {
    let res = await fetch('https://veloria-ui.vercel.app/random/motivasi');
    let data = await res.json();

    if (!data || !data.quotes) return replyV1("❌ Gagal mengambil quote.");

    let quote = \`📜 Motivasi Hari Ini\\n\\n"\${data.quotes}"\\n\\n📝 _XNALZNOTDEV_\`;

    conn.sendMessage(m.chat, {
      text: quote
    }, { quoted: m });

  } catch (e) {
    console.error(e);
    await replyV1("❌ Terjadi kesalahan saat mengambil data.");
  }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:motivasi",
  commands: ["motivasi"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
