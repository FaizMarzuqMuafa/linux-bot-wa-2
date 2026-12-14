import { reactToChannel } from '../../library/channelReaction.js';

function getReply(context) {
  if (typeof context.replyV1 === 'function') return context.replyV1;
  if (typeof context.reply === 'function') return context.reply;
  return null;
}

export default {
  name: 'rch',
  commands: ["rch"],
  async execute(context = {}) {
    const send = getReply(context);
    if (!send) throw new TypeError('Fungsi reply tidak tersedia untuk plugin rch.');

    const prefix = String(context.prefix || context.usedPrefix || '.');
    const command = String(context.command || 'rch');
    const input = String(context.text || (Array.isArray(context.args) ? context.args.join(' ') : '')).trim();
    if (!input) {
      await send(`Cara penggunaan:\n${prefix}${command} <link-pesan-channel> [emoji[,emoji]]\n\nContoh:\n${prefix}${command} https://whatsapp.com/channel/0029Vb8SClgHQbRwhvyMDo0m/153 👍`);
      return true;
    }

    const parts = input.split(/\s+/);
    const url = parts.shift();
    const reaction = parts.join(' ') || '👍';
    try {
      const result = await reactToChannel({ url, reaction });
      const returnedReaction = result.data?.reaction;
      const displayReaction = Array.isArray(returnedReaction) ? returnedReaction.join(' ') : (returnedReaction || result.reactions.join(' '));
      await send(`✅ *Reaction berhasil dikirim!*\n\n💬 Reaction : ${displayReaction}\n📢 Channel : WhatsApp Channel\n📝 Status : ${result.data?.message || result.message}`);
    } catch (error) {
      await send(`❌ Gagal mengirim reaction: ${error?.message || error}`);
    }
    return true;
  }
};
