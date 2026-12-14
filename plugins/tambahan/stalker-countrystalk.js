import axiosImport from 'axios';
import { config as configjsImport } from '../../library/fiturTambahan.js';
import { errorText as errorlibImport } from '../../library/fiturTambahan.js';
import { createPortedPlugin } from '../../library/fiturTambahan.js';
function interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; } function optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }var axiosModule = axiosImport; var axiosInterop = interopRequireDefault(axiosModule);
var configjsModule = { default: configjsImport, __esModule: true }; var configjsInterop = configjsModule;
var errorlibModule = { default: errorlibImport, __esModule: true }; var errorlibInterop = errorlibModule;

const NEOXR_APIKEY = optionalChain([configjsInterop.default, 'access', value => value.APIkey, 'optionalAccess', value => value.neoxr]) || "Milik-Bot-OurinMD";

const pluginConfig = {
    name: "countrystalk",
    alias: ["stalknegara", "infonegara"],
    category: "stalker  ",
    description: "Mencari informasi detail tentang suatu negara",
    usage: ".country <nama negara>",
    example: ".country indonesia",
    cooldown: 5,
    energi: 1,
    isEnabled: true,
};

async function handler(m, { sock, text }) {
    if (!text) {
        return m.reply(`🌍 Harap masukkan nama negara!\nContoh: \`${m.prefix}${m.command} indonesia\``);
    }

    await m.react("🕕");

    try {
        const query = encodeURIComponent(text.trim());
        const url = `https://api.neoxr.eu/api/country?q=${query}&apikey=${NEOXR_APIKEY}`;
        const response = await axiosInterop.default.get(url, { timeout: 30000 });
        const data = response.data;

        if (!data || !data.status || !data.data) {
            await m.react("❌");
            return m.reply(`Maaf, data negara untuk "${text}" tidak ditemukan.`);
        }

        const c = data.data;
        const name = optionalChain([c, 'access', value => value.names, 'optionalAccess', value => value.common]) || text;
        const officialName = optionalChain([c, 'access', value => value.names, 'optionalAccess', value => value.official]) || "-";

        const population = c.population ? c.population.toLocaleString('id-ID') : "-";
        const capitals = c.capitals && c.capitals.length > 0 ? c.capitals.map(cap => cap.name).join(", ") : "-";
        const currencies = c.currencies && c.currencies.length > 0 ? c.currencies.map(cur => `${cur.name} (${cur.symbol})`).join(", ") : "-";
        const languages = c.languages && c.languages.length > 0 ? c.languages.map(l => l.name).join(", ") : "-";
        const timezones = c.timezones && c.timezones.length > 0 ? c.timezones.join(", ") : "-";

        let txt = `🌍 *INFORMASI NEGARA: ${name.toUpperCase()}* 🌍\n\n`;
        txt += `🏢 *Ibukota:* ${capitals}\n`;
        txt += `📜 *Nama Resmi:* ${officialName}\n`;
        txt += `🗺️ *Wilayah:* ${c.region || "-"} (${c.subregion || "-"})\n`;
        txt += `🗣️ *Bahasa Resmi:* ${languages}\n`;
        txt += `👥 *Populasi:* ${population} jiwa\n`;
        txt += `💰 *Mata Uang:* ${currencies}\n`;
        txt += `🕰️ *Zona Waktu:* ${timezones}\n`;
        txt += `🚗 *Posisi Mengemudi:* ${optionalChain([c, 'access', value => value.cars, 'optionalAccess', value => value.driving_side]) || "-"}\n`;

        if (optionalChain([c, 'access', value => value.flag, 'optionalAccess', value => value.emoji])) {
            txt += `\n*Bendera:* ${c.flag.emoji}`;
        }

        await m.react("✅");

        if (optionalChain([c, 'access', value => value.flag, 'optionalAccess', value => value.url_png])) {
            await sock.sendMessage(m.chat, {
                image: { url: c.flag.url_png },
                caption: txt
            }, { quoted: m });
        } else {
            await m.reply(txt);
        }

    } catch (error) {
        console.error("[Country Plugin Error]", error);
        await m.react("☢");
        m.reply(errorlibInterop.default.call(void 0, m.prefix, m.command, m.pushName));
    }
}

export default createPortedPlugin({
  name: "tambahan:countrystalk",
  commands: ["countrystalk", "stalknegara", "infonegara"],
  pluginConfig: { isOwner: false, isPremium: false, isGroup: false },
  handler
});
