import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekkejam",
  commands: ["cekkejam"],
  file: "cek/cekkejam.js",
});
