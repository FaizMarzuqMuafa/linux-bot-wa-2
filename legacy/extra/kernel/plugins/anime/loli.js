Object.defineProperty(exports, '__esModule', { value: true });
const __vxDef = (m) => (m && m.__esModule ? m.default : m); __vxDef.req = (s) => require(s);
const __vx_mlnhvy = __vxDef.req("axios"); const axios = __vxDef(__vx_mlnhvy);let handler = async (m, { sock, reply }) => {
    try {
        const { data } = await axios.get('https://raw.githubusercontent.com/ShirokamiRyzen/WAbot-DB/main/fitur_db/anime_loli.json', { timeout: 20000 })
        if (!Array.isArray(data) || !data.length) return reply('❌ Data gambar kosong.')
        const url = data[Math.floor(Math.random() * data.length)]
        return await sock.sendMessage(m.chat, { image: { url }, caption: 'Nih Kak' }, { quoted: m })
    } catch (e) {
        return reply(`❌ Gagal mengambil gambar: ${e.response?.status || e.message}`)
    }
}

handler.command = ['loli']
handler.help = ['loli']
handler.tags = ['anime']
handler.limit = true

exports.default = handler

;
