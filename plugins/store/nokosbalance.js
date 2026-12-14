import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "nokosbalance":
{
    if (!isCreator) return replyV1(mess.owner)
    try {
        const b = await nokosService.balance()
        return replyV1(\`💰 Saldo Telekos: *Rp\${nokosService.money(b.balance)}*\`)
    } catch (e) {
        return replyV1(\`❌ Gagal mengambil saldo Telekos: \${e?.message || e}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:nokosbalance",
  commands: ["nokosbalance"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
