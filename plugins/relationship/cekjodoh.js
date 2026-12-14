import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cekjodoh":
{
              try {
                const memberJids = m.isGroup && Array.isArray(participants)
                  ? participants.flatMap(p => getParticipantJids(p)).filter(Boolean)
                  : []
                const unique = [...new Set(memberJids)]
                const tagged = Array.isArray(m.mentionedJid) ? m.mentionedJid.filter(Boolean) : []
                const requestedTarget = tagged[0] || m.quoted?.sender || ''
                const namedPair = funMenu.parsePairText(text)
                if (namedPair) {
                  return replyV1(funMenu.scoreCompatibility(namedPair[0], namedPair[1]).text)
                }
                if (tagged.length >= 2) {
                  const name1 = await getXeryuuMentionLabel(conn, tagged[0], 'Anggota')
                  const name2 = await getXeryuuMentionLabel(conn, tagged[1], 'Anggota')
                  return sendCompatibilityMentionReply(name1, name2, tagged[0], tagged[1])
                }
                if (!m.isGroup && requestedTarget) {
                  const name1 = pushname || await getXeryuuMentionLabel(conn, m.sender, 'Pengguna')
                  const name2 = await getXeryuuMentionLabel(conn, requestedTarget, 'Anggota')
                  return sendCompatibilityMentionReply(name1, name2, m.sender, requestedTarget)
                }
                if (unique.length < 2) return replyV1(\`Gunakan \${prefix}jodoh Nama 1|Nama 2 di chat pribadi, tag dua orang, atau jalankan \${prefix}cekjodoh di grup.\`)
                const target = unique.find(jid => requestedTarget && sameParticipantIdentity(jid, requestedTarget)) ||
                  unique.find(jid => sameParticipantIdentity(jid, m.sender)) || m.sender
                let candidates = unique.filter(jid => !sameParticipantIdentity(jid, target))
                if (!candidates.length) candidates = unique.filter(jid => !sameParticipantIdentity(jid, m.sender))
                if (!candidates.length) return replyV1('❌ Belum ada anggota lain untuk dipasangkan.')
                const partner = funMenu.pickRandom(candidates)
                const name1 = await getXeryuuMentionLabel(conn, target, 'Anggota')
                const name2 = await getXeryuuMentionLabel(conn, partner, 'Anggota')
                return sendCompatibilityMentionReply(name1, name2, target, partner)
              } catch (err) {
                console.error('[CEKJODOH]', err?.stack || err)
                return replyV1('❌ Cek jodoh gagal. Coba lagi sebentar, ya.')
              }
            }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cekjodoh",
  commands: ["cekjodoh"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
