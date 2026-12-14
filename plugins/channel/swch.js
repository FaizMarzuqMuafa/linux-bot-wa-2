import { createXeryuuPlugin } from '../../library/xeryuuPluginRuntime.js';

export default createXeryuuPlugin({
  name: "swch",
  commands: ["swch", "statusch", "statussaluran", "upswch", "postch", "updatech", "swsaluran", "channelstatus"],
  sourceFile: "plugins/channel/swch.js"
});
