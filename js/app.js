// Shared shell rendering, navigation drawer, XSS escaping, and toast notifications.
(function () {
  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message, tone) {
    const existing = document.getElementById("portal-toast");
    if (existing) existing.remove();

    const toneClass =
      tone === "error"
        ? "bg-[#ffdad6] text-[#93000a] border-[#ba1a1a]"
        : tone === "lime"
        ? "bg-[#b7e44b] text-[#140924] border-[#000000]"
        : "bg-[#140924] text-[#fafafa] border-[#b7e44b]";

    const toast = document.createElement("div");
    toast.id = "portal-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.className = `fixed bottom-5 right-5 z-50 max-w-md px-4 py-3 rounded-lg border-2 shadow-[4px_4px_0_#000000] font-semibold text-sm flex items-center gap-3 ${toneClass}`;
    toast.innerHTML = `<span>${escapeHtml(message)}</span><button type="button" class="underline font-bold text-xs shrink-0" aria-label="Tutup notifikasi">Tutup</button>`;

    toast.querySelector("button").addEventListener("click", () => toast.remove());
    document.body.appendChild(toast);

    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 4500);
  }

  function renderHeader() {
    const host = document.getElementById("site-header");
    if (!host) return;

    const currentPage = document.body.dataset.page || "beranda";
    const navItems = [
      { id: "beranda", label: "Beranda", href: "index.html" },
      { id: "zona-bersuara", label: "Zona Bersuara", href: "zona-bersuara.html" },
      { id: "zona-literasi", label: "Zona Literasi", href: "zona-literasi.html" },
      { id: "zona-aman", label: "Zona Aman", href: "zona-aman.html" },
      { id: "zona-perizinan", label: "Zona Perizinan", href: "zona-perizinan.html" },
      { id: "layanan-advokasi", label: "SOP & Privasi", href: "layanan-advokasi.html" }
    ];

    const desktopLinks = navItems
      .map((item) => {
        const isActive = item.id === currentPage;
        const classes = isActive
          ? "text-[#b7e44b] border-b-2 border-[#b7e44b] pb-1"
          : "text-[#ebf1ff] hover:text-[#b7e44b]";
        return `<a href="${item.href}" ${isActive ? 'aria-current="page"' : ""} class="font-display font-bold text-sm uppercase tracking-wider whitespace-nowrap transition-colors py-2 ${classes}">${item.label}</a>`;
      })
      .join("");

    const mobileLinks = navItems
      .map((item) => {
        const isActive = item.id === currentPage;
        const classes = isActive
          ? "bg-[#b7e44b] text-[#140924]"
          : "bg-[#1a0b30] text-[#ebf1ff] hover:bg-[#5600b4]";
        return `<a href="${item.href}" ${isActive ? 'aria-current="page"' : ""} class="flex items-center justify-between min-h-[44px] px-4 py-3 rounded-lg border-2 border-[#000000] font-display font-bold text-sm uppercase tracking-wider ${classes}"><span>${item.label}</span><span class="material-symbols-outlined text-[18px]" aria-hidden="true">arrow_forward</span></a>`;
      })
      .join("");

    host.innerHTML = `
      <header class="sticky top-0 z-40 w-full bg-[#140924] border-b-2 border-[#000000]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <a href="index.html" class="flex items-center gap-3 min-h-[44px] shrink-0">
            <img src="assets/logo-kampanye.png" alt="Logo Suarakan Politeknik APP Jakarta" class="w-11 h-11 rounded-full object-cover border-2 border-[#f00fa9]" />
            <div class="flex flex-col">
              <span class="font-display font-bold text-base sm:text-lg text-white leading-none tracking-tight">Suarakan</span>
              <span class="font-display font-bold text-[11px] uppercase tracking-widest text-[#b7e44b] mt-1 leading-none">Politeknik APP Jakarta</span>
            </div>
          </a>

          <nav aria-label="Navigasi utama" class="hidden lg:flex items-center gap-5 xl:gap-6">
            ${desktopLinks}
          </nav>

          <div class="flex items-center gap-2 lg:hidden">
            <button type="button" id="mobile-menu-btn" aria-expanded="false" aria-controls="mobile-nav-drawer" class="inline-flex items-center gap-1.5 min-h-[44px] min-w-[44px] px-3 py-2 rounded-lg border-2 border-[#b7e44b] bg-[#1a0b30] text-[#b7e44b] font-display font-bold text-xs uppercase">
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">menu</span>
              <span>Menu</span>
            </button>
          </div>
        </div>

        <div id="mobile-nav-drawer" class="hidden lg:hidden bg-[#140924] border-t-2 border-[#7300ed] px-4 py-4">
          <nav aria-label="Navigasi mobile" class="flex flex-col gap-2.5 max-w-7xl mx-auto">
            ${mobileLinks}
          </nav>
        </div>
      </header>
    `;

    const menuBtn = document.getElementById("mobile-menu-btn");
    const drawer = document.getElementById("mobile-nav-drawer");
    if (menuBtn && drawer) {
      const toggleDrawer = (open) => {
        const nextState = typeof open === "boolean" ? open : drawer.classList.contains("hidden");
        drawer.classList.toggle("hidden", !nextState);
        menuBtn.setAttribute("aria-expanded", String(nextState));
      };

      menuBtn.addEventListener("click", () => toggleDrawer());
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !drawer.classList.contains("hidden")) {
          toggleDrawer(false);
          menuBtn.focus();
        }
      });
    }
  }

  function renderFooter() {
    const host = document.getElementById("site-footer");
    if (!host) return;

    host.innerHTML = `
      <footer class="w-full bg-[#10061e] text-[#ebf1ff] border-t-2 border-[#000000]">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div class="flex flex-col gap-3">
            <div class="flex items-center gap-3">
              <img src="assets/logo-kampanye.png" alt="Logo Laman Aspirasi Mahasiswa" class="w-10 h-10 rounded-full object-cover border-2 border-[#b7e44b]" />
              <div>
                <p class="font-display font-bold text-base text-white leading-tight">Laman Aspirasi Mahasiswa</p>
                <p class="text-xs text-[#b7e44b] font-semibold">Politeknik APP Jakarta</p>
              </div>
            </div>
            <p class="text-sm text-[#d4e3ff] leading-relaxed">
              Wadah terpadu Zona Bersuara, Zona Literasi kritis anti-framing, Zona Aman tolak perundungan dan pelecehan, serta Zona Perizinan kegiatan mahasiswa.
            </p>
          </div>

          <div class="flex flex-col gap-2">
            <h3 class="font-display font-bold text-sm uppercase tracking-wider text-[#b7e44b]">Laman Layanan</h3>
            <ul class="flex flex-col gap-2 text-sm">
              <li><a href="index.html" class="hover:text-[#b7e44b] underline-offset-4 hover:underline">Beranda</a></li>
              <li><a href="zona-bersuara.html" class="hover:text-[#b7e44b] underline-offset-4 hover:underline">Zona Bersuara: Pengaduan Mahasiswa</a></li>
              <li><a href="zona-literasi.html" class="hover:text-[#b7e44b] underline-offset-4 hover:underline">Zona Literasi: Literasi &amp; Anti-Framing</a></li>
              <li><a href="zona-aman.html" class="hover:text-[#b7e44b] underline-offset-4 hover:underline">Zona Aman: Tolak Perundungan &amp; Pelecehan</a></li>
              <li><a href="zona-perizinan.html" class="hover:text-[#b7e44b] underline-offset-4 hover:underline">Zona Perizinan: Pengajuan Izin Kegiatan</a></li>
              <li><a href="layanan-advokasi.html" class="hover:text-[#b7e44b] underline-offset-4 hover:underline">SOP Layanan &amp; Kebijakan Privasi</a></li>
            </ul>
          </div>

          <!-- Bagian internal tim developer & redaksi BEM (sembunyikan sebelum rilis publik resmi) -->
          <div class="flex flex-col gap-3">
            <h3 class="font-display font-bold text-sm uppercase tracking-wider text-[#f00fa9]">Pengelolaan &amp; Rujukan (Mode Developer)</h3>
            <div class="p-4 rounded-lg bg-[#1a0b30] border-2 border-[#7300ed] flex flex-col gap-2">
              <p class="text-xs text-[#d4e3ff] leading-relaxed">
                Khusus tim developer dan redaksi BEM: unggah artikel baru, tangkapan layar berita PNG, atau ubah konten Zona Literasi dan Zona Aman secara visual.
              </p>
              <a href="kelola-konten.html" class="nb-btn nb-btn-lime text-xs uppercase w-full justify-center">
                <span class="material-symbols-outlined text-[18px]" aria-hidden="true">edit_document</span>
                <span>Kelola Konten (Tim BEM)</span>
              </a>
            </div>
            <p class="text-xs text-[#d4e3ff]">
              Rujukan pencegahan kekerasan kampus mengacu pada Permendikbudristek No. 55 Tahun 2024 (PPKPT).
            </p>
          </div>
        </div>

        <div class="border-t border-[#7300ed]/40 py-4 px-4 sm:px-6 lg:px-8">
          <div class="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#d4e3ff]">
            <span>Suarakan · Laman Aspirasi Mahasiswa Politeknik APP Jakarta</span>
            <div class="flex items-center gap-4">
              <a href="layanan-advokasi.html#kebijakan-privasi" class="hover:text-[#b7e44b]">Kebijakan Privasi</a>
              <a href="layanan-advokasi.html#standar-redaksi" class="hover:text-[#b7e44b]">Standar Anti-Framing</a>
            </div>
          </div>
        </div>
      </footer>
    `;
  }

  document.addEventListener("DOMContentLoaded", () => {
    renderHeader();
    renderFooter();
  });

  window.PortalUI = {
    escapeHtml,
    showToast
  };
})();
