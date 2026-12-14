import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "menebang":
{

      if (!global.db.erpg[m.sender].rpg) return replyV1(\`*Join RPG Terlebih Dahulu*\\n\\nketik _.joinrpg_\`)
      if (!global.db.erpg[m.sender].kapak) return replyV1('Kamu Tidak Memiliki Kapak, Silahkan Buat Terlebih Dahulu\\n\\nKetik _.craft_')
      if (global.db.erpg[m.sender].darahkapak < 1) return replyV1('☹️Kapak Kamu Rusak\\nRawat Dulu Alat Tebangmu\\n\\nKetik _.rawat_')
      if (global.db.erpg[m.sender].stamina < 1) return replyV1(\`Kamu Lemah, stamina kamu \${global.db.erpg[m.sender].stamina}%\\n\\nKetik _.heal_\`)
      let kayu = await randomNomor(0, 20)
      global.db.erpg[m.sender].kayu += kayu
      global.db.erpg[m.sender].darahkapak -= 20
      await replyV1(\`*🌳 MENEBANG POHON 🌳*

Item Yang Didapat:
  \${vircion} • Kayu: \${kayu} (Hasil Tebang)
  \${vircion} • Kapak: -20 Healthy (Digunakan)\`)
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:menebang",
  commands: ["menebang"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
