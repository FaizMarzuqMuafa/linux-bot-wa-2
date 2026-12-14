import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = '';

export default createLegacyCommandPlugin({
  name: "disabled:seto-group",
  commands: ["seto-group"],
  disabledMessage: '⛔ Perintah ini dinonaktifkan karena menjalankan pengiriman berulang atau payload yang dapat mengganggu akun/perangkat/grup lain.'
});
