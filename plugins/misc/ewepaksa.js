import { runRescueMission } from '../../library/critt.js';

export default {
  name: 'rpg-ewepaksa',
  commands: ['ewepaksa'],
  async execute(context = {}) {
    return (await runRescueMission(context)) !== false;
  }
};
