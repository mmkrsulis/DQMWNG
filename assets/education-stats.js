/* Statistik Pendidikan Wonogiri — merender data/education-stats.js ke slide */
(function () {
  "use strict";

  var D = window.EDUCATION_STATS;
  if (!D) return;

  function fmt(n) {
    return Number(n || 0).toLocaleString("id-ID");
  }
  function el(id) {
    return document.getElementById(id);
  }
  function put(id, value) {
    var node = el(id);
    if (node) node.textContent = value;
  }

  var totals = D.total || {};
  var wk = D.byKewenangan || {};

  // KPI per kewenangan
  [["kab", wk.kabupaten], ["prov", wk.provinsi]].forEach(function (pair) {
    var prefix = "edu-" + pair[0] + "-";
    var g = pair[1] || {};
    put(prefix + "sekolah", fmt(g.sekolah));
    put(prefix + "siswa", fmt(g.siswa));
    put(prefix + "guru", fmt(g.guru));
    put(prefix + "tendik", fmt(g.tendik));
  });

  // Tabel per jenjang dengan kolom kewenangan
  var tbody = el("edu-jenjang-body");
  if (tbody) {
    var rows = (D.jenjang || []).filter(function (j) { return Number(j.siswa) > 0; }).map(function (j) {
      var prov = j.kewenangan === "Provinsi";
      var badge = prov
        ? '<span class="badge" title="Provinsi">Prov.</span>'
        : '<span class="badge good" title="Kabupaten">Kab.</span>';
      return "<tr><td><b>" + j.jenjang + "</b></td><td>" + badge + "</td>" +
        '<td class="num">' + fmt(j.sekolah) + "</td>" +
        '<td class="num"><b>' + fmt(j.siswa) + "</b></td>" +
        '<td class="num">' + fmt(j.guru) + "</td>" +
        '<td class="num">' + fmt(j.tendik) + "</td></tr>";
    });
    rows.push('<tr style="font-weight:800;background:var(--wash)"><td>TOTAL</td><td>—</td>' +
      '<td class="num">' + fmt(totals.sekolah) + "</td>" +
      '<td class="num">' + fmt(totals.siswa) + "</td>" +
      '<td class="num">' + fmt(totals.guru) + "</td>" +
      '<td class="num">' + fmt(totals.tendik) + "</td></tr>");
    tbody.innerHTML = rows.join("");
  }

  // Gender pie — seluruh jenjang
  var g = D.gender || {};
  var laki = Number(g.lakiLaki) || 0;
  var perempuan = Number(g.perempuan) || 0;
  var totalGender = laki + perempuan;
  var pie = el("edu-pie");
  if (pie && totalGender > 0) {
    var pctLaki = (laki / totalGender) * 100;
    pie.style.background = "conic-gradient(var(--teal) 0 " + pctLaki.toFixed(1) +
      "%, var(--blue) " + pctLaki.toFixed(1) + "% 100%)";
    pie.setAttribute("aria-label", "Komposisi peserta didik: " +
      fmt(laki) + " laki-laki (" + pctLaki.toFixed(1) + "%) dan " +
      fmt(perempuan) + " perempuan (" + (100 - pctLaki).toFixed(1) + "%)");
  }
  put("edu-pie-total", totalGender > 0 ? fmt(totalGender) : "—");
  put("edu-laki", totalGender > 0 ? fmt(laki) : "—");
  put("edu-perempuan", totalGender > 0 ? fmt(perempuan) : "—");
  put("edu-gender-total", totalGender > 0 ? fmt(totalGender) : "—");
  if (el("edu-gender-note") && totalGender > 0) {
    el("edu-gender-note").textContent =
      "Bar kiri = laki-laki, kanan = perempuan · rekap Dapodik per sekolah.";
  }

  // Mini bar komposisi gender per jenjang
  var jg = el("edu-jenjang-gender");
  if (jg) {
    var byJ = g.byJenjang || {};
    var order = ["PAUD", "SD", "SMP", "SMA", "SMK", "SLB", "PKBM", "SKB"];
    var lines = order.filter(function (j) { return byJ[j]; }).map(function (j) {
      var l = Number(byJ[j].lakiLaki) || 0;
      var p = Number(byJ[j].perempuan) || 0;
      var t = l + p;
      var pl = t ? (l / t) * 100 : 0;
      var pp = t ? (p / t) * 100 : 0;
      return '<div class="edu-gender-line" title="' + j + ': ' + fmt(l) + ' laki-laki, ' + fmt(p) + ' perempuan">' +
        '<span>' + j + '</span>' +
        '<div class="edu-gender-bar"><i class="l" style="width:' + pl.toFixed(1) + '%"></i><i class="p" style="width:' + pp.toFixed(1) + '%"></i></div>' +
        '<span class="edu-gender-num"><b>' + pl.toFixed(0) + '%</b> / ' + pp.toFixed(0) + '%</span></div>';
    });
    jg.innerHTML = lines.join("");
  }

  // Komposisi sekolah per kecamatan
  var km = D.komposisiKecamatan || {};
  var ringkas = km.ringkasan || {};
  put("kc-no-sma", String((ringkas.noSmaNegeri || []).length));
  put("kc-no-smk", String((ringkas.noSmkNegeri || []).length));
  put("kc-no-both", String((ringkas.noBoth || []).length));
  put("kc-total", fmt(km.totalSekolah));

  var kcBody = el("kc-body");
  if (kcBody) {
    var kcRows = (km.kecamatan || []).map(function (k) {
      var j = k.jenjang || {};
      function cell(jenjang, status) {
        var v = Number(((j[jenjang] || {})[status]) || 0);
        var isZeroNegeri = status === "negeri" && (jenjang === "SMA" || jenjang === "SMK") && v === 0;
        return '<td class="num"' + (isZeroNegeri ? ' style="color:var(--rose);font-weight:850;background:#fbe9e7"' : "") + ">" + v + "</td>";
      }
      var nonformal =
        Number((j.PKBM || {}).total || 0) + Number((j.SKB || {}).total || 0) +
        Number((j.SNT || {}).total || 0) + Number((j.SR || {}).total || 0);
      return "<tr><td><b>" + k.nama.replace("Kec. ", "") + "</b></td>" +
        '<td class="num">' + fmt(k.total) + "</td>" +
        '<td class="num">' + Number((j.PAUD || {}).total || 0) + "</td>" +
        '<td class="num">' + Number((j.SD || {}).total || 0) + "</td>" +
        '<td class="num">' + Number((j.SMP || {}).total || 0) + "</td>" +
        cell("SMA", "negeri") + cell("SMA", "swasta") +
        cell("SMK", "negeri") + cell("SMK", "swasta") +
        '<td class="num">' + Number((j.SLB || {}).total || 0) + "</td>" +
        '<td class="num">' + nonformal + "</td></tr>";
    });
    kcBody.innerHTML = kcRows.join("");
  }

  // Insight dinamis menurut kewenangan
  if (el("edu-insight")) {
    var kab = wk.kabupaten || {}, prov = wk.provinsi || {};
    var pctKab = totals.siswa ? (kab.siswa / totals.siswa) * 100 : 0;
    el("edu-insight").innerHTML = "Dari <b>" + fmt(totals.siswa) + "</b> peserta didik, <b>" +
      fmt(kab.siswa) + "</b> (" + pctKab.toFixed(1) + "%) berada di bawah kewenangan Kabupaten dan <b>" +
      fmt(prov.siswa) + "</b> (" + (100 - pctKab).toFixed(1) + "%) di bawah Provinsi. " +
      "SMA, SMK, dan SLB bukan naungan Dinas Pendidikan dan Kebudayaan Kab. Wonogiri. " +
      "Sumber: rekap Dapodik Kemendikdasmen RI, Semester Ganjil 2026/2027 (diperbarui " +
      (D.tanggalUpdate || "11 Desember 2026") + ").";
  }
})();
