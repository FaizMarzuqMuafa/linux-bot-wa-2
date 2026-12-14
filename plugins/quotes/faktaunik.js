import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "faktaunik":
{
      return replyV1(funMenu.fact())
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:faktaunik",
  commands: ["faktaunik"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
