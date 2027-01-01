// Recognition and parsing are independent. Only confirmed text becomes tasks.
const folder=new URL('../vendor/ocr/',import.meta.url);
const key=s=>s.normalize('NFKD').replace(/\p{M}/gu,'').toLocaleLowerCase('fr-FR').trim().replace(/\s+/g,' ');
export const isCourses=s=>key(s)==='courses';
export function courseDraft(text,tasks=[]){
 const lines=String(text??'').split(/\r?\n/),seen=new Set(tasks.filter(t=>!t.done&&isCourses(t.list)).map(t=>key(t.title)));
 const items=[];let duplicates=0;
 for(let line of lines){
  line=line.trim().replace(/^(?:[-•*–—☐☑✓✔]\s*|\[(?: |x|X)\]\s*|\d{1,2}[.)]\s+)/u,'').trim().replace(/\s+/g,' ');
  if(!line||/^(?:liste (?:de |des )?courses|courses|liste|à acheter)\s*:?$/iu.test(line))continue;
  if(line.length>200)throw Error('Un article dépasse 200 caractères. Raccourcissez la ligne.');
  const id=key(line);if(seen.has(id)){duplicates++;continue}seen.add(id);items.push(line);
  if(items.length>100)throw Error('100 nouveaux articles maximum par import.');
 }
 return {items,duplicates};
}
let enginePromise=null;
function loadEngine(){
 if(globalThis.Tesseract?.createWorker)return Promise.resolve(globalThis.Tesseract);
 if(!enginePromise)enginePromise=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src=new URL('tesseract.min.js',folder).href;script.async=true;
  const timer=setTimeout(()=>fail(),30000);
  function fail(){clearTimeout(timer);script.remove();enginePromise=null;reject(Error('Moteur de lecture indisponible. Connectez-vous puis réessayez, ou saisissez la liste.'))}
  script.onerror=fail;script.onload=()=>{clearTimeout(timer);if(globalThis.Tesseract?.createWorker)resolve(globalThis.Tesseract);else fail()};document.head.append(script);
 });return enginePromise;
}
export async function scanCoursePhoto(file,{signal,onProgress=()=>{},rotation=0}={}){
 if(!file?.size||file.size>25*1024*1024||!/^image\/(?:jpeg|png|webp|bmp|gif|heic|heif|avif)$/i.test(file.type||''))throw Error('Choisissez une photo JPG, PNG ou autre image compatible, de 25 Mo maximum.');
 let worker=null,bitmap=null,aborted=false;const abort=()=>{aborted=true;if(worker)worker.terminate().catch(()=>{})};
 signal?.addEventListener('abort',abort,{once:true});
 try{
  if(signal?.aborted)throw Error('Lecture annulée.');
  onProgress('Préparation de la photo…',0);
  try{bitmap=await createImageBitmap(file)}catch{throw Error('Image non lisible par ce navigateur. Essayez en JPG ou PNG.')}
  // Respect the photo orientation and avoid allocating a huge OCR image on a phone.
  const scale=Math.min(1,2700/Math.max(bitmap.width,bitmap.height));
  const w=Math.max(1,Math.round(bitmap.width*scale)),h=Math.max(1,Math.round(bitmap.height*scale)),turned=rotation%180!==0;
  const canvas=document.createElement('canvas');canvas.width=turned?h:w;canvas.height=turned?w:h;
  const ctx=canvas.getContext('2d',{alpha:false});ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(rotation*Math.PI/180);ctx.drawImage(bitmap,-w/2,-h/2,w,h);bitmap.close();bitmap=null;
  const T=await loadEngine();if(aborted)throw Error('Lecture annulée.');
  worker=await T.createWorker('fra',1,{
   workerPath:new URL('worker.min.js',folder).href,corePath:new URL('core/',folder).href.replace(/\/$/,''),langPath:new URL('lang/',folder).href.replace(/\/$/,''),
   logger:m=>{if(aborted)return;if(m.status==='recognizing text')onProgress('Lecture du texte…',Math.round(m.progress*100));else onProgress('Chargement du lecteur…',Math.round((m.progress||0)*100));},
   errorHandler:()=>{} 
  });
  if(aborted)throw Error('Lecture annulée.');
  await worker.setParameters({tessedit_pageseg_mode:T.PSM.SPARSE_TEXT,preserve_interword_spaces:'0'});
  const result=await worker.recognize(canvas);if(aborted)throw Error('Lecture annulée.');
  return {text:result.data.text||'',confidence:result.data.confidence};
 }catch(e){if(aborted)throw Error('Lecture annulée.');throw e}
 finally{signal?.removeEventListener('abort',abort);if(bitmap)bitmap.close();if(worker)try{await worker.terminate()}catch{}}
}
