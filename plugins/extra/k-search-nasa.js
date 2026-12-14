import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:search/nasa",
  commands: ["nasa"],
  file: "search/nasa.js",
});
