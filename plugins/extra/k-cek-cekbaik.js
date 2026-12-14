import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekbaik",
  commands: ["cekbaik"],
  file: "cek/cekbaik.js",
});
