import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ceklesbi":
{
              const targetJid = m.mentionedJid?.[0] || m.quoted?.sender || ''
              const cleanInput = String(text || '').replace(/@[1-9]\\d{4,15}/g, '').replace(/\\s+/g, ' ').trim()
              const subject = targetJid ? await getXeryuuMentionLabel(conn, targetJid, 'Anggota') : (cleanInput || pushname || 'Kamu')
              const result = funMenu.scoreCheck(command, subject)
              if (targetJid) {
                const taggedResult = withXeryuuTargetMention(result, targetJid)
                return replyV1(taggedResult.text, { mentions: taggedResult.mentions, includeSenderMention: false })
              }
              return replyV1(result)
            }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ceklesbi",
  commands: ["ceklesbi"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
