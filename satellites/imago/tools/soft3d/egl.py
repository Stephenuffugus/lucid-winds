import ctypes as C, os, sys, time
os.environ.setdefault('GALLIVM_PERF','nopt'); os.environ.setdefault('EGL_PLATFORM','surfaceless'); os.environ.setdefault('LIBGL_ALWAYS_SOFTWARE','1')
E=C.CDLL('libEGL.so.1')
E.eglGetProcAddress.restype=C.c_void_p; E.eglGetProcAddress.argtypes=[C.c_char_p]
def P(n,res,*a): 
    f=E.eglGetProcAddress(n.encode()); assert f,n
    return C.CFUNCTYPE(res,*a)(f)
E.eglGetDisplay.restype=C.c_void_p; E.eglGetDisplay.argtypes=[C.c_void_p]
gpd=P('eglGetPlatformDisplayEXT',C.c_void_p,C.c_uint,C.c_void_p,C.c_void_p)
d=gpd(0x31DD,None,None)
E.eglInitialize.argtypes=[C.c_void_p,C.c_void_p,C.c_void_p]
a,b=C.c_int(),C.c_int(); assert E.eglInitialize(d,C.byref(a),C.byref(b)), 'init'
E.eglBindAPI(0x30A0)
E.eglChooseConfig.argtypes=[C.c_void_p,C.c_void_p,C.c_void_p,C.c_int,C.c_void_p]
cfg=C.c_void_p(); n=C.c_int(); at=(C.c_int*5)(0x3040,0x40,0x3033,0,0x3038)
E.eglChooseConfig(d,at,C.byref(cfg),1,C.byref(n))
E.eglCreateContext.restype=C.c_void_p; E.eglCreateContext.argtypes=[C.c_void_p]*4
ctx=E.eglCreateContext(d,cfg,None,(C.c_int*3)(0x3098,3,0x3038))
E.eglMakeCurrent.argtypes=[C.c_void_p]*4
assert E.eglMakeCurrent(d,None,None,ctx),'current'
if __name__=='__main__':
    gs=P('glGetString',C.c_char_p,C.c_uint); print(gs(0x1F01),gs(0x1F02))
