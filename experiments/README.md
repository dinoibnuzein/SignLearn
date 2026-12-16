# Reproduksi eksperimen

Buka SignLearn_UAP_Colab.ipynb di Google Colab. Petunjuk setiap tahap ada di notebook. Gunakan mode demo untuk 20 epoch awal dan 3 epoch fine-tuning, atau mode utama untuk maksimal 20 + 15. Ubah RUN_ID jika mengubah praproses, pembagian, epoch, atau arsitektur.

Folder hasil memuat keluaran eksperimen yang sama dengan models/results.json. Data lingkungan dan jadwal eksperimen ada di hasil/lingkungan.json. Pengukuran inferensi tidak mencakup deteksi tangan, jaringan atau pemuatan model.

- manifest.csv berisi nama sumber, grup, split, koordinat anotasi dan SHA-256 potongan gambar.
- karantina.csv mencatat 12 gambar yang dikeluarkan. distribusi.csv mencatat jumlah citra tiap huruf dan latar.
- Nama model diikuti head dan fine menandai log tiap epoch. Nilai seconds diukur lokal. Waktu pelatihan awal tidak mencakup ekstraksi fitur.
- Akhiran per-kelas dan prediksi menunjukkan laporan kelas serta prediksi test per gambar. perbandingan.csv memuat ringkasan.
- Folder models di root menyimpan model web, daftar kelas, grafik, dan data analisis. CSV memakai proporsi 0 sampai 1. Nilai di website ditampilkan dalam persen.
- Lembar uji webcam dapat diisi setelah demo dengan tangan sungguhan. Pisahkan kasus tanpa deteksi dari salah klasifikasi. Jangan gabungkan hasil tersebut dengan uji gambar.

Sel terakhir notebook membuat ZIP proyek dari template Drive dan hasil terbaru. Dokumentasikan perubahan yang kamu lakukan pada notebook dan sertakan salinannya saat melakukan push.
