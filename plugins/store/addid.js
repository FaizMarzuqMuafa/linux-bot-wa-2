import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "addid":
{
    if (!isCreator) return replyV1(mess.owner);
    const file = path.join(__dirname, 'database', 'listid.json');
    let list = [];
    try { list = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
    if (!Array.isArray(list)) list = [];
    const rawValue = String(text || '').trim();
    let value = rawValue || String(m.chat || '').trim();
    if (/^\\+?\\d{8,15}$/.test(value)) value = \`\${value.replace(/\\D/g, '')}@s.whatsapp.net\`;
    if (!/^(?:\\d{8,15}@s\\.whatsapp\\.net|\\d{8,15}@c\\.us|\\d{8,15}@lid|[0-9-]{5,}@g\\.us)$/.test(value)) {
        return replyV1(\`Format tidak dikenali. Gunakan \${prefix}addid tanpa teks untuk chat saat ini, atau masukkan nomor telepon / JID grup yang valid.\`);
    }
    if (list.includes(value)) return replyV1('⚠️ Tujuan tersebut sudah terdaftar.');
    list.push(value);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(list, null, 2));
    return replyV1(\`✅ ID tujuan ditambahkan. Total: \${list.length}.\`);
}
}`;

export default createLegacyCommandPlugin({
  name: "command:addid",
  commands: ["addid"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
