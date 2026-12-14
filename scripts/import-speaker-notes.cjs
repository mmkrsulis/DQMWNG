/**
 * Import naskah pemateri dari file teks ke data/speaker-notes.js.
 *
 * Format sumber:
 *   SLIDE 1 — JUDUL SLIDE
 *   Inti: ...
 *   Narasi:
 *   "..."
 *   Sorot: ...
 *   Transisi: "..."
 *
 * Penggunaan:
 *   node scripts/import-speaker-notes.cjs [path-file-txt]
 *
 * Default: data/sources/catatan-pemateri-wonogiri.txt
 */
const fs = require('node:fs');
const path = require('node:path');

const src = process.argv[2] || 'data/sources/catatan-pemateri-wonogiri.txt';
const out = 'data/speaker-notes.js';

let text = fs.readFileSync(src, 'utf8').replace(/\r\n/g, '\n');

// Ambil hanya rentang SLIDE 1 sampai sebelum lampiran (ALUR DEMO / SELESAI).
const start = text.indexOf('SLIDE 1 —');
if (start < 0) throw new Error('Tidak ditemukan "SLIDE 1 —" di file sumber');
const stopMarkers = ['\nALUR DEMO YANG DISARANKAN', '\nKALIMAT KUNCI YANG PERLU DIINGAT', '\nSELESAI'];
let end = text.length;
for (const marker of stopMarkers) {
  const idx = text.indexOf(marker, start);
  if (idx >= 0 && idx < end) end = idx;
}
text = text.slice(start, end);

// Split per slide: [ '', '1', 'JUDUL', 'isi', '2', 'JUDUL', 'isi', ... ]
const parts = text.split(/^SLIDE (\d+) — (.+)$/m).slice(1);
const notes = {};
for (let i = 0; i < parts.length; i += 3) {
  const num = parseInt(parts[i], 10);
  const title = String(parts[i + 1] || '').trim();
  const body = String(parts[i + 2] || '').trim();
  if (isNaN(num) || !title) continue;

  // Rapikan: tiap baris non-kosong jadi satu paragraf, kosongkan baris antar blok.
  const lines = body.split('\n').map((l) => l.trim());
  const cleaned = [];
  let blank = false;
  for (const line of lines) {
    if (!line) { blank = true; continue; }
    if (blank && cleaned.length) cleaned.push('');
    cleaned.push(line);
    blank = false;
  }

  notes['slide-' + num] = {
    title,
    notes: cleaned.join('\n'),
    placeholders: [],
  };
}

const count = Object.keys(notes).length;
if (count < 40) throw new Error(`Hanya ${count} slide terbaca — expected 42`);

fs.writeFileSync(out, 'window.speakerNotes = ' + JSON.stringify(notes, null, 2) + ';\n');
console.log(`Import selesai: ${count} slide -> ${out}`);
console.log('Pertama:', notes['slide-1'].title);
console.log('Terakhir:', notes['slide-' + count].title);
