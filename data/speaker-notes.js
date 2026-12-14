// Speaker Notes for DQMWNG Presentation
// Setiap key sesuai data-label slide di index.html
// Placeholder {{...}} akan otomatis diganti oleh presentation.js dari DOM utama

window.speakerNotes = {
  // Slide 3 — Komposisi Sekolah per Kecamatan
  "slide-3": {
    title: "Komposisi Sekolah per Kecamatan",
    notes: "Slide ini memperlihatkan bahwa kabupaten kita terdiri dari 25 kecamatan dengan komposisi jenjang yang tidak merata. Terdapat 14 kecamatan yang tidak memiliki SMA Negeri dan 18 kecamatan yang tidak memiliki SMK Negeri, dengan 9 kecamatan tidak memiliki keduanya. Artinya, akses terhadap pendidikan menengah negeri masih terkonsentrasi di sejumlah wilayah. Perhatikan sel berwarna merah pada tabel. SMA, SMK, dan SLB berada di bawah kewenangan provinsi, sehingga data ini membantu memetakan kesenjangan akses sekaligus mendiskusikan priority pembinaan bersama dinas provinsi.",
    placeholders: []
  },

  // Slide 2 — Statistik Pendidikan Kabupaten Wonogiri
  "slide-2": {
    title: "Statistik Pendidikan Kabupaten Wonogiri",
    notes: "Sebelum masuk ke kualitas data, kita lihat besaran sistem pendidikan. Total 1.861 sekolah dengan 154.173 peserta didik dibagi dalam dua kewenangan. Dinas Pendidikan dan Kebudayaan Kabupaten Wonogiri membina 1.785 sekolah (PAUD, SD, SMP, PKBM, SKB) dengan 119.913 peserta didik. Dinas Pendidikan Provinsi Jawa Tengah membina 76 sekolah (SMA, SMK, SLB) dengan 34.260 peserta didik. SMA, SMK, dan SLB bukan naungan kabupaten, sehingga tidak masuk analisis DQM kabupaten berikutnya. Diagram lingkaran menunjukkan komposisi 79.285 laki-laki dan 74.888 perempuan. Sumber: rekap Dapodik Kemendikdasmen RI Semester Ganjil 2026/2027.",
    placeholders: [
      { key: "TOTAL_SEKOLAH", label: "Total sekolah seluruh jenjang", pattern: /1.861/ },
      { key: "TOTAL_SISWA", label: "Total peserta didik", pattern: /154.173/ }
    ]
  },

  // Slide 1 — Ringkasan Eksekutif & Pencarian Profil Sekolah
  "slide-1": {
    title: "Ringkasan Eksekutif & Pencarian Profil Sekolah (DQM & IKD Kabupaten Wonogiri)",
    notes: "Bapak/Ibu, pada halaman pembuka ini kita melihat potret menyeluruh kualitas data Dapodik binaan Dinas Pendidikan Kabupaten Wonogiri yang mencakup 1.769 satuan pendidikan PAUD, SD, dan SMP. Dashboard ini memisahkan secara jelas antara capaian DQM dan IKD resmi agar intervensi kita tepat sasaran. Jika kita ingin mengecek kondisi satu sekolah secara spesifik, kita cukup mengetikkan NPSN pada kolom pencarian untuk langsung membuka matriks 3 dimensi pada 7 entitas Dapodik.",
    placeholders: [
      { key: "TOTAL_SEKOLAH", label: "Total Sekolah DQM Kabupaten", pattern: /1.769/ },
      { key: "SKOR_DQM", label: "Skor DQM Rata-rata", pattern: /85,00/ },
      { key: "SKOR_IKD", label: "Skor IKD Resmi", pattern: /85,00/ }
    ]
  },

  // Slide 2 — Analisis IKD
  "slide-4": {
    title: "Bedah 3 Dimensi IKD & Entitas Kritis Dapodik",
    notes: "Tiga pilar utama IKD: Kelengkapan (isian atribut wajib), Validitas (padan Dukcapil/NIK/NISN & aturan bisnis), dan Kemutakhiran (pembaruan data periodik semester berjalan). Tujuh entitas Dapodik yang dipantau: Satuan Pendidikan, Sarpras, PTK, Peserta Didik, Rombongan Belajar, Pembelajaran, dan Nilai/Periodik. Titik ungkit tercepat kenaikan skor Kabupaten berada pada dimensi Kemutakhiran dan entitas Peserta Didik serta Sarpras.",
    notes_extended: "Jika kita bedah berdasarkan tiga dimensi IKD, skor Kelengkapan dan Validitas sekolah-sekolah kita relatif sudah tinggi. Tantangan utama yang paling sering menahan skor kabupaten adalah dimensi Kemutakhiran—terutama pada pembaruan data periodik Peserta Didik dan kondisi Sarpras di awal maupun tengah semester. Melalui matriks 7 entitas ini, operator dan pengawas bisa langsung melihat entitas mana yang nilainya masih merah.",
    placeholders: [
      { key: "TOTAL_SEKOLAH", label: "Total Sekolah DQM Kabupaten", pattern: /1.769/ },
      { key: "SKOR_IKD", label: "Skor IKD Resmi Kabupaten", pattern: /85,00/ }
    ]
  },

  // Slide 3 — DQM & 32 Indikator
  "slide-5": {
    title: "Deteksi Anomali & Kepatuhan 32 Metrik DQM",
    notes: "Pemantauan berbasis 32 metrik standar DQM Kemendikdasmen untuk mendeteksi anomali sebelum berdampak pada kebijakan (BOS, PIP, TPG, maupun rapor pendidikan). Pemetaan sekolah berdasarkan kategori kepatuhan dan prioritas pembinaan per kecamatan (25 kecamatan di Kabupaten Wonogiri).",
    notes_extended: "Berbeda dengan IKD yang mengukur skor kualitas umum, DQM bekerja menyaring 32 indikator anomali spesifik—mulai dari ketidaksesuaian rombel, rasio guru-murid, hingga kelengkapan sanitasi dan sarpras. Dashboard ini mengurutkan kecamatan dan sekolah dengan temuan terbanyak agar pendampingan dari dinas dan korwil kecamatan lebih terfokus.",
    placeholders: [
      { key: "TOTAL_SEKOLAH", label: "Total Sekolah DQM Kabupaten", pattern: /1.769/ },
      { key: "INDIKATOR_DQM", label: "Jumlah Indikator DQM", pattern: /32/ }
    ]
  },

  // Slide 4 — Residu PD
  "slide-6": {
    title: "Percepatan Penyelesaian Residu Identitas Peserta Didik",
    notes: "Tercatat 308 satuan pendidikan masih memiliki catatan residu identitas peserta didik (NIK tidak padan Dukcapil, ganda, atau data induk belum valid). Dampak langsung residu: kendala penerbitan e-Ijazah, penyaluran PIP, serta sinkronisasi NISN. Langkah aksi: pemadanan mandiri operator melalui VervalPD dan koordinasi dengan Disdukcapil Wonogiri.",
    notes_extended: "Pada bagian residu peserta didik, saat ini masih terdata 308 sekolah dengan residu aktif. Angka ini harus segera kita tekan karena berkaitan langsung dengan validitas NISN dan hak siswa seperti PIP maupun e-Ijazah. Sekolah yang masuk daftar merah di sini menjadi prioritas untuk segera melakukan perbaikan data induk melalui VervalPD.",
    placeholders: [
      { key: "TOTAL_RESIDU", label: "Total Sekolah dengan Residu", pattern: /308/ }
    ]
  },

  // Slide 5 — ATS
  "slide-7": {
    title: "Peta Sebaran & Strategi Penanganan Anak Tidak Sekolah (ATS)",
    notes: "Total 2.562 anak teridentifikasi dalam kategori ATS di 25 kecamatan Kabupaten Wonogiri: Lulus Tidak Melanjutkan (LTM) 1.139 anak, Belum Pernah Bersekolah (BPB) 813 anak, dan Drop Out (DO) 610 anak. Fokus utama intervensi berada pada kelompok LTM (1.139 anak) melalui sinergi pendataan desa/kelurahan, satuan pendidikan kesetaraan (PKBM/SKB), dan sekolah formal terdekat.",
    notes_extended: "Data terbaru mencatat 2.562 anak yang tersebar di 25 kecamatan. Komposisi terbesar berasal dari kategori Lulus Tidak Melanjutkan sebanyak 1.139 anak, disusul Belum Pernah Bersekolah 813 anak, dan Drop Out 610 anak. Data per kecamatan ini menjadi dasar bagi satuan pendidikan formal maupun PKBM untuk melakukan verifikasi lapangan dan mengembalikan anak ke layanan pendidikan.",
    placeholders: [
      { key: "TOTAL_ATS", label: "Total Anak ATS Kabupaten", pattern: /2.562/ },
      { key: "LTM", label: "Lulus Tidak Melanjutkan", pattern: /1.139/ },
      { key: "BPB", label: "Belum Pernah Bersekolah", pattern: /813/ },
      { key: "DO", label: "Drop Out", pattern: /610/ }
    ]
  },

  // Slide 6 — Cakupan & Sumber Data
  "slide-8": {
    title: "Cakupan & Tanggal Sumber Data",
    notes: "Jelaskan cakupan dan tanggal sumber pada slide. Jangan menyamakan IKD resmi dengan DQM. Snapshot terbaru diterima tanggal 8 Desember 2026 pada pukul 10:40:41 WIB. Data IKD resmi diambil dari sheet rekap kotor, sedangkan DQM diambil melalui crawl result resmi kemendikdasmen.go.id.",
    placeholders: [
      { key: "TANGGAL_SNAPSHOT", label: "Tanggal Snapshot Data", pattern: /8 Desember 2026/ }
    ]
  },

  // Slide 7 — Tentang Dashboard
  "slide-9": {
    title: "Tentang Aplikasi Dashboard IKD/DQM Wonogiri",
    notes: "Aplikasi ini dikembangkan untuk memantau kualitas data Pendidikan Dasar dan Menengah di Kabupaten Wonogiri. Menggunakan data resmi Dapodik & DQM dengan visualisasi interaktif. Dashboard ini dirancang untuk digunakan oleh operator, pengawas, dan tim kebijakan untuk mendeteksi anomali dan mengkoordinasi tindak lanjut.",
    placeholders: [
      { key: "NAMA_APLIKASI", label: "Nama Aplikasi" }
    ]
  },

  // Slide 8 — Navigasi & Fitur
  "slide-10": {
    title: "Navigasi & Fitur Presentasi",
    notes: "Presentasi ini dilengkapi pintasan keyboard rahasia untuk presenter: Shift+P atau F5 untuk masuk mode layar penuh, Shift+N untuk membuka jendela Speaker Notes. Navigasi slide: Panah Kanan/PageDown ke selanjutnya, Panah Kiri/PageUp ke sebelumnya. Fitur pencarian NPSN, filter jenjang/kecamatan, dan modal matriks 3×7 entitas Dapodik tetap berfungsi penuh selama presentasi berjalan.",
    placeholders: []
  },

  // Slide 9 — Metodologi IKD
  "slide-11": {
    title: "Metodologi Kalkulasi IKD Resmi",
    notes: "IKD resmi dihitung dari tiga komponen: Kelengkapan (tingkat isian atribut wajib), Validitas (validasi NIK/NIK/NISN terhadap aturan Dapodik), dan Kemutakhiran (ketersediaan data semester berjalan). Setiap komponen dinilai pada 7 entitas Dapodik dengan skor 0-100%. Akhirnya, IKD resmi adalah rata-rata dari tiga dimensi tersebut.",
    placeholders: []
  },

  // Slide 10 — Metodologi DQM
  "slide-12": {
    title: "Metodologi Pemantauan DQM",
    notes: "DQM (Data Quality Management) menggunakan 32 indikator standar Kemendikdasmen untuk mendeteksi anomali data. Indikator mencakup validasi struktural (rasio rombel, sanitasi, sarpras), validitas identitas (NIK/NIK/NISN), dan kejadian anomali (missing data, duplikasi). Setiap sekolah dinilai dan dikategorikan berdasarkan tingkat kepatuhan.",
    placeholders: []
  },

  // Slide 11 — Struktur Data Dapodik
  "slide-13": {
    title: "Struktur 7 Entitas Dapodik",
    notes: "Dapodik mencatat 7 entitas utama bagi setiap satuan pendidikan: Satuan Pendidikan (diri sendiri), Sarpras (sarana prasarana), PTK (guru dan staf), Peserta Didik (daftar lengkap per rombel), Rombongan Belajar (kelompok pelajar per kelas), Pembelajaran (aktivitas di kelas), dan Nilai/Periodik (nilai hasil belajar dan raport). Setiap entitas memiliki sub-indikator kelengkapan, validitas, dan kemutakhiran.",
    placeholders: []
  },

  // Slide 12 — Peta Kecamatan
  "slide-14": {
    title: "Peta 25 Kecamatan Kabupaten Wonogiri",
    notes: "Kabupaten Wonogiri terdiri dari 25 kecamatan yang masing-masing memiliki profil data Dapodik unik. Pemetaan data ini digunakan untuk menentukan prioritas pembinaan dan intervensi khusus. Setiap kecamatan dilengkapi skor IKD rata-rata, jumlah sekolah, dan temuan DQM utama.",
    placeholders: []
  },

  // Slide 13 — Capaian Jawa Tengah
  "slide-15": {
    title: "Capaian IKD Jawa Tengah: Wonogiri Papan Peringkat 1",
    notes: "Menurut konfirmasi pengelola pada 27 Oktober 2026, Wonogiri memegang peringkat 1 di Jawa Tengah dengan skor IKD 85,00. Tiga komponen IKD: Kelengkapan, Validitas, dan Kemutakhiran bersumber dari sheet rekap 26 Oktober 2026. Kolom peringkat sheet yang dibaca pada revisi masih kosong; jangan menyebutnya hasil verifikasi peringkat otomatis. Prioritas terendah: Kemutakhiran 76,57%.",
    placeholders: [
      { key: "SKOR_IKD", label: "Skor IKD Menjang Tengah", pattern: /85,00/ },
      { key: "KAWARAN", label: "Peringkat Jawa Tengah", pattern: /1/ }
    ]
  },

  // Slide 14 — IKD per Jenjang
  "slide-16": {
    title: "IKD Menurut Jenjang Pendidikan",
    notes: "Penjelasan cakupan dan tanggal sumber pada slide. Jangan menyamakan IKD resmi dengan DQM. Setiap jenjang (PAUD, SD, SMP, SMA/SMK) memiliki standar dan indikator yang berbeda. Skor IKD tiap jenjang tidak bisa dibandingkan secara langsung karena memiliki bobot dan kriteriapenilaian yang berbeda.",
    placeholders: []
  },

  // Slide 15 — Prioritas per Kab
  "slide-17": {
    title: "Peringkat IKD per Kabupaten: 3 Terbesar & 10 Terendah",
    notes: "Peringkat menggunakan IKD resmi, bukan DQM. Tampilkan 3 tertinggi dan 10 terendah pada naungan kabupaten; filter PAUD/SD/SMP/nonformal tersedia. Kabupaten memiliki 1.765 sekolah dengan IKD. Nilai sama diurutkan NPSN, bukan berarti kualitas berbeda. Daftar prioritas bukan daftar hadir tapi fokus intervensi.",
    placeholders: [
      { key: "TOTAL_SEKOLAH", label: "Total Sekolah dengan IKD", pattern: /1.765/ }
    ]
  },

  // Slide 16 — Data per Kecamatan
  "slide-18": {
    title: "Data per Kecamatan: 25 Kecamatan",
    notes: "Jelaskan cakupan dan tanggal sumber pada slide. Setiap kecamatan memiliki kumpulan data IKD dan DQM yang bisa difilter per jenjang. Filter PAUD, SD, SMP, dan nonformal tersedia untuk menyesuaikan tampilan.",
    placeholders: []
  },

  // Slide 15-39: Slide lainnya (sementara kosong, akan diisi sesuai kebutuhan)
  // ...
  
  // Slide 38 — Checklist
  "slide-40": {
    title: "Checklist Presentasi",
    notes: "Pastikan semua poin pokok telah dibahas: (1) Gambaran umum kualitas data, (2) Analisis 3 dimensi IKD, (3) Deteksi 32 indikator DQM, (4) Residu PD 308 sekolah, (5) Anak Tidak Sekolah 2.562, (6) Capaian Jawa Tengah #1, (7) Tindak lanjut prioritas. Buka Speaker Notes (Shift+N) untuk naskah lengkap.",
    placeholders: []
  },

  // Slide 39 — Diskusi
  "slide-41": {
    title: "Diskusi & Q&A",
    notes: "Buka floor untuk diskusi peserta. Gunakan Speaker Notes untuk meringkas poin-poin kunci yang sudah dibahas. Seluruh naskah tersimpan di localStorage presenter dan dapat diekspor sebagai kode JS.",
    placeholders: []
  }
};