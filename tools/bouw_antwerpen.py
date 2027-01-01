#!/usr/bin/env python3
"""Haalt de publiek toegankelijke beelden op uit het DAMS van de stad Antwerpen (dams.antwerpen.be).
Draai dit voor bouw_index.py met dezelfde cachemap. De stad verhuist haar collecties geleidelijk
naar dit systeem: wis dams_*.json uit de cache en draai opnieuw om nieuwe werken op te halen.
Weigert het systeem de vraag (PersistedQueryNotFound), neem dan de nieuwe hash over uit een bezoek
aan https://dams.antwerpen.be/assets. Gebruik: python3 bouw_antwerpen.py cachemap"""
import json,os,sys,time,urllib.request
from concurrent.futures import ThreadPoolExecutor
C=sys.argv[1]
LIJST='d300075a2abd2326c7eee805adfafd94931f0566ecdefcbbe01150a48b31835d'
WERK='2199d138d0ab6d23739e4870794d2181b9caebe6c04226a43f743cc3da2392fb'
def vraag(naam,op,hash_,var):
    f=os.path.join(C,'dams_'+naam+'.json')
    if os.path.exists(f):return json.load(open(f))
    for poging in range(4):
        try:
            b=json.dumps({'operationName':op,'variables':var,'extensions':{'persistedQuery':{'version':1,'sha256Hash':hash_}}}).encode()
            r=json.load(urllib.request.urlopen(urllib.request.Request('https://dams.antwerpen.be/api/graphql',b,{'Content-Type':'application/json','User-Agent':'beeldbank-index/1.0'}),timeout=60))
            if not r.get('data'):raise ValueError(str(r)[:200])
            json.dump(r['data'],open(f+'.tmp','w'));os.replace(f+'.tmp',f);return r['data']
        except (OSError,ValueError) as e:fout=e;time.sleep(4)
    sys.exit('Mislukt: %s %s'%(naam,fout))
def pagina(s):
    return vraag('p%d'%s,'getEntities',LIJST,{'type':'asset','limit':500,'skip':s,'searchValue':{'value':'','isAsc':False,'key':'title','order_by':'date_updated'},'advancedSearchValue':[],'advancedFilterInputs':[{'type':'type','value':'asset','match_exact':True}],'searchInputType':'AdvancedInputType'})['Entities']
n=(pagina(1)['count']+499)//500
with ThreadPoolExecutor(2) as ex:R={x['id']:x for p in ex.map(pagina,range(1,n+1)) for x in p['results']}
uit=[]
for x in R.values():
    v=x['intialValues'];foto=(x['teaserMetadata'].get('thumbnail')or{}).get('filename')
    if foto and (v['access']or{}).get('label')=='open':
        uit.append({'id':x['id'],'titel':' '.join((v['title'] or '').split()),'inv':v['external_identifier'],'beheer':v['administrator'],'soort':v['type'] or '','beeld':foto,'maker':'','tekst':''})
P=[w for w in uit if w['beheer']=='Museum Plantin-Moretus']
def detail(w):return w,vraag('w'+w['id'],'getEntityById',WERK,{'id':w['id'],'type':'Asset'})
def zoek(o,k):
    if isinstance(o,dict):
        if k in o and isinstance(o[k],str):return o[k]
        o=list(o.values())
    if isinstance(o,list):
        for y in o:
            r=zoek(y,k)
            if r:return r
    return ''
with ThreadPoolExecutor(3) as ex:
    for w,d in ex.map(detail,P):
        w['maker']=zoek(d,'creator');w['tekst']=' '.join(zoek(d,'description').split())[:300]
json.dump(uit,open(os.path.join(C,'antwerpen.json'),'w',encoding='utf-8'),ensure_ascii=False)
print(len(R),'werken,',len(uit),'met open foto, waarvan',len(P),'van Plantin-Moretus')
