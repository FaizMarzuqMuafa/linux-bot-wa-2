import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "gamewallpaper":
{

await replyV1("Loading 🔁")
      const heyy = await fetchImageCategory(command)
      let yeha = heyy[Math.floor(Math.random() * heyy.length)]
      sock.sendMessage(m.chat, {
        image: {
          url: yeha
        },
        caption: "",
        viewOnce: true,
        contextInfo: {
isForwarded: false,
forwardingScore: 9999,
  },
      }, {
        quoted: qtoko
      })
    }
break
}`;

export default createLegacyCommandPlugin({
  name: "command:gamewallpaper",
  commands: ["gamewallpaper"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
