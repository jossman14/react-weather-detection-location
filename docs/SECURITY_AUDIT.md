# Audit keamanan, Desember 2026

Cakupan: seluruh kode di `src/`, `public/`, `index.html`, konfigurasi, dependensi, dan riwayat
Git (14 commit, semua branch). Aplikasi ini hanya sisi klien: tanpa server, akun, atau kunci API.
Tidak ada pengujian ke layanan pihak ketiga; semua API di-mock.

## Alat

| Pemeriksaan | Sebelum | Sesudah |
|---|---|---|
| osv-scanner 2 (lockfile) | 325 advisory pada 115 paket: 28 Critical, 152 High, 110 Moderate, 34 Low, 1 tanpa tingkat | 0 |
| `npm audit` | tidak dijalankan | 0 |
| gitleaks (`--redact`, seluruh riwayat) | 0 | 0 |
| semgrep (javascript, react, secrets, github-actions) | 0 | 0 |

Hampir semua advisory berasal dari rantai `react-scripts` 3.2.0, yang merupakan alat build dan
server pengembangan. Sebagian besar tidak ikut ke berkas produksi, tetapi berdampak pada mesin
pengembang. Tingkat di atas adalah tingkat advisory, bukan temuan yang terbukti dapat dieksploitasi
di aplikasi ini.

## Temuan pada kode

Tidak ada temuan Critical atau High.

| Tingkat | Temuan | Status | Tes regresi |
|---|---|---|---|
| Medium (privasi) | Koordinat presisi penuh juga dikirim ke BigDataCloud (nama tempat) dan OpenStreetMap (iframe peta), tanpa pemberitahuan | Diperbaiki: keduanya dihapus, koordinat dibulatkan dan hanya ke Open-Meteo | `privacy` di `src/Dashboard.test.jsx` |
| Low | CSS Semantic UI dimuat dari CDN tanpa Subresource Integrity (tidak dipakai) | Diperbaiki: dihapus | `src/csp.test.js` |
| Low | Tidak ada Content-Security-Policy | Diperbaiki: ditambahkan saat build | `src/csp.test.js` |
| Informasi | Lokasi diminta otomatis saat halaman dimuat | Diperbaiki: lewat tombol, kecuali izin sudah diberikan | `does not ask for the location before...` |

Data dari API dan dari `localStorage` divalidasi sebelum dipakai dan dirender sebagai teks oleh
React; tidak ada `dangerouslySetInnerHTML` atau `eval`.

## Workflow CI

`permissions: contents: read`, action dikunci ke SHA, `persist-credentials: false`, tidak memakai
secret, dan tidak ada langkah deploy.

## Sisa risiko

- CSP lewat `<meta>` tidak bisa mengatur `frame-ancestors`. Bila aplikasi di-host, tambahkan header
  `Content-Security-Policy: frame-ancestors 'none'` di server.
- Open-Meteo menerima koordinat yang dibulatkan, nama kota yang dicari, dan alamat IP pengunjung.
- Server pengembangan (`npm start`) tidak memakai CSP; hanya untuk mesin lokal.
