// Oude pagina uit het geheugen van de browser met deze nieuwe code? Dan één keer vers ophalen.
if(window.VERSIE!==18&&!/[?&]vers=18/.test(location.search)&&/^http/.test(location.protocol)){location.replace(location.pathname+location.search+(location.search?'&':'?')+'vers=18');throw Error('Pagina wordt ververst')}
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
Amsterdam Museum|Amsterdam Museum|NL
National Museum of Antiquities|Rijksmuseum van Oudheden|NL
Museon-Omniversum|Museon-Omniversum|NL
St. Catherine's Convent Museum|Museum Catharijneconvent|NL
Museum Rotterdam|Museum Rotterdam|NL
Batavialand|Batavialand|NL
CODA Museum|CODA Museum|NL
Rijksmuseum Boerhaave|Rijksmuseum Boerhaave|NL
Zuiderzee Museum|Zuiderzeemuseum|NL
National Museum of World Cultures Foundation|Wereldmuseum|NL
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
Museum MAS|Museum aan de Stroom|BE
Royal Museums of Art and History, Brussels|Koninklijke Musea voor Kunst en Geschiedenis|BR
Royal Museums of Fine Arts of Belgium|Koninklijke Musea voor Schone Kunsten van België|BR
Royal Belgian Institute of Natural Sciences|Museum voor Natuurwetenschappen van België|BR
Center of the Judeo-Moroccan Culture|Centrum voor Joods-Marokkaanse Cultuur|BR
Royal Institute for Cultural Heritage|KIK Koninklijk Instituut voor het Kunstpatrimonium|BR
Royal Library of Belgium|KBR (Koninklijke Bibliotheek van België)|BR`.split('\n').map(r=>{const[eu,naam,land]=r.split('|');return{eu,naam,land}});
// Archieven, bibliotheken en fotodiensten (vinkje 'Ook archieven en bibliotheken')
for(const r of `PMR Maeyaert|Fotocollectie Paul Maeyaert|BE
Catholic University of Leuven|KU Leuven|BE
City Archives of Bruges|Stadsarchief Brugge|BE
University of Antwerp|Universiteit Antwerpen|BE
KADOC Documentation and Research Center on Religion Culture and Society|KADOC|BE
Cultural Heritage Agency of the Netherlands|Rijksdienst voor het Cultureel Erfgoed|NL
National Archives of the Netherlands|Nationaal Archief|NL
International Institute of Social History|Internationaal Instituut voor Sociale Geschiedenis|NL
The Utrecht Archives|Het Utrechts Archief|NL
Historical Information Center of Brabant|Brabants Historisch Informatie Centrum|NL
Association De Hollandsche Molen|Vereniging De Hollandsche Molen|NL
Netherlands Institute for Sound & Vision|Beeld & Geluid|NL
Municipal Archives of Zaanstad|Gemeentearchief Zaanstad|NL
Gooi en Vechtstreek Archive|Streekarchief Gooi en Vechtstreek|NL
Netherlands Institute for Military History|Nederlands Instituut voor Militaire Historie|NL
Historic Center Limburg|Historisch Centrum Limburg|NL
City Archives Breda|Stadsarchief Breda|NL
Historic Center Leeuwarden|Historisch Centrum Leeuwarden|NL
Municipal Archive, Schiedam|Gemeentearchief Schiedam|NL
Municipal Archives of Weert|Gemeentearchief Weert|NL
Regional Archive Nijmegen|Regionaal Archief Nijmegen|NL
City Archives' s-Hertogenbosch|Stadsarchief 's-Hertogenbosch|NL
Municipal Archives of Ede en Scherpenzeel|Gemeentearchief Ede en Scherpenzeel|NL
Zutphen Regional Archive|Regionaal Archief Zutphen|NL
Regional Archive Langstraat Heusden Altena|Streekarchief Langstraat Heusden Altena|NL
Municipal Archives of Tholen|Gemeentearchief Tholen|NL
Municipal Archives of Barneveld|Gemeentearchief Barneveld|NL
Heritage Rijssen-Holten|Erfgoed Rijssen-Holten|NL
KB, National Library of the Netherlands|KB Nationale Bibliotheek|NL
Leiden University Libraries|Universitaire Bibliotheken Leiden|NL
Textile Research Centre Leiden|Textile Research Centre Leiden|NL
Regional Archives Tilburg|Regionaal Archief Tilburg|NL
IHLIA LGBTI Heritage|IHLIA LGBTI Heritage|NL
Heritage Leiden|Erfgoed Leiden|NL`.split('\n')){const[eu,naam,land]=r.split('|');EU.push({eu,naam,land,arch:true})}
const euNaam=new Map(EU.map(m=>[m.eu,m]));

/* ---------- Lokale index (Wikidata): id, musea, titel, titel en, maker, jaar, bestand, onderwerpen ---------- */
const LIJST=Object.values(MUSEA).map(([naam,plaats,site,land],i)=>({naam,plaats,site:url(site),land,id:Object.keys(MUSEA)[i],n:0}));
for(const naam of['Huis van Alijn','STAM Stadsmuseum Gent','Industriemuseum','Design Museum Gent','Archief Gent'])if(!LIJST.some(x=>x.naam===naam))LIJST.push({naam,plaats:'Gent',site:'',land:'BE',id:'',n:0});
for(const m of EU)if(!LIJST.some(x=>x.naam===m.naam))LIJST.push({naam:m.naam,plaats:'',site:'',land:m.land,id:'',n:0});
// Grote Nederlandse musea, live bevraagd (de kleinere zitten in de index), met een eigen open dataset bij LDmax (datasetregister Netwerk Digitaal Erfgoed)
const LD=`Q2191118|Nederlands Fotomuseum
Q2204530|Theater Instituut Nederland
Q1820897|Amsterdam Museum
Q474563|Teylers Museum
Q674449|Nederlands Openluchtmuseum
Q1542668|Groninger Museum
Q11722011|Haags Historisch Museum
Q260913|Centraal Museum
Q110414440|Collectie Jan Menze van Diepen
Q2246858|Nederlands Zilvermuseum Schoonhoven
Q2104302|Muzee Scheveningen
Q2203052|De Museumfabriek
Q98962037|Elisabeth Orphanage Museum
Q2022136|Keramiekcentrum Tiendschuur Tegelen`.split('\n').map(r=>{const[id,n]=r.split('|');return{id,naam:MUSEA[id]?.[0]||n}});
for(const m of LD)if(!LIJST.some(x=>x.naam===m.naam))LIJST.push({naam:m.naam,plaats:'',site:'',land:'NL',id:'',n:0});
LIJST.sort((a,b)=>a.naam.localeCompare(b.naam,'nl'));
{const op=new Map(LIJST.map(m=>[m.id,m]));for(const w of WERKEN)for(const m of w[1])op.get(m).n++}
for(const q of['Q1131589','Q17339437','Q17153751'])if(MUSEA[q])MUSEA[q][0]='Wereldmuseum';
const plat=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').replace(/\bexlibris/g,'ex libris').trim();
let idx=null;
function index(){return idx||=WERKEN.map(w=>[plat(w[2]+' '+w[3]),plat(w[7]),plat(w[4]),plat(w[1].map(m=>MUSEA[m][0]).join(' ').replace('Mu.Zee','Muzee'))].map(t=>' '+t+' '))}
// Heel woord, gewone meervouds- en verkleinvormen, en bij langere woorden ook samenstellingen (windmolen).
// Woordfamilie: erotiek, erotisch, erotische. Ook gebruikt om Europeana ruimer te bevragen.
function familie(t){
  const m=/^(.{3,})(iek|ische?|isch)$/.exec(t);
  return m?[t,m[1]+'iek',m[1]+'isch',m[1]+'ische'].filter((x,i,a)=>a.indexOf(x)===i):[t];
}
// Verwante woorden die de bezoeker aanzet, zoals jester of hofnar bij nar
let extra=[];
const extraBij=t=>extra.length&&plat(state0.q)===plat(t)?extra:[];
const state0={q:''};
// Patroon voor de SPARQL-bronnen
function rx(t,los){
  const x=extraBij(t).map(e=>e.toLowerCase().replace(/[^\p{L}\p{N} -]/gu,'.'));
  return`${t.length>4?'':'(^|[^a-z])'}(${vormen(t).join('|')})${los&&t.length>5?'':'([^a-z]|$)'}`+(x.length?`|(^|[^a-z])(${x.join('|')})(s|en|x)?([^a-z]|$)`:'');
}
function vormen(t){
  const v=new Set([t,t+'s',t+'en',t+'n',t+'je',t+'jes',t+'tje',t+t.at(-1)+'en',t+t.at(-1)+'e']);
  if(/en$/.test(t)&&t.length>4){const k=t.slice(0,-2);v.add(k);if(k.at(-1)===k.at(-2))v.add(k.slice(0,-1))}
  if(/s$/.test(t)&&t.length>4)v.add(t.slice(0,-1));
  for(const x of familie(t))v.add(x);
  if(t.length>4)v.add(/e$/.test(t)?t.slice(0,-1):t+'e');
  return[...v];
}
function patroon(t){
  const v=vormen(t);
  const x=extraBij(t).map(plat);
  return new RegExp(' (?:'+(t.length>4?'[a-z0-9]*':'')+'(?:'+v.join('|')+')'+(t.length>5?'[a-z]{0,3}':'')+(x.length?'|(?:'+x.join('|')+')(?:s|en|x)?':'')+') ');
}
const jaarVan=t=>{t=String(t||'');const j=/(?:^|\D)(1\d{3}|20\d\d)(?!\d)/.exec(t);if(j)return+j[1];const e=/(\d{1,2})[ed]e? eeuw/.exec(t);return e?(e[1]-1)*100+50:/^0?\d{3}(?!\d)/.test(t)?parseInt(t,10):null};
function lokaal(q,reg,open,van,tot){
  const t=plat(q).split(' ').filter(Boolean).map(patroon);if(!t.length)return[];
  const I=index(),uit=[],g=[3,2,2,1];
  for(let k=0;k<WERKEN.length;k++){
    const w=WERKEN[k];if(tot){const j=jaarVan(w[5]);if(j==null||j<van||j>tot)continue}
    if(reg&&!w[1].some(m=>MUSEA[m][3]===reg)||open&&w[0].startsWith('dams:')||open&&w[8]!=null&&!/creativecommons\.org\/(publicdomain|licenses\/by(-sa)?\/)/.test(w[8]))continue;
    let som=0;
    for(const r of t){let s=0;for(let f=0;f<4;f++)if(r.test(I[k][f]))s+=g[f];if(!s){som=0;break}som+=s}
    if(som)uit.push([som+(w[1].some(m=>MUSEA[m][3]!=='NL')?10:0),w]);
  }
  return uit.sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
}
const VKC={msk:['https://imagehub.mskgent.be','https://mskgent.be/collection/work/id/','MSK Gent'],brugge:['https://dam.museabrugge.be','https://www.museabrugge.be/collection/work/id/','Musea Brugge'],muzee:['https://resourcespace.muzee.be','https://muzee.be/collection/work/id/','Mu.ZEE']};
function kaart(w){
  const k={id:w[0],titel:w[2],maker:w[4],jaar:w[5],museum:w[1].map(m=>MUSEA[m][0]).join(', '),onderwerp:w[7]};
  if(w[0].startsWith('kmska:'))return{...k,img:url(w[6])+'/full/330,/0/default.jpg',groot:url(w[6])+'/full/960,/0/default.jpg',
    link:'https://kmska.be/collection/work/id/'+encodeURIComponent(w[0].slice(6)),recht:url(w[8]),bron:'KMSKA via Vlaamse Kunstcollectie'};
  const vk=VKC[w[0].split(':')[0]];
  if(vk){const f=vk[0]+'/iiif/2/public%2F'+encodeURIComponent(w[6])+'.tif/full/';
    return{...k,img:f+'330,/0/default.jpg',groot:f+'!960,960/0/default.jpg',link:vk[1]+encodeURIComponent(w[0].slice(w[0].indexOf(':')+1)),recht:url(w[8]),bron:vk[2]+' via Vlaamse Kunstcollectie'}}
  if(w[0].startsWith('dams:')){
    const b='https://dams.antwerpen.be/',f=b+'api/iiif/3/'+encodeURIComponent(w[6])+'/full/',l=b+'assets/'+encodeURIComponent(w[0].slice(5));
    return{...k,img:f+'330,/0/default.jpg',groot:f+'!960,960/0/default.jpg',link:l,recht:l,rechtNaam:'Collectie Stad Antwerpen, '+k.museum+'. Vraag het museum of je het beeld mag hergebruiken',bron:'DAMS Stad Antwerpen'};
  }
  if(w[0].startsWith('ld:')){
    const f='https://ndeiiif.adlibhosting.com/iiif/3/'+encodeURIComponent(w[6])+'/full/';
    return{...k,ld:true,img:f+'330,/0/default.jpg',groot:f+'!960,960/0/default.jpg',link:url('https://n2t.net/'+w[0].slice(3)),recht:'https://creativecommons.org/licenses/by-sa/4.0/',bron:'LDmax, Netwerk Digitaal Erfgoed'};
  }
  const f=encodeURIComponent(w[6].replace(/ /g,'_')),b='https://commons.wikimedia.org/wiki/';
  return{...k,img:b+'Special:FilePath/'+f+'?width=330',groot:b+'Special:FilePath/'+f+'?width=960',link:b+'File:'+f,recht:b+'File:'+f,rechtNaam:'Zie de bestandspagina',bron:'Wikimedia Commons'};
}

/* ---------- Europeana ---------- */
function euVraag(q){
  const w=q.replace(/[^\p{L}\p{N}' -]/gu,' ').replace(/(^|\s)-+/g,'$1').trim().replace(/\b(AND|OR|NOT)\b/g,x=>x.toLowerCase()).split(/\s+/).filter(Boolean);
  return w.map(t=>{const f=[...familie(t.toLowerCase()),...extraBij(t).map(e=>/^[\p{L}\p{N}]+$/u.test(e)?e:'"'+e.replace(/"/g,'')+'"')];return f.length>1?'('+f.join(' OR ')+')':t}).join(' ')||'""';
}
const zonderTaal=t=>String(t||'').replace(/\s*\[(dut|fre|eng|ger)\](\s*-\s*$)?/g,'').trim();
const euKaart=i=>({
    titel:zonderTaal(one(i.title))||'Zonder titel',maker:zonderTaal((i.dcCreator||[]).find(c=>!/^https?:/.test(c))),jaar:one(i.year)||'',
    museum:euNaam.get(one(i.dataProvider))?.naam||one(i.dataProvider)||'',img:url(one(i.edmPreview)),groot:url(one(i.edmIsShownBy)),
    link:url(one(i.edmIsShownAt))||'https://www.europeana.eu/item'+i.id,recht:url(one(i.rights)),bron:'Europeana'});
async function europeana(p,mus,start,facet){
  const uit={items:[],total:0,per:new Map()};
  if(!mus.length)return uit;
  const u=new URLSearchParams({wskey:store.get('key')||'api2demo',query:euVraag(p.q),thumbnail:'true',rows:'48',start:String(start),profile:facet?'rich facets':'rich'});
  if(facet){u.set('facet','DATA_PROVIDER');u.set('f.DATA_PROVIDER.facet.limit','3000')}
  u.append('qf','TYPE:IMAGE');if(p.tot)u.append('qf',`YEAR:[${p.van||1} TO ${p.tot}]`);if(p.open)u.set('reusability','open');
  u.append('qf','DATA_PROVIDER:('+mus.map(m=>'"'+m.eu+'"').join(' OR ')+')');
  const j=await getJSON('https://api.europeana.eu/record/v2/search.json?'+u,{signal:AbortSignal.timeout(20000)});
  uit.total=j.totalResults||0;
  for(const f of j.facets||[])for(const x of f.fields)if(x.count&&mus.includes(euNaam.get(x.label)))uit.per.set(euNaam.get(x.label).naam,x.count);
  uit.items=(j.items||[]).map(euKaart);
  return uit;
}

/* ---------- Inventaris Onroerend Erfgoed (Vlaanderen) ---------- */
const ERF='Inventaris Onroerend Erfgoed',PER=48,ZEKER=.12;
const schoon=q=>q.replace(/[^\p{L}\p{N}' -]/gu,' ').replace(/\s+/g,' ').trim();
async function erfgoed(p,start){
  const u=new URLSearchParams({tekst:schoon(p.q),per_pagina:PER,pagina:(start-1)/PER+1});
  const r=await fetch('https://inventaris.onroerenderfgoed.be/erfgoedobjecten?'+u,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(20000)});
  if(!r.ok)throw Error('HTTP '+r.status);
  let l=await r.json(),total=+(r.headers.get('Content-Range')||'').split('/')[1]||l.length;
  // De inventaris zoekt erg ruim (nar geeft ook naar, heks ook hek). Raakt minder dan de helft het woord, dan tonen we alleen de echte treffers.
  if(start===1){
    const t=plat(p.q).split(' ').filter(Boolean).map(patroon),raak=l.filter(o=>{const x=' '+plat([o.naam,o.korte_beschrijving,o.locatie_samenvatting].join(' '))+' ';return t.every(r=>r.test(x))});
    if(raak.length<l.length/2){l=raak;total=raak.length;p.erfKort=true}
  }else if(p.erfKort)l=[];
  return{total,items:l.map(o=>{
    const id=/\/afbeeldingen\/(\d+)$/.exec(o.primaire_foto||'')?.[1],b='https://beeldbank.onroerenderfgoed.be/images/'+id;
    return{titel:o.naam||'Zonder titel',plaats:o.locatie_samenvatting||o.gemeente_samenvatting||'',uitleg:o.korte_beschrijving||'',museum:ERF,
      img:id?b+'/content/medium':'',groot:b+'/content/large',link:'https://inventaris.onroerenderfgoed.be/erfgoedobjecten/'+encodeURIComponent(o.id),recht:b,rechtNaam:'Zie de foto in de beeldbank',bron:ERF}})};
}

/* ---------- Wereldmuseum: volledige collectie via Colonial Collections (CC0), foto's bij het museum ---------- */
const WM='Wereldmuseum';
// Eén proeffoto bepaalt of de foto's van het museum hier laden. Zo niet, dan gebruiken we Europeana en Commons.
const wmOk=new Promise(r=>{
  const i=new Image();i.onload=()=>r(true);i.onerror=()=>r(false);setTimeout(()=>r(false),10000);
  i.src='https://collectie.wereldculturen.nl/cc/imageproxy.ashx?server=localhost&port=17581&filename=images//Images/TM//TM-3210-168y.jpg';
});
const G='https://data.colonialcollections.nl/nmvw/graph/';
async function sparql(q){
  const j=await getJSON('https://api.colonialcollections.nl/datasets/nmvw/collection-archives/sparql',{method:'POST',signal:AbortSignal.timeout(25000),headers:{Accept:'application/sparql-results+json'},
    body:new URLSearchParams({query:'PREFIX crm:<http://www.cidoc-crm.org/cidoc-crm/> PREFIX la:<https://linked.art/ns/terms/> PREFIX dct:<http://purl.org/dc/terms/> PREFIX skos:<http://www.w3.org/2004/02/skos/core#> PREFIX rdfs:<http://www.w3.org/2000/01/rdf-schema#> '+q})});
  return j.results.bindings.map(b=>Object.fromEntries(Object.entries(b).map(([k,v])=>[k,v.value])));
}
const WMAX=5000;
async function wereldIds(q){
  const w=q.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean).slice(0,5);if(!w.length)return[];
  const f=v=>w.map(t=>`FILTER(REGEX(STR(${v}),"${rx(t)}","i"))`).join(' ');
  const foto=b=>`SELECT DISTINCT ?s WHERE { { SELECT DISTINCT ?s WHERE { ${b} } } GRAPH <${G}images-objects> { ?s crm:P65_shows_visual_item ?v } } LIMIT ${WMAX}`;
  const [titel,begrip]=await Promise.all([
    sparql(foto(`?s dct:title ?t. ${f('?t')}`)),
    sparql(`SELECT DISTINCT ?c ?smal WHERE { ?c a skos:Concept; skos:prefLabel|skos:altLabel ?l. ${f('?l')} OPTIONAL { ?c skos:narrower ?smal } } LIMIT 1500`)]);
  // Eerst de begrippen zelf, dan hun directe onderbegrippen.
  const V=[...new Set([...begrip.map(b=>b.c),...begrip.map(b=>b.smal)].filter(Boolean))].slice(0,400).map(c=>`<${c}>`).join(' ');
  const rest=V?await Promise.all([
    sparql(foto(`GRAPH <${G}keyword-objects> { VALUES ?c { ${V} } ?s crm:P2_has_type ?c }`)),
    sparql(foto(`GRAPH <${G}geography-objects> { VALUES ?c { ${V} } ?p crm:P7_took_place_at ?c. ?s crm:P108i_was_produced_by ?p }`)),
    sparql(foto(`GRAPH <${G}material-objects> { VALUES ?c { ${V} } ?s crm:P45_consists_of ?c }`)),
    sparql(foto(`GRAPH <${G}depiction-objects> { VALUES ?c { ${V} } ?b crm:P138_represents ?c. ?s crm:P65_shows_visual_item ?b }`))]):[];
  return[...new Set([titel,...rest].flat().map(x=>x.s))];
}
let wmLaatst={};
async function wereldVol(p,start){
  if(wmLaatst.q!==p.q+extra)wmLaatst={q:p.q+extra,ids:await wereldIds(p.q)};
  const ids=wmLaatst.ids,deel=ids.slice(start-1,start-1+PER);if(!deel.length)return{items:[],total:ids.length};
  const r=await sparql(`SELECT ?s (SAMPLE(?t) AS ?titel) (SAMPLE(?u) AS ?foto) (SAMPLE(?l) AS ?recht) (GROUP_CONCAT(DISTINCT ?k;separator=", ") AS ?onderwerp) (GROUP_CONCAT(DISTINCT ?pl;separator=", ") AS ?plaats) (SAMPLE(?j) AS ?jaar) WHERE { VALUES ?s { ${deel.map(i=>`<${i}>`).join(' ')} } ?s crm:P65_shows_visual_item/la:digitally_shown_by ?d. ?d la:access_point ?u. OPTIONAL{?d crm:P104_is_subject_to/crm:P2_has_type ?l} OPTIONAL{?s dct:title ?t} OPTIONAL{?s crm:P2_has_type/skos:prefLabel ?k} OPTIONAL{?s crm:P108i_was_produced_by ?m. OPTIONAL{?m crm:P7_took_place_at/skos:prefLabel ?pl} OPTIONAL{?m rdfs:label ?j}} } GROUP BY ?s`);
  const op=new Map(r.map(x=>[x.s,x]));
  return{total:ids.length,items:deel.map(i=>{
    const x=op.get(i);if(!x||p.open&&/nc/.test(x.recht||''))return{};
    const f=url(x.foto).replace(/\\/g,'%5C');
    return{titel:x.titel||x.onderwerp||'Zonder titel',jaar:x.jaar,onderwerp:x.onderwerp,herkomst:x.plaats,museum:WM,img:f,groot:f,link:url(x.s),recht:url(x.recht),bron:'Wereldmuseum via Colonial Collections'}})};
}

/* ---------- Terugval voor het Wereldmuseum: Tropenmuseum op Wikimedia Commons ---------- */
async function wereld(p,start){
  const api=x=>getJSON('https://commons.wikimedia.org/w/api.php?'+new URLSearchParams({action:'query',format:'json',origin:'*',...x}),{signal:AbortSignal.timeout(20000)});
  const zoek=schoon(p.q)+' intitle:tropenmuseum filetype:bitmap';
  const [j,t]=await Promise.all([
    api({generator:'search',gsrnamespace:6,gsrlimit:PER,gsroffset:start-1,gsrsearch:zoek,prop:'imageinfo',iiprop:'url|extmetadata',iiextmetadatafilter:'Artist|LicenseUrl|LicenseShortName|DateTimeOriginal',iiurlwidth:330}),
    start===1?api({list:'search',srnamespace:6,srlimit:1,srinfo:'totalhits',srprop:'',srsearch:zoek}):null]);
  if(j.error||t?.error)throw Error('Commons');
  const tekst=h=>new DOMParser().parseFromString(h||'','text/html').body.textContent.trim().slice(0,150);
  return{total:t?.query?.searchinfo?.totalhits,items:Object.values(j.query?.pages||{}).sort((a,b)=>a.index-b.index).flatMap(x=>{
    const i=x.imageinfo?.[0];if(!i)return[];const m=i.extmetadata||{},f=encodeURIComponent(x.title.slice(5).replace(/ /g,'_'));
    return[{titel:x.title.slice(5).replace(/\.\w+$/,'').replace(/^(COLLECTIE[ _])?TROPENMUSEUM[ _]*/i,'').replace(/\s*TMnr.*$/i,'')||x.title.slice(5),maker:tekst(m.Artist?.value),jaar:tekst(m.DateTimeOriginal?.value),museum:'Wereldmuseum',
      img:url(i.thumburl),groot:'https://commons.wikimedia.org/wiki/Special:FilePath/'+f+'?width=960',link:url(i.descriptionurl),recht:url(m.LicenseUrl?.value),rechtNaam:tekst(m.LicenseShortName?.value),bron:'Wikimedia Commons'}]})};
}

/* ---------- Zoeken ---------- */
// Elke live bron heeft: naam, musea (namen die eronder vallen), haal(start, gekozen museum).
/* ---------- Musea bij LDmax: elk museum heeft een eigen zoekpunt ---------- */
async function ldVraag(id,q,ms,stop){
  const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);stop?.addEventListener('abort',()=>c.abort());
  const j=await getJSON('https://sparql.ldmax.nl/'+id+'?'+new URLSearchParams({query:'PREFIX s:<https://schema.org/> '+q}),{signal:c.signal,headers:{Accept:'application/sparql-results+json'}}).finally(()=>clearTimeout(t));
  return j.results.bindings.map(b=>Object.fromEntries(Object.entries(b).map(([k,v])=>[k,v.value])));
}
// De fotoserver van deze twee lag in januari 2027 plat: alleen meedoen als hun foto's laden.
const ldUit=Promise.all([['Q1820897',7640,31381],['Q2204530',258572,190651]].map(async([id,...f])=>(await Promise.all(f.map(n=>new Promise(r=>{
  const i=new Image();i.onload=()=>r(true);i.onerror=()=>r(false);setTimeout(()=>r(false),6000);i.src=`https://ndeiiif.adlibhosting.com/iiif/3/${id}.${n}/full/!250,250/0/default.jpg`})))).some(Boolean)?'':id));
async function ldZoek(p){
  const w=p.q.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean).slice(0,5),per=new Map(),lijst=[];if(!w.length)return{per,lijst};
  const F=w.map(t=>`FILTER(REGEX(STR(?t),"${rx(t,true)}","i"))`).join(' ');
  const v=`SELECT ?o (SAMPLE(?n) AS ?titel) (SAMPLE(?f) AS ?foto) WHERE { { ?o s:name ?t. ${F} ?o s:associatedMedia ?m } UNION { ?o s:description ?t. ${F} ?o s:associatedMedia ?m } UNION { { SELECT DISTINCT ?c WHERE { ?c s:name ?t. ${F} ?c a ?k. FILTER(?k IN (s:DefinedTerm,s:Person,s:Organization,s:Place)) } } ?o s:about|s:artform|s:creator ?c; s:associatedMedia ?m } ?m s:thumbnailUrl ?f. ?o s:name ?n${p.tot?`. ?o s:dateCreated ?d. FILTER(REGEX(STR(?d),"^[0-9]{4}") && SUBSTR(STR(?d),1,4)>="${String(p.van).padStart(4,0)}" && SUBSTR(STR(?d),1,4)<="${p.tot}")`:''} } GROUP BY ?o LIMIT 2000`;
  const uit=await ldUit,rij=LD.filter(m=>!uit.includes(m.id)).sort((a,b)=>(b.naam===keuze)-(a.naam===keuze)),n=rij.length;let fout=0,open=n,start=false;
  // Na 2,5 seconde tonen we wat er is; tragere musea komen er achteraf bij.
  const bij=(naam,l)=>{per.set(naam,l.length);lijst.push(...l)},vroeg=[];
  const werk=async()=>{for(let m;!p.stop.signal.aborted&&(m=rij.shift());){let l=[];try{l=(await ldVraag(m.id,v,25000,p.stop.signal)).map(x=>({...x,m}))}catch{fout++}open--;
    if(!start)l.length&&vroeg.push(l);else if(l.length){bij(m.naam,l);ldLaat(p,m.naam,l.length)}
    if(start&&!open)ldLaat(p)}};
  const alles=Promise.all(Array.from({length:5},werk));
  await Promise.race([alles,new Promise(r=>setTimeout(r,2500))]);
  if(fout>n/2||open===n)throw Error('LDmax');
  start=true;
  for(const l of vroeg)per.set(l[0].m.naam,l.length);
  for(let i=0,bezig=true;bezig;i++){bezig=false;for(const l of vroeg)if(l[i]){lijst.push(l[i]);bezig=true}}
  return{per,lijst,get open(){return open}};
}
// Een traag museum antwoordt: tellingen bijwerken, en opnieuw tonen als je net op dat museum wacht.
function ldLaat(p,naam,n){
  const s=state;if(!s||s.p!==p||s.id!==run)return;
  const b=s.bron.find(b=>b.naam==='LDmax');if(!b)return;
  if(naam){
    s.per.set(naam,(s.per.get(naam)||0)+n);if(b.eerste?.total!=null)b.eerste.total+=n;
    if(s.n===naam&&!items.length)return void kies();
    if(!s.n||s.n===naam){b.total+=n;b.klaar=false;$('more').hidden=view!=='img';if(s.n&&items.length<PER&&!$('more').disabled)return void page()}
  }
  meld(s);
}
async function ldmax(p,start,n){
  const r=await(p.ld||=ldZoek(p));p.ldR=r;
  const alle=n?r.lijst.filter(x=>x.m.naam===n):r.lijst;
  return{total:alle.length,per:new Map(r.per),items:alle.slice(start-1,start-1+PER).map(x=>{
    const f=url(x.foto),l=url(x.o);
    return{titel:x.titel,museum:x.m.naam,ld:true,img:f.replace('/!250,250/','/330,/'),groot:f.replace('/!250,250/','/!960,960/'),link:l,recht:'https://creativecommons.org/licenses/by-sa/4.0/',bron:'LDmax, Netwerk Digitaal Erfgoed',
      meer:async()=>{const r=(await ldVraag(x.m.id,`SELECT (GROUP_CONCAT(DISTINCT ?mk;separator=", ") AS ?maker) (SAMPLE(?d) AS ?jaar) (SAMPLE(?b) AS ?uitleg) (GROUP_CONCAT(DISTINCT ?k;separator=", ") AS ?onderwerp) WHERE { VALUES ?o { <${l}> } OPTIONAL{?o s:creator/s:name ?mk} OPTIONAL{?o s:dateCreated ?d} OPTIONAL{?o s:description ?b} OPTIONAL{?o s:about|s:artform ?c. ?c s:name ?k} }`,10000))[0];return r}}})};
}
// Elke bron apart, zodat een trage bron de andere niet ophoudt.
const gauw=(p,anders)=>Promise.race([p,new Promise(r=>setTimeout(r,1000,anders))]);
function bronnen(p){
  const nl=!p.reg||p.reg==='NL',l=[],eu=(naam,kies)=>l.push((async()=>{
    const vol=await gauw(wmOk,true),uit=await gauw(ldUit,['Q1820897']);
    const m=EU.filter(m=>(!p.reg||m.land===p.reg)&&kies(m)&&!(vol&&m.naam===WM)&&(m.naam!=='Amsterdam Museum'||uit.includes('Q1820897')));
    return{naam,musea:m.map(m=>m.naam),max:950,haal:(st,n)=>europeana(p,n?m.filter(m=>m.naam===n):m,st,st===1&&!n)};
  })());
  if((!p.reg||p.reg==='BE')&&!p.open)l.push({naam:'Collectie Gent',musea:Object.values(GENT),max:1e5,haal:(st,n)=>gent(p,st,n)});
  eu('Europeana',m=>!m.arch);
  if($('arch').checked)eu('Europeana (archieven)',m=>m.arch);
  if($('erf').checked&&!p.tot&&!p.open&&(!p.reg||p.reg==='BE'))l.push({naam:ERF,musea:[ERF],max:1e5,haal:st=>erfgoed(p,st)});
  if(nl&&!p.tot)l.push(wmOk.then(vol=>vol?{naam:WM,musea:[WM],max:WMAX*3,haal:st=>wereldVol(p,st)}:{naam:'Wikimedia Commons',musea:[WM],max:9950,haal:st=>wereld(p,st)}));
  if(nl)l.push({naam:'LDmax',musea:LD.map(m=>m.naam),max:1e5,haal:(st,n)=>ldmax(p,st,n)});
  return l;
}
/* ---------- Eén museum kiezen ---------- */
let keuze='';
/* ---------- Gent: vijf instellingen, live uit de open databank van de stad (CC0) ---------- */
const GENT={hva:'Huis van Alijn',stam:'STAM Stadsmuseum Gent',industriemuseum:'Industriemuseum',dmg:'Design Museum Gent',archiefgent:'Archief Gent'};
const GP='PREFIX c:<http://www.cidoc-crm.org/cidoc-crm/> PREFIX k:<http://www.w3.org/2004/02/skos/core#> PREFIX r:<http://www.w3.org/2000/01/rdf-schema#> PREFIX l:<https://linked.art/ns/terms/> ',
  GF=['hva','stam','industriemuseum','dmg','archiefgent','archief'].map(g=>`FROM <http://stad.gent/ldes/${g}>`).join(' '),GM='https://api.collectie.gent/iiif/presentation/v2/manifest/';
const gentHaal=(q,stop)=>getJSON('https://stad.gent/sparql',{method:'POST',body:new URLSearchParams({query:(GP+q).replace(/\s+/g,' '),format:'application/sparql-results+json'}),signal:stop});
const gentVraag=async(q,stop)=>(await gentHaal(q,stop).catch(async e=>{if(stop.aborted)throw e;await new Promise(r=>setTimeout(r,1000));return gentHaal(q,stop)})).results.bindings.map(b=>Object.fromEntries(Object.entries(b).map(([k,v])=>[k,v.value])));
function gentWoord(q){
  return schoon(q).replace(/['-]/g,' ').split(/\s+/).filter(Boolean).map(t=>{
    const f=new Set([t.toLowerCase(),...familie(t.toLowerCase()),...vormen(plat(t)).filter(v=>/^[a-z0-9 ]+$/.test(v)),...extraBij(t)].map(v=>v.replace(/[^\p{L}\p{N} ]/gu,' ').trim()).filter(Boolean));
    return'('+[...f].map(v=>`'${v}${v.length>4&&!v.includes(' ')?'*':''}'`).join(' OR ')+')'}).join(' AND ');
}
async function gentZoek(p){
  const w=gentWoord(p.q),t=`?t bif:contains "${w}"`;if(!w)return[];
  const r=await gentVraag(`SELECT DISTINCT ?m ?k${p.tot?' ?d':''} ${GF} WHERE { { SELECT ?s (MAX(?x) AS ?k) WHERE {
{ ?s c:P102_has_title ?t. ${t}. BIND(4 AS ?x) } UNION { ?s c:P3_has_note ?t. ${t}. BIND(1 AS ?x) }
UNION { ?o k:prefLabel ?t. ${t}. { ?b c:P42_assigned ?o. ?s c:P41i_was_classified_by ?b } UNION { ?b c:P2_has_type ?o. ?s c:P62_depicts ?b } BIND(3 AS ?x) }
UNION { ?o k:prefLabel ?t. ${t}. ?b c:P2_has_type ?o. ?i c:P129_is_about ?b. ?s c:P128_carries ?i. BIND(2 AS ?x) }
UNION { ?e r:label ?t. ${t}. ?a l:equivalent ?e. ?b c:P14_carried_out_by ?a. ?s c:P108i_was_produced_by ?b. BIND(3 AS ?x) } } GROUP BY ?s }
?s c:P129i_is_subject_of ?m.${p.tot?' ?s c:P108i_was_produced_by ?pr. ?pr <http://www.cidoc-crm.org/cidoc-crm/P4_has_time-span> ?d.':''} } LIMIT 10000`,AbortSignal.any?.([p.stop.signal,AbortSignal.timeout(25000)])??p.stop.signal);
  const u=new Map();
  for(const x of r){
    if(!x.m.startsWith(GM))continue;const id=x.m.slice(GM.length),g=id.split(':')[0];if(!GENT[g]||g==='archiefgent'&&!$('arch').checked)continue;
    if(p.tot){const j=[...x.d.matchAll(/\d{4}/g)].map(Number).filter(j=>j<2101);if(!j.length||Math.max(...j)<p.van||Math.min(...j)>p.tot)continue}
    if(!(u.get(id)>=+x.k))u.set(id,+x.k);
  }
  // Beste treffers eerst, en de musea om beurten
  const rij={};return[...u].map(([id,k])=>{const g=id.split(':')[0]+k;return{id,g:GENT[id.split(':')[0]],o:(4-k)*1e6+(rij[g]=(rij[g]||0)+1)}}).sort((a,b)=>a.o-b.o);
}
async function gent(p,start,n){
  const alle=await(p.gent||=gentZoek(p)),l=n?alle.filter(x=>x.g===n):alle,per=new Map(),deel=l.slice(start-1,start-1+PER);
  for(const x of alle)per.set(x.g,(per.get(x.g)||0)+1);
  const m=new Map();
  if(deel.length)for(const x of await gentVraag(`SELECT ?m (SAMPLE(?t) AS ?titel) (GROUP_CONCAT(DISTINCT ?n;separator="; ") AS ?maker) (SAMPLE(?d) AS ?jaar) ${GF} WHERE { VALUES ?m { ${deel.map(x=>'<'+GM+x.id.replace(/[<>"{}|\\^`\s]/g,encodeURIComponent)+'>').join(' ')} } ?s c:P129i_is_subject_of ?m. OPTIONAL{?s c:P102_has_title ?t} OPTIONAL{?s c:P108i_was_produced_by ?b. OPTIONAL{?b <http://www.cidoc-crm.org/cidoc-crm/P4_has_time-span> ?d} OPTIONAL{?b c:P14_carried_out_by ?a. ?a l:equivalent ?e. ?e r:label ?n}} } GROUP BY ?m`,AbortSignal.timeout(20000)))m.set(x.m.slice(GM.length),x);
  return{total:l.length,per,items:deel.map(({id,g})=>{const x=m.get(id)||{};
    return{titel:x.titel||'Zonder titel',maker:x.maker||'',jaar:(x.jaar||'').replace(/(\d{4})-\d\d-\d\d/g,'$1').replace(/^(\d+)\/\1$/,'$1').replace(/^\.\.\/?$/,'').replace(/^(\.\.)?\/(?=\d)/,'voor ').replace(/\/\.\.$/,'').replace(/^(\d+)~/,'ca. $1').replace(/~/g,'').replace(/\/$/,'').replace('/',' - '),museum:g,img:'',man:GM+encodeURI(id),link:'https://data.collectie.gent/entity/'+encodeURI(id),bron:'Collectie van de Gentenaar',
      meer:async()=>{const r=(await gentVraag(`SELECT (SAMPLE(?n) AS ?uitleg) (GROUP_CONCAT(DISTINCT ?l;separator=", ") AS ?onderwerp) ${GF} WHERE { ?s c:P129i_is_subject_of <${GM+id.replace(/[<>"{}|\\^`\s]/g,encodeURIComponent)}>. OPTIONAL{?s c:P3_has_note ?n} OPTIONAL{ { ?s c:P41i_was_classified_by/c:P42_assigned ?o } UNION { ?s c:P62_depicts/c:P2_has_type ?o } UNION { ?s c:P128_carries/c:P129_is_about/c:P2_has_type ?o } ?o k:prefLabel ?l } }`,AbortSignal.timeout(10000)))[0]||{};return r}}})};
}
// De foto van een Gents object staat in een apart bestandje (IIIF-manifest), dat we pas ophalen als de kaart in beeld komt.
let manBezig=0;const manRij=[];
function foto(x){return x.fotoP||=new Promise((ja,nee)=>{manRij.push([x,ja,nee]);manVerder()})}
async function manVerder(){
  if(manBezig>9||!manRij.length)return;manBezig++;const[x,ja,nee]=manRij.shift();
  try{
    let j;for(let i=0;;i++){
      const r=await fetch(x.man,{signal:AbortSignal.timeout(60000)});
      if(r.ok){j=await r.json();break}
      // Antwoord in JSON: deze foto is niet openbaar. Anders weigerde de server even; dan nog één keer rustig opnieuw.
      if(/json/.test(r.headers.get('content-type')||'')||r.status===404){x.geen=true;throw Error('geen openbare foto')}
      if(i)throw Error('HTTP '+r.status);await new Promise(r=>setTimeout(r,3000))}
    const c=j.sequences?.[0]?.canvases?.[0]?.images?.[0],b=url(c?.resource?.service?.['@id']);if(!b){x.geen=true;throw Error('geen foto')}
    x.img=b+'/full/330,/0/default.jpg';x.groot=b+'/full/!960,960/0/default.jpg';x.recht=url(c.license)||'';x.houder=String(c.attribution||'').replace(/^rightsholder: |, source:.*$/g,'');ja(x);
  }catch(e){if(!x.geen)x.fotoP=null;nee(e)}
  manBezig--;manVerder();
}
const kijk='IntersectionObserver'in window?new IntersectionObserver(l=>{for(const e of l)if(e.isIntersecting){const im=e.target,x=im._w;kijk.unobserve(im);foto(x).then(()=>{im.src=x.img},()=>{x.geen||im.dispatchEvent(new Event('error',{bubbles:true}))})}},{rootMargin:'600px'}):null;

const COL=new Map([[ERF,'BE'],...Object.values(GENT).map(n=>[n,'BE']),...EU.map(m=>[m.naam,m.land]),...LD.map(m=>[m.naam,'NL'])]);
for(const w of WERKEN)for(const m of w[1])if(!COL.has(MUSEA[m][0]))COL.set(MUSEA[m][0],MUSEA[m][3]);
const AFK={'Koninklijk Museum voor Schone Kunsten Antwerpen':'kmska','Museum voor Schone Kunsten Gent':'msk','Museum aan de Stroom':'mas','Rijksmuseum van Oudheden':'rmo','Koninklijke Musea voor Kunst en Geschiedenis':'kmkg','Koninklijke Musea voor Schone Kunsten van België':'kmskb','Wereldmuseum':'tropenmuseum volkenkunde afrika','Inventaris Onroerend Erfgoed':'gebouwen monumenten'};
const BEKEND=['Koninklijk Museum voor Schone Kunsten Antwerpen','Museum voor Schone Kunsten Gent','Musea Brugge','Groeningemuseum','Huis van Alijn','STAM Stadsmuseum Gent','Industriemuseum','Design Museum Gent','Mu.Zee','Museum Plantin-Moretus','Museum aan de Stroom','MoMu - ModeMuseum Antwerpen','KBR (Koninklijke Bibliotheek van België)','Wereldmuseum','Rijksmuseum Amsterdam','Mauritshuis','Museum Boijmans Van Beuningen',ERF].filter(n=>COL.has(n));
const GEBIED={BE:'Vlaanderen',BR:'Brussel',NL:'Nederland'};
function toonKeuze(n){keuze=n;$('kb').textContent=n||'Alle musea';$('kw').hidden=!n;$('q').placeholder=n?'Zoek in '+n:'Bijvoorbeeld kat, molen of stilleven'}
function zetKeuze(n){
  toonKeuze(n);
  let opnieuw=false;
  if(n&&$('reg').value&&$('reg').value!==COL.get(n)){$('reg').value='';opnieuw=true}
  if((n===ERF||n===WM)&&$('tijd').value){$('tijd').value='';opnieuw=true}
  if(n===ERF&&(!$('erf').checked||$('open').checked)){$('erf').checked=true;$('open').checked=false;opnieuw=true}
  if(!$('arch').checked&&EU.some(m=>m.arch&&m.naam===n)){$('arch').checked=true;opnieuw=true}
  if(view!=='img')tab('img',true);
  const q=$('q').value.trim();
  adres();
  if(!q&&fotoS)toonFoto();
  else if(!q){thuis();$('q').focus()}
  else if(!opnieuw&&state&&state.id===run&&state.p.q===q)kies();else search();
}
function kiesLijst(){
  const f=plat($('kf').value),per=state?.id===run?state.per:new Map();
  const l=[...COL].filter(([n])=>!f||plat(n+' '+(AFK[n]||'')).includes(f)).sort((a,b)=>(per.get(b[0])||0)-(per.get(a[0])||0)||BEKEND.includes(b[0])-BEKEND.includes(a[0])||a[0].localeCompare(b[0],'nl'));
  $('kl').innerHTML=(f?'':'<button data-n=""><b>Alle musea</b></button>')+l.map(([n,g])=>`<button data-n="${esc(n)}"${n===keuze?' aria-current="true"':''}><b>${esc(n)}</b><span>${per.get(n)?per.get(n).toLocaleString('nl')+' beelden':GEBIED[g]}</span></button>`).join('')
    ||'<p>Geen doorzoekbaar museum met die naam. Kijk ook in de Museumlijst voor een link naar hun eigen site.</p>';
}
function openKeuze(){$('kf').value='';$('kh').textContent=state?.id===run?`Waar zoek je “${state.p.q}”?`:'In welk museum wil je zoeken?';kiesLijst();$('kd').showModal();$('kl').scrollTop=0}
// Tikfouten: zoek het woord uit de collectie dat er het meest op lijkt
function afstand(a,b,max){
  if(Math.abs(a.length-b.length)>max)return 9;
  let v=[...Array(b.length+1).keys()],vv;
  for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++){n[j]=Math.min(v[j]+1,n[j-1]+1,v[j-1]+(a[i-1]!==b[j-1]));if(vv&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])n[j]=Math.min(n[j],vv[j-2]+1)}vv=v;v=n;if(Math.min(...n)>max)return 9}
  return v[b.length];
}
function bedoelde(q,n){
  const I=index(),tel=new Map();
  for(let k=0;k<WERKEN.length;k++)if(!n||WERKEN[k][1].some(m=>MUSEA[m][0]===n))for(const w of I[k].join(' ').split(' '))if(w.length>1)tel.set(w,(tel.get(w)||0)+1);
  let anders=false;
  const l=plat(q).split(' ').filter(Boolean).map(t=>{
    if(t.length<4||tel.has(t))return t;
    let b=t,s=0;const max=t.length>6?2:1;
    for(const[w,c]of tel){const d=c>1&&w.length>3?afstand(t,w,max):9;if(d<=max){const p=(3-d)*1e6+c;if(p>s){s=p;b=w}}}
    if(s)anders=true;return b;
  });
  const v=l.join(' ');
  return anders&&lokaal(v,'',false).some(w=>!n||w[1].some(m=>MUSEA[m][0]===n))?v:'';
}
// Snelkeuze boven de resultaten
function snel(s){
  s.tip??={};const leeg=s.bezig?false:s.n?!s.per.get(s.n):!s.per.size,b=leeg?(s.tip[s.n]??=bedoelde(s.p.q,s.n)||(s.n&&bedoelde(s.p.q,''))||''):'';
  const vl=n=>COL.get(n)==='NL'?0:1,l=[...s.per].sort((a,b)=>vl(b[0])-vl(a[0])||b[1]-a[1]);
  $('top').innerHTML=(b?`<button data-q="${esc(b)}"><b>Bedoelde je “${esc(b)}”?</b></button>`:'')+(s.n?`<button data-n="">Zoek “${esc(s.p.q)}” in alle musea</button>`:l.length<2?'':'<span>Toon alleen</span>'+l.slice(0,5).map(([n,c])=>`<button data-n="${esc(n)}">${esc(n)} <small>${c.toLocaleString('nl')}</small></button>`).join('')+(l.length>5?'<button data-meer>Ander museum kiezen</button>':''));
}
let vorige=null,wensExtra=[];
async function search(){
  const id=++run,q=$('q').value.trim();if(!q)return fotoS?toonFoto():thuis();fotoUit();
  if(plat(q)!==plat(state0.q)){state0.q=q;extra=wensExtra;verwant(q)}wensExtra=[];
  if(view!=='img')tab('img',true);adres();
  vorige?.abort();const p={q,reg:$('reg').value,open:$('open').checked,van:+$('tijd').value.split('-')[0]||0,tot:+$('tijd').value.split('-')[1]||0,stop:vorige=new AbortController()};
  document.body.classList.remove('start');$('top').className='';scrollY>300&&scrollTo(0,0);
  items=[];$('top').textContent='';$('grid').innerHTML='<div class="sk"></div>'.repeat(12);$('more').hidden=true;say('Zoeken in alle collecties…');
  // Alleen een link: de voorwaarden van erfgoeddatabank.be staan niet toe de inhoud elders te tonen.
  $('edb').hidden=p.reg&&p.reg!=='BE';$('edl').href='https://erfgoeddatabank.be/nl/collectie/?q='+encodeURIComponent(q);
  $('edl').textContent=`Zoek “${q}” in de Erfgoeddatabank`;
  await new Promise(r=>setTimeout(r));
  const alle=lokaal(q,p.reg,p.open,p.van,p.tot),per=new Map(),s={id,p,alle,bron:[],per,bezig:0};
  const tel=(n,c)=>c&&per.set(n,(per.get(n)||0)+c);
  for(const w of alle)for(const n of new Set(w[1].filter(m=>!p.reg||MUSEA[m][3]===p.reg).map(m=>MUSEA[m][0])))tel(n,1);
  let getoond=false;
  const klaar=Promise.all(bronnen(p).map(async b=>{
    s.bezig++;b=await b;
    try{b.eerste=schoon(q)?await b.haal(1):{items:[],total:0}}catch{b.fout=true}
    if(id!==run)return;
    s.bezig--;s.bron.push(b);
    if(b.eerste){if(b.eerste.per)for(const[n,c]of b.eerste.per)tel(n,c);else tel(b.musea[0],b.eerste.total)}
    if(getoond){begin(b,s.n);return page([b])}
  }));
  // Na ruim een seconde tonen we wat er is; de rest vult aan.
  await Promise.race([klaar,new Promise(r=>setTimeout(r,1200))]);
  if(id!==run)return;
  getoond=true;state=s;
  kies();
}
function begin(b,n){
  b.start=1;b.klaar=!!b.fout||!!n&&!b.musea.includes(n);
  b.total=b.klaar?0:b.eerste.total;
  b.wacht=!n||b.musea.length===1?b.eerste:null;
}
async function kies(){
  const s=state;if(!s)return;
  const n=keuze;s.beurt=(s.beurt||0)+1;s.n=n;
  items=[];$('grid').textContent='';
  s.lok=n?s.alle.filter(w=>w[1].some(m=>MUSEA[m][0]===n)):s.alle;s.li=0;
  for(const b of s.bron)begin(b,n);
  $('edb').hidden=!!n||!!s.p.reg&&s.p.reg!=='BE';
  await page();
}
async function page(alleen){
  const s=state;if(!s)return;const beurt=s.beurt,oud=()=>s!==state||beurt!==s.beurt||s.id!==run;
  $('more').disabled=true;if(s.laadBeurt!==beurt){s.laadBeurt=beurt;s.laad=0}s.laad++;
  const la=alleen?[]:s.lok.slice(s.li,s.li+=PER).map(kaart);
  const rijen=await Promise.all((alleen||s.bron).map(async b=>{
    if(b.klaar||b.druk===beurt)return[];
    b.druk=beurt;
    try{
      const r=b.wacht||await b.haal(b.start,s.n);if(oud())return[];
      b.wacht=null;if(r.total!=null)b.total=r.total;b.start+=b.naam==='LDmax'?r.items.length:PER;b.klaar=!r.items.length||b.start>Math.min(b.total,b.max);
      return r.items;
    }catch{if(!oud())b.fout=b.klaar=true;return[]}
    finally{if(!oud())b.druk=null}
  }));
  if(oud())return;
  s.laad--;
  const mix=[];for(let i=0;i<PER;i++)for(const r of[la,...rijen])if(r[i]?.img||r[i]?.man)mix.push(r[i]);
  const nl=x=>x.bron===ERF?1:COL.get(x.museum.split(', ')[0])==='NL'?2:0;mix.sort((a,b)=>nl(a)-nl(b));
  add(mix.filter(x=>x.img));
  // Gentse kaarten tonen we zodra hun foto er is, en na 8 seconden sowieso.
  for(const x of mix)if(!x.img){
    let er=false;const toon=()=>{if(!er&&!oud()&&!x.geen){er=true;add([x]);return true}};s.fotos=(s.fotos||0)+1;
    setTimeout(toon,8000);
    foto(x).then(toon,()=>{if(x.geen&&!oud()){
      for(const b of s.bron)if(b.musea.includes(x.museum)&&b.naam==='Collectie Gent')b.total--;
      const n=s.per.get(x.museum)-1;if(n>0)s.per.set(x.museum,n);else s.per.delete(x.museum);
      if(er)for(const c of $('grid').children)if(items[c.dataset.i]===x){c.remove();break}
    }}).finally(()=>{s.fotos--;if(!oud())meld(s)});
  }
  $('more').disabled=s.laad>0;$('more').hidden=(s.bron.every(b=>b.klaar)&&s.li>=s.lok.length)||view!=='img';
  meld(s);
  if(mix.length)setTimeout(vanzelf,300);
}
// Vanzelf verder laden bij het scrollen
function vanzelf(){if(view==='img'&&state&&scrollY>200&&!$('more').hidden&&!$('more').disabled&&items.length<1500&&$('more').getBoundingClientRect().top<innerHeight+500)page()}
function meld(s){
  const n=s.lok.length+s.bron.reduce((t,b)=>t+b.total,0),f=s.bron.filter(b=>b.fout&&(!s.n||b.musea.includes(s.n))).map(b=>b.naam==='LDmax'?'enkele grote Nederlandse musea':b.naam),w=f.length?` Nu niet bereikbaar: ${f.join(', ')}.`:s.bezig||s.fotos||s.p.ldR?.open&&(!s.n||LD.some(m=>m.naam===s.n))?' Er wordt nog verder gezocht…':'';
  const q=s.p.q;
  if(!n&&s.bezig)say('Zoeken in alle collecties…');
  else say(n?`${n.toLocaleString('nl')} ${n===1?'beeld':'beelden'} voor “${q}” ${s.n?'in '+s.n:`uit ${s.per.size===1?'1 collectie':s.per.size+' collecties'}`}.${w}`:s.n?`Niets gevonden voor “${q}” in ${s.n}.${w}`:`Niets gevonden. Probeer een ander woord, of zoek per museum in de Museumlijst.${w}`,f.length);
  snel(s);
}
function add(n){
  const o=items.length;items.push(...n);if(n.length)for(const e of $('grid').querySelectorAll('.sk'))e.remove();
  $('grid').insertAdjacentHTML('beforeend',n.map((x,i)=>`<div class="c" data-i="${o+i}"><button class="k"><img ${x.img?`loading="lazy" decoding="async" src="${esc(x.img)}"`:'data-man'} alt=""><b>${esc(x.titel)}</b><span>${esc([x.maker,x.plaats||x.museum].filter(Boolean).join(' · '))}</span></button><button class="h" aria-pressed="${isFav(x)}" aria-label="Bewaren" title="Bewaren">${HART}</button></div>`).join(''));
  for(const im of $('grid').querySelectorAll('img[data-man]')){im._w=items[im.closest('.c').dataset.i];im.removeAttribute('data-man');if(kijk)kijk.observe(im);else foto(im._w).then(x=>{im.src=x.img},()=>{})}
}
function say(t,e){
  const m=/^(.*?[.”a-z])( (?:Er wordt|Nu niet|De zoeklinks|Typ boven|Probeer).*)?$/s.exec(t)||[0,t,''],st=$('st');st.className='st'+(e&&!items.length?' err':'');
  const b=document.createElement('b');b.textContent=m[1].replace(/\.$/,'');st.replaceChildren(b,m[2]||'');
  const z=/Zoeken in alle|verder gezocht/.test(t);document.body.classList.toggle('zoekt',z);if(!z)for(const e of $('grid').querySelectorAll('.sk'))e.remove();
}

const groot=x=>!x.img&&x.man?x.link:/wikimedia/.test(x.groot||'')?x.groot.replace(/\?width=.*/,''):(x.groot||x.img).replace(/\/full\/(960,|!960,960)\//,'/full/max/');
const naamOm=m=>m.replace(/\(.*?\)|\[.*?\]/g,'').replace(/^([^,]+), ([^,]+)$/,'$2 $1').split(/,|;/)[0].trim();
function detail(x){
  if(!x.img&&x.man)foto(x).then(()=>{if(open0===x&&$('dlg').open)detail(x)},()=>{});
  const i=items.indexOf(x),row=(k,v)=>v?`<dt>${k}</dt><dd>${v}</dd>`:'',zoek=(q,t)=>`<button class="z" data-zoek="${esc(q)}">${esc(t)}</button>`;
  const ond=[...new Set(String(x.onderwerp||'').split(/[,;] /).map(t=>t.replace(/^['"\s]+|['"\s]+$/g,'')).filter(t=>t.length>2&&t.length<32))].slice(0,10);
  $('dlg').innerHTML=`<div class="d"><div class="foto"><a href="${esc(groot(x))}" target="_blank" rel="noopener" title="Open de grootste foto"><img src="${esc(x.groot||x.img||'data:,')}" alt="${esc(x.titel)}"></a>${i>0?'<button class="pijl l" data-stap="-1" aria-label="Vorige">‹</button>':''}${i>=0&&i<items.length-1?'<button class="pijl r" data-stap="1" aria-label="Volgende">›</button>':''}</div>
  <div><button id="cl">Sluiten</button><h2>${esc(x.titel)}</h2><dl>${row('Maker',x.maker?zoek(naamOm(x.maker),x.maker):'')}${row('Jaar',esc(x.jaar))}${row('Plaats',esc(x.plaats))}${row('Herkomst',esc(x.herkomst))}${row('Beschrijving',esc(x.uitleg))}${row('Onderwerp',ond.length?ond.map(t=>zoek(t,t)).join(''):esc(x.onderwerp))}${row(x.bron===ERF?'Collectie':'Museum',esc(x.museum))}${row('Bron',x.bron)}${row('Rechten',esc(x.houder))}${row('Licentie',x.recht?`<a target="_blank" rel="noopener" href="${esc(x.recht)}">${esc(x.rechtNaam||licentie(x.recht))}</a>`:esc(x.rechtNaam||'Onbekend'))}</dl>
  <div class="doen"><button data-fav aria-pressed="${isFav(x)}">${isFav(x)?'Bewaard':'Bewaren'}</button>${x.id?'<button data-lijkt>Lijkt hierop</button>':''}<button data-kopie>Kopieer bronvermelding</button><button data-diep>Diep onderzoek</button>${/^https/.test(x.groot||x.img||'')?`<a target="_blank" rel="noopener" href="https://lens.google.com/uploadbyurl?url=${encodeURIComponent(x.groot||x.img)}">Zoek op Google Lens</a>`:''}<a target="_blank" rel="noopener" href="${esc(groot(x))}">Grote foto</a><a target="_blank" rel="noopener" href="${esc(x.link)}">Bekijk bij de bron</a></div></div></div>`;
  open0=x;const im=$('dlg').querySelector('img');im.onerror=()=>{im.onerror=null;im.src=x.img};
  if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0;
  if(x.meer){const f=x.meer;x.meer=null;f().then(r=>{Object.assign(x,r,{titel:x.titel});if($('dlg').open&&open0===x)detail(x)}).catch(()=>{x.meer=f})}
  if(i>=0&&i>items.length-6&&!$('more').hidden&&!$('more').disabled&&view==='img')page();
}
let open0=null;
function licentie(u){const m=/licenses\/([a-z-]+)\/([\d.]+)/.exec(u);return m?`CC ${m[1].toUpperCase()} ${m[2]}`:/publicdomain\/(mark|zero)/.test(u)?'Publiek domein':/InC/.test(u)?'Auteursrechtelijk beschermd':u.replace(/^https?:\/\//,'')}
function stap(n){let i=items.indexOf(open0)+n;while(items[i]&&!items[i].img&&!items[i].man)i+=n;if(items[i])detail(items[i])}

/* ---------- Bewaren ---------- */
const HART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.5c0 6.1-8.5 11.2-8.5 11.2Z"/></svg>';
let fav=store.get('fav')||[],favSet=new Set(fav.map(x=>x.link));
const isFav=x=>favSet.has(x.link);
function wisselFav(x){
  if(isFav(x))fav=fav.filter(y=>y.link!==x.link);else{const{meer,fotoP,...y}=x;fav=[y,...fav]}
  store.set('fav',fav);favSet=new Set(fav.map(y=>y.link));telFav();
  for(const c of $('grid').children)if(items[c.dataset.i]?.link===x.link)c.querySelector('.h').setAttribute('aria-pressed',isFav(x));
}
const telFav=()=>$('t3').textContent='Bewaard'+(fav.length?` (${fav.length})`:'');
function showFav(){
  items=[];$('grid').textContent='';add(fav);
  say(fav.length?`${fav.length} ${fav.length===1?'beeld':'beelden'} bewaard in deze browser.`:'Nog niets bewaard. Tik op het hartje bij een beeld om het hier te bewaren.');
  $('top').innerHTML=fav.length?'<button data-csv>Download als lijst (Excel)</button><button data-leeg>Alles wissen</button>':'';
}
function csv(){
  const v=['titel','maker','jaar','museum','link','groot','recht'],q=t=>'"'+String(t||'').replace(/"/g,'""').replace(/^[=+@-]/,"'$&")+'"';
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+['Titel;Maker;Jaar;Museum;Link;Foto;Licentie',...fav.map(x=>v.map(k=>q(x[k])).join(';'))].join('\r\n')],{type:'text/csv'}));
  a.download='bewaarde-beelden.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}

/* ---------- Verwante woorden en vertalingen (verwant.js, uit Wikidata) ---------- */
const ENKEL={schepen:'schip',huizen:'huis',steden:'stad',kinderen:'kind',glazen:'glas',vaten:'vat',eieren:'ei',wegen:'weg',paarden:'paard'};
function verwant(q){
  const V=window.VERWANT||{},t=ENKEL[plat(q)]||plat(q);let l=V[t];
  // Bij voorkeur het enkelvoud: katten volgt kat
  if(t&&!t.includes(' ')){const k=[t,...vormen0(t)].filter(v=>V[v]).sort((a,b)=>a.length-b.length)[0];if(k)l=V[k]}
  const eigen=vormen0(t);l=(l||[]).filter(w=>!eigen.includes(plat(w)));
  ookLijst=[...new Set([...l,...extra])].slice(0,9);toonOok();
}
const vormen0=t=>{const e=extra;extra=[];const v=vormen(plat(t));extra=e;return v};
let ookLijst=[];
function toonOok(){$('ook').innerHTML=ookLijst.length?'<span>Zoek ook op</span>'+ookLijst.map(w=>`<button data-w="${esc(w)}" aria-pressed="${extra.includes(w)}">${esc(w)}</button>`).join('')+(ookLijst.length>1?`<button data-alle>${extra.length===ookLijst.length?'Geen':'Alle'}</button>`:''):''}

/* ---------- Startscherm ---------- */
const IDEE={"kat": "https://iiif.kmska.be/c/iiif/2/public@10742.tif", "molen": "https://iiif.kmska.be/c/iiif/2/public@2817.tif", "masker": "https://iiif.kmska.be/c/iiif/2/public@33939.tif", "bloemen": "https://iiif.kmska.be/c/iiif/2/public@133.tif", "skelet": "https://iiif.kmska.be/c/iiif/2/public@22587.tif", "hond": "https://iiif.kmska.be/c/iiif/2/public@1988.tif", "winter": "https://iiif.kmska.be/c/iiif/2/public@1104.tif", "nar": "https://iiif.kmska.be/c/iiif/2/public@8127.tif", "schip": "https://iiif.kmska.be/c/iiif/2/public@1451.tif", "stilleven": "https://iiif.kmska.be/c/iiif/2/public@943.tif", "kermis": "https://iiif.kmska.be/c/iiif/2/public@1160.tif", "circus": "https://iiif.kmska.be/c/iiif/2/public@827.tif"};
// Blikvangers op het startscherm: werk en uitsnede
const HELD=[["kmska:wbm105", "50% 50%"], ["kmska:7mb56p", "50% 18%"], ["kmska:lcuw1g", "50% 60%"], ["kmska:noxxl2", "40% 60%"], ["kmska:izoo60", "50% 60%"]];
let held=new Date().getDate()%HELD.length;
function thuis(){
  fotoUit();  run++;vorige?.abort();state=null;state0.q='';extra=[];ookLijst=[];toonOok();if(view!=='img')tab('img',true);adres();
  items=[];$('grid').textContent='';$('more').hidden=$('edb').hidden=true;
  const l=WERKEN,uit=new Map();for(let k=0;k<4000&&uit.size<24;k++){const w=l[Math.random()*l.length|0];if(!/^(ld|dams):/.test(w[0])&&(keuze||/^(kmska|msk|brugge|muzee):/.test(w[0])&&/publicdomain/.test(w[8])&&w[5]&&w[7])&&w[4]&&!/^Zonder titel/.test(w[2])&&(!keuze||w[1].some(m=>MUSEA[m][0]===keuze)))uit.set(w[0],w)}
  add([...uit.values()].map(kaart));
  say(keuze?`Typ een zoekwoord om in ${keuze} te zoeken`:'Begin met een idee');
  $('top').className='teg';$('top').innerHTML=Object.entries(IDEE).map(([w,u])=>`<button data-q="${w}"><img src="${u}/full/420,/0/default.jpg" alt=""><span>${w}</span></button>`).join('');
  document.body.classList.add('start');toonHeld();
}

function toonHeld(){
  const[id,pos]=HELD[held],w=WERKEN.find(w=>w[0]===id);if(!w||$('held').dataset.id===id)return;const x=kaart(w);$('held').dataset.id=id;
  $('held').innerHTML=`<img src="${esc(x.groot.replace(/\/full\/[^/]+\//,'/full/1500,/'))}" alt="${esc(x.titel)}" style="object-position:${pos}"><button>${esc([x.maker,x.titel].join(', '))}. ${esc(x.museum)}</button>`;
  $('held').onclick=()=>detail(x);
}

/* ---------- Adres: elke zoekopdracht heeft een eigen link ---------- */
let uitAdres=false;
function adres(){
  if(uitAdres||!/^http/.test(location.protocol))return;
  const u=new URLSearchParams(),z=(k,v)=>v&&u.set(k,v);
  z('q',$('q').value.trim());z('in',keuze);z('gebied',$('reg').value);z('periode',$('tijd').value);z('ook',extra.join('|'));
  if($('open').checked)u.set('vrij',1);if(!$('erf').checked)u.set('gebouwen',0);if(!$('arch').checked)u.set('archieven',0);
  const n=location.pathname+(u.size||u.toString()?'?'+u:'');if(n!==location.pathname+location.search)history.pushState(null,'',n);
  document.title=($('q').value.trim()?$('q').value.trim()+' · ':'')+'Beeldbank musea Vlaanderen, Brussel en Nederland';
}
function leesAdres(){
  const u=new URLSearchParams(location.search);fotoUit();uitAdres=true;
  $('q').value=u.get('q')||'';const n=u.get('in')||'';toonKeuze(COL.has(n)?n:'');
  for(const[id,k]of[['reg','gebied'],['tijd','periode']]){$(id).value=u.get(k)||'';if($(id).selectedIndex<0)$(id).value=''}
  $('open').checked=u.get('vrij')==='1';$('erf').checked=u.get('gebouwen')!=='0';$('arch').checked=u.get('archieven')!=='0';
  state0.q='';wensExtra=(u.get('ook')||'').split('|').filter(w=>/^[\p{L} -]{3,24}$/u.test(w)).slice(0,9);
  if($('dlg').open)$('dlg').close();
  if($('q').value.trim())search();else thuis();
  uitAdres=false;
}

/* ---------- Suggesties tijdens het typen ---------- */
let sug=null;
function suggesties(){
  const t=plat($('q').value);if(t.length<2)return $('sug').textContent='';
  if(!sug){const m=new Map();for(const w of WERKEN){for(const o of(w[7]||'').split(/[,;] /))if(o.length>2&&o.length<30)m.set(o,(m.get(o)||0)+1);if(w[4]&&w[4].length<40)m.set(w[4],(m.get(w[4])||0)+1)}
    sug=[...m].filter(x=>x[1]>2).sort((a,b)=>b[1]-a[1]).map(x=>[plat(x[0]),x[0]])}
  const l=[],gez=new Set();for(const[k,v]of sug)if((k.startsWith(t)||k.includes(' '+t))&&!gez.has(k)){gez.add(k);l.push(v);if(l.length>7)break}
  $('sug').innerHTML=l.map(v=>`<option value="${esc(v)}">`).join('');
}

/* ---------- Museumlijst tonen ---------- */
function showDir(){
  const r=$('reg').value,q=$('q').value.trim(),n=plat($('naam').value),l=LIJST.filter(m=>(!r||m.land===r)&&(!n||plat(m.naam+' '+m.plaats).includes(n)));
  say(`${l.length.toLocaleString('nl')} musea. ${q?`De zoeklinks zoeken naar “${q}”.`:'Typ bovenaan een zoekwoord om per museum te zoeken.'}`);
  $('dir').innerHTML=l.map(m=>{let h='';try{h=new URL(m.site).hostname.replace(/^www\./,'')}catch{}
    return`<li><b>${esc(m.naam)}</b><span>${esc(m.plaats)}</span><div>${COL.has(MUSEA[m.id]?.[0]||m.naam)?`<button data-n="${esc(MUSEA[m.id]?.[0]||m.naam)}">Zoek in deze collectie</button>`:''}${m.site?`<a target="_blank" rel="noopener" href="${esc(m.site)}">Website</a>`:''}${h&&q?`<a target="_blank" rel="noopener" href="https://www.google.com/search?udm=2&q=${encodeURIComponent('site:'+h+' '+q)}">Zoek beelden</a>`:''}</div></li>`}).join('');
}
function tab(v,stil){
  $('fp').hidden=v!=='img'||!fotoS;
  if(v!=='img'){document.body.classList.remove('start');$('top').className=''}
  view=v;const d=v==='dir',i=v==='img';if(!i){run++;vorige?.abort();state=null}
  for(const[t,n]of[['t1','img'],['t2','dir'],['t3','fav']])$(t).setAttribute('aria-pressed',n===v);
  $('grid').hidden=$('top').hidden=d;$('waar').hidden=$('ook').hidden=$('fil').hidden=$('tijd').hidden=!i;$('reg').hidden=v==='fav';$('dir').hidden=$('naam').hidden=!d;$('more').hidden=true;if(!i)$('edb').hidden=true;
  if(stil)return;
  if(d)showDir();else if(i)search();else showFav();
}
/* ---------- Zoeken op foto (foto.js) ---------- */
let fotoS=null,fotoM=null,fotoNr=0;
function fotoUit(){fotoNr++;if(!fotoS)return;if(fotoS.url)URL.revokeObjectURL(fotoS.url);fotoS=null;$('fp').hidden=true;document.body.classList.remove('fotom')}
const opMaat=(b,max,type)=>new Promise((ja,nee)=>{const f=Math.min(1,max/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*f);c.height=Math.round(b.height*f);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);c.toBlob(r=>r?ja(r):nee(Error('foto')),type,.9)});
async function fotoStart(o){
  run++;vorige?.abort();state=null;state0.q='';extra=[];ookLijst=[];toonOok();fotoUit();const nr=fotoNr,mijn=()=>nr===fotoNr;
  $('q').value='';if(view!=='img')tab('img',true);
  if(/^http/.test(location.protocol))history.pushState(null,'',location.pathname+'#foto');
  const s=fotoS={...o};document.body.classList.remove('start');document.body.classList.add('fotom','zoekt');$('top').className='';$('top').textContent='';$('more').hidden=$('edb').hidden=true;
  items=[];$('grid').innerHTML='<div class="sk"></div>'.repeat(12);scrollTo(0,0);say('Je foto wordt bekeken…');
  let fout='Deze foto kan ik niet openen. Probeer een JPG- of PNG-foto.';
  try{
    if(s.bestand){
      const b=await createImageBitmap(s.bestand);if(!mijn())return;s.beeld=b;
      [s.jpg,s.png]=await Promise.all([opMaat(b,1600,'image/jpeg'),opMaat(b,1100,'image/png')]);if(!mijn())return;s.url=URL.createObjectURL(s.jpg);
    }
    $('fi').src=s.url||s.werk.img;$('fi').alt=s.werk?s.werk.titel:'Jouw foto';$('fh').textContent=s.werk?'Lijkt op: '+s.werk.titel:'Jouw foto';
    $('fu').hidden=!s.werk;$('fn').hidden=!!s.werk;$('fd').hidden=!s.jpg||!matchMedia('(pointer:coarse)').matches||!navigator.canShare?.({files:[fotoBestand()]});
    for(const b of document.querySelectorAll('[data-plak]'))b.hidden=!!s.werk;
    if(s.werk)$('fu').href='https://lens.google.com/uploadbyurl?url='+encodeURIComponent(s.werk.groot||s.werk.img);
    $('fm').hidden=true;$('fp').hidden=false;
    fout='Zoeken op foto lukt nu niet. Controleer je internet en probeer opnieuw.';
    fotoM||=import('./foto.js?v='+VERSIE).catch(e=>{fotoM=null;throw e});
    const F=await fotoM;if(!mijn())return;
    s.info=await F.laad(f=>{if(mijn())say(f<1?`Herkenning laden: ${Math.round(f*100)}%`:'Je foto wordt vergeleken…')},!s.werk);if(!mijn())return;
    say('Je foto wordt vergeleken…');await new Promise(r=>setTimeout(r,30));
    s.q=s.werk?await F.kenmerkVan(s.werk.id):await F.kenmerk(s.beeld);if(!mijn())return;
    if(!s.q){s.geen=true;$('grid').textContent='';document.body.classList.remove('zoekt');return say('Van dit werk is nog geen fotokenmerk gemaakt. Probeer “Zoek op Google Lens”.')}
    s.F=F;await toonFoto();
  }catch(e){console.error(e);if(mijn()){$('grid').textContent='';document.body.classList.remove('zoekt');say(fout,true)}}
}
const EUB={'Royal Museums of Fine Arts of Belgium':'Koninklijke Musea voor Schone Kunsten van België','Royal Institute for Cultural Heritage':'KIK Koninklijk Instituut voor het Kunstpatrimonium','Royal Museums of Art and History, Brussels':'Koninklijke Musea voor Kunst en Geschiedenis','Fashion Museum of Antwerp':'MoMu - ModeMuseum Antwerpen'};
let perHash=null;
async function toonFoto(){
  const s=fotoS;if(!s?.q)return;const nr=fotoNr,mijn=()=>nr===fotoNr&&s.beurt===beurt,beurt=s.beurt=(s.beurt||0)+1,reg=$('reg').value;
  perHash||=new Map(WERKEN.map(w=>[s.F.hash(w[0]),w]));
  const bron=s.info.bronnen.map(n=>({naam:EUB[n]||n,land:COL.get(EUB[n])||'BR'}));
  const mag=(h,b)=>{if(b>=0)return(!keuze||bron[b].naam===keuze)&&(!reg||bron[b].land===reg);const w=perHash.get(h);return!!w&&w[0]!==s.werk?.id&&(!keuze||w[1].some(m=>MUSEA[m][0]===keuze))&&(!reg||w[1].some(m=>MUSEA[m][3]===reg))};
  s.lijst=(await s.F.zoek(s.q,keuze||reg||s.werk?mag:(h,b)=>b>=0||perHash.has(h))).filter(r=>'eu:'+r[1]!==s.werk?.id);if(!mijn())return;
  s.i=0;s.bronnen=bron;items=[];$('grid').textContent='';
  await meerFoto();if(!mijn())return;document.body.classList.remove('zoekt');
  const top=(s.lijst[0]?.[0]||0)-(s.lijst[1]?.[0]||0),waar=keuze?' in '+keuze:'';
  say(!s.lijst.length?`Geen foto's om mee te vergelijken${waar}.`:s.werk?`Dit lijkt er het meest op${waar}`:top>=ZEKER?`Dit werk staat waarschijnlijk in de beeldbank${waar}`:`Dit lijkt het meest op jouw foto${waar}`);
  // Woorden die bij de best gelijkende werken vaak terugkomen
  const t=new Map();for(const r of s.lijst.slice(0,24))if(r[2]<0)for(const o of new Set(String(perHash.get(r[1])[7]||'').split(/[,;] /).map(o=>o.trim().toLowerCase())))if(/^[\p{L} -]{3,20}$/u.test(o))t.set(o,(t.get(o)||0)+1);
  const l=[...t].filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]).slice(0,6);
  $('top').innerHTML=l.length?'<span>Zoek verder op woord</span>'+l.map(([o])=>`<button data-q="${esc(o)}">${esc(o)}</button>`).join(''):'';
}
async function meerFoto(){
  const s=fotoS,b=s.beurt,d=s.lijst.slice(s.i,s.i+48);s.i+=48;$('more').disabled=true;
  const eu=d.filter(r=>r[2]>=0).map(r=>r[1]),M=new Map();
  await Promise.all([0,1,2].map(async k=>{const l=eu.slice(k*16,k*16+16);if(!l.length)return;try{
    const j=await getJSON('https://api.europeana.eu/record/v2/search.json?'+new URLSearchParams({wskey:store.get('key')||'api2demo',query:'europeana_id:('+l.map(i=>'"'+i+'"').join(' OR ')+')',rows:'16',profile:'rich'}),{signal:AbortSignal.timeout(12000)});
    for(const i of j.items||[])M.set(i.id,i)}catch{}}));
  if(s!==fotoS||b!==s.beurt)return;
  add(d.map(r=>{if(r[2]<0)return kaart(perHash.get(r[1]));const i=M.get(r[1]);return i?{id:'eu:'+i.id,...euKaart(i)}:null}).filter(x=>x?.img));
  $('more').disabled=false;$('more').hidden=s.i>=s.lijst.length||s.i>=480;
}
const fotoBestand=()=>new File([fotoS.jpg],'foto.jpg',{type:'image/jpeg'});
// Foto op het klembord zetten en de andere zoeker openen; daar plakt de bezoeker zelf
async function plak(u,naam){
  let ok=false;try{await navigator.clipboard.write([new ClipboardItem({'image/png':fotoS.png})]);ok=true}catch{}
  const w=open(u,'_blank');if(w)w.opener=null;
  $('fm').innerHTML=(ok&&!matchMedia('(pointer:coarse)').matches?`Je foto is gekopieerd. Klik bij ${naam} op het camera-icoon en plak je foto met Ctrl+V (op een Mac: Cmd+V).`:`Klik bij ${naam} op het camera-icoon en kies daar dezelfde foto.`)+(w?'':` <a target="_blank" rel="noopener" href="${u}">Open ${naam}</a>`);$('fm').hidden=false;
}
function diep(x){
  const r=x?[x.titel,x.maker,x.jaar,x.museum,x.link].filter(Boolean).join(', '):'',bij=!x&&fotoS?items.slice(0,6).map(x=>'- '+[x.titel,x.maker,x.jaar,x.museum,x.link].filter(Boolean).join(', ')).join('\n'):'';
  $('ot').value=(x?`Doe grondig onderzoek naar dit werk: ${r}\nFoto: ${x.groot||x.img||x.link}\n`:'Doe grondig onderzoek naar het beeld op de foto die ik meestuur.\n')+`
Zoek op het internet en in museumcollecties uit:
1. Wat is het precies? Maker, titel, datering, techniek en herkomst.
2. Waar is het nu te vinden? Museum, kerk, archief of verzameling, met inventarisnummer en link.
3. Bestaan er andere versies, kopieën, voorstudies of prenten van?
4. Wat is er te zien, en wat betekent het?
5. Welke werken lijken er sterk op, en waar hangen die?

Kijk zeker ook bij KIK-IRPA (BALaT), erfgoeddatabank.be, Europeana, RKD, Wikimedia Commons en de Vlaamse musea.
Geef bij elk feit de bron met link. Zeg duidelijk wat zeker is en wat een vermoeden is. Antwoord in eenvoudig Nederlands.`+(bij?`\n\nEen beeldvergelijking gaf deze werken als meest gelijkend. Dat kan fout zijn, dus controleer het:\n${bij}`:'');
  $('o3').textContent=x?'Plak de vraag in Claude. Zet daar “Onderzoek” (Research) aan als je dat hebt, en verstuur.':'Plak de vraag in Claude en voeg je foto toe. Zet daar “Onderzoek” (Research) aan als je dat hebt, en verstuur.';
  $('ok').textContent='Kopieer de vraag';$('od').showModal();
}
{
  const kiesFoto=f=>{if(f&&(/^image\//.test(f.type)||/\.(heic|jpe?g|png|webp)$/i.test(f.name)))fotoStart({bestand:f})};
  $('fk').onclick=$('fk2').onclick=$('fn').onclick=()=>$('ff').click();$('ff').onchange=()=>{kiesFoto($('ff').files[0]);$('ff').value=''};
  $('fx').onclick=()=>{thuis();if(location.hash)history.pushState(null,'',location.pathname)};$('fo').onclick=()=>diep(fotoS.werk);
  for(const b of document.querySelectorAll('[data-plak]'))b.onclick=()=>plak(b.dataset.plak,b.textContent);
  $('fd').onclick=()=>navigator.share({files:[fotoBestand()]}).catch(()=>{});
  $('ox').onclick=()=>$('od').close();$('od').onclick=e=>{if(e.target===$('od'))$('od').close()};
  $('ok').onclick=()=>navigator.clipboard.writeText($('ot').value).then(()=>$('ok').textContent='Gekopieerd',()=>{$('ot').select();$('ok').textContent='Druk nu op Ctrl+C'});
  addEventListener('paste',e=>{const f=[...e.clipboardData?.files||[]][0];if(f){e.preventDefault();kiesFoto(f)}});
  addEventListener('dragover',e=>{if([...e.dataTransfer.types].includes('Files')){e.preventDefault();document.body.classList.add('sleep')}});
  addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('sleep')});
  addEventListener('drop',e=>{document.body.classList.remove('sleep');const f=e.dataTransfer.files[0];if(f){e.preventDefault();kiesFoto(f)}});
}
const go=()=>view==='dir'?showDir():search();
const sugWoord=()=>{suggesties0();const l=sug.slice(0,900).filter(x=>!/ /.test(x[0])&&x[0].length>3);return l[Math.random()*l.length|0][1]},suggesties0=()=>{if(!sug){const v=$('q').value;$('q').value='zz';suggesties();$('q').value=v}};
const nieuw=q=>{$('dlg').close();$('q').value=q;toonKeuze('');wensExtra=[];search();scrollTo(0,0)};
$('s').onsubmit=e=>e.preventDefault();
addEventListener('unhandledrejection',e=>{console.error(e.reason)});
$('zoek').onclick=go;$('q').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('q').blur();go()}};
$('reg').onchange=()=>{if(keuze&&$('reg').value&&COL.get(keuze)!==$('reg').value)toonKeuze('');go()};$('open').onchange=$('erf').onchange=$('arch').onchange=search;
$('tijd').onchange=()=>{if($('tijd').value&&(keuze===ERF||keuze===WM))toonKeuze('');search()};
$('verras').onclick=()=>{$('q').value=sugWoord();search()};$('ander').onclick=()=>{$('grid').textContent='';held=(held+1)%HELD.length;thuis()};$('kb').onclick=openKeuze;$('kw').onclick=()=>zetKeuze('');$('kf').oninput=kiesLijst;$('kx').onclick=()=>$('kd').close();
$('kd').onclick=e=>{if(e.target===$('kd'))return $('kd').close();const b=e.target.closest('#kl button');if(b){$('kd').close();zetKeuze(b.dataset.n)}};
$('kf').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('kl').querySelector('button')?.click()}};
$('top').onclick=e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.csv!=null)return csv();
  if(b.dataset.leeg!=null){if(confirm('Alle bewaarde beelden wissen?')){fav=[];favSet.clear();store.set('fav',fav);telFav();showFav()}return}
  if(b?.dataset.q){$('q').value=b.dataset.q;return search()}if(b)b.dataset.meer!=null?openKeuze():zetKeuze(b.dataset.n)};
$('dir').onclick=e=>{const b=e.target.closest('button');if(b)zetKeuze(b.dataset.n)};
$('naam').oninput=showDir;
$('more').onclick=()=>fotoS?meerFoto():page();$('t1').onclick=()=>tab('img');$('t2').onclick=()=>tab('dir');
$('grid').onclick=e=>{const c=e.target.closest('.c');if(!c)return;const x=items[c.dataset.i];if(e.target.closest('.h'))wisselFav(x);else detail(x)};
$('ook').onclick=e=>{const b=e.target.closest('button');if(!b)return;const w=b.dataset.w;
  if(w)extra=extra.includes(w)?extra.filter(x=>x!==w):[...extra,w];else extra=extra.length===ookLijst.length?[]:[...ookLijst];toonOok();search()};
$('q').oninput=e=>{suggesties();if(e.inputType==='insertReplacementText'||!e.inputType&&$('q').value.length>2)search()};
$('t3').onclick=()=>tab('fav');telFav();
$('grid').addEventListener('error',e=>{if(e.target.tagName!=='IMG')return;const t=e.target;if(t._w?.img&&(t.n=(t.n||0)+1)<3){const u=t._w.img;setTimeout(()=>{t.src='';t.src=u},600*t.n);return}const k=e.target.closest('.c');if(items[k?.dataset.i]?.ld){if(view==='img')return k.remove()}const g=document.createElement('i');g.textContent=t._w?'Foto bij de bron':'Foto laadt niet';e.target.replaceWith(g);if(!gelukt&&++mis>=4)$('blok').hidden=false},true);
$('grid').addEventListener('load',e=>{e.target.classList.add('ok');gelukt=true;$('blok').hidden=true},true);
$('dlg').onclick=e=>{
  if(e.target===$('dlg')||e.target.id==='cl')return $('dlg').close();const b=e.target.closest('button');if(!b)return;
  if(b.dataset.stap)return stap(+b.dataset.stap);if(b.dataset.zoek)return nieuw(b.dataset.zoek);
  if(b.dataset.fav!=null){wisselFav(open0);b.setAttribute('aria-pressed',isFav(open0));b.textContent=isFav(open0)?'Bewaard':'Bewaren'}
  if(b.dataset.lijkt!=null){$('dlg').close();return fotoStart({werk:open0})}if(b.dataset.diep!=null)return diep(open0);
  if(b.dataset.kopie!=null){const x=open0,t=[x.maker,x.titel,x.jaar,x.museum,x.recht&&!x.rechtNaam?licentie(x.recht):x.rechtNaam,x.link].filter(Boolean).join(', ');navigator.clipboard.writeText(t).then(()=>b.textContent='Gekopieerd',()=>prompt('Kopieer deze tekst:',t))}
};
document.onkeydown=e=>{if(!$('dlg').open)return;if(e.key==='ArrowRight')stap(1);if(e.key==='ArrowLeft')stap(-1)};
{let x0=null,y0;$('dlg').addEventListener('touchstart',e=>{const t=e.touches;x0=t.length===1&&e.target.closest('.foto')?t[0].clientX:null;y0=t[0].clientY},{passive:true});
 $('dlg').addEventListener('touchend',e=>{if(x0==null)return;const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>50&&Math.abs(d)>1.5*Math.abs(e.changedTouches[0].clientY-y0))stap(d<0?1:-1)},{passive:true})}
addEventListener('scroll',()=>{$('op').hidden=scrollY<1200;vanzelf()},{passive:true});$('op').onclick=()=>{scrollTo(0,0);$('q').focus({preventScroll:true})};
addEventListener('popstate',leesAdres);
$('key').value=store.get('key')||'';$('key').onchange=e=>store.set('key',e.target.value.trim());
leesAdres();
