import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "topupdiag":
{
    if (!isCreator) return replyV1(mess.owner)
    try {
        const info = await topupService.diagnose()
        const balance = info?.balance ?? info?.saldo ?? 0
        const status = info?.status ?? 'OK'
        return replyV1(
            \`╭─〔 🔎 VIPAYMENT DIAGNOSTIC 〕\\n\` +
            \` Status : *\${String(status)}*\\n\` +
            \` Saldo  : *Rp\${topupService.formatMoney(balance)}*\\n\` +
            \`╰────────────────\\n\\n\` +
            \`Endpoint profile VIPayment berhasil diautentikasi.\`
        )
    } catch (e) {
        return replyV1(\`❌ VIPayment diagnostic gagal: \${e?.message || e}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:topupdiag",
  commands: ["topupdiag"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
