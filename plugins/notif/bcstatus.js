import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "bcstatus":
{
    if (!isCreator) return replyV1(mess.owner)
    const state = global.broadcastState || {}
    const statusLabel = state.active
        ? (state.stopRequested
            ? '🟠 Sedang dihentikan'
            : state.status === 'waiting-connection'
                ? '🟡 Menunggu koneksi WhatsApp pulih'
                : state.status === 'rate-limited-wait'
                    ? '🟠 Menunggu cooldown rate-limit WhatsApp'
                    : '🟢 Sedang berjalan')
        : (state.status === 'stopped' ? '🛑 Dihentikan' : state.status === 'completed' ? '✅ Selesai' : state.status === 'failed' ? '❌ Gagal' : '⚪ Tidak aktif')
    return sendXeryuuImageReply(
        \`📊 STATUS BROADCAST\\n\\n\` +
        \`Status: \${statusLabel}\\n\` +
        \`📨 Terkirim: \${Number(state.sent || 0)}\\n\` +
        \`❌ Gagal: \${Number(state.failed || 0)}\\n\` +
        \`📍 Progres: \${Number(state.processed || 0)}/\${Number(state.targetCount || 0)} grup\\n\` +
        \`🚫 Blacklist dilewati: \${Number(state.skippedBlacklist || 0)}\\n\` +
        (state.currentJid ? \`🔄 Grup terakhir/proses: \${state.currentJid}\\n\` : '') +
        (state.lastError ? \`⚠️ Detail: \${String(state.lastError).slice(0, 240)}\\n\` : '') +
        \`\\nUntuk menghentikan proses: \${prefix}stopbroadcast\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:bcstatus",
  commands: ["bcstatus"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
