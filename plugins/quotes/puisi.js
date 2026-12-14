import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "puisi":
{
const puis = await fetchJson(\`https://raw.githubusercontent.com/Leoo7z/quotes/main/quotes-source/puisi.json\`)
      const puisi = await pickRandom(puis)
      await replyV1(\`\${puisi}\`)
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:puisi",
  commands: ["puisi"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
