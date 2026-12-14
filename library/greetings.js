function goodMorning(groupName = 'teman-teman') {
  return [
    `🌅 Selamat pagi, ${groupName}!`,
    'Semoga hari ini membawa energi baru, pikiran yang jernih, dan kabar baik.',
    '💧 Jangan lupa minum air dan sarapan.',
    '🌱 Mulai hari dengan langkah kecil, lalu jalani semuanya dengan percaya diri.',
    '✨ Hari baru, kesempatan baru.',
    'XERYUU-MD • AUTO GREETING'
  ].join('\n');
}

function goodNight(groupName = 'teman-teman') {
  return [
    `🌌 Selamat malam, ${groupName}.`,
    'Terima kasih untuk cerita dan tawa yang menemani hari ini.',
    '💤 Istirahatkan tubuh dan tenangkan hati.',
    '🌠 Semoga tidur nyenyak, mimpi indah, dan esok bangun dengan semangat baru.',
    '✨ Lepaskan lelah, sambut hari esok.',
    'XERYUU-MD • AUTO GREETING'
  ].join('\n');
}

function groupClosed(groupName = 'semuanya', time = '') {
  return [
    '🌙 GROUP CLOSED',
    '',
    `🔒 ${groupName} ditutup otomatis${time ? ` pukul ${time} WIB` : ''}.`,
    'Waktunya beristirahat atau menikmati aktivitas di luar chat sejenak.',
    '💤 Sampai jumpa saat grup dibuka lagi!',
    'XERYUU-MD • AUTO MODE'
  ].join('\n');
}

function groupOpened(groupName = 'semuanya', time = '') {
  return [
    '☀️ GROUP OPENED',
    '',
    `🔓 ${groupName} dibuka otomatis${time ? ` pukul ${time} WIB` : ''}.`,
    'Selamat beraktivitas dan lanjutkan obrolan dengan santun agar grup tetap nyaman.',
    '🌱 Semoga hari ini penuh kabar baik!',
    'XERYUU-MD • AUTO MODE'
  ].join('\n');
}

export default { goodMorning, goodNight, groupClosed, groupOpened };
