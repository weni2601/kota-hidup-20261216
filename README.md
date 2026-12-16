# 🏙️ KOTA HIDUP

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=kota-hidup)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/weni2601/kota-hidup-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=kota-hidup)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/weni2601/kota-hidup-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=kota-hidup)

**Twist: setiap perbedaan yang kamu temukan MENGHIDUPKAN kota** — lampu menyala, bendera berkibar, tokoh bergerak, jam dinding maju, kembang api membesar — panel kanan makin hidup seiring meter Kehidupan Kota naik. **12 lokasi berbeda · 96 perbedaan · 3 mode · 12 stempel koleksi.**

## Cara main

Dua panel berdampingan: kiri kota yang tertidur, kanan kota yang bangun. Klik 8 perbedaan di panel mana pun sebelum kota kembali tidur. Tiap temuan menghidupkan adegan kanan dan menaikkan meter Kehidupan Kota; selesaikan level untuk mengumpulkan stempel lokasinya.

- **12 lokasi, 12 siluet berbeda**: Pelabuhan Fajar, Dapur Warung, Taman Kota, Stasiun Kereta, Bengkel Motor, Pasar Pagi, Perpustakaan, Pantai Mercusuar, Kebun Binatang Mini, Atap Kota Senja, Sawah & Lumbung, Festival Malam — tiap lokasi pelukis proseduralnya sendiri, bukan ganti warna.
- **96 perbedaan** (8 per level) dalam 9 jenis yang terlihat jelas: hilang, muncul, ganti warna mencolok, teks papan berubah, jam bergeser, lampu padam, ukuran membesar, posisi bergeser, arah hadap berbalik.
- **3 mode**: Santai (tanpa timer, 5 petunjuk), Kilat (90 detik per level + bonus waktu), Tantangan (3 kesalahan = gagal, 2 petunjuk).
- Peta rute kota dengan bintang per lokasi, koleksi 12 stempel, kombo beruntun, petunjuk terbatas dengan cooldown, penalti klik salah, seed harian deterministik (`?seed=` untuk membagikan susunan yang sama).

## Kontrol

- **Mouse / sentuh**: klik perbedaan di panel kiri atau kanan; klik lokasi & mode di peta.
- **Keyboard**: panah menggerakkan kursor cermin di kedua panel, **Enter** menandai, **H** petunjuk, **P** jeda, **M** senyap, **Esc** kembali ke peta.

## Teknologi

Canvas 2D murni, tanpa library, tanpa jaringan: semua adegan dilukis prosedural, semua suara disintesis WebAudio (gain konservatif, bisa disenyapkan). Buka `game/index.html` lewat server statis apa pun.

- `game/src/levels-12-locations.js` — data 12 lokasi, pemeran properti, 3 mode
- `game/src/differences-96.js` — penanaman 96 perbedaan deterministik per seed
- `game/src/painters-scenes.js` — 12 pelukis latar + pelukis properti beranimasi "hidup"
- `game/src/main-game.js` — peta rute, HUD, meter Kehidupan Kota, demo `?demo=`, panggung `?shot=`
- `game/src/audio-synth.js` — bunyi sintesis lembut + pengukur puncak offline
- `game/src/rng-seed.js` — RNG deterministik dari seed

Autopilot uji: `game/index.html?demo=<seed>` memainkan 12 level sampai tamat. Panggung screenshot: `?shot=cover|map|scene|win`.

Lisensi MIT.
