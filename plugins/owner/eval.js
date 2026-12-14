import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "eval":
{
    if (!isCreator) return replyV1(mess.owner)
    if (!text) return replyV1(\`Contoh: \${prefix + command} 2 + 2\`)
    try {
        let result = await eval(text)

        if (typeof result !== 'string') {
            result = (utilModule.default ?? utilModule).inspect(result, {
                depth: 5
            })
        }
        await replyV1(result)
    } catch (err) {
        await replyV1(String(err))
    }
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:eval",
  commands: ["eval"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
