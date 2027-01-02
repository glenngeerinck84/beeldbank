import zipfile,pickle,numpy as np,collections
def laad(f):
    z=zipfile.ZipFile(f);p=[n for n in z.namelist() if n.endswith('data.pkl')][0];r=p[:-8]
    T={'FloatStorage':np.float32,'HalfStorage':np.float16,'LongStorage':np.int64,'IntStorage':np.int32,'BoolStorage':np.bool_,'DoubleStorage':np.float64}
    def rebuild(st,off,size,stride,*a):
        d,key=st;b=np.frombuffer(z.read(r+'data/'+key),d)
        return np.lib.stride_tricks.as_strided(b[off:],size,[s*b.itemsize for s in stride]).copy() if size else b[off:off+1].copy()
    class S:
        def __init__(s,n):s.n=n
    class Leeg:
        def __init__(s,*a,**k):pass
        def __setstate__(s,x):pass
    class U(pickle.Unpickler):
        def find_class(s,m,n):
            if n in T:return S(n)
            if n=='_rebuild_tensor_v2':return rebuild
            if n=='_rebuild_parameter':return lambda d,*a:d
            if (m,n)==('collections','OrderedDict'):return collections.OrderedDict
            return Leeg
        def persistent_load(s,i):return T[i[1].n],i[2]
    return U(z.open(p)).load()
if __name__=='__main__':
    import sys
    for f in sys.argv[1:]:
        d=laad(f);d=d.get('state_dict',d);print(f,len(d))
        for k,v in d.items():
            if 'visual' in k or 'image' in k:
                if any(x in k for x in('blocks.0','blocks.5.')) or 'blocks' not in k:print('  ',k,getattr(v,'shape',v),getattr(v,'dtype',''))
