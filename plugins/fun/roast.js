import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "roast":
{
    const targetJid = m.mentionedJid?.[0] || m.quoted?.sender || ''
    const cleanInput = String(text || '').replace(/@[1-9]\\d{4,15}/g, '').trim()
    const targetName = targetJid ? await getXeryuuMentionLabel(conn, targetJid, 'temanmu') : (cleanInput || pushname || 'Kamu')
    const result = funMenu.roast(targetName)
    if (targetJid) {
        const taggedResult = withXeryuuTargetMention(result, targetJid, '🔥 Untuk')
        return replyV1(taggedResult.text, { mentions: taggedResult.mentions, includeSenderMention: false })
    }
    return replyV1(result)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:roast",
  commands: ["roast"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
