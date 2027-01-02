// Zoeken op foto. Alles draait in de browser van de bezoeker: de foto wordt nergens naartoe gestuurd.
// Herkenningsmodel: TinyCLIP (MIT, Microsoft). Uitvoering: ONNX Runtime Web (MIT). Kenmerken: tools/bouw_foto.py.
const HIER=new URL('./foto/',import.meta.url),V=new URL(import.meta.url).search,D=128;
let info,idx,net;
const haal=async(n,bij)=>{
  const r=await fetch(new URL(n+V,HIER));if(!r.ok)throw Error(n+' '+r.status);
  const l=r.body.getReader(),d=[];let t=0;
  for(;;){const{done,value}=await l.read();if(done)break;d.push(value);t+=value.length;bij?.(value.length)}
  const u=new Uint8Array(t);let o=0;for(const x of d){u.set(x,o);o+=x.length}return u;
};
export const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
async function laadIndex(bij){
  const[a,b,t]=await Promise.all([haal('werken.bin',bij),haal('europeana.bin',bij),haal('europeana.txt',bij)]);
  const n=new Uint32Array(a.buffer,0,1)[0],k=4+4*512+4*512*D;
  const h=new Uint32Array(a.buffer,k,n),eu=[];let bron=0;
  for(const r of new TextDecoder().decode(t).split('\n'))if(r[0]==='#')bron=+r.slice(1);else if(r)eu.push([r,bron]);
  return{n,mu:new Float32Array(a.buffer,4,512),P:new Float32Array(a.buffer,4+2048,512*D),h,nr:new Map(Array.from(h,(x,i)=>[x,i])),v:new Int8Array(a.buffer,k+4*n,n*D),ev:new Int8Array(b.buffer,0,eu.length*D),eu};
}
async function laadNet(bij){
  const[ort,m]=await Promise.all([import(new URL('ort.wasm.min.mjs',HIER)),haal('model.onnx',bij)]);
  ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=HIER.href;
  return{ort,s:await ort.InferenceSession.create(m,{executionProviders:['wasm']})};
}
// voortgang(0..1); metModel=false is genoeg om op een bestaand werk te zoeken
export async function laad(voortgang,metModel=true){
  info||=JSON.parse(new TextDecoder().decode(await haal('info.json')));
  let t=0;const tot=(idx?0:info.index)+(metModel&&!net?info.model:0),bij=n=>{t+=n;voortgang?.(Math.min(1,t/tot))};
  idx||=laadIndex(bij).catch(e=>{idx=null;throw e});
  if(metModel)net||=laadNet(bij).catch(e=>{net=null;throw e});
  await Promise.all([idx,metModel&&net]);return info;
}
function klein(b,f){
  // In stappen verkleinen houdt de foto scherp
  const w=b.width*f,h=b.height*f;let sx=(b.width-w)/2,sy=(b.height-h)/2,sw=w,sh=h,src=b;
  for(let m=Math.max(1,Math.min(4,Math.floor(Math.log2(Math.min(w,h)/224))));m>=0;m--){
    const c=document.createElement('canvas');c.width=c.height=224*2**m;const x=c.getContext('2d',{willReadFrequently:!m});x.imageSmoothingQuality='high';
    x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(src,sx,sy,sw,sh,0,0,c.width,c.height);src=c;sx=sy=0;sw=sh=c.width;
  }
  return src.getContext('2d').getImageData(0,0,224,224).data;
}
const norm=a=>{let s=0;for(const x of a)s+=x*x;s=Math.sqrt(s)||1;return a.map(x=>x/s)};
export async function kenmerk(beeld){
  const{ort,s}=await net,{mu,P}=await idx,F=[1,.8],u=new Float32Array(F.length*3*224*224);
  F.forEach((f,k)=>{const d=klein(beeld,f);for(let i=0;i<50176;i++)for(let c=0;c<3;c++)u[(k*3+c)*50176+i]=d[i*4+c]/255});
  const o=(await s.run({in:new ort.Tensor('float32',u,[F.length,3,224,224])})).uit.data;
  return F.map((_,k)=>{const a=norm(o.slice(k*512,k*512+512)),r=new Float32Array(D);for(let i=0;i<512;i++){const x=a[i]-mu[i];for(let j=0;j<D;j++)r[j]+=x*P[i*D+j]}return norm(r)});
}
export async function kenmerkVan(id){const I=await idx,eu=id.startsWith('eu:'),i=eu?I.eu.findIndex(e=>'eu:'+e[0]===id):I.nr.get(hash(id));return i==null||i<0?null:[norm(Float32Array.from((eu?I.ev:I.v).subarray(i*D,i*D+D)))]}
// Geeft [[gelijkenis, id of hash, bron], ...] van meest naar minst gelijkend
export async function zoek(q,mag){
  const I=await idx,uit=[];
  const loop=(v,n,geef)=>{for(let i=0;i<n;i++){let b=0;for(const a of q)for(let j=0,o=i*D;j<D;j++)b+=a[j]*v[o+j];const g=geef(i);if(!mag||mag(g[0],g[1]))uit.push([b/254/q.length,g[0],g[1]])}};
  loop(I.v,I.n,i=>[I.h[i],-1]);loop(I.ev,I.eu.length,i=>I.eu[i]);
  return uit.sort((a,b)=>b[0]-a[0]).slice(0,1200);
}
