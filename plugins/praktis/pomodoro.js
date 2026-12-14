import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:pomodoro",
  commands: ["pomodoro", "pomo", "fokus", "stoppomodoro"],
  execute: createXeryuuFeatureAdapter({
    name: "pomodoro",
    commands: ["pomodoro", "pomo", "fokus", "stoppomodoro"],
    sourceFile: "praktis/pomodoro.js",
  }),
};
