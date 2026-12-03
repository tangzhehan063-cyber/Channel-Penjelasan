# Alat produksi

Semua perintah dijalankan dari root repo. Status diverifikasi 3 Des 2026 (sintaks: `bash -n`, `py_compile`, `node --check` lolos untuk semua skrip).

## ACTIVE: dipanggil pipeline `WORKFLOW.md`
| Fase | Alat | Fungsi |
|---|---|---|
| 3 VO | `gemini_tts.py` | naskah `.txt` → `audio/*.wav` (Gemini TTS; `GEMINI_TTS_MODEL`, `GEMINI_TTS_VOICE`, `GEMINI_TTS_STYLE`; `--engine edge` tanpa kunci) |
| 3 VO | `cek_suara.py` | durasi, kata/dtk, nada VO vs acuan E1-03; `--video` untuk loudness hasil render |
| 3 VO | `align_teks.py` | timestamp per kata (`words.json`) dari wav + teks |
| 4–5 | `pilih-skill.mjs` | router pustaka skill motion (`node tools/pilih-skill.mjs "<tugas>" --fase N`) |
| 4–5 | `skill-registry.mjs` | bangun ulang `pustaka-skill/registry.json` + `REGISTRY.md` dari `kompatibilitas.json` (idempoten) |
| 5 | `pratinjau.sh` | still per detik + contact sheet (`tools/pratinjau.sh <Komposisi> <jalur-absolut.jpg> <detik...>`) |
| 7 | `cek-mandiri.mjs` | larangan API AI / jaringan di kode visual (wajib OK) |
| 7 | `cek_kilau.py` | z-fighting (render dua kali dengan kamera digeser sedikit) |
| 7 | `render-bagian.sh` | render per bagian 300 frame, satu tab, cek frame rusak, VO + loudnorm −14 LUFS |
| 8 | `cek-frame-rusak.py` | deteksi frame bertumpuk/tile pada MP4 (juga dipanggil `render-bagian.sh`) |

## SUPPORTING: tidak selalu dipanggil, masih dibutuhkan untuk tugas tertentu
| Alat | Kapan dipakai |
|---|---|
| `scribe_to_timeline.py` | VO dari ElevenLabs (timestamp Scribe → timeline) |
| `make_sfx.py`, `make_sfx_jalan.py` | SFX/ambient dari kode (bebas lisensi) ke `remotion/public/sfx/` |
| `mix-audio.mjs` | campur VO + ambient + SFX tanpa render frame (membaca `const SFX` di `remotion/src/vNN/VideoNN.tsx`; dipakai #13–#15) |

## LEGACY: pipeline 3D lama (video #1–#26), tidak dipanggil pipeline aktif, tetap berfungsi
| Alat | Catatan |
|---|---|
| `produksi.sh` | "satu pintu" produksi lama; memanggil `gerbang.mjs`, `cek-sutradara.mjs`, `cek-gerak.sh`, `mix-audio.mjs`, `scribe_to_timeline.py` |
| `gerbang.mjs` (+ `checklist/`) | gerbang tahap dari `checklist/vNN.md` |
| `cek-sutradara.mjs` | ritme beat/kamera dari `remotion/src/vNN/`; masih disebut skill `breakdown` untuk video bernomor lama |
| `cek-visual.py` | perpaduan warna dari still (`style/palet.json`) |
| `cek-gerak.sh` (+ `gerak-target.json`), `ref-analyze.py` (+ `requirements-ref.txt`, `ref-analyze.SUMBER.txt`) | analisis gerak OpenCV; butuh venv `tools/.venv-ref/` |
| `animatic.mjs` | tabel timing per beat dari `remotion/src/vNN/VideoNN.tsx` |

## EXPERIMENTAL
Tidak ada di `tools/`. Eksperimen di luar folder ini: `sampel-hyperframes/` (renderer HyperFrames, tidak dipakai), `remotion/src/sampel/`.

## UNKNOWN: belum cukup bukti berfungsi
| Alat | Temuan |
|---|---|
| `ambil-aset.sh` | Mengunduh model glb CC0 dari `series-ai/jam-ready-assets` lewat `gh` (README lama salah menyebut "Kenney"). Menulis ke `/tmp/furn/` tanpa membuatnya, jadi kemungkinan gagal di container baru; belum diuji ulang. Aset lokal eksternal baru butuh ACC user. |
