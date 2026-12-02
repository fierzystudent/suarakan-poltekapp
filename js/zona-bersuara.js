// Interactive logic for Zona Bersuara grievance form, attachment preview, and local submission log.
(function () {
  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("zona-bersuara-form");
    if (!form) return;

    const categoryButtons = Array.from(document.querySelectorAll("[data-category-pill]"));
    const categoryInput = document.getElementById("klaster-input");
    const anonToggle = document.getElementById("anon-toggle");
    const identityFields = document.getElementById("identity-fields");
    const fileInput = document.getElementById("lampiran-input");
    const fileDropzone = document.getElementById("lampiran-dropzone");
    const filePreview = document.getElementById("lampiran-preview");
    const fileError = document.getElementById("lampiran-error");
    const statusBanner = document.getElementById("suara-submit-feedback");
    const connectionBadge = document.getElementById("sheets-connection-badge");
    const localLogList = document.getElementById("local-log-list");
    const clearLocalBtn = document.getElementById("clear-local-log-btn");
    const exportCsvBtn = document.getElementById("export-local-csv-btn");
    const submitBtn = document.getElementById("suara-submit-btn");

    let currentAttachment = null;

    function updateConnectionBadge() {
      if (!connectionBadge) return;
      if (window.SheetsClient.isSheetsConnected()) {
        connectionBadge.className = "sticker-chip bg-[#b7e44b] text-[#140924]";
        connectionBadge.innerHTML =
          '<span class="material-symbols-outlined text-[16px]" aria-hidden="true">cloud_done</span><span>Terhubung Sistem Pencatatan BEM</span>';
      } else {
        connectionBadge.className = "sticker-chip bg-[#bfd0ee] text-[#0a1c32]";
        connectionBadge.innerHTML =
          '<span class="material-symbols-outlined text-[16px]" aria-hidden="true">inventory_2</span><span>Penyimpanan Lokal Browser</span>';
      }
    }

    function setActiveCategory(selectedBtn) {
      categoryButtons.forEach((btn) => {
        const isActive = btn === selectedBtn;
        btn.setAttribute("aria-pressed", String(isActive));
        btn.classList.toggle("bg-[#7300ed]", isActive);
        btn.classList.toggle("text-white", isActive);
        btn.classList.toggle("shadow-[3px_3px_0_#000000]", isActive);
        btn.classList.toggle("bg-[#f0f3ff]", !isActive);
        btn.classList.toggle("text-[#0a1c32]", !isActive);
      });
      if (categoryInput) {
        categoryInput.value = selectedBtn.dataset.categoryPill || "Fasilitas & Lab";
      }
    }

    categoryButtons.forEach((btn) => {
      btn.addEventListener("click", () => setActiveCategory(btn));
    });

    function syncAnonState() {
      if (!anonToggle || !identityFields) return;
      const isAnon = anonToggle.checked;
      identityFields.classList.toggle("hidden", isAnon);
    }

    if (anonToggle) {
      anonToggle.addEventListener("change", syncAnonState);
      syncAnonState();
    }

    function clearAttachment() {
      currentAttachment = null;
      if (fileInput) fileInput.value = "";
      if (filePreview) {
        filePreview.classList.add("hidden");
        filePreview.innerHTML = "";
      }
      if (fileError) {
        fileError.classList.add("hidden");
        fileError.textContent = "";
      }
    }

    async function handleFileSelection(file) {
      if (!file) {
        clearAttachment();
        return;
      }
      if (fileError) {
        fileError.classList.add("hidden");
        fileError.textContent = "";
      }
      try {
        const parsed = await window.SheetsClient.readFileAsAttachment(file);
        currentAttachment = parsed;
        if (!filePreview) return;

        const sizeKb = Math.max(1, Math.round(parsed.sizeBytes / 1024));
        const thumbHtml = parsed.previewDataUrl
          ? `<img src="${parsed.previewDataUrl}" alt="Pratinjau lampiran" class="w-16 h-16 rounded border-2 border-[#000000] object-cover shrink-0" />`
          : `<div class="w-14 h-14 rounded border-2 border-[#000000] bg-[#bfd0ee] flex items-center justify-center shrink-0"><span class="material-symbols-outlined text-[#0a1c32]" aria-hidden="true">description</span></div>`;

        filePreview.classList.remove("hidden");
        filePreview.innerHTML = `
          <div class="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#f0f3ff] border-2 border-[#140924]">
            <div class="flex items-center gap-3 min-w-0">
              ${thumbHtml}
              <div class="min-w-0">
                <p class="font-bold text-sm text-[#0a1c32] truncate">${window.PortalUI.escapeHtml(parsed.name)}</p>
                <p class="text-xs text-[#4b4456]">${sizeKb} KB · Siap dilampirkan ke laporan</p>
              </div>
            </div>
            <button type="button" id="remove-lampiran-btn" class="nb-btn nb-btn-ghost text-xs px-3 py-1.5 min-h-[44px] shrink-0">Hapus</button>
          </div>
        `;
        const removeBtn = document.getElementById("remove-lampiran-btn");
        if (removeBtn) removeBtn.addEventListener("click", clearAttachment);
      } catch (err) {
        clearAttachment();
        if (fileError) {
          fileError.classList.remove("hidden");
          fileError.textContent = err.message;
        }
      }
    }

    if (fileInput) {
      fileInput.addEventListener("change", () => {
        const file = fileInput.files && fileInput.files[0];
        handleFileSelection(file);
      });
    }

    if (fileDropzone && fileInput) {
      fileDropzone.addEventListener("dragover", (e) => {
        e.preventDefault();
        fileDropzone.classList.add("bg-[#e6eeff]");
      });
      fileDropzone.addEventListener("dragleave", () => {
        fileDropzone.classList.remove("bg-[#e6eeff]");
      });
      fileDropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        fileDropzone.classList.remove("bg-[#e6eeff]");
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) handleFileSelection(file);
      });
    }

    function renderLocalLog() {
      if (!localLogList) return;
      const records = window.SheetsClient.loadLocalRecords(
        window.PORTAL_CONFIG.STORAGE_KEYS.ZONA_BERSUARA
      );

      if (records.length === 0) {
        localLogList.innerHTML = `
          <div class="p-4 rounded-lg bg-[#f0f3ff] border-2 border-dashed border-[#7c7388] text-sm text-[#4b4456]">
            Belum ada aspirasi yang dikirim di sesi browser ini.
          </div>
        `;
        return;
      }

      localLogList.innerHTML = records
        .map((item) => {
          const dateLabel = new Date(item.timestamp).toLocaleString("id-ID", {
            dateStyle: "short",
            timeStyle: "short"
          });
          const sender = item.anonim ? "Anonim" : item.identitas || "Mahasiswa APP";
          const attachLabel = item.attachment
            ? `<span class="inline-flex items-center gap-1 text-xs font-semibold text-[#5600b4] mt-1"><span class="material-symbols-outlined text-[15px]" aria-hidden="true">attach_file</span>${window.PortalUI.escapeHtml(item.attachment.name)}</span>`
            : "";

          return `
            <article class="p-3.5 rounded-lg bg-white border-2 border-[#140924] shadow-[3px_3px_0_#7300ed]">
              <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <span class="px-2 py-0.5 rounded bg-[#b7e44b] border border-[#000000] text-[#140924] font-display font-bold text-xs">${window.PortalUI.escapeHtml(item.klaster)}</span>
                <span class="text-xs text-[#4b4456]">${window.PortalUI.escapeHtml(dateLabel)} · ${window.PortalUI.escapeHtml(item.urgensi)}</span>
              </div>
              <p class="text-sm text-[#0a1c32] leading-snug">${window.PortalUI.escapeHtml(item.uraian)}</p>
              <div class="flex flex-wrap items-center justify-between gap-2 mt-2 text-xs text-[#4b4456]">
                <span>Pengirim: <strong>${window.PortalUI.escapeHtml(sender)}</strong></span>
                ${attachLabel}
              </div>
            </article>
          `;
        })
        .join("");
    }

    if (clearLocalBtn) {
      clearLocalBtn.addEventListener("click", () => {
        localStorage.removeItem(window.PORTAL_CONFIG.STORAGE_KEYS.ZONA_BERSUARA);
        renderLocalLog();
        window.PortalUI.showToast("Riwayat sesi lokal dibersihkan.");
      });
    }

    if (exportCsvBtn) {
      exportCsvBtn.addEventListener("click", () => {
        const records = window.SheetsClient.loadLocalRecords(
          window.PORTAL_CONFIG.STORAGE_KEYS.ZONA_BERSUARA
        );
        if (records.length === 0) {
          window.PortalUI.showToast("Belum ada data sesi untuk diekspor ke CSV.", "error");
          return;
        }
        const headers = ["Timestamp", "Klaster", "Urgensi", "Anonim", "Identitas", "Uraian", "Nama Lampiran"];
        const rows = records.map((r) => [
          r.timestamp,
          r.klaster,
          r.urgensi,
          r.anonim ? "Ya" : "Tidak",
          r.identitas || "-",
          r.uraian,
          r.attachment ? r.attachment.name : "-"
        ]);
        const csvContent = [headers, ...rows]
          .map((row) => row.map((cell) => `"${String(cell || "").replace(/"/g, '""')}"`).join(","))
          .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "rekap-zona-bersuara.csv";
        link.click();
        URL.revokeObjectURL(url);
      });
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (statusBanner) statusBanner.classList.add("hidden");

      const klaster = categoryInput ? categoryInput.value : "Fasilitas & Lab";
      const urgensi = document.getElementById("urgensi-select")?.value || "Normal";
      const uraian = document.getElementById("uraian-input")?.value.trim() || "";
      const anonim = Boolean(anonToggle && anonToggle.checked);
      const identitas = anonim ? "" : document.getElementById("identitas-input")?.value.trim() || "";

      if (uraian.length < 10) {
        if (statusBanner) {
          statusBanner.className =
            "p-4 rounded-lg border-2 border-[#ba1a1a] bg-[#ffdad6] text-[#93000a] text-sm font-semibold";
          statusBanner.textContent = "Mohon tuliskan uraian aspirasi atau keluhan minimal 10 karakter agar jelas ditindaklanjuti.";
          statusBanner.classList.remove("hidden");
        }
        document.getElementById("uraian-input")?.focus();
        return;
      }

      const origText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML =
        '<span class="material-symbols-outlined text-[18px] animate-spin" aria-hidden="true">progress_activity</span><span>Mengirim Aspirasi...</span>';

      try {
        const result = await window.SheetsClient.submitToPortal({
          sheetTarget: "ZonaBersuara",
          storageKey: window.PORTAL_CONFIG.STORAGE_KEYS.ZONA_BERSUARA,
          payload: {
            klaster,
            urgensi,
            anonim,
            identitas,
            uraian,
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
        clearAttachment();
        setActiveCategory(categoryButtons[0]);
        syncAnonState();
        renderLocalLog();

        if (statusBanner) {
          statusBanner.className =
            "p-4 rounded-lg border-2 border-[#140924] bg-[#b7e44b] text-[#140924] text-sm font-semibold";
          statusBanner.textContent =
            result.mode === "sheets"
              ? "Aspirasi dan lampiran berhasil dikirim ke tim penerima BEM."
              : "Aspirasi tercatat di penyimpanan lokal sesi ini. Hubungkan URL Apps Script pada js/config.js untuk sinkronisasi otomatis ke sistem pencatatan BEM.";
          statusBanner.classList.remove("hidden");
        }
      } catch (err) {
        if (statusBanner) {
          statusBanner.className =
            "p-4 rounded-lg border-2 border-[#ba1a1a] bg-[#ffdad6] text-[#93000a] text-sm font-semibold";
          statusBanner.textContent = err.message || "Terjadi kendala saat mengirim laporan. Silakan coba lagi.";
          statusBanner.classList.remove("hidden");
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = origText;
      }
    });

    updateConnectionBadge();
    renderLocalLog();
  });
})();
