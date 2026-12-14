import { createXeryuuFeatureAdapter } from '../../library/xeryuuFeatureBridge.js';

export default {
  name: "xeryuu:anime",
  commands: ["animecari", "carianime", "animetop", "topanime", "animemusim", "animenow", "animejadwal", "jadwalanime", "animerandom", "randomanime"],
  execute: createXeryuuFeatureAdapter({
    name: "anime",
    commands: ["animecari", "carianime", "animetop", "topanime", "animemusim", "animenow", "animejadwal", "jadwalanime", "animerandom", "randomanime"],
    sourceFile: "anime/anime.js",
  }),
};
