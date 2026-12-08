const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const vm = require('node:vm');
const { buildLiveMonitoring, applyAllLiveToHtml } = require('../scripts/apply-all-live.cjs');

const read = (f) => JSON.parse(fs.readFileSync('data/' + f, 'utf8'));

function build() {
  const live = {
    ikd: read('ikd-wonogiri-live.json'),
    ikdDetail: read('ikd-detail-live.json'),
    master: read('master-sekolah-live.json'),
    dqm: read('dqm-live.json'),
    catalog: read('dqm-catalog-live.json'),
    residu: read('residu-live.json'),
    ats: read('ats-live.json')
  };
  const js = buildLiveMonitoring(fs.readFileSync('data/monitoring.js', 'utf8'), live);
  const ctx = { window: {} };
  vm.runInNewContext(js, ctx);
  return { live, snap: ctx.window.MONITOR_SNAPSHOT };
}

test('buildLiveMonitoring menambahkan rekap residu per NPSN', () => {
  const { live, snap } = build();
  assert.ok(Array.isArray(snap.residu.records), 'records per NPSN harus ada di MONITOR_SNAPSHOT');
  assert.equal(snap.residu.records.length, live.residu.schools.length);
  assert.equal(snap.residu.records.length, 304);
  const first = snap.residu.records[0];
  assert.match(first.n, /^\d{8}$/, 'npsn 8 digit');
  assert.ok(first.r && typeof first.r.nisn === 'number', 'deret residu per indikator ikut tersimpan');
  assert.equal(snap.residu.snapshot, live.residu.meta.fetched_at_wib.slice(0, 10));
});

test('residu-data di HTML tetap agregat (records tidak diduplikasi)', () => {
  const { live, snap } = build();
  const html = applyAllLiveToHtml(fs.readFileSync('index.html', 'utf8'), live, snap);
  const m = html.match(/<script id="residu-data" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(m, 'blok residu-data harus ada');
  const rd = JSON.parse(m[1]);
  assert.equal(rd.records, undefined, 'records cukup sekali di MONITOR_SNAPSHOT');
  assert.equal(rd.schoolRows, live.residu.summary.total_sekolah_terdata);
});

test('patch tanggal mengikuti tarikan terbaru tanpa mengubah judul', () => {
  const { live, snap } = build();
  const live2 = {
    ...live,
    ikd: { ...live.ikd, synced_at_wib: '2026-12-15T10:00:00+07:00' },
    dqm: { ...live.dqm, retrievedAt: '2026-12-15T03:00:00.000Z' }
  };
  const html = applyAllLiveToHtml(fs.readFileSync('index.html', 'utf8'), live2, snap);
  assert.ok(html.includes('Data per 15 Desember 2026'), 'caption IKD ikut tarikan baru');
  assert.ok(html.includes('Sumber DQM: 15 Desember 2026.'), 'kartu sumber DQM ikut tarikan baru');
  assert.ok(html.includes('ATS MASTER · '), 'header ATS tetap ada');
  assert.ok(!html.includes('Data per 8 Desember 2026'), 'literal lama harus terganti');
  assert.ok(html.includes('<title>IKD/DQM Wonogiri — Presentasi Visual Interaktif | 23 Oktober 2026</title>'), 'judul halaman tidak diubah patch');
});
