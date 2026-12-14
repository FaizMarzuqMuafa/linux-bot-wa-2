import axiosImport from 'axios';
import { config as configjsImport } from '../../library/fiturTambahan.js';
import { errorText as errorlibImport } from '../../library/fiturTambahan.js';
import { createPortedPlugin } from '../../library/fiturTambahan.js';
function interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }var axiosModule = axiosImport; var axiosInterop = interopRequireDefault(axiosModule);
var configjsModule = { default: configjsImport, __esModule: true }; var configjsInterop = configjsModule;
var errorlibModule = { default: errorlibImport, __esModule: true }; var errorlibInterop = errorlibModule;
const pluginConfig = {
    name: 'lahelu',
    alias: ['randommeme'],
    category: 'random',
    description: 'Random gambar lahelu',
    usage: '.lahelu',
    example: '.lahelu',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true
}

async function handler(m, { sock }) {
    const api = 'https://api.cuki.biz.id/api/random/lahelu?apikey=cuki-x'
    await m.react('🕕')
    
    try {
        const res = (await axiosInterop.default.get(api)).data
        const random = res.data[Math.floor(Math.random() * res.data.length)]
        if(random.media.includes('.mp4')) {
            await sock.sendMedia(m.chat, random.media, random.title, m, {
                type: 'video'
            })
        } else {
            await sock.sendMedia(m.chat, random.media, random.title, m, {
                type: 'image'
            })
        }
        await m.react('✅')
    } catch (e) {
        await m.react('☢')
        m.reply(errorlibInterop.default.call(void 0, m.prefix, m.command, m.pushName))
    }
}

export default createPortedPlugin({
  name: "tambahan:lahelu",
  commands: ["lahelu", "randommeme"],
  pluginConfig: { isOwner: false, isPremium: false, isGroup: false },
  handler
});
