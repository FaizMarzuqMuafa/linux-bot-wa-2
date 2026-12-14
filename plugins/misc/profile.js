import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "profile":
{
    const p = economy.profile(m.sender)

    return replyV1(
        \`╭─〔 💰 ECONOMY PROFILE 〕\\n\` +
        \` 👤 User: @\${m.sender.split('@')[0]}\\n\` +
        \` 💵 Wallet: Rp\${economy.formatMoney(p.wallet)}\\n\` +
        \` 🏦 Bank: Rp\${economy.formatMoney(p.bank)}\\n\` +
        \` 💰 Total: Rp\${economy.formatMoney(p.total)}\\n\` +
        \` ⭐ Level: \${p.level}\\n\` +
        \` ✨ XP: \${p.xp}/\${p.nextXp}\\n\` +
        \` ⚡ Energy: \${p.energy}/\${p.maxEnergy}\\n\` +
        \` 🔥 Daily Streak: \${p.streak.daily}\\n\` +
        \` 🏆 Achievement: \${p.achievements}\\n\` +
        \` 🏢 Business: \${p.business ? p.business.type : 'Tidak ada'}\\n\` +
        \` 💳 Loan: Rp\${economy.formatMoney(p.loan.amount)}\\n\` +
        \`╰────────────────\`,
        { mentions: [m.sender] }
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:profile",
  commands: ["profile"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
