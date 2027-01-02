"""Zet het beelddeel van TinyCLIP (.pt) om naar ONNX. Gebruikt door foto/model.onnx (a22, per_channel=True)."""
import numpy as np,onnx,sys
from onnx import helper as h,numpy_helper as nh,TensorProto as T
sys.path.insert(0,'.')
from pt import laad
def maak(f,uit,quick=False):
    d=laad(f);d=d.get('state_dict',d);p=[k for k in d if k.endswith('visual.class_embedding')][0][:-15]
    g=lambda k:np.asarray(d[p+k]).astype(np.float32)
    I,N=[],[];c=[0]
    def w(a):
        c[0]+=1;n=f'w{c[0]}';I.append(nh.from_array(np.asarray(a),n));return n
    def o(op,*a,**k):
        c[0]+=1;n=f'n{c[0]}';N.append(h.make_node(op,list(a),[n],name=n,**k));return n
    ln=lambda x,k:o('LayerNormalization',x,w(g(k+'.weight')),w(g(k+'.bias')),axis=-1,epsilon=1e-5)
    lin=lambda x,W,b:o('Add',o('MatMul',x,w(W.T)),w(b))
    cw=g('conv1.weight');D,ps=cw.shape[0],cw.shape[2]
    m=np.array([.48145466,.4578275,.40821073],np.float32).reshape(1,3,1,1);s=np.array([.26862954,.26130258,.27577711],np.float32).reshape(1,3,1,1)
    x=o('Div',o('Sub','in',w(m)),w(s));x=o('Conv',x,w(cw),kernel_shape=[ps,ps],strides=[ps,ps])
    x=o('Transpose',o('Reshape',x,w(np.array([0,D,-1]))),perm=[0,2,1])
    B=o('Shape',x,start=0,end=1);cl=o('Expand',w(g('class_embedding').reshape(1,1,D)),o('Concat',B,w(np.array([1,D])),axis=0))
    x=o('Add',o('Concat',cl,x,axis=1),w(g('positional_embedding')[None]));x=ln(x,'ln_pre')
    i=0
    while p+f'transformer.resblocks.{i}.ln_2.weight' in d:
        r=f'transformer.resblocks.{i}.'
        if p+r+'attn.in_proj_weight' in d:
            W,b=g(r+'attn.in_proj_weight'),g(r+'attn.in_proj_bias');A=W.shape[0]//3;H=A//64
            y=ln(x,r+'ln_1');q=[o('Transpose',o('Reshape',lin(y,W[j*A:j*A+A],b[j*A:j*A+A]),w(np.array([0,-1,H,64]))),perm=[0,2,3,1] if j==1 else [0,2,1,3]) for j in range(3)]
            a=o('Softmax',o('Div',o('MatMul',q[0],q[1]),w(np.float32(8))),axis=-1)
            y=o('Reshape',o('Transpose',o('MatMul',a,q[2]),perm=[0,2,1,3]),w(np.array([0,-1,A])))
            x=o('Add',x,lin(y,g(r+'attn.out_proj.weight'),g(r+'attn.out_proj.bias')))
        y=lin(ln(x,r+'ln_2'),g(r+'mlp.c_fc.weight'),g(r+'mlp.c_fc.bias'))
        y=o('Mul',y,o('Sigmoid',o('Mul',y,w(np.float32(1.702))))) if quick else o('Gelu',y)
        x=o('Add',x,lin(y,g(r+'mlp.c_proj.weight'),g(r+'mlp.c_proj.bias')));i+=1
    x=ln(o('Gather',x,w(np.array(0)),axis=1),'ln_post');N.append(h.make_node('MatMul',[x,w(g('proj'))],['uit']))
    G=h.make_graph(N,'v',[h.make_tensor_value_info('in',T.FLOAT,['b',3,224,224])],[h.make_tensor_value_info('uit',T.FLOAT,['b',512])],I)
    M=h.make_model(G,opset_imports=[h.make_opsetid('',20)]);M.ir_version=9;onnx.checker.check_model(M);onnx.save(M,uit);print(uit,i,'lagen')
if __name__=='__main__':
    from onnxruntime.quantization import quantize_dynamic,QuantType
    for f,n in(('TinyCLIP-auto-ViT-22M-32-Text-10M-LAION400M.pt','a22'),('TinyCLIP-ViT-39M-16-Text-19M-YFCC15M.pt','b39'),('TinyCLIP-ViT-8M-16-Text-3M-YFCC15M.pt','c8')):
        for q in(0,1):maak(f,f'{n}{"q" if q else ""}.onnx',q)
    import os
    for n in('a22','a22q','b39','b39q','c8'):quantize_dynamic(n+'.onnx',n+'.int8.onnx',weight_type=QuantType.QUInt8,op_types_to_quantize=['MatMul'],per_channel=False)
    os.system('ls -l *.onnx')
