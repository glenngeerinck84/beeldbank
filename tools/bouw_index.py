#!/usr/bin/env python3
"""Bouwt ../index-data.js: kunstwerken met foto per museum (Wikidata, CC0).
Gebruik: python3 bouw_index.py [cachemap]   Opnieuw starten gaat verder waar het stopte."""
import json,os,sys,time,urllib.parse,urllib.request,urllib.error
from concurrent.futures import ThreadPoolExecutor
HIER=os.path.dirname(os.path.abspath(__file__))
CACHE=sys.argv[1] if len(sys.argv)>1 else os.path.join(HIER,'cache')
os.makedirs(CACHE,exist_ok=True)
REG={'BE':'?m wdt:P17 wd:Q31; wdt:P131+ wd:Q9337.','NL':'?m wdt:P17 wd:Q55.'}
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
# Pakketten van hooguit ~1500 werken per vraag; grote musea krijgen een eigen vraag.
pak,cur,som=[],[],0
for m in sorted(n,key=lambda k:-n[k]):
    if cur and som+n[m]>1500 or len(cur)>=60:pak.append(cur);cur,som=[],0
    cur.append(m);som+=n[m]
if cur:pak.append(cur)
print(len(musea),'musea,',len(n),'met werken,',sum(n.values()),'werken,',len(pak),'pakketten',flush=True)
def haal(p):
    v='VALUES ?m {%s} ?i wdt:P195 ?m; wdt:P18 ?g.'%' '.join('wd:'+m for m in p);k=p[0]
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
            if x['i'] in W:
                if x['m'] not in W[x['i']][0]:W[x['i']][0].append(x['m'])
                continue
            W[x['i']]=[[x['m']],x.get('tn') or x.get('te') or 'Zonder titel',x.get('te','') if x.get('tn') and x.get('te')!=x.get('tn') else '',mk.get(x['i'],''),x.get('jaar',''),urllib.parse.unquote(x['img'].split('FilePath/')[-1]),', '.join(sorted(set(d.get(x['i'],[]))))]
with open(os.path.join(HIER,'..','index-data.js'),'w',encoding='utf-8') as f:
    f.write('// Gemaakt door tools/bouw_index.py. Bron: Wikidata (CC0).\nwindow.MUSEA=')
    json.dump(musea,f,ensure_ascii=False,separators=(',',':'));f.write(';\nwindow.WERKEN=[\n')
    f.write(',\n'.join(json.dumps([i]+w,ensure_ascii=False,separators=(',',':')) for i,w in W.items()));f.write('\n];\n')
print('klaar:',len(W),'werken;',sum(bool(w[6]) for w in W.values()),'met onderwerp;',fout,'pakketten onvolledig')
