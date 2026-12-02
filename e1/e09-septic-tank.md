# E1 #09: Bangun dari Nol #2, septic tank (10 langkah, dasar tidak dicor)

## Persetujuan
- [x] Topik: 2 Des 2026 (lanjutan seri, urutan lebih panjang)
- [x] Naskah: 2 Des 2026 (147 kata, `naskah/e09-septic-tank.txt`)
- [x] VO final: 2 Des 2026 (Gemini Achernar, gemini-3.1-flash-tts-preview; take 2 + atempo 1,10 = 65,9 dtk, F0 159 Hz, lolos `cek_suara`; take 1 nada 185 Hz gagal)
- [x] Sheet: 2 Des 2026
- [x] Render penuh: 2 Des 2026

## Render & QC
- `tools/render-bagian.sh`: 1989 frame, 0 frame rusak; 66,3 dtk, −14,7 LUFS, puncak −1,3 dB; `cek-mandiri` OK. MP4 dikirim (tanpa 540p).

## Riset
`riset/2026-12-02-septic-tank.md`

## Rencana adegan (rumus 2; `remotion/src/e1/Septik09.tsx`, komposisi `Septik09`)
Satu rumah di belakang; tepi depan kavling = bidang potong, tangki/resapan/sumur terlihat dalam potongan tanah.
| Detik | VO | Visual |
|---|---|---|
| 0–7 | Hook "dasar nggak usah dicor?" | Lubang tergali tanpa dasar, pil merah, lalu tertutup lagi |
| 7–12,9 | 1 Lokasi | Patok, sumur muncul, garis jarak ≥10 m resapan–sumur |
| 12,9–14,9 | 2 Gali | Tanah di lubang turun, gundukan |
| 14,9–17 | 3 Cor dasar | Pelat dasar dicor menyusur |
| 17–19,4 | 4 Dinding bata | Bata lapis demi lapis |
| 19,4–23,8 | 5 Sekat | Sekat, butiran kotoran turun, lumpur di ruang 1 |
| 23,8–26,9 | 6 Plester | Warna plester menyapu kiri-kanan, pil "Kedap" |
| 26,9–32,2 | 7 Pipa masuk | Rumput tembus, pipa tumbuh dari rumah, miring |
| 32,2–36,5 | 8 Pipa keluar | Pipa ke resapan kerikil, tangki terisi, tetes cairan mengalir |
| 36,5–40,3 | 9 Ventilasi | Pipa tegak, gas keluar |
| 40,3–42,5 | 10 Tutup | Tutup cor jatuh memantul |
| 42,5–49 | Twist | Dasar lepas, level rendah "lama penuh", rembesan cokelat menjalar ke sumur, air sumur keruh |
| 49–58,6 | Data BPS | Kartu 27,07% menghitung naik |
| 58,8–66,3 | Penutup | Pilihan "terakhir disedot" |
