import axiosImport from 'axios';
import { config as configjsImport } from '../../library/fiturTambahan.js';
import { errorText as errorlibImport } from '../../library/fiturTambahan.js';
import { createPortedPlugin } from '../../library/fiturTambahan.js';
function interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; } function optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }var axiosModule = axiosImport; var axiosInterop = interopRequireDefault(axiosModule);
var configjsModule = { default: configjsImport, __esModule: true }; var configjsInterop = configjsModule;
var errorlibModule = { default: errorlibImport, __esModule: true }; var errorlibInterop = errorlibModule;
const pluginConfig = {
    name: 'chords',
    alias: ['chord', 'kunci', 'kuncigitar'],
    category: 'search',
    description: 'Cari chord/kunci gitar lagu',
    usage: '.chords <judul lagu>',
    example: '.chords komang',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

const NEOXR_APIKEY = optionalChain([configjsInterop.default, 'access', value => value.APIkey, 'optionalAccess', value => value.neoxr]) || 'Milik-Bot-OurinMD'

async function handler(m, { sock }) {
    const text = optionalChain([m, 'access', value => value.text, 'optionalAccess', value => value.trim, 'call', value => value()])
    
    if (!text) {
        return m.reply(
            `🎸 *ᴄʜᴏʀᴅs sᴇᴀʀᴄʜ*\n\n` +
            `> Cari chord/kunci gitar lagu\n\n` +
            `> Contoh:\n` +
            `\`${m.prefix}chords komang\`\n` +
            `\`${m.prefix}chord perjalanan terindah\``
        )
    }
    
    m.react('🕕')
    
    try {
        const { data } = await axiosInterop.default.get(`https://api.neoxr.eu/api/chord?q=${encodeURIComponent(text)}&apikey=${NEOXR_APIKEY}`, {
            timeout: 30000
        })
        
        if (!optionalChain([data, 'optionalAccess', value => value.status]) || !optionalChain([data, 'optionalAccess', value => value.data, 'optionalAccess', value => value.chord])) {
            m.react('❌')
            return m.reply(`❌ Chord tidak ditemukan untuk: \`${text}\``)
        }
        
        const chord = data.data.chord

        const caption = `${chord}`
        await m.reply(caption)
        m.react('✅')
        
    } catch (err) {
        m.react('☢')
        return m.reply(errorlibInterop.default.call(void 0, m.prefix, m.command, m.pushName))
    }
}

export default createPortedPlugin({
  name: "tambahan:chords",
  commands: ["chords", "chord", "kunci", "kuncigitar"],
  pluginConfig: { isOwner: false, isPremium: false, isGroup: false },
  handler
});
