import { createXeryuuPlugin } from '../../../library/xeryuuPluginRuntime.js';
import { handleChessCommand } from '../chess.js';

const base = createXeryuuPlugin({
  name: "chess-youhu",
  commands: ["chess-youhu"],
  sourceFile: "plugins/xeryuuModules/game/chessYouhu.js"
});

// Tanpa argumen tetap membuka Youhu Mini Chess seperti semula; dengan mention / kode / ai -> mabar bot.
export default {
  ...base,
  async execute(context = {}) {
    return handleChessCommand(context, 'chess-youhu', () => base.execute(context));
  }
};
