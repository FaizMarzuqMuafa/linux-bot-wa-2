import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "buyonlu":
{
        if (!isCreator) return replyV1(mess.owner)
if (!text || !text.split("|")) return replyV1("ipvps|pwvps")
let vii = text.split("|")
if (vii.length < 2) return replyV1("ipvps|pwvps")
global.installtema = {
vps: vii[0],
pwvps: vii[1]
}
    let menu = \`
    𝙎𝙞𝙡𝙖𝙝𝙠𝙖𝙣 𝙋𝙞𝙡𝙞𝙝 𝙏𝙚𝙢𝙖 𝙔𝙖𝙣𝙜 𝙄𝙣𝙜𝙞𝙣 𝘼𝙣𝙙𝙖 𝙄𝙣𝙨𝙩𝙖𝙡𝙡
    𝙅𝙞𝙠𝙖 𝙄𝙣𝙜𝙞𝙣 𝙈𝙚𝙣𝙜𝙞𝙣𝙨𝙩??𝙡𝙡 𝙉𝙚𝙗𝙪𝙡𝙖 𝙄𝙣𝙨𝙩𝙖𝙡𝙡 𝘿𝙚𝙥𝙚𝙣𝙙 𝘿𝙪𝙡𝙪
    \`;
const MenuX = {
        interactiveMessage: {
            title: menu,
            footer: "XnalzNotDev Official",
            thumbnail: "https://files.catbox.moe/7ch0i4.jpg",
            nativeFlowMessage: {
                messageParamsJson: JSON.stringify({
                    limited_time_offer: {
                        text: "ItachiTerbaru",
                        url: "t.me/XnalzNotDev",
                        copy_code: "XnalzXalquiz",
                        expiration_time: Date.now() * 999
                    },
                    bottom_sheet: {
                        in_thread_buttons_limit: 2,
                        divider_indices: [1, 2, 3, 4, 5, 999],
                        list_title: "XnalzNotDev",
                        button_title: "𝙋𝙄𝙇𝙄𝙃 𝙏𝙃𝙀𝙈𝘼"
                    },
                    tap_target_configuration: {
                        title: "▸ X ◂",
                        description: "bomboclard",
                        canonical_url: "https://t.me/XnalzNotDev",
                        domain: "shop.example.com",
                        button_index: 0
                    }
                }),
                buttons: [
                    {
                        name: "single_select",
                        buttonParamsJson: JSON.stringify({ has_multiple_buttons: true })
                    },
                    {
                        name: "call_permission_request",
                        buttonParamsJson: JSON.stringify({ has_multiple_buttons: true })
                    },
                    {
                        name: "quick_reply",
                        buttonParamsJson: JSON.stringify({
                            display_text: "installtemaenigma",
                            id: \`\${prefix}installtemaenigma\`
                        })
                    },
                    {
                        name: "quick_reply",
                        buttonParamsJson: JSON.stringify({
                            display_text: "installtemanightcore",
                            id: \`\${prefix}installtemanightcore\`
                        })
                    },
                    {
                        name: "quick_reply",
                        buttonParamsJson: JSON.stringify({
                            display_text: "installtemastellar",
                            id: \`\${prefix}installtemastellar\`
                        })
                    },
                    {
                        name: "quick_reply",
                        buttonParamsJson: JSON.stringify({
                            display_text: "installtemabilling",
                            id: \`\${prefix}installtemabilling\`
                        })
                    },
                    {
                        name: "quick_reply",
                        buttonParamsJson: JSON.stringify({
                            display_text: "installtemanebula",
                            id: \`\${prefix}installtemanebula\`
                        })
                    },
                    {
                        name: "quick_reply",
                        buttonParamsJson: JSON.stringify({
                            display_text: "installdepend",
                            id: \`\${prefix}installdepend\`
                        })
                    },
                    {
                        name: "quick_reply",
                        buttonParamsJson: JSON.stringify({
                            display_text: "uninstallthema",
                            id: \`\${prefix}uninstallthema\`
            })
          }
        ]
      }
    }
  };

  await conn.sendMessage(m.chat, MenuX, { quoted: qpayment });
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:buyonlu",
  commands: ["buyonlu"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
