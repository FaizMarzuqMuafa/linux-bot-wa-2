import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekramah",
  commands: ["cekramah"],
  file: "cek/cekramah.js",
});
