import {FilesetResolver,HandLandmarker} from '../vendor/vision/vision_bundle.mjs';
const $=id=>document.getElementById(id);
const icons={
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 116 0c0 2.7-3 2.4-3 5m0 3v.1"/>',
 close:'<path d="M6 6l12 12M18 6L6 18"/>',
 camera:'<rect x="2" y="5" width="14" height="14" rx="3"/><path d="M16 10l6-4v12l-6-4z"/>',
 stop:'<rect x="5" y="5" width="14" height="14" rx="2"/>',
 upload:'<path d="M12 16V3M6 9l6-6 6 6M4 14v6h16v-6"/>',
 shield:'<path d="M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8 12l3 3 5-6"/>',
 flip:'<path d="M12 2v20M8 5v14H2zM16 5v14h6z"/>'
};
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+icons[k]+'</svg>'}
document.querySelectorAll('[data-icon]').forEach(x=>x.insertAdjacentHTML('afterbegin',icon(x.dataset.icon)));
$('help').onclick=()=>$('guide').showModal();
$('close').onclick=$('done').onclick=()=>$('guide').close();
const meta=await fetch('models/results.json',{cache:'no-store'}).then(r=>r.json()).catch(()=>null);
if(!meta){
 $('failure').hidden=false;
 $('failure').textContent='Model tidak ditemukan. Jalankan server dari folder utama dan pastikan folder models lengkap.';
 throw Error('Model belum tersedia');
}
const letters=meta.labels, modelNames=Object.keys(meta.models);
const pct=x=>(x*100).toLocaleString('id-ID',{minimumFractionDigits:1,maximumFractionDigits:1})+'%';
const photo=l=>'assets/letters/'+l+'.webp';
const picture=l=>'<img src="'+photo(l)+'" alt="Isyarat huruf '+l+'" width="224" height="224" style="height:auto">';
const tile=l=>'<button class="tile" aria-label="Huruf '+l+'" data-l="'+l+'">'+picture(l)+'<b>'+l+'</b></button>';
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
for(const id of ['model','plotmodel']){
 for(const name of modelNames)$(id).add(new Option(name,name));
 $(id).value=meta.default;
}
let center=[.5,.5];
let stream=null, attempt=0, lastPhoto=null, dir=false, busy=false, target=null, streak=[], latest=null;
let cameraQuiz=null, detector=null, rawResults=null;
const modelCache=new Map();
const ctx=s=>s.getContext('2d',{willReadFrequently:true});
const shot=document.createElement('canvas'), crop=document.createElement('canvas');
crop.height=crop.width=meta.size;
const video=$('video'), still=$('still'), overlay=$('overlay');
const PAD=meta.pad, size=meta.size;
const instructions='Aktifkan kamera, unggah foto, atau pilih contoh untuk mulai.';
function badge(t,cls=''){$('state').textContent=t;$('state').className=cls}
function showRanks(top=[]){
 $('ranks').innerHTML=[0,1,2].map(i=>{
  const row=top[i];return '<div class="rank"><b>'+(row?row.l:'—')+'</b><div class="track"><div style="width:'+(row?row.p*100:0)+'%"></div></div><span>'+(row?pct(row.p):'—')+'</span></div>'
 }).join('');
}
const feedback=s=>{$('feedback').textContent=s};
function clear(t=instructions){
 rawResults=null;latest=null;streak=[];badge('Menunggu');showRanks();$('letter').textContent='?';
 $('key').textContent='Huruf terdeteksi';$('score').textContent='Belum ada';$('speed').textContent='';feedback(t);
}
function stop(){
 attempt++;
 stream?.getTracks().forEach(t=>t.stop());stream=null;
 video.srcObject=null;video.hidden=still.hidden=overlay.hidden=$('reset').hidden=true;
 $('empty').hidden=false;$('live').className='';$('live').lastElementChild.textContent='Kamera mati';
 $('camera').innerHTML=icon('camera')+'Aktifkan kamera';$('camera').disabled=false;
 lastPhoto=null;clear();
}
function report(e){
 console.error(e);stop();badge('Cek input','hold');
 feedback(e.name==='NotAllowedError'?'Akses ditolak. Izinkan kamera di pengaturan browser atau buka alamat HTTPS langsung.':
 e.name==='NotFoundError'?'Kamera tidak tersedia. Coba unggah foto.':
 'Gagal memproses. '+(e.message||'Coba muat ulang halaman.').slice(0,145));
}
async function loadModel(name){
 if(modelCache.has(name))return modelCache.get(name);
 const runtime=window.ort;
 if(!runtime)throw Error('Pastikan folder vendor/ort tersedia.');
 runtime.env.wasm.wasmPaths=new URL('vendor/ort/',document.baseURI).href;
 runtime.env.wasm.numThreads=1;
 if(!modelCache.has(name)){
  const job=runtime.InferenceSession.create('models/'+name+'.onnx',{executionProviders:['wasm']});
  modelCache.set(name,job);job.catch(()=>modelCache.delete(name));
 }
 return modelCache.get(name);
}
async function getDetector(){
 if(detector)return detector;
 const files=await FilesetResolver.forVisionTasks(new URL('vendor/vision/wasm',document.baseURI).href);
 detector=await HandLandmarker.createFromOptions(files,{
  baseOptions:{modelAssetPath:'vendor/hand_landmarker.task',delegate:'CPU'},
  runningMode:'IMAGE',numHands:1,minHandDetectionConfidence:.45,minHandPresenceConfidence:.45
 });
 return detector;
}
function readPhoto(source){
 const w=source.videoWidth||source.naturalWidth||source.width,h=source.videoHeight||source.naturalHeight||source.height;
 const ratio=Math.min(1,960/Math.max(w,h));shot.width=Math.round(w*ratio);shot.height=Math.round(h*ratio);
 const g=ctx(shot);if(dir){g.translate(shot.width,0);g.scale(-1,1)}
 g.drawImage(source,0,0,shot.width,shot.height);
}
function bbox(points){
 const w=shot.width,h=shot.height;
 let xs=points.map(p=>p.x*w),ys=points.map(p=>p.y*h);
 const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
 const side=Math.min(w,h,Math.round(Math.max(r-l,b-t)*PAD));
 return [Math.max(0,Math.min(w-side,Math.round((r+l-side)/2))),Math.max(0,Math.min(h-side,Math.round((t+b-side)/2))),side];
}
function displayResult(top,ms,live,note){
 rawResults={top,ms,live,note};
 const p=top[0],pass=p.p>=Number($('threshold').value)/100;
 if(!pass)streak=[];else streak=streak.concat(p.l).slice(-3);
 const stable=pass&&(!live||(streak.length===3&&streak.every(l=>l===p.l)));
 latest=stable?p.l:null;
 showRanks(top);$('letter').textContent=latest||'?';
 $('key').textContent=stable?'Skor model':'Skor kandidat teratas';
 $('score').textContent=pct(p.p);$('speed').textContent=ms+' ms · inferensi';
 badge(stable?'Terbaca':pass?'Tahan pose':'Skor rendah',stable?'ok':'hold');
 const msg=!pass?'Di bawah ambang. Coba dekatkan tangan dan perbaiki pencahayaan.':
 !stable?'Pertahankan posisi tangan sebentar.':
 target?(target===latest?'Sesuai contoh huruf '+target+'.':'Model membaca '+latest+'. Coba ulangi isyarat '+target+'.'):
 'Kandidat terkuat adalah huruf '+latest+'.';
 feedback(note+msg);
}
async function processFrame(source,id,kind){
 const live=kind==='live',example=kind==='example';
 const name=$('model').value;
 const session=await loadModel(name);
 const manual=$('manual').checked&&!cameraQuiz;
 let det=null;if(!example&&!manual)det=await getDetector();
 if(id!==attempt)return;
 readPhoto(source);
 const w=shot.width,h=shot.height;
 if(!live){still.width=w;still.height=h;ctx(still).drawImage(shot,0,0);still.hidden=false}
 overlay.width=w;overlay.height=h;overlay.hidden=false;
 let box=[0,0,w],note=example?'Contoh data latih. ':'';
 if(!example){
  if(manual){
   const side=Math.round(Math.min(w,h)*Number($('boxSize').value)/100);
   box=[Math.max(0,Math.min(w-side,Math.round(center[0]*w-side/2))),Math.max(0,Math.min(h-side,Math.round(center[1]*h-side/2))),side];
   note='Bingkai manual. ';
  }else{
  const hands=det.detect(shot).landmarks;
  if(!hands.length){
   if(live){clear('Tangan belum terlihat. Posisikan tangan utuh di tengah dengan cahaya yang cukup.');return}
   clear('Tangan tidak terdeteksi. Coba bingkai manual di bawah kamera atau gunakan foto yang lebih terang.');badge('Tanpa tangan','hold');return;
  }
  box=bbox(hands[0]);
  }
  const g=ctx(overlay);g.lineWidth=Math.max(2,w/220);g.strokeStyle='#daff95';
  if(manual)g.strokeStyle='#ff9e61';
  g.strokeRect(box[0],box[1],box[2],box[2]);
 }
 const [x,y,s]=box;
 const c=ctx(crop);c.drawImage(shot,x,y,s,s,0,0,size,size);
 const bytes=c.getImageData(0,0,size,size).data;
 const rgb=new Float32Array(size*size*3);
 for(let i=0,j=0;i<bytes.length;i+=4){rgb[j++]=bytes[i];rgb[j++]=bytes[i+1];rgb[j++]=bytes[i+2]}
 const input=new window.ort.Tensor('float32',rgb,[1,size,size,3]);
 const t=performance.now(),out=await session.run({rgb:input}),ms=Math.round(performance.now()-t);
 if(id!==attempt||name!==$('model').value)return;
 const probs=out[session.outputNames[0]].data;
 const top=letters.map((l,i)=>({l,p:probs[i]})).sort((a,b)=>b.p-a.p).slice(0,3);
 displayResult(top,ms,live,note);
}
async function runCamera(){
 if(stream){stop();return}
 stop();const id=attempt;
 try{
  if(!navigator.mediaDevices?.getUserMedia)throw Error('Gunakan localhost atau HTTPS untuk kamera.');
  $('camera').disabled=true;feedback('Menunggu izin kamera…');
  const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
  if(id!==attempt){media.getTracks().forEach(t=>t.stop());return}
  stream=media;video.srcObject=stream;await video.play();if(id!==attempt)return;
  video.hidden=false;$('empty').hidden=true;$('live').className='on';$('live').lastElementChild.textContent='Kamera aktif';
  $('camera').innerHTML=icon('stop')+'Matikan kamera';$('camera').disabled=false;feedback('Memuat model dan pendeteksi tangan…');
  while(stream&&id===attempt){
   if(!busy&&video.readyState>=2){
    busy=true;try{await processFrame(video,id,'live')}finally{busy=false}
   }
   await new Promise(r=>setTimeout(r,100));
  }
 }catch(e){if(id===attempt)report(e)}
}
async function usePhoto(source,kind){
 stop();const id=attempt;
 try{
  lastPhoto={source,kind};$('empty').hidden=true;$('reset').hidden=false;
  $('live').lastElementChild.textContent=kind==='example'?'Foto latihan':'Foto unggahan';
  feedback('Menyiapkan model dan foto…');badge('Memproses');
  await processFrame(source,id,kind);
 }catch(e){if(id===attempt)report(e)}
}
$('camera').onclick=runCamera;$('reset').onclick=stop;
$('upload').onclick=()=>$('file').click();
$('file').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 if(f.size>12e6){feedback('Pilih gambar di bawah 12 MB.');return}
 try{const img=await createImageBitmap(f);await usePhoto(img,'photo')}catch(err){report(err)}
};
$('flip').onclick=()=>{
 dir=!dir;$('flip').setAttribute('aria-pressed',dir);video.style.transform=dir?'scaleX(-1)':'';
 clear(dir?'Input dibalik horizontal.':'Arah gambar dikembalikan.');
 if(lastPhoto)usePhoto(lastPhoto.source,lastPhoto.kind)
};
$('model').onchange=()=>{clear('Model diganti. Tunjukkan satu tangan.');if(lastPhoto)usePhoto(lastPhoto.source,lastPhoto.kind)};
$('threshold').oninput=e=>{
 $('value').textContent=e.target.value+'%';
 if(rawResults&&!rawResults.live){const {top,ms,note}=rawResults;displayResult(top,ms,false,note)}
 else clear('Ambang diperbarui. Tahan pose untuk prediksi stabil.');
};
$('samples').innerHTML=[...'ABCDILVY'].map(tile).join('');
$('samples').onclick=async e=>{
 const btn=e.target.closest('[data-l]');if(!btn)return;
 const img=btn.querySelector('img');try{await img.decode();await usePhoto(img,'example');$('screen').scrollIntoView({block:'center'})}catch(err){report(err)}
};
function reframe(){
 clear('Arahkan tangan ke posisi bingkai.');
 if(lastPhoto)usePhoto(lastPhoto.source,lastPhoto.kind)
}
$('manual').onchange=reframe;
$('boxSize').onchange=()=>{$('manual').checked=true;reframe()};
$('center').onclick=()=>{center=[.5,.5];$('manual').checked=true;reframe()};
overlay.onclick=e=>{
 if(!$('manual').checked||cameraQuiz||lastPhoto?.kind==='example')return;
 const r=overlay.getBoundingClientRect();
 const s=Math.min(r.width/overlay.width,r.height/overlay.height);
 center=[(e.clientX-r.left-r.width/2)/s/overlay.width+.5,(e.clientY-r.top-r.height/2)/s/overlay.height+.5];reframe()
};
window.addEventListener('pagehide',stop);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&stream)stop()});
const text={
 A:'Kepalkan jari dan letakkan ibu jari di samping telunjuk.',
 B:'Rapatkan empat jari ke atas. Lipat ibu jari ke depan telapak.',
 C:'Lengkungkan jari dan ibu jari sehingga terbentuk ruang seperti C.',
 D:'Arahkan telunjuk ke atas. Pertemukan ujung jari lainnya dengan ibu jari.',
 E:'Tekuk keempat jari ke arah ibu jari yang dilipat di depan telapak.',
 F:'Satukan ujung telunjuk dan ibu jari. Rentangkan tiga jari lainnya.',
 G:'Arahkan telunjuk dan ibu jari mendatar, beri sedikit jarak.',
 H:'Rapatkan telunjuk dan jari tengah, lalu arahkan keduanya ke samping.',
 I:'Angkat kelingking. Lipat jari lain dan tahan dengan ibu jari.',
 K:'Buka telunjuk dan jari tengah. Tempatkan ibu jari di antaranya.',
 L:'Buka ibu jari dan telunjuk hingga membentuk sudut siku-siku.',
 M:'Lipat tiga jari di atas ibu jari, sehingga ujung ibu jari berada dekat kelingking.',
 N:'Lipat telunjuk dan jari tengah di atas ibu jari.',
 O:'Lengkungkan jari hingga ujungnya menyentuh ibu jari membentuk lingkaran.',
 P:'Bentuk posisi K lalu arahkan jari tengah ke bawah.',
 Q:'Bentuk posisi G lalu arahkan kedua ujung jari ke bawah.',
 R:'Silangkan telunjuk dan jari tengah ke atas.',
 S:'Kepalkan tangan dengan ibu jari di depan jari yang terlipat.',
 T:'Selipkan ibu jari di antara telunjuk dan jari tengah.',
 U:'Rapatkan telunjuk dan jari tengah mengarah ke atas.',
 V:'Buka telunjuk dan jari tengah membentuk huruf V.',
 W:'Rentangkan telunjuk, jari tengah, dan jari manis.',
 X:'Tekuk telunjuk seperti kait dan lipat jari lainnya.',
 Y:'Rentangkan ibu jari dan kelingking, lipat tiga jari lainnya.'
};
$('alphabet').innerHTML=letters.map(tile).join('');
function focusLetter(l){
 $('focus').innerHTML=picture(l)+'<div><h2>Huruf '+l+'</h2><p>'+text[l]+'</p><button class="primary" id="practiceIt">Latih huruf '+l+' →</button></div>';
 $('practiceIt').onclick=()=>{location.hash='latihan/'+l};
 $('alphabet').querySelectorAll('button').forEach(b=>b.toggleAttribute('aria-current',b.dataset.l===l));
}
$('alphabet').onclick=e=>{const l=e.target.closest('[data-l]')?.dataset.l;if(l){focusLetter(l);$('focus').scrollIntoView({block:'nearest'})}};
const panel=$('play');
function quizMenu(){
 panel.innerHTML='<h2>Pilih cara bermain</h2><p>Sepuluh soal acak. Setiap jawaban benar bernilai 10 poin.</p><button class="primary" id="visual">Tebak huruf dari foto</button><button class="secondary" id="motion">Peragakan lewat kamera</button><p>Kuis kamera menilai kecocokan prediksi model dengan target. Gunakan sebagai latihan, karena model bisa salah.</p>';
 $('visual').onclick=()=>visualQuiz(shuffle(letters).slice(0,10),[]);
 $('motion').onclick=()=>{cameraQuiz={questions:shuffle(letters).slice(0,10),answers:[]};location.hash='kuis/kamera'};
}
function finish(questions,answers){
 const n=answers.filter((a,i)=>a===questions[i]).length;
 panel.innerHTML='<h2>Latihan selesai</h2><strong>'+10*n+'/100</strong><p>'+n+' jawaban benar dari 10 soal.</p><p>'+questions.map((q,i)=>q===answers[i]?q+' ✓':q+' (jawaban '+answers[i]+')').join(' &nbsp; · &nbsp; ')+'</p><button class="primary" id="again">Main lagi</button>';
 $('again').onclick=quizMenu;
}
function visualQuiz(questions,answers){
 const n=answers.length;if(n===questions.length){finish(questions,answers);return}
 const q=questions[n],options=shuffle([q,...shuffle(letters.filter(l=>l!==q)).slice(0,3)]);
 panel.innerHTML='<div class="line"><b>Soal '+(n+1)+' / 10</b><span>'+answers.filter((a,i)=>a===questions[i]).length*10+' poin</span></div><progress max="10" value="'+n+'"></progress><h2>Huruf apa ini?</h2><img class="quizphoto" src="'+photo(q)+'" alt="Contoh isyarat yang perlu ditebak"><div class="options">'+options.map(l=>'<button class="secondary">'+l+'</button>').join('')+'</div><p id="remark" role="status"></p><button class="primary" id="next" hidden>Lanjut →</button>';
 const buttons=panel.querySelectorAll('.options button');
 buttons.forEach(b=>b.onclick=()=>{
  answers.push(b.textContent);
  buttons.forEach(x=>{x.disabled=true;if(x.textContent===q)x.classList.add('right')});
  if(q!==b.textContent)b.classList.add('wrong');
  $('remark').textContent=q===b.textContent?'Benar!':'Jawaban yang tepat adalah '+q+'.';
  $('next').hidden=false;$('next').focus();$('next').onclick=()=>visualQuiz(questions,answers);
 });
}
const banner=document.createElement('div');banner.id='challenge';banner.hidden=true;$('practice').prepend(banner);
function cameraQuestion(){
 const {questions,answers}=cameraQuiz,i=answers.length;
 if(i===10){stop();$('practice').hidden=true;$('quiz').hidden=false;$('pick').hidden=true;finish(questions,answers);cameraQuiz=null;return}
 clear('Aktifkan kamera dan tahan posisi tangan.');
 banner.innerHTML='<b>Soal '+(i+1)+'/10 &nbsp; · &nbsp; Peragakan huruf '+questions[i]+'</b><button id="submitQ" class="primary">Kunci jawaban</button><button id="skipQ" class="secondary">Lewati</button><a href="#kuis">Keluar</a>';
 $('skipQ').onclick=()=>{answers.push('—');cameraQuestion()};
 $('submitQ').onclick=()=>{if(!stream||!latest){feedback('Tunggu sampai huruf terbaca stabil.');return}answers.push(latest);cameraQuestion()};
}
function plot(){
 const name=$('plotmodel').value,m=meta.models[name], n=m.history.length-m.head_epochs;
 const detail=(m.phase==='fine'?'fine-tuning':'pelatihan awal');
 const compare=n?' Setelah fine-tuning '+pct(m.by_phase.fine)+'.':'';
 $('details').innerHTML='<h3>'+name+'</h3><p>'+m.head_epochs+' epoch awal dan '+n+' epoch fine-tuning. F1 makro validasi awal '+pct(m.by_phase.head)+'.'+compare+' Bobot terpilih berasal dari '+detail+'.</p>'+
 '<img src="models/'+name+'-history.png" alt="Grafik akurasi dan loss per epoch"><h3>Confusion matrix</h3><p>Baris menunjukkan label asli, kolom menunjukkan hasil prediksi. Sel di luar diagonal menunjukkan kesalahan.</p><img src="models/'+name+'-matrix.png" alt="Confusion matrix 24 huruf"><h3>Grad-CAM</h3><p>Area terang menunjukkan bagian yang mendukung prediksi pada satu gambar uji berlabel '+m.sample+'. Ini contoh tetap dari evaluasi.</p><img src="models/'+name+'-cam.png" alt="Sampel dan peta aktivasi model">';
}
function analytics(){
 const c=meta.counts;
 $('split').textContent=c.train.toLocaleString('id-ID')+' latih   ·   '+c.val+' validasi   ·   '+c.test+' uji   ·   24 kelas';
 $('scores').innerHTML=modelNames.map(name=>{
  const m=meta.models[name];return '<tr><td>'+name+'</td>'+['accuracy','precision','recall','f1'].map(k=>'<td>'+pct(m[k])+'</td>').join('')+'<td>'+m.ms.toFixed(1)+' ms</td><td>'+m.mb.toFixed(2)+' MB</td></tr>'
 }).join('');
 $('metricnote').textContent='Model utama dipilih dari F1 makro validasi tertinggi ('+meta.default+'). Tabel memakai data uji dengan rata-rata makro untuk presisi, recall, dan F1. Waktu inferensi adalah median TensorFlow di '+meta.models[meta.default].device+' untuk satu gambar. Kinerja webcam bergantung pada perangkat dan lingkungan.';
 $('plotmodel').onchange=plot;plot();
}
const pages={
 latihan:['Latihan isyarat','Kenali 24 huruf statis SIBI melalui kamera atau foto.','practice'],
 kamus:['Kamus alfabet','Pilih huruf untuk melihat bentuk tangan. J dan Z memerlukan gerakan.','dictionary'],
 kuis:['Kuis isyarat','Uji ingatan atau praktikkan huruf yang sudah dipelajari.','quiz'],
 analisis:['Analisis model','Bandingkan dua model pada pembagian data yang sama.','analysis']
};
function route(){
 stop();
 const [slug,arg]=location.hash.slice(1).split('/');
 const k=Object.hasOwn(pages,slug)?slug:'latihan';
 const isCam=Boolean(k==='kuis'&&arg==='kamera'&&cameraQuiz);
 if(!isCam)cameraQuiz=null;
 const [name,desc,section]=pages[k];
 for(const [, ,s] of Object.values(pages))$(s).hidden=s!==(isCam?'practice':section);
 $('title').textContent=name;$('desc').textContent=desc;
 $('pick').hidden=k!=='latihan'&&!isCam;
 $('roi').hidden=$('examples').hidden=$('upload').hidden=isCam;
 if(isCam)$('manual').checked=false;
 target=k==='latihan'&&letters.includes(arg)?arg:null;
 banner.hidden=!target&&!isCam;
 if(target){banner.innerHTML='<b>Target latihan &nbsp; · &nbsp; Huruf '+target+'</b><span>'+text[target]+'</span><a href="#latihan">Latihan bebas</a>'}
 if(k==='kamus')focusLetter('A');
 if(k==='analisis')analytics();
 if(k==='kuis'){if(isCam)cameraQuestion();else quizMenu()}
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+k)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);route();
