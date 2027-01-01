#!/usr/bin/env python3
"""Haalt de kleinere Nederlandse musea op bij LDmax (sparql.ldmax.nl, CC0/CC BY; foto's CC BY-SA 4.0).
De grote staan als LD in app.js en worden live bevraagd. Draai dit voor bouw_index.py met dezelfde cachemap.
Bewust een vraag tegelijk: de dienst begrenst het aantal verzoeken. Gebruik: python3 bouw_ldmax.py cachemap"""
import json,os,sys,time,urllib.parse,urllib.request
C=sys.argv[1]
M='''Q2070053|Openluchtmuseum Het Hoogeland
Q2004350|Museum aan de A
Q2754878|Rijksmuseum Meermanno
Q56461202|Visserijmuseum Zoutkamp
Q2798268|Limburgs Museum
Q56460642|Museum Nienoord
Q2491328|Veenkoloniaal Museum
Q2882945|GRID Grafisch Museum Groningen
Q110986304|Museum Het Behouden Blik
Q2755458|Maritiem Museum Rotterdam
Q1852477|Bevrijdingsmuseum Zeeland
Q114867292|Museum Borg Verhildersum
Q24033642|Nationaal Monument Kamp Vught
Q110978413|Museum Klooster Ter Apel
Q20829167|Stichting Van der Wyck-de Kempenaer
Q124789020|Stichting Design en Kunst Openbare Ruimte
Q125958534|Gerrit van Houten Stichting
Q23437720|Museum Wierdenland
Q110996022|Discovery Museum
Q17190029|Museum Slager
Q131543492|Synagoge Groningen
Q4452658|Anne Frank Stichting
Q12013217|Noordbrabants Museum
Q2575273|Nationaal Bus Museum
Q1499958|Kunstmuseum Den Haag
Q13612139|MOW | Museum Westerwolde
Q2054056|Nederlands Mijnmuseum
Q623558|Oude Kerk
Q4350196|Museum Kranenburgh
Q110986306|Historische Scheepswerf Wolthuis
Q2168069|Museum Møhlmann'''
P='PREFIX s:<https://schema.org/> '
def sp(m,q):
    for poging in range(5):
        try:
            r=urllib.request.Request('https://sparql.ldmax.nl/'+m+'?'+urllib.parse.urlencode({'query':P+q}),headers={'Accept':'application/sparql-results+json','User-Agent':'beeldbank-index/1.0'})
            b=json.load(urllib.request.urlopen(r,timeout=50))['results']['bindings'];time.sleep(.6)
            return [{k:v['value'] for k,v in x.items()} for x in b]
        except (OSError,ValueError) as e:fout=e;time.sleep(20)
    sys.exit('Mislukt %s %s'%(m,fout))
uit={}
for r in M.split('\n'):
    m,naam=r.split('|',1);f=os.path.join(C,'ld_'+m+'.json')
    if not os.path.exists(f):
        a=sp(m,'SELECT ?o (SAMPLE(?n) AS ?t) (SAMPLE(?f) AS ?i) (MIN(?d) AS ?j) WHERE { ?o s:associatedMedia/s:thumbnailUrl ?f; s:name ?n. OPTIONAL{?o s:dateCreated ?d} } GROUP BY ?o')
        b=sp(m,'SELECT ?o (SAMPLE(?n) AS ?mk) WHERE { ?o s:associatedMedia ?x; s:creator/s:name ?n } GROUP BY ?o')
        c=sp(m,'SELECT ?o (GROUP_CONCAT(DISTINCT ?n;separator=", ") AS ?k) WHERE { ?o s:associatedMedia ?x; s:about|s:artform ?y. ?y s:name ?n } GROUP BY ?o')
        mk={x['o']:x['mk'] for x in b};k={x['o']:x['k'] for x in c}
        json.dump([[x['o'],x['t'],mk.get(x['o'],''),x.get('j',''),x['i'],k.get(x['o'],'')] for x in a if 'o' in x],open(f,'w'),ensure_ascii=False)
    uit[m]=[naam,json.load(open(f))]
json.dump(uit,open(os.path.join(C,'ldmax.json'),'w'),ensure_ascii=False)
print(len(uit),'musea,',sum(len(v[1]) for v in uit.values()),'werken')
