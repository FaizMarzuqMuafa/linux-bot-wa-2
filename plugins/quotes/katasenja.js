import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "katasenja":
{
const senja = await fetchJson(\`https://raw.githubusercontent.com/Leoo7z/quotes/main/quotes-source/katasenja.json\`)
      const katasenja = await pickRandom(senja)
      await replyV1(\`\${katasenja}\`)
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:katasenja",
  commands: ["katasenja"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
