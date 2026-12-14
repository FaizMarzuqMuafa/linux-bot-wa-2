export default {
  name: 'football-menu',
  commands: ['footballmenu'],
  async execute({ prefix = '.', replyV1 }) {
    await replyV1('⚽ MENU SEPAK BOLA\n\n' +
      prefix + 'bolaid — berita sepak bola Indonesia\n' +
      prefix + 'bolaint — berita sepak bola internasional\n' +
      prefix + 'skorbola — skor pertandingan\n' +
      prefix + 'skorbola indo — skor liga Indonesia\n' +
      prefix + 'skorbola internasional — skor liga internasional');
    return true;
  }
};
