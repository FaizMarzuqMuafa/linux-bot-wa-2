import axiosImport from 'axios';
import { config as configjsImport } from '../../library/fiturTambahan.js';
import { errorText as errorlibImport } from '../../library/fiturTambahan.js';
import { createPortedPlugin } from '../../library/fiturTambahan.js';
function interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; } function optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }var axiosModule = axiosImport; var axiosInterop = interopRequireDefault(axiosModule);
var configjsModule = { default: configjsImport, __esModule: true }; var configjsInterop = configjsModule;
var errorlibModule = { default: errorlibImport, __esModule: true }; var errorlibInterop = errorlibModule;

const pluginConfig = {
    name: 'mcpedl',
    alias: ['mcpe', 'mcpesearch', 'searchmcpe'],
    category: 'search',
    description: 'Cari map dan addon Minecraft PE dari MCPEDL',
    usage: '.mcpe <query>',
    example: '.mcpe survival',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 8,
    energi: 1,
    isEnabled: true
}

const CUKI_APIKEY = optionalChain([configjsInterop.default, 'access', value => value.APIkey, 'optionalAccess', value => value.cuki]) || 'cuki-x'

function trimText(text, max = 60) {
    const value = (text || '').replace(/\s+/g, ' ').trim()
    if (!value) return '-'
    if (value.length <= max) return value
    return value.slice(0, max) + '...'
}

async function fetchMcpe(query) {
    const { data } = await axiosInterop.default.get(`https://api.cuki.biz.id/api/search/mcpe?apikey=${encodeURIComponent(CUKI_APIKEY)}&query=${encodeURIComponent(query)}`, {
        timeout: 30000,
        headers: {
            'x-api-key': CUKI_APIKEY,
            'user-agent': 'Mozilla/5.0'
        }
    })

    if (!optionalChain([data, 'optionalAccess', value => value.status]) || !Array.isArray(optionalChain([data, 'optionalAccess', value => value.data, 'optionalAccess', value => value.results]))) {
        throw new Error(optionalChain([data, 'optionalAccess', value => value.message]) || 'Hasil MCPEDL tidak ditemukan')
    }

    return data.data
}

async function handler(m, { sock }) {
    const query = optionalChain([m, 'access', value => value.text, 'optionalAccess', value => value.trim, 'call', value => value()])

    if (!query) {
        return m.reply(`🧱 *MCPEDL SEARCH*\n\n> Contoh:\n\`${m.prefix}mcpe survival\``)
    }

    m.react('🔍')

    try {
        const result = await fetchMcpe(query)
        const items = result.results.slice(0, 10)

        if (items.length === 0) {
            m.react('❌')
            return m.reply(`❌ Tidak ditemukan hasil MCPEDL untuk: ${query}`)
        }

        let caption = '🧱 *MCPEDL SEARCH*\n\n'
        caption += `🔎 *Query:* ${result.query || query}\n`
        caption += `📦 *Total:* ${result.total || items.length}\n`
        caption += `🌐 *Source:* ${result.source || 'mcpedl.org'}\n\n`

        items.forEach((item, index) => {
            caption += `*${index + 1}.* ${trimText(item.title)}\n`
            caption += `   ├ ⭐ Rating: ${item.rating || '-'}\n`
            caption += `   ├ ${item.link}\n\n`
        })

        const cover = optionalChain([items, 'access', value => value[0], 'optionalAccess', value => value.image])
        if (cover) {
            await sock.sendMedia(m.chat, cover, caption.trim(), m, {
                type: 'image'
            })
        } else {
            await m.reply(caption.trim())
        }

        m.react('✅')
    } catch (error) {
        console.log(error)
        m.react('☢')
        m.reply(errorlibInterop.default.call(void 0, m.prefix, m.command, m.pushName))
    }
}

export default createPortedPlugin({
  name: "tambahan:mcpedl",
  commands: ["mcpedl", "mcpe", "mcpesearch", "searchmcpe"],
  pluginConfig: { isOwner: false, isPremium: false, isGroup: false },
  handler
});
