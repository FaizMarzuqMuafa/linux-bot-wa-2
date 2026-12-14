import v18Addons from '../library/xeryuuV18Addons.js';
export default {
  name: 'v18-addons',
  commands: v18Addons.getCommandNames(),
  async execute(context) {
    try {
      return await v18Addons.handle(context.command, {
        ...context,
        reply: context.replyV1 || context.reply,
        saveGlobalDb: context.saveGlobalDb
      });
    } catch (error) {
      console.error('[XERYUU V18 ADDON ESM PLUGIN]', error?.stack || error);
      const send = context.replyV1 || context.reply;
      if (typeof send === 'function') {
        await send(`❌ Fitur tambahan gagal diproses: ${String(error?.message || error).slice(0, 240)}`);
        return true;
      }
      throw error;
    }
  }
};
