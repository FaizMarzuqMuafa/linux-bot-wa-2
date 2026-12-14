import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekserakah",
  commands: ["cekserakah"],
  file: "cek/cekserakah.js",
});
