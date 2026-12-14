import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "nokosresend":
{
    return replyV1('ℹ️ Kirim ulang OTP tidak tersedia. OTP dikirim otomatis begitu SMS masuk. Bila OTP belum masuk, order bisa dibatalkan (dan direfund) setelah jeda batal dari provider; lihat waktunya lewat tombol status pada kartu order.')
}
break
}`;

export default createLegacyCommandPlugin({
  name: "command:nokosresend",
  commands: ["nokosresend"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
