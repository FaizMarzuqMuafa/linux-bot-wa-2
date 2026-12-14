import awesomephonenumberImport from 'awesome-phonenumber';
import momenttimezoneImport from 'moment-timezone';
import { config as configjsImport } from '../../library/fiturTambahan.js';
import { createPortedPlugin } from '../../library/fiturTambahan.js';
import { resolveToPhoneJid } from '../../library/mentionResolver.js';
function interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; } function optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }var momenttimezoneModule = momenttimezoneImport; var momenttimezoneInterop = interopRequireDefault(momenttimezoneModule);
var awesomephonenumberModule = awesomephonenumberImport; var awesomephonenumberInterop = interopRequireDefault(awesomephonenumberModule);
var configjsModule = { default: configjsImport, __esModule: true }; var configjsInterop = configjsModule;
const pluginConfig = {
    name: 'wastalk',
    alias: ['whatsappstalk', 'stalkwa'],
    category: 'stalker',
    description: 'Stalk profile WhatsApp',
    usage: '.wastalk <nomor/tag>',
    example: '.wastalk 6281234567890',
    isGroup: false,
    isBotAdmin: false,
    isAdmin: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true
};

let regionNames = new Intl.DisplayNames(['en'], {
    type: 'region'
});

async function handler(m, { sock }) {
    const text = m.text;
    const fromJid = optionalChain([m, 'access', value => value.quoted, 'optionalAccess', value => value.sender]) || optionalChain([m, 'access', value => value.mentionedJid, 'optionalAccess', value => value[0]]);
    if (!fromJid && !text) {
        return m.reply(`Example: ${m.prefix}${m.command} @tag / 628xxx`);
    }

    let num;
    let resolvedName = '';
    if (fromJid) {
        // Reply/tag di grup berbasis LID memberi "xxxx@lid". Angkanya BUKAN nomor telepon, jadi harus dipetakan
        // ke nomor asli dulu; kalau tidak, WhatsApp menjawab "tidak terdaftar" padahal akunnya ada.
        const resolved = await resolveToPhoneJid(sock, m.chat, fromJid).catch(() => ({}));
        resolvedName = resolved.name || '';
        if (resolved.pn) {
            num = resolved.pn;
        } else if (/@lid$/i.test(String(fromJid))) {
            return m.reply('⚠️ Nomor asli akun ini disembunyikan WhatsApp (ID privat), jadi belum bisa dicek lewat tag/reply.\nKirim nomornya langsung, contoh: ' + m.prefix + m.command + ' 628xxxxxxxxxx');
        } else {
            num = String(fromJid).replace(/:\d+(?=@)/, '');
        }
    } else {
        const digits = String(text).replace(/\D/g, '');
        if (!/^\d{7,15}$/.test(digits)) {
            return m.reply(`⚠️ Nomor tidak valid. Gunakan kode negara tanpa spasi/simbol.\nExample: ${m.prefix}${m.command} 6281234567890`);
        }
        num = digits + '@s.whatsapp.net';
    }

    try {
        // onWhatsApp kadang gagal/kosong sesaat; diulang sekali sebelum menyimpulkan nomor itu tidak terdaftar.
        let onWa = null;
        let lookupFailed = false;
        for (let attempt = 0; attempt < 2; attempt++) {
            try {
                onWa = await sock.onWhatsApp(num);
                lookupFailed = false;
            } catch (e) {
                lookupFailed = true;
            }
            if (optionalChain([onWa, 'optionalAccess', value => value[0], 'optionalAccess', value => value.exists])) break;
            if (attempt === 0) await new Promise(resolve => setTimeout(resolve, 800));
        }
        if (!optionalChain([onWa, 'optionalAccess', value => value[0], 'optionalAccess', value => value.exists])) {
            if (lookupFailed || !Array.isArray(onWa)) {
                return m.reply('⚠️ Pengecekan WhatsApp sedang gagal, coba lagi sebentar. Ini bukan berarti nomornya tidak terdaftar.');
            }
            return m.reply('❌ User not exists on WhatsApp');
        }
        // Gunakan JID resmi yang dikembalikan WhatsApp untuk semua query berikutnya.
        if (onWa[0].jid) num = onWa[0].jid;

        let img = 'https://telegra.ph/file/70e8de9b1879568954f09.jpg';
        try {
            img = await sock.profilePictureUrl(num, 'image');
        } catch (e) {
            try { img = await sock.profilePictureUrl(num, 'preview') || img; } catch (e2) {}
        }

        // fetchStatus bentuknya beda antar versi Baileys: {status, setAt} atau [{id, status: {status, setAt}}].
        let bio = {};
        for (let attempt = 0; attempt < 2; attempt++) {
            try {
                const raw = await sock.fetchStatus(num);
                const item = Array.isArray(raw) ? raw[0] : raw;
                const inner = item && typeof item.status === 'object' && item.status !== null ? item.status : item;
                if (inner && (inner.status || inner.setAt)) {
                    bio = { status: typeof inner.status === 'string' ? inner.status : '', setAt: inner.setAt || optionalChain([item, 'optionalAccess', value => value.setAt]) };
                    break;
                }
            } catch (e) {}
            if (attempt === 0) await new Promise(resolve => setTimeout(resolve, 500));
        }

        let name = 'Unknown';
        try {
            name = resolvedName || await sock.getName(num) || num.split('@')[0];
        } catch (e) {
            name = resolvedName || name;
        }

        let business = null;
        try {
            business = await sock.getBusinessProfile(num);
        } catch (e) {}

        let format, country;
        try {
            format = awesomephonenumberInterop.default.call(void 0, `+${num.split('@')[0]}`);
            if (!format.isValid()) {
                console.log('PhoneNum invalid for:', num);
            }
            country = regionNames.of(format.getRegionCode('mobile'));
        } catch (e) {
            format = null;
            country = 'Unknown';
        }

        const formattedNumber = format ? format.getNumber('international') : num.split('@')[0];

        let res = `\t\t\t\t*▾ WHATSAPP ▾*\n\n` +
                  `*° Country :* ${country ? country.toUpperCase() : '-'}\n` +
                  `*° Name :* ${name}\n` +
                  `*° Format Number :* ${formattedNumber}\n` +
                  `*° Url Api :* wa.me/${num.split('@')[0]}\n` +
                  `*° Mentions :* @${num.split('@')[0]}\n` +
                  `*° Status :* ${optionalChain([bio, 'optionalAccess', value => value.status]) || '-'}\n` +
                  `*° Date Status :* ${optionalChain([bio, 'optionalAccess', value => value.setAt]) ? momenttimezoneInterop.default.call(void 0, bio.setAt).tz('Asia/Jakarta').format('LLLL') : '-'}\n\n`;

        if (business) {
            res += `\t\t\t\t*▾ INFO BUSINESS ▾*\n\n` +
                   `*° BusinessId :* ${business.wid}\n` +
                   `*° Website :* ${business.website ? business.website : '-'}\n` +
                   `*° Email :* ${business.email ? business.email : '-'}\n` +
                   `*° Category :* ${business.category ? business.category : '-'}\n` +
                   `*° Address :* ${business.address ? business.address : '-'}\n` +
                   `*° Timezone :* ${optionalChain([business, 'access', value => value.business_hours, 'optionalAccess', value => value.timezone]) ? business.business_hours.timezone : '-'}\n` +
                   `*° Description :* ${business.description ? business.description : '-'}`;
        } else {
            res += '*Standard WhatsApp Account*';
        }

        await sock.sendMessage(m.chat, {
            image: { url: img },
            caption: res,
            mentions: [num]
        }, { quoted: m });

    } catch (e) {
        console.error('WaStalk Error:', e);
        m.reply('❌ Failed to stalk user.');
    }
}

export default createPortedPlugin({
  name: "tambahan:wastalk",
  commands: ["wastalk", "whatsappstalk", "stalkwa"],
  pluginConfig: { isOwner: false, isPremium: false, isGroup: false },
  handler
});
