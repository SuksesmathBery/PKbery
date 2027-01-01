# PKbery — Platform latihan Pengetahuan Kuantitatif SNBT

Website statis untuk GitHub Pages. Biaya hosting: Rp0 menggunakan GitHub Pages. Starter ini mencakup dashboard, latihan per materi, simulasi dasar, panel pengelolaan bank soal, impor/ekspor JSON, dan kerangka login Supabase.

## Jalankan lokal
Buka `index.html` di browser atau gunakan ekstensi Live Server.

## Publikasikan gratis di GitHub Pages
1. Repository tujuan: `SuksesmathBery/PKbery`.
2. Upload seluruh isi folder ini ke root repository.
3. Buka **Settings → Pages**.
4. Pada **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/ (root)`, lalu Save.
6. Tunggu deployment selesai. Situs akan tersedia di `https://suksesmathbery.github.io/PKbery/`.

## Mengelola bank soal
- Klik **Tambah soal**, **Edit**, atau **Hapus** pada panel bank soal.
- Gunakan **Ekspor JSON** untuk mengunduh bank soal hasil perubahan.
- Ganti `data/questions.json` di repository dengan file ekspor agar semua pengunjung menerima versi terbaru.
- Impor JSON menerima array soal dengan bentuk:
  `{ "id":"pk001", "topic":"Aljabar", "level":"Menengah", "prompt":"...", "options":["...","...","...","...","..."], "answer":"A", "explanation":"..." }`
- Data panel admin pada versi starter tersimpan di localStorage browser. Ini belum merupakan CMS multi-admin dan tidak mengubah file GitHub secara otomatis.

## Login akun gratis (Supabase)
GitHub Pages tidak menyediakan backend/login database. Untuk akun dan sesi login, starter menyediakan integrasi Supabase Auth:
1. Buat project di https://supabase.com (gunakan paket Free; cek kuota dan kebijakan terbaru).
2. Di dashboard Supabase, salin Project URL dan anon/publishable key.
3. Isi `SUPABASE_URL` dan `SUPABASE_ANON_KEY` pada `js/config.js`.
4. Pada Supabase Authentication → URL Configuration, tambahkan URL GitHub Pages sebagai Site URL dan Redirect URL.
5. Aktifkan metode Email. Atur konfirmasi email sesuai kebutuhan.
6. Jangan pernah memasukkan `service_role` key ke file frontend atau repository.

**Keamanan penting:** login pada starter ini hanya membuktikan autentikasi email/password. Data progres belum disinkronkan ke akun dan panel admin belum dibatasi role. Sebelum membuka panel admin untuk publik, tambahkan otorisasi admin di sisi database (RLS) dan jangan mengandalkan menyembunyikan tombol di browser.

## Batasan starter
- Simulasi saat ini memakai maksimal 20 soal yang diacak dari bank soal, timer contoh 30 menit, dan navigasi soal. Ini belum diklaim identik dengan format resmi SNBT 2027.
- Waktu dan jumlah soal perlu disesuaikan setelah spesifikasi resmi subtes yang dipilih dipastikan.
- Soal contoh hanya untuk demonstrasi fungsi; periksa dan kurasi seluruh kunci/pembahasan sebelum dipakai peserta.
- Rumus/diagram kompleks dan aksesibilitas lanjutan perlu pengembangan berikutnya.
