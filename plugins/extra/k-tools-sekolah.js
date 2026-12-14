import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:tools/sekolah",
  commands: ["sekolah"],
  file: "tools/sekolah.js",
});
