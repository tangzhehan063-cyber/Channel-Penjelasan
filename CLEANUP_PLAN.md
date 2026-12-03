# Rencana cleanup repository (3 Des 2026)

Cabang: `claude/repository-cleanup` (dibuat dari `claude/amazing-knuth-sqcil9` @ `245d3f1`, working tree bersih). Tidak ada perubahan di `main`, tidak ada merge.
Baseline: audit & keputusan yang sudah ada (`KEPUTUSAN.md`, `STATUS.md`, `tools/README.md`, `pustaka-skill/INTEGRASI.md`, `e1/AUDIT-ketergantungan-api.md`). Tidak ada audit ulang dari nol; yang diverifikasi hanya bagian yang disentuh.

## 1. Temuan terbaru
| # | Temuan | Bukti |
|---|---|---|
| T1 | `README.md` usang: masih menyebut origami, "Workflow E1 (semi-realistis AI)", `produksi.sh` sebagai satu pintu produksi | isi README vs `WORKFLOW.md` (pipeline 8 fase sejak 25 Nov) |
| T2 | `KEPUTUSAN.md` memuat baris yang sudah digantikan tanpa penanda: 9 Nov & 16 Nov (Claude merge sendiri → diganti 25 Nov), 12 Nov (ACC hanya 2 titik → diganti gerbang ACC 25 Nov), 13 Nov (template `v08`/`v13`, animatic) dan 14 Nov (`cek-sutradara`/`cek-visual`) milik pipeline 3D lama | tabel `KEPUTUSAN.md`; aturan file: baris lama tidak diedit |
| T3 | Dokumen inti belum menyebut "rumus 2" (`remotion/src/e1/rumus2.tsx`) dan seri "Bangun dari Nol" (#08–#10), padahal disetujui user 1 Des. Claude bisa mengira #08–#10 menyimpang dari E1-03 | `CLAUDE.md` bagian identitas, `WORKFLOW.md` fase 5 |
| T4 | `WORKFLOW.md` berbeda dari praktik yang terverifikasi: perintah Gemini (model bawaan `gemini-2.5-flash-preview-tts` kena kuota; yang jalan `GEMINI_TTS_MODEL=gemini-3.1-flash-tts-preview` + arahan "narator dokumenter" + `atempo` bila perlu), keluaran render (`video/` vs `remotion/out/`), naskah `.md` terkunci (praktik: `.txt` + sumber di `riset/`), style reference 3 still (praktik #07–#10: contact sheet `referensi/e1-NN/sheet-semua-adegan.jpg`) | log `e1/e06`–`e10`, `STATUS.md` |
| T5 | `tools/README.md` sudah membagi aktif vs lama, tapi belum memakai status ACTIVE/SUPPORTING/LEGACY/EXPERIMENTAL/UNKNOWN; deskripsi `ambil-aset.sh` salah ("Kenney"), skripnya mengunduh dari `series-ai/jam-ready-assets` | header `tools/ambil-aset.sh` |
| T6 | `remotion/src/` mencampur kode aktif (`e1/`, `kit/`, `pengetahuan/`) dan video lama `v05`–`v24`, `sampel/`, `aset/`; tidak ada peta. Semua masih terdaftar di `Root.tsx` (65 komposisi) | `ls remotion/src`, `Root.tsx` |
| T7 | `pustaka-skill/remotion-3d-skill/` (ditambah 30 Nov) tidak tercatat di `pustaka-skill/README.md`; sengaja tidak masuk registry 56 skill | `pustaka-skill/README.md`, `KEPUTUSAN.md` 30 Nov |
| T8 | Registry konsisten: `node tools/skill-registry.mjs` membangun ulang tanpa perubahan (56 skill); router `pilih-skill.mjs` berjalan | `git status` bersih setelah dijalankan |
| T9 | Ukuran: `.git` 593 MB, kerja 332 MB. Terbesar yang dilacak: take VO ditolak di `audio/_lama/` (±30 MB), VO ganda `audio/eNN.wav` + `remotion/public/e1-NN/vo.wav` (disengaja: salinan untuk `staticFile`), still review lama di `style/` (`still-v06-review.png` 4,8 MB, dst.), `remotion/public/sfx/ambient.wav`. MP4 di `video/` tidak dilacak (gitignore) | `git ls-files | du` |

## 2. Perubahan yang direncanakan (kecil, terpisah per fase)
| Fase | File | Perubahan | Alasan | Risiko |
|---|---|---|---|---|
| 2 | `README.md` | Tulis ulang: kondisi aktif, arsitektur, cara produksi, peta folder (aktif / pendukung / legacy / arsip) | T1 | Rendah (dokumen) |
| 2 | `KEPUTUSAN.md` | Tambah "Ringkasan keputusan aktif" + tabel "Baris yang digantikan" (baris lama tidak diedit, sesuai aturan file) | T2 | Rendah |
| 2 | `CLAUDE.md` | Satu paragraf: E1-03 tetap identitas dasar; rumus 2 = rumus animasi yang disetujui untuk seri "Bangun dari Nol", dibangun di atas E1-03 tanpa mengubah `Tiang03.tsx`/`look.tsx`; tunjuk komposisi acuan | T3 | Rendah; tidak mengubah aturan |
| 2 | `WORKFLOW.md` | Sinkronkan fase 2, 3, 5, 7 dengan praktik terverifikasi (T4); tanpa mengubah urutan fase atau gerbang ACC | T4 | Rendah |
| 2 | `STATUS.md` | Blok "Sistem produksi" ditambah rumus 2/seri; catat cabang cleanup | T3 | Rendah |
| 2 | `pustaka-skill/README.md` | Catat `remotion-3d-skill/` (di luar registry, dipakai lewat `kit3d.tsx`) | T7 | Rendah |
| 3 | `tools/README.md` | Klasifikasi ACTIVE/SUPPORTING/LEGACY/EXPERIMENTAL/UNKNOWN; perbaiki deskripsi `ambil-aset.sh` | T5 | Rendah |
| 3 | `remotion/src/README.md` (baru) | Peta folder kode: aktif, bersama, legacy, sampel | T6 | Rendah; **tidak ada file yang dipindah** |
| 4 | `ARSIP-KANDIDAT.md` (baru) | Daftar kandidat arsip + status bukti; tidak ada penghapusan/pemindahan | T9 | Nol |

**Tidak dilakukan** (risiko lebih besar dari manfaat): memindahkan `remotion/src/vNN` (65 komposisi di `Root.tsx`, import silang ke `kit/`, `mix-audio.mjs` membaca jalur `remotion/src/vNN`), memindahkan tools legacy (dipakai `produksi.sh`, `checklist/`, skill `breakdown`), menghapus take VO/still lama, Git LFS, mengubah `Tiang03.tsx`/`look.tsx`/referensi E1-03, mengubah isi skill pustaka.

## 3. Verifikasi
- Semua jalur & perintah yang ditulis di dokumen dicek ada (skrip cek jalur di fase 5).
- `cd remotion && npx tsc --noEmit` (catat galat yang sudah ada sebelumnya, bandingkan sebelum/sesudah).
- `node tools/cek-mandiri.mjs`, `node tools/skill-registry.mjs` (harus tanpa diff), `node tools/pilih-skill.mjs "<tugas>"`.
- Render still E1-03 (`Tiang03`) sebelum & sesudah, dibandingkan per piksel (kode tidak disentuh, harus identik).
- `bash -n` untuk skrip shell, `python3 -m py_compile` untuk skrip Python di `tools/`.
