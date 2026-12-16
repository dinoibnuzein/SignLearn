# SignLearn di Streamlit Community Cloud

Paket tambahan untuk folder SignLearn hasil ekspor Colab. Gunakan setelah tahap 10 agar model, grafik, dan laporan berasal dari eksperimen yang sama. Tidak perlu training ulang. Jika kamu sudah mengubah kode web, pertahankan versi kamu.

## 1. Persiapan

Ekstrak SignLearn_SiapPush.zip dari Drive dan buka folder hasil ekstraksi di VS Code. Masukkan app.py, requirements.txt, dan PANDUAN_STREAMLIT.md ke folder yang langsung berisi index.html, README.md, assets, models, vendor dan experiments. File model tidak disertakan dalam paket tambahan ini.

Jika mengekspor ulang dari notebook lama, tambahkan lagi tiga file ini sesudah ekspor. Jika kamu sudah mempunyai requirements.txt sendiri, gabungkan kebutuhan proyek dengan baris streamlit dari paket ini.

## 2. Uji lokal di Windows

Gunakan Python 3.12 bila tersedia. Buka Terminal → New Terminal dari folder proyek. Instal sekali dan jalankan aplikasi.

```powershell
python -m pip install -r requirements.txt
python -m streamlit run app.py
```

Jika perintah python tidak tersedia di Windows, gunakan py -3 di tempat python. Untuk menghindari konflik dengan lingkungan lain, kamu juga bisa memakai virtual environment terpisah.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m streamlit run app.py
```

Ikuti Local URL di terminal. Biasanya alamatnya http://localhost:8501. Gunakan perintah streamlit run untuk deployment ini. Tombol Ctrl+Shift+B, jalankan.py, dan Jalankan_Windows.bat dari paket awal masih membuka versi server statis. Untuk berhenti tekan Ctrl+C.

Uji kedua model dengan foto L, lalu coba webcam dengan izin kamera aktif. Pastikan menu Kamus, Kuis, Analisis serta unduh CSV bekerja. Jika kamera tidak diizinkan, buka aplikasi secara langsung, cek izin browser, dan coba unggah foto. Gunakan bingkai manual bila deteksi tangan sulit.

## 3. Simpan perubahan ke GitHub

Gunakan repositori dinoibnuzein/signlearn-ai dan branch main. Jika belum ada repo, ikuti bagian push pertama pada README lama. Pastikan folder models, vendor, assets dan experiments, serta index.html ikut masuk sebelum commit. Jangan unggah ZIP, data mentah, token, atau .venv.

Bila proyek awal sudah di-push dan terminal sudah ada di repositori yang benar, jalankan perintah berikut.

```bash
git add app.py requirements.txt PANDUAN_STREAMLIT.md
git status
git commit -m "Tambahkan deployment Streamlit untuk SignLearn"
git push
```

Pastikan app.py dan requirements.txt terlihat di root repositori pada GitHub. Jika proyek awal belum ikut di-push, tiga berkas ini saja tidak cukup untuk menjalankan aplikasi.

## 4. Publikasikan

1. Buka [Streamlit Community Cloud](https://share.streamlit.io/), login dan hubungkan GitHub.
2. Pilih Create app dan opsi deploy dari GitHub. Pilih repository dinoibnuzein/signlearn-ai, branch main, dan Main file path app.py.
3. Di Advanced settings, pilih Python 3.12 bila tersedia. Pilih subdomain yang masih kosong atau gunakan URL otomatis. Klik Deploy.
4. Setelah aplikasi terbuka, salin URL HTTPS yang benar dari browser. Uji melalui jendela privat, periksa akses penilai dan izin kamera. GitHub Pages tidak diperlukan.
5. Perbarui tautan Buka live demo di README.md dengan URL aktual Streamlit. Hapus bagian petunjuk GitHub Pages yang sudah tidak dipakai. Untuk README versi Streamlit, hapus juga metadata YAML Hugging Face di awal dokumen jika ada, mulai dari tanda --- pertama hingga tanda --- kedua. Pertahankan metode, analisis, tabel dan hasil pelatihan.

Teks yang dapat kamu gunakan untuk mengganti bagian deployment di README setelah mengganti URL_DEMO_AKTUAL dengan alamat aplikasi.

```markdown
## Deployment Streamlit

[Buka live demo](URL_DEMO_AKTUAL) · [Panduan instalasi](PANDUAN_STREAMLIT.md)

SignLearn berjalan di Streamlit Community Cloud dengan app.py sebagai entrypoint. Komponen web SignLearn memproses masukan kamera di browser menggunakan MediaPipe dan ONNX Runtime Web. Python membaca hasil evaluasi dan menyediakan unduhan CSV. Kedua model dilatih melalui Google Colab atau lingkungan TensorFlow yang sesuai.

Untuk menjalankan aplikasi secara lokal, gunakan python -m pip install -r requirements.txt kemudian python -m streamlit run app.py dari direktori utama repositori.
```

Setelah menyunting README, lakukan commit dan push kembali.

```bash
git add README.md
git commit -m "Perbarui tautan demo Streamlit"
git push
```

## 5. Pengumpulan UAP

- Project menggunakan URL repositori GitHub yang berisi seluruh source code dan notebook.
- Live demo menggunakan URL aplikasi Streamlit yang sudah terbit dan bisa dibuka penilai.
- Sampaikan bahwa website memakai Streamlit dengan komponen HTML, CSS dan JavaScript. MediaPipe mendeteksi tangan dan ONNX Runtime Web menjalankan klasifikasi di browser. Komponen tidak mengunggah foto dan video pengguna ke server Python.
- Pengukuran pada menu Analisis berasal dari gambar uji di models/results.json. Nilai tersebut tidak menjamin akurasi pada kamera fisik.

[Dokumentasi deployment](https://docs.streamlit.io/deploy/streamlit-community-cloud/deploy-your-app/deploy) · [Dependensi](https://docs.streamlit.io/deploy/streamlit-community-cloud/deploy-your-app/app-dependencies)
