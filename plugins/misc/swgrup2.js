import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "swgrup2":
{
    if (!isCreator && !isAdmins) return replyV1(mess.admin);

    const rawInput = String(text || '').trim();
    if (!rawInput) {
        return replyV1(\`Contoh penggunaan:\\n.swgrup2 1203630xxxxxxxx@g.us Halo semua\\n\\nUntuk media, reply gambar/video/audio lalu sertakan ID grup tujuan.\`);
    }

    const [idgc, ...captionParts] = rawInput.split(/\\s+/);
    const caption = captionParts.join(' ').trim();
    if (!/^[^@\\s]+@g\\.us$/i.test(idgc || '')) {
        return replyV1('❌ ID grup tidak valid. Gunakan format lengkap yang berakhiran @g.us.');
    }

    const quoted = m.quoted || m;
    const mediaObject = quoted.msg || quoted;
    const mimeType = String(mediaObject.mimetype || quoted.mimetype || '').toLowerCase();
    const finalCaption = caption || (m.quoted ? String(quoted.caption || quoted.text || '').trim() : '');

    try {
        let targetMetadata;
        try {
            targetMetadata = await getGroupMetadata(conn, idgc);
        } catch (error) {
            return replyV1(\`❌ Bot tidak dapat mengakses grup tujuan. Periksa ID dan pastikan bot sudah bergabung.\\nDetail: \${error?.message || error}\`);
        }
        if (!targetMetadata) {
            return replyV1('❌ Metadata grup tujuan tidak tersedia. Coba lagi sebentar atau pastikan bot sudah bergabung.');
        }
        const targetParticipants = Array.isArray(targetMetadata?.participants) ? targetMetadata.participants : [];
        const botIds = [conn.user?.id, conn.user?.lid, botNumber].filter(Boolean);
        const targetBotParticipant = targetParticipants.find(participant =>
            getParticipantJids(participant).some(id => botIds.some(botJid => sameParticipantIdentity(id, botJid)))
        );
        if (!targetBotParticipant) {
            return replyV1('❌ Bot belum terdeteksi sebagai anggota grup tujuan. Masukkan bot ke grup tersebut terlebih dahulu.');
        }

        if (!isCreator) {
            const targetSender = targetParticipants.find(participant => participantMatchesMessage(participant, m));
            if (targetSender?.admin !== 'admin' && targetSender?.admin !== 'superadmin') {
                return replyV1('❌ Kamu harus menjadi admin pada grup tujuan untuk mengirim status ke sana.');
            }
        }

        let payload;
        if (/^image\\//i.test(mimeType)) {
            const buffer = await quoted.download();
            if (!Buffer.isBuffer(buffer) || !buffer.length) throw new Error('Gambar kosong atau gagal diunduh.');
            payload = { groupStatusMessage: { image: buffer, caption: finalCaption } };
        } else if (/^video\\//i.test(mimeType)) {
            const buffer = await quoted.download();
            if (!Buffer.isBuffer(buffer) || !buffer.length) throw new Error('Video kosong atau gagal diunduh.');
            payload = { groupStatusMessage: { video: buffer, caption: finalCaption } };
        } else if (/^audio\\//i.test(mimeType)) {
            const buffer = await quoted.download();
            if (!Buffer.isBuffer(buffer) || !buffer.length) throw new Error('Audio kosong atau gagal diunduh.');
            payload = { groupStatusMessage: { audio: buffer } };
        } else if (finalCaption) {
            payload = { groupStatusMessage: { text: finalCaption } };
        } else {
            return replyV1(\`❌ Reply gambar/video/audio atau masukkan teks status.\\nContoh: .swgrup2 \${idgc} Halo semua\`);
        }

        const sentStatus = await conn.sendMessage(idgc, payload);
        if (!storeGroupStatusRecord(idgc, sentStatus?.key, 'swgrup2')) {
            console.warn('[SWGRUP2] Status terkirim tetapi key status tidak tersimpan untuk fitur hapus.');
        }
        try {
            await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
        } catch {}
        return replyV1(\`✅ Status grup berhasil dikirim ke \${targetMetadata?.subject || idgc}.\`);
    } catch (error) {
        console.error('[SWGRUP2/SWGC2 ERROR]', error?.stack || error);
        return replyV1(\`❌ Gagal mengirim status grup.\\nDetail: \${error?.message || error}\`);
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:swgrup2",
  commands: ["swgrup2"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
