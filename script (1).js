const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],msg=(s,t)=>{$(s).textContent=t};
$('#bars').innerHTML=Array.from({length:28},(_,i)=>`<i style="height:${12+Math.abs(Math.sin(i*.7))*36}px"></i>`).join('');
const T=[["silence","◐","Smart Silence Cleaner","Finds and trims long pauses in audio or a video’s soundtrack.",1],["enhance","◧","AI Image Upscaler","Upscale and sharpen photos with a before and after slider.",1],["voice","◉","AI Voice Studio","Text to speech with speed and pitch control.",1],["a","✎","Video to Script AI","Turn a transcript into Shorts scripts in Hindi, English or Hinglish.",0],["b","▶","AI Video Enhance","Denoise, sharpen and upscale video.",0],["c","✦","AI Image Creator","Text to image in cinematic, product and thumbnail styles.",0],["d","❖","AI Video Generator","Text and image to video for Shorts and Reels.",0],["e","▤","AI Smart Editor","Timeline editing with captions and smart crop.",0],["f","≋","AI Audio Studio","Remove noise and echo from voice recordings.",0],["g","☂","Weather AI","Live forecasts and summaries from a weather API.",0],["h","❝","AI Chat","Streaming assistant for scripts, ideas and prompts.",0]];
$('#grid').innerHTML=T.map(([id,ic,n,d,l])=>`<article class="card"><i class="ic">${ic}</i><h3>${n}</h3><p>${d}</p><span class="chip ${l?'on':''}">${l?'Live in browser':'Needs provider setup'}</span>${l?`<button class="btn sm" data-open="${id}">Open tool</button>`:`<button class="btn ghost sm" disabled>Not connected</button>`}</article>`).join('');
function show(id){$$('.tab').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===id));$$('.pan').forEach(p=>p.hidden=p.id!=='p-'+id)}
$$('.tab').forEach(b=>b.onclick=()=>show(b.dataset.tab));
$$('[data-open]').forEach(b=>b.onclick=()=>{show(b.dataset.open);$('#studio').scrollIntoView()});
show('silence');
[['sth','sthv',' dB'],['smin','sminv',' ms'],['ish','ishv','%'],['vr','vrv',''],['vp','vpv','']].forEach(([a,b,u])=>{const f=()=>{$('#'+b).textContent=$('#'+a).value+u};$('#'+a).oninput=f});
const wait=()=>new Promise(r=>setTimeout(r));
/* Silence cleaner */
let sb,sctx,surl;
function wav(b){const c=b.numberOfChannels,n=b.length,o=new DataView(new ArrayBuffer(44+n*c*2)),s=(p,t)=>[...t].forEach((ch,i)=>o.setUint8(p+i,ch.charCodeAt(0)));
s(0,'RIFF');o.setUint32(4,36+n*c*2,true);s(8,'WAVEfmt ');o.setUint32(16,16,true);o.setUint16(20,1,true);o.setUint16(22,c,true);o.setUint32(24,b.sampleRate,true);o.setUint32(28,b.sampleRate*c*2,true);o.setUint16(32,c*2,true);o.setUint16(34,16,true);s(36,'data');o.setUint32(40,n*c*2,true);
const d=Array.from({length:c},(_,k)=>b.getChannelData(k));let p=44;
for(let i=0;i<n;i++)for(let k=0;k<c;k++){const v=Math.max(-1,Math.min(1,d[k][i]));o.setInt16(p,v<0?v*32768:v*32767,true);p+=2}
return new Blob([o],{type:'audio/wav'})}
function sreset(){$('#sout').hidden=true;$('#sbar').style.width='0';if(surl)URL.revokeObjectURL(surl);surl=null}
$('#sfile').onchange=async e=>{const f=e.target.files[0];if(!f)return;sreset();sb=null;msg('#smsg','');msg('#sinfo','Reading audio…');
 try{sctx=sctx||new(window.AudioContext||window.webkitAudioContext)();sb=await sctx.decodeAudioData(await f.arrayBuffer());
  msg('#sinfo',`${f.name}: ${sb.duration.toFixed(1)} s`);const a=$('#sorig');a.src=URL.createObjectURL(f);a.hidden=false}
 catch(x){msg('#sinfo','');msg('#smsg','This file’s audio could not be decoded. Try a WAV, MP3, M4A or MP4 file.')}};
$('#sundo').onclick=()=>{sreset();msg('#smsg',sb?'Edit undone. The original is unchanged.':'')};
$('#sgo').onclick=async()=>{
 if(!sb)return msg('#smsg','Choose an audio or video file first.');
 sreset();msg('#smsg','Analysing…');
 const thr=Math.pow(10,$('#sth').value/20),minW=$('#smin').value/10,pad=12,ch=sb.numberOfChannels,len=sb.length,sr=sb.sampleRate,w=Math.round(sr/100),n=Math.floor(len/w),d=Array.from({length:ch},(_,k)=>sb.getChannelData(k)),sil=new Uint8Array(n);
 for(let i=0;i<n;i++){let m=0;for(let k=0;k<ch;k++){let a=0;for(let j=i*w;j<(i+1)*w;j++)a+=d[k][j]*d[k][j];m=Math.max(m,a/w)}sil[i]=Math.sqrt(m)<thr?1:0;if(i%300===0){$('#sbar').style.width=(i/n*100)+'%';await wait()}}
 const rm=new Uint8Array(n);let i=0;
 while(i<n){if(!sil[i]){i++;continue}const s=i;while(i<n&&sil[i])i++;if(i-s>=minW)for(let j=s+pad;j<i-pad;j++)rm[j]=1}
 let kept=len-n*w;for(let j=0;j<n;j++)if(!rm[j])kept+=w;
 if(kept===len){$('#sbar').style.width='100%';return msg('#smsg','No pauses that long were found. Lower the threshold or shorten the pause length.')}
 const o=sctx.createBuffer(ch,kept,sr);let p=0;
 for(let j=0;j<n;j++)if(!rm[j]){for(let k=0;k<ch;k++)o.getChannelData(k).set(d[k].subarray(j*w,(j+1)*w),p);p+=w}
 for(let k=0;k<ch;k++)o.getChannelData(k).set(d[k].subarray(n*w),p);
 surl=URL.createObjectURL(wav(o));$('#sclean').src=surl;$('#sbar').style.width='100%';
 msg('#sstat',`Removed ${(sb.duration-o.duration).toFixed(1)} s (${((1-kept/len)*100).toFixed(0)}%). New length ${o.duration.toFixed(1)} s.`);
 $('#sout').hidden=false;msg('#smsg','')};
/* Image upscaler */
let im,iurl,ourl;
$('#ifile').onchange=e=>{const f=e.target.files[0];if(!f)return;
 if(!f.type.startsWith('image/'))return msg('#imsg','Choose an image file (JPG, PNG or WebP).');
 const u=URL.createObjectURL(f),x=new Image();
 x.onload=()=>{im=x;if(iurl)URL.revokeObjectURL(iurl);iurl=u;$('#iout').hidden=true;msg('#imsg',`Loaded ${x.naturalWidth} × ${x.naturalHeight} px.`)};
 x.onerror=()=>msg('#imsg','That image could not be read. Try a different file.');x.src=u};
$('#igo').onclick=async()=>{
 if(!im)return msg('#imsg','Choose a photo first.');
 msg('#imsg','Enhancing…');await wait();
 let k=Math.min(+$('#isc').value,3600/Math.max(im.naturalWidth,im.naturalHeight));k=Math.max(k,1);
 const W=Math.round(im.naturalWidth*k),H=Math.round(im.naturalHeight*k),c=document.createElement('canvas');c.width=W;c.height=H;
 const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(im,0,0,W,H);
 const a=$('#ish').value/100*.7,id=g.getImageData(0,0,W,H),s=id.data,o=new Uint8ClampedArray(s),r=W*4;
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)for(let q=0;q<3;q++){const j=y*r+x*4+q;o[j]=s[j]*(1+4*a)-a*(s[j-4]+s[j+4]+s[j-r]+s[j+r])}
 id.data.set(o);g.putImageData(id,0,0);
 c.toBlob(b=>{if(!b)return msg('#imsg','The enhanced image was too large to export. Try a smaller upscale.');
  if(ourl)URL.revokeObjectURL(ourl);ourl=URL.createObjectURL(b);$('#before').src=iurl;$('#after').src=ourl;$('#iout').hidden=false;$('#cut').value=50;$('#after').style.clipPath='inset(0 50% 0 0)';
  msg('#imsg',`Done: ${W} × ${H} px.`)},'image/png')};
$('#cut').oninput=e=>{$('#after').style.clipPath=`inset(0 ${100-e.target.value}% 0 0)`};
/* Voice studio */
const sy=window.speechSynthesis;let V=[];
function lv(){V=sy.getVoices();const l=$('#vl').value,f=V.filter(v=>l==='all'||v.lang.toLowerCase().startsWith(l));
 $('#vs').replaceChildren(...(f.length?f.map(v=>new Option(`${v.name} (${v.lang})`,V.indexOf(v))):[new Option('No voices for this language','')]));
 $('#vc').textContent=`${V.length} voice${V.length===1?'':'s'} available on this device.`}
if(sy){sy.onvoiceschanged=lv;lv()}else{$('#vc').textContent='';msg('#vmsg','Speech synthesis is not supported in this browser.')}
$('#vl').onchange=()=>sy&&lv();
$('#vgo').onclick=()=>{if(!sy)return;const t=$('#vt').value.trim();if(!t)return msg('#vmsg','Type some text first.');
 sy.cancel();const u=new SpeechSynthesisUtterance(t),v=V[$('#vs').value];if(v){u.voice=v;u.lang=v.lang}
 u.rate=+$('#vr').value;u.pitch=+$('#vp').value;u.onerror=()=>msg('#vmsg','This voice could not play. Pick another voice.');msg('#vmsg','');sy.speak(u)};
$('#vstop').onclick=()=>sy&&sy.cancel();

/* Asset loader: finds uploaded files by name, in any folder, with any extension */
const TYPES={IMG:['png','jpg','jpeg','webp','avif','gif','svg'],VIDEO:['mp4','webm','mov'],AUDIO:['mp3','wav','ogg','m4a']},ALL=Object.values(TYPES).flat();
let manifest=null;
const enc=p=>p.split('/').map(encodeURIComponent).join('/');
const base=p=>{const b=p.split('/').pop(),i=b.lastIndexOf('.');return[b.slice(0,i).toLowerCase(),b.slice(i+1).toLowerCase()]};
async function loadManifest(){
 const m=location.hostname.match(/^([^.]+)\.github\.io$/);if(!m)return;
 const first=location.pathname.split('/')[1],repo=first&&!/\.html?$/i.test(first)?first:m[1]+'.github.io',key='ng-files:'+repo;
 try{const c=JSON.parse(localStorage.getItem(key)||'null');if(c&&Date.now()-c.t<6e5){manifest=c.f;return}}catch(e){}
 try{const r=await fetch(`https://api.github.com/repos/${m[1]}/${repo}/git/trees/HEAD?recursive=1`);if(!r.ok)return;
  manifest=((await r.json()).tree||[]).filter(x=>x.type==='blob'&&ALL.includes(base(x.path)[1])).map(x=>x.path).sort((a,b)=>a.split('/').length-b.split('/').length);
  try{localStorage.setItem(key,JSON.stringify({t:Date.now(),f:manifest}))}catch(e){}
 }catch(e){}}
async function find(name,tag){
 const ex=TYPES[tag]||TYPES.IMG,n=name.toLowerCase();
 if(manifest){const f=manifest.find(p=>{const[b,e]=base(p);return b===n&&ex.includes(e)});return f?enc(f):null}
 for(const d of['','assets/'])for(const e of ex){const u=d+name+'.'+e;try{if((await fetch(u,{method:'HEAD'})).ok)return u}catch(x){}}
 return null}
(async()=>{
 await loadManifest();
 for(const el of $$('[data-asset]')){const u=await find(el.dataset.asset,el.tagName);if(u){if(el.getAttribute('src')!==u)el.src=u}else if(!el.getAttribute('src'))el.hidden=true}
 const lg=await find('favicon')||await find('logo');if(lg)$('link[rel=icon]').href=lg;
 const hu=await find('hero');if(hu){const e=$('.hero');e.style.backgroundImage=`linear-gradient(90deg,#090909 30%,rgba(9,9,9,.5)),url("${hu}")`;e.style.backgroundSize='cover';e.style.backgroundPosition='center'}
 const g=[];
 if(manifest)manifest.forEach(p=>{const m=p.split('/').pop().match(/^gallery[-_ ]?(\d+)\.(\w+)$/i);if(m&&TYPES.IMG.includes(m[2].toLowerCase())&&!g.some(x=>x[0]===+m[1]))g.push([+m[1],enc(p)])});
 else for(let n=1;n<=12;n++){const u=await find('gallery-'+n);if(!u)break;g.push([n,u])}
 g.sort((a,b)=>a[0]-b[0]);
 if(g.length){$('#gal').replaceChildren(...g.map(([n,u])=>{const i=document.createElement('img');i.src=u;i.alt='Showcase image '+n;i.loading='lazy';i.decoding='async';return i}));$('#gallery').hidden=false}
})();
