# E1 #07: Kalau Carport Dijadikan Kamar? (format eksperimen "Kalau...")

## Persetujuan
- [x] Topik: 30 Nov 2026 (pilihan C; format "Kalau..., apa yang terjadi?", `KEPUTUSAN.md`)
- [x] Naskah: 30 Nov 2026 (hook A, 155 kata, `naskah/e07-carport.txt`)
- [x] VO final: 30 Nov 2026 (Gemini Achernar, 68,2 dtk)
- [ ] Style reference (`referensi/e1-07/style-3still.jpg`, `sheet-semua-adegan.jpg`)
- [ ] Render penuh

## Riset
`riset/2026-11-30-carport-jadi-kamar.md`

## Catatan VO (30 Nov)
- Model gemini-2.5-flash-preview-tts kena kuota (429); dipakai gemini-3.1-flash-tts-preview, suara Achernar.
- Take 1 (gaya #06): 70,1 dtk, F0 182 Hz. Take 2 ("tenang dan datar"): 73,7 dtk, F0 171 Hz. Final = take 2 + `atempo=1.08`: 68,2 dtk, 2,27 kata/dtk.
- `cek_suara`: p90 276 Hz (batas 275), selisih 1 Hz, sama di kedua take; diterima user (ACC). Take lain di `audio/_lama/`.

## Rencana adegan (dari VO final; skill: isometric-animation + threejs-animation, breakdown 1 momen)
| Detik | VO | Visual | Kamera |
|---|---|---|---|
| 0–10,2 | Hook + "tembok naik, atap disambung" | Rumah tipe 36 dengan carport kiri; mobil mundur ke jalan; dinding kamar tumbuh (sumbu Y), atap genteng turun, jendela muncul; pelacak domino 1-2-3 muncul | perspektif, orbit depan kanan ke kiri |
| 10,2–19 | Pertama: lantai cor tipis | X-ray: tanah tembus, pondasi batu kali rumah vs lantai cor tipis miring (oranye); panah beban; retak diagonal | perspektif samping kiri, rendah |
| 19–28,2 | Kedua: garis sempadan | Deret rumah, pita biru area sempadan + garis putus; kamar baru memerah; chip Teguran → Perintah bongkar | tele/isometrik |
| 28,2–37,6 | Ketiga: mobil ke jalan | Mobil parkir di jalan, mobil lain tertahan; kartu Perda DKI 5/2014 Ps. 140 | perspektif jalan |
| 37,6–45,5 | Kasus Jl. Ambon | Ilustrasi garasi di trotoar, dibongkar (panel jatuh memudar) | perspektif |
| 45,5–52,5 | Warung | Lapak + etalase + rak + tenda terpal di carport; chip NIB | perspektif dekat |
| 52,5–61,9 | Yang aman | Tele sempadan "cek ke pemda"; x-ray pondasi telapak + kolom baru + PBG; lapak dilipat | tele → perspektif |
| 61,9–68,6 | Penutup | Gema hook: mobil kembali, chip KAMAR? WARUNG? TETAP CARPORT? | perspektif |

Kode: `remotion/src/e1/Carport07.tsx` (komposisi `Carport07`), memakai ulang helper `Tipe06.tsx` (diekspor).

## Revisi R1 (30 Nov): skill remotion-3d-skill
- User minta pakai github.com/yusqohid/remotion-3d-skill. Diperiksa: kode R3F murni, MIT, tanpa API AI. Salinan: `pustaka-skill/remotion-3d-skill/`.
- Dipakai lewat `kit3d.tsx`: `Sloof` (dari StructuralCutaway: beton tembus + besi + sengkang) di adegan x-ray, `PanahGaya` (dari ForceVectorArrow) untuk beban tembok baru, `drift()` (handheldDrift) di semua shot perspektif, `spring` Remotion untuk tembok baru yang turun.
- Adegan x-ray ditambah push-in ke sambungan pondasi rumah vs lantai carport; rumah lama tembus pandang saat x-ray.
