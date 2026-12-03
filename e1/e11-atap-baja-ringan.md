# E1 #11: Bangun dari Nol #4, atap baja ringan (dynabolt dikurangi)

## Persetujuan
- [x] Topik: 3 Des 2026 (A, pakai rumus 3)
- [x] Naskah: 3 Des 2026 (137 kata, `naskah/e11-atap-baja-ringan.txt`)
- [x] VO final: 3 Des 2026 (Gemini Achernar, gemini-3.1-flash-tts-preview; atempo 1,15 → 62,1 dtk, F0 163 Hz, lolos `cek_suara`)
- [x] Sheet: 3 Des 2026
- [x] Render penuh: 3 Des 2026

## Render & QC
- `tools/render-bagian.sh`: 1875 frame, 0 frame rusak; 62,5 dtk. Loudness awal −15,5 LUFS (di luar ±1) → audio saja dinormalisasi ulang (`loudnorm I=-14 TP=-1.2`, video disalin): −14,5 LUFS, puncak −1,1 dB. `cek-mandiri` OK. MP4 dikirim (tanpa 540p).

## Riset
`riset/2026-12-03-atap-baja-ringan.md`

## Rencana adegan (rumus 3; `remotion/src/e1/Atap11.tsx`, komposisi `Atap11`)
| Detik | VO | Visual |
|---|---|---|
| 0–5,7 | Hook | Rumah tanpa atap, label bergaris "Belum ada atap" |
| 5,7–35,6 | 10 langkah | Waterpass meluncur di ring balok; tanda merah tiap 1,2 m; sepatu jatuh + dynabolt berputar masuk + debu; 6 kuda-kuda jatuh gravitasi (kamera bergetar); penopang sementara; batang pembagi tumbuh; ikatan angin tergambar; reng; genteng baris bawah ke atas; nok; "Kencangkan" |
| 35,6–48,4 | Versi asal cepat | Rewind ke sebelum sepatu, bangun ulang cepat: 1 dynabolt per sepatu, ring balok kusam retak; angin; atap bergetar lalu terangkat utuh & terbang, sepatu ikut tercabut |
| 48,4–55,4 | Maros (ilustrasi) | Gedung 3 lantai, lembar atap baja ringan terangkat bergiliran |
| 55,4–62,5 | Penutup | Rumah utuh, pil "Pernah bergeser kena angin?" |
