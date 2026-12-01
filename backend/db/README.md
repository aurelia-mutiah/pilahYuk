# Migrasi Database

Skema PostgreSQL ada di `db/migrations/*.sql` dan dijalankan berurutan menurut nama berkas.

## Menjalankan

Pastikan `.env` backend sudah terisi (lihat `.env.example`), lalu dari folder `backend/`:

```
npm run db:migrate
```

Berkas yang sudah tercatat di tabel `schema_migrations` dilewati. Setiap berkas dijalankan dalam satu transaksi; bila gagal, berkas itu di-rollback dan proses keluar dengan kode 1.

## Aturan

- Perubahan skema = berkas baru, mis. `002_deskripsi.sql`.
- **Jangan mengedit berkas yang sudah dijalankan.**
