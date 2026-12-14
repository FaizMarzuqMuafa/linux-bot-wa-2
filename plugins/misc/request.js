import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "request":
{
    let teks = \`*\${greeting()}* \${pushname}, Perkenalkan saya adalah bot WhatsApp
yang diciptakan oleh *XnalzNotDev*, tujuannya untuk membantu berbagai
kebutuhan seperti tools, group
management, dan fitur lainnya.

Bot ini hadir bukan hanya untuk menjawab perintahmu, tapi juga menemani aktivitas chatmu,
memberikan hiburan, dan membantu berbagai kebutuhan di grup maupun chat pribadi.

✨ Fitur Unggulan:
- .polling <custom polling>
- .bugmenu   < main script >
- .addcase   <  add fitur >
- .upch   < upedia ke ch >
- .swdl    < status downloader >
- .swgrup   < up story in group >\\n- .delswgc < hapus status grup terakhir >
- .sticker  < img to sticker >
- .brat    < text to sticker >
- .getpp     < get pp user >
- .payment  < setting payment >
- .ytmp3   < dl audio youtube >
- .tagall  < mention all user gb >
- .play      < search youtube >
- .music     < search/download music >
- .spsearch  < search Spotify >
- .spdl      < download Spotify >
- .play2     < Rich music player >
- .tiktok    < tiktok downloader >
- .instagram   < ig downloader >
- .twitter  < twitter downloader >
- .xnalz → Tanya AI kapan saja
- .tebakkata → Tebak-tebakan seru
- .tourl → Upload file ke URL
- .sticker → Buat stiker langsung
- .quote → Quote inspiratif atau lucu

💡 Cara Request Fitur:
1. Tulis ide fitur lengkap dengan deskripsi
2. Hubungi Kontak XNALZNOTDEV untuk mengirim ide/fitur
3. Tunggu konfirmasi dari  XNALZNOTDEV
4. Fitur yang bermanfaat akan ditambahkan di update berikutnya

📞 Hubungi Owner / XNALZNOTDEV:
- wa.me/6283116282076
- Gunakan untuk pertanyaan serius, report bug, atau request pribadi
- Mohon jangan spam / tag tanpa alasan, bot bisa mute sementara

⚠️ Tips Penggunaan:
- Ketik .panduan ntuk melihat rules Script
- Gunakan bot dengan bijak
- Jangan spam perintah bertubi-tubi
- Nikmati fitur hiburan dengan etika
- Ikuti panduan menu yang tersedia

Semoga pengalaman menggunakan xeryuu Md menyenangkan, interaktif, dan bermanfaat!
\`;

    const requestImagePath = projectPath('media', 'xeryuu.png');
    if (!fs.existsSync(requestImagePath)) {
        return replyV1('❌ Foto menu request tidak ditemukan: media/xeryuu.png');
    }

    const requestPhoto = await generateWAMessageContent({
        image: { url: requestImagePath }
    }, { upload: conn.waUploadToServer });

    const msg = generateWAMessageFromContent(m.chat, {
        viewOnceMessage: {
            message: {
                interactiveMessage: proto.Message.InteractiveMessage.create({

                    header: {
                        hasMediaAttachment: true,
                        imageMessage: requestPhoto.imageMessage
                    },

                    body: {
                        text: teks
                    },

                    footer: {
                        text: "XNALZNOTDEV"
                    },

                    nativeFlowMessage: {
                        messageParamsJson: JSON.stringify({
                            limited_time_offer: {
                                text: "'XNALZNOTDEV'",
                                url: "https://t.me/XnalzNotDev",
                                copy_code: "𝐬𝐜𝐫𝐢𝐩𝐭 𝐛𝐲 𝐱𝐧𝐚𝐥𝐳𝐧𝐨𝐭𝐝𝐞𝐯",
                                expiration_time: Date.now() + 86400000
                            },
                            bottom_sheet: {
                                in_thread_buttons_limit: 2,
                                divider_indices: [1,2,3,4,5,6,7,8,999],
                                list_title: "press to see the menu",
                                button_title: "Select Menu ⛈️👾"
                            }
                        }),

                        buttons: [
                            {
                                name: "cta_url",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "Contact Developer",
                                    url: "https://whatsapp.com/channel/0029VbCk3rBGpLHUU4DYtT1e"
                                })
                            },
                            {
                                name: "quick_reply",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "Back Menu",
                                    id: \`\${prefix}menu\`
                                })
                            },
                            {
                                name: "quick_reply",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "All Menu",
                                    id: \`\${prefix}semua\`
                                })
                            },
                            {
                                name: "quick_reply",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "Buy Script",
                                    id: \`\${prefix}buysc\`
                                })
                            },
                            {
                                name: "cta_url",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "Saluran Developer",
                                    url: "https://whatsapp.com/channel/0029VbCk3rBGpLHUU4DYtT1e"
                                })
                            }
                        ]
                    },

                    contextInfo: {
                        forwardingScore: 999,
                        isForwarded: true,
                        forwardedNewsletterMessageInfo: {
                            newsletterName: "$ cd ./root/¡χηαℓz¿ 彡",
                            newsletterJid: "120363426041078526@newsletter",
                            serverMessageId: 1
                        }
                    }

                })
            }
        }
    }, { quoted: qtoko });

    await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id });
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:request",
  commands: ["request"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
