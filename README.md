# Cek IMEI HP (CLI & Web Version)

Aplikasi untuk memeriksa spesifikasi lengkap handphone berdasarkan nomor IMEI secara real-time. Tersedia dalam versi Command Line Interface (CLI) dan versi website dengan tampilan premium.

## Persyaratan
- Node.js versi 18 atau yang lebih baru.

---

## 1. Versi Website (Premium Glassmorphism UI)
Versi ini menyajikan antarmuka pengguna berbasis web yang indah, responsif, dan menggunakan arsitektur Express proxy untuk menghindari pemblokiran CORS.

### Cara Menjalankan
1. Pasang dependensi Node.js:
   ```bash
   npm install
   ```
2. Jalankan server lokal:
   ```bash
   npm start
   ```
3. Buka peramban (browser) Anda dan akses alamat:
   ```
   http://localhost:3000
   ```
4. Masukkan 15 digit nomor IMEI Anda pada kolom input yang tersedia.

---

## 2. Versi CLI (Command Line Interface)
Versi konsol terminal interaktif yang ringan dan cepat dijalankan langsung di terminal.

### Cara Menjalankan
Jalankan perintah berikut pada terminal Anda:
```bash
node bot.js
```
Masukkan 15 digit IMEI ponsel Anda ketika diminta.
