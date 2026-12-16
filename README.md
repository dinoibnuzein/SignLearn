---
title: SignLearn AI
emoji: 🖐️
colorFrom: green
colorTo: yellow
sdk: static
app_file: index.html
pinned: false
---

# SignLearn AI
![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Streamlit](https://img.shields.io/badge/Streamlit-FF4B4B?style=flat-square&logo=streamlit&logoColor=white)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-663399?style=flat-square&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)

![TensorFlow](https://img.shields.io/badge/TensorFlow-FF6F00?style=flat-square&logo=tensorflow&logoColor=white)
![MediaPipe](https://img.shields.io/badge/MediaPipe-007F8B?style=flat-square&logo=mediapipe&logoColor=white)
![ONNX Runtime Web](https://img.shields.io/badge/ONNX%20Runtime%20Web-29435C?style=flat-square&logo=onnx&logoColor=white)
![Google Colab](https://img.shields.io/badge/Google%20Colab-F9AB00?style=flat-square&logo=googlecolab&logoColor=black)
[**Buka live demo**](https://dinoibnuzein.github.io/signlearn-ai/) · [Notebook Colab](experiments/SignLearn_UAP_Colab.ipynb) · [Hasil eksperimen](experiments/hasil/perbandingan.csv)

**Latihan 24 huruf statis Sistem Isyarat Bahasa Indonesia (SIBI)**

Media belajar satu huruf per gambar melalui webcam, unggah foto, kamus, kuis, dan perbandingan dua model. Huruf J dan Z memerlukan gerakan. Model tidak mencakup frasa, tata bahasa atau percakapan. Semua inferensi berlangsung di browser, termasuk MediaPipe dan ONNX. Aplikasi tidak merekam atau mengunggah frame.

![Antarmuka SignLearn dengan pilihan model, kamera dan kandidat teratas](experiments/tampilan.png)

## Isi repositori

| Lokasi | Fungsi |
| --- | --- |
| [index.html](index.html) dan [assets](assets) | Antarmuka, kontrol kamera, kuis dan kamus |
| [models](models) | Dua model ONNX, metrik, grafik serta peta aktivasi |
| [vendor](vendor) | ONNX Runtime Web, MediaPipe dan WebAssembly lokal |
| [experiments](experiments) | Notebook, audit, log training dan prediksi per gambar |

## Menjalankan dari VS Code

1. Pasang [Python 3.10 atau lebih baru](https://www.python.org/downloads/), [Git](https://git-scm.com/downloads) dan [VS Code](https://code.visualstudio.com/). Browser Chrome atau Edge terbaru direkomendasikan.
2. Ekstrak ZIP ke folder tersendiri. Buka **File → Open Folder** dan pilih folder yang menampilkan index.html, README.md, models, assets dan vendor langsung di Explorer.
3. Tekan **Ctrl+Shift+B** untuk memulai server. Pilihan lain di Windows adalah klik dua kali Jalankan_Windows.bat, atau gunakan terminal berikut.
4. Server membuka alamat lokal di browser mulai dari http://127.0.0.1:8000. Bila port terpakai, lihat alamat yang dicetak di terminal. Biarkan terminal terbuka. Gunakan Ctrl+C untuk berhenti.

Windows, dari Terminal → New Terminal di VS Code

```powershell
py -3 jalankan.py
```

Jika perintah py tidak dikenali tetapi Python terpasang, gunakan `python jalankan.py`. Pada macOS atau Linux, gunakan `python3 jalankan.py`.

Seluruh runtime dan model web tersedia secara lokal. Tidak perlu pip, npm, atau GPU untuk membuka aplikasi. Jalankan melalui server lokal karena browser dapat memblokir pemuatan model dan WebAssembly bila index.html dibuka langsung.


## Cara mencoba

- Pilih gambar L untuk memeriksa apakah kedua model dapat dimuat. Gambar contoh adalah foto latihan yang sudah dipotong. Cek kemampuan pada foto baru secara terpisah.
- Buka Kamus, pilih huruf dan mulai latihan. Tunjukkan satu tangan utuh dengan cahaya cukup, lalu tahan hingga tiga pembacaan berturut-turut sama. Nilai awal ambang skor 80% adalah parameter antarmuka, bukan nilai akurasi atau probabilitas terkalibrasi.
- Mode otomatis memakai MediaPipe untuk mendeteksi tangan dan membuat crop persegi. Pada mode manual, ketuk lokasi tangan dan ubah ukuran bingkai. Mode manual memprediksi isi kotak meskipun tangan tidak terlihat. Kuis kamera selalu memakai deteksi otomatis.
- Gunakan tombol dua segitiga untuk membalik input bila arah tangan terbalik. Hasil dengan pencahayaan buruk atau latar baru dapat berbeda. Tombol matikan kamera, perpindahan halaman dan tab tersembunyi menghentikan stream.
- Kuis berisi sepuluh soal pilihan ganda atau sepuluh tantangan kamera. Tiap jawaban benar bernilai 10. Kuis merupakan sarana latihan. Periksa hasil eksperimen pada Analisis.

## Data dan metode

Sumber [Teguh Andriyanto, Mendeley Data V1, 2024](https://doi.org/10.17632/yhsgmynccf.1), CC BY 4.0. Gunakan folder multi-background tanpa augmentasi. Dari 7.200 gambar, 4 anotasi kosong, 5 anotasi ganda dan 3 label tidak sesuai nama file dikarantina. Total 7.188 gambar dari 1.440 ID pose. Sebanyak 809 grup melintasi split asli di antara gambar yang lolos. Pengelompokan ulang per huruf dan nomor pose menghasilkan 5.749 latih, 719 validasi dan 720 uji. Setiap kelas memiliki 30 foto uji. ID pose tidak menjamin pemeraga berbeda.

Model memakai input RGB 224 × 224, Adam, dropout 0,3, dan klasifikasi softmax 24 kelas. Tahap pertama melatih classifier pada fitur ImageNet beku. Tahap kedua membuka hingga 30 layer terakhir selain BatchNormalization dan menambahkan augmentasi ringan. Pilih checkpoint loss validasi minimum dalam setiap fase, lalu pilih fase dan model berdasarkan F1 makro validasi tertinggi. Dataset uji memakai kotak anotasi. Pengukuran ini tidak mewakili keberhasilan seluruh proses kamera.

## Hasil dan analisis

<!-- METRICS -->
| Model | F1 validasi | Akurasi uji | F1 uji | Ukuran ONNX |
|---|---:|---:|---:|---:|
| MobileNetV2 | 91,50% | 89,58% | 89,48% | 9.02 MB |
| EfficientNetB0 | 90,08% | 91,81% | 91,89% | 16.20 MB |

Model utama **MobileNetV2** dipilih berdasarkan F1 makro validasi. Set uji berisi 720 gambar.

**MobileNetV2** memakai 20 epoch awal dan 15 epoch fine-tuning. F1 validasi fase awal 85,84%. F1 validasi fase fine-tuning 91,50%. Fase terpilih adalah fine-tuning. Median inferensi satu gambar pada GPU sebesar 6.35 ms. Kekeliruan terbanyak (10 gambar per pasangan) terjadi ketika Y terbaca L.

**EfficientNetB0** memakai 20 epoch awal dan 15 epoch fine-tuning. F1 validasi fase awal 87,44%. F1 validasi fase fine-tuning 90,08%. Fase terpilih adalah fine-tuning. Median inferensi satu gambar pada GPU sebesar 13.05 ms. Kekeliruan terbanyak (8 gambar per pasangan) terjadi ketika N terbaca M.

<!-- END_METRICS -->

Grafik dan confusion matrix tersedia di halaman **Analisis**. Grad-CAM menunjukkan contoh aktivasi dari gambar uji yang tetap. Hasil lengkap juga tersedia di [models/results.json](models/results.json).

## Analisis kesalahan

| MobileNetV2 | EfficientNetB0 |
| --- | --- |
| ![Kurva MobileNetV2](models/MobileNetV2-history.png) | ![Kurva EfficientNetB0](models/EfficientNetB0-history.png) |
| ![Matriks MobileNetV2](models/MobileNetV2-matrix.png) | ![Matriks EfficientNetB0](models/EfficientNetB0-matrix.png) |

Baris matriks menunjukkan label sebenarnya dan kolom menunjukkan prediksi. Perbedaan hasil kamera dapat berasal dari pencahayaan, jarak, dan kotak tangan. [Lembar uji webcam](experiments/uji_webcam.csv) memisahkan keberhasilan deteksi dari klasifikasi.

## Training dengan Google Colab

1. Buat folder `MyDrive/SignLearn_UAP/` di Google Drive. Letakkan **SignLearn_VSCode.zip** di sana tanpa ekstraksi. Jika hanya memiliki GitHub, gunakan **Code → Download ZIP** dan ganti nama hasil unduhan menjadi SignLearn_VSCode.zip.
2. Buka [notebook](experiments/SignLearn_UAP_Colab.ipynb) di [Google Colab](https://colab.research.google.com/). Pilih Runtime → Change runtime type → GPU. Jalankan sel berurutan dan izinkan mount Drive. Dataset berasal dari [Mendeley Data V1](https://data.mendeley.com/datasets/yhsgmynccf/1) dan diunduh oleh kode. Jika gagal, simpan arsip Download All sebagai SIBI.zip di folder yang sama.
3. Gunakan mode utama untuk maksimal 20 epoch awal dan 15 epoch fine-tuning, atau demo untuk 20 + 3. Jika sesi putus, jalankan ulang dengan MODE dan RUN_ID yang sama agar checkpoint dipulihkan. Ganti RUN_ID jika mengubah konfigurasi.
4. Setelah sel terakhir selesai, unduh **SignLearn_SiapPush.zip** dari `MyDrive/SignLearn_UAP/sibi_v1_utama/` atau `sibi_v1_demo/` sesuai mode. Ekstrak ke folder baru, lalu buka di VS Code dan uji ulang. ZIP ini sudah memuat model, grafik, hasil CSV serta tabel README dari run itu. Berkas notebook di dalam ZIP berasal dari template. Jika mengedit kode di Colab, unduh salinan notebook terakhir dan gantikan salinan di experiments.
5. Jika repo sudah mempunyai perubahan lokal, bandingkan perubahan sebelum menyalin hasil baru. Perbarui models, experiments/hasil, notebook dan ringkasan hasil README bersama-sama. Pertahankan folder .git dan modifikasi lokal.

## Push pertama ke GitHub

Konfigurasi ini memakai akun **dinoibnuzein** dan nama repositori **signlearn-ai**. Bila nama berbeda, ubah remote dan tautan demo pada README.

1. Login ke GitHub, lalu [buat repositori kosong](https://github.com/new?name=signlearn-ai). Pilih nama signlearn-ai dan visibilitas Public jika siap membagikan proyek melalui GitHub Pages gratis. Biarkan pilihan inisialisasi README, .gitignore dan lisensi tidak tercentang.
2. Buka folder proyek yang telah diuji di VS Code. Untuk UAP setelah training, pakai hasil ekstraksi SignLearn_SiapPush.zip. Jangan menjalankan perintah dari folder induk yang berisi arsip dan dokumen lain.
3. Jalankan langkah berikut sekali dari terminal. Pastikan daftar pada `git status` tidak memuat data mentah, token, atau berkas pribadi.

```bash
git init -b main
git add .
git status
git commit -m "Tambahkan aplikasi SignLearn, dua model SIBI, dan evaluasi"
git remote add origin https://github.com/dinoibnuzein/signlearn-ai.git
git push -u origin main
```

Jika Git meminta identitas commit, atur nama dan email commit di konfigurasi Git lokal. Selesaikan autentikasi GitHub di browser bila diminta. Jika remote origin sudah ada, periksa dengan `git remote -v`. Untuk repo yang sudah berisi commit, clone terlebih dahulu dan salin perubahan ke dalam clone. Hindari force push.

Untuk perubahan berikutnya di repo yang sama, gunakan `git add .`, `git status`, `git commit -m "Perbarui hasil eksperimen"`, lalu `git push`.

## Deployment melalui GitHub Pages

1. Di repositori, buka **Settings → Pages**. Pada **Build and deployment**, pilih **Deploy from a branch**. Pilih branch **main** dan folder **/(root)** lalu **Save**.
2. Tunggu publikasi selesai, lalu gunakan **Visit site**. Uji dua model dengan foto L serta input tangan sungguhan. Akses kamera memerlukan HTTPS atau localhost. Coba juga dari jendela privat agar izin akses kedua link teruji.
3. Jika muncul 404, cek bahwa index.html ada di root dan publikasi berhasil di tab Actions. Jika model gagal dimuat, pastikan models dan vendor ikut masuk ke repo serta mempertahankan nama file dan kapitalisasinya. Akses Pages memakai alamat HTTPS, bukan tampilan file index.html pada GitHub.

| Kolom pengumpulan | Alamat setelah publikasi |
| --- | --- |
| Link project | [github.com/dinoibnuzein/signlearn-ai](https://github.com/dinoibnuzein/signlearn-ai) |
| Link live demo | [dinoibnuzein.github.io/signlearn-ai](https://dinoibnuzein.github.io/signlearn-ai/) |

Jika sudah menggunakan Hugging Face Spaces, isi kolom demo dan tautan di awal README dengan alamat HTTPS Space tersebut. Gunakan SDK Static HTML dan unggah index.html, README.md, LICENSES.md, assets, models serta vendor ke root. Hosting tambahan bersifat opsional.

[Dokumentasi GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [Sumber dan lisensi](LICENSES.md)
