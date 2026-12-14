import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cpcancelproof":
{
    if (m.isGroup) return replyV1('🔒 Sesi bukti convert pulsa hanya dapat dikelola melalui chat pribadi bot.')
    const session = convertPulsaSessionForCurrentUser()
    if (!session || session.step !== 'proof_upload') return replyV1('Tidak ada sesi pengiriman bukti yang aktif. Transaksi PesanJasa tidak diubah.')
    const returnStep = String(session.proofReturnStep || '')
    if (returnStep) saveConvertPulsaSession({ step: returnStep, proofRef: '', proofReturnStep: '' })
    else convertPulsaService.clearSession('whatsapp', m.sender)
    return replyV1('✅ Pengiriman bukti dibatalkan. Tidak ada file yang diteruskan dan status transaksi PesanJasa tidak diubah.')
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cpcancelproof",
  commands: ["cpcancelproof"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
