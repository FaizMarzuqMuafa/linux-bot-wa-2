const { generateWAMessageFromContent, proto } = require('nakano');
const { getParticipantJid } = require('../../src/lib/lidHelper');
const sPR = require('../../src/lib/sPR.js');

const pluginConfig = {
    name: 'listgrup',
    alias: ['listgc'],
    category: 'owner',
    description: 'Menampilkan semua grup bot (ultimate clean)',
    usage: '.listgc',
    example: '.listgc',
    isOwner: true,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    isEnabled: true
}

function formatDate(ts) {
    if (!ts) return '-'
    const d = new Date(ts * 1000)
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })
}

async function listgcAnswerHandler(m, sock) {
    if (!global.sprSessions) return false;
    const session = global.sprSessions[m.sender];
    if (!session) return false;
    
    if (m.isCommand) return false; 

    // ANTI-DOUBLE REPLY
    global.sprProcessed = global.sprProcessed || new Set();
    if (global.sprProcessed.has(m.key.id)) return true;
    global.sprProcessed.add(m.key.id);
    if (global.sprProcessed.size > 100) global.sprProcessed.clear();

    const text = (m.body || m.text || '').trim();
    if (!text) return false;

    // CEK BATAL
    if (['batal', 'cancel', '#batal'].includes(text.toLowerCase())) {
        delete global.sprSessions[m.sender];
        await m.reply('✅ Sesi pengiriman SPR dibatalkan.');
        return true;
    }

    // TAHAP 1: MENUNGGU NOMOR
    if (session.step === 'WAITING_NUMBERS') {
        const nums = text.split(/[\s,]+/);
        const validJids = [];
        let invalid = false;

        for (const n of nums) {
            if (!n) continue;
            const clean = n.replace(/[^0-9]/g, '');
            if (clean.length < 10) { 
                invalid = true; 
                break; 
            }
            let num = clean.startsWith('0') ? '62' + clean.slice(1) : clean;
            validJids.push(num + '@s.whatsapp.net');
        }

        if (invalid || validJids.length === 0) {
            await m.reply('❌ Ada nomor yang tidak valid (minimal 10 digit).\nSilakan ketik ulang *SEMUA* nomor dengan benar.\nAtau ketik *batal* untuk membatalkan.');
            return true;
        }

        session.numbers = validJids;
        session.step = 'WAITING_TEXT';
        
        let numList = validJids.map((j, i) => `┃ ${i+1}. ${j.split('@')[0]}`).join('\n');

        await m.reply(
            `✅ *Nomor Diterima (${validJids.length} Target)*\n\n` +
            `╭┈┈⬡「 🎯 *ɪɴғᴏ ɢʀᴜᴘ* 」\n` +
            `┃ 🏷️ Nama : *${session.groupName}*\n` +
            `┃ 🆔 ID   : \`${session.group}\`\n` +
            `┃\n` +
            `┃ 👥 *Daftar Target:*\n${numList}\n` +
            `╰┈┈┈┈┈┈┈┈⬡\n\n` +
            `Sekarang ketik *teks pesan* yang ingin dikirim ke grup:\nAtau ketik *batal* untuk membatalkan.`
        );
        return true;
    }

    // TAHAP 2: MENUNGGU TEKS PESAN
    if (session.step === 'WAITING_TEXT') {
        const messagePayload = {
            extendedTextMessage: {
                text: text,
                contextInfo: { mentionedJid: session.numbers }
            }
        }

        try {
            await m.react('🕕');
            
            // [PERBAIKAN LID] Ambil data member grup dan cari LID-nya
            const meta = await sock.groupMetadata(session.group);
            const participants = meta.participants || [];
            const finalTargetJids = [];

            for (const targetNum of session.numbers) {
                let found = false;
                for (const p of participants) {
                    // Cocokkan nomor HP target dengan jid/pn milik member grup
                    if (p.jid === targetNum || p.pn === targetNum || p.id === targetNum) {
                        finalTargetJids.push(p.id); // p.id adalah LID (yang dibutuhkan sPR)
                        if (p.jid) finalTargetJids.push(p.jid);
                        found = true;
                        break;
                    }
                }
                if (!found) finalTargetJids.push(targetNum); // Fallback jika tidak ketemu
            }

            // Hapus duplikat
            const uniqueTargets = [...new Set(finalTargetJids)];

            const msgId = await sPR(sock, session.group, messagePayload, {
                mode: "include",
                target: uniqueTargets
            })
            
            delete global.sprSessions[m.sender]
            await m.react('✅');
            
            await m.reply(
                `✅ *SPR TERKIRIM*\n\n` +
                `╭┈┈⬡「 📋 *ʀᴇᴘᴏʀᴛ* 」\n` +
                `┃ 🏷️ Grup : *${session.groupName}*\n` +
                `┃ 👤 Target: *${session.numbers.length} nomor*\n` +
                `┃ 🆔 ID   : \`${msgId}\`\n` +
                `╰┈┈┈┈┈┈┈┈⬡`
            )
        } catch (e) {
            delete global.sprSessions[m.sender]
            await m.react('❌');
            await m.reply(`❌ Gagal SPR: ${e.message}`)
        }
        return true;
    }

    return false;
}

async function handler(m, { sock, config: botConfig }) {
    try {
        if (m.fromMe) return

        const textMsg = m.text?.trim() || ''
        const prefix = m.prefix || botConfig.command?.prefix || '.'

// ==========================================
// FITUR: HANDLE BUTTON SPR DARI LISTGC
// ==========================================
if (textMsg.toLowerCase().startsWith('#spr ')) {
    const targetGroupJid = textMsg.split(' ')[1] // Mengambil ID Grup langsung
    
    if (!targetGroupJid || !targetGroupJid.endsWith('@g.us')) {
        return m.reply('❌ ID Grup tidak valid. Silakan klik ulang dari menu.')
    }

    // Ambil nama grup dari cache (jika ada)
    const groups = await sock.groupFetchAllParticipating()
    const groupData = groups[targetGroupJid]

    global.sprSessions = global.sprSessions || {}
    global.sprSessions[m.sender] = { 
        step: 'WAITING_NUMBERS', 
        group: targetGroupJid,
        groupName: groupData ? groupData.subject : targetGroupJid
    }
    
    return m.reply(
        `🌸 *Sesi SPR Dimulai*\n\n` +
        `╭┈┈⬡「 🎯 *ɪɴғᴏ ɢʀᴜᴘ* 」\n` +
        `┃ 🏷️ Nama : *${global.sprSessions[m.sender].groupName}*\n` +
        `┃ 🆔 ID   : \`${targetGroupJid}\`\n` +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `Silakan ketik *nomor target* (bisa lebih dari satu, pisahkan dengan spasi).\n` +
        `Contoh: 628xxx 628yyy\n\n` +
        `Ketik *batal* untuk membatalkan.`
    )
}

        // ==========================================
        // FITUR: LISTGC SMALL
        // ==========================================
        if (textMsg.toLowerCase() === 'small') {
            const groups = await sock.groupFetchAllParticipating()
            const groupIds = Object.keys(groups)
            if (!groupIds.length) return m.reply('📭 Bot belum join grup manapun.')

            global.gcMap = {}
            global.gcList = []
            
            let smallText = `🌸 *Itsuki Short Group List*\n\n`
            let groupList = groupIds.map(id => ({ id, ...groups[id] }))
            groupList.sort((a, b) => a.subject.localeCompare(b.subject))

            let no = 1
            for (let g of groupList) {
                global.gcMap[no] = g.id
                global.gcList.push({ no, id: g.id, name: g.subject, count: g.participants?.length || 0 })
                smallText += `[${no}] ${g.subject}\n`
                no++
            }
            
            smallText += `\nGunakan indeks angka untuk perintah .ctrlgc`
            return m.reply(smallText)
        }

        // ==========================================
        // FITUR: LISTGC FULL (INTERAKTIF)
        // ==========================================
        const saluranId = botConfig.saluran?.id || 'https://whatsapp.com/channel/0029VbDytkmBqbrF0rFKr12w'
        const saluranName = botConfig.saluran?.name || botConfig.bot?.name || 'Itsuki-Bot'

        const groups = await sock.groupFetchAllParticipating()
        const groupIds = Object.keys(groups)

        if (!groupIds.length) return m.reply('📭 Bot belum join grup manapun.')

        global.gcMap = {}
        global.gcList = []

        let totalMember = 0, totalAdmin = 0, allMentions = []
        let largest = { name: '-', size: 0 }, smallest = { name: '-', size: Infinity }
        let groupList = []

        for (let id of groupIds) {
            let g = groups[id]
            let members = g.participants || []
            let admins = members.filter(p => p.admin)
            let memberCount = members.length
            
            totalMember += memberCount
            totalAdmin += admins.length
            if (memberCount > largest.size) largest = { name: g.subject, size: memberCount }
            if (memberCount < smallest.size) smallest = { name: g.subject, size: memberCount }
            
            groupList.push({ id, ...g, memberCount })
        }

        groupList.sort((a, b) => b.memberCount - a.memberCount)

        let teks = `🌸 *Itsuki Ultimate Group Manager* ✨\n`
        teks += `╭━━━〔 📊 GLOBAL STATS 〕━━━⬣\n`
        teks += `┃ 📋 Total Grup   : ${groupIds.length}\n`
        teks += `┃ 👥 Total Member : ${totalMember}\n`
        teks += `┃ 👑 Total Admin  : ${totalAdmin}\n`
        teks += `┃ 🏆 Terbesar     : ${largest.name} (${largest.size})\n`
        teks += `┃ 🧊 Terkecil     : ${smallest.name} (${smallest.size})\n`
        teks += `╰━━━━━━━━━━━━━━━━⬣\n\n`

        let no = 1

        for (let g of groupList) {
            let members = g.participants || []
            let admins = members.filter(p => p.admin)
            
            let botId = sock.user?.id || ''
            let botLid = sock.user?.lid || ''
            let botData = members.find(p => p.id === botId || p.id === botLid || p.jid === botId)
            let botAdmin = botData?.admin ? true : false

            let adminList = admins.slice(0, 5).map(a => {
                let jid = getParticipantJid(a)
                allMentions.push(jid)
                return '@' + jid.split('@')[0]
            }).join(', ') || '-'

            let desc = g.desc ? g.desc.slice(0, 60) + '...' : '-'
            let status = g.announce ? '🔒 Tertutup' : '🔓 Terbuka'
            let created = formatDate(g.creation)
            let ephemeral = g.ephemeralDuration ? `${g.ephemeralDuration}s` : 'Off'

            teks += `╭━━━〔 ${no} 〕━━━⬣\n`
            teks += `┃ 🏷️ Nama     : ${g.subject}\n`
            teks += `┃ 🆔 ID       : ${g.id}\n`
            teks += `┃ 👑 Owner    : ${g.owner || '-'}\n`
            teks += `┃ 👥 Member   : ${members.length}\n`
            teks += `┃ 🛡️ Admin    : ${admins.length}\n`
            teks += `┃ 📢 Status   : ${status}\n`
            teks += `┃ 🤖 Bot      : ${botAdmin ? 'Admin ✅' : 'Member ❌'}\n`
            teks += `┃ ⏳ Ephemeral: ${ephemeral}\n`
            teks += `┃ 🕒 Dibuat   : ${created}\n`
            teks += `┃ 🧾 Desk     : ${desc}\n`
            teks += `┃ 👑 Admin    : ${adminList}\n`
            teks += `╰━━━━━━━━━━━━━━━━⬣\n\n`

            global.gcMap[no] = g.id
            global.gcList.push({ no, id: g.id, name: g.subject, count: members.length })
            no++
        }

        teks += `🌸 *Control Center* 🎛️\n`
        teks += `╭━━━〔 🎯 CTRLGC 〕━━━⬣\n`
        teks += `┃ #open | #close | #leave\n`
        teks += `┃ #setname | #setdesk (reply teks)\n`
        teks += `┃ #setpp (reply gambar)\n`
        teks += `┃ #spr (Private Relay)\n`
        teks += `┃ ketik .listgc small untuk list singkat\n`
        teks += `╰━━━━━━━━━━━━━━━━⬣\n\n`
        teks += `✨ *Idol juga kenal semua adminnya~* ✨`

        // BUTTON FIX: Mengirim ID Grup langsung, bukan index nomor
        const gcRows = (aksi) => global.gcList.map(g => ({
            title: `[${g.no}] ${g.name.slice(0, 24)}`,
            description: `👥 ${g.count} member`,
            id: `${prefix}listgc ${aksi} ${g.id}`
        }))

        const buttons = [
            { name: 'single_select', buttonParamsJson: JSON.stringify({ title: '🔓 Open Grup', sections: [{ title: '🔓 PILIH GRUP', rows: gcRows('#open') }], has_multiple_buttons: true }) },
            { name: 'single_select', buttonParamsJson: JSON.stringify({ title: '🔒 Close Grup', sections: [{ title: '🔒 PILIH GRUP', rows: gcRows('#close') }], has_multiple_buttons: true }) },
            { name: 'single_select', buttonParamsJson: JSON.stringify({ title: '🎯 SPR (Rahasia)', sections: [{ title: '🎯 PILIH GRUP', rows: gcRows('#spr') }], has_multiple_buttons: true }) }
        ]

        const msg = generateWAMessageFromContent(m.chat, {
            viewOnceMessage: {
                message: {
                    messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
                    interactiveMessage: proto.Message.InteractiveMessage.create({
                        contextInfo: {
                            mentionedJid: allMentions.length ? allMentions : [m.sender],
                            forwardingScore: 19, isForwarded: true,
                            forwardedNewsletterMessageInfo: { newsletterJid: saluranId, newsletterName: saluranName, serverMessageId: 127 }
                        },
                        header: proto.Message.InteractiveMessage.Header.create({ title: `🌸 Group Manager`, hasMediaAttachment: false }),
                        body: proto.Message.InteractiveMessage.Body.create({ text: teks }),
                        footer: proto.Message.InteractiveMessage.Footer.create({ text: `© ${botConfig.bot?.name || 'Itsuki-Bot'} • ${groupIds.length} Grup` }),
                        nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
                            buttons,
                            messageParamsJson: JSON.stringify({
                                bottom_sheet: { in_thread_buttons_limit: 2, divider_indices: [1, 2, 3], list_title: '🌸 Group Control', button_title: '⚙️ Pilih Aksi' }
                            })
                        })
                    })
                }
            }
        }, { userJid: sock.user?.id, quoted: m })

        await sock.relayMessage(msg.key.remoteJid, msg.message, { messageId: msg.key.id })

    } catch (err) {
        console.error('[LISTGC ERROR]', err)
        m.reply(`🌸 *Itsuki Error*\n\n⚠️ ${err.message}`)
    }
}

module.exports = { 
    config: pluginConfig, 
    handler,
    listgcAnswerHandler // Ekspor handler global agar bisa menangkap input tanpa prefix
}