import * as cheerioImport from 'cheerio';
import axiosImport from 'axios';
import momenttimezoneImport from 'moment-timezone';
import { config as configjsImport } from '../../library/fiturTambahan.js';
import { errorText as errorlibImport } from '../../library/fiturTambahan.js';
import { createPortedPlugin } from '../../library/fiturTambahan.js';
function interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } else { var newObj = {}; if (obj != null) { for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) { newObj[key] = obj[key]; } } } newObj.default = obj; return newObj; } } function interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; } function optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }var axiosModule = axiosImport; var axiosInterop = interopRequireDefault(axiosModule);
var cheerioModule = cheerioImport; var cheerio = interopRequireWildcard(cheerioModule);
var momenttimezoneModule = momenttimezoneImport; var momenttimezoneInterop = interopRequireDefault(momenttimezoneModule);
var configjsModule = { default: configjsImport, __esModule: true }; var configjsInterop = configjsModule;
var errorlibModule = { default: errorlibImport, __esModule: true }; var errorlibInterop = errorlibModule;
const pluginConfig = {
  name: "infotourney",
  alias: ["tourney", "turnamen", "mltourney"],
  category: "info",
  description: "Info turnamen Mobile Legends terbaru",
  usage: ".infotourney",
  example: ".infotourney",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 10,
  energi: 1,
  isEnabled: true,
};

async function getInfoTourney() {
  const url = "https://infotourney.com/tournament/mobile-legends";
  const { data } = await axiosInterop.default.get(url);
  const $ = cheerio.load(data);
  const tournaments = [];

  $(".items-row .item").each((unused, element) => {
    const item = $(element);

    const title = item.find('h2[itemprop="name"] a').text().trim();
    const link = item.find('h2[itemprop="name"] a').attr("href");
    const image = item.find("p img").attr("src");
    let datePublished = item
      .find('time[itemprop="datePublished"]')
      .attr("datetime");

    if (datePublished) {
      datePublished = momenttimezoneInterop.default.call(void 0, datePublished)
        .tz("Asia/Jakarta")
        .format("DD/MM/YYYY HH:mm");
    }

    const descriptionHtml =
      item.find('p[style="text-align: center;"]').html() || "";
    const [rawDescription, rawInfo] = descriptionHtml
      .split("<br>")
      .map((text) => text.trim());

    const description = rawDescription
      ? rawDescription.replace(/&nbsp;/g, " ")
      : "";
    const info = rawInfo ? rawInfo.replace(/&nbsp;/g, " ") : "";

    tournaments.push({
      title,
      imageUrl: new URL(image, url).href,
      datePublished,
      description,
      info,
      url: new URL(link, url).href,
    });
  });

  return tournaments.slice(0, 5);
}

async function handler(m, { sock }) {
  await m.react("🕕");

  try {
    const tournaments = await getInfoTourney();

    if (!tournaments || tournaments.length === 0) {
      await m.react("❌");
      return m.reply("❌ Tidak ada turnamen yang ditemukan");
    }

    const saluranId = optionalChain([configjsInterop.default, 'access', value => value.saluran, 'optionalAccess', value => value.id]) || "120363400911374213@newsletter";
    const saluranName = optionalChain([configjsInterop.default, 'access', value => value.saluran, 'optionalAccess', value => value.name]) || optionalChain([configjsInterop.default, 'access', value => value.bot, 'optionalAccess', value => value.name]) || "Xeryuu-AI";

    let text = `🏆 *ɪɴꜰᴏ ᴛᴜʀɴᴀᴍᴇɴ ᴍᴏʙɪʟᴇ ʟᴇɢᴇɴᴅs*\n\n`;
    text += `> 5 Turnamen Terbaru\n\n`;

    for (let i = 0; i < tournaments.length; i++) {
      const t = tournaments[i];
      text += `${i + 1}. *${t.title}*\n`;
      text += `📅 ${t.datePublished || "N/A"}\n`;
      if (t.description) text += `📝 ${t.description}\n`;
      if (t.info) text += `⚠️ ${t.info}\n`;
      text += `🔗 ${t.url}\n\n`;
    }

    const firstImage = optionalChain([tournaments, 'access', value => value[0], 'optionalAccess', value => value.imageUrl]);

    if (firstImage) {
      await sock.sendMedia(m.chat, firstImage, text, m, {
        type: "image",
      });
    } else {
      await m.reply(text);
    }

    await m.react("✅");
  } catch (error) {
    await m.react("☢");
    m.reply(errorlibInterop.default.call(void 0, m.prefix, m.command, m.pushName));
  }
}

export default createPortedPlugin({
  name: "tambahan:infotourney",
  commands: ["infotourney", "tourney", "turnamen", "mltourney"],
  pluginConfig: { isOwner: false, isPremium: false, isGroup: false },
  handler
});
