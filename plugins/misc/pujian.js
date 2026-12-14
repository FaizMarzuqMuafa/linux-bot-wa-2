import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "pujian":
{
    const targetJid = m.mentionedJid?.[0] || m.quoted?.sender || ''
    const cleanInput = String(text || '').replace(/@[1-9]\\d{4,15}/g, '').trim()
    const targetName = targetJid ? await getXeryuuMentionLabel(conn, targetJid, 'temanmu') : (cleanInput || pushname || 'Kamu')
    const result = funMenu.compliment(targetName)
    if (targetJid) {
        const taggedResult = withXeryuuTargetMention(result, targetJid, '💌 Untuk')
        return replyV1(taggedResult.text, { mentions: taggedResult.mentions, includeSenderMention: false })
    }
    return replyV1(result)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:pujian",
  commands: ["pujian"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
