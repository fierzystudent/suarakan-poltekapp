// Interactive rendering, search/category filtering, reading modal, and Titip Cek Fakta form for Zona Literasi.
(function () {
  document.addEventListener("DOMContentLoaded", async () => {
    const grid = document.getElementById("literasi-grid");
    if (!grid) return;

    const searchInput = document.getElementById("literasi-search");
    const filterButtons = Array.from(document.querySelectorAll("[data-literasi-filter]"));
    const countLabel = document.getElementById("literasi-count");
    const modal = document.getElementById("literasi-modal");
    const modalContent = document.getElementById("literasi-modal-body");
    const modalCloseBtn = document.getElementById("literasi-modal-close");
    const titipForm = document.getElementById("titip-cekfakta-form");
    const titipFeedback = document.getElementById("titip-feedback");
    const titipFileInput = document.getElementById("titip-file-input");

    let activeFilter = "Semua";
    let searchTerm = "";
    let lastFocusedElement = null;

    function getStatusBadgeClasses(tone) {
      if (tone === "lime") return "bg-[#b7e44b] text-[#140924] border-[#000000]";
      if (tone === "error") return "bg-[#ffdad6] text-[#93000a] border-[#ba1a1a]";
      if (tone === "violet") return "bg-[#7300ed] text-white border-[#000000]";
      return "bg-[#f00fa9] text-[#140924] border-[#000000]";
    }

    function loadAllArticles() {
      const baseArticles = Array.isArray(window.LITERASI_ARTICLES) ? window.LITERASI_ARTICLES : [];
      let customArticles = [];
      try {
        customArticles = JSON.parse(
          localStorage.getItem(window.PORTAL_CONFIG.STORAGE_KEYS.LITERASI_CUSTOM) || "[]"
        );
      } catch (e) {
        customArticles = [];
      }
      return [...customArticles, ...baseArticles];
    }

    let allArticles = loadAllArticles();

    const remoteItems = await window.SheetsClient.fetchRemoteArticles("ZonaLiterasi");
    if (remoteItems.length > 0) {
      allArticles = [...remoteItems, ...allArticles];
    }

    function renderArticles() {
      const q = searchTerm.trim().toLowerCase();
      const filtered = allArticles.filter((item) => {
        const matchCategory = activeFilter === "Semua" || item.category === activeFilter;
        const haystack = [
          item.title,
          item.category,
          item.statusLabel,
          item.narasiBeredar,
          item.temuanFakta
        ]
          .join(" ")
          .toLowerCase();
        const matchSearch = !q || haystack.includes(q);
        return matchCategory && matchSearch;
      });

      if (countLabel) {
        countLabel.textContent = `Menampilkan ${filtered.length} dari ${allArticles.length} publikasi`;
      }

      if (filtered.length === 0) {
        grid.innerHTML = `
          <div class="col-span-full nb-card p-8 text-center flex flex-col items-center gap-3">
            <span class="material-symbols-outlined text-[40px] text-[#5600b4]" aria-hidden="true">article</span>
            <h3 class="font-display font-bold text-xl text-[#0a1c32]">Belum Ada Publikasi yang Cocok</h3>
            <p class="text-sm text-[#4b4456] max-w-md">
              ${
                allArticles.length === 0
                  ? "Belum ada kajian yang dipublikasikan. Tim pengelola dapat menambahkan artikel dan tangkapan layar PNG melalui halaman Kelola Konten."
                  : "Coba ubah kata kunci pencarian atau reset filter kategori."
              }
            </p>
            <div class="flex flex-wrap justify-center gap-3 mt-2">
              ${
                allArticles.length > 0
                  ? '<button type="button" id="reset-literasi-filter" class="nb-btn nb-btn-primary text-sm">Tampilkan Semua</button>'
                  : '<a href="kelola-konten.html" class="nb-btn nb-btn-lime text-sm">Tambah Artikel di Kelola Konten</a>'
              }
            </div>
          </div>
        `;
        const resetBtn = document.getElementById("reset-literasi-filter");
        if (resetBtn) {
          resetBtn.addEventListener("click", () => {
            searchTerm = "";
            if (searchInput) searchInput.value = "";
            setFilter("Semua");
          });
        }
        return;
      }

      grid.innerHTML = filtered
        .map((item) => {
          const esc = window.PortalUI.escapeHtml;
          const badgeClass = getStatusBadgeClasses(item.statusTone);
          const sampleBadge = item.isSample
            ? `<span class="px-2 py-0.5 rounded bg-[#140924] text-[#b7e44b] font-display font-bold text-[11px] uppercase">Contoh Kajian</span>`
            : "";
          const imgHtml = item.screenshotUrl
            ? `<div class="border-b-2 border-[#140924] bg-[#f0f3ff] overflow-hidden">
                 <img src="${esc(item.screenshotUrl)}" alt="${esc(item.screenshotCaption || item.title)}" class="w-full h-48 object-cover object-top" />
               </div>`
            : "";

          return `
            <article class="nb-card flex flex-col overflow-hidden">
              ${imgHtml}
              <div class="p-5 flex flex-col flex-1 gap-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="px-2.5 py-0.5 rounded border border-[#000000] font-display font-bold text-xs uppercase ${badgeClass}">${esc(item.statusLabel)}</span>
                    ${sampleBadge}
                  </div>
                  <span class="text-xs font-semibold text-[#4b4456]">${esc(item.category)}</span>
                </div>

                <h3 class="font-display font-bold text-lg text-[#0a1c32] leading-snug">${esc(item.title)}</h3>

                <div class="p-3 rounded-lg bg-[#ffd8e8]/55 border-2 border-[#b0007b]/40">
                  <p class="font-display font-bold text-[11px] uppercase tracking-wider text-[#8a005f] mb-1">Narasi / Framing yang Beredar</p>
                  <p class="text-xs text-[#0a1c32] line-clamp-3 leading-relaxed">${esc(item.narasiBeredar)}</p>
                </div>

                <div class="p-3 rounded-lg bg-[#f0f3ff] border-2 border-[#5600b4]/35">
                  <p class="font-display font-bold text-[11px] uppercase tracking-wider text-[#5600b4] mb-1">Temuan Uji Fakta &amp; Data</p>
                  <p class="text-xs text-[#0a1c32] line-clamp-3 leading-relaxed">${esc(item.temuanFakta)}</p>
                </div>

                <div class="mt-auto pt-3 border-t border-[#cdc2d9] flex items-center justify-between gap-2">
                  <span class="text-xs text-[#4b4456]">${esc(item.date || "-")} · ${esc(item.readTime || "Kajian")}</span>
                  <button type="button" data-open-article="${esc(item.id)}" class="nb-btn nb-btn-primary text-xs px-3.5 py-2">
                    <span>Baca Bedah Lengkap</span>
                    <span class="material-symbols-outlined text-[16px]" aria-hidden="true">open_in_new</span>
                  </button>
                </div>
              </div>
            </article>
          `;
        })
        .join("");

      grid.querySelectorAll("[data-open-article]").forEach((btn) => {
        btn.addEventListener("click", () => openArticleModal(btn.dataset.openArticle, btn));
      });
    }

    function openArticleModal(articleId, triggerEl) {
      const item = allArticles.find((a) => String(a.id) === String(articleId));
      if (!item || !modal || !modalContent) return;

      lastFocusedElement = triggerEl || document.activeElement;
      const esc = window.PortalUI.escapeHtml;
      const badgeClass = getStatusBadgeClasses(item.statusTone);

      const poinList = Array.isArray(item.poinVerifikasi) && item.poinVerifikasi.length > 0
        ? `<div class="p-4 rounded-lg bg-[#f0f3ff] border-2 border-[#140924]">
             <h4 class="font-display font-bold text-sm uppercase text-[#0a1c32] mb-2">Poin Verifikasi Kritis</h4>
             <ul class="list-disc pl-5 flex flex-col gap-1.5 text-sm text-[#0a1c32]">
               ${item.poinVerifikasi.map((p) => `<li>${esc(p)}</li>`).join("")}
             </ul>
           </div>`
        : "";

      const sourcesList = Array.isArray(item.sumberRujukan) && item.sumberRujukan.length > 0
        ? `<div class="flex flex-wrap items-center gap-2 pt-2">
             <span class="font-display font-bold text-xs uppercase text-[#4b4456]">Rujukan:</span>
             ${item.sumberRujukan
               .map(
                 (s) =>
                   `<a href="${esc(s.url || "#")}" class="text-xs font-bold text-[#5600b4] underline hover:text-[#b0007b]">${esc(s.label)}</a>`
               )
               .join("")}
           </div>`
        : "";

      const screenshotBlock = item.screenshotUrl
        ? `<figure class="rounded-lg overflow-hidden border-2 border-[#140924] bg-[#f0f3ff]">
             <img src="${esc(item.screenshotUrl)}" alt="${esc(item.screenshotCaption || item.title)}" class="w-full max-h-[380px] object-contain bg-[#e6eeff]" />
             ${
               item.screenshotCaption
                 ? `<figcaption class="px-3 py-2 text-xs text-[#4b4456] border-t-2 border-[#140924] bg-white">${esc(item.screenshotCaption)}</figcaption>`
                 : ""
             }
           </figure>`
        : "";

      modalContent.innerHTML = `
        <div class="flex flex-col gap-4">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-2.5 py-0.5 rounded border border-[#000000] font-display font-bold text-xs uppercase ${badgeClass}">${esc(item.statusLabel)}</span>
            <span class="px-2.5 py-0.5 rounded bg-[#e6eeff] border border-[#140924] font-display font-bold text-xs text-[#0a1c32]">${esc(item.category)}</span>
            <span class="text-xs text-[#4b4456]">${esc(item.date || "")}</span>
          </div>

          <h3 class="font-display font-bold text-xl sm:text-2xl text-[#0a1c32] leading-snug">${esc(item.title)}</h3>

          ${screenshotBlock}

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="p-4 rounded-lg bg-[#ffd8e8]/60 border-2 border-[#b0007b]">
              <h4 class="font-display font-bold text-xs uppercase tracking-wider text-[#8a005f] mb-1.5">Narasi / Framing yang Beredar</h4>
              <p class="text-sm text-[#0a1c32] leading-relaxed">${esc(item.narasiBeredar)}</p>
            </div>
            <div class="p-4 rounded-lg bg-[#c5f258]/40 border-2 border-[#394d00]">
              <h4 class="font-display font-bold text-xs uppercase tracking-wider text-[#151f00] mb-1.5">Temuan Uji Fakta &amp; Keterangan Lanjutan</h4>
              <p class="text-sm text-[#0a1c32] leading-relaxed">${esc(item.temuanFakta)}</p>
            </div>
          </div>

          ${poinList}
          ${sourcesList}
        </div>
      `;

      modal.classList.remove("hidden");
      modal.classList.add("flex");
      document.body.style.overflow = "hidden";
      if (modalCloseBtn) modalCloseBtn.focus();
    }

    function closeArticleModal() {
      if (!modal) return;
      modal.classList.add("hidden");
      modal.classList.remove("flex");
      document.body.style.overflow = "";
      if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
        lastFocusedElement.focus();
      }
    }

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener("click", closeArticleModal);
    }

    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeArticleModal();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !modal.classList.contains("hidden")) {
          closeArticleModal();
        }
      });
    }

    function setFilter(nextFilter) {
      activeFilter = nextFilter;
      filterButtons.forEach((btn) => {
        const active = btn.dataset.literasiFilter === nextFilter;
        btn.setAttribute("aria-pressed", String(active));
        btn.classList.toggle("bg-[#140924]", active);
        btn.classList.toggle("text-[#b7e44b]", active);
        btn.classList.toggle("bg-white", !active);
        btn.classList.toggle("text-[#0a1c32]", !active);
      });
      renderArticles();
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => setFilter(btn.dataset.literasiFilter));
    });

    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        searchTerm = e.target.value || "";
        renderArticles();
      });
    }

    if (titipForm) {
      titipForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (titipFeedback) titipFeedback.classList.add("hidden");

        const sumberIsu = document.getElementById("titip-sumber")?.value.trim() || "";
        const platform = document.getElementById("titip-platform")?.value || "WhatsApp / Grup";
        const catatan = document.getElementById("titip-catatan")?.value.trim() || "";
        const file = titipFileInput && titipFileInput.files && titipFileInput.files[0];

        if (!sumberIsu && !catatan) {
          if (titipFeedback) {
            titipFeedback.className = "p-3 rounded-lg border-2 border-[#ba1a1a] bg-[#ffdad6] text-[#93000a] text-sm font-semibold";
            titipFeedback.textContent = "Tuliskan minimal tautan berita atau uraian isu yang ingin dicek faktanya.";
            titipFeedback.classList.remove("hidden");
          }
          return;
        }

        try {
          const attachment = file ? await window.SheetsClient.readFileAsAttachment(file) : null;
          const result = await window.SheetsClient.submitToPortal({
            sheetTarget: "TitipCekFakta",
            storageKey: window.PORTAL_CONFIG.STORAGE_KEYS.CEK_FAKTA_TITIP,
            payload: {
              sumberIsu,
              platform,
              catatan,
              attachment
            }
          });
          titipForm.reset();
          if (titipFeedback) {
            titipFeedback.className = "p-3 rounded-lg border-2 border-[#140924] bg-[#b7e44b] text-[#140924] text-sm font-semibold";
            titipFeedback.textContent =
              result.mode === "sheets"
                ? "Usulan cek fakta terkirim ke daftar tinjau tim redaksi BEM."
                : "Usulan cek fakta tercatat di penyimpanan lokal sesi ini. Hubungkan URL Apps Script di js/config.js untuk sinkronisasi otomatis.";
            titipFeedback.classList.remove("hidden");
          }
        } catch (err) {
          if (titipFeedback) {
            titipFeedback.className = "p-3 rounded-lg border-2 border-[#ba1a1a] bg-[#ffdad6] text-[#93000a] text-sm font-semibold";
            titipFeedback.textContent = err.message || "Gagal mengirim usulan cek fakta.";
            titipFeedback.classList.remove("hidden");
          }
        }
      });
    }

    renderArticles();
  });
})();
