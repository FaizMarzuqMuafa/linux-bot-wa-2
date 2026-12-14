export const DIFFICULTIES = Object.freeze({
  easy: { key: 'easy', label: 'Easy', icon: '🟢', seconds: 90, bucket: 0 },
  normal: { key: 'normal', label: 'Normal', icon: '🟡', seconds: 60, bucket: 1 },
  hard: { key: 'hard', label: 'Hard', icon: '🔴', seconds: 40, bucket: 2 }
});

const ALIASES = {
  easy: 'easy', mudah: 'easy', gampang: 'easy',
  normal: 'normal', sedang: 'normal', medium: 'normal', biasa: 'normal',
  hard: 'hard', sulit: 'hard', susah: 'hard'
};

export function parseDifficulty(args) {
  for (const raw of Array.isArray(args) ? args : []) {
    const key = ALIASES[String(raw || '').toLowerCase().trim()];
    if (key) return DIFFICULTIES[key];
  }
  return null;
}

export function pickByDifficulty(list, difficulty, answerOf) {
  if (!Array.isArray(list) || !list.length) return undefined;
  const random = items => items[Math.floor(Math.random() * items.length)];
  if (!difficulty || list.length < 6) return random(list);
  const sorted = list
    .map(item => ({ item, len: String(answerOf(item) || '').replace(/\s+/g, '').length }))
    .sort((a, b) => a.len - b.len);
  const third = Math.ceil(sorted.length / 3);
  const slice = difficulty.bucket === 0 ? sorted.slice(0, third)
    : difficulty.bucket === 1 ? sorted.slice(third, third * 2)
      : sorted.slice(third * 2);
  return random((slice.length ? slice : sorted).map(entry => entry.item));
}

const LEVEL_STYLE = {
  easy: { bar: '▰▱▱', mood: 'Santai, cocok buat pemanasan', badge: 'Direkomendasikan' },
  normal: { bar: '▰▰▱', mood: 'Seimbang, mulai menantang' },
  hard: { bar: '▰▰▰', mood: 'Tanpa ampun, hadiah lebih besar' }
};

function buildPickerText({ icon, title, prefix, command }) {
  const lines = Object.values(DIFFICULTIES).map(level => {
    const style = LEVEL_STYLE[level.key];
    const badge = style.badge ? `  ⭐ _${style.badge}_` : '';
    return `${level.icon} *${level.label}*  ${style.bar}${badge}\n${level.seconds} detik · ${style.mood}`;
  });
  return [
    `${icon} *${title}*`,
    '',
    'Pilih tingkat kesulitan:',
    '',
    lines.join('\n\n'),
    '',
    `Menu tidak muncul? Ketik ${prefix}${command} easy`
  ].join('\n');
}

export async function sendDifficultyPicker(ctx, { command, icon = '🎯', title = 'TEBAK-TEBAKAN' }) {
  const prefix = ctx.prefix || '.';
  const text = buildPickerText({ icon, title, prefix, command });
  const sendPlain = async () => {
    if (typeof ctx.reply === 'function') return ctx.reply(text);
    return ctx.conn.sendMessage(ctx.m.chat, { text }, { quoted: ctx.m });
  };
  try {
    const namespace = await import('@whiskeysockets/baileys');
    const baileys = namespace.default?.proto ? namespace.default : namespace;
    const { generateWAMessageFromContent, proto } = baileys;
    const rows = Object.values(DIFFICULTIES).map(level => {
      const style = LEVEL_STYLE[level.key];
      const row = {
        header: style.bar,
        title: `${level.icon} ${level.label}`,
        description: `${style.badge ? `${style.badge} · ` : ''}${level.seconds} detik · ${style.mood}`,
        id: `${prefix}${command} ${level.key}`
      };
      if (style.badge) row.highlight_label = style.badge;
      return row;
    });
    const buttons = [{
      name: 'single_select',
      buttonParamsJson: JSON.stringify({
        title: 'Pilih Tingkat',
        sections: [{ title: 'Tingkat Kesulitan', rows }]
      })
    }];
    const message = generateWAMessageFromContent(ctx.m.chat, {
      viewOnceMessage: {
        message: {
          messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 },
          interactiveMessage: proto.Message.InteractiveMessage.fromObject({
            body: proto.Message.InteractiveMessage.Body.fromObject({ text }),
            footer: proto.Message.InteractiveMessage.Footer.fromObject({ text: 'Buka menu lalu pilih tingkat untuk mulai' }),
            header: proto.Message.InteractiveMessage.Header.fromObject({ title, hasMediaAttachment: false }),
            nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
              buttons,
              messageParamsJson: '{}'
            })
          })
        }
      }
    }, { quoted: ctx.m, userJid: ctx.m.sender });
    await ctx.conn.relayMessage(ctx.m.chat, message.message, { messageId: message.key.id });
  } catch (error) {
    console.error('[DIFFICULTY PICKER]', error?.message || error);
    await sendPlain();
  }
  return true;
}

export async function sendDifficultyChosen(ctx, level, title = 'TEBAK-TEBAKAN') {
  if (!level) return false;
  const style = LEVEL_STYLE[level.key];
  const text = [
    `${level.icon} *${level.label.toUpperCase()} DIPILIH*`,
    '',
    `${style.bar}  ${title}`,
    `⏱️ Waktu: *${level.seconds} detik*`,
    style.mood,
    '',
    'Soal segera dikirim...'
  ].join('\n');
  ctx.conn.sendMessage(ctx.m.chat, { react: { text: level.icon, key: ctx.m.key } }).catch(() => {});
  try {
    await ctx.conn.sendMessage(ctx.m.chat, { text }, { quoted: ctx.m });
  } catch (error) {
    console.error('[DIFFICULTY CHOSEN]', error?.message || error);
  }
  return true;
}
