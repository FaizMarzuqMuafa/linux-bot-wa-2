import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import nokosWa from '../../library/nokosWa.js';
globalThis.__xeryuuNokosWa = nokosWa;

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "nokospayqris":
{
    return replyV1(\`ℹ️ Pembayaran QRIS untuk pembelian sudah tidak dipakai. Pembelian NOKOS/Top Up langsung memakai saldo bot.\n\nKetik \${prefix}nokos untuk memilih nomor, atau \${prefix}deposit untuk mengisi saldo.\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:nokospayqris",
  commands: ["nokospayqris"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
