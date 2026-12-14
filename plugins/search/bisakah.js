import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "bisakah":
{
    const result = funMenu.questionAnswer(command, text)
    return result.error ? replyV1(result.error) : replyV1(result.text)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:bisakah",
  commands: ["bisakah"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
