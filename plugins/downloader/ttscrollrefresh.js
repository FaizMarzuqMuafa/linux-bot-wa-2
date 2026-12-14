import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import '../../library/tiktokScroll/runtime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ttscrollrefresh": {
return globalThis.__XERYUU_TIKTOK_SCROLL_V1__.api.refresh(ctx);
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ttscrollrefresh",
  commands: ["ttscrollrefresh"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
