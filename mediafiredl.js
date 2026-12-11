/**
 * MediaFire Downloader
 * Author  : Xemzz
 * Telegram: t.me/XemzzXierz
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

async function downloadMediafire(url, savePath = process.cwd()) {
  try {
    console.log('Mendapatkan info download...');

    const session = axios.create({
      maxRedirects: 5,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    const response = await session.get(url);
    const html = response.data;

    let downloadUrl = null;

    const pattern1 = /"downloadUrl"\s*:\s*"(https?:\/\/[^"]+)"/;
    const match1 = html.match(pattern1);

    if (match1) {
      downloadUrl = match1[1].replace(/\\u0026/g, '&');
    } else {
      const pattern2 = /"href"\s*:\s*"(https?:\/\/download[^"]+)"/;
      const match2 = html.match(pattern2);

      if (match2) {
        downloadUrl = match2[1].replace(/\\u0026/g, '&');
      } else {
        const pattern3 = /href="(https:\/\/download[^"]+)"/;
        const match3 = html.match(pattern3);

        if (match3) {
          downloadUrl = match3[1];
        }
      }
    }

    if (!downloadUrl) {
      throw new Error('Tidak bisa menemukan link download');
    }

    console.log('Mengikuti redirect...');

    const headRes = await session.head(downloadUrl, {
      maxRedirects: 10,
      validateStatus: () => true,
    });

    const finalUrl = headRes.request?.res?.responseUrl || headRes.config?.url || downloadUrl;

    let filename = null;

    const contentDisposition = headRes.headers['content-disposition'];
    if (contentDisposition && contentDisposition.includes('filename=')) {
      const parts = contentDisposition.split('filename=');
      if (parts[1]) {
        filename = parts[1].replace(/["']/g, '').trim();
      }
    }

    if (!filename) {
      try {
        const parsed = new URL(finalUrl);
        filename = decodeURIComponent(path.basename(parsed.pathname));
      } catch {
        filename = null;
      }
    }

    if (!filename || filename.length < 3) {
      filename = 'download_mediafire.file';
    }

    const fullPath = path.join(savePath, filename);

    console.log(`Downloading: ${filename}`);
    console.log(`Save to: ${fullPath}`);

    const fileRes = await session.get(finalUrl, {
      responseType: 'stream',
      maxRedirects: 10,
    });

    const totalSize = parseInt(fileRes.headers['content-length'] || '0', 10);
    let downloadedSize = 0;

    const writer = fs.createWriteStream(fullPath);

    fileRes.data.on('data', (chunk) => {
      downloadedSize += chunk.length;
      if (totalSize > 0) {
        const percent = ((downloadedSize / totalSize) * 100).toFixed(1);
        process.stdout.write(`\rProgress: ${percent}% (${downloadedSize}/${totalSize} bytes)`);
      }
    });

    await new Promise((resolve, reject) => {
      fileRes.data.pipe(writer);
      writer.on('finish', resolve);
      writer.on('error', reject);
      fileRes.data.on('error', reject);
    });

    console.log(`\nDownload selesai: ${filename}`);
    console.log(`Lokasi: ${fullPath}`);
    return true;
  } catch (err) {
    console.error(`Error: ${err.message}`);
    return false;
  }
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes('-h') || args.includes('--help')) {
    console.log(`
MediaFire Downloader

Usage:
  node mediafiredl.js <mediafire_url>

Example:
  node mediafiredl.js https://www.mediafire.com/file/xxxxxx/filename.zip/file
`);
    process.exit(0);
  }

  const url = args[0].trim();

  if (!url.includes('mediafire.com')) {
    console.error('URL MediaFire tidak valid!');
    process.exit(1);
  }

  const success = await downloadMediafire(url);

  if (success) {
    console.log('\nDownload berhasil!');
  } else {
    console.log('\nDownload gagal!');
    process.exit(1);
  }
}

module.exports = { downloadMediafire };

if (require.main === module) {
  main();
}