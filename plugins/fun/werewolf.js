import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:werewolf",
  commands: ["werewolf", "ww", "wwcreate", "wwjoin", "wwleave", "wwstart", "wwstop", "wwplayers", "wwhelp", "wwroles", "wwlanjut", "wwvote", "wwkill", "wwcek", "wwjaga", "wwheal", "wwracun", "wwskip", "wwshoot", "wwrole", "werewolfhelp"],
  execute: createXeryuuFeatureAdapter({
    name: "werewolf",
    commands: ["werewolf", "ww", "wwcreate", "wwjoin", "wwleave", "wwstart", "wwstop", "wwplayers", "wwhelp", "wwroles", "wwlanjut", "wwvote", "wwkill", "wwcek", "wwjaga", "wwheal", "wwracun", "wwskip", "wwshoot", "wwrole", "werewolfhelp"],
    sourceFile: "fun/werewolf.js",
  }),
};
