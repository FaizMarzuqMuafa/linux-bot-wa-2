import * as cheerioImport from 'cheerio';
import { config as configjsImport } from '../../library/fiturTambahan.js';
import { errorText as errorlibImport } from '../../library/fiturTambahan.js';
import { createPortedPlugin } from '../../library/fiturTambahan.js';
function interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; } function optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }var cheerioModule = cheerioImport;
var configjsModule = { default: configjsImport, __esModule: true }; var configjsInterop = configjsModule;
var errorlibModule = { default: errorlibImport, __esModule: true }; var errorlibInterop = errorlibModule;

const pluginConfig = {
  name: "murrotal",
  alias: ["murottal", "audioquran", "quraudio"],
  category: "islamic",
  description: "Dengarkan audio murottal Al-Quran berdasarkan surah",
  usage: ".murrotal <nama surah>",
  example: ".murrotal al fatihah",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 10,
  energi: 1,
  isEnabled: true,
};

async function handler(m, { sock }) {
  const query = optionalChain([m, 'access', value => value.args, 'optionalAccess', value => value.join, 'call', value => value(" "), 'optionalAccess', value => value.trim, 'call', value => value()]);

  if (!query) {
    return m.reply(
      `🎧 *MURROTTAL*\n\n` +
        `> Masukkan nama surah\n\n` +
        `\`Contoh: ${m.prefix}murrotal al fatihah\`\n` +
        `\`Contoh: ${m.prefix}murrotal ar rahman\``,
    );
  }

  m.react("🔍");

  try {

    const res = await fetch("https://islamipedia.id/murottal/");
    const html = await res.text();
    const $ = cheerioModule.load.call(void 0, html);

    const data = $(".surah-item")
      .map((i, el) => ({
        no: parseInt($(el).find("h5").text().split(".")[0]),
        surah: ($(el).attr("data-title") || "").toLowerCase(),
        arti: $(el).find("p").text().trim(),
        audio: $(el).attr("data-audio") || "",
      }))
      .get();

    const q = query.toLowerCase();
    const find = data.find((v) =>
      v.surah.replace(/[^a-z0-9]/g, "").includes(q.replace(/[^a-z0-9]/g, "")),
    );

    if (!find || !find.audio) {
      m.react("❌");
      return m.reply(`❌ Surah *${query}* tidak ditemukan`);
    }

    m.react("✅");

    await sock.sendMedia(m.chat, find.audio, null, m, {
      type: "audio",
    });
  } catch (e) {
    m.react("☢");
    m.reply(errorlibInterop.default.call(void 0, m.prefix, m.command, m.pushName));
  }
}

export default createPortedPlugin({
  name: "tambahan:murrotal",
  commands: ["murrotal", "murottal", "audioquran", "quraudio"],
  pluginConfig: { isOwner: false, isPremium: false, isGroup: false },
  handler
});
