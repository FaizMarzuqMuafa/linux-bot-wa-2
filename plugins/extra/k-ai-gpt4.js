import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:ai/gpt4",
  commands: ["gpt4", "nexagpt"],
  file: "ai/gpt4.js",
});
