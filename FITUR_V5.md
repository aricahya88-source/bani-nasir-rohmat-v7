# Fitur V5 - Menu Lain-lain

Versi V5 menambahkan menu utama **Lain-lain** sebagai ruang modul tambahan keluarga.

## Halaman baru

- `/others` - hub menu Lain-lain.
- `/others/arwah` - data arwah keluarga.
- `/others/readings` - data bacaan/doa/tahlil/yasin/shalawat/dzikir.
- `/others/notes` - catatan tambahan fleksibel untuk agenda, sejarah, catatan umum, keuangan, dan kategori lain.

## Database baru

Migrasi baru berada di:

```bash
prisma/migrations/0003_misc_modules/migration.sql
```

Model baru di Prisma:

- `Memorial`
- `ReadingText`
- `OtherNote`
- `ReadingCategory`
- `OtherNoteCategory`

## Hak akses

Semua modul memakai pola akses yang sama dengan dokumen:

- `MEMBERS` - semua anggota login.
- `ADMIN_ONLY` - admin cabang dan super admin.
- `SUPER_ADMIN_ONLY` - super admin saja.

## Jalankan migrasi

Untuk production/Vercel:

```bash
npx prisma migrate deploy
```

Untuk lokal/development:

```bash
npx prisma migrate dev
```

## Catatan pengembangan berikutnya

Menu Lain-lain dibuat sebagai hub. Jika ingin menambahkan modul baru seperti data haul, jadwal ziarah, galeri kegiatan, data wakaf, atau inventaris keluarga, buat halaman baru di bawah folder `app/others`, lalu tambahkan kartu pada `app/others/page.tsx`.
