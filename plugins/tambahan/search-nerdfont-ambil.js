import * as cheerioImport from 'cheerio';
import axiosImport from 'axios';
import sharpImport from 'sharp';
import { errorText as errorlibImport } from '../../library/fiturTambahan.js';
import { createPortedPlugin } from '../../library/fiturTambahan.js';
function interopRequireWildcard(obj) { if (obj && obj.__esModule) { return obj; } else { var newObj = {}; if (obj != null) { for (var key in obj) { if (Object.prototype.hasOwnProperty.call(obj, key)) { newObj[key] = obj[key]; } } } newObj.default = obj; return newObj; } } function interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; } function optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }var sharpModule = sharpImport; var sharpInterop = interopRequireDefault(sharpModule);
var axiosModule = axiosImport; var axiosInterop = interopRequireDefault(axiosModule);
var cheerioModule = cheerioImport; var cheerio = interopRequireWildcard(cheerioModule);

function getSharp() {
  return sharpInterop.default;
}
var errorlibModule = { default: errorlibImport, __esModule: true }; var errorlibInterop = errorlibModule;
async function nerdfonts() {
  try {
    const { data } = await axiosInterop.default.get(
      "https://www.nerdfonts.com/font-downloads",
    );
    const $ = cheerio.load(data);
    const result = [];
    $("div.item").each((unused, rynn) => {
      const name = $(rynn).find("span.nerd-font-invisible-text").text().trim();
      const textContent = $(rynn).find("div").first().text();
      const version =
        textContent.match(/Version:\s*([^\n\r]+)/)[1].trim() || null;
      const info = textContent.match(/Info:\s*([^\n\r]+)/)[1].trim() || null;
      const preview_image =
        "https://www.nerdfonts.com" +
          $(rynn)
            .find("a.font-preview")
            .attr("style")
            .match(
              /background-image\s*:\s*url\s*\(\s*['"]?([^'"]+)['"]?\s*\)/i,
            )[1] || null;
      const preview_url =
        $(rynn).find("a.nf-oct-link_external").attr("href") || null;
      const download_url = $(rynn).find("a.nf-fa-download").attr("href");
      if (name && download_url) {
        result.push({
          name,
          version,
          info,
          preview_image,
          preview_url,
          download_url,
        });
      }
    });
    return result;
  } catch (error) {
    throw new Error(error.message);
  }
}
const pluginConfig = {
  name: "nerdfont-ambil",
  alias: ["dafont-ambil", "fontambil"],
  category: "search",
  description: "Cari font di DaFont",
  usage: ".nerdfont-ambil <query>",
  example: ".nerdfont-ambil Coolvetica",
  isOwner: false,
  isPremium: false,
  isGroup: false,
  isPrivate: false,
  cooldown: 5,
  energi: 0,
  isEnabled: true,
};
function formatNumber(num) {
  const n = parseInt(num);
  if (isNaN(n)) return num;
  if (n >= 1000000000) return (n / 1000000000).toFixed(1) + "B";
  if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
  if (n >= 1000) return (n / 1000).toFixed(1) + "K";
  return n.toString();
}
async function handler(m, { sock }) {
  const query = optionalChain([m, 'access', value => value.text, 'optionalAccess', value => value.trim, 'call', value => value(), 'optionalAccess', value => value.toLowerCase, 'call', value => value()]);
  if (!query)
    return m.reply(`*NERD FONT*\n\n> Masukan nama font yang ingin didownload`);
  try {
    const res = await nerdfonts();
    const data = res.find(
      (d, i) => optionalChain([d, 'optionalAccess', value => value.name, 'access', value => value.toLowerCase, 'call', value => value()]) === query.toLowerCase(),
    );
    sock.sendMessage(m.chat, {
      document: { url: data.download_url },
      fileName: data.name,
      mimetype: "application/zip",
      jpegThumbnail: await (
        await getSharp()
      )(
        await axiosInterop.default
          .get(data.preview_image, { responseType: "arraybuffer" })
          .then((res) => Buffer.from(res.data)),
      )
        .resize(50, 50)
        .toBuffer(),
      caption: `*Done*
Jika kamu ingin mendownload lagi, ketik ${m.prefix}nerdfont lagi`,
    });
  } catch (err) {
    return m.reply(errorlibInterop.default.call(void 0, m.prefix, m.command, m.pushName));
  }
}

export default createPortedPlugin({
  name: "tambahan:nerdfont-ambil",
  commands: ["nerdfont-ambil", "dafont-ambil", "fontambil"],
  pluginConfig: { isOwner: false, isPremium: false, isGroup: false },
  handler
});
