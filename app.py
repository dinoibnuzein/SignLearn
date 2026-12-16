"""SignLearn AI • Streamlit Community Cloud. Jalankan dengan python -m streamlit run app.py."""
from __future__ import annotations

import json
import mimetypes
import tempfile
from pathlib import Path

import streamlit as st
from streamlit.components.v1 import declare_component

ROOT = Path(__file__).resolve().parent
st.set_page_config(page_title="SignLearn • Alfabet SIBI", page_icon="🖐️", layout="wide")
st.html("""<style>
[data-testid="stMainBlockContainer"] {padding: 3.8rem 1rem 1.6rem;max-width:1400px}
[data-testid="stCustomComponentV1"] iframe {border:0;border-radius:15px}
@media (max-width:700px){[data-testid="stMainBlockContainer"]{padding-inline:.3rem}}
</style>""")
# Jaga tipe MIME yang digunakan browser untuk import module dan WebAssembly di Windows.
for ext, mime in {".mjs":"text/javascript", ".js":"text/javascript", ".wasm":"application/wasm",
                  ".onnx":"application/octet-stream",".task":"application/octet-stream"}.items():
    mimetypes.add_type(mime, ext)

# Iframe berkomunikasi dengan Streamlit hanya untuk inisialisasi dan tinggi tampilannya.
# Semua prediksi dan pemrosesan gambar dilakukan di browser oleh assets/app.js.
BRIDGE = """
<script>
(() => {
  const send=(type,extra={})=>window.parent.postMessage({isStreamlitMessage:true,type,...extra},'*');
  let prev=0;
  function resize(){
    const height=Math.ceil(document.body.getBoundingClientRect().height)+4;
    if(height!==prev){prev=height;send('streamlit:setFrameHeight',{height});}
  }
  window.addEventListener('message',event=>{
    if(event.source===window.parent && event.data?.type==='streamlit:render') resize();
  });
  const watcher=new ResizeObserver(resize);
  watcher.observe(document.body);
  window.addEventListener('load',resize);
  send('streamlit:componentReady',{apiVersion:1});
  resize();
})();
</script>
"""

def public_files():
    # Hanya aset tampilan. Jangan sajikan root repositori, .env, atau .git ke browser.
    files = [ROOT/'index.html']
    allowed = {'.css','.js','.mjs','.wasm','.svg','.webp','.jpg','.jpeg','.png','.ico',
               '.woff','.woff2','.ttf','.task','.onnx','.json','.txt'}
    for folder in ['assets','vendor','models']:
        base=ROOT/folder
        for item in sorted(base.rglob('*')):
            if (item.suffix.lower() in allowed and item.is_file()
                and item.resolve().is_relative_to(ROOT)
                and not any(part.startswith('.') for part in item.relative_to(ROOT).parts)):
                files.append(item)
    return tuple((p.relative_to(ROOT).as_posix(),p.stat().st_size,p.stat().st_mtime_ns) for p in files)

@st.cache_resource(show_spinner=False, max_entries=2)
def prepare_frontend(entries):
    # Temp terpisah membuat berkas proyek asli tetap sama setelah dijalankan.
    folder=tempfile.TemporaryDirectory(prefix='signlearn-ui-')
    dest=Path(folder.name)
    for name,_,_ in entries:
        target=dest/name
        target.parent.mkdir(parents=True,exist_ok=True)
        source=ROOT/name
        if name=='index.html':
            html=source.read_text(encoding='utf-8')
            if '</body>' not in html: raise ValueError('Tag penutup body pada index.html tidak ditemukan.')
            target.write_text(html.replace('</body>',BRIDGE+'</body>',1),encoding='utf-8')
        else:
            target.write_bytes(source.read_bytes())
    return folder

needed=['index.html','assets/app.js','assets/style.css','models/results.json',
        'models/MobileNetV2.onnx','models/EfficientNetB0.onnx','vendor/hand_landmarker.task',
        'vendor/vision/vision_bundle.mjs','vendor/ort/ort.wasm.min.js']
missing=[n for n in needed if not (ROOT/n).is_file()]
if missing:
    st.error('Letakkan app.py dan requirements.txt di folder hasil ekstraksi SignLearn_SiapPush.zip, sejajar dengan index.html.')
    st.write('Berkas yang belum ada',missing)
    st.stop()
try:
    data=json.loads((ROOT/'models/results.json').read_text(encoding='utf-8'))
    if not {'MobileNetV2','EfficientNetB0'} <= set(data['models']):
        raise ValueError('Hasil evaluasi kedua model belum lengkap.')
    for name in ('MobileNetV2','EfficientNetB0'):
        if (ROOT/'models'/f'{name}.onnx').stat().st_size<10000:
            raise ValueError(f'Periksa {name}.onnx. Pastikan model lengkap ikut di-push ke GitHub.')
    folder=prepare_frontend(public_files())
except (OSError,ValueError,KeyError,TypeError) as exc:
    st.error(f'Periksa models/results.json dan berkas web hasil ekspor Colab. {exc}')
    st.stop()

signlearn=declare_component('signlearn_sibi',path=folder.name)
signlearn(key='signlearn_sibi_app',default=None)

with st.expander('Ringkasan eksperimen dan unduhan CSV'):
    st.caption('Hasil diambil dari models/results.json pada repositori ini. Data uji menggunakan crop anotasi.')
    st.write('Model utama berdasarkan F1 makro validasi',data['default'])
    rows=[]
    for name,r in data['models'].items():
        rows.append({'Model':name,'Akurasi uji':f"{r['accuracy']:.2%}",
          'F1 makro uji':f"{r['f1']:.2%}",'F1 makro validasi':f"{r['val_f1']:.2%}",
          'Ukuran':f"{r['mb']:.2f} MB"})
    st.table(rows)
    report=ROOT/'experiments/hasil/perbandingan.csv'
    if report.is_file():
        st.download_button('Unduh perbandingan model',report.read_bytes(),
            file_name='perbandingan.csv',mime='text/csv',on_click='ignore')
    st.caption('Untuk akses kamera, buka aplikasi langsung di browser, berikan izin situs, dan gunakan satu tangan di tempat terang.')
