import axiosImport from 'axios';
import fsImport from 'node:fs';
import pathImport from 'node:path';
import { f as httplibImport } from '../../library/fiturTambahan.js';
import { createPortedPlugin } from '../../library/fiturTambahan.js';
function interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; }var axiosModule = axiosImport; var axiosInterop = interopRequireDefault(axiosModule);
var fsModule = fsImport; var fsInterop = interopRequireDefault(fsModule);
var pathModule = pathImport; var pathInterop = interopRequireDefault(pathModule);
var httplibModule = { f: httplibImport, __esModule: true };
const pluginConfig = {
    name: 'bocil',
    alias: ['bocilvid'],
    category: 'asupan',
    description: 'Video bocil',
    usage: '.bocil',
    example: '.bocil',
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
        const data = loadJsonData('bocil.json')
        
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
  name: "tambahan:bocil",
  commands: ["bocil", "bocilvid"],
  pluginConfig: { isOwner: false, isPremium: false, isGroup: false },
  handler
});
