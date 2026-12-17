# GambutLab — Simulator “Bagaimana Jika”

UAS Sistem Informasi Kehutanan · Konsep 2 · Teknologi Rekayasa Perangkat Lunak, Politeknik Pertanian Negeri Samarinda

GambutLab membantu perencana dan mahasiswa mengeksplorasi pengaruh muka air tanah dan hujan terhadap risiko kebakaran gambut. Contoh awal memakai pengamatan hari ke-192 di Sabangau, Kalimantan Tengah. Aplikasi edukatif ini bukan alat peringatan resmi.

## Menjalankan di VS Code

1. Ekstrak ZIP dan buka folder **sabangau** melalui File → Open Folder. Pastikan index.html dan README.md terlihat langsung.
2. Di Extensions, pasang **Live Server** dari Ritwick Dey. Klik kanan index.html → **Open with Live Server**.
3. Alternatif bila Python sudah terpasang, jalankan `python -m http.server 8080` atau `py -m http.server 8080` di terminal folder proyek. Buka http://localhost:8080/.
4. Gunakan HTTP agar fetch dapat membaca CSV. Membuka file HTML langsung melalui file:// dapat diblokir browser.

Semua aset disertakan. HTML, CSS, dan JavaScript berjalan di browser tanpa npm, proses build, database, login, atau API eksternal.

## Ringkasan hasil UAS

**Data.** Terdapat 192 hari × 4 variabel. Dari 768 nilai, 10 kosong. Muka air tanah (WT), kelembapan tanah dan hujan kosong pada hari 114–116. Suhu kosong pada hari 145. Nomor hari dipertahankan karena tanggal tidak disediakan.

**Imputasi dan evaluasi.** Interpolasi linier membagi perubahan antara pengamatan pengapit sesuai jarak waktu. Rata-rata bergerak terpusat memakai nilai tersedia dalam rentang tiga hari di setiap sisi. Pengujian awal menyembunyikan 19 nilai diketahui per variabel dengan Fisher–Yates, benih 2026 ditambah indeks kolom mulai dari nol. Dua metode diuji pada titik yang sama. RMSE = √(Σ(prediksi − asli)² / 19). Nilai kosong alami tidak masuk perhitungan galat. RMSE dipilih karena ada banyak nilai hujan nol yang membuat MAPE tidak terdefinisi.

| Variabel | RMSE linier | RMSE rata-rata bergerak | Galat terkecil |
|---|---:|---:|---|
| Suhu (°C) | 1,73207 | 1,46555 | Rata-rata bergerak |
| Muka air tanah (m) | 0,02332 | 0,03766 | Linier |
| Kelembapan tanah (poin persentase) | 1,90244 | 3,05092 | Linier |
| Curah hujan (skala CSV) | 0,01387 | 0,01156 | Rata-rata bergerak |

**Kesimpulan.** Untuk WT sebagai variabel utama, interpolasi linier memberi RMSE sekitar 2,33 cm dibandingkan 3,77 cm. Metode terbaik bergantung pada variabel dan sampel. Tombol Acak ulang memilih sampel baru. Muat ulang halaman untuk mengembalikan uji awal.

**Proyeksi.** Regresi linier tujuh hari terakhir menangkap tren lokal dan mengurangi pengaruh satu pengamatan. Perkiraan WT hari 193–196 berturut-turut adalah −1,044005, −1,043849, −1,043693, dan −1,043537 m. Keempatnya masuk kelas dasar Ekstrem. Hujan mendatang tidak diketahui.

| Kelas dasar | WT dalam meter | Rekomendasi |
|---|---|---|
| Rendah | WT > −0,4 | Pantau secara rutin |
| Sedang | −0,6 < WT ≤ −0,4 | Periksa saluran air |
| Tinggi | −0,8 < WT ≤ −0,6 | Tingkatkan patroli dan siapkan peralatan |
| Ekstrem | WT ≤ −0,8 | Periksa lokasi dan siagakan tim pemadam |

Hujan ≥ 0,02 menurunkan satu kelas sampai batas Rendah. Ambang −0,4 m mengikuti soal yang merujuk PP No. 57 Tahun 2016. Dua ambang tambahan dan koreksi hujan adalah asumsi pembelajaran. Perubahan kelas tidak mengubah status WT terhadap ambang kritis.

**Keterbatasan.** CSV tidak menyatakan satuan hujan, sehingga skala asli dipakai. °C dan persen diasumsikan untuk suhu dan kelembapan. Pengujian acak tunggal tidak menjamin akurasi pada celah panjang. Proyeksi mengasumsikan tren tetap. Klasifikasi belum divalidasi dengan kejadian kebakaran, tidak mencakup angin atau sumber api, dan bukan PFVI lengkap.

## Tangkapan layar

![Simulator desktop](docs/desktop.png)

![Analisis data](docs/analisis.png)

[Tampilan ponsel](docs/ponsel.png)

## Panduan kode dan demonstrasi

- **index.html** memuat empat tampilan. **style.css** mengatur tata letak responsif. **app.js** menghubungkan navigasi, slider, grafik, evaluasi dan unduhan dengan fungsi hitung di **model.js**.
- **W1–W2** — Buka Data & Analisis. parseCSV membaca angka desimal berkoma di dalam tanda kutip. fill mengisi salinan deret. Pilih WT dan centang Hanya hari dengan data hilang. Bandingkan hasil kedua metode di hari 114–116. Garis hijau terputus pada celah dan titik jingga menunjukkan estimasi. Untuk hari 114, linier memakai WT hari 113 ditambah seperempat selisih WT hari 117 dan 113.
- **W3** — evaluate menyembunyikan sebagian data asli sebelum memanggil fill. Klik Acak ulang dan jelaskan mengapa peringkat bisa berubah.
- **W4** — project memakai x = 0 sampai 6 dengan rata-rata 3. Kemiringan adalah jumlah (x−3)(y−rata-rata y) dibagi 28, yaitu jumlah kuadrat (x−3). Masukkan x = 7 sampai 10 ke persamaan garis. Lihat hasilnya di Proyeksi.
- **W5** — Di Simulator, geser WT ke sekitar −0,70 m dengan hujan nol. Kelas Tinggi berubah menjadi Sedang ketika hujan mencapai 0,02. Coba WT −0,9 m dan −0,2 m tanpa hujan untuk melihat dua kelas lainnya. risk menentukan kelas dan simulate memperbarui antarmuka. Atur ulang mengembalikan acuan hari 192 sesuai presisi slider.
- **W6** — Buka Metodologi untuk meninjau aturan, asumsi, dan keterbatasan.
- **Tambahan** — Unduh CSV mengekspor seluruh 192 hari dengan kolom asli, hasil metode terpilih dan kelas risiko. File ekspor memakai pemisah koma dan desimal titik. Filter hanya memengaruhi tabel.

## GitHub dan Vercel Hobby

1. Masuk github.com, pilih New repository, beri nama gambutlab-sabangau, pilih Public dan buat repositori kosong.
2. Pilih uploading an existing file. Seret semua **isi** folder sabangau termasuk folder assets, docs dan data. Commit changes. Pastikan index.html berada di akar repositori. Pastikan gambar README tampil.
3. Masuk vercel.com dengan GitHub. Pilih Add New → Project, lalu Import repositori tadi di akun Hobby.
4. Gunakan Framework Preset **Other**, Root Directory **./**, tanpa perintah build atau instalasi. Biarkan direktori keluaran bawaan untuk situs statis di akar. Klik Deploy.
5. Salin URL produksi berakhiran .vercel.app dan URL repositori publik. Buka keduanya di jendela samaran tanpa login. Periksa grafik, slider dan unduhan. Jika diminta login, cek URL produksi dan pengaturan Deployment Protection.
6. Ikuti ketentuan pengumpulan di EdLink. Ringkasan dan tangkapan layar sudah tersedia dalam README. Hindari memasukkan kunci akses atau data pribadi ke repositori publik.

## Sumber dan pustaka

- Soal UAS Sistem Informasi Kehutanan dan data asli sabangau_sample.csv dari dosen, Politani Samarinda.
- PP No. 57 Tahun 2016, ambang WT sesuai acuan soal.
- Syam’ani (2025), *Pemrosesan Citra Penginderaan Jauh Berbasis Python dan Google Earth Engine*, Vol. 1, ULM Press, Bab III.D dan III.H, sesuai modul yang dirujuk soal.
- [Mahdiyasa dkk. (2025), Ecological Informatics](https://doi.org/10.1016/j.ecoinf.2025.103532) dan [peatfr](https://github.com/mellygsln/peatfr), acuan alur keilmuan dalam soal.
- [Chart.js 4.4.7](https://www.chartjs.org/) untuk grafik, MIT, lihat assets/LICENSE-chart.md.
- [Plus Jakarta Sans](https://github.com/google/fonts/tree/main/ofl/plusjakartasans), SIL OFL, lihat assets/OFL.txt.
- Ilustrasi hutan dibuat secara prosedural dengan Canvas dan ikon digambar dengan SVG. Kode, desain, dokumentasi dan pengujian disusun dengan bantuan OpenAI Codex.
