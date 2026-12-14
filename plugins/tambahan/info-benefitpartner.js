import { config as configjsImport } from '../../library/fiturTambahan.js';
import { createPortedPlugin } from '../../library/fiturTambahan.js';
function interopRequireDefault(obj) { return obj && obj.__esModule ? obj : { default: obj }; } function optionalChain(ops) { let lastAccessLHS = undefined; let value = ops[0]; let i = 1; while (i < ops.length) { const op = ops[i]; const fn = ops[i + 1]; i += 2; if ((op === 'optionalAccess' || op === 'optionalCall') && value == null) { return undefined; } if (op === 'access' || op === 'optionalAccess') { lastAccessLHS = value; value = fn(value); } else if (op === 'call' || op === 'optionalCall') { value = fn((...args) => value.call(lastAccessLHS, ...args)); lastAccessLHS = undefined; } } return value; }var configjsModule = { default: configjsImport, __esModule: true }; var configjsInterop = configjsModule;
const pluginConfig = {
    name: 'benefitpartner',
    alias: ['partnerbenefits', 'keuntunganpartner'],
    category: 'info',
    description: 'Lihat keuntungan menjadi partner bot',
    usage: '.benefitpartner',
    example: '.benefitpartner',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true
}

async function handler(m) {

    const prefix = m.prefix || '.'

    let txt = `🤝 *BENEFIT PARTNER*\n\n`
    txt += `Keuntungan menjadi partner ${optionalChain([configjsInterop.default, 'access', value => value.bot, 'optionalAccess', value => value.name]) || 'Bot'}:\n\n`

    txt += `🔓 *Akses Fitur*\n`
    txt += `├ Semua fitur premium terbuka\n`
    txt += `├ Energi & koin unlimited\n`
    txt += `├ Akses command owner tertentu\n`
    txt += `└ Prioritas support\n\n`

    txt += `📦 *Panel Pterodactyl*\n`
    txt += `├ Bisa create server sendiri\n`
    txt += `├ Akses panel management\n`
    txt += `└ Bisa jualan panel (reseller)\n\n`

    txt += `💎 *Bonus*\n`
    txt += `├ +200.000 EXP saat aktivasi\n`
    txt += `├ +20.000 Koin saat aktivasi\n`
    txt += `├ Badge partner di profil\n`
    txt += `└ Akses early feature\n\n`

    txt += `💰 *Cara Jadi Partner*\n`
    txt += `├ Hubungi owner: ${optionalChain([configjsInterop.default, 'access', value => value.owner, 'optionalAccess', value => value.name]) || 'Owner'}\n`
    txt += `├ Durasi: 30/60/90 hari\n`
    txt += `└ Command: \`${prefix}addpartner\` (owner only)\n\n`

    txt += `📋 *Command Partner*\n`
    txt += `├ \`${prefix}cekpartner\` — Cek status partner\n`
    txt += `├ \`${prefix}cekprem\` — Cek status premium\n`
    txt += `├ \`${prefix}cekowner\` — Cek role user\n`
    txt += `└ \`${prefix}listpartner\` — Daftar partner\n\n`

    txt += `> _Hubungi owner untuk info lebih lanjut_`

    await m.reply(txt)
}

export default createPortedPlugin({
  name: "tambahan:benefitpartner",
  commands: ["benefitpartner", "partnerbenefits", "keuntunganpartner"],
  pluginConfig: { isOwner: false, isPremium: false, isGroup: false },
  handler
});
