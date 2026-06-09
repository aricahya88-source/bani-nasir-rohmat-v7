# Fitur V6 - Bani Nasir & Rohmat

Versi 6 berfokus pada branding aplikasi, penghematan storage, dan kenyamanan tampilan.

## Perubahan utama

1. Nama aplikasi diubah menjadi **Bani Nasir & Rohmat**.
2. Ikon aplikasi diubah menjadi ikon inisial **NR**.
3. Ditambahkan tombol mode gelap/terang pada halaman login, undangan, dan area aplikasi setelah login.
4. Kalimat keterangan warna pada dashboard dihapus.
5. Pembatasan unggahan file ditambahkan pada server action:
   - Foto profil maksimal 100 KB.
   - Gambar pada arsip dokumen maksimal 100 KB.
   - Dokumen non-gambar maksimal 200 KB.
6. Pesan validasi ukuran file ditampilkan pada halaman terkait bila unggahan ditolak.

## Catatan teknis

- Foto profil divalidasi di `app/actions/people.ts`.
- Unggahan arsip divalidasi di `app/actions/documents.ts`.
- Toggle tema diletakkan di `components/ThemeToggle.tsx`.
- Variabel warna mode gelap ditambahkan di `app/globals.css`.
- Manifest dan ikon aplikasi diperbarui di folder `public`.
