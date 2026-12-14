import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:tools/cekresispx",
  commands: ["cekresispx"],
  file: "tools/cekresispx.js",
});
