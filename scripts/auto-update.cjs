const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const rootDir = path.resolve(__dirname, "..");
process.chdir(rootDir);

function run(cmd, optional = false) {
  console.log(`\n> ${cmd}`);
  try {
    execSync(cmd, { stdio: "inherit" });
    return true;
  } catch (err) {
    if (optional) {
      console.warn(`[Lewati] Perintah opsional gagal/tidak butuh token: ${cmd}`);
      return false;
    }
    throw err;
  }
}

// Git helper: never throw on a recoverable remote race — report and keep going.
function git(cmd) {
  try {
    execSync(cmd, { stdio: "inherit" });
    return true;
  } catch (err) {
    return false;
  }
}

function gitValue(cmd) {
  try {
    return execSync(cmd, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch (err) {
    return "";
  }
}

// Pull remote commits that landed while we were syncing. Strategy "ours" keeps
// our freshly generated snapshots byte-for-byte; remote commits become ancestors
// so the following push is a clean fast-forward. No conflict, no contamination.
function mergeRemote(commitMessage) {
  git("git fetch origin main");
  const behind = Number(gitValue("git rev-list --count HEAD..origin/main") || 0);
  if (!behind) return true;
  console.log(`\n[INFO] Remote memiliki ${behind} commit baru — digabungkan (data laptop dipertahankan).`);
  if (git(`git merge -s ours origin/main -m "${commitMessage}"`)) return true;
  git("git merge --abort");
  return false;
}

// Retry push up to 3 times if another process keeps advancing origin/main.
function pushWithRetry(commitMessage) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    mergeRemote(commitMessage);
    if (git("git push origin main")) return true;
    console.warn(`[Push ${attempt}/3 gagal] Remote berubah saat push; mencoba lagi...`);
  }
  return false;
}

console.log("=== MULAI AUTO-UPDATE DQM & IKD WONOGIRI ===");

// 1. Sinkronisasi data live dari sumber (opsional jika offline / butuh sesi SSO baru)
const syncScripts = [
  "scripts/sync-ikd-wonogiri.mjs",
  "scripts/sync-ikd-detail.mjs",
  "scripts/sync-dqm.mjs",
  "scripts/sync-dqm-catalog.mjs",
  "scripts/sync-residu.mjs",
  "scripts/sync-ats.mjs",
  "scripts/sync-master-sekolah.mjs"
];

for (const script of syncScripts) {
  if (fs.existsSync(path.join(rootDir, script))) {
    run(`node ${script}`, true);
  }
}

// 2. Bangkitkan ulang data/ikd-details.js dari data/ikd-detail-live.json
const detailJsonPath = path.join(rootDir, "data/ikd-detail-live.json");
if (fs.existsSync(detailJsonPath)) {
  const detailData = JSON.parse(fs.readFileSync(detailJsonPath, "utf8"));
  const detailsMap = detailData.details || detailData;
  fs.writeFileSync(
    path.join(rootDir, "data/ikd-details.js"),
    "window.ikdDetails = " + JSON.stringify(detailsMap) + ";\n",
    "utf8"
  );
  console.log(`[OK] data/ikd-details.js diperbarui (${Object.keys(detailsMap).length} sekolah).`);
}

// 3. Pastikan index.html memuat data/ikd-details.js sebelum assets/county.js
const indexPath = path.join(rootDir, "index.html");
if (fs.existsSync(indexPath)) {
  let html = fs.readFileSync(indexPath, "utf8");
  const targetTag = '<script src="assets/county.js">';
  if (!html.includes("data/ikd-details.js") && html.includes(targetTag)) {
    html = html.replace(
      targetTag,
      '<script src="data/ikd-details.js"></script>\n' + targetTag
    );
    fs.writeFileSync(indexPath, html, "utf8");
    console.log("[OK] Tag <script src=\"data/ikd-details.js\"> ditambahkan ke index.html.");
  }
}

// 4. Validasi sintaks JS utama & build ulang dist/
run("node --check assets/county.js");
run("npm run build");

// 5. Salin data/ikd-details.js ke dist/data/ agar ikut terpublikasi di GitHub Pages
const distDataDir = path.join(rootDir, "dist/data");
if (fs.existsSync(distDataDir) && fs.existsSync(path.join(rootDir, "data/ikd-details.js"))) {
  fs.copyFileSync(
    path.join(rootDir, "data/ikd-details.js"),
    path.join(distDataDir, "ikd-details.js")
  );
  console.log("[OK] data/ikd-details.js disalin ke dist/data/.");
}

// 6. Commit & Push ke GitHub jika ada perubahan data/kode
const status = execSync("git status --porcelain", { encoding: "utf8" }).trim();
if (!status) {
  console.log("\n=== SELESAI: Tidak ada perubahan baru untuk dikirim ke GitHub. ===");
  process.exit(0);
}

const now = new Date().toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" });
const commitMessage = `chore(auto-sync): pembaruan data DQM & IKD (${now} WIB)`;
git("git add data/ assets/ index.html scripts/");
git(`git commit -m "${commitMessage}"`);

if (pushWithRetry(commitMessage)) {
  console.log("\n=== SUKSES: Pembaruan terkirim ke GitHub Pages! Tunggu 1-2 menit lalu refresh browser. ===");
} else {
  console.warn("\n=== PERINGATAN: Push gagal setelah 3 percobaan. Data tersimpan lokal; jalankan 'git push origin main' lagi setelah koneksi/remote stabil. ===");
}
