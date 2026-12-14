import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "addlist":
{

const raw = String(body || '').slice(String(cmd || '').length).replace(/^\\s+/, '')

const pipe = raw.indexOf('|')
const usage = \`Gunakan dengan cara:\\n\${prefix}addlist produk | isi produk\\n\\nContoh:\\n\${prefix}addlist amprem | am prem murah\\n5k/tahun\\n10k = 2 tahun\`
if (pipe < 1) return replyV1(usage)
const key = normalizeListKey(raw.slice(0, pipe))
let content = raw.slice(pipe + 1).trim()
if (!key || key.includes('\\n')) return replyV1(usage)
if (key.length > 50) return replyV1('❌ Nama produk maksimal 50 karakter.')
const hasImage = /image/.test(mime)
if (!content && !hasImage) return replyV1(usage)
if (content.length > 4000) return replyV1('❌ Isi list terlalu panjang (maksimal 4000 karakter).')
if (isAlreadyResponList(m.sender, key)) return replyV1(\`❌ List *\${key}* sudah ada.\\nHapus dulu dengan \${prefix}dellist \${key} atau ubah dengan \${prefix}updatelist \${key} | isi baru\`)
if (listResponList(m.sender).length >= 50) return replyV1('❌ Batas maksimal 50 list per user tercapai. Hapus salah satu dengan .dellist')
let imageUrl = '-'
if (hasImage) {
  let media
  try {
    media = await conn.downloadAndSaveMediaMessage(m.quoted ? quoted : m)
    imageUrl = await CatBox(media)
  } catch (err) {
    console.error('[ADDLIST IMAGE]', err?.message || err)
    return replyV1('❌ Gagal mengunggah gambar. Coba lagi atau tambahkan list tanpa gambar.')
  } finally {
    try { if (media && fs.existsSync(media)) fs.unlinkSync(media) } catch {}
  }
}
addResponList(m.sender, key, content, imageUrl !== '-', imageUrl)
await replyV1(\`✅ Berhasil menambahkan list *\${key}*\\n\\nKetik *\${key}* atau \${prefix}list untuk melihat isinya.\\nHapus dengan \${prefix}dellist \${key}\`)

}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:addlist",
  commands: ["addlist"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
