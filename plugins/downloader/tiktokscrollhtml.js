import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import '../../library/richTiktokScroll.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tiktokscrollhtml": {
const query = Array.isArray(args) ? args.join(' ').trim() : String(text || '').trim();
try {
  return await globalThis.__XERYUU_RICH_TIKTOK_SCROLL_V18__.start(ctx, query);
} catch (error) {
  const message = String(error?.message || error).replace(/[\\r\\n]+/g, ' ').slice(0, 220);
  await replyV1('❌ TikTok Rich HTML gagal dibuka: ' + message + '\\nCadangan chat: ' + prefix + 'tiktokscroll');
  return true;
}
}
break
}`;

export default createLegacyCommandPlugin({
  name: 'command:tiktokscrollhtml',
  commands: ['tiktokscrollhtml'],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
