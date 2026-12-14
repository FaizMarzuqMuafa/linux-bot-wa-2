import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "katailham":
{
const ilham = await fetchJson(\`https://raw.githubusercontent.com/Leoo7z/quotes/main/quotes-source/katailham.json\`)
      const katailham = await pickRandom(ilham)
      await replyV1(\`\${katailham}\`)
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:katailham",
  commands: ["katailham"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
