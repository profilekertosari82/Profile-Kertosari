# Website Desa Kertosari

Landing page satu halaman (*zero-maintenance*) untuk Desa Kertosari, Kecamatan Singorojo, Kabupaten Kendal. Disusun oleh **Giat 18 Unnes**.

## Struktur File
- `index.html` — Kerangka halaman (Navbar, Hero, Profil, Potensi, UMKM, Footer, Modal)
- `style.css` — Tampilan responsif (mobile-friendly)
- `lang.js` — Kamus teks statis (`id` aktif, kerangka `en` siap isi)
- `app.js` — Logika CSV Google Sheets, filter `Tampil/Arsip`, thumbnail Drive `w800`, modal, & sakelar bahasa
- `api/config.js` — Endpoint Vercel untuk membaca *Environment Variables*
- `assets/hero.jpg` — Foto banner *landscape* Hero

## Menjalankan Secara Lokal
Pastikan Node.js sudah terpasang, lalu jalankan dari folder proyek:

```powershell
node .\dev-server.js
```

Buka `http://127.0.0.1:3000` di browser. Tekan `Ctrl + C` di terminal untuk menghentikan server. Agar data Potensi dan UMKM tampil, isi URL CSV di `.env.local` menggunakan nama variabel yang tercantum di bawah.

## Environment Variables di Vercel
Atur di **Project Settings → Environment Variables**, lalu *Redeploy*:

| Nama Variabel | Isi |
| :--- | :--- |
| `SHEET_POTENSI_CSV_URL` | Tautan *Publish to web* (CSV) tab `Potensi` |
| `SHEET_UMKM_CSV_URL` | Tautan *Publish to web* (CSV) tab `UMKM` |
| `ENABLE_ENGLISH` | `false` (default) atau `true` jika terjemahan Inggris sudah siap |

## Mengaktifkan Bahasa Inggris (Opsional)
1. Isi teks terjemahan statis pada objek `en` di `lang.js` dan push ke GitHub.
2. Isi kolom `*_EN` pada Master Google Sheets (kolom yang kosong otomatis menampilkan Bahasa Indonesia).
3. Ubah `ENABLE_ENGLISH` menjadi `true` di Vercel, lalu *Redeploy*.