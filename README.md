# Channel Penjelasan: seri "Fakta Rumah"

Video pendek (YouTube Shorts, 50–70 dtk, Bahasa Indonesia) tentang fakta rumah. Visual 100% dari kode: **Remotion + Three.js** (React Three Fiber lewat `@remotion/three`), tanpa API AI untuk gambar/video/3D/tekstur/musik.

## Mulai dari mana
| File | Isi |
|---|---|
| `CLAUDE.md` | Aturan kerja Claude (identitas visual, batasan teknis, gerbang ACC) |
| `KEPUTUSAN.md` | Keputusan user; **ringkasan keputusan aktif** di bagian atas, terbaru menang |
| `STATUS.md` | Posisi produksi saat ini (tabel video E1) |
| `WORKFLOW.md` | Satu-satunya pipeline aktif (8 fase, sejak 25 Nov 2026) |

## Arsitektur produksi (aktif)
**Riset → Naskah dikunci → VO final → Perencanaan visual dari waktu VO → Produksi visual (skill) → Integrasi → Render per bagian → QC**

- **Identitas visual:** E1-03 "Tiang Listrik" (`style/gaya-e1-03.md`, `referensi/e1-03/`, `remotion/src/e1/Tiang03.tsx` + `look.tsx`). Dunia miniatur 3D distilisasi, kamera miring/isometrik-semu, cahaya lembut.
- **Rumus animasi 2** (disetujui 1 Des 2026, dipakai seri "Bangun dari Nol" #08–#10): `remotion/src/e1/rumus2.tsx` (kotak membulat warna solid, bayangan kontak, gerak pegas + stagger, kamera spline). Dibangun di atas E1-03, tidak mengubah `Tiang03.tsx`/`look.tsx`.
- **Waktu:** deterministik per frame (`useCurrentFrame`); VO final adalah tulang punggung waktu, timestamp per kata di `words.json`.
- **Render:** satu `ThreeCanvas` per komposisi, render per bagian 300 frame (`tools/render-bagian.sh`) karena container tanpa GPU.

## Menjalankan
```bash
./setup.sh                                   # container baru: npm install di remotion/
cd remotion && npx tsc --noEmit              # cek tipe
tools/pratinjau.sh <Komposisi> <sheet.jpg> <detik...>        # still + contact sheet
tools/render-bagian.sh <Komposisi> video/<nama>.mp4 --audio audio/<vo>.wav   # render final
```
VO, alignment, dan QC: lihat `WORKFLOW.md` fase 3, 7, 8 dan `tools/README.md`.

## Peta folder
| Folder | Status | Isi |
|---|---|---|
| `remotion/` | aktif | Kode video. Peta subfolder: `remotion/src/README.md`. Aset runtime di `remotion/public/` (VO + `words.json` per video, `sfx/`) |
| `tools/` | aktif + legacy | Alat produksi, dikelompokkan ACTIVE/SUPPORTING/LEGACY di `tools/README.md` |
| `e1/` | aktif | Log per video E1 (`eNN-<slug>.md`), template, desain eksperimen |
| `naskah/` | aktif | Naskah terkunci (`eNN-<slug>.txt` = teks TTS persis); naskah video #1–#26 lama juga di sini |
| `riset/` | aktif | Riset & sumber per video (`YYYY-MM-DD-<topik>.md`) |
| `audio/` | aktif | VO final (`audio/eNN-<slug>.wav`, `.mp3`, `eNN-words.json`); take yang tidak dipakai di `audio/_lama/` |
| `caption/` | aktif | Caption, komentar pin, judul/deskripsi YouTube per video; panduan `caption/gaya-caption.md` |
| `referensi/` | aktif | Still & contact sheet acuan per video (`referensi/e1-NN/`) |
| `style/` | aktif + lama | `gaya-e1-03.md`, `cek-bug.md` (wajib), `aset.md`, `palet.json`; still review lama (`still-v06-review.png` dst.) |
| `pustaka-skill/` | aktif | 56 skill motion (registry + router) dan `remotion-3d-skill/` (dipakai lewat `remotion/src/e1/kit3d.tsx`) |
| `.claude/skills/` | aktif | Skill proyek: `script-writer`, `motion-skills`, `remotion-fitur`, `breakdown` |
| `prompts/` | aktif | `ScriptForge.md` |
| `video/` | aktif | MP4 hasil render (tidak dilacak Git; hasil jadi di Google Drive) + SRT video lama |
| `branding/` | aktif | Logo, foto profil, bio |
| `cover/` | aktif | Tempat cover PNG 1080×1920 (tidak dilacak Git) |
| `checklist/`, `framework/`, `panel/` | legacy | Pipeline 3D lama (#16–#24): checklist gerbang (`tools/gerbang.mjs`), kerangka konten, panel HTML |
| `sampel-hyperframes/` | eksperimen | Uji HyperFrames (tidak dipakai; renderer tunggal = Remotion) |
| `arsip/` | arsip | Workflow & aturan lama, riwayat STATUS, origami #1–#4; **tidak berlaku** kecuali diminta |

Kandidat arsip (belum dipindah/dihapus, butuh keputusan): `ARSIP-KANDIDAT.md`.
