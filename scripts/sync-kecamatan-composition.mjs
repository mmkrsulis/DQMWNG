/**
 * Ambil komposisi sekolah per kecamatan Kabupaten Wonogiri dari portal Dapodik.
 * Sumber: /api/progress-pengiriman/kecamatan/school?kode_kecamatan=<KODE>
 *
 * Output: menambah field `komposisiKecamatan` ke
 *   - data/education-stats.json
 *   - data/education-stats.js
 *
 * Penggunaan: node scripts/sync-kecamatan-composition.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const ORIGIN = 'https://dapo.kemendikdasmen.go.id';
const OUT_DIR = path.resolve('data');

async function getToken() {
  const res = await fetch(`${ORIGIN}/env.js`);
  const txt = await res.text();
  const m = txt.match(/VITE_API_TOKEN:\s*"([^"]+)"/);
  if (!m) throw new Error('Token API tidak ditemukan');
  return m[1];
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url, headers, tries = 6) {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url, { headers });
    if (res.status === 200) {
      const txt = await res.text();
      try { return JSON.parse(txt); } catch { await sleep(800 * (i + 1)); continue; }
    }
    if (res.status === 429 || res.status >= 500) { await sleep(1200 * (i + 1)); continue; }
    throw new Error(`HTTP ${res.status} untuk ${url}`);
  }
  throw new Error(`Gagal mengambil ${url}`);
}

const JENJANG_ORDER = ['PAUD', 'SD', 'SMP', 'SMA', 'SMK', 'SLB', 'PKBM', 'SKB', 'SNT', 'SR'];

function emptyRow(kode, nama) {
  const row = { kode, nama, total: 0, jenjang: {} };
  for (const j of JENJANG_ORDER) {
    row.jenjang[j] = { negeri: 0, swasta: 0, total: 0 };
  }
  return row;
}

async function main() {
  const jsonPath = path.join(OUT_DIR, 'education-stats.json');
  const jsPath = path.join(OUT_DIR, 'education-stats.js');
  const d = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  const kecamatanList = d.kecamatan || [];

  const token = await getToken();
  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };

  const rows = [];
  for (const k of kecamatanList) {
    const res = await getJson(
      `${ORIGIN}/api/progress-pengiriman/kecamatan/school?kode_kecamatan=${k.kode}`,
      headers
    );
    const row = emptyRow(k.kode, k.nama);
    for (const s of res.data || []) {
      if (s.kabupaten !== 'Kab. Wonogiri') continue;
      const j = JENJANG_ORDER.includes(s.jenjang) ? s.jenjang : 'LAIN';
      if (!row.jenjang[j]) row.jenjang[j] = { negeri: 0, swasta: 0, total: 0 };
      const status = /negeri/i.test(String(s.status_sekolah || '')) ? 'negeri' : 'swasta';
      row.jenjang[j][status]++;
      row.jenjang[j].total++;
      row.total++;
    }
    rows.push(row);
    console.log(`${k.nama.padEnd(28)} ${String(row.total).padStart(4)} sekolah`);
    await sleep(350);
  }

  const noSmaNegeri = rows.filter((r) => !r.jenjang.SMA?.negeri).map((r) => r.nama);
  const noSmkNegeri = rows.filter((r) => !r.jenjang.SMK?.negeri).map((r) => r.nama);
  const noBoth = rows.filter((r) => !r.jenjang.SMA?.negeri && !r.jenjang.SMK?.negeri).map((r) => r.nama);

  d.komposisiKecamatan = {
    sumber: `${ORIGIN}/progres`,
    semester: d.semester,
    tanggalUpdate: d.tanggalUpdate,
    diambilPada: new Date().toISOString(),
    totalSekolah: rows.reduce((a, b) => a + b.total, 0),
    kecamatan: rows,
    ringkasan: { noSmaNegeri, noSmkNegeri, noBoth },
  };

  fs.writeFileSync(jsonPath, JSON.stringify(d, null, 2) + '\n');
  fs.writeFileSync(jsPath, `window.EDUCATION_STATS = ${JSON.stringify(d)};\n`);

  console.log('\nSelesai.');
  console.log(`  Total sekolah dari school endpoint: ${d.komposisiKecamatan.totalSekolah}`);
  console.log(`  Tanpa SMA Negeri : ${noSmaNegeri.length} kecamatan`);
  console.log(`  Tanpa SMK Negeri : ${noSmkNegeri.length} kecamatan`);
  console.log(`  Tanpa keduanya   : ${noBoth.length} kecamatan`);
  console.log('  Tanpa SMA Negeri:', noSmaNegeri.join(', '));
  console.log('  Tanpa SMK Negeri:', noSmkNegeri.join(', '));
}

main().catch((e) => { console.error('Gagal:', e); process.exit(1); });
