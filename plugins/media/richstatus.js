import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "richstatus":
{
    const base = publicApiBase()
    if (!base) {
        return replyV1(
            \`╭─〔 🔎 RICH API STATUS 〕\\n\` +
            \` Status : *BELUM DIKONFIGURASI*\\n\` +
            \` Port   : *\${global.richApiConfig?.port || 3001}*\\n\` +
            \`╰────────────────\\n\\n\` +
            \`Isi *global.richApiConfig.publicUrl* atau *global.richApiUrl* di settings.js dengan URL HTTPS yang bisa diakses dari internet.\\n\` +
            \`Contoh: *https://rich.domainmu.tld:3001*\\n\\n\` +
            \`Setelah itu restart bot dan cek \${prefix}richstatus lagi.\`
        )
    }
    try {
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), 7000)
        const response = await fetch(\`\${base}/api/rich/health\`, { signal: controller.signal })
        clearTimeout(timer)
        const data = await response.json().catch(() => ({}))
        return replyV1(
            \`╭─〔 🔎 RICH API STATUS 〕\\n\` +
            \` URL    : *\${base}*\\n\` +
            \` HTTP   : *\${response.status}*\\n\` +
            \` Status : *\${data?.ok ? 'ONLINE ✅' : 'ERROR ❌'}*\\n\` +
            \`╰────────────────\`
        )
    } catch (e) {
        return replyV1(\`❌ Rich API tidak dapat diakses dari bot.\\nURL: *\${base}*\\nError: *\${e?.message || e}*\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:richstatus",
  commands: ["richstatus"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
