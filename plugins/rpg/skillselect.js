import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "skillselect":
{

      if (!global.db.erpg[m.sender].rpg) return replyV1(\`*Join RPG Terlebih Dahulu*\\n\\nketik _.joinrpg_\`)
      const user = global.db.erpg[m.sender].skillselect
      const skill = ["swordmaster", "necromancer", "witch", "Archer", "magicswordmaster", "thief", "shadow"]
      const skil = text.trim().toLowerCase()
      if (!skill.includes(skil)) return replyV1(\`Select skill yang ingin kamu gunakan.

\${skill.map(skil => \`› \${skil}\`).join('\\n')}.

Example: \${command} necromancer

*Note!! :*
Kamu hanya bisa memilih skill 1x selebihnya
tidak akan bisa memilih/ganti lagi\`)
      if (!user || !user.skill) {
        global.db.erpg[m.sender].skillselect = skil
        await replyV1(\`Anda telah memilih Skill \${skil}\`)
      } else {
        await replyV1(\`Anda Sudah Punya skill \${user.skill}. Tidak bisa diganti\`)
      }
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:skillselect",
  commands: ["skillselect"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
