import { config as configjsImport } from '../../library/fiturTambahan.js';
import { errorText as errorlibImport } from '../../library/fiturTambahan.js';
import { f as httplibImport } from '../../library/fiturTambahan.js';
import { createPortedPlugin } from '../../library/fiturTambahan.js';
function interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }var configjsModule = { default: configjsImport, __esModule: true }; var configjsInterop = configjsModule;
var httplibModule = { f: httplibImport, __esModule: true };
var errorlibModule = { default: errorlibImport, __esModule: true }; var errorlibInterop = errorlibModule;
const pluginConfig = {
    name: 'text2img3',
    alias: [],
    category: 'ai',
    description: 'Generate gambar dari teks dengan AI',
    usage: '.txt2img <prompt> | <style>',
    example: '.txt2img beautiful sunset | anime',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 30,
    energi: 1,
    isEnabled: true
}

const STYLES = ['photorealistic', 'digital-art', 'impressionist', 'anime', 'fantasy', 'sci-fi', 'vintage']

async function handler(m, { sock }) {
    const input = m.args.join(' ')
    if (!input) {
        return m.reply(
            `🎨 *ᴛᴇxᴛ ᴛᴏ ɪᴍᴀɢᴇ*\n\n` +
            `> Generate gambar dari teks dengan AI\n\n` +
            `\`Contoh: ${m.prefix}txt2img beautiful sunset | anime\`\n\n` +
            `🎭 *sᴛʏʟᴇs*\n` +
            `> \`${STYLES.join(', ')}\``
        )
    }

    const [prompt, styleInput] = input.split('|').map(s => s.trim())
    const style = STYLES.includes(styleInput) ? styleInput : 'anime'

    m.react('🕕')

    try {
        const { data } = await httplibModule.f.call(void 0, `https://api.neoxr.eu/api/stablediff?prompt=${encodeURIComponent(prompt)}&model=default&orientation=potrait&apikey=${configjsInterop.default.APIkey.neoxr}`)

        await sock.sendMedia(m.chat, data.url, null, m, {
            type: 'image'
        })

    } catch (error) {
        m.react('☢')
        m.reply(errorlibInterop.default.call(void 0, m.prefix, m.command, m.pushName))
    }
}

export default createPortedPlugin({
  name: "tambahan:text2img3",
  commands: ["text2img3"],
  pluginConfig: { isOwner: false, isPremium: false, isGroup: false },
  handler
});
