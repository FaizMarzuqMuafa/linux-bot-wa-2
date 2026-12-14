const { getDatabase } = require('../../src/lib/database')

const pluginConfig = {
    name: 'settqto',
    alias: ['settq', 'tqtoset'],
    category: 'owner',
    description: 'Mengatur tampilan tqto',
    usage: '.settqto <v1/v2/v3>',
    example: '.settqto v3',
    isOwner: true,
    cooldown: 3
}

const VARIANTS = {
    v1: { id: 1, name: 'Aesthetic', desc: 'Tampilan text panjang (default)' },
    v2: { id: 2, name: 'Table', desc: 'Tampilan tabel list member' },
    v3: { id: 3, name: 'HTML Live', desc: 'Kartu HTML animasi + foto live (rich response)' }
}

async function handler(m, { db }) {
    const database = db || await getDatabase()
    const args = m.args || []
    const variant = args[0]?.toLowerCase()

    if (variant) {
        const selected = VARIANTS[variant]

        if (!selected) {
            return m.reply('❌ Variant tidak valid!\nGunakan: v1, v2, atau v3')
        }

        database.setting('tqtoVariant', selected.id)
        await database.save()

        return m.reply(
            `✅ TQTO diubah ke *V${selected.id}*\n\n` +
            `> *${selected.name}*\n` +
            `> _${selected.desc}_`
        )
    }

    const current = Number(database.setting('tqtoVariant')) || 1

    let txt = `🎨 *SET TQTO STYLE*\n\n`
    txt += `> Variant aktif: *V${current}*\n`
    txt += `> _${VARIANTS[`v${current}`]?.name}_\n\n`

    for (const [key, val] of Object.entries(VARIANTS)) {
        const mark = val.id === current ? ' ✓' : ''
        txt += `• ${key.toUpperCase()}${mark} — ${val.desc}\n`
    }

    txt += `\nGunakan: .settqto v1 / v2 / v3`

    return m.reply(txt)
}

module.exports = {
    config: pluginConfig,
    handler
}