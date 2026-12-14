import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekbau",
  commands: ["cekbau"],
  file: "cek/cekbau.js",
});
