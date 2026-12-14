import axiosImport from 'axios';
import fsImport from 'node:fs';
import pathImport from 'node:path';
import { createPortedPlugin } from '../../library/fiturTambahan.js';
function interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }var axiosModule = axiosImport; var axiosInterop = interopRequireDefault(axiosModule);
var fsModule = fsImport; var fsInterop = interopRequireDefault(fsModule);
var pathModule = pathImport; var pathInterop = interopRequireDefault(pathModule);
const pluginConfig = {
    name: 'ukhty',
    alias: ['ukht'],
    category: 'asupan',
    description: 'Video ukhty',
    usage: '.ukhty',
    example: '.ukhty',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

function loadJsonData(filename) {
    try {
        const filePath = pathInterop.default.join(process.cwd(), 'src', 'tiktok', filename)
        if (fsInterop.default.existsSync(filePath)) {
            return JSON.parse(fsInterop.default.readFileSync(filePath, 'utf-8'))
        }
    } catch (e) {}
    return []
}

async function handler(m, { sock }) {
    m.react('🕕')
    
    try {
        const data = loadJsonData('ukhty.json')
        
        if (data.length === 0) {
            m.react('❌')
            return m.reply(`❌ Data tidak tersedia`)
        }
        
        const item = data[Math.floor(Math.random() * data.length)]
        
        await sock.sendMedia(m.chat, item.url, null, m, {
            type: 'video'
        })
        m.react('✅')
        
    } catch (error) {
        m.react('❌')
        m.reply(`❌ *ᴇʀʀᴏʀ*\n\n> Video tidak ditemukan`)
    }
}

export default createPortedPlugin({
  name: "tambahan:ukhty",
  commands: ["ukhty", "ukht"],
  pluginConfig: { isOwner: false, isPremium: false, isGroup: false },
  handler
});
