import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cekskill":
{

      if (!global.db.erpg[m.sender].rpg) return replyV1(\`*Join RPG Terlebih Dahulu*\\n\\nketik _.joinrpg_\`)
      await replyV1(\`\${global.db.erpg[m.sender].skillselect ? \`Skill kamu : \${global.db.erpg[m.sender].skillselect}\` : 'Kamu Belum Memiliki Skill'}\`)
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cekskill",
  commands: ["cekskill"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
