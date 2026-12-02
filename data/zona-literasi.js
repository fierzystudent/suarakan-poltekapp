// Daftar artikel Zona Literasi.
// Cara tercepat menambah artikel baru: gunakan halaman kelola-konten.html,
// atau tambahkan objek baru di bagian paling atas array di bawah ini.

window.LITERASI_ARTICLES = [
  {
    id: "contoh-framing-medsos-01",
    isSample: true,
    category: "Bedah Framing",
    statusLabel: "Framing Sepihak",
    statusTone: "magenta",
    date: "24 Nov 2026",
    readTime: "4 Menit Baca",
    title: "Bedah Framing: Memilah Fakta di Balik Narasi Potongan Klip & Kampanye Simbolik di Medsos",
    screenshotUrl: "assets/literasi/contoh-framing-medsos.png",
    screenshotCaption: "Ilustrasi tangkapan layar unggahan media sosial dengan potongan narasi tanpa konteks sumber utuh.",
    narasiBeredar:
      "Beredar unggahan video singkat dan narasi teks yang menuduh sebuah gerakan simbolik sebagai ajakan negatif tertentu, disertai tangkapan layar komentar yang memancing emosi publik mahasiswa tanpa menyertakan konteks acara maupun pernyataan lengkap.",
    temuanFakta:
      "Tim kajian membandingkan potongan klip yang beredar dengan rekaman utuh dan pernyataan resmi pihak terkait. Potongan kalimat diambil di luar konteks pembahasan utama, dan klaim tambahan pada caption tidak didukung data primer atau dokumen tertulis mana pun.",
    poinVerifikasi: [
      "Periksa sumber video atau tulisan secara utuh sebelum membagikan ulang tangkapan layar.",
      "Bandingkan minimal dua sumber primer independen untuk mendeteksi pemelintiran kalimat.",
      "Pisahkan fakta kejadian dari opini atau framing emosional yang ditambahkan pengunggah ulang."
    ],
    sumberRujukan: [
      { label: "Standar Sumber Primer Redaksi", url: "layanan-advokasi.html#standar-redaksi" }
    ]
  },
  {
    id: "contoh-cekfakta-kampus-02",
    isSample: true,
    category: "Cek Fakta Kampus",
    statusLabel: "Perlu Klarifikasi",
    statusTone: "error",
    date: "22 Nov 2026",
    readTime: "3 Menit Baca",
    title: "Cek Fakta: Klarifikasi Pesan Berantai Pembatasan Jam Layanan Kegiatan Mahasiswa",
    screenshotUrl: "assets/literasi/contoh-cekfakta-kampus.png",
    screenshotCaption: "Ilustrasi tangkapan layar pesan berantai grup WhatsApp mengenai jam tutup aktivitas kemahasiswaan.",
    narasiBeredar:
      "Pesan berantai di grup mahasiswa menyebut seluruh aktivitas organisasi mahasiswa dan penggunaan fasilitas kampus ditutup mendadak pada sore hari tanpa pengecualian.",
    temuanFakta:
      "Pesan berantai tersebut memelintir jadwal pemeliharaan rutin ruang tertentu menjadi larangan menyeluruh. Pengajuan kegiatan organisasi tetap mengacu pada prosedur perizinan resmi kemahasiswaan sesuai jam operasional yang berlaku.",
    poinVerifikasi: [
      "Cek nomor surat edaran resmi dan tanggal terbit sebelum mempercayai pesan terusan tanpa pengirim jelas.",
      "Konfirmasi langsung ke pengelola kemahasiswaan atau ajukan izin kegiatan lewat Zona Perizinan."
    ],
    sumberRujukan: [
      { label: "Alur Konfirmasi & SOP Advokasi", url: "layanan-advokasi.html#sop-advokasi" },
      { label: "Ajukan di Zona Perizinan", url: "zona-perizinan.html" }
    ]
  },
  {
    id: "contoh-kajian-disabilitas-03",
    isSample: true,
    category: "Kajian Kebijakan",
    statusLabel: "Kajian Data",
    statusTone: "lime",
    date: "20 Nov 2026",
    readTime: "5 Menit Baca",
    title: "Kajian Layanan Kampus Inklusif: Panduan Hak Aksesibilitas & Layanan Disabilitas",
    screenshotUrl: "assets/literasi/contoh-kajian-disabilitas.png",
    screenshotCaption: "Ilustrasi ringkasan visual pedoman aksesibilitas dan layanan disabilitas mahasiswa di kampus.",
    narasiBeredar:
      "Sebagian mahasiswa masih mengira keterbatasan fasilitas aksesibilitas maupun kebutuhan pendampingan disabilitas tidak memiliki jalur pengaduan resmi yang terstruktur.",
    temuanFakta:
      "Kajian pedoman layanan kampus inklusif merangkum hak memperoleh akses fasilitas ramah disabilitas, akomodasi yang layak selama berkegiatan di kampus, serta saluran advokasi resmi agar kebutuhan penyandang disabilitas ditangani secara adil dan terukur.",
    poinVerifikasi: [
      "Catat kendala fisik fasilitas atau kebutuhan aksesibilitas yang dihadapi di lingkungan kampus.",
      "Sampaikan usulan perbaikan atau keluhan melalui kategori Layanan Disabilitas di Zona Bersuara."
    ],
    sumberRujukan: [
      { label: "Sampaikan di Zona Bersuara", url: "zona-bersuara.html" }
    ]
  }
];
