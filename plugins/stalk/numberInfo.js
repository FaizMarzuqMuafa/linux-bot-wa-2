import { createLegacyCommandPlugin } from '../../library/commandPluginRuntime.js';

export const legacySource = `
 switch (String(command || '').toLowerCase()) {
case "number-info":
{
  if (!q) return replyV1("Masukkan nomor!\\nContoh: .number-info 628123456789");

  let nomor = q.replace(/[^0-9]/g, "");
  if (nomor.startsWith("0")) nomor = "62" + nomor.slice(1);
  if (!/^\\d+$/.test(nomor)) return replyV1("Nomor tidak valid!");

  const jid = nomor + "@s.whatsapp.net";

  let waStatus = "Tidak terdaftar / Terbanned";
  let isActive = false;

  try {
    const cek = await conn.onWhatsApp(jid);
    if (cek?.length) {
      waStatus = "Aktif";
      isActive = true;
    }
  } catch {
    waStatus = "Tidak dapat dicek";
  }

  const countries = {
  "1": "Amerika Serikat / Kanada",
  "7": "Rusia",
  "20": "Mesir",
  "27": "Afrika Selatan",
  "30": "Yunani",
  "31": "Belanda",
  "32": "Belgia",
  "33": "Perancis",
  "34": "Spanyol",
  "36": "Hongaria",
  "39": "Italia",
  "40": "Rumania",
  "41": "Swiss",
  "43": "Austria",
  "44": "Inggris",
  "45": "Denmark",
  "46": "Swedia",
  "47": "Norwegia",
  "48": "Polandia",
  "49": "Jerman",
  "51": "Peru",
  "52": "Meksiko",
  "53": "Kuba",
  "54": "Argentina",
  "55": "Brasil",
  "56": "Cile",
  "57": "Kolombia",
  "58": "Venezuela",
  "60": "Malaysia",
  "61": "Australia",
  "62": "Indonesia",
  "63": "Filipina",
  "64": "Selandia Baru",
  "65": "Singapura",
  "66": "Thailand",
  "81": "Jepang",
  "82": "Korea Selatan",
  "84": "Vietnam",
  "86": "Cina",
  "90": "Turki",
  "91": "India",
  "92": "Pakistan",
  "98": "Iran",
  "212": "Maroko",
  "213": "Aljazair",
  "216": "Tunisia",
  "218": "Libya",
  "220": "Gambia",
  "221": "Senegal",
  "222": "Mauritania",
  "223": "Mali",
  "224": "Guinea",
  "225": "Pantai Gading",
  "226": "Burkina Faso",
  "227": "Niger",
  "228": "Togo",
  "229": "Benin",
  "230": "Mauritius",
  "231": "Liberia",
  "232": "Sierra Leone",
  "233": "Ghana",
  "234": "Nigeria",
  "235": "Chad",
  "236": "Republik Afrika Tengah",
  "237": "Kamerun",
  "238": "Tanjung Verde",
  "239": "Sao Tome dan Principe",
  "240": "Guinea Equatorial",
  "241": "Gabon",
  "242": "Republik Kongo",
  "243": "Republik Demokratik Kongo",
  "244": "Angola",
  "245": "Guinea-Bissau",
  "246": "British Indian Ocean Territory",
  "247": "Ascension",
  "248": "Seychelles",
  "249": "Sudan",
  "250": "Rwanda",
  "251": "Ethiopia",
  "252": "Somalia",
  "253": "Djibouti",
  "254": "Kenya",
  "255": "Tanzania",
  "256": "Uganda",
  "257": "Burundi",
  "258": "Mozambik",
  "259": "Zambia",
  "260": "Zimbabwe",
  "261": "Madagaskar",
  "262": "Reunion",
  "263": "Zimbabwe",
  "264": "Namibia",
  "265": "Malawi",
  "266": "Lesotho",
  "267": "Botswana",
  "268": "Eswatini",
  "269": "Komoros",
  "290": "Saint Helena",
  "291": "Eritrea",
  "297": "Aruba",
  "298": "Faroe",
  "299": "Greenland",
  "350": "Gibraltar",
  "351": "Portugal",
  "352": "Luksemburg",
  "353": "Irlandia",
  "354": "Islandia",
  "355": "Albania",
  "356": "Malta",
  "357": "Siprus",
  "358": "Finlandia",
  "359": "Bulgaria",
  "370": "Lithuania",
  "371": "Latvia",
  "372": "Estonia",
  "373": "Moldova",
  "374": "Armenia",
  "375": "Belarus",
  "376": "Andorra",
  "377": "Monako",
  "378": "San Marino",
  "379": "Vatikan",
  "380": "Ukraina",
  "381": "Serbia",
  "382": "Montenegro",
  "385": "Kroasia",
  "386": "Slovenia",
  "387": "Bosnia dan Herzegovina",
  "389": "Makedonia Utara",
  "420": "Ceko",
  "421": "Slowakia",
  "423": "Liechtenstein",
  "500": "Falkland",
  "501": "Belize",
  "502": "Guatemala",
  "503": "El Salvador",
  "504": "Honduras",
  "505": "Nicaragua",
  "506": "Kosta Rika",
  "507": "Panama",
  "508": "Saint-Pierre dan Miquelon",
  "509": "Haiti",
  "590": "Guadeloupe",
  "591": "Bolivia",
  "592": "Guyana",
  "593": "Ekuador",
  "594": "Guyana Perancis",
  "595": "Paraguay",
  "596": "Martinique",
  "597": "Suriname",
  "598": "Uruguay",
  "599": "Curacao",
  "670": "Timor Leste",
  "671": "Guam",
  "672": "Norfolk",
  "673": "Brunei",
  "674": "Nauru",
  "675": "Papua Nugini",
  "676": "Tonga",
  "677": "Kepulauan Solomon",
  "678": "Vanuatu",
  "679": "Fiji",
  "680": "Palau",
  "681": "Wallis dan Futuna",
  "682": "Kepulauan Cook",
  "683": "Niue",
  "685": "Samoa",
  "686": "Kiribati",
  "687": "Kaledonia Baru",
  "688": "Tuvalu",
  "689": "Polinesia Perancis",
  "690": "Tokelau",
  "691": "Mikronesia",
  "692": "Kepulauan Marshall",
  "850": "Korea Utara",
  "852": "Hong Kong",
  "853": "Makau",
  "855": "Kamboja",
  "856": "Laos",
  "960": "Maldives",
  "961": "Lebanon",
  "962": "Yordania",
  "963": "Suriah",
  "964": "Irak",
  "965": "Kuwait",
  "966": "Arab Saudi",
  "967": "Yemen",
  "968": "Oman",
  "970": "Palestina",
  "971": "Uni Emirat Arab",
  "972": "Israel",
  "973": "Bahrain",
  "974": "Qatar",
  "975": "Bhutan",
  "976": "Mongolia",
  "977": "Nepal",
  "979": "International Freephone",
  "980": "International Freephone",
  "981": "International Freephone",
  "982": "International Freephone",
  "983": "International Freephone",
  "984": "International Freephone",
  "985": "International Freephone",
  "986": "International Freephone",
  "987": "International Freephone",
  "988": "International Freephone",
  "989": "International Freephone"
 };

  let negara = "Tidak diketahui";
  for (const code of Object.keys(countries).sort((a,b)=>b.length-a.length)) {
    if (nomor.startsWith(code)) {
      negara = countries[code];
      break;
    }
  }

  let operator = "Tidak diketahui";

  if (negara === "Indonesia") {
    const prefix = nomor.slice(0, 5);
    const operators = {
  Telkomsel: ["62811", "62812", "62813", "62821", "62822", "62823", "62851", "62852", "62853"],
  Indosat: ["62814", "62815", "62816", "62855", "62856", "62857", "62858"],
  XL: ["62817", "62818", "62819", "62859", "62877", "62878"],
  Axis: ["62831", "62832", "62833", "62838"],
  Tri: ["62895", "62896", "62897", "62898", "62899"],
  Smartfren: ["62881", "62882", "62883", "62884", "62885", "62886", "62887", "62888", "62889"],
  ByU: ["62851"]
    };

    for (const [name, list] of Object.entries(operators)) {
      if (list.includes(prefix)) {
        operator = name;
        break;
      }
    }
  } else {
    operator = "Tidak didukung (non-ID)";
  }

  let accountType = "-";
  let about = "-";
  let photoProfile = "Tidak tersedia";
  let businessInfo = "";
  let locationInfo = "";

  if (isActive) {
    try {
      const status = await conn.fetchStatus(jid);
      if (status?.status) about = status.status;
    } catch {}

    try {
      const pp = await conn.profilePictureUrl(jid, "image");
      if (pp) photoProfile = "Tersedia";
    } catch {}

    try {
      const biz = await conn.getBusinessProfile(jid);
      if (biz) {
        accountType = "WhatsApp Business";

        businessInfo =
          \`🏢 Nama Bisnis: \${biz.businessName || "-"}\\n\` +
          \`🗂️ Kategori: \${biz.category || "-"}\\n\` +
          \`📄 Deskripsi: \${biz.description || "-"}\`;

        if (biz.latitude && biz.longitude) {
          locationInfo =
            \`📍 Lokasi Bisnis:\\n\` +
            \`• Latitude: \${biz.latitude}\\n\` +
            \`• Longitude: \${biz.longitude}\\n\` +
            \`• Maps: https://maps.google.com/?q=\${biz.latitude},\${biz.longitude}\`;
        } else if (biz.address) {
          locationInfo =
            \`📍 Alamat Bisnis:\\n\` +
            \`\${biz.address}\`;
        }
      } else {
        accountType = "Personal";
      }
    } catch {
      accountType = "Personal";
    }
  }

  await replyV1(
    \`📞 *INFORMASI NOMOR*\\n\\n\` +
    \`🔢 Nomor: \${nomor}\\n\` +
    \`🌍 Negara: \${negara}\\n\` +
    \`📡 Operator: \${operator}\\n\` +
    \`📲 Status WhatsApp: \${waStatus}\\n\` +
    \`👤 Tipe Akun: \${accountType}\\n\` +
    \`📝 About: \${about}\\n\` +
    \`🖼️ Foto Profil: \${photoProfile}\\n\` +
    (businessInfo ? \`\\n\${businessInfo}\` : "") +
    (locationInfo ? \`\\n\\n\${locationInfo}\` : "") +
    \`\\n\\n⚠️ Data diambil dari informasi publik WhatsApp\`
  );
}
break;
}`;

export default createLegacyCommandPlugin({
  name: "command:number-info",
  commands: ["number-info"],
  delegates: [],
  source: legacySource,
  fallbackIfUnmatched: false
});
