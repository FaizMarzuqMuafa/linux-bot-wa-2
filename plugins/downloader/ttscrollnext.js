import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import '../../library/tiktokScroll/runtime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "ttscrollnext": {
return globalThis.__XERYUU_TIKTOK_SCROLL_V1__.api.next(ctx);
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:ttscrollnext",
  commands: ["ttscrollnext"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
