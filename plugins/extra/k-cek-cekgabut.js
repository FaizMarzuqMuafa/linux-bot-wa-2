import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekgabut",
  commands: ["cekgabut"],
  file: "cek/cekgabut.js",
});
