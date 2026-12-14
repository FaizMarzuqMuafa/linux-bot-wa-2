import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cektoxic",
  commands: ["cektoxic"],
  file: "cek/cektoxic.js",
});
