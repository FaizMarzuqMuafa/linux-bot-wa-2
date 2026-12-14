import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "accall":
{
    if (!m.isGroup) return replyV1(mess.group);

    const groupMetadata = await conn.groupMetadata(m.chat);
    if (!groupMetadata.joinApprovalMode) return replyV1('Fitur *Join Approval Mode* tidak aktif di grup ini.');

    const pendingList = await conn.groupRequestParticipantsList(m.chat);
    if (!pendingList || pendingList.length === 0) return replyV1('Gak ada member yang perlu di-ACC bos.');

    const jids = pendingList.map(v => v.jid);
    await conn.groupRequestParticipantsUpdate(m.chat, jids, 'approve');

    await replyV1(\`✅ Berhasil ACC *\${jids.length}* member.\`);
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:accall",
  commands: ["accall"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
