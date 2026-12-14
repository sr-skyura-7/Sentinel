# SENTINEL — Sistem Keamanan & Layanan Satpam UIN SAIZU Purwokerto

Implementasi full-stack dari desain Figma **SENTINEL** menggunakan **Next.js 15 + Tailwind CSS v4 + Express TypeScript + MySQL (Laragon / phpMyAdmin) + Prisma ORM**.

## 1. Menjalankan di Lokal (Laragon + MySQL)
1. Pastikan **Laragon MySQL** aktif di port `3306` (`sentinel_db` sudah otomatis dibuat & di-seed, atau Anda dapat mengimpor `packages/database/schema.sql` lewat phpMyAdmin).
2. Jalankan server Frontend & Backend secara bersamaan:
   ```bash
   npm run dev
   ```
3. Akses di browser:
   - **Landing Page**: `http://localhost:3000`
   - **Portal Mahasiswa**: `http://localhost:3000/portal-mahasiswa`
   - **Login Petugas**: `http://localhost:3000/login` (Demo: `petugas@uin-saizu.ac.id` / `sentinel123`)
   - **API Health**: `http://localhost:4000/api/health`

## 2. Deploy ke Cloud VPS
Gunakan Docker Compose produksi:
```bash
docker compose -f docker-compose.prod.yml up -d --build
```
Atau jalankan `npm run build` lalu jalankan `@sentinel/api` (`4000`) dan `@sentinel/web` (`3000`) via PM2 di balik Nginx reverse proxy.
