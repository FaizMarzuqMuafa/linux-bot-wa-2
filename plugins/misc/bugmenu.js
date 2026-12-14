import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
var fsMod = await import('node:fs');
var fs = fsMod.default || fsMod;
var baileysValue = await import('@whiskeysockets/baileys');
var prepareWAMessageMedia = baileysValue.prepareWAMessageMedia;
var generateWAMessageFromContent = baileysValue.generateWAMessageFromContent;

var greeting = function () {
  var h = new Date().getHours();
  if (h < 12) return 'Selamat pagi';
  if (h < 18) return 'Selamat siang';
  return 'Selamat malam';
};

var runtime = function (s) {
  s = Number(s) || 0;
  var h = Math.floor(s / 3600);
  var mi = Math.floor((s % 3600) / 60);
  var se = Math.floor(s % 60);
  return h + 'j ' + mi + 'm ' + se + 'd';
};

var buildHeader = function (pname) {
  return '* ' + greeting() + ' * ' + pname + ', perkenalkan saya adalah bot Whatsapp yang diciptakan oleh *XnalzNotDev*, bertujuan untuk membantu anda\\n\\n' +
    '╔─═⪩ 『 \\\`Xeryuu-Md\\\` 』\\n' +
    '> 彡 Name Bot » Xeryuu-Md V18 × Sendrich 🍁\\n' +
    '> 彡 Developer » XnalzNotDev 🍃\\n' +
    '> 彡 Version » 18.0 ✨\\n' +
    '> 彡 Language » JavaScript 🌎\\n' +
    '> 彡 RunTime » ' + runtime(process.uptime()) + ' 💫\\n' +
    '> 彡 *Feature* » Multy&Bug 🌟\\n' +
    '> 彡 *StatusScriptz*  » buyVip/buyer 🎋\\n' +
    '╚─═─═─═─═─═─═⪩';
};

var buildFooter = function () {
  return '  ━  *｢ \\\`ATTACT ANTI KENON\\\` ｣*\\n' +
    ' *(recomend bug bebas spam)*\\n' +
    '┏━━━━━━━━━━━━━━━━\\n' +
    '┃彡.*Forclose*\\n' +
    '┃<forclose invisible new>\\n' +
    '┃彡.*forclose-delay*\\n' +
    '┃<forclose and delay invis>\\n' +
    '┃彡.*Forclose1msg*\\n' +
    '┃<forclose invisible new>\\n' +
    '┃彡.*Sedot-internal*\\n' +
    '┃<efek: sedot internal x delay>\\n' +
    '┃彡.*Delaybebasspam*\\n' +
    '┃<efek: sedot kuota x delay>\\n' +
    '┃彡.*Delayautoc1*\\n' +
    '┃<efek: delayhard x crash>\\n' +
    '┃彡.*Delayinvishard*\\n' +
    '┃<efek: delay hard no jejak>\\n' +
    '┗━━━━━━━━━━━━━━━━━\\n\\n' +
    '  ━  *｢ \\\`RECOMMEND BUG\\\` ｣*\\n' +
    '┏━━━━━━━━━━━━━━━━\\n' +
    '┃彡.*Forcloseclick*\\n' +
    '┃<efek: forclose ios invis>\\n' +
    '┃彡.*Crashios*\\n' +
    '┃<efek: crash ios click>\\n' +
    '┃彡.*Blankclick*\\n' +
    '┃<efek: blank in place click>\\n' +
    '┃彡.*Sedotkuota*\\n' +
    '┃<efek: sedot kuota no jejak>\\n' +
    '┃彡.*Crashui*\\n' +
    '┃<efek: blank and crash>\\n' +
    '┃彡.*Delayhard*\\n' +
    '┃<efek: delay hard new>\\n' +
    '┃彡.*Blanknotif*\\n' +
    '┃<efek: blank not all device>\\n' +
    '┃彡.*Spamcallvideo*\\n' +
    '┃<efek: spam telepon crash>\\n' +
    '┗━━━━━━━━━━━━━━━━━\\n\\n' +
    '  ━ *｢ \\\`BUG GROUP\\\` ｣*\\n' +
    '┏━━━━━━━━━━━━━━━━\\n' +
    '┃ *[ketik command di dlm grub]*\\n' +
    '┃彡.*Ui-group2*\\n' +
    '┃<efek: delay x blank group>\\n' +
    '┃彡.*Freeze-group*\\n' +
    '┃<efek: bug freeze group>\\n' +
    '┃彡.*Delay-group*\\n' +
    '┃<efek: delay in group>\\n' +
    '┃ \\\`USE URL/LINK GC\\\`\\n' +
    '┃彡.*Ui-Group*\\n' +
    '┃<efek: bug freeze x delay group>\\n' +
    '┗━━━━━━━━━━━━━━━━━━\\n\\n' +
    '  ━  *｢ \\\`BUG CHANNEL\\\` ｣*\\n' +
    '┏━━━━━━━━━━━━━━━━\\n' +
    '┃ *[harus admin saluran]*\\n' +
    '┃彡.*Fcsaluran*\\n' +
    '┃<ketik didlm saluran whatsApp>\\n' +
    '┗━━━━━━━━━━━━━━━━━\\n\\n' +
    '  ━  *｢ \\\`BUG NUMBER\\\` ｣*\\n' +
    '┏━━━━━━━━━━━━━━━━\\n' +
    '┃ \\\`ANDROID KILL\\\`\\n' +
    '┃彡.*Spamcallbiasa*\\n' +
    '┃<efek: crash all whatsApp>\\n' +
    '┃彡.*Spamcallvideo*\\n' +
    '┃<efek: blank x delay>\\n' +
    '┃彡.*spairing*\\n' +
    '┃<efek: spam notifikasi>\\n' +
    '┃彡.*Crashbeta*\\n' +
    '┃<efek: forclose and crash>\\n' +
    '┃彡.*Delayinvis*\\n' +
    '┃<efek: invis no tag sw>\\n' +
    '┃彡.*Delayhard*\\n' +
    '┃<efek: delay hard new>\\n' +
    '┃彡.*Blanknew*\\n' +
    '┃<efek: blank x delay>\\n' +
    '┃彡.*Ampas*\\n' +
    '┃<efek: freezzz click>\\n' +
    '┃彡.*Delaycombo*\\n' +
    '┃<efek: delayhard x crash>\\n' +
    '┗━━━━━━━━━━━━━━━━\\n\\n' +
    '  ━  *｢ \\\`BUG EMOJI\\\` ｣*\\n' +
    '┏━━━━━━━━━━━━━━━━\\n' +
    '┃彡.*🩸 ex 62882xxxx*\\n' +
    '┃彡.*😈 ex 62882xxxx*\\n' +
    '┃彡.*🤬 ex 62882xxxx*\\n' +
    '┃彡.*💦 ex 62882xxxx*\\n' +
    '┃彡.*😝 ex 62882xxxx*\\n' +
    '┃彡.*🔥 ex 62882xxxx*\\n' +
    '┗━━━━━━━━━━━━━━━━\\n\\n' +
    '[ *Contoh .Forclose 628966443456* ]\\n\\n' +
    'jangan memperjual belikan script ini, tanpa sepengetahuan developernya. dan jangan menyalahgunakan script ini!';
};

switch (String(command || '').toLowerCase()) {
case 'bugmenu': {
  var prefixValue = (typeof prefix !== 'undefined' && prefix) ? prefix : '.';
  var pushnameValue = (typeof pushname !== 'undefined' && pushname) ? pushname : (m && m.pushName) || 'Kak';

  // 1. UPLOAD GAMBAR
  var media = null;
  var imgPath = './media/xeryuu.png'; 
  if (fs.existsSync(imgPath)) {
    try {
      media = await prepareWAMessageMedia(
        { image: fs.readFileSync(imgPath) },
        { upload: conn.waUploadToServer }
      );
    } catch (mediaErr) {
      console.error('[BUGMENU MEDIA ERROR]', mediaErr.message);
    }
  }

  // 2. BUILD MESSAGE
  var msg = generateWAMessageFromContent(m.chat, {
    viewOnceMessage: {
      message: {
        interactiveMessage: {
          contextInfo: {
            forwardingScore: 999,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
              newsletterName: "$ cd ./root/¡χηαℓz¿ 彡",
              newsletterJid: "120363426041078526@newsletter",
              serverMessageId: 1
            }
          },
          header: media ? {
            hasMediaAttachment: true,
            imageMessage: media.imageMessage
          } : undefined,
          body: {
            text: buildHeader(pushnameValue) // Panggil fungsi header
          },
          footer: {
            text: buildFooter() // Panggil fungsi footer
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
                divider_indices: [1, 2, 3, 4, 5, 6, 7, 8, 999],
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
                  id: prefixValue + "menu"
                })
              }
            ]
          }
        }
      }
    }
  }, { quoted: m });

  // 3. RELAY
  await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id });

  // 4. AUDIO
  var audioPath = './media/menu.mp3';
  if (fs.existsSync(audioPath)) {
    try {
      await conn.sendMessage(m.chat, {
        audio: fs.readFileSync(audioPath),
        mimetype: 'audio/mpeg',
        ptt: false
      }, { quoted: m });
    } catch (audioErr) {
      console.error('Gagal kirim audio:', audioErr.message);
    }
  }

  return true;
}
default:
  return false;
}
`;

export default createLegacyCommandPlugin({
  name: 'command:bugmenu',
  commands: ['bugmenu'],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});