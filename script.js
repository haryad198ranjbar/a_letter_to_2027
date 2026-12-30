/* Vanilla JavaScript for the New Year letter. No libraries or backend. */
(() => {
'use strict';
const SAMPLE_ART = 'assets/sample-memories.jpg'; // illustrative photos
const $=id=>document.getElementById(id);
const defaultConfig={isGift:false,recipient:'',sender:'',message:'',closing:'',songTitle:'',songUrl:'',songImage:'',photos:[{src:'',caption:'A little moment',sample:0},{src:'',caption:'A day to remember',sample:1},{src:'',caption:'Something precious',sample:2},{src:'',caption:'Until the next chapter',sample:3}]};
const STORAGE='new-year-letter-2027-v1';
const safeParse=(s)=>{try{return JSON.parse(s)}catch{return null}};
const embedded=safeParse($('gift-config').textContent)||{};
let stored=null;try{if(!embedded.isGift)stored=safeParse(localStorage.getItem(STORAGE))}catch{}
function merge(c){return {...structuredClone(defaultConfig),...c,photos:defaultConfig.photos.map((p,i)=>({...p,...(c?.photos?.[i]||{})}))}}
let config=merge(embedded.isGift?embedded:(stored||embedded));let draft=null, active=0, opening=false, generation=0;
const editingAllowed=!config.isGift||new URLSearchParams(location.search).has('edit');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const positions=['0% 0%','100% 0%','0% 100%','100% 100%'];
const hasSample=true;
if(hasSample)document.documentElement.style.setProperty('--sample-art','url("'+SAMPLE_ART+'")');
function setPhoto(el,src,sample,indicator=false){
 el.classList.remove('sample','placeholder');el.style.removeProperty('--pos');el.querySelectorAll('img,.photo-placeholder').forEach(n=>n.remove());
 if(src){const img=document.createElement('img');img.src=src;img.alt='Personal memory';el.prepend(img)}
 else if(!config.isGift&&hasSample&&sample!==null&&sample!==undefined){el.classList.add('sample');el.style.setProperty('--pos',positions[sample%4])}
 else {el.classList.add('placeholder');if(indicator){const span=document.createElement('span');span.className='photo-placeholder';span.textContent='Add a photograph';el.append(span)}}
}
function validSong(value){try{const u=new URL(value.trim());if(u.protocol!=='https:'&&u.protocol!=='http:')return '';const host=u.hostname.toLowerCase();if(['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com','youtu.be'].includes(host))return u.href}catch{}return ''}
function render(){
 $('heroRecipient').textContent=config.recipient?'A little letter for '+config.recipient+'.':'A little letter for someone special.';
 $('peekRecipient').textContent=config.recipient?'For '+config.recipient:'For you';
 $('sealMark').textContent=config.recipient?Array.from(config.recipient.trim())[0]||'♡':'♡';
 $('letterTo').textContent=config.recipient?'Dear '+config.recipient+',':'To someone special,';
 $('letterMessage').textContent=config.message||(config.isGift?'':'[Your personal letter goes here.]\n\nWrite your own words using the Personalize button. This space is yours to fill.');
 $('letterSign').textContent=config.sender?'With love,\n'+config.sender:(config.isGift?'':'[Your name]');
 $('closingMessage').textContent=config.closing||(config.isGift?'':'[Your personal New Year wishes go here.]');
 const grid=$('scrapbook');grid.replaceChildren();
 config.photos.forEach((photo,i)=>{
  if(config.isGift&&!photo.src)return;
  const btn=document.createElement('button');btn.type='button';btn.className='memory-card reveal';btn.setAttribute('aria-label','Open memory photograph '+(i+1));btn.dataset.index=i;
  const visual=document.createElement('div');visual.className='photo';setPhoto(visual,photo.src,photo.sample,true);
  const cap=document.createElement('div');cap.className='caption';cap.dir='auto';cap.textContent=photo.caption||'A memory';
  btn.append(visual,cap);if(!photo.src&&!config.isGift){const tag=document.createElement('span');tag.className='sample-tag';tag.textContent=hasSample?'Sample photograph':'Photo placeholder';btn.append(tag)}
  btn.addEventListener('click',()=>showPhoto(i));grid.append(btn);
 });
 $('memories').hidden=config.isGift&&!config.photos.some(p=>p.src);
 const song=validSong(config.songUrl);const a=$('songLink');
 if(song){a.href=song;a.setAttribute('aria-label','Open song on YouTube');a.removeAttribute('aria-disabled')}
 else{a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.setAttribute('aria-label','Song link not set')}
 $('songTitle').textContent=config.songTitle||'A song for you';
 setPhoto($('songPhoto'),config.songImage||(config.isGift?config.photos.find(p=>p.src)?.src:''),2,false);
 $('songStatus').textContent=song?'Tap the cover to listen on YouTube.':'Add your YouTube link in Personalize.';
 $('song').hidden=config.isGift&&!song;
 $('editFloating').hidden=$('editFooter').hidden=!editingAllowed;if(!$('experience').hidden)observe();
}
function openLetter(){
 if(opening||!$('experience').hidden)return;opening=true;const token=++generation;$('home').classList.add('is-opening');$('envelope').classList.add('open');$('seal').disabled=$('openHint').disabled=true;
 setTimeout(()=>{if(token!==generation)return;$('experience').hidden=false;observe();$('letter').scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});opening=false;},reduced?20:1550);
}
function replay(){
 generation++;opening=false;$('home').classList.remove('is-opening');$('envelope').classList.remove('open');$('seal').disabled=$('openHint').disabled=false;
 $('experience').hidden=true;document.querySelectorAll('.reveal').forEach(el=>el.classList.remove('visible'));window.scrollTo({top:0,behavior:reduced?'instant':'smooth'});
}
$('seal').addEventListener('click',openLetter);$('openHint').addEventListener('click',openLetter);$('replay').addEventListener('click',replay);
let observer=null;function observe(){if(observer)observer.disconnect();if(reduced){document.querySelectorAll('.reveal').forEach(el=>el.classList.add('visible'));return}if(!('IntersectionObserver'in window)){document.querySelectorAll('.reveal').forEach(el=>el.classList.add('visible'));return}observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}})},{threshold:.13});document.querySelectorAll('.reveal:not(.visible)').forEach(el=>observer.observe(el))}
function sparkles(){document.querySelectorAll('.sparkles').forEach((wrap,k)=>{for(let i=0;i<30;i++){let x=((i*37+13+k*17)%100),y=((i*73+21)%100);const el=document.createElement('i');el.className='spark';el.style.cssText='--x:'+x+'%;--y:'+y+'%;--s:'+(i%3+1)+'px;--o:'+(.18+(i%4)*.12)+';--t:'+(4+i%7)+'s;animation-delay:-'+(i%5)+'s';wrap.append(el)}})}
function visiblePhotoIndices(){return config.photos.map((p,i)=>!config.isGift||p.src?i:null).filter(i=>i!==null)}
function showPhoto(i){active=i;const p=config.photos[i];setPhoto($('lightboxPhoto'),p.src,p.sample,true);$('lightboxCaption').textContent=p.caption;$('photoCount').textContent=(visiblePhotoIndices().indexOf(i)+1)+' / '+visiblePhotoIndices().length;if(!$('lightbox').open)$('lightbox').showModal()}
function turnPhoto(d){const list=visiblePhotoIndices();if(!list.length)return;showPhoto(list[(list.indexOf(active)+d+list.length)%list.length])}
$('prevPhoto').addEventListener('click',()=>turnPhoto(-1));$('nextPhoto').addEventListener('click',()=>turnPhoto(1));$('closeLightbox').addEventListener('click',()=>$('lightbox').close());
$('lightbox').addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();turnPhoto(1)}if(e.key==='ArrowLeft'){e.preventDefault();turnPhoto(-1)}});
$('lightbox').addEventListener('click',e=>{if(e.target===$('lightbox'))$('lightbox').close()});
function editorError(msg){$('editorError').textContent=msg||''}
function syncEditorFields(){if(!draft)return;draft.recipient=$('recipientInput').value.trim();draft.sender=$('senderInput').value.trim();draft.message=$('messageInput').value.trim();draft.closing=$('closingInput').value.trim();draft.songTitle=$('songTitleInput').value.trim();draft.songUrl=$('songUrlInput').value.trim();document.querySelectorAll('[data-caption]').forEach(el=>draft.photos[+el.dataset.caption].caption=el.value.trim())}
function renderEditorPhotos(){
 const wrap=$('photoEditors');wrap.replaceChildren();draft.photos.forEach((p,i)=>{const row=document.createElement('div');row.className='photo-edit';row.style.marginBottom='12px';const vis=document.createElement('div');vis.className='photo';setPhoto(vis,p.src,i,false);const fields=document.createElement('div');fields.className='file-fields';const label=document.createElement('label');label.className='field';label.textContent='Memory '+(i+1);const caption=document.createElement('input');caption.value=p.caption;caption.placeholder='Caption';caption.dir='auto';caption.dataset.caption=i;label.append(caption);const file=document.createElement('input');file.type='file';file.accept='image/*';file.setAttribute('aria-label','Choose memory '+(i+1));file.addEventListener('change',async()=>{if(!file.files[0])return;syncEditorFields();try{draft.photos[i].src=await readImage(file.files[0]);renderEditorPhotos();editorError()}catch(e){editorError(e.message)}});const remove=document.createElement('button');remove.type='button';remove.className='remove';remove.textContent='Remove photograph';remove.addEventListener('click',()=>{syncEditorFields();draft.photos[i].src='';renderEditorPhotos()});fields.append(label,file,remove);row.append(vis,fields);wrap.append(row)});setPhoto($('songEditorPhoto'),draft.songImage,2,false);
}
async function readImage(file){if(!file.type.startsWith('image/'))throw new Error('Choose a JPG, PNG, or other supported image.');if(file.size>30*1024*1024)throw new Error('Image is too large. Choose a file under 30 MB.');const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error('Could not read photograph.'));reader.readAsDataURL(file)});const image=await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('This image format could not be opened. Try JPG or PNG.'));img.src=data});const ratio=Math.min(1,1500/Math.max(image.width,image.height));const canvas=document.createElement('canvas');canvas.width=Math.round(image.width*ratio);canvas.height=Math.round(image.height*ratio);const ctx=canvas.getContext('2d');ctx.fillStyle='#f4e8d5';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);return canvas.toDataURL('image/jpeg',.86)}
function openEditor(){draft=structuredClone(config);$('recipientInput').value=draft.recipient;$('senderInput').value=draft.sender;$('messageInput').value=draft.message;$('closingInput').value=draft.closing;$('songTitleInput').value=draft.songTitle;$('songUrlInput').value=draft.songUrl;$('songFile').value='';editorError();renderEditorPhotos();$('editor').showModal()}
$('editFloating').addEventListener('click',openEditor);$('editFooter').addEventListener('click',openEditor);$('closeEditor').addEventListener('click',()=>$('editor').close());
$('songFile').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;syncEditorFields();try{draft.songImage=await readImage(f);setPhoto($('songEditorPhoto'),draft.songImage,2);editorError()}catch(err){editorError(err.message)}});
$('removeSongPhoto').addEventListener('click',()=>{draft.songImage='';$('songFile').value='';setPhoto($('songEditorPhoto'),'',2)});
function collect(){syncEditorFields();if(draft.songUrl&&!validSong(draft.songUrl)){editorError('Please use a valid YouTube or youtu.be link.');return false}draft.songUrl=validSong(draft.songUrl);return true}
$('saveChanges').addEventListener('click',()=>{if(!collect())return;config=structuredClone(draft);try{localStorage.setItem(STORAGE,JSON.stringify(config))}catch{editorError('Browser storage is full or unavailable. Your changes are active now; download the gift file to keep them.');render();return}render();$('editor').close()});
$('resetConfig').addEventListener('click',()=>{if(!confirm('Reset the editor and remove your locally saved changes?'))return;try{localStorage.removeItem(STORAGE)}catch{}config=merge(embedded.isGift?embedded:{});render();$('editor').close()});
$('exportGift').addEventListener('click',()=>{if(!collect())return;if(!draft.recipient||!draft.sender||!draft.message||!draft.closing){editorError('Add both names, your letter, and your closing message before downloading the gift.');return}if(!draft.photos.some(p=>p.src)){editorError('Add at least one of your own photographs before downloading.');return}if(!draft.songUrl){editorError('Add your YouTube song link before downloading.');return}const exportData={...draft,isGift:true};const clone=document.documentElement.cloneNode(true);clone.querySelector('#gift-config').textContent=JSON.stringify(exportData).replace(/</g,'\\u003c');clone.querySelector('body').querySelectorAll('.spark').forEach(n=>n.remove());clone.querySelector('#scrapbook').replaceChildren();['heroRecipient','peekRecipient','sealMark','letterTo','letterMessage','letterSign','closingMessage','lightboxCaption','songTitle','songStatus'].forEach(id=>clone.querySelector('#'+id).textContent='');clone.querySelector('#songLink').removeAttribute('href');clone.querySelectorAll('dialog').forEach(d=>d.removeAttribute('open'));clone.querySelector('#editorError').textContent='';clone.querySelector('#experience').setAttribute('hidden','');clone.querySelector('#home').classList.remove('is-opening');clone.querySelector('#envelope').classList.remove('open');clone.querySelectorAll('.reveal').forEach(n=>n.classList.remove('visible'));clone.querySelector('#seal').removeAttribute('disabled');clone.querySelector('#openHint').removeAttribute('disabled');clone.querySelector('#editFloating').setAttribute('hidden','');clone.querySelector('#editFooter').setAttribute('hidden','');clone.querySelectorAll('.photo img').forEach(n=>n.remove());clone.querySelector('#photoEditors').replaceChildren();clone.querySelectorAll('input').forEach(n=>{n.removeAttribute('value');});clone.querySelectorAll('textarea').forEach(n=>n.textContent='');const blob=new Blob(['<!DOCTYPE html>\n'+clone.outerHTML],{type:'text/html;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='index.html';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);editorError('Your gift index.html has been downloaded. Keep it alongside style.css, script.js, and the assets folder.');});
$('songLink').addEventListener('click',e=>{if(!validSong(config.songUrl)){e.preventDefault();if(editingAllowed)openEditor()}});
sparkles();render();
})();
