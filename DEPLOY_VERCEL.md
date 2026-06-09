# Panduan deploy ke Vercel

## Cara paling efektif

Cara paling efektif adalah:

1. Ekstrak ZIP versi 2.
2. Jalankan `npm install` agar dependency ikon `lucide-react` ikut terpasang.
3. Push folder ke GitHub.
4. Import repository dari Vercel.
5. Sambungkan database Postgres, disarankan Neon.
6. Isi environment variables.
7. Deploy.
8. Jalankan migrasi Prisma.
9. Jalankan seed admin pertama.

Cara ini lebih baik daripada upload manual karena setiap perubahan kode berikutnya tinggal `git push`, lalu Vercel membuat deployment baru otomatis.

## Environment variables di Vercel

Masukkan variabel berikut di menu Project Settings > Environment Variables:

```txt
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DB?sslmode=require
AUTH_SECRET=isi-dengan-string-acak-panjang
SEED_ADMIN_EMAIL=admin@domainanda.com
SEED_ADMIN_PASSWORD=password-awal-yang-kuat
SEED_ADMIN_NAME=Admin Pusat
BLOB_READ_WRITE_TOKEN=token-dari-vercel-blob
```

`BLOB_READ_WRITE_TOKEN` hanya wajib jika fitur upload arsip ingin langsung dipakai.

## Migrasi database production

Setelah project tersambung ke database production, jalankan dari komputer lokal:

```bash
npm install
npx prisma migrate deploy
npm run db:seed
```

Pastikan `.env` lokal sementara diisi dengan `DATABASE_URL` production. Setelah selesai, jangan bagikan file `.env`.

## Catatan keamanan

- Ganti password admin awal setelah deploy.
- Jangan commit `.env` ke GitHub.
- Gunakan `AUTH_SECRET` yang panjang dan acak.
- Dokumen sensitif sebaiknya diberi pembatasan akses pada pengembangan berikutnya.
