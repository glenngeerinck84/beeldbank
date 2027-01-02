"""Bouwt foto/ (zoeken op foto): kenmerken van alle opgehaalde museumfoto's.
Gebruik: bouw_foto.py FOTOMAP MODEL.onnx EUROPEANA.tsv
FOTOMAP bevat per bron een map met md5(id).jpg (330 px breed). De foto's zelf worden niet gepubliceerd."""
import sys,os,json,glob,hashlib,collections,concurrent.futures as cf,numpy as np
from PIL import Image
MAP,MODEL,TSV=sys.argv[1:4];HIER=os.path.dirname(os.path.abspath(__file__));UIT=os.path.join(HIER,'..','foto');D=128
def deel(fs):
    import onnxruntime as ort
    o=ort.SessionOptions();o.intra_op_num_threads=1;s=ort.InferenceSession(MODEL,o,providers=['CPUExecutionProvider']);r=[]
    for i in range(0,len(fs),16):
        X=[];K=[]
        for f in fs[i:i+16]:
            try:
                b=open(f,'rb').read();im=Image.open(f).convert('RGB')
                if min(im.size)<40:continue
                X.append(np.asarray(im.resize((224,224),Image.BICUBIC),np.float32).transpose(2,0,1)/255);K.append((os.path.basename(f)[:-4],hashlib.md5(b).hexdigest()))
            except Exception:pass
        if X:r+=[(k,h,v) for (k,h),v in zip(K,s.run(None,{'in':np.stack(X)})[0].astype(np.float16))]
    return r
if __name__=='__main__':
    C=os.path.join(MAP,'kenmerk.npz');oud={}
    if os.path.exists(C):
        z=np.load(C);oud={k:(h,v) for k,h,v in zip(z['k'].tolist(),z['h'].tolist(),z['v'])}
    F=[f for f in glob.glob(os.path.join(MAP,'*','*.jpg')) if os.path.basename(f)[:-4] not in oud]
    print(len(oud),'bekend,',len(F),'nieuw',flush=True)
    with cf.ProcessPoolExecutor(4) as ex:
        for r in ex.map(deel,[F[i:i+400] for i in range(0,len(F),400)]):
            for k,h,v in r:oud[k]=(h,v)
    np.savez(C,k=np.array(list(oud)),h=np.array([x[0] for x in oud.values()]),v=np.stack([x[1] for x in oud.values()]))
    veel={h for h,n in collections.Counter(x[0] for x in oud.values()).items() if n>3} # 'geen foto beschikbaar'
    t=open(os.path.join(HIER,'..','index-data.js'),encoding='utf-8').read();W=json.JSONDecoder().raw_decode(t[t.index('[',t.index('window.WERKEN')):])[0]
    md=lambda i:hashlib.md5(i.encode()).hexdigest();ok=lambda i:(x:=oud.get(md(i))) and x[0] not in veel
    eigen=[w[0] for w in W if ok(w[0])];E=collections.OrderedDict();gezien=set()
    for r in open(TSV,encoding='utf-8'):
        i,p=r.rstrip('\n').split('\t')
        if ok('eu:'+i) and (h:=oud[md('eu:'+i)][0]) not in gezien:gezien.add(h);E.setdefault(p,[]).append(i)
    eu=[('eu:'+i) for l in E.values() for i in dict.fromkeys(l)]
    n=lambda a:a/np.maximum(np.linalg.norm(a,axis=1,keepdims=True),1e-9)
    A=n(np.stack([oud[md(i)][1] for i in eigen+eu]).astype(np.float32));mu=A.mean(0);C=A-mu
    w,v=np.linalg.eigh(C.T@C/len(C));P=(v[:,::-1][:,:D]*w[::-1][:D]**-.35).astype(np.float32);Z=np.round(n(C@P)*254).clip(-127,127).astype(np.int8) # deels 'witten': proefondervindelijk 78% i.p.v. 73% meteen juist
    def fnv(s):
        h=2166136261
        for c in s:h=((h^ord(c))*16777619)&0xffffffff
        return h
    os.makedirs(UIT,exist_ok=True);N=len(eigen)
    open(os.path.join(UIT,'werken.bin'),'wb').write(np.uint32([N]).tobytes()+mu.astype(np.float32).tobytes()+P.tobytes()+np.uint32([fnv(i) for i in eigen]).tobytes()+Z[:N].tobytes())
    open(os.path.join(UIT,'europeana.bin'),'wb').write(Z[N:].tobytes())
    bronnen=list(E);open(os.path.join(UIT,'europeana.txt'),'w').write(''.join(f'#{k}\n'+''.join(i+'\n' for i in dict.fromkeys(E[p])) for k,p in enumerate(bronnen)))
    g=lambda f:os.path.getsize(os.path.join(UIT,f))
    json.dump({'aantal':len(eigen)+len(eu),'bronnen':bronnen,'index':g('werken.bin')+g('europeana.bin')+g('europeana.txt'),'model':g('model.onnx')},open(os.path.join(UIT,'info.json'),'w'))
    print(len(eigen),'eigen,',len(eu),'Europeana')
