import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cekwaras":
{
  const targetJid = m.mentionedJid?.[0] || m.quoted?.sender || m.quoted?.participant || ''
  const cleanInput = String(text || '').replace(/@[1-9]\\d{4,15}/g, '').replace(/\\s+/g, ' ').trim()
  const nama = targetJid
    ? await getXeryuuMentionLabel(conn, targetJid, 'Anggota')
    : (cleanInput || m.pushName || 'Kamu')
  const komentar = [
    'Udah gila akut anjing inimah',
    'Waras kalo dikasi lonte doang anjing',
    'Waras kalo liat tobrut',
    'Waras dikit sisanya ga waras',
    'Cocok buat ditaro dilampu merah anjing',
    'Anjing gila bet ni orang, gakuat liatnya',
    'Gawaras anjing inimah, bawa aja ke rsj',
    'Jir waras banget, curigua pendukung prabowo'
  ]
  const kata = komentar[Math.floor(Math.random() * komentar.length)]
  const result = funMenu.scoreCheck('cekwaras', nama)
  if (targetJid) {
    const taggedResult = withXeryuuTargetMention(result, targetJid)
    return replyV1(taggedResult.text, { mentions: taggedResult.mentions, includeSenderMention: false })
  }
  await replyV1(result)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cekwaras",
  commands: ["cekwaras"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
