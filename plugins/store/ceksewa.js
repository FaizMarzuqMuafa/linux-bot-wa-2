import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ceksewa":
{
    const target = isOwner && args[0] ? args[0] : m.sender
    const rental = storeService.getRental(target)
    if (!rental) return replyV1('❌ Data sewa aktif tidak ditemukan.')
    const remaining = Math.max(0, rental.expiresAt - Date.now())
    const days = Math.floor(remaining / 86400000)
    const hours = Math.floor((remaining % 86400000) / 3600000)
    return replyV1(
        \`╭─〔 ⏳ STATUS SEWA 〕\\n\` +
        \` 🆔 Sewa    : *\${rental.id}*\\n\` +
        \` 📦 Produk  : *\${rental.productName}*\\n\` +
        \` ▶️ Mulai   : *\${new Date(rental.startAt).toLocaleString('id-ID')}*\\n\` +
        \` ⏰ Expired : *\${new Date(rental.expiresAt).toLocaleString('id-ID')}*\\n\` +
        \` ⌛ Sisa    : *\${days} hari \${hours} jam*\\n\` +
        \`╰────────────────\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ceksewa",
  commands: ["ceksewa"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
