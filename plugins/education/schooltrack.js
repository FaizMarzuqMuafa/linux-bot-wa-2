import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "schooltrack":
{
    const raw = String(text || '').trim();
    if (!raw) return replyV1(
        \`🏫 SCHOOL TRACKER\\n\\n\` +
        \`Format: \${prefix}school-track nama sekolah | kota/provinsi\\n\` +
        \`Contoh: \${prefix}school-track SMAN 1 Jakarta | Jakarta\\n\` +
        \`Kamu juga bisa langsung mencari NPSN 8 digit.\`
    );
    const parts = raw.split('|').map(value => value.trim());
    const schoolQuery = parts[0];
    const regionQuery = parts.slice(1).join(' | ').trim();
    if (!schoolQuery || schoolQuery.length < 2) return replyV1('❌ Masukkan nama sekolah atau NPSN yang valid.');

    await conn.sendMessage(m.chat, { react: { text: '🔎', key: m.key } }).catch(() => {});
    try {
        const matches = await xeryuuExtras.searchSchools(schoolQuery, regionQuery);
        const list = matches.slice(0, 5).map((school, index) => {
            const lines = [
                \`\${index + 1}. \${school.name}\`,
                \`   NPSN: \${school.npsn || 'Tidak tersedia'}\`,
                \`   Jenjang/status: \${[school.shape, school.status].filter(Boolean).join(' • ') || 'Tidak tersedia'}\`,
                \`   Wilayah: \${[school.district, school.city, school.province].filter(Boolean).join(', ') || 'Tidak tersedia'}\`,
                \`   Alamat: \${school.address || 'Tidak tersedia'}\`
            ];
            if (school.accreditation) lines.push(\`   Akreditasi: \${school.accreditation}\`);
            if (school.phone) lines.push(\`   Telepon publik: \${school.phone}\`);
            if (school.email) lines.push(\`   Email publik: \${school.email}\`);
            if (Number.isFinite(school.latitude) && Number.isFinite(school.longitude)) {
                lines.push(\`   Maps: https://maps.google.com/?q=\${school.latitude},\${school.longitude}\`);
            }
            return lines.join('\\n');
        }).join('\\n\\n');
        return replyV1(
            \`🏫 HASIL SCHOOL TRACKER\\n\\n\${list}\\n\\n\` +
            \`Sumber data: \${matches[0]?.source || 'API data sekolah publik'}.\\n\` +
            \`Data dapat terlambat atau tidak lengkap; verifikasi melalui portal resmi Kemendikdasmen sebelum dipakai untuk keputusan penting.\`
        );
    } catch (error) {
        console.error('[SCHOOL TRACKER]', error?.message || error);
        return replyV1(
            \`⚠️ Pencarian sekolah belum berhasil.\\n\${String(error?.message || error).slice(0, 240)}\\n\\n\` +
            \`Coba kata kunci yang lebih singkat, tambahkan wilayah, atau gunakan NPSN 8 digit.\`
        );
    } finally {
        await conn.sendMessage(m.chat, { react: { text: '', key: m.key } }).catch(() => {});
    }
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:schooltrack",
  commands: ["schooltrack"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
