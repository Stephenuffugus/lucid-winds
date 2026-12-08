# python3 render.py in.json out.png [scale] : the window's own program, drawn by the software driver (llvmpipe)
import sys, json, time; sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from egl import *
import numpy as np
from PIL import Image
j=json.load(open(sys.argv[1])); K=float(sys.argv[3]) if len(sys.argv)>3 else 1; W,H=round(j['w']*K),round(j['h']*K)
u32,i32,f32,vp=C.c_uint,C.c_int,C.c_float,C.c_void_p
def G(n,res,*a): return P(n,res,*a)
def shader(t,src):
    s=G('glCreateShader',u32,u32)(t); b=src.encode(); G('glShaderSource',None,u32,i32,C.POINTER(C.c_char_p),vp)(s,1,C.byref(C.c_char_p(b)),None); G('glCompileShader',None,u32)(s)
    ok=i32(); G('glGetShaderiv',None,u32,u32,vp)(s,0x8B81,C.byref(ok))
    if not ok.value: lg=C.create_string_buffer(4000); G('glGetShaderInfoLog',None,u32,i32,vp,C.c_char_p)(s,4000,None,lg); sys.exit('compile: '+lg.value.decode())
    return s
p=G('glCreateProgram',u32)()
for t,s in ((0x8B31,'#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'),(0x8B30,j['frag'])): G('glAttachShader',None,u32,u32)(p,shader(t,s))
G('glBindAttribLocation',None,u32,u32,C.c_char_p)(p,0,b'a'); G('glLinkProgram',None,u32)(p)
ok=i32(); G('glGetProgramiv',None,u32,u32,vp)(p,0x8B82,C.byref(ok)); assert ok.value,'link'
G('glUseProgram',None,u32)(p)
t=u32(); G('glGenTextures',None,i32,vp)(1,C.byref(t)); G('glBindTexture',None,u32,u32)(0x0DE1,t)
texI=G('glTexImage2D',None,u32,i32,i32,i32,i32,i32,u32,u32,vp); par=G('glTexParameteri',None,u32,u32,i32)
if j.get('cells'):
    cells=np.array(j['cells'],np.float32); texI(0x0DE1,0,0x8814,56,4,0,0x1908,0x1406,cells.ctypes.data)
    for k,v in ((0x2801,0x2600),(0x2800,0x2600),(0x2802,0x812F),(0x2803,0x812F)): par(0x0DE1,k,v)
j['u']['uRes']=['uniform2f',[W,H]]; j['u'].setdefault('uVP',['uniform4f',[0,0,W,H]]); j['u']['uVP'][1]=[0,0,W,H]
loc=G('glGetUniformLocation',i32,u32,C.c_char_p)
for n,(k,v) in j['u'].items():
    l=loc(p,n.encode())
    if l<0: continue
    if n=='uMovN' or n=='uCells': G('glUniform1i',None,i32,i32)(l,int(v[0])); continue
    a=np.array(v,np.float32); d={'1':1,'2':2,'4':4}[k[7]]; G('glUniform%dfv'%d,None,i32,i32,vp)(l,len(a)//d,a.ctypes.data)
rb=u32(); G('glGenRenderbuffers',None,i32,vp)(1,C.byref(rb)); G('glBindRenderbuffer',None,u32,u32)(0x8D41,rb); G('glRenderbufferStorage',None,u32,u32,i32,i32)(0x8D41,0x8058,W,H)
fb=u32(); G('glGenFramebuffers',None,i32,vp)(1,C.byref(fb)); G('glBindFramebuffer',None,u32,u32)(0x8D40,fb); G('glFramebufferRenderbuffer',None,u32,u32,u32,u32)(0x8D40,0x8CE0,0x8D41,rb)
G('glViewport',None,i32,i32,i32,i32)(0,0,W,H)
G('glClearColor',None,f32,f32,f32,f32)(0,0,0,0); G('glClear',None,u32)(0x4000)
q=np.array([-1,-1,3,-1,-1,3],np.float32); b=u32(); G('glGenBuffers',None,i32,vp)(1,C.byref(b)); G('glBindBuffer',None,u32,u32)(0x8892,b); G('glBufferData',None,u32,C.c_long,vp,u32)(0x8892,24,q.ctypes.data,0x88E4)
G('glEnableVertexAttribArray',None,u32)(0); G('glVertexAttribPointer',None,u32,i32,u32,C.c_ubyte,i32,vp)(0,2,0x1406,0,0,None)
t0=time.time(); G('glDrawArrays',None,u32,i32,i32)(4,0,3); out=np.zeros((H,W,4),np.uint8); G('glReadPixels',None,i32,i32,i32,i32,u32,u32,vp)(0,0,W,H,0x1908,0x1401,out.ctypes.data)
e=G('glGetError',u32)(); im=Image.fromarray(out[::-1]); im=im if len(sys.argv)>4 else im.convert('RGB'); im.save(sys.argv[2]); print(sys.argv[2],W,H,'%.1f s'%(time.time()-t0),'gl error',e)
