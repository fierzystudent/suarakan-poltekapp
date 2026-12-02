// Private Zona Aman report submission and dynamic educational articles list.
(function () {
  document.addEventListener("DOMContentLoaded", async () => {
    const form = document.getElementById("zona-aman-form");
    const articlesHost = document.getElementById("zona-aman-articles");
    const modal = document.getElementById("zona-aman-modal");
    const modalBody = document.getElementById("zona-aman-modal-body");
    const modalClose = document.getElementById("zona-aman-modal-close");

    let lastFocused = null;

    if (form) {
      const feedback = document.getElementById("zona-aman-feedback");
      const fileInput = document.getElementById("ra-lampiran-input");
      const fileInfo = document.getElementById("ra-lampiran-info");
      const submitBtn = document.getElementById("ra-submit-btn");
      let currentAttachment = null;

      if (fileInput) {
        fileInput.addEventListener("change", async () => {
          const file = fileInput.files && fileInput.files[0];
          if (!file) {
            currentAttachment = null;
            if (fileInfo) fileInfo.textContent = "Opsional (PNG/JPG/PDF maks. 4 MB)";
            return;
          }
          try {
            currentAttachment = await window.SheetsClient.readFileAsAttachment(file);
            if (fileInfo) {
              const kb = Math.max(1, Math.round(currentAttachment.sizeBytes / 1024));
              fileInfo.textContent = `Terlampir: ${currentAttachment.name} (${kb} KB)`;
            }
          } catch (err) {
            currentAttachment = null;
            fileInput.value = "";
            if (fileInfo) fileInfo.textContent = err.message;
          }
        });
      }

      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (feedback) feedback.classList.add("hidden");

        const peran = document.getElementById("ra-peran")?.value || "Korban";
        const kategori = document.getElementById("ra-kategori")?.value || "Perundungan / Bullying";
        const dukungan = Array.from(document.querySelectorAll('input[name="ra-dukungan"]:checked')).map(
          (c) => c.value
        );
        const kontakAman = document.getElementById("ra-kontak")?.value.trim() || "Anonim Penuh";
        const kronologi = document.getElementById("ra-kronologi")?.value.trim() || "";

        if (kronologi.length < 15) {
          if (feedback) {
            feedback.className = "p-4 rounded-lg border-2 border-[#ba1a1a] bg-[#ffdad6] text-[#93000a] text-sm font-semibold";
            feedback.textContent = "Mohon tuliskan kronologi singkat minimal 15 karakter agar tim pendamping memahami konteksnya.";
            feedback.classList.remove("hidden");
          }
          document.getElementById("ra-kronologi")?.focus();
          return;
        }

        const origHtml = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML =
          '<span class="material-symbols-outlined text-[18px] animate-spin" aria-hidden="true">progress_activity</span><span>Mengirim Secara Privat...</span>';

        try {
          const result = await window.SheetsClient.submitToPortal({
            sheetTarget: "ZonaAman",
            storageKey: window.PORTAL_CONFIG.STORAGE_KEYS.ZONA_AMAN_LAPORAN,
            payload: {
              peran,
              kategori,
              dukungan: dukungan.join(", ") || "Konsultasi Awal",
              kontakAman,
              kronologi,
              attachment: currentAttachment
                ? {
                    name: currentAttachment.name,
                    mimeType: currentAttachment.mimeType,
                    sizeBytes: currentAttachment.sizeBytes,
                    base64: currentAttachment.base64
                  }
                : null
            }
          });

          form.reset();
          currentAttachment = null;
          if (fileInfo) fileInfo.textContent = "Opsional (PNG/JPG/PDF maks. 4 MB)";

          if (feedback) {
            feedback.className = "p-4 rounded-lg border-2 border-[#000000] bg-[#b7e44b] text-[#140924] text-sm font-semibold";
            feedback.textContent =
              result.mode === "sheets"
                ? "Laporan Zona Aman telah diterima oleh tim pendamping resmi. Data Anda bersifat privat dan tidak dipublikasikan."
                : "Laporan Zona Aman tercatat aman pada penyimpanan lokal sesi ini dan tidak pernah dipublikasikan secara terbuka.";
            feedback.classList.remove("hidden");
          }
        } catch (err) {
          if (feedback) {
            feedback.className = "p-4 rounded-lg border-2 border-[#ba1a1a] bg-[#ffdad6] text-[#93000a] text-sm font-semibold";
            feedback.textContent = err.message || "Gagal mengirim laporan Zona Aman.";
            feedback.classList.remove("hidden");
          }
        } finally {
          submitBtn.disabled = false;
          submitBtn.innerHTML = origHtml;
        }
      });
    }

    async function loadZonaAmanArticles() {
      const base = Array.isArray(window.ZONA_AMAN_ARTICLES) ? window.ZONA_AMAN_ARTICLES : [];
      let custom = [];
      try {
        custom = JSON.parse(
          localStorage.getItem(window.PORTAL_CONFIG.STORAGE_KEYS.ZONA_AMAN_ARTIKEL_CUSTOM) || "[]"
        );
      } catch (e) {
        custom = [];
      }
      const remote = await window.SheetsClient.fetchRemoteArticles("ZonaAmanArtikel");
      return [...remote, ...custom, ...base];
    }

    function openDetail(item, triggerEl) {
      if (!modal || !modalBody) return;
      lastFocused = triggerEl || document.activeElement;
      const esc = window.PortalUI.escapeHtml;
      const imgBlock = item.screenshotUrl
        ? `<img src="${esc(item.screenshotUrl)}" alt="${esc(item.title)}" class="w-full max-h-[340px] object-contain rounded-lg border-2 border-[#140924] bg-[#f0f3ff]" />`
        : "";

      modalBody.innerHTML = `
        <div class="flex flex-col gap-4">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-2.5 py-0.5 rounded bg-[#b7e44b] border border-[#000000] font-display font-bold text-xs text-[#140924] uppercase">${esc(item.category || "Zona Aman")}</span>
            <span class="text-xs text-[#4b4456]">${esc(item.date || "")}</span>
          </div>
          <h3 class="font-display font-bold text-2xl text-[#0a1c32]">${esc(item.title)}</h3>
          ${imgBlock}
          <p class="text-sm sm:text-base text-[#0a1c32] leading-relaxed whitespace-pre-line">${esc(item.body || item.summary || "")}</p>
        </div>
      `;
      modal.classList.remove("hidden");
      modal.classList.add("flex");
      document.body.style.overflow = "hidden";
      if (modalClose) modalClose.focus();
    }

    function closeModal() {
      if (!modal) return;
      modal.classList.add("hidden");
      modal.classList.remove("flex");
      document.body.style.overflow = "";
      if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
    }

    if (modalClose) modalClose.addEventListener("click", closeModal);
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !modal.classList.contains("hidden")) closeModal();
      });
    }

    if (articlesHost) {
      const items = await loadZonaAmanArticles();
      if (items.length === 0) {
        articlesHost.innerHTML = `
          <div class="p-8 rounded-lg bg-[#1a0b30] border-2 border-dashed border-[#b7e44b] text-center flex flex-col items-center gap-3">
            <span class="material-symbols-outlined text-[40px] text-[#b7e44b]" aria-hidden="true">menu_book</span>
            <h3 class="font-display font-bold text-xl text-white">Artikel &amp; Panduan Zona Aman Belum Diisi</h3>
            <p class="text-sm text-[#d4e3ff] max-w-xl leading-relaxed">
              Belum ada artikel edukasi tolak perundungan, panduan hak korban, atau materi pemberdayaan yang diunggah. Tim developer atau penulis BEM dapat menambahkannya langsung melalui halaman pengelolaan konten.
            </p>
            <a href="kelola-konten.html?target=zona-aman" class="nb-btn nb-btn-lime text-xs uppercase mt-1">
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">upload_file</span>
              <span>Unggah Artikel Zona Aman</span>
            </a>
          </div>
        `;
      } else {
        const esc = window.PortalUI.escapeHtml;
        articlesHost.innerHTML = `
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            ${items
              .map(
                (item) => `
                  <article class="nb-card flex flex-col overflow-hidden">
                    ${
                      item.screenshotUrl
                        ? `<img src="${esc(item.screenshotUrl)}" alt="${esc(item.title)}" class="w-full h-44 object-cover border-b-2 border-[#140924]" />`
                        : ""
                    }
                    <div class="p-5 flex flex-col flex-1 gap-2.5">
                      <span class="w-fit px-2.5 py-0.5 rounded bg-[#b7e44b] border border-[#000000] font-display font-bold text-xs text-[#140924] uppercase">${esc(item.category || "Edukasi")}</span>
                      <h3 class="font-display font-bold text-lg text-[#0a1c32]">${esc(item.title)}</h3>
                      <p class="text-sm text-[#4b4456] line-clamp-3">${esc(item.summary || item.body || "")}</p>
                      <button type="button" data-ra-read="${esc(item.id)}" class="nb-btn nb-btn-primary text-xs mt-auto w-fit">Baca Materi</button>
                    </div>
                  </article>
                `
              )
              .join("")}
          </div>
        `;
        articlesHost.querySelectorAll("[data-ra-read]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const found = items.find((x) => String(x.id) === String(btn.dataset.raRead));
            if (found) openDetail(found, btn);
          });
        });
      }
    }
  });
})();
