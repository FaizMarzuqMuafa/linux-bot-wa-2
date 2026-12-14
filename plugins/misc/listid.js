import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "listid":
{
    if (!isCreator) return replyV1(mess.owner);
    const file = path.join(__dirname, 'database', 'listid.json');
    let list = [];
    try { list = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
    if (!Array.isArray(list) || !list.length) return replyV1('📭 Belum ada ID tujuan yang terdaftar.');
    const lines = [];
    for (let index = 0; index < Math.min(list.length, 50); index++) {
        const jid = String(list[index] || '');
        let label = 'Chat tersimpan';
        try {
            if (jid.endsWith('@g.us')) label = (await conn.groupMetadata(jid)).subject || 'Grup tanpa nama';
            else label = await conn.getName(jid) || 'Kontak tanpa nama';
        } catch {}
        lines.push(\`\${index + 1}. \${String(label).replace(/[\\r\\n\`]/g, ' ').slice(0, 80)}\`);
    }
    return replyV1(\`📋 DAFTAR ID TUJUAN (\${list.length})\\n\\n\${lines.join('\\n')}\\n\\nID teknis tidak ditampilkan agar daftar lebih mudah dibaca. Gunakan nomor urut pada \${prefix}delid untuk menghapus.\`);
}
}`;

export default createLegacyCommandPlugin({
  name: "command:listid",
  commands: ["listid"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
