// Presentation Mode & Speaker Notes for DQMWNG
// — Fitur Fullscreen "Stealth" + Presenter View terpisepai
// — Aktifkan dengan: Alt+F11 (fullscreen) atau Alt+S (Speaker Notes) atau ?presenter=1 di URL
// — Semua tombol/indikator di layar utama HILANG (Zero UI Footprint)

(function () {
  "use strict";

  // ============================================================
  // 1. SETTINGS & STATE
  // ============================================================
  const IS_PRESENTER = window.location.search.presenter === "1";
  let fullscreenMode = false;
  let scrollHidden = false;
  let presenterWindow = null;

  // ============================================================
  // 2. FULLSCREEN & ZERO-UI
  // ============================================================
  function toggleFullscreen() {
    if (!fullscreenMode) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen();
      } else if (document.documentElement.webkitRequestFullscreen) {
        document.documentElement.webkitRequestFullscreen();
      }
      fullscreenMode = true;
      hideScrollbar(true);
      document.body.classList.add("stealth-mode");
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      }
      fullscreenMode = false;
      hideScrollbar(false);
      document.body.classList.remove("stealth-mode");
    }
  }

  function hideScrollbar(hide) {
    if (scrollHidden === hide) return;
    scrollHidden = hide;
    document.body.style.overflow = hide ? "hidden" : "";
    const style = document.createElement("style");
    style.textContent = `
      ::-webkit-scrollbar { display: none; }
      * { -ms-overflow-style: none; scrollbar-width: none; }
    `;
    document.head.appendChild(style);
  }

  // ============================================================
  // 3. KEYBOARD LISTENERS (RAHASIA)
  // ============================================================
  function isFocusOnInput() {
    const focused = document.activeElement;
    return focused && (
      focused.tagName === "INPUT" ||
      focused.tagName === "TEXTAREA" ||
      focused.tagName === "SELECT" ||
      focused.isContentEditable
    );
  }

  // Satu handler global untuk semua shortcut. Alt+F11 dan Alt+S
  // sengaja dipilih agar tidak bentrok dengan shortcut browser (F11, Ctrl+S).
  document.addEventListener("keydown", (e) => {
    if (isFocusOnInput()) return;

    // Alt+F11 — toggle fullscreen "stealth" (semua UI di layar utama hilang)
    if (e.altKey && e.key === "F11") {
      e.preventDefault();
      toggleFullscreen();
      return;
    }

    // Alt+S — buka / fokuskan jendela Speaker Notes
    if (e.altKey && (e.key === "s" || e.key === "S")) {
      e.preventDefault();
      openSpeakerNotes();
      return;
    }

    if (e.key === "ArrowRight" || e.key === "PageDown") {
      e.preventDefault();
      showSlideDelta(1);
      return;
    }
    if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      showSlideDelta(-1);
      return;
    }
    if (e.key === "Escape" && fullscreenMode) {
      e.preventDefault();
      toggleFullscreen();
      return;
    }
  });

  // ============================================================
  // 4. SPEAKER NOTES WINDOW (DOM-based, no document.write template literals)
  // ============================================================
  function openSpeakerNotes() {
    if (presenterWindow && !presenterWindow.closed && presenterWindow.document.visibilityState !== "hidden") {
      presenterWindow.focus();
      return;
    }

    const notesData = window.speakerNotes;
    if (!notesData) {
      alert("Data naskah speaker belum dimuat.");
      return;
    }

    const hash = window.location.hash || "";
    const currentSlideId = hash.match(/slide-(\d+)/);
    const currentSlide = currentSlideId ? currentSlideId[1] : "1";

    const allSlides = document.querySelectorAll(".slide");
    const totalSlides = allSlides.length;

    // Build notes window URL with data via query params (safer than document.write)
    const notesUrl = `speaker-notes-window.html?slide=${currentSlide}&total=${totalSlides}`;
    presenterWindow = window.open(notesUrl, "Speaker Notes DQMWNG", "width=800,height=600,menubar=no,toolbar=no,location=no,status=no,resizable=yes");

    if (!presenterWindow || presenterWindow.closed) {
      // Fallback: try to create with data embedding
      createSpeakerNotesInline(notesData, currentSlide, totalSlides);
    }
  }

  function createSpeakerNotesInline(notesData, currentSlide, totalSlides) {
    // Fallback: embed data as data-* attributes and open minimal window
    presenterWindow = window.open(
      "",
      "Speaker Notes DQMWNG",
      "width=800,height=600,menubar=no,toolbar=no,location=no,status=no,resizable=yes"
    );

    if (!presenterWindow || !presenterWindow.document) {
      setTimeout(() => createSpeakerNotesInline(notesData, currentSlide, totalSlides), 100);
      return;
    }

    // Build minimal HTML with data embedded as script variables
    // JSON.stringify sudah menghasilkan literal JS yang valid; hanya Need
    // mengamankan "</script" agar tidak mengakhiri tag script lebih awal.
    const notesJSON = JSON.stringify(notesData).replace(/<\/script/gi, "<\\/script");
    const currentSlideNum = currentSlide || "1";
    const totalSlidesNum = totalSlides || 39;

    presenterWindow.document.write(`
      <!doctype html>
      <html lang="id"><head>
        <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
        <title>Speaker Notes · DQMWNG</title>
        <style>
          body{font:15px system-ui;background:#0b1d30;color:#edf5ff;line-height:1.6;padding:20px max-width:800px;margin:auto}
          .header{display:flex;justify-content:space-between;align-items:center;margin-bottom:24px;padding-bottom:20px;border-bottom:1px solid #4e9e99}
          .header h1{font-size:1.5rem;margin:0;color:#fff}
          .header .slide-indicator{color:#88c0d0;font-size:.9rem}
          .controls{margin:24px 0;display:flex;gap:12px;flex-wrap:wrap;align-items:center}
          .control-btn{background:#163e55;color:#eafff9;border:1px solid #4e9e99;padding:10px 18px;border-radius:8px;font-size:.85rem}
          .control-btn:hover{background:#1a506e}
          .notes-section{background:#163347;border-radius:12px;padding:20px;margin:20px 0;line-height:1.6}
          .notes-section h2{color:#7fccd4;margin-top:0;font-size:1.2rem}
          .placeholder{background:#1e3c4b;border:1px solid #356f64;padding:8px 12px;margin:8px 0;color:#8ae2e3;font-family:monospace;font-size:.9rem}
          .live-value{color:#b5e3d8;font-weight:600}
          .footer{margin-top:24px;padding-top:20px;border-top:1px solid #4e9e99;color:#88c0d0;font-size:.8rem;display:flex;justify-content:space-between}
          .nav-btn{background:transparent;border:none;color:#91b8cb;font-size:1.5rem;cursor:pointer}
          .nav-btn:hover{color:#a5c9e2}
        </style>
      </head><body>
        <div class="header">
          <h1>Speaker Notes · DQMWNG</h1>
          <div class="slide-indicator" id="slideInfo">Slide 1 dari ${totalSlidesNum}</div>
        </div>
        <div class="controls">
          <button class="control-btn" id="prevSlide">← Prev</button>
          <button class="control-btn" id="nextSlide">Next →</button>
          <button class="control-btn" id="copyNotes">Salin Kode JS</button>
          <button class="control-btn" id="exportNotes">Export</button>
        </div>
        <div class="notes-section" id="notesSection">
          <h2 id="notesTitle">—</h2>
          <div id="notesBody">...</div>
        </div>
        <div class="footer">
          <span>WIB: <span id="wibClock">--:--</span> | <span id="presentTime">Dimulai: ${new Date().toLocaleTimeString("id-ID")}</span></span>
          <div>
            <button class="control-btn" id="startStopWatch">Mulai</button>
            <button class="control-btn" id="resetWatch">Reset</button>
          </div>
        </div>
        <script>
          // Embedded speaker notes data
          const notesData = ${notesJSON};
          
          let currentSlide = ${currentSlideNum};
          const totalSlides = ${totalSlidesNum};
          let stopwatchInterval = null;
          let isStopwatchRunning = false;
          let stopwatchStart = 0;

          function updateWIB() {
            const el = document.getElementById("wibClock");
            if (el) {
              el.textContent = new Date().toLocaleTimeString("id-ID", { hour12: false });
            }
          }
          setInterval(updateWIB, 1000);
          updateWIB();

          function toggleStopwatch() {
            const btn = document.getElementById("startStopWatch");
            if (!isStopwatchRunning) {
              isStopwatchRunning = true;
              stopwatchStart = Date.now() - (localStorage.getItem("speakerStopwatchOffset") || 0);
              btn.textContent = "Pause";
              startStopwatch();
            } else {
              isStopwatchRunning = false;
              btn.textContent = "Mulai";
              clearInterval(stopwatchInterval);
            }
          }

          function startStopwatch() {
            if (!isStopwatchRunning) return;
            localStorage.setItem("speakerStopwatchOffset", Date.now() - stopwatchStart);
            const el = document.getElementById("wibClock");
            if (el) {
              el.textContent = new Date(Date.now() - parseInt(localStorage.getItem("speakerStopwatchOffset"))).toLocaleTimeString("id-ID", { hour12: false });
            }
            stopwatchInterval = setTimeout(startStopwatch, 1000);
          }

          function resetStopwatch() {
            isStopwatchRunning = false;
            clearInterval(stopwatchInterval);
            document.getElementById("startStopWatch").textContent = "Mulai";
            localStorage.removeItem("speakerStopwatchOffset");
            document.getElementById("wibClock").textContent = "--:--";
          }

          function showSlide(delta) {
            currentSlide = Math.max(1, Math.min(totalSlides, currentSlide + delta));
            updateSlideDisplay();
            try {
              const parent = window.parent;
              if (parent && parent !== self) {
                parent.postMessage({ type: "navigate-slide", slide: currentSlide }, "*");
              }
            } catch (e) {}
          }

          function updateSlideDisplay() {
            document.getElementById("slideInfo").textContent = "Slide " + currentSlide + " dari " + totalSlides;
            const titleEl = document.getElementById("notesTitle");
            const noteEl = document.getElementById("notesBody");

            if (notesData[currentSlide]) {
              titleEl.textContent = notesData[currentSlide].title || "—";
              noteEl.innerHTML = notesData[currentSlide].notes.replace(/\n/g, "<p>");
            } else {
              titleEl.textContent = "Slide " + currentSlide;
              noteEl.innerHTML = "<em>Naskah belum disiapkan untuk slide ini</em>";
            }
          }

          // Live data injection
          function injectLiveValues() {
            const liveData = window.__presentationLiveData || {};
            const placeholders = document.querySelectorAll(".placeholder");
            placeholders.forEach((el) => {
              const key = el.getAttribute("data-key");
              if (liveData[key] !== undefined) {
                el.textContent = liveData[key];
                el.classList.add("live-value");
              }
            });
          }

          // Broadcast channel sync
          const channel = new BroadcastChannel("dqmwng-presenter");
          channel.onmessage = (event) => {
            const msg = event.data;
            if (msg.type === "navigate-slide") {
              currentSlide = msg.slide;
              updateSlideDisplay();
            } else if (msg.type === "live-data-updated") {
              injectLiveValues();
            }
          };
          window.addEventListener("message", (e) => {
            if (e.data && e.data.type === "navigate-slide") {
              currentSlide = e.data.slide;
              updateSlideDisplay();
            }
          });

          document.getElementById("prevSlide").onclick = () => showSlide(-1);
          document.getElementById("nextSlide").onclick = () => showSlide(1);
          document.getElementById("copyNotes").onclick = () => {
            navigator.clipboard.writeText(JSON.stringify(notesData))
              .then(() => alert("Naskah berhasil disalin!"))
              .catch(() => alert("Gagal menyalin."));
          };
          document.getElementById("exportNotes").onclick = () => {
            const blob = new Blob([JSON.stringify(notesData, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "speaker-notes-dqmwng.json";
            a.click();
            URL.revokeObjectURL(url);
          };
          document.getElementById("startStopWatch").onclick = toggleStopwatch;
          document.getElementById("resetWatch").onclick = resetStopwatch;

          showSlide(0);
          injectLiveValues();
        </script>
      </body></html>
    `);
  }

  // ============================================================
  // 5. SLIDE NAVIGATION
  // ============================================================
  // showSlide() di index.html sudah menerima INDEX ABSOLUT dan dipakai
  // tombol prev/next. Jangan ditimpa — presentation.js hanya menyediakan
  // pembantu delta dan meneruskan broadcast ke jendela presenter.
  //
  // BroadcastChannel mengirim pesan ke SEMUA channel lain di origin yang sama,
  // termasuk listener di jendela ini sendiri. Tanpa penjagaan, setiap siaran
  // memicu showSlide -> slidechange -> siaran lagi (loop tak berujung).
  const WINDOW_ID = Math.random().toString(36).slice(2);
  let lastBroadcast = -1;
  let applyingRemote = false;

  function broadcastSlide(index) {
    if (index === lastBroadcast) return; // putus loop nilai berulang
    lastBroadcast = index;
    try {
      const channel = new BroadcastChannel("dqmwng-presenter");
      channel.postMessage({ type: "navigate-slide", slide: index + 1, from: WINDOW_ID });
      channel.close();
    } catch (e) {}
  }

  function applyRemoteSlide(n) {
    if (!isNaN(n) && typeof window.showSlide === "function") {
      applyingRemote = true;
      window.showSlide(Math.max(0, n - 1));
      applyingRemote = false;
      lastBroadcast = Math.max(0, n - 1); // jangan echo balik ke presenter
    }
  }

  function showSlideDelta(delta) {
    const allSlides = document.querySelectorAll(".slide");
    const total = allSlides.length;
    let currentIndex = 0;
    const match = (window.location.hash || "").match(/slide-(\d+)/);
    if (match) currentIndex = Math.max(0, Math.min(total - 1, parseInt(match[1], 10) - 1));
    const target = Math.max(0, Math.min(total - 1, currentIndex + delta));
    // Panggil fungsi navigasi utama di index.html (index absolut) agar
    // state slideIndex, foot-label, progress bar, dan hash tetap sinkron.
    if (typeof window.showSlide === "function") window.showSlide(target);
  }

  // index.html memancarkan 'slidechange' setiap kali slide berganti —
  // gunakan itu untuk menyinkronkan jendela presenter. Navigasi yang datang
  // dari presenter tidak disiarkan ulang agar tidak terjadi ping-pong.
  window.addEventListener("slidechange", (e) => {
    if (applyingRemote) return;
    broadcastSlide(Number(e.detail) || 0);
  });

  // Terima navigasi dari jendela speaker notes (tombol Next/Prev di sana).
  try {
    const presenterChannel = new BroadcastChannel("dqmwng-presenter");
    presenterChannel.onmessage = (e) => {
      const msg = e.data || {};
      if (msg.from === WINDOW_ID) return; // abaikan gema dari jendela ini
      if (msg.type === "navigate-slide") {
        applyRemoteSlide(parseInt(msg.slide, 10));
      }
    };
    window.addEventListener("message", (e) => {
      const msg = e.data || {};
      if (msg.type === "navigate-slide absolute") {
        applyRemoteSlide(parseInt(msg.slide, 10));
      }
    });
    // Fallback sinkronisasi antar-tab lewat localStorage (file:// & GitHub Pages).
    window.addEventListener("storage", (e) => {
      if (e.key === "dqmwng-presenter-slide" && e.newValue) {
        const n = parseInt(e.newValue, 10);
        if (!isNaN(n) && n - 1 !== lastBroadcast) applyRemoteSlide(n);
      }
    });
  } catch (e) {}

  // ============================================================
  // 6. INITIALIZATION
  // ============================================================
  function maybeInjectScripts() {
    const hasSpeakerNotes = document.querySelector('script[src*="speaker-notes.js"]');
    const hasPresentation = document.querySelector('script[src*="presentation.js"]');
    if (!hasSpeakerNotes) {
      const s1 = document.createElement("script");
      s1.src = "data/speaker-notes.js";
      s1.defer = true;
      document.body.appendChild(s1);
    }
    if (!hasPresentation) {
      const s2 = document.createElement("script");
      s2.src = "assets/presentation.js";
      s2.defer = true;
      document.body.appendChild(s2);
    }
  }

  setTimeout(maybeInjectScripts, 500);

  window.toggleFullscreen = toggleFullscreen;
  window.openSpeakerNotes = openSpeakerNotes;
  window.showSlideDelta = showSlideDelta;
  // sengaja tidak menimpa window.showSlide — itu fungsi navigasi absolut di index.html

  if (IS_PRESENTER) {
    setTimeout(openSpeakerNotes, 500);
  }
})();