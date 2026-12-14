import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:convert/tts2",
  commands: ["tts2", "tts2list", "listtts2"],
  file: "convert/tts2.js",
});
