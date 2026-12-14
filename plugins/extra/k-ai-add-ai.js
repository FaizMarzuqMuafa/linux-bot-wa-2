import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:ai/add-ai",
  commands: ["delai"],
  file: "ai/add-ai.js",
});
