import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "saweria":
{
  const configuredUrl = global.saweriaConfig?.enabled === false ? '' : String(global.saweriaConfig?.url || process.env.SAWERIA_URL || '').trim()
  let saweriaUrl = ''
  try {
    const parsedUrl = new URL(configuredUrl)
    if (parsedUrl.protocol === 'https:' && (parsedUrl.hostname === 'saweria.co' || parsedUrl.hostname.endsWith('.saweria.co'))) {
      saweriaUrl = parsedUrl.toString()
    }
  } catch {}

  if (!saweriaUrl) {
    return replyV1('💝 *SUPPORT DEVELOPER XERYUU*\\n\\nLink Saweria belum dikonfigurasi. Isi \`global.saweriaConfig.url\` di settings.js atau atur environment \`SAWERIA_URL\` ke link Saweria resmi kamu, lalu restart bot.\\n\\nTidak ada saldo pengguna yang dipotong oleh fitur donasi ini.')
  }

  const body = '╭─═⪩ 💝 SUPPORT DEVELOPER ⪨═─╮\\n' +
    '│ Terima kasih sudah menggunakan Xeryuu-MD V18 × Sendrich.\\n' +
    '│ Donasi bersifat sukarela dan diproses langsung oleh Saweria.\\n' +
    '│ Bot tidak meminta PIN, OTP, atau data perbankan.\\n' +
    '\\n\\nDukungan kamu membantu biaya server, perawatan, dan pengembangan fitur.'

  return sendWaQuickReplyMenu({
    text: body,
    footer: 'Xeryuu-MD × Sendrich • Support Developer',
    buttons: [{ title: '💝 Donasi via Saweria', url: saweriaUrl }],
    fallbackText: \`\${body}\\n\\nLink resmi Saweria: \${saweriaUrl}\`
  })
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:saweria",
  commands: ["saweria"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
