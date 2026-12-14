/**
 * petData.js — Data semua pet (Itsuki Bot)
 * Tambah pet baru cukup tambah 1 baris di tabel ROWS di bawah.
 *
 * Format baris:
 *   [id, icon, nama, rarity, elemen, role, 'aktivitas:jenis,aktivitas:jenis', { opsi }]
 *
 * rarity : C=common U=uncommon R=rare E=epic L=legendary M=mythic
 * role   : atk | def | lck | bal | atkdef  (menentukan pembagian stat dari budget rarity)
 * passive: 'daily:koin,battle:exp'  -> jenis: exp | koin ; aktivitas: lihat ACTIVITIES (+ 'all')
 * opsi   : stats:[atk,def,luck] (override), evolve:'id', evoLv:n, price:n, shop:false, egg:false
 */

const RARITIES = {
    common:    { key: 'common',    label: 'Common',    icon: '⚪', budget: 14, pct: 6,  order: 0, eggW: 48,  premW: 20, sell: 1500 },
    uncommon:  { key: 'uncommon',  label: 'Uncommon',  icon: '🟢', budget: 22, pct: 9,  order: 1, eggW: 28,  premW: 30, sell: 5000 },
    rare:      { key: 'rare',      label: 'Rare',      icon: '🔵', budget: 34, pct: 13, order: 2, eggW: 15,  premW: 30, sell: 15000 },
    epic:      { key: 'epic',      label: 'Epic',      icon: '🟣', budget: 48, pct: 18, order: 3, eggW: 7,   premW: 15, sell: 45000 },
    legendary: { key: 'legendary', label: 'Legendary', icon: '🟡', budget: 66, pct: 25, order: 4, eggW: 1.8, premW: 4,  sell: 120000 },
    mythic:    { key: 'mythic',    label: 'Mythic',    icon: '🔴', budget: 90, pct: 35, order: 5, eggW: 0.2, premW: 1,  sell: 400000 },
    // Divine: tidak ada di telur biasa (eggW 0), telur premium hanya 0.03%, tidak dijual di toko
    divine:    { key: 'divine',    label: 'Divine',    icon: '🌌', budget: 130, pct: 50, order: 6, eggW: 0,  premW: 0.03, sell: 2000000 }
}
const R_CODE = { C: 'common', U: 'uncommon', R: 'rare', E: 'epic', L: 'legendary', M: 'mythic', D: 'divine' }

const ROLES = {
    atk:    [0.52, 0.24, 0.24],
    def:    [0.24, 0.52, 0.24],
    lck:    [0.24, 0.24, 0.52],
    bal:    [0.34, 0.33, 0.33],
    atkdef: [0.42, 0.42, 0.16]
}

const ACTIVITIES = {
    fishing:   { label: 'Memancing',        icon: '🎣' },
    mining:    { label: 'Mining',           icon: '⛏️' },
    hunt:      { label: 'Berburu',          icon: '🏹' },
    farm:      { label: 'Berladang',        icon: '🌾' },
    wood:      { label: 'Menebang Kayu',    icon: '🪓' },
    work:      { label: 'Kerja/Ngojek/Mulung', icon: '💼' },
    adventure: { label: 'Petualangan',      icon: '🧭' },
    daily:     { label: 'Hadiah Harian',    icon: '🎁' },
    battle:    { label: 'Dungeon/Boss/Arena', icon: '⚔️' },
    all:       { label: 'Semua Aktivitas',  icon: '🌟' }
}

const ELEMENTS = {
    normal: '⚪ Normal', api: '🔥 Api', air: '💧 Air', tanah: '🪨 Tanah', angin: '🌪️ Angin',
    petir: '⚡ Petir', es: '❄️ Es', cahaya: '✨ Cahaya', gelap: '🌑 Gelap', alam: '🌿 Alam', bintang: '⭐ Bintang'
}

// Makanan pet. key = key item di user.inventory. price = dijual di .petshop food (tanpa price = hanya dari farming/fishing)
const FOODS = {
    bread:        { icon: '🍞', name: 'Roti',          hunger: 10, exp: 5,  price: 100 },
    fruit:        { icon: '🍎', name: 'Buah',          hunger: 15, exp: 8,  price: 150 },
    apple:        { icon: '🍏', name: 'Apel',          hunger: 15, exp: 8 },
    fish:         { icon: '🐟', name: 'Ikan',          hunger: 20, exp: 10, price: 250 },
    prawn:        { icon: '🦐', name: 'Udang',         hunger: 20, exp: 12 },
    meat:         { icon: '🍖', name: 'Daging',        hunger: 30, exp: 15, price: 400 },
    wortel:       { icon: '🥕', name: 'Wortel',        hunger: 20, exp: 10 },
    jagung:       { icon: '🌽', name: 'Jagung',        hunger: 15, exp: 8 },
    tomat:        { icon: '🍅', name: 'Tomat',         hunger: 15, exp: 8 },
    strawberry:   { icon: '🍓', name: 'Strawberry',    hunger: 25, exp: 14 },
    melon:        { icon: '🍈', name: 'Melon',         hunger: 30, exp: 16 },
    premium_food: { icon: '⭐', name: 'Premium Food',  hunger: 50, exp: 30, price: 1500 }
}

// Hasil khusus breeding (kunci = id dua parent, diurutkan abjad, digabung '+')
const HYBRIDS = {
    'cat+cat': ['lion'],
    'dog+dog': ['wolf'],
    'bird+bird': ['phoenix'],
    'fish+fish': ['dragon'],
    'rabbit+rabbit': ['thunderbunny'],
    'cat+dog': ['rabbit'],
    'bird+cat': ['phoenix'],
    'dog+rabbit': ['wolf'],
    'fox+fox': ['kitsune'],
    'horse+horse': ['unicorn'],
    'eagle+horse': ['pegasus'],
    'cat+eagle': ['griffin'],
    'snake+snake': ['cobra'],
    'starling+starling': ['staridol'],
    'fairy+unicorn': ['fairyqueen'],
    'dragon+dragon': ['ancientdragon'],
    'dragon+phoenix': ['solarphoenix'],
    'kraken+shark': ['leviathan'],
    'moonrabbit+starling': ['celestial'],
    'caterpillar+caterpillar': ['butterfly'],
    'peacock+peacock': ['rainbowpeacock'],
    'komodo+komodo': ['komodoking'],
    'cloud+cloud': ['stormcloud'],
    'crow+owl': ['raven'],
    'boba+boba': ['bubbleking']
}

const ROWS = [
    // ───────── COMMON ─────────
    ['cat', '🐱', 'Kucing', 'C', 'normal', 'lck', 'daily:koin', { stats: [5, 3, 5], evolve: 'lion', price: 5000 }],
    ['dog', '🐕', 'Anjing', 'C', 'normal', 'atk', 'hunt:exp', { stats: [8, 5, 2], evolve: 'wolf', price: 6000 }],
    ['bird', '🐦', 'Burung', 'C', 'angin', 'lck', 'adventure:exp', { stats: [4, 2, 8], evolve: 'phoenix', price: 4500 }],
    ['fish', '🐟', 'Ikan', 'C', 'air', 'lck', 'fishing:exp', { stats: [2, 2, 10], evolve: 'dragon', price: 3000 }],
    ['rabbit', '🐰', 'Kelinci', 'C', 'alam', 'bal', 'farm:exp', { stats: [3, 4, 6], evolve: 'thunderbunny', price: 5500 }],
    ['hamster', '🐹', 'Hamster', 'C', 'normal', 'lck', 'work:koin', {}],
    ['turtle', '🐢', 'Kura-kura', 'C', 'air', 'def', 'mining:exp', { evolve: 'tortoise' }],
    ['duck', '🦆', 'Bebek', 'C', 'air', 'bal', 'fishing:exp', {}],
    ['chick', '🐥', 'Anak Ayam', 'C', 'angin', 'lck', 'farm:exp', { evolve: 'rooster' }],
    ['frog', '🐸', 'Katak', 'C', 'alam', 'lck', 'farm:exp', { evolve: 'froglord' }],
    ['mouse', '🐭', 'Tikus', 'C', 'normal', 'lck', 'work:exp', {}],
    ['piglet', '🐷', 'Anak Babi', 'C', 'normal', 'def', 'hunt:koin', { evolve: 'boar' }],
    ['goat', '🐐', 'Kambing', 'C', 'tanah', 'atk', 'mining:exp', {}],
    ['sheep', '🐑', 'Domba', 'C', 'normal', 'def', 'daily:koin', { evolve: 'cloudsheep' }],
    ['snail', '🐌', 'Siput', 'C', 'alam', 'def', 'farm:exp', { evolve: 'goldsnail' }],
    ['ant', '🐜', 'Semut', 'C', 'tanah', 'atk', 'mining:exp', {}],
    ['bee', '🐝', 'Lebah', 'C', 'alam', 'atk', 'farm:exp', { evolve: 'queenbee' }],
    ['ladybug', '🐞', 'Kepik', 'C', 'alam', 'lck', 'work:koin', {}],
    ['crab', '🦀', 'Kepiting', 'C', 'air', 'atkdef', 'fishing:exp', {}],
    ['squirrel', '🐿️', 'Tupai', 'C', 'alam', 'lck', 'wood:exp', {}],
    ['hedgehog', '🦔', 'Landak', 'C', 'tanah', 'def', 'wood:exp', {}],
    ['parrot', '🦜', 'Beo', 'C', 'angin', 'lck', 'adventure:koin', {}],
    ['starling', '⭐', 'Bintang Kecil', 'C', 'bintang', 'lck', 'daily:koin', { evolve: 'staridol' }],
    ['slime', '🟢', 'Slime', 'C', 'alam', 'bal', 'wood:exp', { evolve: 'kingslime' }],
    ['firefly', '💡', 'Kunang-kunang', 'C', 'cahaya', 'lck', 'mining:exp', {}],
    ['mochi', '🍡', 'Mochi', 'C', 'normal', 'lck', 'daily:koin', {}],

    // ───────── UNCOMMON ─────────
    ['fox', '🦊', 'Rubah', 'U', 'normal', 'lck', 'adventure:koin', { evolve: 'kitsune' }],
    ['panda', '🐼', 'Panda', 'U', 'alam', 'def', 'farm:exp', {}],
    ['koala', '🐨', 'Koala', 'U', 'alam', 'def', 'wood:exp', {}],
    ['owl', '🦉', 'Burung Hantu', 'U', 'gelap', 'lck', 'adventure:exp', { evolve: 'owlsage' }],
    ['raccoon', '🦝', 'Rakun', 'U', 'gelap', 'lck', 'work:koin', { evolve: 'tanuki' }],
    ['monkey', '🐵', 'Monyet', 'U', 'alam', 'atk', 'wood:exp', { evolve: 'gorilla' }],
    ['penguin', '🐧', 'Pinguin', 'U', 'es', 'def', 'fishing:exp', { evolve: 'emperorpenguin' }],
    ['otter', '🦦', 'Berang-berang', 'U', 'air', 'lck', 'fishing:exp', {}],
    ['deer', '🦌', 'Rusa', 'U', 'alam', 'bal', 'hunt:exp', { evolve: 'spiritdeer' }],
    ['horse', '🐴', 'Kuda', 'U', 'tanah', 'atk', 'work:exp', { evolve: 'unicorn' }],
    ['snake', '🐍', 'Ular', 'U', 'gelap', 'atk', 'hunt:exp', { evolve: 'cobra' }],
    ['bat', '🦇', 'Kelelawar', 'U', 'gelap', 'atk', 'adventure:exp', { evolve: 'nightwing' }],
    ['octopus', '🐙', 'Gurita', 'U', 'air', 'lck', 'fishing:exp', { evolve: 'kraken' }],
    ['dolphin', '🐬', 'Lumba-lumba', 'U', 'air', 'bal', 'adventure:exp', { evolve: 'orca' }],
    ['flamingo', '🦩', 'Flamingo', 'U', 'angin', 'lck', 'daily:koin', {}],
    ['swan', '🦢', 'Angsa', 'U', 'air', 'def', 'daily:koin', {}],
    ['salamander', '🦎', 'Salamander', 'U', 'api', 'atk', 'battle:exp', { evolve: 'firedrake' }],
    ['fairy', '🧚', 'Peri', 'U', 'cahaya', 'lck', 'daily:koin', { evolve: 'fairyqueen' }],
    ['ghost', '👻', 'Hantu Imut', 'U', 'gelap', 'atk', 'adventure:exp', { evolve: 'spectre' }],
    ['golem', '🗿', 'Golem Mini', 'U', 'tanah', 'def', 'mining:exp', { evolve: 'crystalgolem' }],
    ['imp', '😈', 'Imp', 'U', 'api', 'atk', 'battle:koin', { evolve: 'infernalimp' }],
    ['kodama', '🌿', 'Kodama', 'U', 'alam', 'lck', 'farm:exp', { evolve: 'forestspirit' }],
    ['bear', '🐻', 'Beruang', 'U', 'tanah', 'def', 'hunt:exp', { evolve: 'grizzly' }],
    ['comet', '☄️', 'Komet', 'U', 'bintang', 'atk', 'battle:exp', { evolve: 'meteor' }],
    ['moonrabbit', '🌙', 'Kelinci Bulan', 'U', 'bintang', 'lck', 'daily:koin', {}],

    // ───────── EVOLUSI / RARE ─────────
    ['rooster', '🐓', 'Ayam Jago', 'U', 'angin', 'atk', 'farm:exp', {}],
    ['boar', '🐗', 'Babi Hutan', 'U', 'tanah', 'atk', 'hunt:koin', {}],
    ['tortoise', '🐢', 'Kura-kura Batu', 'U', 'tanah', 'def', 'mining:exp', { evolve: 'genbu' }],
    ['goldsnail', '🐌', 'Siput Emas', 'U', 'alam', 'def', 'daily:koin', {}],
    ['froglord', '👑', 'Raja Katak', 'R', 'alam', 'lck', 'farm:exp,work:koin', {}],
    ['cloudsheep', '☁️', 'Domba Awan', 'R', 'angin', 'def', 'daily:koin,adventure:koin', {}],
    ['queenbee', '🍯', 'Ratu Lebah', 'R', 'alam', 'lck', 'daily:koin,farm:exp', {}],
    ['staridol', '🌟', 'Bintang Idol', 'R', 'bintang', 'lck', 'daily:koin,battle:koin', { evolve: 'celestial' }],
    ['kingslime', '🫧', 'Raja Slime', 'R', 'alam', 'def', 'wood:exp,battle:exp', {}],
    ['kitsune', '🦊', 'Kitsune', 'R', 'cahaya', 'lck', 'adventure:koin,daily:koin', { evolve: 'ninetail' }],
    ['tanuki', '🍃', 'Tanuki', 'R', 'alam', 'lck', 'work:koin,daily:koin', {}],
    ['gorilla', '🦍', 'Gorila', 'R', 'alam', 'atk', 'wood:exp,battle:exp', { evolve: 'wukong' }],
    ['emperorpenguin', '🐧', 'Pinguin Kaisar', 'R', 'es', 'def', 'fishing:exp,adventure:exp', {}],
    ['unicorn', '🦄', 'Unicorn', 'R', 'cahaya', 'lck', 'daily:koin,work:exp', { evolve: 'pegasus' }],
    ['cobra', '🐍', 'Kobra', 'R', 'gelap', 'atk', 'hunt:exp,battle:exp', { evolve: 'basilisk' }],
    ['orca', '🐋', 'Orca', 'R', 'air', 'atk', 'fishing:exp,battle:exp', { evolve: 'bluewhale' }],
    ['firedrake', '🔥', 'Drake Api', 'R', 'api', 'atk', 'battle:exp,battle:koin', {}],
    ['crystalgolem', '💎', 'Golem Kristal', 'R', 'tanah', 'def', 'mining:exp,battle:exp', { evolve: 'titangolem' }],
    ['grizzly', '🐻‍❄️', 'Grizzly', 'R', 'tanah', 'def', 'hunt:exp,battle:exp', {}],
    ['meteor', '💥', 'Meteor', 'R', 'bintang', 'atk', 'battle:exp,battle:koin', {}],
    ['lion', '🦁', 'Singa', 'R', 'api', 'atk', 'battle:exp,hunt:exp', { stats: [15, 10, 8], evolve: 'nemean' }],
    ['wolf', '🐺', 'Serigala', 'R', 'gelap', 'atk', 'hunt:exp,battle:exp', { stats: [18, 12, 5], evolve: 'fenrir' }],

    // ───────── RARE (hanya dari telur / breeding) ─────────
    ['tiger', '🐯', 'Harimau', 'R', 'api', 'atk', 'battle:exp,hunt:exp', { evolve: 'whitetiger' }],
    ['eagle', '🦅', 'Elang', 'R', 'angin', 'atk', 'hunt:exp,adventure:exp', { evolve: 'griffin' }],
    ['shark', '🦈', 'Hiu', 'R', 'air', 'atk', 'fishing:exp,battle:exp', { evolve: 'megalodon' }],
    ['panther', '🐆', 'Macan Kumbang', 'R', 'gelap', 'atk', 'battle:exp,hunt:koin', {}],
    ['croc', '🐊', 'Buaya', 'R', 'air', 'def', 'fishing:exp,hunt:exp', {}],
    ['mammoth', '🦣', 'Mamut', 'R', 'es', 'def', 'battle:exp,mining:exp', {}],
    ['rhino', '🦏', 'Badak', 'R', 'tanah', 'def', 'battle:exp,wood:exp', {}],
    ['hippo', '🦛', 'Kuda Nil', 'R', 'air', 'def', 'fishing:exp,farm:exp', {}],

    // ───────── EPIC ─────────
    ['owlsage', '🦉', 'Burung Hantu Bijak', 'E', 'cahaya', 'lck', 'adventure:exp,mining:exp', {}],
    ['spiritdeer', '🦌', 'Rusa Roh', 'E', 'cahaya', 'bal', 'hunt:exp,adventure:exp', {}],
    ['pegasus', '🪽', 'Pegasus', 'E', 'angin', 'lck', 'daily:koin,adventure:exp', {}],
    ['nightwing', '🦇', 'Sayap Malam', 'E', 'gelap', 'atk', 'adventure:exp,battle:exp', {}],
    ['kraken', '🦑', 'Kraken', 'E', 'air', 'atk', 'fishing:exp,battle:exp', { evolve: 'leviathan' }],
    ['bluewhale', '🐳', 'Paus Biru', 'E', 'air', 'def', 'fishing:exp,daily:koin', {}],
    ['fairyqueen', '🧚‍♀️', 'Ratu Peri', 'E', 'cahaya', 'lck', 'daily:koin,adventure:koin', {}],
    ['spectre', '👻', 'Spectre', 'E', 'gelap', 'atk', 'adventure:exp,battle:exp', {}],
    ['titangolem', '🪨', 'Golem Titan', 'E', 'tanah', 'def', 'mining:exp,battle:exp', {}],
    ['infernalimp', '👿', 'Iblis Api', 'E', 'api', 'atk', 'battle:koin,battle:exp', {}],
    ['forestspirit', '🌳', 'Roh Hutan', 'E', 'alam', 'lck', 'farm:exp,wood:exp', {}],
    ['whitetiger', '🐅', 'Harimau Putih', 'E', 'es', 'atk', 'battle:exp,battle:koin', {}],
    ['griffin', '🦅', 'Griffin', 'E', 'angin', 'atk', 'hunt:exp,battle:exp', { evolve: 'thunderbird' }],
    ['phoenix', '🔥', 'Phoenix', 'E', 'api', 'lck', 'daily:koin,adventure:exp', { stats: [12, 8, 15], evolve: 'solarphoenix' }],
    ['dragon', '🐉', 'Naga', 'E', 'api', 'atk', 'battle:exp,battle:koin', { stats: [20, 15, 12], evolve: 'ancientdragon' }],
    ['thunderbunny', '⚡', 'Thunder Bunny', 'E', 'petir', 'lck', 'adventure:koin,farm:exp', { stats: [10, 12, 18] }],
    ['cerberus', '🐕‍🦺', 'Cerberus', 'E', 'gelap', 'atk', 'battle:exp,hunt:exp', {}],
    ['hydra', '🐍', 'Hydra', 'E', 'air', 'atkdef', 'battle:exp,fishing:exp', {}],
    ['chimera', '🧬', 'Chimera', 'E', 'api', 'bal', 'battle:koin,adventure:exp', {}],
    ['jackalope', '🫎', 'Jackalope', 'E', 'alam', 'lck', 'daily:koin,hunt:koin', {}],
    ['thunderfox', '🦊', 'Rubah Petir', 'E', 'petir', 'lck', 'adventure:koin,battle:exp', {}],
    ['seaserpent', '🌊', 'Ular Laut', 'E', 'air', 'atk', 'fishing:exp,adventure:exp', {}],

    // ───────── LEGENDARY ─────────
    ['ninetail', '🦊', 'Kitsune Ekor Sembilan', 'L', 'api', 'lck', 'adventure:koin,daily:koin,battle:exp', {}],
    ['wukong', '🐒', 'Raja Kera Sakti', 'L', 'alam', 'atk', 'battle:exp,wood:exp,adventure:exp', {}],
    ['basilisk', '👁️', 'Basilisk', 'L', 'gelap', 'atk', 'battle:exp,hunt:exp,battle:koin', {}],
    ['genbu', '🐲', 'Genbu', 'L', 'air', 'def', 'mining:exp,battle:exp,fishing:exp', {}],
    ['megalodon', '🦈', 'Megalodon', 'L', 'air', 'atk', 'fishing:exp,battle:exp,battle:koin', {}],
    ['thunderbird', '🌩️', 'Burung Petir', 'L', 'petir', 'atk', 'hunt:exp,battle:exp,adventure:exp', {}],
    ['celestial', '💫', 'Hoshi Surgawi', 'L', 'bintang', 'lck', 'daily:koin,battle:koin,adventure:koin', {}],
    ['nemean', '🦁', 'Singa Nemea', 'L', 'cahaya', 'atk', 'battle:exp,battle:koin,hunt:exp', {}],
    ['fenrir', '🐺', 'Fenrir', 'L', 'es', 'atk', 'battle:exp,hunt:exp,adventure:exp', {}],
    ['qilin', '🦌', 'Qilin', 'L', 'cahaya', 'bal', 'daily:koin,farm:exp,adventure:koin', {}],
    ['sphinx', '🐈‍⬛', 'Sphinx', 'L', 'gelap', 'lck', 'adventure:exp,daily:koin,mining:exp', {}],
    ['roc', '🪶', 'Burung Roc', 'L', 'angin', 'atk', 'hunt:exp,adventure:exp,battle:exp', {}],
    ['behemoth', '🐘', 'Behemoth', 'L', 'tanah', 'def', 'battle:exp,mining:exp,wood:exp', {}],

    // ───────── MYTHIC ─────────
    ['solarphoenix', '☀️', 'Phoenix Surya', 'M', 'api', 'lck', 'all:exp,daily:koin,adventure:koin', {}],
    ['ancientdragon', '🐲', 'Naga Kuno', 'M', 'api', 'atk', 'all:exp,battle:exp,battle:koin', { evolve: 'zenithdragon', evoLv: 50, evoBond: 100, evoCost: 5000000 }],
    ['leviathan', '🌊', 'Leviathan', 'M', 'air', 'atkdef', 'all:exp,fishing:exp,battle:exp', {}],
    ['ouroboros', '♾️', 'Ouroboros', 'M', 'gelap', 'bal', 'all:exp,battle:exp,daily:koin', {}],
    ['cosmicwhale', '🌌', 'Paus Kosmik', 'M', 'bintang', 'lck', 'all:exp,daily:koin,adventure:koin', {}],
    ['worldtree', '🌲', 'Roh Pohon Dunia', 'M', 'alam', 'def', 'all:exp,farm:exp,wood:exp', {}],

    // ───────── EKSPANSI: COMMON ─────────
    ['caterpillar', '🐛', 'Ulat', 'C', 'alam', 'def', 'farm:exp', { evolve: 'butterfly' }],
    ['dragonfly', '🪰', 'Capung', 'C', 'angin', 'lck', 'fishing:exp', {}],
    ['spider', '🕷️', 'Laba-laba', 'C', 'gelap', 'atk', 'hunt:exp', { evolve: 'tarantula' }],
    ['jellyfish', '🪼', 'Ubur-ubur', 'C', 'air', 'lck', 'fishing:exp', { evolve: 'abyssjelly' }],
    ['pufferfish', '🐡', 'Ikan Buntal', 'C', 'air', 'def', 'fishing:exp', {}],
    ['shrimp', '🦐', 'Udang', 'C', 'air', 'atk', 'fishing:exp', {}],
    ['cow', '🐄', 'Sapi', 'C', 'tanah', 'def', 'farm:exp', { evolve: 'bull' }],
    ['pigeon', '🕊️', 'Merpati', 'C', 'angin', 'lck', 'adventure:koin', { evolve: 'holydove' }],
    ['crow', '🐦‍⬛', 'Gagak', 'C', 'gelap', 'atk', 'hunt:exp', { evolve: 'raven' }],
    ['onigiri', '🍙', 'Onigiri', 'C', 'normal', 'lck', 'daily:koin', {}],
    ['pudding', '🍮', 'Puding', 'C', 'normal', 'def', 'daily:koin', {}],
    ['boba', '🧋', 'Boba', 'C', 'normal', 'lck', 'work:koin', { evolve: 'bubbleking' }],
    ['ramen', '🍜', 'Ramen', 'C', 'api', 'bal', 'work:exp', {}],
    ['cookie', '🍪', 'Kukis', 'C', 'normal', 'lck', 'daily:koin', {}],
    ['cloud', '☁️', 'Awan Mungil', 'C', 'angin', 'lck', 'adventure:exp', { evolve: 'stormcloud' }],
    ['pebble', '🪨', 'Batu Hidup', 'C', 'tanah', 'def', 'mining:exp', {}],
    ['sprout', '🌱', 'Tunas', 'C', 'alam', 'lck', 'farm:exp', { evolve: 'sapling' }],
    ['snowball', '⛄', 'Bola Salju', 'C', 'es', 'def', 'mining:exp', { evolve: 'snowman' }],

    // ───────── EKSPANSI: UNCOMMON (dijual di toko) ─────────
    ['lynx', '🐈', 'Lynx', 'U', 'es', 'atk', 'hunt:exp', { evolve: 'snowlynx' }],
    ['giraffe', '🦒', 'Jerapah', 'U', 'alam', 'lck', 'wood:exp', {}],
    ['zebra', '🦓', 'Zebra', 'U', 'tanah', 'bal', 'adventure:exp', {}],
    ['kangaroo', '🦘', 'Kanguru', 'U', 'tanah', 'atk', 'adventure:koin', { evolve: 'boxingroo' }],
    ['sloth', '🦥', 'Sloth', 'U', 'alam', 'def', 'daily:koin', {}],
    ['peacock', '🦚', 'Merak', 'U', 'angin', 'lck', 'daily:koin', { evolve: 'rainbowpeacock' }],
    ['camel', '🐫', 'Unta', 'U', 'tanah', 'def', 'work:koin', {}],
    ['elephant', '🐘', 'Gajah', 'U', 'tanah', 'def', 'battle:exp', {}],
    ['scorpion', '🦂', 'Kalajengking', 'U', 'gelap', 'atk', 'hunt:exp', { evolve: 'deathstalker' }],
    ['lobster', '🦞', 'Lobster', 'U', 'air', 'atkdef', 'fishing:exp', {}],
    ['walrus', '🦭', 'Walrus', 'U', 'es', 'def', 'fishing:exp', {}],
    ['bison', '🦬', 'Bison', 'U', 'tanah', 'def', 'hunt:exp', {}],
    ['badger', '🦡', 'Luak', 'U', 'gelap', 'atk', 'hunt:koin', {}],
    ['dodo', '🦤', 'Dodo', 'U', 'alam', 'lck', 'daily:koin', {}],
    ['komodo', '🦎', 'Komodo', 'U', 'tanah', 'atk', 'hunt:exp', { evolve: 'komodoking' }],
    ['orangutan', '🦧', 'Orangutan', 'U', 'alam', 'atk', 'wood:exp', { evolve: 'orangutanelder' }],
    ['tarsier', '🐒', 'Tarsius', 'U', 'alam', 'lck', 'adventure:exp', {}],
    ['cendrawasih', '🐦', 'Cendrawasih', 'U', 'angin', 'lck', 'daily:koin', { evolve: 'paradisebird' }],
    ['alien', '👽', 'Alien Kecil', 'U', 'bintang', 'lck', 'adventure:koin', { evolve: 'ufo' }],
    // evolusi Uncommon
    ['butterfly', '🦋', 'Kupu-kupu', 'U', 'angin', 'lck', 'farm:exp', { evolve: 'luminawing' }],
    ['bull', '🐂', 'Banteng', 'U', 'tanah', 'atk', 'battle:exp', {}],
    ['tarantula', '🕸️', 'Tarantula', 'U', 'gelap', 'atk', 'hunt:exp', { evolve: 'widowqueen' }],
    ['raven', '🪶', 'Raven', 'U', 'gelap', 'lck', 'adventure:exp', { evolve: 'ravenodin' }],
    ['snowman', '☃️', 'Manusia Salju', 'U', 'es', 'def', 'battle:exp', { evolve: 'frostking' }],
    ['stormcloud', '⛈️', 'Awan Badai', 'U', 'petir', 'atk', 'battle:exp', { evolve: 'thunderlord' }],
    ['sapling', '🪴', 'Bibit Pohon', 'U', 'alam', 'def', 'farm:exp', { evolve: 'ancienttreant' }],

    // ───────── EKSPANSI: RARE ─────────
    ['luminawing', '🦋', 'Sayap Cahaya', 'R', 'cahaya', 'lck', 'daily:koin,farm:exp', {}],
    ['abyssjelly', '🪼', 'Ubur Samudra', 'R', 'air', 'lck', 'fishing:exp,adventure:exp', {}],
    ['holydove', '🕊️', 'Merpati Suci', 'R', 'cahaya', 'lck', 'adventure:koin,daily:koin', {}],
    ['ancienttreant', '🌳', 'Ent Kuno', 'R', 'alam', 'def', 'farm:exp,wood:exp', {}],
    ['frostking', '🥶', 'Raja Es', 'R', 'es', 'atk', 'battle:exp,mining:exp', {}],
    ['widowqueen', '🕷️', 'Ratu Laba-laba', 'R', 'gelap', 'atk', 'hunt:exp,battle:exp', {}],
    ['rainbowpeacock', '🌈', 'Merak Pelangi', 'R', 'angin', 'lck', 'daily:koin,adventure:koin', {}],
    ['deathstalker', '🦂', 'Deathstalker', 'R', 'gelap', 'atk', 'hunt:exp,battle:koin', {}],
    ['komodoking', '🐲', 'Komodo Raja', 'R', 'tanah', 'atk', 'hunt:exp,battle:exp', {}],
    ['orangutanelder', '🦧', 'Orangutan Bijak', 'R', 'alam', 'def', 'wood:exp,farm:exp', {}],
    ['paradisebird', '🦜', 'Burung Surga', 'R', 'angin', 'lck', 'daily:koin,adventure:koin', {}],
    ['boxingroo', '🥊', 'Kanguru Juara', 'R', 'tanah', 'atk', 'battle:exp,adventure:koin', {}],
    ['snowlynx', '❄️', 'Lynx Salju', 'R', 'es', 'atk', 'hunt:exp,battle:exp', {}],
    ['bubbleking', '👑', 'Raja Boba', 'R', 'normal', 'lck', 'work:koin,daily:koin', {}],
    // Rare (hanya dari telur / breeding)
    ['harimausumatra', '🐅', 'Harimau Sumatra', 'R', 'alam', 'atk', 'hunt:exp,battle:exp', {}],
    ['badakjawa', '🦏', 'Badak Jawa', 'R', 'tanah', 'def', 'battle:exp,wood:exp', {}],
    ['gajahsumatra', '🐘', 'Gajah Sumatra', 'R', 'alam', 'def', 'wood:exp,battle:exp', {}],
    ['anoa', '🐃', 'Anoa', 'R', 'tanah', 'bal', 'hunt:exp,farm:exp', {}],
    ['rangkong', '🦅', 'Burung Rangkong', 'R', 'angin', 'lck', 'adventure:exp,hunt:exp', {}],
    ['arwana', '🐠', 'Arwana', 'R', 'air', 'lck', 'fishing:exp,daily:koin', {}],
    ['cheetah', '🐆', 'Cheetah', 'R', 'angin', 'atk', 'hunt:exp,adventure:exp', {}],
    ['polarbear', '🐻‍❄️', 'Beruang Kutub', 'R', 'es', 'def', 'battle:exp,fishing:exp', {}],

    // ───────── EKSPANSI: EPIC ─────────
    ['barong', '🎭', 'Barong', 'E', 'cahaya', 'atkdef', 'battle:exp,daily:koin', {}],
    ['nagabasuki', '🐍', 'Naga Basuki', 'E', 'air', 'atkdef', 'fishing:exp,battle:exp', {}],
    ['tengu', '👺', 'Tengu', 'E', 'angin', 'atk', 'adventure:exp,hunt:exp', {}],
    ['kappa', '🥒', 'Kappa', 'E', 'air', 'def', 'fishing:exp,farm:exp', {}],
    ['oni', '👹', 'Oni', 'E', 'api', 'atk', 'battle:exp,battle:koin', {}],
    ['yukionna', '❄️', 'Yuki-onna', 'E', 'es', 'lck', 'adventure:exp,daily:koin', {}],
    ['valkyrie', '🛡️', 'Valkyrie', 'E', 'cahaya', 'atkdef', 'battle:exp,battle:koin', {}],
    ['mechaneko', '🤖', 'Mecha-Neko', 'E', 'petir', 'lck', 'work:koin,adventure:koin', {}],
    ['ravenodin', '🪶', 'Raven Odin', 'E', 'gelap', 'lck', 'adventure:exp,battle:exp', {}],
    ['thunderlord', '⚡', 'Penguasa Petir', 'E', 'petir', 'atk', 'battle:exp,battle:koin', {}],
    ['ufo', '🛸', 'UFO Imut', 'E', 'bintang', 'lck', 'adventure:koin,daily:koin', {}],

    // ───────── EKSPANSI: LEGENDARY ─────────
    ['quetzalcoatl', '🪽', 'Quetzalcoatl', 'L', 'angin', 'atk', 'hunt:exp,adventure:exp,battle:exp', {}],
    ['anubis', '🐺', 'Anubis', 'L', 'gelap', 'atkdef', 'battle:exp,mining:exp,battle:koin', {}],
    ['bastet', '🐈‍⬛', 'Bastet', 'L', 'cahaya', 'lck', 'daily:koin,work:koin,adventure:koin', {}],
    ['sleipnir', '🐴', 'Sleipnir', 'L', 'petir', 'atk', 'adventure:exp,work:exp,battle:exp', {}],
    ['jormungandr', '🐍', 'Jormungandr', 'L', 'air', 'def', 'fishing:exp,battle:exp,mining:exp', {}],
    ['amaterasu', '☀️', 'Amaterasu', 'L', 'cahaya', 'lck', 'daily:koin,farm:exp,adventure:koin', {}],

    // ───────── EKSPANSI: MYTHIC ─────────
    ['garuda', '🦅', 'Garuda', 'M', 'angin', 'atk', 'all:exp,battle:exp,adventure:exp', {}],
    ['voidserpent', '🌀', 'Ular Void', 'M', 'gelap', 'atkdef', 'all:exp,battle:exp,battle:koin', {}],
    ['titanpurba', '🗿', 'Titan Purba', 'M', 'tanah', 'def', 'all:exp,mining:exp,wood:exp', {}],

    // ───────── DIVINE (di atas Mythic, sangat sulit didapat) ─────────
    // 1) Ascension: evolusi Naga Kuno (Lv.50 + Bond 100 + 5.000.000 koin)
    ['zenithdragon', '🌠', 'Naga Zenit', 'D', 'api', 'atk', 'all:exp,battle:exp,battle:koin,hunt:exp',
        { how: 'Ascension: evolusikan Naga Kuno (Lv.50, Bond 100, 5.000.000 koin)' }],
    // 2) Breeding dua pet Mythic: peluang 1% per bayi
    ['chronos', '🕰️', 'Chronos', 'D', 'cahaya', 'bal', 'all:exp,daily:koin,adventure:koin,work:koin',
        { egg: false, how: 'Breeding dua pet Mythic (peluang 1% per bayi)' }],
    // 3) Telur premium: peluang 0.03% (1 dari ~3.300 telur)
    ['hoshigami', '🌌', 'Hoshigami', 'D', 'bintang', 'lck', 'all:exp,daily:koin,battle:koin,adventure:koin,fishing:exp',
        { how: 'Telur premium saja (peluang 0,03%)' }]
]

const PETS = {}

function buildStats(rarity, role) {
    const budget = RARITIES[rarity].budget
    const shape = ROLES[role] || ROLES.bal
    return shape.map(s => Math.max(1, Math.round(budget * s)))
}

function parsePassives(str, rarity) {
    const base = RARITIES[rarity].pct
    return str.split(',').filter(Boolean).map((tok, i) => {
        const [act, kind] = tok.split(':')
        let pct = i === 0 ? base : base * 0.6
        if (act === 'all') pct = base * 0.4
        return { act, kind, pct: Math.round(pct * 10) / 10 }
    })
}

for (const row of ROWS) {
    const [id, icon, name, rc, element, role, passive, o = {}] = row
    if (PETS[id]) throw new Error(`petData: id ganda "${id}"`)
    const rarity = R_CODE[rc]
    const st = o.stats || buildStats(rarity, role)
    PETS[id] = {
        id, icon, name, rarity, element, role,
        base: { attack: st[0], defense: st[1], luck: st[2] },
        passives: parsePassives(passive, rarity),
        evolve: o.evolve || null,
        evoLv: o.evoLv || null,
        evoBond: o.evoBond || 0,
        evoCost: o.evoCost || 0,
        how: o.how || null,
        from: null,
        price: o.price || null,
        shop: false,
        egg: o.egg !== false
    }
}

// Relasi evolusi, level evolusi default, shop, egg
for (const p of Object.values(PETS)) {
    if (p.evolve) {
        if (!PETS[p.evolve]) throw new Error(`petData: evolve "${p.evolve}" dari "${p.id}" tidak ada`)
        PETS[p.evolve].from = p.id
    }
}
for (const p of Object.values(PETS)) {
    if (p.evolve && !p.evoLv) p.evoLv = p.from ? 25 : 10
    const isRoot = !p.from
    const buyable = isRoot && (p.rarity === 'common' || p.rarity === 'uncommon')
    p.shop = buyable
    if (buyable && !p.price) p.price = p.rarity === 'common' ? 3500 : 12000
    p.egg = isRoot && p.egg
}
for (const [k, list] of Object.entries(HYBRIDS)) {
    for (const id of list) if (!PETS[id]) throw new Error(`petData: hybrid "${k}" -> "${id}" tidak ada`)
}

function getPet(id) { return PETS[id] || null }

function rootOf(id) {
    let cur = PETS[id]
    let guard = 0
    while (cur && cur.from && guard++ < 10) cur = PETS[cur.from]
    return cur ? cur.id : id
}

function listByRarity(rarity) {
    return Object.values(PETS).filter(p => p.rarity === rarity)
}

function passiveText(p) {
    return p.passives.map(x => {
        const a = ACTIVITIES[x.act] || { icon: '•', label: x.act }
        return `${a.icon} ${a.label}: +${x.pct}% ${x.kind === 'exp' ? 'EXP' : 'Koin'}`
    })
}

module.exports = {
    PETS, RARITIES, ROLES, ACTIVITIES, ELEMENTS, FOODS, HYBRIDS,
    getPet, rootOf, listByRarity, passiveText
}