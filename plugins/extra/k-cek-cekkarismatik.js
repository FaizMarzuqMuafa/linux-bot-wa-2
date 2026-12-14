import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekkarismatik",
  commands: ["cekkarismatik"],
  file: "cek/cekkarismatik.js",
});
