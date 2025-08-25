# Financial Ratio Dashboard

Aplikasi React untuk analisis rasio keuangan perusahaan dengan desain modern dan responsif.

## Fitur

- **Dashboard Overview**: Tampilan ringkasan rasio keuangan utama
- **Detail Rasio**: Analisis mendalam setiap rasio dengan formula dan perbandingan
- **Grafik Interaktif**: Visualisasi data menggunakan Recharts
- **Navigasi Sidebar**: Menu navigasi yang mudah digunakan
- **Desain Responsif**: Tampilan yang optimal di berbagai ukuran layar

## Teknologi

- React 18 dengan TypeScript
- Recharts untuk visualisasi data
- Lucide React untuk ikon
- CSS-in-JS untuk styling

## Instalasi

1. Pastikan Node.js sudah terinstall
2. Install dependensi:
   ```bash
   npm install
   ```

## Menjalankan Aplikasi

```bash
npm start
```

Aplikasi akan berjalan di `http://localhost:3000`

## Build untuk Production

```bash
npm run build
```

## Struktur Komponen

- `Card`: Komponen card dengan styling tema
- `Button`: Komponen button dengan berbagai state
- `Sidebar`: Navigasi sidebar dengan menu
- `FinancialChart`: Chart menggunakan Recharts
- `FinancialRatioCard`: Card untuk menampilkan rasio individual
- `Dashboard`: Halaman dashboard utama
- `FinancialRatios`: Halaman detail rasio keuangan

## Tema dan Styling

Aplikasi menggunakan sistem tema yang konsisten berdasarkan `template.json` dengan:
- Warna yang harmonis dan mudah dibaca
- Shadow dan border radius yang konsisten
- Typography yang terstruktur
- State management untuk hover, focus, dan active

## Lisensi

MIT
