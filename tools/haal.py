import json,os,sys,time,urllib.request,urllib.parse,threading,hashlib
from concurrent.futures import ThreadPoolExecutor
t=open('index-data.js',encoding='utf-8').read();i=t.index('[',t.index('window.WERKEN'));W=json.JSONDecoder().raw_decode(t[i:])[0]
B={'msk':'https://imagehub.mskgent.be','brugge':'https://dam.museabrugge.be','muzee':'https://resourcespace.muzee.be'}
def url(w):
    k=w[0].split(':')[0];f=urllib.parse.quote(w[6],safe='')
    return {'kmska':w[6]+'/full/330,/0/default.jpg','dams':'https://dams.antwerpen.be/api/iiif/3/'+f+'/full/330,/0/default.jpg','ld':'https://ndeiiif.adlibhosting.com/iiif/3/'+f+'/full/330,/0/default.jpg'}.get(k) or B[k]+'/iiif/2/public%2F'+f+'.tif/full/330,/0/default.jpg'
soort,par,pauze,maxs=sys.argv[1],int(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]);D='img/'+soort;os.makedirs(D,exist_ok=True)
L=[w for w in W if w[0].split(':')[0]==soort]
if pauze>1: # eerst schilderijen en publiek domein, zodat het nuttigste er het eerst is
    L.sort(key=lambda w:(0 if 'publicdomain' in (w[8] or '') else 1,0 if w[7] else 1))
eind=time.time()+maxs;n=[0,0,0];fout=[0]
def een(w):
    if time.time()>eind or fout[0]>40:return
    f=D+'/'+hashlib.md5(w[0].encode()).hexdigest()+'.jpg'
    if os.path.exists(f):n[1]+=1;return
    try:
        b=urllib.request.urlopen(urllib.request.Request(url(w),headers={'User-Agent':'beeldbank-index/1.0'}),timeout=40).read()
        open(f+'.t','wb').write(b);os.replace(f+'.t',f);n[0]+=1;fout[0]=0
    except Exception as e:
        n[2]+=1;c=getattr(e,'code',0)
        if c not in(400,404,500):fout[0]+=1
        if c==429:time.sleep(20)
        if n[2]<6:print('fout',w[0],e,flush=True)
    time.sleep(pauze)
with ThreadPoolExecutor(par) as ex:
    for k,_ in enumerate(ex.map(een,L)):
        if k%500==0:print(k,len(L),n,int(eind-time.time()),flush=True)
print('klaar',soort,len(L),n,flush=True)
