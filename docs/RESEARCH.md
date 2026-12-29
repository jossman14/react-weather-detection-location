# Riset repositori (Desember 2026)

Data lisensi dan isi berkas diambil lewat GitHub API (`gh api`). Lisensi ditulis sebagai SPDX
menurut GitHub; `NOASSERTION` berarti GitHub tidak mengenalinya otomatis. Tidak ada kode yang
disalin dari repositori mana pun. Proyek GPL/AGPL/LGPL hanya dibaca sebagai rujukan perilaku.

| # | Repositori | Lisensi | Yang dibaca dan ditemukan | Keputusan |
|---|---|---|---|---|
| 1 | https://github.com/open-meteo/open-meteo | AGPL-3.0 | `Sources/App/Helper/WeatherCode.swift`: daftar kode WMO, termasuk 56/57 (gerimis beku) yang tidak ada di aplikasi lama | Ide saja: tabel kode dilengkapi |
| 2 | https://github.com/open-meteo/open-meteo-website | AGPL-3.0 | `src/lib/components/code/docs/wmo-codes-json.svx`: nama resmi tiap kode, 96/99 disertai hujan es; `geocoding-error.svx`: bentuk galat `{error, reason}` | Ide saja: label ditulis sendiri, galat `error:true` ditangani |
| 3 | https://github.com/open-meteo/geocoding-api | AGPL-3.0 | `openapi/geocoding.yml`: nol atau satu huruf tidak menghasilkan apa pun; `results` tidak dikirim bila kosong; `count` 1-100 | Dipakai (perilaku API): minimal 2 huruf, `results` hilang = "tidak ditemukan" |
| 4 | https://github.com/open-meteo/typescript | MIT | `README.md`: klien FlatBuffers, waktu digeser dengan `utcOffsetSeconds`, retry dengan backoff | Tidak dipakai: JSON biasa cukup, tanpa dependensi |
| 5 | https://github.com/breezy-weather/breezy-weather | LGPL-3.0 | `sources/openmeteo/OpenMeteoForecastApi.kt` (`timezone=auto&timeformat=unixtime`), `OpenMeteoGeocodingApi.kt` (`name`, `count`, `language`) | Ide saja: zona waktu ditentukan lokasi. Kami tetap memakai string ISO lokal |
| 6 | https://github.com/stel79/breeze-weather | MIT | `src/App.tsx`: geocoding dan forecast `timezone=auto`; `README.md`: lokasi terakhir disimpan otomatis di localStorage | Tidak dipakai untuk penyimpanan otomatis: di sini harus dipilih pengguna |
| 7 | https://github.com/mprathirao-stack/weather-wear | MIT | `src/lib/weather.ts`: cek `res.ok`, baca `reason`, validasi bentuk respons; `src/hooks/useWeather.ts` | Dipakai sebagai pola: validasi sebelum render |
| 8 | https://github.com/Shaji-MVP/weather-dashboard-open-meteo | MIT | `src/api/weather.js`: `if (!res.ok) throw`, `timezone: 'auto'` | Dipakai (sudah jadi pola umum) |
| 9 | https://github.com/LaurenceHo/react-weather-app | MIT (diarsipkan) | `src/api.ts` `checkStatus`; `current-weather.tsx` menampilkan jam dengan offset lokasi | Dipakai sebagai ide: jam mengikuti lokasi |
| 10 | https://github.com/esnz/react-weather-app | GPL-3.0 | `src/api/weather.ts`: `res.json()` tanpa cek status | Tidak dipakai: contoh kegagalan yang dihindari |
| 11 | https://github.com/iondrimba/react-weather-app | MIT | `src/api/ipGeoLocation.js` (geolokasi IP memakai secret di klien); `public/manifest.webmanifest` | Tidak dipakai: geolokasi IP membocorkan lokasi ke pihak lain |
| 12 | https://github.com/alexkowsik/react-weather-app | Apache-2.0 | `public/manifest.json`: nama, ikon 192/512 | Ide saja: manifest dengan nama aplikasi yang benar |
| 13 | https://github.com/bmorelli25/React-Weather-App | MIT | `app/components/Weather.jsx`: galat ditampilkan lewat modal | Tidak dipakai: galat ditampilkan di tempat dengan tombol coba lagi |
| 14 | https://github.com/streamich/react-use | Unlicense | `src/useGeolocation.ts`: `getCurrentPosition` + `watchPosition`, bendera `mounted` | Tidak dipakai: satu kali ambil lokasi sudah cukup |
| 15 | https://github.com/uidotdev/usehooks | MIT | `useGeolocation` di `index.js`: memanggil `watchPosition` terus-menerus | Tidak dipakai: boros baterai untuk pemakaian sekilas |
| 16 | https://github.com/no23reason/react-geolocated | MIT | `src/index.ts`: opsi `userDecisionTimeout`, `suppressLocationOnMount` | Ide saja: lokasi tidak diminta saat muat kecuali izin sudah diberikan |
| 17 | https://github.com/jsoncruz/react-navigator-geolocation | MIT | `src/useGeolocation.ts`: membedakan `PERMISSION_DENIED`, `POSITION_UNAVAILABLE`, `TIMEOUT` | Dipakai sebagai pola: tiga pesan berbeda |
| 18 | https://github.com/sindresorhus/ky | MIT | `source/utils/timeout.ts`: `AbortController` + `setTimeout`, timer dibersihkan di `finally` | Dipakai sebagai pola, ditulis sendiri tanpa dependensi |
| 19 | https://github.com/TanStack/query | MIT | `packages/query-core/src/retryer.ts`: retry dengan penundaan eksponensial | Tidak dipakai: tombol "Try again" cukup, tidak membebani API |
| 20 | https://github.com/vercel/swr | MIT | `README.md`: stale-while-revalidate dan retry bawaan | Ide saja: muat ulang saat tab aktif lagi dan data sudah lama |
| 21 | https://github.com/GoogleChrome/workbox | MIT | `packages/workbox-core/src/_private/timeout.ts` | Tidak dipakai: tanpa service worker |
| 22 | https://github.com/vite-pwa/vite-plugin-pwa | MIT | `README.md`: service worker offline lewat Workbox | Tidak dipakai: cuaca basi dari cache menyesatkan; cukup manifest |
| 23 | https://github.com/vitejs/vite | MIT | `packages/create-vite/template-react/package.json`: Vite 8, React 19.3, `@vitejs/plugin-react` 6; `docs/guide/env-and-mode.md` (`BASE_URL`) | Dipakai |
| 24 | https://github.com/react/create-react-app | MIT | `README.md`: bagian "Deprecated" | Dipakai sebagai alasan migrasi |
| 25 | https://github.com/vitest-dev/vitest | MIT | `docs/guide/mocking.md`: `vi.stubGlobal`, `vi.useFakeTimers`, `vi.setSystemTime` | Dipakai |
| 26 | https://github.com/testing-library/react-testing-library | MIT | `README.md`: uji lewat peran dan teks yang dilihat pengguna, `findByRole('alert')` | Dipakai |
| 27 | https://github.com/mswjs/msw | MIT | `README.md`: intersepsi di tingkat jaringan | Tidak dipakai: `vi.stubGlobal('fetch')` cukup untuk tiga endpoint |
| 28 | https://github.com/w3c/aria-practices | NOASSERTION (W3C) | `content/patterns/combobox/examples/combobox-autocomplete-list.html` | Ide saja: pencarian dibuat sebagai form + daftar tombol, sehingga combobox tidak diperlukan |
| 29 | https://github.com/downshift-js/downshift | MIT | `README.md`: primitif combobox/select yang patuh WAI-ARIA | Tidak dipakai: alasan sama seperti di atas |
| 30 | https://github.com/adobe/react-spectrum | Apache-2.0 | `packages/@adobe/react-spectrum/exports/ComboBox.ts` dan daftar berkas ComboBox (terjemahan per bahasa) | Tidak dipakai: terlalu besar untuk satu kotak cari |
| 31 | https://github.com/dequelabs/axe-core | MPL-2.0 | `doc/API.md`: tag `wcag22aa` | Dipakai hanya untuk pemeriksaan manual di peramban, tidak masuk dependensi |
| 32 | https://github.com/jsx-eslint/eslint-plugin-jsx-a11y | MIT | `README.md` (`flatConfigs`); paket 6.10.2 mensyaratkan ESLint maksimal 9 | Tidak dipakai: tidak cocok dengan ESLint 10 |
| 33 | https://github.com/lucide-icons/lucide | ISC (GitHub: NOASSERTION) | `LICENSE`: ISC, sebagian ikon turunan Feather (MIT) | Dipakai: `lucide-react` |
| 34 | https://github.com/basmilius/meteocons | MIT | `README.md`: ikon cuaca SVG animasi dan statis | Tidak dipakai: gaya berwarna tidak selaras dengan ikon antarmuka |
| 35 | https://github.com/erikflowers/weather-icons | tidak terdeteksi (README: ikon OFL 1.1, kode MIT) | `README.md`, `less/mappings/wi-wmo4680.less` | Tidak dipakai: ikon berbasis font, tidak dirawat sejak 2023 |

## Kesimpulan yang dipakai

1. Lokasi: minta hanya lewat tombol (atau otomatis bila izin sudah diberikan), bedakan tiga jenis
   galat, dan selalu sediakan pencarian kota.
2. Jaringan: batas waktu dengan `AbortController`, batalkan permintaan lama, cek status HTTP dan
   bentuk JSON, tombol coba lagi.
3. Waktu: pakai string waktu lokal dari Open-Meteo apa adanya; jangan diurai dengan zona waktu perangkat.
4. Tidak perlu pustaka data fetching, service worker, atau combobox.
