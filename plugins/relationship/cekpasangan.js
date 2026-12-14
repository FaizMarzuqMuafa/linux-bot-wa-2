import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cekpasangan":
{
    const relations = global.db.funRelations || (global.db.funRelations = {})
    const proposals = global.db.funProposals || (global.db.funProposals = {})
    const normalize = jid => String(jid || '').replace(/:\\d+(?=@)/, '')
    const targetJid = normalize(m.mentionedJid?.[0] || m.quoted?.sender || '')
    const me = normalize(m.sender)
    if (command === 'jadian') {
        if (!targetJid) return replyV1(\`Tag/reply orang yang mau kamu ajak jadian.\\nContoh: \${prefix}jadian @628xxxx\`)
        if (targetJid === me) return replyV1('❌ Tidak bisa jadian dengan diri sendiri 😭')
        proposals[targetJid] = { from: me, at: Date.now() }
        saveDB(global.db)
        return replyV1(\`💌 @\${me.split('@')[0]} mengajak @\${targetJid.split('@')[0]} jadian.\\n\\nBalas \${prefix}terima atau \${prefix}tolak.\`, { mentions: [me, targetJid] })
    }
    if (command === 'terima') {
        const proposal = proposals[me]
        if (!proposal) return replyV1(\`❌ Tidak ada ajakan jadian untuk kamu.\`)
        relations[me] = proposal.from
        relations[proposal.from] = me
        delete proposals[me]
        saveDB(global.db)
        return replyV1(\`💞 @\${me.split('@')[0]} dan @\${proposal.from.split('@')[0]} resmi jadian!\`, { mentions: [me, proposal.from] })
    }
    if (command === 'tolak') {
        const proposal = proposals[me]
        if (!proposal) return replyV1('❌ Tidak ada ajakan jadian yang pending.')
        delete proposals[me]
        saveDB(global.db)
        return replyV1(\`💔 Ajakan dari @\${proposal.from.split('@')[0]} ditolak.\`, { mentions: [proposal.from] })
    }
    if (command === 'putus') {
        const partner = relations[me]
        if (!partner) return replyV1('❌ Kamu belum punya pasangan di bot.')
        delete relations[me]
        delete relations[partner]
        saveDB(global.db)
        return replyV1(\`💔 @\${me.split('@')[0]} dan @\${partner.split('@')[0]} resmi putus.\`, { mentions: [me, partner] })
    }
    if (command === 'cekpasangan') {
        const textPair = funMenu.parsePairText(text)
        if (textPair) return replyV1(funMenu.scoreCompatibility(textPair[0], textPair[1]).text)
        const tagged = Array.isArray(m.mentionedJid) ? m.mentionedJid.filter(Boolean) : []
        const pairJids = tagged.length >= 2
            ? tagged.slice(0, 2).map(normalize)
            : tagged.length === 1 || m.quoted?.sender
                ? [me, normalize(tagged[0] || m.quoted.sender)]
                : null
        if (pairJids && pairJids.length >= 2 && pairJids[0] !== pairJids[1]) {
            const name1 = await getXeryuuMentionLabel(conn, pairJids[0], 'Anggota')
            const name2 = await getXeryuuMentionLabel(conn, pairJids[1], 'Anggota')
            return sendCompatibilityMentionReply(name1, name2, pairJids[0], pairJids[1])
        }
        const partnerJid = relations[me]
        if (partnerJid) {
            const name1 = await getXeryuuMentionLabel(conn, me, 'Anggota')
            const name2 = await getXeryuuMentionLabel(conn, partnerJid, 'Anggota')
            return sendCompatibilityMentionReply(name1, name2, me, partnerJid)
        }
        if (m.isGroup && Array.isArray(participants)) {
            const memberJids = [...new Set(participants.flatMap(p => getParticipantJids(p)).filter(Boolean))]
            const candidates = memberJids.filter(jid => !sameParticipantIdentity(jid, me))
            if (candidates.length) {
                const chosen = funMenu.pickRandom(candidates)
                const name1 = await getXeryuuMentionLabel(conn, me, 'Anggota')
                const name2 = await getXeryuuMentionLabel(conn, chosen, 'Anggota')
                return sendCompatibilityMentionReply(name1, name2, me, chosen)
            }
        }
        return replyV1(\`Cara pakai: \${prefix}cekpasangan @orang1 @orang2\\nAtau: \${prefix}cekpasangan Nama 1|Nama 2\`)
    }
    const partner = relations[me]
    if (!partner) return replyV1(\`💔 @\${me.split('@')[0]} masih jomblo.\`, { mentions: [me] })
    return replyV1(\`💘 Pasangan kamu: @\${partner.split('@')[0]}\`, { mentions: [partner] })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cekpasangan",
  commands: ["cekpasangan"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
