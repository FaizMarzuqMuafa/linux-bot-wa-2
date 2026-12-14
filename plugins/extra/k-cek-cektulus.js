import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cektulus",
  commands: ["cektulus"],
  file: "cek/cektulus.js",
});
