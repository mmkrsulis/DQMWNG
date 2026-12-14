/**
 * Sync statistik pendidikan Kabupaten Wonogiri dari portal Dapodik Kemendikdasmen.
 *
 * Sumber data (publik, token dari env.js portal):
 *   - /api/progress-pengiriman/kecamatan?kode_kabupaten=031200&jenjang=<JENJANG>
 *     -> agregat sekolah/siswa/guru/tendik per kecamatan per jenjang
 *   - /api/progress-pengiriman/kecamatan/school?kode_kecamatan=<KODE>
 *     -> daftar NPSN sekolah per kecamatan
 *   - /api/detail-sekolah?npsn=<NPSN>
 *     -> detail per sekolah, termasuk pd_l (laki-laki) dan pd_p (perempuan)
 *
 * Output:
 *   - data/education-stats.json  (snapshot agregat + gender)
 *   - data/education-stats.js    (window.EDUCATION_STATS = {...} untuk browser)
 *
 * Penggunaan: node scripts/sync-education-stats.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ORIGIN = 'https://dapo.kemendikdasmen.go.id';
const KODE_KAB = '031200';
const JENJANG = ['PAUD', 'SD', 'SMP', 'SMA', 'SMK', 'SLB', 'PKBM', 'SKB', 'SNT', 'SR'];
// Jenjang di bawah Dinas Pendidikan dan Kebudayaan Kab. Wonogiri.
// SMA, SMK, dan SLB berada di bawah Dinas Pendidikan Provinsi Jawa Tengah.
const JENJANG_KAB = ['PAUD', 'SD', 'SMP', 'PKBM', 'SKB', 'SNT', 'SR'];
const JENJANG_PROV = ['SMA', 'SMK', 'SLB'];
const kewenanganOf = (j) => (JENJANG_PROV.includes(j) ? 'Provinsi' : 'Kabupaten');
const OUT_DIR = path.resolve('data');

async function getToken() {
  const res = await fetch(`${ORIGIN}/env.js`);
  const txt = await res.text();
  const m = txt.match(/VITE_API_TOKEN:\s*"([^"]+)"/);
  if (!m) throw new Error('Token API tidak ditemukan di env.js');
  return m[1];
}

function makeHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
}

// Rate limiter sederhana: maksimal 90 request / 60 detik (portal membatasi 100/menit).
class RateLimiter {
  constructor(max = 90, windowMs = 60000) {
    this.max = max;
    this.windowMs = windowMs;
    this.times = [];
  }
  async wait() {
    const now = Date.now();
    this.times = this.times.filter((t) => now - t < this.windowMs);
    if (this.times.length >= this.max) {
      const delay = this.windowMs - (now - this.times[0]) + 250;
      await new Promise((r) => setTimeout(r, delay));
      return this.wait();
    }
    this.times.push(Date.now());
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url, headers, limiter, tries = 5) {
  for (let i = 0; i < tries; i++) {
    await limiter.wait();
    let res;
    try {
      res = await fetch(url, { headers });
    } catch (e) {
      await sleep(1000 * (i + 1));
      continue;
    }
    if (res.status === 200) {
      const txt = await res.text();
      try {
        return JSON.parse(txt);
      } catch {
        await sleep(1000 * (i + 1));
        continue;
      }
    }
    if (res.status === 429 || res.status >= 500) {
      await sleep(1500 * (i + 1));
      continue;
    }
    throw new Error(`HTTP ${res.status} untuk ${url}`);
  }
  throw new Error(`Gagal mengambil ${url} setelah ${tries} percobaan`);
}

function sum(rows, key) {
  return rows.reduce((a, b) => a + (Number(b[key]) || 0), 0);
}

async function main() {
  console.log('Mengambil token API...');
  const token = await getToken();
  const headers = makeHeaders(token);
  const limiter = new RateLimiter();

  console.log('Mengambil daftar kecamatan Wonogiri...');
  const kecRes = await getJson(
    `${ORIGIN}/api/progress-pengiriman/kecamatan?kode_kabupaten=${KODE_KAB}`,
    headers,
    limiter
  );
  const kecamatan = kecRes.data || [];
  console.log(`  ${kecamatan.length} kecamatan ditemukan`);

  console.log('Mengambil agregat per jenjang...');
  const byJenjang = [];
  for (const j of JENJANG) {
    const res = await getJson(
      `${ORIGIN}/api/progress-pengiriman/kecamatan?kode_kabupaten=${KODE_KAB}&jenjang=${encodeURIComponent(j)}`,
      headers,
      limiter
    );
    const rows = res.data || [];
    byJenjang.push({
      jenjang: j,
      kewenangan: kewenanganOf(j),
      sekolah: sum(rows, 'jml_sekolah'),
      siswa: sum(rows, 'jml_siswa'),
      guru: sum(rows, 'jml_guru'),
      tendik: sum(rows, 'jml_tendik'),
      belumSinkron: sum(rows, 'belum_sync'),
      kecamatan: rows.length,
    });
    console.log(`  ${j.padEnd(5)} : ${byJenjang[byJenjang.length - 1].siswa.toLocaleString('id-ID')} siswa`);
  }

  console.log('Mengambil daftar NPSN per kecamatan...');
  const npsnSet = new Set();
  for (const k of kecamatan) {
    const res = await getJson(
      `${ORIGIN}/api/progress-pengiriman/kecamatan/school?kode_kecamatan=${k.kode_kecamatan}`,
      headers,
      limiter
    );
    for (const row of res.data || []) {
      if (row.npsn && row.kabupaten === 'Kab. Wonogiri') npsnSet.add(row.npsn);
    }
  }
  const npsns = [...npsnSet];
  console.log(`  ${npsns.length} NPSN Wonogiri ditemukan`);

  console.log('Mengambil detail gender per sekolah (ini bisa memakan waktu)...');
  const gender = { lakiLaki: 0, perempuan: 0, sekolah: 0, gagal: 0 };
  const genderByJenjang = {};
  const CONCURRENCY = 8;
  let index = 0;

  async function worker() {
    while (index < npsns.length) {
      const my = index++;
      const npsn = npsns[my];
      try {
        const res = await getJson(
          `${ORIGIN}/api/detail-sekolah?npsn=${encodeURIComponent(npsn)}`,
          headers,
          limiter,
          4
        );
        const rows = res.data || [];
        if (rows.length) {
          // Ambil semester terbaru (biasanya element pertama, tapi pastikan).
          const latest = rows.reduce((a, b) =>
            String(b.tanggal_update || '') > String(a.tanggal_update || '') ? b : a
          );
          const l = Number(latest.pd_l) || 0;
          const p = Number(latest.pd_p) || 0;
          const j = latest.jenjang || 'LAIN';
          gender.lakiLaki += l;
          gender.perempuan += p;
          gender.sekolah++;
          if (!genderByJenjang[j]) genderByJenjang[j] = { lakiLaki: 0, perempuan: 0, sekolah: 0 };
          genderByJenjang[j].lakiLaki += l;
          genderByJenjang[j].perempuan += p;
          genderByJenjang[j].sekolah++;
        }
      } catch (e) {
        gender.gagal++;
      }
      if ((my + 1) % 100 === 0) {
        console.log(`  ${my + 1}/${npsns.length} sekolah diproses`);
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  const total = {
    sekolah: byJenjang.reduce((a, b) => a + b.sekolah, 0),
    siswa: byJenjang.reduce((a, b) => a + b.siswa, 0),
    guru: byJenjang.reduce((a, b) => a + b.guru, 0),
    tendik: byJenjang.reduce((a, b) => a + b.tendik, 0),
  };

  // Ringkasan menurut kewenangan: kabupaten (PAUD/SD/SMP/nonformal) vs
  // provinsi (SMA/SMK/SLB).
  function summaryFor(list) {
    const rows = byJenjang.filter((b) => list.includes(b.jenjang));
    return {
      sekolah: rows.reduce((a, b) => a + b.sekolah, 0),
      siswa: rows.reduce((a, b) => a + b.siswa, 0),
      guru: rows.reduce((a, b) => a + b.guru, 0),
      tendik: rows.reduce((a, b) => a + b.tendik, 0),
    };
  }
  const byKewenangan = {
    kabupaten: {
      label: 'Dinas Pendidikan dan Kebudayaan Kab. Wonogiri',
      jenjang: JENJANG_KAB,
      ...summaryFor(JENJANG_KAB),
    },
    provinsi: {
      label: 'Dinas Pendidikan Provinsi Jawa Tengah',
      jenjang: JENJANG_PROV,
      ...summaryFor(JENJANG_PROV),
    },
  };

  const snapshot = {
    sumber: 'Dapodik Kemendikdasmen RI',
    urlSumber: `${ORIGIN}/progres`,
    kabupaten: 'Kab. Wonogiri',
    kodeKabupaten: KODE_KAB,
    semester: '2026/2027 Semester Ganjil',
    tanggalUpdate: '2026-12-11',
    diambilPada: new Date().toISOString(),
    jenjang: byJenjang,
    total,
    byKewenangan,
    gender: {
      ...gender,
      total: gender.lakiLaki + gender.perempuan,
      persenLakiLaki: gender.lakiLaki + gender.perempuan
        ? Math.round((gender.lakiLaki / (gender.lakiLaki + gender.perempuan)) * 1000) / 10
        : 0,
      persenPerempuan: gender.lakiLaki + gender.perempuan
        ? Math.round((gender.perempuan / (gender.lakiLaki + gender.perempuan)) * 1000) / 10
        : 0,
      byJenjang: genderByJenjang,
    },
    kecamatan: kecamatan.map((k) => ({
      kode: k.kode_kecamatan,
      nama: k.kecamatan,
      sekolah: k.jml_sekolah,
      siswa: k.jml_siswa,
      guru: k.jml_guru,
      tendik: k.jml_tendik,
    })),
  };

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const jsonPath = path.join(OUT_DIR, 'education-stats.json');
  const jsPath = path.join(OUT_DIR, 'education-stats.js');
  fs.writeFileSync(jsonPath, JSON.stringify(snapshot, null, 2) + '\n');
  fs.writeFileSync(jsPath, `window.EDUCATION_STATS = ${JSON.stringify(snapshot)};\n`);

  console.log('\nSelesai.');
  console.log(`  Total sekolah : ${total.sekolah.toLocaleString('id-ID')}`);
  console.log(`  Total siswa   : ${total.siswa.toLocaleString('id-ID')}`);
  console.log(`  Laki-laki     : ${gender.lakiLaki.toLocaleString('id-ID')}`);
  console.log(`  Perempuan     : ${gender.perempuan.toLocaleString('id-ID')}`);
  console.log(`  Gagal crawl   : ${gender.gagal}`);
  console.log(`  File          : ${jsonPath}`);
  console.log(`  File          : ${jsPath}`);

  // Ambil komposisi sekolah per kecamatan (25 request singkat) dan
  // simpan ke field komposisiKecamatan pada file yang sama.
  console.log('\nMengambil komposisi sekolah per kecamatan...');
  const comp = path.resolve('scripts/sync-kecamatan-composition.mjs');
  if (fs.existsSync(comp)) {
    const r = spawnSync(process.execPath, [comp], { stdio: 'inherit' });
    if (r.status !== 0) console.error('Peringatan: gagal mengambil komposisi kecamatan.');
  }
}

main().catch((e) => {
  console.error('Crawl gagal:', e);
  process.exit(1);
});
