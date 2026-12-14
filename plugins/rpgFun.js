import rpgFunIntegration from '../library/rpgFunIntegration.js';
export default {
  name: 'rpg-fun',
  commands: rpgFunIntegration.getCommandNames(),
  async execute(context) {
    try {
      return await rpgFunIntegration.handle(context.command, {
        ...context,
        reply: context.replyV1 || context.reply,
        isAdmin: Boolean(context.isAdmin || context.isAdmins),
        saveGlobalDb: context.saveGlobalDb
      });
    } catch (error) {
      console.error('[XERYUU RPG/FUN ESM PLUGIN]', error?.stack || error);
      const send = context.replyV1 || context.reply;
      if (typeof send === 'function') {
        await send(`❌ Perintah RPG/Fun gagal diproses. Detail: ${String(error?.message || error).slice(0, 220)}`);
        return true;
      }
      throw error;
    }
  }
};
