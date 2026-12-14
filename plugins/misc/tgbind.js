import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tgbind":
{
    const code = String(args[0] || '').trim()
    if (!code) return replyV1(\`Contoh: \${prefix}tgbind ABC123\`)
    try {
        const result = telegramService.verifyBindCode(code, m.sender)
        if (!result.ok) return replyV1(\`❌ \${result.error}\`)
        return replyV1(\`✅ *TELEGRAM BERHASIL TERHUBUNG*\\n\\nAkun WhatsApp ini sekarang terhubung ke Telegram.\\nBuka bot Telegram Xeryuu lalu gunakan /saldo atau /profile.\`)
    } catch (e) {
        return replyV1(\`❌ Gagal menghubungkan Telegram: \${e?.message || e}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:tgbind",
  commands: ["tgbind"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
