# Bani Nasir & Rohmat v6

Aplikasi pencatatan keluarga/silsilah berbasis Next.js, Prisma, PostgreSQL, dan Vercel. Versi 6 menambahkan branding **Bani Nasir & Rohmat**, ikon aplikasi **NR**, tombol mode gelap/terang, serta pembatasan unggahan file agar penyimpanan Vercel Blob lebih hemat.

## Stack

- Next.js App Router
- Prisma ORM
- PostgreSQL, disarankan Neon atau Supabase
- Vercel Blob untuk dokumen/foto
- lucide-react untuk ikon eksternal
- Custom session cookie sederhana berbasis HMAC

## Fitur utama

- Login berbasis role
- Dashboard ringkasan keluarga
- Data anggota dan foto profil
- Cabang keluarga
- Relasi nasab
- Pohon keluarga sederhana dengan zoom/pan
- Pengajuan koreksi data
- Arsip dokumen dengan pembatasan akses
- Manajemen user dan undangan anggota
- Modul Lain-lain: Data Arwah, Data Bacaan, dan Catatan Lainnya
- Mode gelap/terang

## Batas unggahan v6

- Gambar/foto profil: maksimal 100 KB
- Gambar pada arsip dokumen: maksimal 100 KB
- Dokumen non-gambar: maksimal 200 KB

File asli disimpan di Vercel Blob. Database PostgreSQL/Neon hanya menyimpan URL dan metadata file.

## Cara instal lokal

1. Ekstrak ZIP.
2. Masuk folder proyek:

```bash
cd bani-nasir-rohmat-v6
```

3. Install dependency:

```bash
npm install
```

4. Salin environment:

```bash
cp .env.example .env
```

5. Isi `DATABASE_URL`, `AUTH_SECRET`, dan `BLOB_READ_WRITE_TOKEN` bila upload file ingin dipakai.

6. Jalankan migrasi:

```bash
npx prisma migrate deploy
```

Untuk development lokal, bisa juga memakai:

```bash
npx prisma migrate dev
```

7. Buat admin pertama:

```bash
npm run db:seed
```

8. Jalankan aplikasi:

```bash
npm run dev
```

Buka `http://localhost:3000`. Login awal memakai nilai `SEED_ADMIN_EMAIL` dan `SEED_ADMIN_PASSWORD`.

## Cara deploy ke Vercel

Cara paling efektif adalah melalui GitHub.

1. Ekstrak ZIP.
2. Buat repository GitHub baru.
3. Push folder ini ke repository.
4. Di Vercel, klik Add New Project, lalu import repository.
5. Tambahkan environment variables:
   - `DATABASE_URL`
   - `AUTH_SECRET`
   - `NEXT_PUBLIC_APP_URL`
   - `BLOB_READ_WRITE_TOKEN`
   - `SEED_ADMIN_EMAIL`
   - `SEED_ADMIN_PASSWORD`
   - `SEED_ADMIN_NAME`
6. Deploy.
7. Jalankan migrasi database dari komputer lokal dengan `DATABASE_URL` production:

```bash
npx prisma migrate deploy
npm run db:seed
```

Catatan: seed admin hanya perlu dilakukan sekali. Setelah login, ganti password admin default dengan data aman melalui database atau fitur manajemen user lanjutan.

## Role bawaan

- `SUPER_ADMIN`: mengelola seluruh sistem
- `BRANCH_ADMIN`: mengelola cabang
- `EDITOR`: memasukkan dan memperbaiki data
- `VERIFIER`: memverifikasi data nasab
- `MEMBER`: melihat data dan mengirim usulan koreksi

## Struktur fitur

- `/dashboard` ringkasan sistem
- `/people` daftar anggota
- `/people/new` tambah anggota dan relasi orang tua
- `/people/[id]` profil anggota
- `/branches` cabang keluarga
- `/tree` pohon keluarga sederhana
- `/requests` pengajuan koreksi data
- `/documents` unggah dan daftar arsip
- `/users` manajemen pengguna
- `/others` modul tambahan keluarga

## Catatan update v6

Detail perubahan tersedia di `FITUR_V6.md`.
