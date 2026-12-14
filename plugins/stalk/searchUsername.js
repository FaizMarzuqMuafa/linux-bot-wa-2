import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "search-username":
{
  if (!q) return replyV1("Usernamenya mana. Internet bukan cenayang.");

  const username = q.trim();

  const platforms = {
    Instagram: \`https://www.instagram.com/\${username}\`,
    TikTok: \`https://www.tiktok.com/@\${username}\`,
    Twitter: \`https://twitter.com/\${username}\`,
    GitHub: \`https://github.com/\${username}\`,
    Facebook: \`https://www.facebook.com/\${username}\`,
    YouTube: \`https://www.youtube.com/@\${username}\`,
    Reddit: \`https://www.reddit.com/user/\${username}\`,
    Telegram: \`https://t.me/\${username}\`,
  };

  let teks = \`🔍 *Username Search Result*\\nUsername: \${username}\\n\\n\`;

  for (const [name, url] of Object.entries(platforms)) {
    teks += \`• \${name}: \${url}\\n\`;
  }

  await replyV1(teks);
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:search-username",
  commands: ["search-username"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
