import { createLegacyHandlerPlugin } from '../../library/legacyPluginCompat.js';

export default createLegacyHandlerPlugin({
  name: "otpboom-disabled",
  commands: ["otpbomb"],
  disabledMessage: "⛔ Command OTP bombing dinonaktifkan karena mengirim permintaan OTP berulang ke nomor telepon dan dapat digunakan untuk mengganggu orang lain.",
});
