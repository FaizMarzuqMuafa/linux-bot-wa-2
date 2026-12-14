import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "lisproduk":
{
    if (!isCreator) return replyV1(mess.owner)

    if (!global.listProduk || global.listProduk.length === 0)
        return replyV1("⚠️ Belum ada daftar produk. Silakan set di setting.js dulu.")

    let teks = \`📋 *Daftar Produk Saat Ini:*\\n\\n\${global.listProduk.map((p, i) => \`\${i+1}. \${p}\`).join("\\n")}\`

    await conn.sendMessage(m.chat, { text: teks }, { quoted: qtext })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:lisproduk",
  commands: ["lisproduk"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
