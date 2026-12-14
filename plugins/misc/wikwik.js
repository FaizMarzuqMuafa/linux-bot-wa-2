import { runWikwikDuel } from '../../library/critt.js';

export default {
  name: 'rpg-wikwik',
  commands: ['wikwik'],
  async execute(context = {}) {
    return (await runWikwikDuel(context)) !== false;
  }
};
