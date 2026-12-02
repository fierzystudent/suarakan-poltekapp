// Client submission helper supporting Google Apps Script Web App or Local Storage fallback.
(function () {
  function isSheetsConnected() {
    const cfg = window.PORTAL_CONFIG || {};
    return Boolean(cfg.APPS_SCRIPT_URL && cfg.APPS_SCRIPT_URL.trim().length > 0);
  }

  function readFileAsAttachment(file) {
    return new Promise((resolve, reject) => {
      if (!file) {
        resolve(null);
        return;
      }
      const maxMb = (window.PORTAL_CONFIG && window.PORTAL_CONFIG.MAX_ATTACHMENT_MB) || 4;
      if (file.size > maxMb * 1024 * 1024) {
        reject(new Error(`Ukuran lampiran melebihi batas ${maxMb} MB agar dapat diproses.`));
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || "");
        const commaIndex = dataUrl.indexOf(",");
        const base64 = commaIndex >= 0 ? dataUrl.slice(commaIndex + 1) : "";
        resolve({
          name: file.name,
          mimeType: file.type || "application/octet-stream",
          sizeBytes: file.size,
          base64,
          previewDataUrl: file.type && file.type.startsWith("image/") ? dataUrl : ""
        });
      };
      reader.onerror = () => reject(new Error("Gagal membaca file lampiran."));
      reader.readAsDataURL(file);
    });
  }

  function saveLocalRecord(storageKey, record) {
    try {
      const existing = JSON.parse(localStorage.getItem(storageKey) || "[]");
      // Strip raw base64 before storing in localStorage so browser quota stays safe.
      const cleanRecord = Object.assign({}, record);
      if (cleanRecord.attachment) {
        cleanRecord.attachment = {
          name: cleanRecord.attachment.name,
          mimeType: cleanRecord.attachment.mimeType,
          sizeBytes: cleanRecord.attachment.sizeBytes
        };
      }
      const next = [cleanRecord, ...existing].slice(0, 20);
      localStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    } catch (error) {
      return [];
    }
  }

  function loadLocalRecords(storageKey) {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || "[]");
    } catch (error) {
      return [];
    }
  }

  async function submitToPortal({ sheetTarget, storageKey, payload }) {
    const timestamp = new Date().toISOString();
    const record = Object.assign({ timestamp, sheetTarget }, payload);

    if (!isSheetsConnected()) {
      const records = saveLocalRecord(storageKey, record);
      return { ok: true, mode: "local", record, records };
    }

    const endpoint = window.PORTAL_CONFIG.APPS_SCRIPT_URL.trim();
    // Send text/plain so Google Apps Script receives POST without triggering an OPTIONS preflight.
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(record)
    });

    if (!response.ok) {
      throw new Error(`Gagal mengirim ke sistem pencatatan (HTTP ${response.status}).`);
    }

    let serverData = {};
    try {
      serverData = await response.json();
    } catch (e) {
      serverData = { ok: true };
    }

    if (serverData.ok === false) {
      throw new Error(serverData.error || "Apps Script menolak payload.");
    }

    const records = saveLocalRecord(storageKey, record);
    return { ok: true, mode: "sheets", record, serverData, records };
  }

  async function fetchRemoteArticles(tabName) {
    const cfg = window.PORTAL_CONFIG || {};
    if (!cfg.GOOGLE_SHEET_READ_URL || !cfg.GOOGLE_SHEET_READ_URL.trim()) {
      return [];
    }
    try {
      const url = new URL(cfg.GOOGLE_SHEET_READ_URL.trim());
      url.searchParams.set("tab", tabName);
      const res = await fetch(url.toString());
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data.items) ? data.items : [];
    } catch (error) {
      return [];
    }
  }

  window.SheetsClient = {
    isSheetsConnected,
    readFileAsAttachment,
    submitToPortal,
    loadLocalRecords,
    fetchRemoteArticles
  };
})();
