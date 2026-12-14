import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "cekjawa":
{
    const targetJid = m.mentionedJid?.[0] || m.quoted?.sender || m.quoted?.participant || ''
    const cleanInput = String(text || '').replace(/@[1-9]\\d{4,15}/g, '').replace(/\\s+/g, ' ').trim()
    if (!cleanInput && !targetJid) return replyV1("Contoh penggunaan: .cekjawa XnalzNotDev atau tag/reply seseorang.")
    const targetName = targetJid
      ? await getXeryuuMentionLabel(conn, targetJid, 'Anggota')
      : cleanInput

    let jawaban = [
        "🔥 Wah, *100% Jawa tulen* bro 😎, ngoko-ngokone kenceng!",
        "50% Jawa, 50% doyan nge-jomblo 😹🗿",
        "90% Jawa tapi kadang sok kromo, sok pamer wkwk 🤭",
        "70% Jawa, 30% hatinya lagi nyasar di warung kopi ☕",
        "100% Jawa, tapi kadang suka muter sinetron sambil ngopi 😂",
        "85% Jawa, 15% doyan nge-prank temen 😎🗿",
        "95% Jawa, tapi kadang kebawa drama receh 😹",
        "80% Jawa, tapi kadang ngambek tanpa sebab 😤",
        "100% Jawa, tapi kadang kebawa gaya ala TikTok 🕺",
        "60% Jawa, 40% suka nge-galau malam 🌙",
        "75% Jawa, tapi hatinya lembut kaya tahu 🤭",
        "90% Jawa, tapi kadang sok tegas wkwk 😏",
        "50% Jawa, 50% receh & lucu parah 😹🗿",
        "100% Jawa, tapi suka telat bangun tidur 😴",
        "85% Jawa, 15% doyan dangdut remix 🎶",
        "95% Jawa, tapi kadang kebawa drama WhatsApp 😅",
        "70% Jawa, 30% suka ngemil keripik 😋",
        "80% Jawa, tapi hatinya bener-bener Jawa asli ❤️",
        "100% Jawa, tapi kadang keras kepala parah 😎🗿",
        "65% Jawa, 35% suka ngopi sambil scroll TikTok ☕📱"
    ];

    let randomIndex = Math.floor(Math.random() * jawaban.length);
    let result = jawaban[randomIndex];

    const response = \`Hasil *cekJawa* untuk *\${targetName}*:\\n\${result}\`
    if (targetJid) {
      const taggedResult = withXeryuuTargetMention(response, targetJid)
      return replyV1(taggedResult.text, { mentions: taggedResult.mentions, includeSenderMention: false })
    }
    await replyV1(response);
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:cekjawa",
  commands: ["cekjawa"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
