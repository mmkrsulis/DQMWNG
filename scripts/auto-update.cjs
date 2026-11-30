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
run("git add data/ assets/ index.html scripts/");
run(`git commit -m "chore(auto-sync): pembaruan data DQM & IKD (${now} WIB)"`);
run("git push origin main");

console.log("\n=== SUKSES: Pembaruan terkirim ke GitHub Pages! Tunggu 1-2 menit lalu refresh browser. ===");
