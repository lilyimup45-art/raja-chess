# Royal Chess — The King's Arena

Aplikasi catur berbasis web yang siap dipublikasikan dengan **GitHub Pages**.

## Fitur
- 1 HP untuk 2 pemain.
- Mode melawan Raja AI dengan 3 tingkat pencarian.
- Karakter Raja menggunakan foto yang disediakan.
- Balon dialog berisi ejekan/kalimat marah.
- Animasi mulut saat Raja berbicara (overlay CSS).
- Aturan legal catur dari chess.js: rokade, en passant, promosi, skak, skakmat, dan remis.
- Undo, restart, balik papan, riwayat langkah.

## Upload ke GitHub
1. Buat repository baru bernama `royal-chess`.
2. Upload **semua isi folder ini**, bukan folder ZIP-nya saja.
3. Pastikan `index.html`, `style.css`, `app.js`, dan folder `assets` ada di root repository.
4. Buka **Settings → Pages**.
5. Pada **Build and deployment**, pilih **Deploy from a branch**.
6. Pilih branch `main` dan folder `/ (root)`, lalu Save.
7. Tunggu proses deploy selesai. GitHub akan menampilkan alamat website.

## Catatan teknis
- chess.js 1.4.0 dimuat sebagai ES module dari jsDelivr, dan Google Fonts dari CDN; perlu internet.
- AI adalah minimax sederhana, bukan Stockfish.
- Gerakan mulut berupa animasi overlay CSS di atas foto. Karena sumbernya foto diam, animasi ini bukan sinkronisasi bibir video/3D.
- Jika posisi mulut kurang pas pada perangkat atau crop tertentu, sesuaikan `left` dan `top` pada `.mouth` di `style.css`.
