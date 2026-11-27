# KasirKu

Aplikasi kasir (POS) sederhana untuk minimarket. Dibuat dengan Next.js App Router, TypeScript, dan Tailwind CSS.

Demo login: **admin / admin**

## Fitur

- Login kasir dengan sesi cookie bertanda tangan (HMAC-SHA256).
- Katalog produk dengan pencarian dan filter kategori.
- Keranjang belanja dengan pengaturan jumlah, hapus item, dan kosongkan struk.
- Pembayaran tunai, QRIS, dan kartu debit (mode demo).
- Perhitungan subtotal, pajak 11%, total, dan kembalian.
- Struk yang bisa dicetak, nomor struk otomatis, dan cap LUNAS.
- Riwayat transaksi tersimpan di `localStorage` browser.
- Ringkasan transaksi dan omzet hari ini.
- Layout responsif: panel struk samping di desktop, drawer di mobile.
- Font Bricolage Grotesque, DM Sans, dan IBM Plex Mono di-self-host di `src/app/fonts` (lisensi OFL disertakan).

## Menjalankan lokal

```bash
npm install
Copy-Item .env.example .env.local   # PowerShell
# cp .env.example .env.local        # macOS / Linux
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000), lalu masuk dengan `admin / admin`.

Script lain:

```bash
npm run lint
npm run typecheck
npm run build
npm run start
```

## Environment variables

| Variable | Default | Keterangan |
| --- | --- | --- |
| `KASIR_USERNAME` | `admin` | Username kasir. |
| `KASIR_PASSWORD` | `admin` | Password kasir. |
| `SESSION_SECRET` | secret demo | Kunci HMAC untuk cookie sesi. **Wajib diganti di produksi.** |

Nilai default membuat aplikasi langsung bisa dicoba. Untuk produksi, isi ketiganya di Vercel dan jangan gunakan kredensial demo.

Membuat secret acak:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Deploy ke Vercel

### 1. Push ke GitHub

Buat repo kosong bernama `kasir-senja` di GitHub, lalu:

```bash
git init
git add .
git commit -m "feat: KasirKu POS"
git branch -M main
git remote add origin https://github.com/USERNAME/kasir-senja.git
git push -u origin main
```

### 2. Deploy lewat dashboard Vercel

1. Buka [vercel.com/new](https://vercel.com/new).
2. Import repo `kasir-senja`.
3. Framework terdeteksi otomatis sebagai Next.js.
4. Tambahkan environment variables:
   - `KASIR_USERNAME`
   - `KASIR_PASSWORD`
   - `SESSION_SECRET`
5. Klik **Deploy**.

### 3. Deploy lewat Vercel CLI

```bash
npm install -g vercel
vercel login
vercel
vercel --prod
```

Saat diminta, tambahkan environment variables yang sama lewat dashboard Vercel atau:

```bash
vercel env add KASIR_USERNAME production
vercel env add KASIR_PASSWORD production
vercel env add SESSION_SECRET production
```

## Struktur proyek

```text
src/
  app/
    (app)/
      kasir/page.tsx        # layar kasir
      riwayat/page.tsx      # riwayat transaksi
      layout.tsx            # proteksi sesi + top bar
    api/
      login/route.ts        # validasi kredensial + set cookie
      logout/route.ts       # hapus cookie
    login/page.tsx          # halaman login
    page.tsx                # redirect berdasarkan sesi
  components/               # UI kasir, struk, dialog, ikon
  lib/
    auth.ts                 # sesi HMAC + verifikasi kredensial
    products.ts             # data produk demo
    transactions.ts         # perhitungan + penyimpanan lokal
    types.ts                # tipe bersama
```

## Catatan keamanan dan batasan

Ini adalah demo yang siap dipakai untuk presentasi atau tugas, bukan sistem produksi penuh.

- Kredensial disimpan sebagai environment variable, bukan database pengguna.
- Transaksi hanya tersimpan di browser perangkat yang dipakai. Data tidak tersinkron antar perangkat dan bisa hilang jika storage dibersihkan.
- Pembayaran QRIS/debit adalah konfirmasi manual, belum terhubung ke payment gateway.
- Belum ada manajemen stok, multi-kasir, diskon, atau laporan penjualan lanjutan.
- Untuk produksi: gunakan database, hash password, rate limiting, dan secret yang kuat.
