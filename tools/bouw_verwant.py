#!/usr/bin/env python3
"""Maakt verwant.js: per Nederlands zoekwoord de synoniemen en de Engelse en Franse vertaling (Wikidata, CC0)."""
import collections,json,os,re,sys,time,unicodedata,urllib.parse,urllib.request
from concurrent.futures import ThreadPoolExecutor
m=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
t=open(os.path.join(m,'index-data.js'),encoding='utf-8').read()
i=t.index('[',t.index('window.WERKEN'));werken=json.JSONDecoder().raw_decode(t[i:])[0]
n=collections.Counter()
for w in werken:
    n.update(set(x for x in re.findall(r"[^\W\d_]{3,24}",((w[2]or'')+' '+(w[7]or'')).lower())))
woorden=[w for w,c in n.most_common(9000) if c>3]
# Mensen, namen, films, liedjes, plaatsen en dergelijke zijn geen verwant begrip
NIET='Q5 Q4167410 Q101352 Q202444 Q12308941 Q11879590 Q3409032 Q11424 Q482994 Q134556 Q7725634 Q5398426 Q215380 Q515 Q6256 Q3624078 Q486972 Q747074 Q2039348 Q493522 Q34770 Q1288568 Q8142 Q13406463'.split()
def vraag(l,poging=0):
    q='''SELECT ?w ?i ?s ?nl ?en ?fr (GROUP_CONCAT(DISTINCT ?a;separator="|") AS ?al) (GROUP_CONCAT(DISTINCT ?k;separator=" ") AS ?ks) WHERE {
VALUES ?w {%s} { ?i rdfs:label ?w } UNION { ?i skos:altLabel ?w } ?i wikibase:sitelinks ?s. FILTER(?s>12)
OPTIONAL{?i wdt:P31 ?k} OPTIONAL{?i rdfs:label ?nl FILTER(LANG(?nl)="nl")} OPTIONAL{?i rdfs:label ?en FILTER(LANG(?en)="en")}
OPTIONAL{?i rdfs:label ?fr FILTER(LANG(?fr)="fr")} OPTIONAL{?i skos:altLabel ?a FILTER(LANG(?a)="nl")} } GROUP BY ?w ?i ?s ?nl ?en ?fr'''%' '.join('"%s"@nl'%w for w in l)
    try:
        r=urllib.request.urlopen(urllib.request.Request('https://query.wikidata.org/sparql',urllib.parse.urlencode({'query':q}).encode(),{'Accept':'application/sparql-results+json','User-Agent':'beeldbank-index/1.0'}),timeout=55)
        return json.load(r)['results']['bindings']
    except Exception as e:
        if poging<3:time.sleep(4*(poging+1));return vraag(l,poging+1)
        print('mislukt',l[0],e,file=sys.stderr);return[]
plat=lambda s:re.sub('[^a-z0-9]+',' ',''.join(c for c in unicodedata.normalize('NFD',s.lower()) if not unicodedata.combining(c))).strip()
best={}
with ThreadPoolExecutor(3) as ex:
    for rijen in ex.map(vraag,[woorden[k:k+150] for k in range(0,len(woorden),150)]):
        for b in rijen:
            g=lambda k:b.get(k,{}).get('value','')
            w=g('w');s=int(g('s'))
            if set(x.rsplit('/',1)[-1] for x in g('ks').split())&set(NIET):continue
            # een exacte naam weegt zwaarder dan een bijnaam
            s*=2 if g('nl').lower()==w else 1
            if w not in best or s>best[w][0]:best[w]=(s,[g('nl'),g('en'),g('fr')]+g('al').split('|')[:4])
# Met de hand gekozen, waar Wikidata niets of iets vreemds geeft
HAND={"heks": ["witch", "sorcière", "hekserij", "tovenares"], "erotiek": ["erotica", "érotisme", "naakt","nude"], "vis": ["fish", "poisson", "vissen"], "paard": ["horse", "cheval", "ruiter"], "duivel": ["devil", "diable", "satan", "demon"], "nar": ["hofnar", "zot", "jester", "bouffon", "fou", "joker"]}
uit={}
for w,(s,l) in sorted(best.items()):
    o={}
    for x in l:
        x=x.lower().strip();p=plat(x)
        if x and re.fullmatch(r"[^\W\d_][^\W\d_ -]*(?:[ -][^\W\d_]+)*",x) and 3<=len(x)<=24 and p not in(plat(w),plat(w)+'s',plat(w)+'en') and p not in o:o[p]=x
    if o:uit[plat(w)]=list(o.values())
uit.update(HAND)
open(os.path.join(m,'verwant.js'),'w',encoding='utf-8').write('window.VERWANT='+json.dumps(uit,ensure_ascii=False,separators=(',',':'))+'\n')
print(len(woorden),'woorden,',len(uit),'met verwanten')
for w in 'kat nar heks draak molen schip masker speelkaart stilleven kant erotiek vis paard huis bloem hond'.split():print(w,uit.get(w))
