import audioSticker from '../../library/audioSticker.js';

export default {
  name: "xeryuu:audiosticker",
  commands: ["audiosticker", "stikeraudio", "stickeraudio", "figurinhasom", "saudio"],
  async execute(context) {
    return audioSticker.handleCommand(context);
  },
};
