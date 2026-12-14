import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "hapusstatusgrup":
{
    if (!isCreator && (!m.isGroup || !isAdmins)) {
        return replyV1('❌ Fitur ini hanya untuk owner atau admin grup.');
    }

    const requestedGroup = String(text || '').trim();
    const targetGroup = requestedGroup || (m.isGroup ? m.chat : '');
    if (!targetGroup) {
        return replyV1(\`Contoh: \${prefix}delswgc 1203630xxxxxxxx@g.us\\nGunakan di dalam grup untuk menghapus status grup terakhir tanpa ID.\`);
    }
    if (!/^[^@\\s]+@g\\.us$/i.test(targetGroup)) {
        return replyV1('❌ ID grup tidak valid. Gunakan ID lengkap yang berakhiran @g.us.');
    }
    if (!isCreator && targetGroup !== m.chat) {
        return replyV1('❌ Admin hanya dapat menghapus status grup dari grup tempat command digunakan. Owner dapat menentukan ID grup lain.');
    }

    const records = loadGroupStatusRecords();
    let recordIndex = -1;
    for (let i = records.length - 1; i >= 0; i--) {
        if (records[i]?.groupJid === targetGroup && records[i]?.id) {
            recordIndex = i;
            break;
        }
    }
    if (recordIndex < 0) {
        return replyV1('ℹ️ Belum ada status grup yang tercatat untuk grup ini. Status yang dikirim sebelum fitur ini dipasang tidak bisa dihapus oleh bot melalui command ini.');
    }

    const record = records[recordIndex];
    const deleteKey = {
        remoteJid: record.remoteJid || record.groupJid,
        id: record.id,
        fromMe: true
    };
    if (record.participant) deleteKey.participant = record.participant;

    try {
        await conn.sendMessage(record.groupJid, { delete: deleteKey });
        records.splice(recordIndex, 1);
        fs.writeFileSync(GROUP_STATUS_STORE, JSON.stringify(records, null, 2));
        return replyV1(\`✅ Permintaan hapus status grup terakhir berhasil dikirim.\\nGrup: \${record.groupJid}\\nID status: \${record.id}\`);
    } catch (error) {
        console.error('[HAPUS SW GRUP ERROR]', error?.stack || error);
        return replyV1(\`❌ Gagal menghapus status grup. WhatsApp/Baileys mungkin tidak mengizinkan penghapusan untuk tipe status ini.\\nDetail: \${error?.message || error}\`);
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:hapusstatusgrup",
  commands: ["hapusstatusgrup"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
