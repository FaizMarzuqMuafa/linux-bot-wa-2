import { runOpenBooth } from '../../library/critt.js';

export default {
  name: 'rpg-openbo',
  commands: ['openbo'],
  async execute(context = {}) {
    return (await runOpenBooth(context)) !== false;
  }
};
