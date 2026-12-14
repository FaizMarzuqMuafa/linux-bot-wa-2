import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "menucategories2":
{
    return sendXeryuuCategoryPicker(2)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:menucategories2",
  commands: ["menucategories2"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
