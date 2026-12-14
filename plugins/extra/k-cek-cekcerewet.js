import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:cek/cekcerewet",
  commands: ["cekcerewet"],
  file: "cek/cekcerewet.js",
});
