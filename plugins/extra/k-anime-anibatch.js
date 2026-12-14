import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:anime/anibatch",
  commands: ["anibatch"],
  file: "anime/anibatch.js",
});
