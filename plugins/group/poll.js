import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:poll",
  commands: ["poll", "polling", "vote", "voting", "unvote", "hasilpoll", "cekpoll", "pollresult", "tutuppoll", "endpoll", "closepoll"],
  execute: createXeryuuFeatureAdapter({
    name: "poll",
    commands: ["poll", "polling", "vote", "voting", "unvote", "hasilpoll", "cekpoll", "pollresult", "tutuppoll", "endpoll", "closepoll"],
    sourceFile: "group/poll.js",
  }),
};
