import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "dellist":
{

const raw = String(body || '').slice(String(cmd || '').length).replace(/^\\s+/, '')

const key = normalizeListKey(raw)
const mine = listResponList(m.sender)
if (!mine.length) return replyV1(\`Kamu belum punya list.\\nTambah dengan \${prefix}addlist produk | isi\`)
if (!key) return replyV1(\`Gunakan dengan cara: \${prefix}dellist produk\\n\\nContoh: \${prefix}dellist \${mine[0].key}\\n\\nList kamu:\\n\${mine.map(v => '• ' + v.key).join('\\n')}\`)
if (!delResponList(m.sender, key)) return replyV1(\`❌ List *\${key}* tidak ditemukan.\\n\\nList kamu:\\n\${mine.map(v => '• ' + v.key).join('\\n')}\`)
await replyV1(\`🗑️ Berhasil menghapus list *\${key}*\`)

}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:dellist",
  commands: ["dellist"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
