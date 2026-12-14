import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "copy":
{
    if (!m.isGroup) return replyV1("Command ini cuma bisa dipakai di grup 👥");

    if (!quoted || !quoted.sender) return replyV1("Reply pesan orang yang ingin di-copy nomornya!");

    let nomor = quoted.sender.split('@')[0];

    let teks = \`🟢 Nomor User\\n╰┈➤ *\${nomor}*\`;

    let msgii = await generateWAMessageFromContent(
        m.chat,
        {
            viewOnceMessageV2Extension: {
                message: {
                    interactiveMessage: proto.Message.InteractiveMessage.create({
                        body: proto.Message.InteractiveMessage.Body.create({
                            text: teks
                        }),
                        nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
                            buttons: [
                                {
                                    "name": "cta_copy",
                                    "buttonParamsJson": \`{
                                        "display_text":"SALIN NOMOR",
                                        "id":"copy_number",
                                        "copy_code":"\${nomor}"
                                    }\`
                                },
                                {
                                    "name": "cta_url",
                                    "buttonParamsJson": \`{
                                        "display_text":"CHAT NOMOR",
                                        "url":"https://wa.me/\${nomor}"
                                    }\`
                                }
                            ]
                        })
                    })
                }
            }
        },
        { userJid: m.sender, quoted: m }
    );

    await conn.relayMessage(m.chat, msgii.message, { messageId: msgii.key.id });
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:copy",
  commands: ["copy"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
