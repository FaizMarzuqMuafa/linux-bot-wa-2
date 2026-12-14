import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekgalak",
  commands: ["cekgalak"],
  file: "cek/cekgalak.js",
});
