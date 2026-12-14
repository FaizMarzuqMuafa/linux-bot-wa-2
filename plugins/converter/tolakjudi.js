import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "tolakjudi":
{
    if (!m.isGroup) {
        return replyV1(
            '❌ Judi PvP hanya bisa digunakan di grup.'
        )
    }

    const result =
        judi.rejectPvp(
            m.chat,
            m.sender
        )

    if (!result.ok) {
        return replyV1(
            '❌ Tidak ada tantangan Judi PvP yang bisa ditolak.'
        )
    }

    return replyV1(
        '✅ Tantangan Judi PvP telah dibatalkan.'
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:tolakjudi",
  commands: ["tolakjudi"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
