export function similarity(left, right) {
    const a = String(left ?? '').toLocaleLowerCase('id-ID')
    const b = String(right ?? '').toLocaleLowerCase('id-ID')
    if (a === b) return 1
    if (!a.length || !b.length) return 0

    let previous = Array.from({ length: b.length + 1 }, (unused, index) => index)
    for (let i = 1; i <= a.length; i++) {
        const current = [i]
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1
            current[j] = Math.min(
                current[j - 1] + 1,
                previous[j] + 1,
                previous[j - 1] + cost
            )
        }
        previous = current
    }
    return 1 - previous[b.length] / Math.max(a.length, b.length)
}

const threshold = 0.72
export async function before(m) {
    if (!m) return true
    let id = m.chat
    const quoted = m.quoted
    if (!quoted || !quoted.fromMe || !m.text || !/Ketik.*calo/i.test(String(quoted.text || '')) || /.*(calo|bantuan)/i.test(m.text))
        return !0
    this.caklontong = this.caklontong ? this.caklontong : {}
    if (!(id in this.caklontong))
        return m.reply('Soal itu telah berakhir')
    if (quoted?.id && quoted.id == this.caklontong[id][0].id) {
        let json = JSON.parse(JSON.stringify(this.caklontong[id][1]))
        if (m.text.toLowerCase() == json.jawaban.toLowerCase().trim()) {
            global.db.data.users[m.sender].exp += this.caklontong[id][2]
            await this.reply(m.chat, `*Benar!* +${this.caklontong[id][2]} XP\n${json.deskripsi}`, m)
            clearTimeout(this.caklontong[id][3])
            delete this.caklontong[id]
        } else if (similarity(m.text.toLowerCase(), json.jawaban.toLowerCase().trim()) >= threshold)
            m.reply(`*Dikit Lagi!*`)
        else
            m.reply(`*Salah!*`)
    }
    return !0
}
export const exp = 0