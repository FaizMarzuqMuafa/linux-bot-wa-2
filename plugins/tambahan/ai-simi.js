import axiosImport from 'axios';
import { errorText as errorlibImport } from '../../library/fiturTambahan.js';
import { createPortedPlugin } from '../../library/fiturTambahan.js';
function interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; } function optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }var axiosModule = axiosImport; var axiosInterop = interopRequireDefault(axiosModule);
var errorlibModule = { default: errorlibImport, __esModule: true }; var errorlibInterop = errorlibModule;

const pluginConfig = {
  name: "simi",
  alias: ["simisimi"],
  category: "ai",
  description: "Ngobrol santai bareng SimiSimi",
  usage: ".simi <pesan>",
  example: ".simi Halo Simi!",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 3,
  energi: 1,
  isEnabled: true,
};

async function handler(m, { sock }) {
  const text = m.args.join(" ") || optionalChain([m, 'access', value => value.text, 'optionalAccess', value => value.trim, 'call', value => value()]);

  if (!text) {
    return m.reply("❌ Mau ngobrol apa sama Simi?\n\nContoh: `.simi Halo Simi!`");
  }

  await m.react("🕕");

  try {
    const apiUrl = `https://api.nexray.eu.cc/ai/simisimi?text=${encodeURIComponent(text)}`;
    const res = await axiosInterop.default.get(apiUrl, {
      timeout: 15000,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
      }
    });

    const data = res.data;
    if (!data.status || !data.result) {
      await m.react("❌");
      return m.reply("⚠️ Simi lagi ngambek, nggak mau balas.");
    }

    await m.reply(data.result);
    await m.react("✅");

  } catch (error) {
    console.error("[SimiSimi]", error.message);
    await m.react("☢");
    m.reply("😔 Simi gagal membalas pesanmu.");
  }
}

export default createPortedPlugin({
  name: "tambahan:simi",
  commands: ["simi", "simisimi"],
  pluginConfig: { isOwner: false, isPremium: false, isGroup: false },
  handler
});
