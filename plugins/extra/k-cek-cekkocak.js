import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekkocak",
  commands: ["cekkocak"],
  file: "cek/cekkocak.js",
});
