import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "nokosdiag":
{
    if (!isCreator) return replyV1(mess.owner)
    try {
        if (!nokosService.getApiKey()) return replyV1('❌ API key Telekos kosong di settings.js. Isi TELEKOS_API_KEY.')
        const d = await nokosService.diagnoseConnection()
        const servers = d.servers.map(sv => \`• \${sv.name}: \${sv.maintenance ? 'maintenance' : sv.available ? 'aktif' : 'nonaktif'}\`).join('\\n') || '-'
        return replyV1(\`✅ Telekos API siap dipakai\\n\\n🔑 Key terbaca: *\${nokosService.maskedApiKey()}*\\n💰 Saldo Telekos: *Rp\${nokosService.money(d.balance)}*\\n🖥️ Server:\\n\${servers}\\n🌐 Base URL: *\${nokosService.baseUrl()}*\`)
    } catch (e) {
        return replyV1(\`❌ Cek Telekos gagal: \${e?.message || e}\`)
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:nokosdiag",
  commands: ["nokosdiag"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
