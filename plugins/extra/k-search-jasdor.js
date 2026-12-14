import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:search/jasdor",
  commands: ["jasdor"],
  file: "search/jasdor.js",
});
