import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "stopbc":
{
    if (!isCreator) return replyV1(mess.owner)
    const state = global.broadcastState
    if (!state?.active) {
        return sendXeryuuImageReply('ℹ️ Tidak ada broadcast yang sedang berjalan saat ini.')
    }
    state.stopRequested = true
    state.status = 'stopping'
    return sendXeryuuImageReply(
        \`🛑 PERMINTAAN STOP BROADCAST DITERIMA\\n\\n\` +
        \`📨 Terkirim: \${Number(state.sent || 0)}\\n\` +
        \`❌ Gagal: \${Number(state.failed || 0)}\\n\` +
        \`📊 Progres: \${Number(state.processed || 0)}/\${Number(state.targetCount || 0)} grup\\n\\n\` +
        \`Broadcast akan berhenti setelah pengiriman yang sedang berlangsung selesai. Tidak perlu restart panel.\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:stopbc",
  commands: ["stopbc"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
