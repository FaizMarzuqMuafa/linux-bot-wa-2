import { createExtraKernelPlugin } from '../../library/extraKernelRuntime.js';

export default createExtraKernelPlugin({
  name: "extra:download/spotifymp3",
  commands: ["spotcari", "spotifyplay", "spotplay", "spplay"],
  file: "download/spotifymp3.js",
});
