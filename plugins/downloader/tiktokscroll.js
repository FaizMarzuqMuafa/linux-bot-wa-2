import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import '../../library/tiktokScroll/runtime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tiktokscroll": {
const query = Array.isArray(args) ? args.join(' ').trim() : String(text || '').trim();
return globalThis.__XERYUU_TIKTOK_SCROLL_V1__.api.start(ctx, query);
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:tiktokscroll",
  commands: ["tiktokscroll"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
