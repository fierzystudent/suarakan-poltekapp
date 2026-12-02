// Visual content builder for BEM developers/writers to add PNG screenshots and articles to data/*.js or local preview.
(function () {
  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("content-builder-form");
    if (!form) return;

    const targetSelect = document.getElementById("builder-target");
    const literasiOnlyFields = document.getElementById("literasi-only-fields");
    const zonaAmanOnlyFields = document.getElementById("zonaaman-only-fields");
    const pngInput = document.getElementById("builder-png-input");
    const imagePathInput = document.getElementById("builder-image-path");
    const pngPreview = document.getElementById("builder-png-preview");
    const livePreviewBox = document.getElementById("builder-live-preview");
    const codeOutput = document.getElementById("builder-code-output");
    const saveLocalBtn = document.getElementById("save-local-preview-btn");
    const downloadJsBtn = document.getElementById("download-data-js-btn");
    const copyJsonBtn = document.getElementById("copy-json-btn");
    const customListHost = document.getElementById("custom-saved-list");
    const clearCustomBtn = document.getElementById("clear-custom-btn");

    let uploadedImageDataUrl = "";

    const urlParams = new URLSearchParams(window.location.search);
    const paramTarget = urlParams.get("target");
    if ((paramTarget === "zona-aman" || paramTarget === "ruang-aman") && targetSelect) {
      targetSelect.value = "zona-aman";
    }

    function syncTargetFields() {
      const isLiterasi = targetSelect.value === "literasi";
      literasiOnlyFields.classList.toggle("hidden", !isLiterasi);
      zonaAmanOnlyFields.classList.toggle("hidden", isLiterasi);
      renderLivePreview();
      renderCustomList();
    }

    function compressImageIfLarge(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const rawUrl = String(reader.result || "");
          if (file.size <= 350 * 1024) {
            resolve(rawUrl);
            return;
          }
          const img = new Image();
          img.onload = () => {
            const maxW = 1100;
            const scale = img.width > maxW ? maxW / img.width : 1;
            const canvas = document.createElement("canvas");
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL("image/png"));
          };
          img.onerror = () => resolve(rawUrl);
          img.src = rawUrl;
        };
        reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
        reader.readAsDataURL(file);
      });
    }

    if (pngInput) {
      pngInput.addEventListener("change", async () => {
        const file = pngInput.files && pngInput.files[0];
        if (!file) {
          uploadedImageDataUrl = "";
          pngPreview.classList.add("hidden");
          renderLivePreview();
          return;
        }
        uploadedImageDataUrl = await compressImageIfLarge(file);
        if (imagePathInput && !imagePathInput.value.trim()) {
          const cleanName = file.name.toLowerCase().replace(/[^a-z0-9._-]/g, "-");
          imagePathInput.value = `assets/literasi/${cleanName}`;
        }
        pngPreview.src = uploadedImageDataUrl;
        pngPreview.classList.remove("hidden");
        renderLivePreview();
      });
    }

    function buildEntryObject(preferFilePath) {
      const isLiterasi = targetSelect.value === "literasi";
      const title = document.getElementById("builder-title")?.value.trim() || "Judul Artikel Baru";
      const date =
        document.getElementById("builder-date")?.value.trim() ||
        new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
      const pathVal = imagePathInput?.value.trim() || "";
      const resolvedImage = preferFilePath && pathVal ? pathVal : uploadedImageDataUrl || pathVal;
      const slugBase = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 32);
      const id = `${slugBase || "artikel"}-${Date.now().toString().slice(-4)}`;

      if (isLiterasi) {
        const category = document.getElementById("builder-lit-category")?.value || "Bedah Framing";
        const statusLabel = document.getElementById("builder-lit-status")?.value || "Terverifikasi";
        const statusToneMap = {
          Terverifikasi: "lime",
          "Kajian Data": "lime",
          "Framing Sepihak": "magenta",
          "Perlu Klarifikasi": "error",
          Misinformasi: "error"
        };
        const narasiBeredar = document.getElementById("builder-narasi")?.value.trim() || "";
        const temuanFakta = document.getElementById("builder-fakta")?.value.trim() || "";
        const caption = document.getElementById("builder-caption")?.value.trim() || "";
        const poinRaw = document.getElementById("builder-poin")?.value || "";
        const poinVerifikasi = poinRaw
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
        const sumberLabel = document.getElementById("builder-sumber-label")?.value.trim() || "";
        const sumberUrl = document.getElementById("builder-sumber-url")?.value.trim() || "#";

        return {
          id,
          isSample: false,
          category,
          statusLabel,
          statusTone: statusToneMap[statusLabel] || "violet",
          date,
          readTime: "4 Menit Baca",
          title,
          screenshotUrl: resolvedImage,
          screenshotCaption: caption,
          narasiBeredar,
          temuanFakta,
          poinVerifikasi,
          sumberRujukan: sumberLabel ? [{ label: sumberLabel, url: sumberUrl }] : []
        };
      }

      const raCategory = document.getElementById("builder-ra-category")?.value || "Tolak Perundungan";
      const raBody = document.getElementById("builder-ra-body")?.value.trim() || "";
      return {
        id,
        category: raCategory,
        date,
        title,
        screenshotUrl: resolvedImage,
        summary: raBody.slice(0, 160),
        body: raBody
      };
    }

    function renderLivePreview() {
      const entry = buildEntryObject(false);
      const esc = window.PortalUI.escapeHtml;
      const isLiterasi = targetSelect.value === "literasi";

      if (codeOutput) {
        codeOutput.value = JSON.stringify(buildEntryObject(true), null, 2);
      }

      if (!livePreviewBox) return;
      const imgHtml = entry.screenshotUrl
        ? `<img src="${esc(entry.screenshotUrl)}" alt="${esc(entry.title)}" class="w-full h-44 object-cover border-b-2 border-[#140924] bg-[#f0f3ff]" />`
        : `<div class="w-full h-32 bg-[#e6eeff] border-b-2 border-[#140924] flex items-center justify-center text-xs text-[#4b4456] font-semibold">Belum ada tangkapan layar PNG dipilih</div>`;

      if (isLiterasi) {
        livePreviewBox.innerHTML = `
          <article class="nb-card overflow-hidden">
            ${imgHtml}
            <div class="p-4 flex flex-col gap-2.5">
              <div class="flex items-center justify-between text-xs">
                <span class="px-2 py-0.5 rounded bg-[#b7e44b] border border-[#000000] font-bold text-[#140924] uppercase">${esc(entry.statusLabel)}</span>
                <span class="font-semibold text-[#4b4456]">${esc(entry.category)} · ${esc(entry.date)}</span>
              </div>
              <h3 class="font-display font-bold text-lg text-[#0a1c32]">${esc(entry.title)}</h3>
              <div class="p-2.5 rounded bg-[#ffd8e8]/55 border border-[#b0007b]/50 text-xs">
                <strong class="block text-[#8a005f] uppercase mb-0.5">Narasi / Framing Beredar</strong>
                <span>${esc(entry.narasiBeredar || "Isi narasi beredar di form sebelah kiri...")}</span>
              </div>
              <div class="p-2.5 rounded bg-[#f0f3ff] border border-[#5600b4]/40 text-xs">
                <strong class="block text-[#5600b4] uppercase mb-0.5">Temuan Uji Fakta</strong>
                <span>${esc(entry.temuanFakta || "Isi temuan uji fakta dan keterangan lanjutan...")}</span>
              </div>
            </div>
          </article>
        `;
      } else {
        livePreviewBox.innerHTML = `
          <article class="nb-card overflow-hidden">
            ${imgHtml}
            <div class="p-4 flex flex-col gap-2">
              <span class="w-fit px-2 py-0.5 rounded bg-[#b7e44b] border border-[#000000] font-bold text-xs text-[#140924] uppercase">${esc(entry.category)}</span>
              <h3 class="font-display font-bold text-lg text-[#0a1c32]">${esc(entry.title)}</h3>
              <p class="text-sm text-[#4b4456]">${esc(entry.body || "Isi materi artikel Zona Aman di form sebelah kiri...")}</p>
            </div>
          </article>
        `;
      }
    }

    function getStorageKey() {
      return targetSelect.value === "literasi"
        ? window.PORTAL_CONFIG.STORAGE_KEYS.LITERASI_CUSTOM
        : window.PORTAL_CONFIG.STORAGE_KEYS.ZONA_AMAN_ARTIKEL_CUSTOM;
    }

    function renderCustomList() {
      if (!customListHost) return;
      const key = getStorageKey();
      let items = [];
      try {
        items = JSON.parse(localStorage.getItem(key) || "[]");
      } catch (e) {
        items = [];
      }

      if (items.length === 0) {
        customListHost.innerHTML = `<p class="text-sm text-[#4b4456]">Belum ada artikel tambahan yang disimpan di browser ini untuk target yang dipilih.</p>`;
        return;
      }

      const esc = window.PortalUI.escapeHtml;
      customListHost.innerHTML = items
        .map(
          (item, idx) => `
            <div class="flex items-center justify-between gap-3 p-3 rounded-lg bg-white border-2 border-[#140924]">
              <div class="min-w-0">
                <p class="font-bold text-sm text-[#0a1c32] truncate">${esc(item.title)}</p>
                <p class="text-xs text-[#4b4456]">${esc(item.category)} · ${esc(item.date)}</p>
              </div>
              <button type="button" data-delete-custom="${idx}" class="nb-btn nb-btn-ghost text-xs px-3 py-1.5 shrink-0">Hapus</button>
            </div>
          `
        )
        .join("");

      customListHost.querySelectorAll("[data-delete-custom]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.deleteCustom);
          items.splice(idx, 1);
          localStorage.setItem(key, JSON.stringify(items));
          renderCustomList();
          window.PortalUI.showToast("Artikel dihapus dari pratinjau lokal.");
        });
      });
    }

    form.addEventListener("input", renderLivePreview);
    if (targetSelect) targetSelect.addEventListener("change", syncTargetFields);

    if (saveLocalBtn) {
      saveLocalBtn.addEventListener("click", () => {
        const title = document.getElementById("builder-title")?.value.trim() || "";
        if (!title) {
          window.PortalUI.showToast("Isi judul artikel terlebih dahulu.", "error");
          document.getElementById("builder-title")?.focus();
          return;
        }
        const entry = buildEntryObject(false);
        const key = getStorageKey();
        const existing = JSON.parse(localStorage.getItem(key) || "[]");
        localStorage.setItem(key, JSON.stringify([entry, ...existing]));
        renderCustomList();
        const dest = targetSelect.value === "literasi" ? "zona-literasi.html" : "zona-aman.html";
        window.PortalUI.showToast(`Artikel tersimpan di pratinjau lokal! Buka ${dest} untuk melihat hasilnya.`, "lime");
      });
    }

    if (downloadJsBtn) {
      downloadJsBtn.addEventListener("click", () => {
        const isLiterasi = targetSelect.value === "literasi";
        const newEntry = buildEntryObject(true);
        const title = document.getElementById("builder-title")?.value.trim() || "";
        const baseList = isLiterasi ? window.LITERASI_ARTICLES || [] : window.ZONA_AMAN_ARTICLES || [];
        const customList = JSON.parse(localStorage.getItem(getStorageKey()) || "[]");
        const alreadyInCustom =
          title &&
          customList.some(
            (item) => item.title === newEntry.title && item.category === newEntry.category
          );
        const combined =
          title && !alreadyInCustom
            ? [newEntry, ...customList, ...baseList]
            : [...customList, ...baseList];
        const varName = isLiterasi ? "window.LITERASI_ARTICLES" : "window.ZONA_AMAN_ARTICLES";
        const fileName = isLiterasi ? "zona-literasi.js" : "zona-aman.js";
        const fileBody = `// File data otomatis dari Kelola Konten Portal Suarakan BEM APP\n${varName} = ${JSON.stringify(combined, null, 2)};\n`;

        const blob = new Blob([fileBody], { type: "application/javascript;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(url);
        window.PortalUI.showToast(`File ${fileName} berhasil diunduh. Ganti file di folder data/${fileName}!`, "lime");
      });
    }

    if (copyJsonBtn && codeOutput) {
      copyJsonBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(codeOutput.value);
          window.PortalUI.showToast("Kode JSON artikel berhasil disalin.", "lime");
        } catch (err) {
          codeOutput.select();
          window.PortalUI.showToast("Silakan tekan Ctrl+C pada kotak kode JSON.");
        }
      });
    }

    if (clearCustomBtn) {
      clearCustomBtn.addEventListener("click", () => {
        localStorage.removeItem(getStorageKey());
        renderCustomList();
        window.PortalUI.showToast("Semua artikel pratinjau lokal dibersihkan.");
      });
    }

    syncTargetFields();
  });
})();
