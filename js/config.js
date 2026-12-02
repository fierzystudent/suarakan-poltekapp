// Konfigurasi koneksi portal Suarakan ke Google Apps Script dan penyimpanan lokal browser.
window.PORTAL_CONFIG = {
  // Tempel URL Web App Google Apps Script setelah deploy (lihat PANDUAN_SETUP.md).
  // Jika kosong, formulir menyimpan data sementara secara lokal di browser.
  APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbyGR2Y7p5ghTq5ONjijwMmQNKRjP051JCq5v8EZRwmgD9_BAYN6G_2TG69eRDUOhzHX/exec",

  // Opsional: URL endpoint GET Google Apps Script jika konten artikel ingin ditarik dari Google Sheets.
  GOOGLE_SHEET_READ_URL: "",

  // Opsional: Isi kontak resmi Zona Perizinan di sini (atau ubah langsung di zona-perizinan.html).
  PERIZINAN_CP: "",
  PERIZINAN_EMAIL: "",

  // Batas aman ukuran lampiran untuk dikirim via Google Apps Script POST JSON.
  MAX_ATTACHMENT_MB: 4,

  STORAGE_KEYS: {
    ZONA_BERSUARA: "app_zona_bersuara_v1",
    ZONA_AMAN_LAPORAN: "app_zona_aman_laporan_v1",
    ZONA_PERIZINAN: "app_zona_perizinan_v1",
    CEK_FAKTA_TITIP: "app_cek_fakta_titip_v1",
    LITERASI_CUSTOM: "app_zona_literasi_custom_v1",
    ZONA_AMAN_ARTIKEL_CUSTOM: "app_zona_aman_artikel_custom_v1"
  }
};
