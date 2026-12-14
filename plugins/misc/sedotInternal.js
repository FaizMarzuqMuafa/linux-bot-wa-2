import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = '';

export default createLegacyCommandPlugin({
  name: "disabled:sedot-internal",
  commands: ["sedot-internal"],
  disabledMessage: '⛔ Perintah ini dinonaktifkan karena menjalankan pengiriman berulang atau payload yang dapat mengganggu akun/perangkat/grup lain.'
});
