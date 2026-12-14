import axiosImport from 'axios';
import { config as configjsImport } from '../../library/fiturTambahan.js';
import { errorText as errorlibImport } from '../../library/fiturTambahan.js';
import { f as httplibImport } from '../../library/fiturTambahan.js';
import { createPortedPlugin } from '../../library/fiturTambahan.js';
function interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; } function optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }var axiosModule = axiosImport; var axiosInterop = interopRequireDefault(axiosModule);
var configjsModule = { default: configjsImport, __esModule: true }; var configjsInterop = configjsModule;
var httplibModule = { f: httplibImport, __esModule: true };
var errorlibModule = { default: errorlibImport, __esModule: true }; var errorlibInterop = errorlibModule;
const pluginConfig = {
  name: "jadwalbola",
  alias: ["bola", "football", "soccer", "jadwalsepakbola"],
  category: "info",
  description: "Lihat jadwal pertandingan sepak bola",
  usage: ".jadwalbola [liga]",
  example: ".jadwalbola inggris",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 10,
  energi: 0,
  isEnabled: true,
};

const NEOXR_APIKEY = optionalChain([configjsInterop.default, 'access', value => value.APIkey, 'optionalAccess', value => value.neoxr]) || "Milik-Bot-OurinMD";

const LEAGUE_EMOJI = {
  "liga inggris": "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
  "liga italia": "🇮🇹",
  "liga spanyol": "🇪🇸",
  "la liga spanyol": "🇪🇸",
  "liga jerman": "🇩🇪",
  "liga prancis": "🇫🇷",
  "liga belanda": "🇳🇱",
  "liga champions": "🏆",
  "bri super league": "🇮🇩",
};

function getLeagueEmoji(league) {
  const lower = league.toLowerCase();
  for (const [key, emoji] of Object.entries(LEAGUE_EMOJI)) {
    if (lower.includes(key) || key.includes(lower)) {
      return emoji;
    }
  }
  return "⚽";
}

async function handler(m, { sock }) {
  const filter = m.args.join(" ").toLowerCase().trim();

  m.react("🕕");

  try {
    const data = await httplibModule.f.call(void 0, 
      `https://api.neoxr.eu/api/bola?apikey=${NEOXR_APIKEY}`,
    );

    if (!optionalChain([data, 'optionalAccess', value => value.status]) || !optionalChain([data, 'optionalAccess', value => value.data]) || data.data.length === 0) {
      throw new Error("Tidak ada jadwal tersedia");
    }

    let matches = data.data;

    if (filter) {
      matches = matches.filter(
        (m) =>
          optionalChain([m, 'access', value => value.league, 'optionalAccess', value => value.toLowerCase, 'call', value => value(), 'access', value => value.includes, 'call', value => value(filter)]) ||
          optionalChain([m, 'access', value => value.home_team, 'optionalAccess', value => value.toLowerCase, 'call', value => value(), 'access', value => value.includes, 'call', value => value(filter)]) ||
          optionalChain([m, 'access', value => value.away_team, 'optionalAccess', value => value.toLowerCase, 'call', value => value(), 'access', value => value.includes, 'call', value => value(filter)]) ||
          optionalChain([m, 'access', value => value.date, 'optionalAccess', value => value.toLowerCase, 'call', value => value(), 'access', value => value.includes, 'call', value => value(filter)]),
      );
    }

    if (matches.length === 0) {
      m.react("❌");
      return m.reply(`❌ Tidak ditemukan jadwal untuk: \`${filter}\``);
    }

    const grouped = {};
    for (const match of matches.slice(0, 50)) {
      const date = match.date || "TBA";
      if (!grouped[date]) grouped[date] = [];
      grouped[date].push(match);
    }

    const saluranId = optionalChain([configjsInterop.default, 'access', value => value.saluran, 'optionalAccess', value => value.id]) || "120363400911374213@newsletter";
    const saluranName = optionalChain([configjsInterop.default, 'access', value => value.saluran, 'optionalAccess', value => value.name]) || optionalChain([configjsInterop.default, 'access', value => value.bot, 'optionalAccess', value => value.name]) || "Xeryuu-AI";

    let text = `⚽ *ᴊᴀᴅᴡᴀʟ ᴘᴇʀᴛᴀɴᴅɪɴɢᴀɴ*\n\n`;
    if (filter) text += `> Filter: \`${filter}\`\n\n`;

    for (const [date, games] of Object.entries(grouped)) {
      text += `📅 *${date}*\n\n`;

      for (const game of games) {
        const emoji = getLeagueEmoji(game.league);
        text += `${emoji} *${game.league}*\n`;
        text += `⏰ ${game.time}\n`;
        text += `🏠 ${game.home_team}\n`;
        text += `🆚 ${game.away_team}\n\n`;
      }
    }

    text += `Total: *${matches.length}* pertandingan`;

    m.react("✅");

    await m.reply(text);
  } catch (err) {
    m.react("☢");
    return m.reply(errorlibInterop.default.call(void 0, m.prefix, m.command, m.pushName));
  }
}

export default createPortedPlugin({
  name: "tambahan:jadwalbola",
  commands: ["jadwalbola", "bola", "football", "soccer", "jadwalsepakbola"],
  pluginConfig: { isOwner: false, isPremium: false, isGroup: false },
  handler
});
