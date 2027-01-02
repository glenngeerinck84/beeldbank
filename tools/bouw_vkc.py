#!/usr/bin/env python3
"""Haalt een museumcollectie (KMSKA, MSK Gent, Musea Brugge, Mu.Zee) op uit de datahub van de Vlaamse Kunstcollectie (OAI-PMH, LIDO).
Gebruik: python3 bouw_vkc.py [cachemap] [kmska|msk|brugge|muzee]   Opnieuw starten gaat verder waar het stopte."""
import base64,json,os,re,sys,time,urllib.parse,urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
HIER=os.path.dirname(os.path.abspath(__file__))
CACHE=sys.argv[1] if len(sys.argv)>1 else os.path.join(HIER,'cache')
NAAM=sys.argv[2] if len(sys.argv)>2 else 'kmska'
D=os.path.join(CACHE,NAAM);os.makedirs(D,exist_ok=True)
URL='https://datahub.vlaamsekunstcollectie.be/oai/?verb=ListRecords&resumptionToken='
SET='institution:'+{'kmska':'koninklijk_museum_voor_schone_kunsten_antwerpen','msk':'museum_voor_schone_kunsten_gent','brugge':'musea_brugge','muzee':'muzee_kunstmuseum_aan_zee'}[NAAM]
L='{http://www.lido-schema.org}';XL='{http://www.w3.org/XML/1998/namespace}lang'
def tekst(el):return ' '.join((el.text or '').split()) if el is not None else ''
def voorkeur(r,pad,taal):
    for e in r.iterfind(pad):
        if e.get(XL)==taal and e.get(L+'pref')=='preferred' and tekst(e):return tekst(e)
    return ''
def lees(r):
    g=lambda p:tekst(r.find(p))
    t='.//%stitleSet/%sappellationValue'%(L,L);nl=voorkeur(r,t,'nl');en=voorkeur(r,t,'en')
    beeld=''
    for s in r.iter(L+'resourceSet'):
        if g2(s,'resourceType/term')=='thumbnail':beeld=g2(s,'resourceID');break
    pid=g('.//%sobjectPublishedID'%L)
    onder=[]
    for c in r.iter(L+'subjectConcept'):
        v=voorkeur(c,L+'term','nl')
        if v and v.lower() not in onder:onder.append(v.lower())
    makers=[]
    for a in r.iterfind('.//%seventActor//%snameActorSet'%(L,L)):
        v=voorkeur(a,L+'appellationValue','nl')
        if v and v not in makers:makers.append(v)
    return dict(id=pid.rsplit('/',1)[-1],link=pid,inv=g('.//%sworkID'%L),titel=nl or en or 'Zonder titel',en=en if nl and en!=nl else '',
        maker=', '.join(makers[:3]),jaar=g('.//%sdisplayDate'%L),beeld=beeld,onderwerp=', '.join(onder),
        recht=g('.//%srightsWorkSet/%srightsType/%sconceptID'%(L,L,L)),credit=g('.//%srightsWorkSet/%screditLine'%(L,L)),
        plaats=g('.//%srepositoryName/%slegalBodyName/%sappellationValue'%(L,L,L)))
def g2(s,p):return tekst(s.find('/'.join(L+x for x in p.split('/'))))
def pagina(o):
    f=os.path.join(D,'%05d.json'%o)
    if os.path.exists(f):return json.load(open(f,encoding='utf-8'))
    tok=base64.b64encode(json.dumps({'offset':o,'metadataPrefix':'oai_lido','set':SET,'from':None,'until':None},separators=(',',':')).encode()).decode()
    for p in range(4):
        try:
            q=urllib.request.Request(URL+urllib.parse.quote(tok),headers={'User-Agent':'beeldbank-index/1.0'})
            x=ET.fromstring(urllib.request.urlopen(q,timeout=60).read())
            n=int(next(x.iter('{http://www.openarchives.org/OAI/2.0/}resumptionToken')).get('completeListSize'))
            u=[n,[lees(r) for r in x.iter(L+'lido')]]
            with open(f+'.tmp','w',encoding='utf-8') as h:json.dump(u,h,ensure_ascii=False)
            os.replace(f+'.tmp',f);return u
        except (OSError,ET.ParseError,StopIteration) as e:
            fout=e;time.sleep(4*(p+1))
    print('MISLUKT',o,fout,flush=True);return [0,[]]
n,eerste=pagina(0);stap=len(eerste)
if not stap:sys.exit('Geen antwoord van de datahub.')
W={}
with ThreadPoolExecutor(4) as ex:
    for _,rs in ex.map(pagina,range(0,n,stap)):
        for r in rs:W[r['id']]=r
with open(os.path.join(CACHE,NAAM+'.json'),'w',encoding='utf-8') as h:json.dump(list(W.values()),h,ensure_ascii=False)
print('klaar:',len(W),'van',n,'; met foto',sum(bool(r['beeld']) for r in W.values()))
