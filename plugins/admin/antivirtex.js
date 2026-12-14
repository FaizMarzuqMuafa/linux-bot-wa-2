import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "antivirtex":
{
    if (!m.isGroup) return replyV1(mess.group)
    if (!isAdmins && !isCreator) return replyV1(mess.admin)

    const args = text.trim().toLowerCase()

    if (!['on', 'off'].includes(args)) {
        return replyV1(
\`🛡️ ANTI-VIRTEX

Status:
• ON  = mendeteksi & menghapus virtex
• OFF = menonaktifkan Anti-Virtex

Contoh:
.antivirtex on
.antivirtex off\`
        )
    }

    if (!db.groups[m.chat]) {
        db.groups[m.chat] = {}
    }

    db.groups[m.chat].antivirtex = args === 'on'

    return replyV1(
        args === 'on'
            ? \`🛡️ ANTI-VIRTEX AKTIF

Anti-Virtex berhasil diaktifkan untuk grup ini.\`
            : \`🛡️ ANTI-VIRTEX NONAKTIF

Anti-Virtex berhasil dinonaktifkan untuk grup ini.\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:antivirtex",
  commands: ["antivirtex"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
