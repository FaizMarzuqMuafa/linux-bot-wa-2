import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "quiz":
{
    if (!m.isGroup) return replyV1(mess.group)
    const key = gameKey(m.chat)
    if (groupGameState.has(key)) return replyV1('⚠️ Masih ada game yang berjalan. Jawab dulu pertanyaannya.')
    const quiz = randomItem(QUIZ_LIST)
    groupGameState.set(key, {
        type: 'quiz',
        answer: quiz.answer,
        accepted: [quiz.answer, String.fromCharCode(65 + quiz.a.findIndex(x => normalizeGameAnswer(x) === normalizeGameAnswer(quiz.answer)))],
        displayAnswer: quiz.answer
    })
    return replyV1(
        \`🧠 *QUIZ*\\n\\n\` +
        \`❓ \${quiz.q}\\n\\n\` +
        quiz.a.map((x, i) => \`\${String.fromCharCode(65 + i)}. \${x}\`).join('\\n') +
        \`\\n\\n✍️ Kirim jawabanmu (boleh tulis pilihan atau jawabannya).\`
    )
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:quiz",
  commands: ["quiz"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
