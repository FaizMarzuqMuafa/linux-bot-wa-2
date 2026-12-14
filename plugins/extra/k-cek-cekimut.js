import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekimut",
  commands: ["cekimut"],
  file: "cek/cekimut.js",
});
