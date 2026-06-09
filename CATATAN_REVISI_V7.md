# Catatan Revisi V7

Revisi yang diterapkan:

1. Cabang keluarga tidak lagi dipilih manual pada form tambah/edit anggota.
   - Cabang otomatis mengikuti ayah yang dipilih.
   - Jika ayah belum punya cabang, sistem membuat cabang otomatis dengan format `Cabang Nama Ayah` dan menjadikan ayah sebagai akar cabang.

2. Form relasi nasab menambahkan pilihan:
   - `Keturunan Bani`: ayah dan ibu dipilih dari data anggota yang sudah diupload. Opsi menampilkan nama dan ID anggota.
   - `Bukan keturunan Bani`: nama ayah dan ibu diketik manual.

3. Setiap anggota baru otomatis dibuatkan akun login.
   - Username dibuat otomatis dari nama anggota.
   - Password awal dibuat otomatis dan ditampilkan satu kali setelah data anggota berhasil disimpan.
   - Login bisa memakai username atau email.

4. Anggota dapat mengedit data dirinya sendiri.
   - Admin/pengelola tetap dapat mengedit seluruh data anggota.
   - Jika anggota mengedit datanya sendiri, status data dikembalikan ke `PENDING_REVIEW` agar bisa dicek ulang.

5. Tombol mode gelap/terang dipindah ke sebelah kanan nama pengguna pada topbar.

## Perubahan database

Schema Prisma ditambah field berikut:

- `User.username`
- `User.personId`
- `Person.isBaniDescendant`
- `Person.externalFatherName`
- `Person.externalMotherName`

Migration sudah disiapkan di:

`prisma/migrations/20260609160000_member_user_lineage/migration.sql`

Setelah deploy, jalankan migrasi database sebelum memakai fitur baru:

```bash
npx prisma migrate deploy
```

Atau untuk pengembangan lokal:

```bash
npx prisma migrate dev
```

Pastikan environment Vercel tetap memiliki:

```env
DATABASE_URL=...
AUTH_SECRET=...
BLOB_READ_WRITE_TOKEN=...
```
