import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:canvas/fakespotify",
  commands: ["fakespotify"],
  file: "canvas/fakespotify.js",
});
