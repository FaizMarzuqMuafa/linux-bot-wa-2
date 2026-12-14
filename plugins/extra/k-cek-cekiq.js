import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekiq",
  commands: ["cekiq"],
  file: "cek/cekiq.js",
});
