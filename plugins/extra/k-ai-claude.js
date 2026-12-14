import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:ai/claude",
  commands: ["claudeai"],
  file: "ai/claude.js",
});
