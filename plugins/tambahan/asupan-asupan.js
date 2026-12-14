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
    name: 'asupan',
    alias: ['asupanrandom'],
    category: 'asupan',
    description: 'Random video asupan',
    usage: '.asupan',
    example: '.asupan',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true
}

function loadJsonData() {
    const tiktokDir = pathInterop.default.join(process.cwd(), 'src', 'tiktok')
    const files = ['bocil.json', 'gheayubi.json', 'kayes.json', 'notnot.json', 'panrika.json', 'santuy.json', 'tiktokgirl.json', 'ukhty.json']
    let allUrls = []
    
    for (const file of files) {
        try {
            const filePath = pathInterop.default.join(tiktokDir, file)
            if (fsInterop.default.existsSync(filePath)) {
                const data = JSON.parse(fsInterop.default.readFileSync(filePath, 'utf-8'))
                allUrls = allUrls.concat(data.map(d => d.url))
            }
        } catch (e) {}
    }
    
    return allUrls
}

async function handler(m, { sock }) {
    m.react('🕕')
    
    try {
        const urls = loadJsonData()
        
        if (urls.length === 0) {
            m.react('❌')
            return m.reply(`❌ Data asupan tidak tersedia`)
        }
        
        const url = urls[Math.floor(Math.random() * urls.length)]
        
        const res = await httplibModule.f.call(void 0, url, 'arrayBuffer')
        
        m.react('✅')
        
        await sock.sendMedia(m.chat, Buffer.from(res), null, m, {
            type: 'video'
        })
        
    } catch (error) {
        m.react('❌')
        m.reply(`❌ *ᴇʀʀᴏʀ*\n\n> Video asupan tidak ditemukan`)
    }
}

export default createPortedPlugin({
  name: "tambahan:asupan",
  commands: ["asupan", "asupanrandom"],
  pluginConfig: { isOwner: false, isPremium: false, isGroup: false },
  handler
});
