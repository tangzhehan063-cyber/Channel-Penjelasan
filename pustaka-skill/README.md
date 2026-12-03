# Pustaka skill motion (lokal)

56 skill dari 19 paket iart-ai (lisensi MIT, lihat `LICENSE` tiap paket) di `motion/`, disimpan di repo supaya tidak perlu clone/pasang per video.
- Daftar & status kecocokan: `REGISTRY.md` (dibuat `node tools/skill-registry.mjs` dari `kompatibilitas.json`).
- Memilih skill: `node tools/pilih-skill.mjs "<tugas>" [--fase N]` atau skill proyek `motion-skills`.
- Aturan penerjemahan ke proyek: `INTEGRASI.md`.
- Asal & commit: `SUMBER.txt`; media demo yang tidak disimpan: `media-dibuang.txt`.
Folder ini tidak dimuat otomatis oleh Claude; hanya SKILL.md yang dipilih router yang dibaca.

## Di luar registry
- `remotion-3d-skill/` (yusqohid, MIT, disalin 30 Nov 2026; asal di `remotion-3d-skill/SUMBER.txt`). Tidak masuk `registry.json` (bukan bagian 56 skill iart-ai). Dipakai selektif lewat `remotion/src/e1/kit3d.tsx`: `Sloof` (cutaway), `PanahGaya`, `drift()`. Aset bertema lain (taksi, cyber grid, kripto, karakter) tidak dipakai. Lihat `KEPUTUSAN.md` 30 Nov.
