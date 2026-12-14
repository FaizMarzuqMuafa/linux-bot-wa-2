import axiosImport from 'axios';
import { config as configjsImport } from '../../library/fiturTambahan.js';
import { errorText as errorlibImport } from '../../library/fiturTambahan.js';
import { createPortedPlugin } from '../../library/fiturTambahan.js';
function interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; } function optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }var axiosModule = axiosImport; var axiosInterop = interopRequireDefault(axiosModule);
var configjsModule = { default: configjsImport, __esModule: true }; var configjsInterop = configjsModule;
var errorlibModule = { default: errorlibImport, __esModule: true }; var errorlibInterop = errorlibModule;
const pluginConfig = {
  name: "bluearchive-char",
  alias: ["bachar"],
  category: "info",
  description: "Lihat info character Blue Archive",
  usage: ".bluearchive-char <nama>",
  example: ".bluearchive-char shiroko",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 10,
  energi: 1,
  isEnabled: true,
};

class BluArchive {
  findUrl(input, urls) {
    const clean = input.toLowerCase().replace(/\s+/g, "_");
    if (urls.includes(clean)) return clean;

    const words = clean.split("_");
    const matches = urls.filter((url) =>
      words.every((word) => url.toLowerCase().includes(word)),
    );

    return matches.length > 0 ? matches[0] : null;
  }

  async list() {
    const { data } = await axiosInterop.default.get(
      "https://api.dotgg.gg/bluearchive/characters",
    );
    return data.map((item) => ({
      ...item,
      imgSmall: item.imgSmall
        ? "https://images.dotgg.gg/bluearchive/characters/" + item.imgSmall
        : null,
      img: item.img
        ? "https://images.dotgg.gg/bluearchive/characters/" + item.img
        : null,
    }));
  }

  async char(name) {
    const listc = await this.list();
    const urls = listc.map((c) => c.url);
    const foundUrl = this.findUrl(name, urls);

    if (!foundUrl) {
      const suggestions = urls
        .filter((u) => u.includes(name.toLowerCase().split(" ")[0]))
        .slice(0, 5);
      throw new Error(
        `Character "${name}" tidak ditemukan.\n\n> Mungkin maksud: ${suggestions.join(", ") || "tidak ada"}`,
      );
    }

    const { data } = await axiosInterop.default.get(
      `https://api.dotgg.gg/bluearchive/characters/${foundUrl}`,
    );
    return {
      ...data,
      imgSmall: data.imgSmall
        ? "https://images.dotgg.gg/bluearchive/characters/" + data.imgSmall
        : null,
      img: data.img
        ? "https://images.dotgg.gg/bluearchive/characters/" + data.img
        : null,
    };
  }
}

async function handler(m, { sock }) {
  const name = optionalChain([m, 'access', value => value.text, 'optionalAccess', value => value.trim, 'call', value => value()]);

  if (!name) {
    return m.reply(
      `🎮 *ʙʟᴜᴇ ᴀʀᴄʜɪᴠᴇ ᴄʜᴀʀᴀᴄᴛᴇʀ*\n\n` +
        `> Lihat info character Blue Archive\n\n` +
        `> *Contoh:*\n` +
        `> ${m.prefix}bluearchive-char shiroko\n` +
        `> ${m.prefix}bachar hoshino\n` +
        `> ${m.prefix}ba aru`,
    );
  }

  await m.react("🕕");

  try {
    const ba = new BluArchive();
    const char = await ba.char(name);

    const saluranId = optionalChain([configjsInterop.default, 'access', value => value.saluran, 'optionalAccess', value => value.id]) || "120363400911374213@newsletter";
    const saluranName = optionalChain([configjsInterop.default, 'access', value => value.saluran, 'optionalAccess', value => value.name]) || optionalChain([configjsInterop.default, 'access', value => value.bot, 'optionalAccess', value => value.name]) || "Xeryuu-AI";

    let caption = `🎮 *${optionalChain([char, 'access', value => value.name, 'optionalAccess', value => value.toUpperCase, 'call', value => value()])}*\n\n`;

    if (char.bio) {
      caption += `> ${char.bio.substring(0, 200)}${char.bio.length > 200 ? "..." : ""}\n\n`;
    }

    caption += `╭┈┈⬡「 📋 *ᴘʀᴏꜰɪʟᴇ* 」\n`;
    if (optionalChain([char, 'access', value => value.profile, 'optionalAccess', value => value.familyName]))
      caption += `┃ 👤 Family: *${char.profile.familyName}*\n`;
    if (optionalChain([char, 'access', value => value.profile, 'optionalAccess', value => value.age])) caption += `┃ 🎂 Age: *${char.profile.age}*\n`;
    if (optionalChain([char, 'access', value => value.profile, 'optionalAccess', value => value.height]))
      caption += `┃ 📏 Height: *${char.profile.height}*\n`;
    if (optionalChain([char, 'access', value => value.profile, 'optionalAccess', value => value.school]))
      caption += `┃ 🏫 School: *${char.profile.school}*\n`;
    if (optionalChain([char, 'access', value => value.profile, 'optionalAccess', value => value.club])) caption += `┃ 🎯 Club: *${char.profile.club}*\n`;
    if (optionalChain([char, 'access', value => value.profile, 'optionalAccess', value => value.hobby])) caption += `┃ ⭐ Hobby: *${char.profile.hobby}*\n`;
    if (optionalChain([char, 'access', value => value.profile, 'optionalAccess', value => value.CV])) caption += `┃ 🎤 CV: *${char.profile.CV}*\n`;
    caption += `╰┈┈┈┈┈┈┈┈⬡\n\n`;

    caption += `╭┈┈⬡「 ⚔️ *ʙᴀᴛᴛʟᴇ* 」\n`;
    if (char.type) caption += `┃ 🏷️ Type: *${char.type}*\n`;
    if (char.role) caption += `┃ 🎭 Role: *${char.role}*\n`;
    if (char.position) caption += `┃ 📍 Position: *${char.position}*\n`;
    if (optionalChain([char, 'access', value => value.profile, 'optionalAccess', value => value.weaponType]))
      caption += `┃ 🔫 Weapon: *${char.profile.weaponType}*\n`;
    if (optionalChain([char, 'access', value => value.profile, 'optionalAccess', value => value.weaponName]))
      caption += `┃ ⚔️ Weapon Name: *${char.profile.weaponName}*\n`;
    caption += `╰┈┈┈┈┈┈┈┈⬡\n\n`;

    if (char.skills && char.skills.length > 0) {
      caption += `╭┈┈⬡「 ✨ *sᴋɪʟʟs* 」\n`;
      for (const skill of char.skills.slice(0, 4)) {
        caption += `┃ 🔹 *${skill.name}* (${skill.type})\n`;
      }
      caption += `╰┈┈┈┈┈┈┈┈⬡`;
    }

    if (char.img) {
      await sock.sendMessage(
        m.chat,
        {
          image: { url: char.img },
          caption,
          contextInfo: {
            forwardingScore: 9999,
            isForwarded: true,
            forwardedNewsletterMessageInfo: {
              newsletterJid: saluranId,
              newsletterName: saluranName,
              serverMessageId: 127,
            },
          },
        },
        { quoted: m },
      );
    } else {
      await m.reply(caption);
    }

    await m.react("✅");
  } catch (error) {
    await m.react("☢");
    m.reply(errorlibInterop.default.call(void 0, m.prefix, m.command, m.pushName));
  }
}

export default createPortedPlugin({
  name: "tambahan:bluearchive-char",
  commands: ["bluearchive-char", "bachar"],
  pluginConfig: { isOwner: false, isPremium: false, isGroup: false },
  handler
});
