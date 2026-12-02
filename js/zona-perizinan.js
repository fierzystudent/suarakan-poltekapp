// Interactive logic for Zona Perizinan form, attachment upload, dynamic contact config, and local submission log.
(function () {
  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("zona-perizinan-form");
    if (!form) return;

    const cpDisplay = document.getElementById("perizinan-cp-display");
    const emailDisplay = document.getElementById("perizinan-email-display");
    const fileInput = document.getElementById("perizinan-lampiran-input");
    const fileDropzone = document.getElementById("perizinan-lampiran-dropzone");
    const filePreview = document.getElementById("perizinan-lampiran-preview");
    const fileError = document.getElementById("perizinan-lampiran-error");
    const statusBanner = document.getElementById("perizinan-submit-feedback");
    const connectionBadge = document.getElementById("perizinan-connection-badge");
    const localLogList = document.getElementById("perizinan-local-log-list");
    const clearLocalBtn = document.getElementById("perizinan-clear-log-btn");
    const exportCsvBtn = document.getElementById("perizinan-export-csv-btn");
    const submitBtn = document.getElementById("perizinan-submit-btn");

    let currentAttachment = null;

    if (window.PORTAL_CONFIG) {
      if (cpDisplay && window.PORTAL_CONFIG.PERIZINAN_CP && window.PORTAL_CONFIG.PERIZINAN_CP.trim()) {
        cpDisplay.textContent = window.PORTAL_CONFIG.PERIZINAN_CP.trim();
      }
      if (emailDisplay && window.PORTAL_CONFIG.PERIZINAN_EMAIL && window.PORTAL_CONFIG.PERIZINAN_EMAIL.trim()) {
        emailDisplay.textContent = window.PORTAL_CONFIG.PERIZINAN_EMAIL.trim();
      }
    }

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
                <p class="text-xs text-[#4b4456]">${sizeKb} KB · Siap dilampirkan ke pengajuan</p>
              </div>
            </div>
            <button type="button" id="perizinan-remove-lampiran-btn" class="nb-btn nb-btn-ghost text-xs px-3 py-1.5 min-h-[44px] shrink-0">Hapus</button>
          </div>
        `;
        const removeBtn = document.getElementById("perizinan-remove-lampiran-btn");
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
        window.PORTAL_CONFIG.STORAGE_KEYS.ZONA_PERIZINAN
      );

      if (records.length === 0) {
        localLogList.innerHTML = `
          <div class="p-4 rounded-lg bg-[#f0f3ff] border-2 border-dashed border-[#7c7388] text-sm text-[#4b4456]">
            Belum ada pengajuan perizinan yang dikirim di sesi browser ini.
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
          const attachLabel = item.attachment
            ? `<span class="inline-flex items-center gap-1 text-xs font-semibold text-[#5600b4] mt-1"><span class="material-symbols-outlined text-[15px]" aria-hidden="true">attach_file</span>${window.PortalUI.escapeHtml(item.attachment.name)}</span>`
            : "";

          return `
            <article class="p-3.5 rounded-lg bg-white border-2 border-[#140924] shadow-[3px_3px_0_#7300ed]">
              <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <span class="px-2 py-0.5 rounded bg-[#b7e44b] border border-[#000000] text-[#140924] font-display font-bold text-xs">${window.PortalUI.escapeHtml(item.organisasi)}</span>
                <span class="text-xs text-[#4b4456]">${window.PortalUI.escapeHtml(dateLabel)} · ${window.PortalUI.escapeHtml(item.urgensi)}</span>
              </div>
              <p class="font-display font-bold text-sm text-[#0a1c32] mb-1">${window.PortalUI.escapeHtml(item.namaKegiatan)}</p>
              <p class="text-xs text-[#4b4456] leading-snug">${window.PortalUI.escapeHtml(item.peruntukan)}</p>
              <div class="flex flex-wrap items-center justify-between gap-2 mt-2 text-xs text-[#4b4456]">
                <span>Pemohon: <strong>${window.PortalUI.escapeHtml(item.kontakPengaju || "-")}</strong></span>
                ${attachLabel}
              </div>
            </article>
          `;
        })
        .join("");
    }

    if (clearLocalBtn) {
      clearLocalBtn.addEventListener("click", () => {
        localStorage.removeItem(window.PORTAL_CONFIG.STORAGE_KEYS.ZONA_PERIZINAN);
        renderLocalLog();
        window.PortalUI.showToast("Riwayat pengajuan sesi lokal dibersihkan.");
      });
    }

    if (exportCsvBtn) {
      exportCsvBtn.addEventListener("click", () => {
        const records = window.SheetsClient.loadLocalRecords(
          window.PORTAL_CONFIG.STORAGE_KEYS.ZONA_PERIZINAN
        );
        if (records.length === 0) {
          window.PortalUI.showToast("Belum ada data pengajuan untuk diekspor ke CSV.", "error");
          return;
        }
        const headers = [
          "Timestamp",
          "Nama Kegiatan",
          "Organisasi / Kepanitiaan",
          "Urgensi",
          "Peruntukan",
          "Kontak Pemohon",
          "Nama Lampiran"
        ];
        const rows = records.map((r) => [
          r.timestamp,
          r.namaKegiatan,
          r.organisasi,
          r.urgensi,
          r.peruntukan,
          r.kontakPengaju || "-",
          r.attachment ? r.attachment.name : "-"
        ]);
        const csvContent = [headers, ...rows]
          .map((row) => row.map((cell) => `"${String(cell || "").replace(/"/g, '""')}"`).join(","))
          .join("\n");

        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "rekap-zona-perizinan.csv";
        link.click();
        URL.revokeObjectURL(url);
      });
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (statusBanner) statusBanner.classList.add("hidden");

      const namaKegiatan = document.getElementById("perizinan-nama")?.value.trim() || "";
      const organisasi = document.getElementById("perizinan-organisasi")?.value.trim() || "";
      const peruntukan = document.getElementById("perizinan-peruntukan")?.value.trim() || "";
      const urgensi = document.getElementById("perizinan-urgensi")?.value || "Normal";
      const kontakPengaju = document.getElementById("perizinan-kontak-pengaju")?.value.trim() || "";

      if (namaKegiatan.length < 3) {
        if (statusBanner) {
          statusBanner.className =
            "p-4 rounded-lg border-2 border-[#ba1a1a] bg-[#ffdad6] text-[#93000a] text-sm font-semibold";
          statusBanner.textContent = "Mohon isi Nama Kegiatan minimal 3 karakter.";
          statusBanner.classList.remove("hidden");
        }
        document.getElementById("perizinan-nama")?.focus();
        return;
      }

      if (organisasi.length < 2) {
        if (statusBanner) {
          statusBanner.className =
            "p-4 rounded-lg border-2 border-[#ba1a1a] bg-[#ffdad6] text-[#93000a] text-sm font-semibold";
          statusBanner.textContent = "Mohon isi nama Organisasi atau Kepanitiaan pengaju.";
          statusBanner.classList.remove("hidden");
        }
        document.getElementById("perizinan-organisasi")?.focus();
        return;
      }

      if (peruntukan.length < 10) {
        if (statusBanner) {
          statusBanner.className =
            "p-4 rounded-lg border-2 border-[#ba1a1a] bg-[#ffdad6] text-[#93000a] text-sm font-semibold";
          statusBanner.textContent = "Mohon jelaskan Peruntukan perizinan minimal 10 karakter.";
          statusBanner.classList.remove("hidden");
        }
        document.getElementById("perizinan-peruntukan")?.focus();
        return;
      }

      const origText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML =
        '<span class="material-symbols-outlined text-[18px] animate-spin" aria-hidden="true">progress_activity</span><span>Mengirim Pengajuan...</span>';

      try {
        const result = await window.SheetsClient.submitToPortal({
          sheetTarget: "ZonaPerizinan",
          storageKey: window.PORTAL_CONFIG.STORAGE_KEYS.ZONA_PERIZINAN,
          payload: {
            namaKegiatan,
            organisasi,
            peruntukan,
            urgensi,
            kontakPengaju,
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
        renderLocalLog();

        if (statusBanner) {
          statusBanner.className =
            "p-4 rounded-lg border-2 border-[#140924] bg-[#b7e44b] text-[#140924] text-sm font-semibold";
          statusBanner.textContent =
            result.mode === "sheets"
              ? "Pengajuan perizinan dan lampiran berhasil dikirim ke tim penerima BEM."
              : "Pengajuan perizinan tercatat di penyimpanan lokal sesi ini. Hubungkan URL Apps Script pada js/config.js untuk sinkronisasi otomatis ke sistem pencatatan BEM.";
          statusBanner.classList.remove("hidden");
        }
      } catch (err) {
        if (statusBanner) {
          statusBanner.className =
            "p-4 rounded-lg border-2 border-[#ba1a1a] bg-[#ffdad6] text-[#93000a] text-sm font-semibold";
          statusBanner.textContent = err.message || "Terjadi kendala saat mengirim pengajuan. Silakan coba lagi.";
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
