import axiosImport from 'axios';
import { config as configjsImport } from '../../library/fiturTambahan.js';
import { errorText as errorlibImport } from '../../library/fiturTambahan.js';
import { f as httplibImport } from '../../library/fiturTambahan.js';
import { createPortedPlugin } from '../../library/fiturTambahan.js';
function interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; } function optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }var axiosModule = axiosImport; var axiosInterop = interopRequireDefault(axiosModule);
var configjsModule = { default: configjsImport, __esModule: true }; var configjsInterop = configjsModule;
var httplibModule = { f: httplibImport, __esModule: true };
var errorlibModule = { default: errorlibImport, __esModule: true }; var errorlibInterop = errorlibModule;
const NEOXR_APIKEY = optionalChain([configjsInterop.default, 'access', value => value.APIkey, 'optionalAccess', value => value.neoxr]) || 'Milik-Bot-OurinMD'

const pluginConfig = {
    name: 'meme',
    alias: ['randommeme', 'memeindonesia'],
    category: 'random',
    description: 'Random meme Indonesia',
    usage: '.meme',
    example: '.meme',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

async function handler(m, { sock }) {
    m.react('🕕') 
    try {
        const { data } = await httplibModule.f.call(void 0, `https://api.neoxr.eu/api/meme?apikey=${NEOXR_APIKEY}`)
        await sock.sendMedia(m.chat, data.url, data.title, m, {
            type: 'image'
        })
        m.react('✅')
    } catch (err) {
        m.react('☢')
        return m.reply(errorlibInterop.default.call(void 0, m.prefix, m.command, m.pushName))
    }
}

export default createPortedPlugin({
  name: "tambahan:meme",
  commands: ["meme", "memeindonesia"],
  pluginConfig: { isOwner: false, isPremium: false, isGroup: false },
  handler
});
