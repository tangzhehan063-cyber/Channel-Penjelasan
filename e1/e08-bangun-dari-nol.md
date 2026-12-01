# E1 #08: Bangun dari Nol #1, rumah tipe 36 (sloof dilewati)

## Persetujuan
- [x] Topik/seri: 1 Des 2026 ("Bangun dari Nol", satu rumah tunggal)
- [x] Naskah: 1 Des 2026 (140 kata, `naskah/e08-bangun-dari-nol.txt`)
- [x] VO final: 1 Des 2026 (Gemini Achernar, gemini-3.1-flash-tts-preview, 59,5 dtk, lolos `cek_suara` tanpa atempo)
- [x] Style/sheet: 1 Des 2026
- [x] Render penuh: 1 Des 2026

## Render & QC
- `tools/render-bagian.sh`: 1797 frame, 0 frame rusak; 59,9 dtk, −15,0 LUFS, puncak −1,4 dB; `cek-mandiri` OK. MP4 + 540p dikirim ke user (video/*.mp4 tidak di-commit).

## Riset
`riset/2026-12-01-bangun-dari-nol.md`

## Rencana adegan (rumus 2; kode `remotion/src/e1/Bangun08.tsx`, komposisi `Bangun08`)
| Detik | VO | Visual |
|---|---|---|
| 0–6,8 | Hook "cor, tiang, atap, beres?" | Rumah naif: cor, 4 tiang, atap jatuh, goyah lalu runtuh; kavling-pulau kosong |
| 6,8–12,1 | 1 Bowplank | Patok + papan muncul stagger, benang patokan merah tergambar |
| 12,1–16,3 | 2 Galian & pondasi | Galian gelap melebar, gundukan tanah, batu kali jatuh tersusun |
| 16,3–21,4 | 3 Sloof | Kerangka besi (kit3d) lalu beton dicor menyusur keliling |
| 21,4–28,4 | 4 Bata & kolom | Bata lapis demi lapis dengan celah kolom, kolom praktis dicor naik |
| 28,4–31,9 | 5 Ring balok | Ring balok jatuh memantul |
| 31,9–36,1 | 6 Atap | Kuda-kuda, gevel, genteng per baris, pintu/jendela; "Rumah jadi" |
| 36,1–39,4 | Ulang tanpa sloof | Jam bangun mundur ke 6,5 dtk, lalu dibangun ulang cepat tanpa sloof |
| 39,4–48,8 | Akibat | Tanah sisi kanan turun, batu kali ikut turun, dinding retak, rumah miring, pintu bergetar macet |
| 48,8–52,8 | Sloof mengikat | Rumah lurus lagi, dinding tembus, sloof-kolom-ring balok menyala oranye |
| 52,8–59,9 | Penutup | 6 pilihan langkah muncul, ajakan komentar |
