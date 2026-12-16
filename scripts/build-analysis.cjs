/**
 * Bangun data ringkas untuk halaman analisis (analisis.html).
 *
 * Sumber:
 *   - data/ikd-detail-live.json   (kelengkapan/validitas/mutakhir per sekolah)
 *   - data/master-sekolah-live.json (nama, kecamatan, bentuk pendidikan)
 *
 * Output: data/ikd-analysis.js  -> window.IKD_ANALYSIS
 *
 * Penggunaan: node scripts/build-analysis.cjs
 */
const fs = require('node:fs');

const OBJEK = ['sekolah', 'pd', 'ptk', 'rombel', 'tanah', 'bangunan', 'ruang'];
const KOMPONEN = ['kelengkapan', 'validitas', 'mutakhir'];

const raw = JSON.parse(fs.readFileSync('data/ikd-detail-live.json', 'utf8'));
const details = raw.details || raw;

const masterRaw = JSON.parse(fs.readFileSync('data/master-sekolah-live.json', 'utf8'));
const masterList = masterRaw.schools || masterRaw.sekolah || Object.values(masterRaw);
const master = new Map();
for (const s of masterList) {
  if (s && s.npsn) master.set(String(s.npsn), s);
}

function round(v) {
  return v === null || v === undefined ? null : Math.round(v * 100) / 100;
}

const sekolah = [];
for (const [npsn, d] of Object.entries(details)) {
  const m = master.get(String(npsn)) || {};
  const row = {
    n: String(npsn),
    nama: m.nama || '',
    kec: String(m.kecamatan || '').replace(/^Kec\.\s*/i, ''),
    jenjang: m.bentuk_pendidikan || '',
  };
  for (const k of KOMPONEN) {
    row[k[0] + 'x'] = OBJEK.map((o) => round((d[k] || {})[o]));
  }
  // Total sekolah (semua objek) untuk konteks tambahan.
  row.total = round((d.total && Object.values(d.total).length)
    ? Object.values(d.total).reduce((a, b) => a + (b || 0), 0) / Object.values(d.total).length
    : null);
  sekolah.push(row);
}

sekolah.sort((a, b) => String(a.nama).localeCompare(String(b.nama), 'id'));

const out = {
  syncedAt: raw.synced_at || null,
  objek: OBJEK,
  komponen: KOMPONEN,
  sekolah,
};

fs.writeFileSync('data/ikd-analysis.js', 'window.IKD_ANALYSIS = ' + JSON.stringify(out) + ';\n');
console.log(`Analisis dibuat: ${sekolah.length} sekolah · objek ${OBJEK.length} · komponen ${KOMPONEN.length}`);
console.log('Output: data/ikd-analysis.js');
