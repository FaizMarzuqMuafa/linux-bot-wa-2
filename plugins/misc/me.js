import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';
import toolsLimit from '../../library/toolsLimit.js';

globalThis.__xeryuuToolsLimit = toolsLimit;

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "me":
{
    const name = String(m.pushName || m.sender.split('@')[0] || 'User').slice(0, 64)
    const economyUser = economy.getUser(m.sender)
    const accountData = global.db?.users?.[m.sender] || {}
    const limitUnlimited = Boolean(isOwner || (typeof isCreator !== 'undefined' && isCreator) || m.isDeveloper)
    const limitInfo = globalThis.__xeryuuToolsLimit.getUsage(m.sender, Boolean(isPremium))
    const limitRemainText = limitUnlimited ? '∞' : \`\${limitInfo.remaining}/\${limitInfo.max}\`
    const limitUsedText = limitUnlimited ? 'Tanpa batas' : \`\${limitInfo.used} terpakai\`
    const limitResetText = (() => {
        try {
            const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date())
            const get = type => Number(parts.find(part => part.type === type)?.value) || 0
            const minutesLeft = Math.max(1, 1440 - (get('hour') * 60 + get('minute')))
            const hours = Math.floor(minutesLeft / 60)
            const minutes = minutesLeft % 60
            return hours ? \`\${hours} jam \${minutes} menit lagi\` : \`\${minutes} menit lagi\`
        } catch { return '00.00 WIB' }
    })()
    const gameBalance = Number(economy.getBalance(m.sender) || 0)
    const level = Math.max(1, Number(economyUser?.level || 1))
    const role = m.isDeveloper ? 'Developer' : isOwner ? 'Owner' : isPremium ? 'Premium' : 'User Biasa'
    let bio = 'Bio belum tersedia.'
    try {
        const status = await conn.fetchStatus(m.sender)
        if (typeof status?.status === 'string' && status.status.trim()) bio = status.status.trim()
    } catch {}

    const chatStats = loadUserChatStats()[m.sender] || {}
    let legacyGroupChatCount = 0
    const legacyGroupIds = new Set()
    try {
        const legacyStats = loadStats()
        for (const [groupId, dayRecords] of Object.entries(legacyStats)) {
            let userMessages = 0
            for (const dayRecord of Object.values(dayRecords || {})) {
                userMessages += Math.max(0, Number(dayRecord?.[m.sender] || 0))
            }
            if (userMessages > 0) {
                legacyGroupChatCount += userMessages
                legacyGroupIds.add(groupId)
            }
        }
    } catch (error) {
        console.error('[ME LEGACY STATS]', error?.message || error)
    }
    const storedTotalChats = Math.max(0, Number(chatStats.totalChats) || 0)
    const groupChatCount = Math.max(0, Number(chatStats.totalGroupChats) || legacyGroupChatCount)
    const privateChatCount = Math.max(0, Number(chatStats.totalPrivateChats) || 0)
    const totalChatCount = Math.max(storedTotalChats, groupChatCount + privateChatCount)
    const chatGroupIds = new Set([
        ...legacyGroupIds,
        ...Object.keys(chatStats.groups && typeof chatStats.groups === 'object' ? chatStats.groups : {})
    ])
    const activeGroupCount = chatGroupIds.size

    let cardBuffer = null
    try {
        let canvasLib
        try { canvasLib = (canvasModule.default ?? canvasModule) } catch { canvasLib = require('@napi-rs/canvas') }
        const { createCanvas, loadImage } = canvasLib
        const width = 1100, height = 800
        const canvas = createCanvas(width, height)
        const ctx = canvas.getContext('2d')
        const bg = ctx.createLinearGradient(0, 0, width, height)
        bg.addColorStop(0, '#080b16'); bg.addColorStop(.55, '#111a32'); bg.addColorStop(1, '#071d29')
        ctx.fillStyle = bg; ctx.fillRect(0, 0, width, height)
        const glow = ctx.createRadialGradient(170, 150, 15, 170, 150, 360)
        glow.addColorStop(0, 'rgba(41,217,255,.23)'); glow.addColorStop(1, 'rgba(41,217,255,0)')
        ctx.fillStyle = glow; ctx.fillRect(0, 0, width, height)
        ctx.save(); ctx.globalAlpha = .09; ctx.strokeStyle = '#56e9ff'; ctx.lineWidth = 1
        for (let x = 22; x < width; x += 36) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke() }
        for (let y = 18; y < height; y += 36) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke() }
        ctx.restore()
        const rr = (x, y, w, h, r, fill, stroke = null) => {
            ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r)
            ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r)
            ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke() }
        }
        rr(22, 22, width - 44, height - 44, 28, 'rgba(3,10,23,.68)', 'rgba(67,214,255,.62)')
        rr(54, 56, 990, 142, 22, 'rgba(13,24,44,.88)', 'rgba(67,214,255,.28)')
        let avatarImage = null
        try {
            const photoUrl = await conn.profilePictureUrl(m.sender, 'image')
            if (photoUrl) {
                const response = await axios.get(photoUrl, { responseType: 'arraybuffer', timeout: 9000, maxContentLength: 5 * 1024 * 1024 })
                avatarImage = await loadImage(Buffer.from(response.data))
            }
        } catch {}
        ctx.save(); ctx.beginPath(); ctx.arc(129, 126, 52, 0, Math.PI * 2); ctx.closePath(); ctx.clip()
        if (avatarImage) {
            const side = Math.min(avatarImage.width || 1, avatarImage.height || 1)
            ctx.drawImage(avatarImage, ((avatarImage.width || side) - side) / 2, ((avatarImage.height || side) - side) / 2, side, side, 77, 74, 104, 104)
        } else {
            ctx.fillStyle = '#0a3144'; ctx.fillRect(77, 74, 104, 104)
            ctx.fillStyle = '#83efff'; ctx.font = '900 44px Arial'; ctx.textAlign = 'center'; ctx.fillText(name.trim().charAt(0).toUpperCase() || 'U', 129, 141)
        }
        ctx.restore(); ctx.beginPath(); ctx.arc(129, 126, 56, 0, Math.PI * 2); ctx.strokeStyle = '#33dfff'; ctx.lineWidth = 4; ctx.stroke()
        ctx.textAlign = 'left'; ctx.fillStyle = '#70eaff'; ctx.font = '800 15px Arial'; ctx.fillText('XERYUU USER CARD  /  V18', 220, 91)
        ctx.fillStyle = '#f4fbff'; ctx.font = '900 38px Arial'; ctx.fillText(name.slice(0, 26), 220, 138)
        ctx.fillStyle = '#9bb7cb'; ctx.font = '600 18px Arial'; ctx.fillText(\`@\${m.sender.split('@')[0]}\`.slice(0, 38), 220, 171)
        const accent = role === 'Developer' ? '#f5c65b' : role === 'Owner' ? '#ffb46c' : role === 'Premium' ? '#b79bff' : '#53dfb5'
        rr(820, 91, 186, 44, 15, \`\${accent}20\`, \`\${accent}aa\`)
        ctx.fillStyle = accent; ctx.font = '900 16px Arial'; ctx.textAlign = 'center'; ctx.fillText(role.toUpperCase(), 913, 119)
        const metrics = [
            ['TOTAL CHAT', totalChatCount.toLocaleString('id-ID')],
            ['CHAT GRUP', groupChatCount.toLocaleString('id-ID')],
            ['CHAT PRIBADI', privateChatCount.toLocaleString('id-ID')],
            ['GRUP AKTIF', activeGroupCount.toLocaleString('id-ID')],
            ['LEVEL / XP', \`\${level} / \${Number(economyUser?.xp || 0).toLocaleString('id-ID')}\`],
            ['SALDO GAME', \`Rp\${gameBalance.toLocaleString('id-ID')}\`],
            ['LIMIT TOOLS', limitRemainText],
            ['RESET LIMIT', limitResetText.replace(' lagi', '')]
        ]
        metrics.forEach((item, i) => {
            const col = i % 4
            const row = Math.floor(i / 4)
            const x = 54 + col * 250
            const y = 222 + row * 135
            rr(x, y, 232, 116, 18, 'rgba(14,27,49,.93)', 'rgba(67,214,255,.24)')
            ctx.textAlign = 'left'
            ctx.fillStyle = '#91a9c2'
            ctx.font = '800 13px Arial'
            ctx.fillText(item[0], x + 16, y + 30)
            ctx.fillStyle = '#f7fcff'
            ctx.font = '900 24px Arial'
            ctx.fillText(String(item[1]).slice(0, 17), x + 16, y + 72)
        })
        rr(54, 500, 992, 210, 18, 'rgba(10,19,36,.9)', 'rgba(67,214,255,.22)')
        ctx.textAlign = 'left'
        ctx.fillStyle = '#70eaff'
        ctx.font = '800 16px Arial'
        ctx.fillText('BIO WHATSAPP', 80, 538)
        ctx.fillStyle = '#dfeaf8'
        ctx.font = '500 20px Arial'
        const bioText = bio.replace(/\\s+/g, ' ').slice(0, 185)
        const words = bioText.split(' ')
        let line = ''
        const lines = []
        for (const word of words) {
            const next = line ? \`\${line} \${word}\` : word
            if (ctx.measureText(next).width > 900 && line) {
                lines.push(line)
                line = word
            } else {
                line = next
            }
            if (lines.length >= 5) break
        }
        if (line && lines.length < 5) lines.push(line)
        lines.forEach((lineText, i) => ctx.fillText(lineText, 80, 580 + i * 29))
        ctx.fillStyle = '#6e879f'
        ctx.font = '600 12px Arial'
        ctx.fillText('XERYUU-MD  •  PROFILE CARD', 58, 760)
        ctx.textAlign = 'right'
        ctx.fillText(new Date().toLocaleDateString('id-ID'), 1020, 760)
        cardBuffer = canvas.toBuffer('image/png')
    } catch (error) {
        console.error('[ME CARD RENDER]', error?.stack || error)
    }

    // Gaya kartu terbuka (tanpa garis kanan) supaya rapi di WhatsApp yang berfont proporsional.
    const caption =
        \`╭──「 👤 *PROFIL PENGGUNA* 」\\n\` +
        \`│\\n\` +
        \`│ Nama: \${name}\\n\` +
        \`│ Nomor: \${m.sender.split('@')[0]}\\n\` +
        \`│ Status: \${role}\\n\` +
        \`│ Bio: \${bio.replace(/[\\r\\n]+/g, ' ').slice(0, 160)}\\n\` +
        \`│\\n\` +
        \`├─「 📊 *STATISTIK* 」\\n\` +
        \`│ Total chat: \${totalChatCount.toLocaleString('id-ID')}\\n\` +
        \`│ Chat grup: \${groupChatCount.toLocaleString('id-ID')}\\n\` +
        \`│ Chat pribadi: \${privateChatCount.toLocaleString('id-ID')}\\n\` +
        \`│ Grup aktif: \${activeGroupCount.toLocaleString('id-ID')}\\n\` +
        \`│ Saldo game: Rp\${gameBalance.toLocaleString('id-ID')}\\n\` +
        \`│ Level / XP: \${level} / \${Number(economyUser?.xp || 0).toLocaleString('id-ID')}\\n\` +
        \`│ Limit tools: \${limitRemainText} (\${limitUsedText})\\n\` +
        \`│ Reset limit: 00.00 WIB • \${limitResetText}\\n\` +
        \`╰──────────\`
    if (cardBuffer) return conn.sendMessage(m.chat, { image: cardBuffer, caption }, { quoted: m })
    return replyV1(caption)
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:me",
  commands: ["me"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
