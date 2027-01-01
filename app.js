'use strict';
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const url=u=>/^https?:\/\//i.test(u||'')?u:'';
const one=v=>Array.isArray(v)?v[0]:v;
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let gelukt=false,mis=0,run=0,items=[],state=null,view='img';
async function getJSON(u,opt){const r=await fetch(u,opt);if(!r.ok)throw Error('HTTP '+r.status);return r.json()}


/* ---------- Musea in Europeana: naam daar, naam hier, land ---------- */
const EU=`Rijksmuseum|Rijksmuseum Amsterdam|NL
National Museum of Antiquities|Rijksmuseum van Oudheden|NL
Museon-Omniversum|Museon-Omniversum|NL
St. Catherine's Convent Museum|Museum Catharijneconvent|NL
Museum Rotterdam|Museum Rotterdam|NL
Batavialand|Batavialand|NL
CODA Museum|CODA Museum|NL
Rijksmuseum Boerhaave|Rijksmuseum Boerhaave|NL
Zuiderzee Museum|Zuiderzeemuseum|NL
National Museum of World Cultures Foundation|Wereldmuseum|NL
Amsterdam Museum|Amsterdam Museum|NL
Loevestein Castle|Museum Slot Loevestein|NL
City Museum Zutphen|Stedelijk Museum Zutphen|NL
Geldersch Landschap & Kasteelen|Geldersch Landschap en Kasteelen|NL
Fries Museum|Fries Museum|NL
Valkhof Museum|Museum Het Valkhof|NL
National Organ Museum|Nationaal Orgelmuseum|NL
Castle Huis Bergh|Kasteel Huis Bergh|NL
Textile Museum|TextielMuseum|NL
Anne Frank House|Anne Frank Huis|NL
Arnhem museum|Museum Arnhem|NL
De Looierij|De Looierij|NL
EYE Film Museum|Eye Filmmuseum|NL
Mauritshuis|Mauritshuis|NL
Museum Krona|Museum Krona|NL
Airborne Museum 'Hartenstein'|Airborne Museum Hartenstein|NL
Freedom Museum|Vrijheidsmuseum|NL
Deelen Airbase Museum|Museum Vliegbasis Deelen|NL
Museum Klok & Peel|Museum Klok & Peel|NL
Museum Het Pakhuis|Museum Het Pakhuis|NL
Kijk & Luistermuseum|Kijk & Luistermuseum|NL
Streekmuseum de Roode Tooren|Streekmuseum de Roode Tooren|NL
Zaans Museum|Zaans Museum|NL
Museum Nijkerk|Museum Nijkerk|NL
Museumpark Orientalis|Museumpark Orientalis|NL
Museum Tweestromenland|Museum Tweestromenland|NL
Museum De Scheper|Museum de Scheper|NL
Elisabeth Weeshuis Museum|Elisabeth Weeshuis Museum|NL
Fashion Museum of Antwerp|MoMu - ModeMuseum Antwerpen|BE
Modemuseum Hasselt|Modemuseum Hasselt|BE
Royal Museum for Central Africa|AfricaMuseum Tervuren|BE
Shoes or no shoes|Shoes or No Shoes|BE
Texture Museum|Texture Kortrijk|BE
Museum MAS|Museum aan de Stroom|BE`.split('\n').map(r=>{const[eu,naam,land]=r.split('|');return{eu,naam,land}});
const euNaam=new Map(EU.map(m=>[m.eu,m]));

/* ---------- Lokale index (Wikidata): id, musea, titel, titel en, maker, jaar, bestand, onderwerpen ---------- */
const LIJST=Object.values(MUSEA).map(([naam,plaats,site,land],i)=>({naam,plaats,site:url(site),land,id:Object.keys(MUSEA)[i],n:0}));
for(const m of EU)if(!LIJST.some(x=>x.naam===m.naam))LIJST.push({naam:m.naam,plaats:'',site:'',land:m.land,id:'',n:0});
LIJST.sort((a,b)=>a.naam.localeCompare(b.naam,'nl'));
{const op=new Map(LIJST.map(m=>[m.id,m]));for(const w of WERKEN)for(const m of w[1])op.get(m).n++}
const plat=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
let idx=null;
function index(){return idx||=WERKEN.map(w=>[plat(w[2]+' '+w[3]),plat(w[7]),plat(w[4]),plat(w[1].map(m=>MUSEA[m][0]).join(' '))].map(t=>' '+t+' '))}
// Heel woord, gewone meervouds- en verkleinvormen, en bij langere woorden ook samenstellingen (windmolen).
function patroon(t){
  const v=new Set([t,t+'s',t+'en',t+'n',t+'je',t+'jes',t+'tje',t+t.at(-1)+'en',t+t.at(-1)+'e']);
  if(/en$/.test(t)&&t.length>4){const k=t.slice(0,-2);v.add(k);if(k.at(-1)===k.at(-2))v.add(k.slice(0,-1))}
  if(/s$/.test(t)&&t.length>4)v.add(t.slice(0,-1));
  return new RegExp(' (?:'+(t.length>4?'[a-z0-9]*':'')+'(?:'+[...v].join('|')+')'+(t.length>5?'[a-z]{0,3}':'')+') ');
}
function lokaal(q,reg){
  const t=plat(q).split(' ').filter(Boolean).map(patroon);if(!t.length)return[];
  const I=index(),uit=[],g=[3,2,2,1];
  for(let k=0;k<WERKEN.length;k++){
    const w=WERKEN[k];if(reg&&!w[1].some(m=>MUSEA[m][3]===reg))continue;
    let som=0;
    for(const r of t){let s=0;for(let f=0;f<4;f++)if(r.test(I[k][f]))s+=g[f];if(!s){som=0;break}som+=s}
    if(som)uit.push([som,w]);
  }
  return uit.sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
}
function kaart(w){
  const f=encodeURIComponent(w[6].replace(/ /g,'_')),b='https://commons.wikimedia.org/wiki/';
  return{titel:w[2],maker:w[4],jaar:w[5],museum:w[1].map(m=>MUSEA[m][0]).join(', '),onderwerp:w[7],img:b+'Special:FilePath/'+f+'?width=330',groot:b+'Special:FilePath/'+f+'?width=960',
    link:b+'File:'+f,recht:b+'File:'+f,rechtNaam:'Zie de bestandspagina',bron:'Wikimedia Commons'};
}

/* ---------- Europeana ---------- */
async function europeana(p,mus,start,facet){
  const uit={items:[],total:0,per:new Map()};
  if(!mus.length)return uit;
  const u=new URLSearchParams({wskey:store.get('key')||'api2demo',query:p.q.replace(/[^\p{L}\p{N}' -]/gu,' ').replace(/(^|\s)-+/g,'$1').trim().replace(/\b(AND|OR|NOT)\b/g,x=>x.toLowerCase())||'""',thumbnail:'true',rows:'48',start:String(start),profile:facet?'rich facets':'rich'});
  if(facet){u.set('facet','DATA_PROVIDER');u.set('f.DATA_PROVIDER.facet.limit','100')}
  u.append('qf','TYPE:IMAGE');if(p.open)u.set('reusability','open');
  u.append('qf','DATA_PROVIDER:('+mus.map(m=>'"'+m.eu+'"').join(' OR ')+')');
  const j=await getJSON('https://api.europeana.eu/record/v2/search.json?'+u,{signal:AbortSignal.timeout(20000)});
  uit.total=j.totalResults||0;
  for(const f of j.facets||[])for(const x of f.fields)if(x.count&&mus.includes(euNaam.get(x.label)))uit.per.set(euNaam.get(x.label).naam,x.count);
  uit.items=(j.items||[]).map(i=>({
    titel:one(i.title)||'Zonder titel',maker:(i.dcCreator||[]).find(c=>!/^https?:/.test(c))||'',jaar:one(i.year)||'',
    museum:euNaam.get(one(i.dataProvider))?.naam||one(i.dataProvider)||'',img:url(one(i.edmPreview)),groot:url(one(i.edmIsShownBy)),
    link:url(one(i.edmIsShownAt))||'https://www.europeana.eu/item'+i.id,recht:url(one(i.rights)),bron:'Europeana'}));
  return uit;
}

/* ---------- Zoeken ---------- */
const PER=48;
async function search(){
  const id=++run,q=$('q').value.trim();if(!q)return;
  const p={q,reg:$('reg').value,open:$('open').checked},keep=$('mus').value;
  items=[];$('grid').textContent='';$('more').hidden=true;say('Zoeken…');
  await new Promise(r=>setTimeout(r));
  const alle=lokaal(q,p.reg),eu=EU.filter(m=>!p.reg||m.land===p.reg);
  let eerste,fout=false;
  try{eerste=await europeana(p,eu,1,true)}catch{fout=true;eerste={items:[],total:0,per:new Map()}}
  if(id!==run)return;
  const per=new Map(eerste.per);
  for(const w of alle)for(const m of w[1])if(!p.reg||MUSEA[m][3]===p.reg)per.set(MUSEA[m][0],(per.get(MUSEA[m][0])||0)+1);
  $('mus').innerHTML=`<option value="">${per.size?`Alle ${per.size} musea`:"Geen musea"} met resultaten</option>`+[...per].sort((a,b)=>b[1]-a[1]).map(([n,c])=>`<option value="${esc(n)}">${esc(n)} (${c.toLocaleString('nl')})</option>`).join('');
  if(per.has(keep))$('mus').value=keep;
  state={id,p,alle,eu,eerste,fout,per};
  kies();
}
async function kies(){
  const s=state;if(!s)return;
  const n=$('mus').value;s.beurt=(s.beurt||0)+1;
  items=[];$('grid').textContent='';
  s.lok=n?s.alle.filter(w=>w[1].some(m=>MUSEA[m][0]===n)):s.alle;s.li=0;
  s.bron=n?s.eu.filter(m=>m.naam===n):s.eu;s.start=1;s.total=0;s.klaar=!!s.fout||!s.bron.length;
  s.wacht=n?null:s.eerste;
  await page();
}
async function page(){
  const s=state;if(!s)return;const beurt=s.beurt;
  $('more').disabled=true;
  let ea=[];
  if(!s.klaar){
    try{const r=s.wacht||await europeana(s.p,s.bron,s.start);
      if(s!==state||beurt!==s.beurt||s.id!==run)return;
      s.wacht=null;ea=r.items;s.total=r.total;s.start+=PER;s.klaar=s.start>Math.min(s.total,950);
    }catch{if(s!==state||beurt!==s.beurt)return;s.fout=s.klaar=true}
  }
  const la=s.lok.slice(s.li,s.li+=PER).map(kaart),mix=[];
  for(let i=0;i<PER;i++){if(la[i])mix.push(la[i]);if(ea[i])mix.push(ea[i])}
  add(mix.filter(x=>x.img));
  $('more').disabled=false;$('more').hidden=(s.klaar&&s.li>=s.lok.length)||view!=='img';
  const n=s.lok.length+s.total,w=s.fout?' Europeana is niet bereikbaar, je ziet alleen de ingebouwde collectie.':'';
  say(n?`${n.toLocaleString('nl')} beelden uit ${$('mus').value?'dit museum':s.per.size+' musea'}.${w}`:`Niets gevonden. Probeer een ander woord, of zoek per museum onder Alle musea.${w}`,s.fout);
}
function add(n){
  const o=items.length;items.push(...n);
  $('grid').insertAdjacentHTML('beforeend',n.map((x,i)=>`<button class="c" data-i="${o+i}"><img loading="lazy" src="${esc(x.img)}" alt=""><b>${esc(x.titel)}</b><span>${esc(x.museum)}</span></button>`).join(''));
}
function say(t,e){$('st').textContent=t;$('st').className='st'+(e?' err':'')}

function detail(x){
  const row=(k,v)=>v?`<dt>${k}</dt><dd>${v}</dd>`:'';
  $('dlg').innerHTML=`<div class="d"><img src="${esc(x.groot||x.img)}" alt="${esc(x.titel)}"><div><h2>${esc(x.titel)}</h2><dl>${row('Maker',esc(x.maker))}${row('Jaar',esc(x.jaar))}${row('Onderwerp',esc(x.onderwerp))}${row('Museum',esc(x.museum))}${row('Bron',x.bron)}${row('Licentie',x.recht?`<a target="_blank" rel="noopener" href="${esc(x.recht)}">${esc(x.rechtNaam||x.recht.replace(/^https?:\/\//,''))}</a>`:esc(x.rechtNaam||'Onbekend'))}</dl><p><a target="_blank" rel="noopener" href="${esc(x.link)}">Bekijk bij de bron</a></p><button id="cl">Sluiten</button></div></div>`;
  const im=$('dlg').querySelector('img');im.onerror=()=>{im.onerror=null;im.src=x.img};
  $('cl').onclick=()=>$('dlg').close();$('dlg').showModal();
}

/* ---------- Museumlijst tonen ---------- */
function showDir(){
  const r=$('reg').value,q=$('q').value.trim(),n=plat($('naam').value),l=LIJST.filter(m=>(!r||m.land===r)&&(!n||plat(m.naam+' '+m.plaats).includes(n)));
  say(`${l.length.toLocaleString('nl')} musea. ${q?`De zoeklinks zoeken naar “${q}”.`:'Typ bovenaan een zoekwoord om per museum te zoeken.'}`);
  $('dir').innerHTML=l.map(m=>{let h='';try{h=new URL(m.site).hostname.replace(/^www\./,'')}catch{}
    return`<li><b>${esc(m.naam)}</b><span>${esc(m.plaats)}</span><div>${m.n?`<span>${m.n.toLocaleString('nl')} beelden ingebouwd</span>`:''}${m.site?`<a target="_blank" rel="noopener" href="${esc(m.site)}">Website</a>`:''}${h&&q?`<a target="_blank" rel="noopener" href="https://www.google.com/search?udm=2&q=${encodeURIComponent('site:'+h+' '+q)}">Zoek beelden</a>`:''}</div></li>`}).join('');
}
function tab(v){
  view=v;const d=v==='dir';
  $('t1').setAttribute('aria-pressed',!d);$('t2').setAttribute('aria-pressed',d);
  $('grid').hidden=$('mus').hidden=$('ol').hidden=d;$('dir').hidden=$('naam').hidden=!d;$('more').hidden=true;
  if(d)showDir();else if($('q').value.trim())search();else say('Typ een zoekwoord om te beginnen.');
}
const go=()=>view==='dir'?showDir():search();
$('s').onsubmit=e=>e.preventDefault();
$('zoek').onclick=go;$('q').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('q').blur();go()}};
$('reg').onchange=()=>{$('mus').value='';go()};$('open').onchange=search;
$('mus').onchange=kies;$('naam').oninput=showDir;
$('more').onclick=page;$('t1').onclick=()=>tab('img');$('t2').onclick=()=>tab('dir');
$('grid').onclick=e=>{const c=e.target.closest('.c');if(c)detail(items[c.dataset.i])};
$('grid').addEventListener('error',e=>{if(e.target.tagName!=='IMG')return;e.target.hidden=true;if(!gelukt&&++mis>=4)$('blok').hidden=false},true);
$('grid').addEventListener('load',()=>{gelukt=true;$('blok').hidden=true},true);
$('dlg').onclick=e=>{if(e.target===$('dlg'))$('dlg').close()};
$('key').value=store.get('key')||'';$('key').onchange=e=>store.set('key',e.target.value.trim());
