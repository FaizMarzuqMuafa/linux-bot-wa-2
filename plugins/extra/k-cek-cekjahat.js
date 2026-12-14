import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekjahat",
  commands: ["cekjahat"],
  file: "cek/cekjahat.js",
});
