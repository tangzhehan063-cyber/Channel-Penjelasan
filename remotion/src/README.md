# Peta kode `remotion/src/`

Semua komposisi terdaftar di `Root.tsx` (65 komposisi, termasuk video lama), jadi **tidak ada folder yang dipindah**: memindahkan folder berarti mengubah import di `Root.tsx`, import silang ke `kit/`, dan jalur yang dibaca `tools/mix-audio.mjs`, `tools/animatic.mjs`, `tools/cek-sutradara.mjs` (`remotion/src/vNN/VideoNN.tsx`).

## Aktif (seri E1, pipeline `WORKFLOW.md`)
| Jalur | Isi |
|---|---|
| `e1/Tiang03.tsx` | **Acuan identitas visual E1-03** (kamera `orb`/`iso`/`tele`, `Rig2`, `Cahaya`, `Label2`, `Langit`, `Mobil03`). Jangan diedit tanpa persetujuan user. |
| `e1/look.tsx` | Bahan & `Blok` bertekstur gaya E1-03. Jangan diedit tanpa persetujuan user. |
| `e1/rumus2.tsx` | Rumus animasi 2 (`RB` kotak membulat, `Blob` bayangan kontak, `pegas`/`squash`, `kameraJalur` spline, `Cahaya2`) untuk seri "Bangun dari Nol" |
| `e1/kit3d.tsx` | Adaptasi `pustaka-skill/remotion-3d-skill/`: `Sloof` (cutaway bertulang), `PanahGaya`, `drift()` |
| `e1/AnatomiRumah.tsx` | `Kicker`, `useTex`, tekstur prosedural (dipakai semua video E1) |
| `e1/Rumah01`, `Tanah02`, `Tiang03`, `Karat04`, `Sumur05`, `Tipe06` | Video E1 #01–#06 (gaya E1-03; #01–#02 arah lama) |
| `e1/Carport07.tsx` | #07 dengan rumus 2 (tidak dirender, keputusan user); `Carport07Lama.tsx` = versi lama untuk perbandingan |
| `e1/Bangun08.tsx`, `Septik09.tsx`, `Pagar10.tsx` | Seri "Bangun dari Nol" #08–#10 (rumus 2, satu rumah tunggal) |
| `kit/` | `teks.tsx` (`Captions`), `waktu.ts` (`FPS`, `r`, `camAt`, kunci kamera), `prim.tsx`, `stage.tsx`, `model.tsx`, `objek/` |
| `pengetahuan/Scene.tsx` | `Env` (RoomEnvironment) dan komponen gaya "pengetahuan" lama yang masih dipakai E1 |
| `index.ts`, `Root.tsx` | Titik masuk Remotion & daftar komposisi |

## Legacy (video lama #5–#24, gaya 3D/2,5D sebelum E1)
`v05/` … `v24/` (komposisi `VideoNN`, `CoverNN`, beberapa uji), `Scene3D.tsx`. Tetap bisa dirender; dibaca alat LEGACY di `tools/README.md`.

## Pendukung / uji
| Jalur | Isi |
|---|---|
| `aset/` | Demo & pustaka aset lama (`AsetDemo`, `BakeAset`, `GabungDemo`, `GerakDemo`, `PaletDemo`) |
| `kit/KatalogAset.tsx`, `kit/UjiGayaAset.tsx` | Katalog & uji gaya aset |
| `sampel/` | Sampel gaya breakdown (`SampelBlueprint`, `SampelKurz`; dipakai skill `breakdown`) |
