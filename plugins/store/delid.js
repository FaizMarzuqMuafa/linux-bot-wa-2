import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "delid":
{
    if (!isCreator) return replyV1(mess.owner);
    const file = path.join(__dirname, 'database', 'listid.json');
    let list = [];
    try { list = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
    if (!Array.isArray(list)) list = [];
    if (!text.trim()) return replyV1(\`Contoh: \${prefix}delid <ID atau nomor urut>\`);
    const input = String(text).trim();
    let next;
    if (/^\\d+$/.test(input) && Number(input) >= 1 && Number(input) <= list.length) next = list.filter((unused, index) => index !== Number(input) - 1);
    else next = list.filter(id => id !== input);
    if (next.length === list.length) return replyV1('⚠️ ID tidak ditemukan; tidak ada yang diubah.');
    fs.writeFileSync(file, JSON.stringify(next, null, 2));
    return replyV1(\`✅ ID dihapus. Total tersisa: \${next.length}.\`);
}
}`;

export default createLegacyCommandPlugin({
  name: "command:delid",
  commands: ["delid"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
