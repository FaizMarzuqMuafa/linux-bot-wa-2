import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:search/detik",
  commands: ["detik"],
  file: "search/detik.js",
});
