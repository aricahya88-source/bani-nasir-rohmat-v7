# Fitur V4 - Administrasi, Pencarian, Ekspor, Pohon Zoom, dan Dokumen Sensitif

## Ringkasan fitur baru

1. **Manajemen user dari UI**
   - Halaman: `/users`
   - Akses: `SUPER_ADMIN`
   - Fitur: tambah user, ubah nama, role, cabang, status aktif/nonaktif.

2. **Reset password**
   - Halaman: `/users`
   - Akses: `SUPER_ADMIN`
   - Admin dapat mengisi password baru minimal 8 karakter tanpa membuka database.

3. **Undangan anggota**
   - Halaman admin: `/users`
   - Halaman aktivasi: `/invite/[token]`
   - Sistem membuat link undangan 14 hari. Link dikirim manual melalui WhatsApp/email.
   - Tambahkan `NEXT_PUBLIC_APP_URL` di environment agar link undangan menjadi URL absolut saat deploy.

4. **Pencarian lanjutan anggota**
   - Halaman: `/people`
   - Filter: kata kunci, generasi, wilayah/domisili, cabang.
   - Database menambah kolom `Person.generation`.

5. **Ekspor PDF dan Excel**
   - Halaman: `/people`
   - Tombol ekspor mengikuti filter aktif.
   - Endpoint:
     - `/api/exports/people/pdf`
     - `/api/exports/people/excel`
   - Ekspor Excel memakai format `.xls` berbasis HTML table agar ringan tanpa dependency tambahan.

6. **Pohon keluarga zoom/pan**
   - Halaman: `/tree`
   - Mendukung zoom in/out, reset, dan pan/geser pada area pohon.
   - Menampilkan foto profil, generasi, dan cabang bila tersedia.

7. **Pembatasan dokumen sensitif**
   - Halaman: `/documents`
   - Kolom baru:
     - `Document.isSensitive`
     - `Document.visibility`
   - Level akses:
     - `MEMBERS`: semua user login.
     - `ADMIN_ONLY`: super admin dan admin cabang.
     - `SUPER_ADMIN_ONLY`: super admin saja.

## Migrasi database

Untuk database lama yang sudah memakai V3, jalankan:

```bash
npx prisma migrate deploy
```

Untuk development lokal:

```bash
npx prisma migrate dev
```

## Environment variable tambahan

```env
NEXT_PUBLIC_APP_URL="https://domain-aplikasi-anda.vercel.app"
```

## Catatan keamanan dokumen

Aplikasi sudah membatasi tampilan dokumen dari UI berdasarkan role. Namun file yang diunggah ke Vercel Blob masih memakai URL publik karena konfigurasi awal project menggunakan public blob. Untuk dokumen yang benar-benar sangat rahasia, tahap lanjutan yang lebih kuat adalah memakai signed URL/private storage agar file tidak bisa dibuka hanya dengan mengetahui URL langsung.
