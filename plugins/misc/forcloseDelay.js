import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = '';

export default createLegacyCommandPlugin({
  name: "disabled:forclose-delay",
  commands: ["forclose-delay"],
  disabledMessage: '⛔ Perintah ini dinonaktifkan karena menjalankan pengiriman berulang atau payload yang dapat mengganggu akun/perangkat/grup lain.'
});
