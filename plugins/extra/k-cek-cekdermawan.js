import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekdermawan",
  commands: ["cekdermawan"],
  file: "cek/cekdermawan.js",
});
