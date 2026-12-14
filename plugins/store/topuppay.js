import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import nokosWa from '../../library/nokosWa.js';
globalThis.__xeryuuNokosWa = nokosWa;

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "topuppay":
{
    const env = { conn, m, prefix, replyV1, sendWaListMenu, isCreator, pushname, mess, notifyOwner: notifyWaPurchaseOwner }
    const mode = String(args[0] || '').toLowerCase()
    const token = String(args[1] || '').toUpperCase()
    if (!token || !['balance', 'qris'].includes(mode)) return replyV1(\`Format: \${prefix}topuppay balance <token>\`)
    if (mode === 'balance') return await globalThis.__xeryuuNokosWa.buyByToken(env, token, 'TOPUP')
    return replyV1(\`ℹ️ Pembayaran QRIS untuk top up sudah tidak dipakai. Pembelian langsung memakai saldo bot.\n\nLanjutkan: \${prefix}topuppay balance \${token}\nIsi saldo: \${prefix}deposit\`)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:topuppay",
  commands: ["topuppay"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
