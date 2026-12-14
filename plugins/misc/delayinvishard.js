export default {
  name: 'disabled:delayinvishard',
  commands: ['delayinvishard'],
  async execute(context = {}) {
    const reply = typeof context.replyV1 === 'function' ? context.replyV1 : context.reply;
    if (typeof reply === 'function') await reply('⛔ Command ini dinonaktifkan karena dapat mengganggu perangkat atau akun WhatsApp lain.');
    return true;
  }
};
