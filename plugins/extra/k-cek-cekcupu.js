import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekcupu",
  commands: ["cekcupu"],
  file: "cek/cekcupu.js",
});
