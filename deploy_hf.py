"""Unggah website ke Space Static HTML milikmu. Jalankan sendiri setelah membaca README."""
import argparse
from pathlib import Path

def main():
    from huggingface_hub import HfApi
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('space',help='Nama akun/nama Space yang sudah dibuat')
    args=parser.parse_args()
    if args.space.count('/')!=1:parser.error('Gunakan format akun/nama-space.')
    root=Path(__file__).resolve().parent
    needed=['README.md','LICENSES.md','index.html','assets/app.js','models/results.json','models/MobileNetV2.onnx',
            'models/EfficientNetB0.onnx','vendor/hand_landmarker.task']
    if not all((root/f).is_file() for f in needed):raise SystemExit('Ada berkas web yang belum lengkap.')
    api=HfApi()
    info=api.space_info(args.space)
    if info.sdk!='static':raise SystemExit('Gunakan Space Static HTML.')
    print('Tujuan https://huggingface.co/spaces/'+args.space)
    print('Berkas web bernama sama akan diganti. Riwayat Git tetap disimpan.')
    if input('Ketik UNGGAH untuk melanjutkan: ').strip()!='UNGGAH':return
    print(api.upload_folder(repo_id=args.space,repo_type='space',folder_path=root,
        allow_patterns=['index.html','README.md','LICENSES.md','assets/*','models/*','vendor/*'],
        commit_message='Publikasikan SignLearn dan hasil evaluasi model'))
    print('Periksa status Space dan buka URL langsung pada Settings.')
if __name__=='__main__':main()
