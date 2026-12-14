import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = '';

export default createLegacyCommandPlugin({
  name: "disabled:spairing",
  commands: ["spairing"],
  disabledMessage: '⛔ Perintah ini dinonaktifkan karena menjalankan pengiriman berulang atau payload yang dapat mengganggu akun/perangkat/grup lain.'
});
