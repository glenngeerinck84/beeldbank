import sys,os,time,json,hashlib,urllib.request;sys.path.insert(0,'.')
from euq import q
from concurrent.futures import ThreadPoolExecutor
os.makedirs('img/eu',exist_ok=True);eind=time.time()+float(sys.argv[1]);n=[0,0,0];fout=[0];L=open('eu.tsv','a')
B=[('Royal Museums of Fine Arts of Belgium','',2000),('Royal Institute for Cultural Heritage',' AND (painting OR sculpture OR drawing OR print OR retable OR tapestry OR stained)',62000),('Royal Museums of Art and History, Brussels','',15000),('Fashion Museum of Antwerp','',8000)]
def een(x):
    i,u=x
    if time.time()>eind or fout[0]>60:return
    f='img/eu/'+hashlib.md5(('eu:'+i).encode()).hexdigest()+'.jpg'
    if os.path.exists(f):n[1]+=1;return
    try:
        b=urllib.request.urlopen(urllib.request.Request(u+'&w=400',headers={'User-Agent':'beeldbank-index/1.0 (open source museum image index)'}),timeout=40).read()
        if b[:2]!=b'\xff\xd8' and b[:4]!=b'\x89PNG':raise ValueError('geen foto')
        open(f,'wb').write(b);n[0]+=1;fout[0]=0
    except Exception as e:
        n[2]+=1;fout[0]+=getattr(e,'code',0) in(429,403,503)
        if fout[0]:time.sleep(10)
with ThreadPoolExecutor(8) as ex:
    for p,s,mx in B:
        c='*';k=0
        while c and k<mx and time.time()<eind and fout[0]<=60:
            try:d=q('DATA_PROVIDER:"%s"%s'%(p,s),rows=100,cursor=c,qf='TYPE:IMAGE')
            except Exception as e:print('api',e,flush=True);time.sleep(5);continue
            r=[(x['id'],x['edmPreview'][0]) for x in d.get('items',[]) if x.get('edmPreview')]
            for i,_ in r:L.write(i+'\t'+p+'\n')
            L.flush();list(ex.map(een,r));k+=100;c=d.get('nextCursor')
            if k%1000==0:print(p[:30],k,d['totalResults'],n,int(eind-time.time()),flush=True)
print('klaar',n)
