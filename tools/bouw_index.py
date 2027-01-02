#!/usr/bin/env python3
"""Bouwt ../index-data.js: kunstwerken met foto per museum (Wikidata, CC0).
Draai eerst bouw_vkc.py (kmska, msk, brugge, muzee), bouw_antwerpen.py en bouw_ldmax.py met dezelfde cachemap.
Gebruik: python3 bouw_index.py [cachemap]   Opnieuw starten gaat verder waar het stopte."""
import hashlib,json,os,sys,time,urllib.parse,urllib.request,urllib.error
from concurrent.futures import ThreadPoolExecutor
HIER=os.path.dirname(os.path.abspath(__file__))
CACHE=sys.argv[1] if len(sys.argv)>1 else os.path.join(HIER,'cache')
os.makedirs(CACHE,exist_ok=True)
REG={'BE':'?m wdt:P17 wd:Q31; wdt:P131+ wd:Q9337.','NL':'?m wdt:P17 wd:Q55.',
     'BR':'?m wdt:P17 wd:Q31; wdt:P131+ wd:Q240.'}
def ask(naam,q):
    f=os.path.join(CACHE,naam+'.json')
    if os.path.exists(f):return json.load(open(f))
    for poging in range(5):
        try:
            r=urllib.request.Request('https://query.wikidata.org/sparql',data=urllib.parse.urlencode({'query':q,'format':'json'}).encode(),headers={'User-Agent':'beeldbank-index/1.0'})
            b=json.load(urllib.request.urlopen(r,timeout=65))['results']['bindings']
            b=[{k:v['value'].replace('http://www.wikidata.org/entity/','') for k,v in x.items()} for x in b]
            json.dump(b,open(f+'.tmp','w'));os.replace(f+'.tmp',f);return b
        except (urllib.error.URLError,ValueError,OSError) as e:
            h=getattr(e,'headers',None);time.sleep(min(60,int((h or {}).get('Retry-After') or 5*(poging+1))))
    print('MISLUKT',naam,flush=True);return None
def lijst(r):
    if r=='BR':  # andere volgorde: anders haalt Wikidata de tijdslimiet niet
        return ask('musBR','SELECT ?m ?mLabel ?plaatsLabel (SAMPLE(?w) AS ?site) WHERE { { SELECT DISTINCT ?m WHERE { hint:Query hint:optimizer "None". ?m wdt:P131+ wd:Q240. ?m wdt:P31 ?k. ?k wdt:P279* wd:Q33506. } } FILTER NOT EXISTS{?m wdt:P576 []} OPTIONAL{?m wdt:P856 ?w} OPTIONAL{?m wdt:P131 ?plaats} SERVICE wikibase:label{bd:serviceParam wikibase:language "nl,en,fr,de".} } GROUP BY ?m ?mLabel ?plaatsLabel')
    return ask('mus'+r,'SELECT ?m ?mLabel ?plaatsLabel (SAMPLE(?w) AS ?site) WHERE { %s ?m wdt:P31/wdt:P279* wd:Q33506. FILTER NOT EXISTS{?m wdt:P576 []} OPTIONAL{?m wdt:P856 ?w} OPTIONAL{?m wdt:P131 ?plaats} SERVICE wikibase:label{bd:serviceParam wikibase:language "nl,en,fr,de".} } GROUP BY ?m ?mLabel ?plaatsLabel'%REG[r])
def telling(r):
    return ask('tel'+r,'SELECT ?m (COUNT(*) AS ?n) WHERE { %s ?i wdt:P195 ?m; wdt:P18 []. } GROUP BY ?m'%REG[r])
with ThreadPoolExecutor(2) as ex:
    L={r:ex.submit(lijst,r) for r in REG};T={r:ex.submit(telling,r) for r in REG}
    L={r:f.result() for r,f in L.items()};T={r:f.result() for r,f in T.items()}
if not all(L.values()) or not all(T.values()):sys.exit('Museumlijst onvolledig, probeer later opnieuw.')
musea={}
for r in REG:
    for x in L[r]:
        if x['m'] not in musea and not (x['mLabel'][0]=='Q' and x['mLabel'][1:].isdigit()):
            musea[x['m']]=[x['mLabel'],x.get('plaatsLabel',''),x.get('site',''),r]
musea.setdefault('Q51674344',['Musea Brugge','Brugge','https://www.museabrugge.be','BE'])
n={x['m']:int(x['n']) for r in REG for x in T[r] if x['m'] in musea}
# KBR is een bibliotheek en staat dus niet in de museumlijst; het Prentenkabinet telt als KBR.
KBR,PK='Q383931','Q98214461';SAMEN={PK:KBR}
# Pakketten van hooguit ~1500 werken per vraag; grote musea krijgen een eigen vraag.
pak,cur,som=[],[],0
for m in sorted(n,key=lambda k:-n[k]):
    if cur and som+n[m]>1500 or len(cur)>=60:pak.append(cur);cur,som=[],0
    cur.append(m);som+=n[m]
if cur:pak.append(cur)
pak.append([KBR,PK]);musea[KBR]=['KBR (Koninklijke Bibliotheek van België)','Brussel','https://www.kbr.be/nl/','BR']
# Vlaamse verzamelingen die geen museum heten en daarom niet in de museumlijst staan
for m,naam,plaats,site,bij in [('Q29016912','FelixArchief','Antwerpen','https://felixarchief.antwerpen.be/',[]),('Q47885560','Universiteit Antwerpen','Antwerpen','https://www.uantwerpen.be/',['Q59310722','Q56303462']),
    ('Q99174870','Raakvlak','Brugge','https://www.raakvlak.be/',[]),('Q2780100','Koning Boudewijnstichting','','https://www.erfgoed-kbs.be/',['Q47458848']),('Q54082797','The Phoebus Foundation','Antwerpen','https://phoebusfoundation.org/',[]),
    ('Q112958007','KU Leuven','Leuven','https://www.kuleuven.be/',[]),('Q1846753','KADOC','Leuven','https://kadoc.kuleuven.be/',[]),('Q2173225','Collectie Vlaamse Gemeenschap','','https://www.vlaanderen.be/kunst-en-erfgoed',[]),
    ('Q58072385','Collectie Van Herck','Antwerpen','',[])]:
    musea[m]=[naam,plaats,site,'BE'];pak.append([m]+bij)
    for b in bij:SAMEN[b]=m
print(len(musea),'musea,',len(n),'met werken,',sum(n.values()),'werken,',len(pak),'pakketten',flush=True)
def haal(p):
    v='VALUES ?m {%s} ?i wdt:P195 ?m; wdt:P18 ?g.'%' '.join('wd:'+m for m in p);k=hashlib.md5(v.encode()).hexdigest()[:12]
    a=ask('w'+k,'SELECT ?i ?m (SAMPLE(?g) AS ?img) (SAMPLE(?nl) AS ?tn) (SAMPLE(?en) AS ?te) (MIN(YEAR(?j)) AS ?jaar) WHERE { %s OPTIONAL{?i rdfs:label ?nl. FILTER(LANG(?nl)="nl")} OPTIONAL{?i rdfs:label ?en. FILTER(LANG(?en)="en")} OPTIONAL{?i wdt:P571 ?j} } GROUP BY ?i ?m'%v)
    b=ask('c'+k,'SELECT ?i (SAMPLE(?l) AS ?maker) WHERE { %s ?i wdt:P170 ?c. ?c rdfs:label ?l. FILTER(LANG(?l)="nl") } GROUP BY ?i'%v)
    c=ask('d'+k,'SELECT DISTINCT ?i ?l WHERE { %s ?i wdt:P180|wdt:P921|wdt:P136 ?d. ?d rdfs:label ?l. FILTER(LANG(?l)="nl") }'%v)
    return a,b,c
W,fout={},0
with ThreadPoolExecutor(3) as ex:
    for p,(a,b,c) in zip(pak,ex.map(haal,pak)):
        if None in(a,b,c):fout+=1
        mk={x['i']:x.get('maker','') for x in b or[]};d={}
        for x in c or[]:d.setdefault(x['i'],[]).append(x['l'])
        for x in a or[]:
            x['m']=SAMEN.get(x['m'],x['m'])
            if x['i'] in W:
                if x['m'] not in W[x['i']][0]:W[x['i']][0].append(x['m'])
                continue
            W[x['i']]=[[x['m']],x.get('tn') or x.get('te') or 'Zonder titel',x.get('te','') if x.get('tn') and x.get('te')!=x.get('tn') else '',mk.get(x['i'],''),x.get('jaar',''),urllib.parse.unquote(x['img'].split('FilePath/')[-1]),', '.join(sorted(set(d.get(x['i'],[]))))]
import re
def recht(r):
    c=r.get('credit','');u=r['recht'] or next(iter(re.findall(r'https?://\S+',c)),'')
    if u:return u
    if re.match(r'publi(c|ek) domein?',c,re.I):return 'https://creativecommons.org/publicdomain/mark/1.0/'
    return 'http://rightsstatements.org/vocab/InC/1.0/' if c else ''
# De eigen gegevens van deze musea gaan voor; dubbels uit Wikidata herkennen we aan het inventarisnummer.
for kort,KM in [('kmska','Q1471477'),('msk','Q2365880'),('brugge','Q51674344'),('muzee','Q1928672')]:
    kf=os.path.join(CACHE,kort+'.json')
    if not os.path.exists(kf):continue
    K=[r for r in json.load(open(kf,encoding='utf-8')) if r['beeld']]
    groep=[KM]+(['Q1948674'] if kort=='brugge' else [])  # Groeningemuseum hoort bij Musea Brugge
    nrm=lambda t:re.sub(r'[^A-Z0-9]','',t.upper());inv={nrm(r['inv']):r for r in K};dubbel=0;nrs=[]
    for g in groep:
        nrs+=ask('inv'+g,'SELECT ?i ?v WHERE { ?i p:P217 ?s. ?s ps:P217 ?v; pq:P195 wd:%s. }'%g)or[]
        nrs+=ask('inw'+g,'SELECT ?i ?v WHERE { ?i wdt:P195 wd:%s; wdt:P217 ?v. }'%g)or[]
    for x in nrs:
        w=W.get(x['i']);r=inv.get(nrm(x['v']))
        if w and r and set(groep)&set(w[0]):
            r['onderwerp']=', '.join(dict.fromkeys([t for t in r['onderwerp'].split(', ')+w[6].split(', ') if t]))
            r['ook']=r.get('ook',[])+[m for m in w[0] if m!=KM];r['jaar']=r['jaar'] or w[4];del W[x['i']];dubbel+=1
    for r in K:
        if kort=='brugge' and 'GRO' in r['inv']:r['ook']=r.get('ook',[])+['Q1948674']
        mk=r['maker'] if kort!='msk' else re.sub(r'^([^,]+), ([^,]+)$',r'\2 \1',r['maker'])
        b=r['beeld'] if kort=='kmska' else re.search(r'(\d+)\.tif',r['beeld']).group(1)
        W[kort+':'+r['id']]=[list(dict.fromkeys([KM]+r.get('ook',[]))),r['titel'],r['en'],mk,r['jaar'],b,r['onderwerp'],recht(r)]
    print(kort,len(K),'werken,',dubbel,'dubbels samengevoegd')
af=os.path.join(CACHE,'antwerpen.json')
if os.path.exists(af):
    # Stad Antwerpen (bouw_antwerpen.py). Werken die al via Wikidata in de index zitten, slaan we over.
    AN={'Museum Mayer van den Bergh':'Q1699233','Rubenshuis':'Q775644','MAS':'Q1646305','Museum Vleeshuis | Klank van de Stad':'Q2801959','Brouwershuis':'Q19921779','Red Star Line Museum':'Q23090950',
        'Museum Plantin-Moretus':'Q595802','6afc9564-a971-4a55-902c-161a578f2901':'Q595802','Erfgoedbibliotheek Hendrik Conscience':'Q2564527','Letterenhuis':'Q3813695','Maagdenhuis':'Q2491109'}
    musea['Q2801959'][0]='Museum Vleeshuis'
    musea.setdefault('Q2564527',['Erfgoedbibliotheek Hendrik Conscience','Antwerpen','https://www.consciencebibliotheek.be','BE'])
    musea.setdefault('Q3813695',['Letterenhuis','Antwerpen','https://letterenhuis.be/','BE'])
    musea.setdefault('Q2491109',['Maagdenhuis','Antwerpen','http://www.maagdenhuismuseum.be','BE'])
    nr=lambda t:''.join(c for c in t.upper() if c.isalnum())
    al={(x['m'],nr(x['v'])) for x in ask('invAntw','SELECT ?m ?i ?v WHERE { VALUES ?m {%s} ?i wdt:P195 ?m; wdt:P217 ?v. }'%' '.join('wd:'+m for m in sorted(set(AN.values())))) or [] if x['i'] in W}
    erbij=dubbel=0
    for r in json.load(open(af,encoding='utf-8')):
        m=AN.get(r['beheer'])
        if not m:continue
        if r['inv'] and (m,nr(r['inv'])) in al:dubbel+=1;continue
        t=r['titel'] or r['soort'].capitalize() or 'Zonder titel'
        W['dams:'+r['id']]=[[m],t,'',r['maker'],'',r['beeld'],'; '.join(x for x in(r['soort'],r['tekst']) if x)];erbij+=1
    print('Antwerpen:',erbij,'werken erbij,',dubbel,'dubbels overgeslagen')
lf=os.path.join(CACHE,'ldmax.json')
if os.path.exists(lf):
    # Kleinere Nederlandse musea (bouw_ldmax.py). beeld = volgnummer op de fotoserver.
    t=0
    for m,(naam,w) in json.load(open(lf,encoding='utf-8')).items():
        musea.setdefault(m,[naam,'','','NL'])
        for o,ti,mk,j,i,k in w:
            W['ld:'+o.replace('https://n2t.net/','')]=[[m],' '.join(ti.split())[:300],'',mk,j,i.split('/')[5],k];t+=1
    print('LDmax:',t,'werken')
with open(os.path.join(HIER,'..','index-data.js'),'w',encoding='utf-8') as f:
    f.write('// Gemaakt door tools/bouw_index.py. Bronnen: Wikidata (CC0), datahub Vlaamse Kunstcollectie, DAMS Stad Antwerpen en LDmax.\nwindow.MUSEA=')
    json.dump(musea,f,ensure_ascii=False,separators=(',',':'));f.write(';\nwindow.WERKEN=[\n')
    f.write(',\n'.join(json.dumps([i]+w,ensure_ascii=False,separators=(',',':')) for i,w in W.items()));f.write('\n];\n')
print('klaar:',len(W),'werken;',sum(bool(w[6]) for w in W.values()),'met onderwerp;',fout,'pakketten onvolledig')
