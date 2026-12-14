import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "updatelist":
{

const raw = String(body || '').slice(String(cmd || '').length).replace(/^\\s+/, '')

const pipe = raw.indexOf('|')
const usage = \`Gunakan dengan cara:\\n\${prefix}updatelist produk | isi baru\\n\\nContoh: \${prefix}updatelist amprem | am prem murah 4k/bulan\`
if (pipe < 1) return replyV1(usage)
const key = normalizeListKey(raw.slice(0, pipe))
const content = raw.slice(pipe + 1).trim()
if (!key) return replyV1(usage)
if (!isAlreadyResponList(m.sender, key)) return replyV1(\`❌ List *\${key}* tidak ditemukan.\\nTambah dulu dengan \${prefix}addlist \${key} | isi\`)
const hasImage = /image/.test(mime)
if (!content && !hasImage) return replyV1(usage)
if (content.length > 4000) return replyV1('❌ Isi list terlalu panjang (maksimal 4000 karakter).')
let imageUrl = '-'
if (hasImage) {
  let media
  try {
    media = await conn.downloadAndSaveMediaMessage(m.quoted ? quoted : m)
    imageUrl = await CatBox(media)
  } catch (err) {
    console.error('[UPDATELIST IMAGE]', err?.message || err)
    return replyV1('❌ Gagal mengunggah gambar. Coba lagi.')
  } finally {
    try { if (media && fs.existsSync(media)) fs.unlinkSync(media) } catch {}
  }
}
updateResponList(m.sender, key, content, imageUrl !== '-', imageUrl)
await replyV1(\`✅ Berhasil mengubah list *\${key}*\`)

}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:updatelist",
  commands: ["updatelist"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
