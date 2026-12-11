/**
 * WA Channel Stalk
 * Author  : Xemzz
 * Telegram: t.me/XemzzXierz
 * Base: https://xmz-chstalk.vercel.app
 */

const axios = require('axios');

const BASE_URL = 'https://xmz-chstalk.vercel.app';

async function stalkChannel(input) {
  if (!input || !input.trim()) {
    throw new Error('Masukin link atau kode channel dulu.');
  }

  const channel = input.trim();
  const url = `${BASE_URL}/api/stalk?channel=${encodeURIComponent(channel)}`;

  const res = await axios.get(url, {
    headers: {
      'User-Agent': 'WA-Channel-Stalk/1.0',
      Accept: 'application/json',
    },
  });

  const data = res.data;

  if (!data.ok) {
    throw new Error(data.error || 'Gagal mengambil data');
  }

  return data.data;
}

function printResult(d) {
  console.log('\n========================================');
  console.log('       WA CHANNEL STALK RESULT');
  console.log('========================================\n');

  console.log(`Nama        : ${d.name || '-'}`);
  console.log(`Followers   : ${d.followers != null ? d.followers + ' followers' : 'Tidak diketahui'}`);
  console.log(`Kode        : ${d.code || '-'}`);
  console.log(`URL         : ${d.url || '-'}`);
  console.log(`Avatar      : ${d.avatar || '-'}`);
  console.log(`Owner       : ${d.owner || '-'}`);

  console.log('\n--- Deskripsi ---');
  console.log(d.description || 'Tidak ada deskripsi.');

  if (d.links && d.links.length > 0) {
    console.log('\n--- Link ditemukan ---');
    d.links.forEach((link, i) => {
      console.log(`${i + 1}. ${link}`);
    });
  }

  console.log('\n========================================\n');
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
    console.log(`
WA Channel Stalk

Usage:
  node stalkch.js <link_atau_kode_channel>

Example:
  node stalkch.js https://whatsapp.com/channel/abcdefghxxxx
  node stalkch.js http://whatsapp.com/channel/abcdefghxxxx
  node stalkch.js 0029VaGVk8B2P59fBvGqA0
`);
    process.exit(0);
  }

  const input = args.join(' ');

  try {
    console.log('Mencari data channel...');
    const data = await stalkChannel(input);
    printResult(data);
  } catch (err) {
    console.error('\n[Error]', err.message);
    process.exit(1);
  }
}

module.exports = { stalkChannel, BASE_URL };

if (require.main === module) {
  main();
}