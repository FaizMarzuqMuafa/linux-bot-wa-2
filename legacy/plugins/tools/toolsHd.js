import { hd } from '../../lib/scrape/hd.js'

let handler = async (m, { usedPrefix, command }) => {
	let quoted = m.quoted ? m.quoted : m
	let mime = (quoted.msg || quoted).mimetype
	if (!/image/.test(mime)) return m.reply(`Kirim/Reply Foto Dengan Caption ${usedPrefix + command}`)

	let media = await quoted.download()
	let scale = /^hdr$/i.test(command) ? 4 : 2

	try {
		let res = await hd(media, scale)
		conn.sendFile(m.chat, res, 'hd.png', 'Nih Hasilnya', m)
	} catch (err) {
		return m.reply(`Gagal memproses gambar. Error: ${err.message}`)
	}
}
handler.help = ['hd', 'hdr']
handler.tags = ['tools']
handler.command = /^(hd|hdr)$/i
handler.limit = true
export default handler