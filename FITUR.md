# Fitur yang sudah disiapkan

## Fitur inti

1. Login pengguna dengan session cookie.
2. Role pengguna:
   - Super Admin
   - Admin Cabang
   - Editor
   - Verifikator
   - Anggota
3. Dashboard ringkasan:
   - jumlah anggota
   - jumlah cabang
   - jumlah arsip
   - jumlah usulan koreksi pending
4. Data anggota keluarga:
   - nama lengkap
   - nama panggilan
   - nama Arab/ejaan lain
   - jenis kelamin
   - status hidup
   - tanggal/tempat lahir
   - tanggal/tempat wafat
   - domisili
   - kontak
   - pekerjaan
   - pendidikan
   - biografi
   - catatan sumber
5. Cabang keluarga.
6. Relasi nasab:
   - ayah
   - ibu
   - pasangan
   - anak
   - anak angkat
   - wali
7. Status verifikasi data:
   - draft
   - menunggu review
   - terverifikasi
   - ditolak
   - perlu revisi
8. Pohon keluarga sederhana berbasis relasi ayah/ibu.
9. Pengajuan koreksi data oleh anggota.
10. Review koreksi oleh verifikator/admin.
11. Upload arsip dokumen/foto melalui Vercel Blob.
12. Audit log perubahan penting.
13. PWA dasar, sehingga bisa ditambahkan ke layar utama HP.
14. Tampilan responsif untuk HP.

## Fitur yang sebaiknya dikembangkan setelah MVP

1. Manajemen user lengkap dari dashboard.
2. Undangan anggota melalui email/WhatsApp.
3. Reset password.
4. Hak akses dokumen sensitif.
5. Ekspor PDF/Excel.
6. Pohon keluarga visual dengan zoom/pan.
7. Filter pohon per cabang/generasi.
8. Import data dari Excel.
9. Backup terjadwal.
10. Kalender acara bani.
11. Peta sebaran keluarga.


## Update Mobile Navigation & Foto Profil
- Navigasi utama dipindahkan menjadi menu bawah tetap agar nyaman digunakan dari HP.
- Tombol plus di tengah menu bawah mengarah ke halaman tambah anggota keluarga.
- Form tambah anggota mendukung upload foto profil JPG, PNG, dan WebP.
- Foto profil disimpan sebagai file publik di Vercel Blob, sedangkan URL-nya tersimpan di kolom `Person.profilePhotoUrl` pada database.
- Foto profil juga otomatis dicatat sebagai arsip `Document` jenis `PHOTO` agar tetap terlacak dalam arsip keluarga.
