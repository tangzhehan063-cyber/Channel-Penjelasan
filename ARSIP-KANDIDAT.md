# Kandidat arsip (3 Des 2026)

Daftar ini hanya laporan. **Tidak ada file yang dipindah atau dihapus.** Setiap baris butuh keputusan user sebelum ditindak.
Ukuran: kerja 332 MB (tanpa `node_modules`), riwayat Git `.git` ±550 MB (pack). Menghapus file sekarang tidak mengecilkan `.git` karena isinya tetap ada di riwayat; itu hanya bisa lewat penulisan ulang riwayat (force push), yang dilarang tanpa izin.

| # | Kandidat | Ukuran | Bukti penggunaan | Saran | Risiko bila dihapus |
|---|---|---|---|---|---|
| K1 | `audio/_lama/` (10 take VO yang tidak dipakai, #01 & #06–#10) | 32 MB | Tidak dirujuk kode; disebut di log `e1/e06`–`e10` sebagai jejak keputusan VO | Biarkan, atau pindah ke Google Drive bila user ingin repo ramping | Hilang jejak take pembanding; tidak memengaruhi render |
| K2 | VO ganda: `audio/<vo>.wav` dan `remotion/public/e1-NN/vo.wav` (isi identik, md5 sama untuk #01–#10) | ±30 MB | Disengaja: `remotion/public/` dibaca `staticFile`, `audio/` dibaca `cek_suara.py`/`align_teks.py`; `audio/e1-03-tiang-listrik.wav` = acuan nada `cek_suara` | **Pertahankan.** Bisa diganti symlink di masa depan, tapi perlu uji render & bundling Remotion dulu | Render atau cek VO gagal |
| K3 | Still review lama di `style/`: `still-v06-review.png` (4,7 MB), `contoh-frame-v07-review.png` (2,9 MB), `contoh-frame-v05-kontras.png`, `still-v10-review.jpg` | ±8,4 MB | Tidak dirujuk dokumen aktif; `contoh-frame.png` dirujuk `arsip/style-lama/style.md` | Pindah ke `arsip/style-lama/` (perbarui rujukan) bila user setuju | Rendah |
| K4 | `remotion/src/v05`–`v24`, `Scene3D.tsx`, `aset/` | (kode) | Terdaftar di `Root.tsx` (65 komposisi); dibaca `mix-audio.mjs`, `animatic.mjs`, `cek-sutradara.mjs` | **Pertahankan di tempat** (lihat `remotion/src/README.md`) | Rusak import & alat legacy |
| K5 | `remotion/src/e1/Carport07Lama.tsx` | (kode) | Komposisi `Carport07Lama` untuk perbandingan rumus lama vs rumus 2 | Biarkan sampai user tidak butuh perbandingan | Rendah |
| K6 | `sampel-hyperframes/` | 32 KB | Eksperimen renderer lain; keputusan 23 Nov: tanpa HyperFrames | Pindah ke `arsip/` bila user setuju | Rendah |
| K7 | `checklist/`, `framework/`, `panel/` | <150 KB | `checklist/` dibaca `tools/gerbang.mjs` & `produksi.sh` (LEGACY) | Biarkan (kecil, alat legacy masih membacanya) | Alat legacy gagal |
| K8 | MP4 lokal di `video/` (`e1-06`…`e1-09`, `e1-07-proto-rumus2.mp4`, versi 540p lama) | ±118 MB di disk | Tidak dilacak Git (`video/*.mp4` di `.gitignore`); hanya ada di container ini | Tidak perlu tindakan Git; hasil jadi semestinya di Google Drive | Tidak ada (tidak masuk repo) |

## Inkonsistensi kecil yang dicatat (tidak diubah)
- Nama VO: `audio/e1-0N-<slug>.wav` (#01–#05) vs `audio/e0N-<slug>.wav` (#06–#10). Mengganti nama berarti memperbarui log dan perintah lama; tidak ada manfaat fungsional.
- `tools/ambil-aset.sh`: berstatus UNKNOWN (lihat `tools/README.md`).
