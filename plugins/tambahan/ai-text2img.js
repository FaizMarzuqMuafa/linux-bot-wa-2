import axiosImport from 'axios';
import { config as configjsImport } from '../../library/fiturTambahan.js';
import { errorText as errorlibImport } from '../../library/fiturTambahan.js';
import { f as httplibImport } from '../../library/fiturTambahan.js';
import { createPortedPlugin } from '../../library/fiturTambahan.js';
function interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }var axiosModule = axiosImport; var axiosInterop = interopRequireDefault(axiosModule);
var httplibModule = { f: httplibImport, __esModule: true };
var errorlibModule = { default: errorlibImport, __esModule: true }; var errorlibInterop = errorlibModule;
var configjsModule = { default: configjsImport, __esModule: true }; var configjsInterop = configjsModule;
const pluginConfig = {
  name: "text2img",
  alias: [],
  category: "ai",
  description: "Buat gambar dari teks",
  usage: ".text2img <teks>",
  example: ".text2img Buat gambar dari teks",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 1,
  isEnabled: true,
};

async function handler(m, { sock }) {
  const text = m.args.join(" ");
  if (!text) {
    return m.reply(
      `📿 *ᴛᴇxᴛ ᴛᴏ ɪᴍᴀɢᴇ*\n\n> Masukkan teks\n\n\`Contoh: ${m.prefix}text2img Buat gambar dari teks\``,
    );
  }

  m.react("🕕");

  try {
    const url = `https://firefly.maiku.my.id/api/deepai?apikey=${configjsInterop.default.APIkey.firefly}&prompt=${encodeURIComponent(text)}`;
    const data = await axiosInterop.default.get(url);

    const content = data.data.data.output_url;

    m.react("✅");
    await sock.sendMedia(m.chat, content, text, m, {
      type: "image",
    });
  } catch (error) {
    console.error(error);
    m.react("☢");
    m.reply(errorlibInterop.default.call(void 0, m.prefix, m.command, m.pushName));
  }
}

export default createPortedPlugin({
  name: "tambahan:text2img",
  commands: ["text2img"],
  pluginConfig: { isOwner: false, isPremium: false, isGroup: false },
  handler
});
