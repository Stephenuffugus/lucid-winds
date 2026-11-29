# A tiny stand-in for the Firebase Realtime Database REST API, just enough to test the game's "fire" transport:
# GET/PUT/POST/PATCH/DELETE on /path.json, and streaming (Accept: text/event-stream) with put events.
# It is NOT Firebase: it has no auth, no rules and no persistence. Use it only for tests.
import json, threading, queue, random, string, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

class DB:
    def __init__(s): s.tree={}; s.lock=threading.Lock(); s.subs=[]; s.writes=0; s.deletes=0
    def get(s,segs):
        n=s.tree
        for k in segs:
            if not isinstance(n,dict) or k not in n: return None
            n=n[k]
        return n
    def set(s,segs,val):
        if not segs: s.tree=val if isinstance(val,dict) else {}; return
        n=s.tree
        for k in segs[:-1]:
            if not isinstance(n.get(k),dict): n[k]={}
            n=n[k]
        if val is None: n.pop(segs[-1],None)
        else: n[segs[-1]]=val
    def notify(s,segs,val):
        for (sp,q) in list(s.subs):
            if segs[:len(sp)]==sp: q.put(('put',{'path':'/'+'/'.join(segs[len(sp):]),'data':val}))
            elif sp[:len(segs)]==segs: q.put(('put',{'path':'/','data':s.get(sp)}))
DBI=DB()

class H(BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(s,*a): pass
    def cors(s):
        s.send_header('Access-Control-Allow-Origin','*'); s.send_header('Access-Control-Allow-Methods','GET,PUT,POST,PATCH,DELETE,OPTIONS'); s.send_header('Access-Control-Allow-Headers','*')
    def segs(s):
        p=urlparse(s.path).path
        if p.endswith('.json'): p=p[:-5]
        return [x for x in p.split('/') if x]
    def body(s):
        n=int(s.headers.get('Content-Length') or 0); raw=s.rfile.read(n) if n else b'null'
        return json.loads(raw.decode('utf-8'))
    def reply(s,obj,code=200):
        b=json.dumps(obj).encode(); s.send_response(code); s.cors(); s.send_header('Content-Type','application/json'); s.send_header('Content-Length',str(len(b))); s.end_headers(); s.wfile.write(b)
    def do_OPTIONS(s): s.send_response(200); s.cors(); s.send_header('Content-Length','0'); s.end_headers()
    def do_GET(s):
        segs=s.segs()
        if 'text/event-stream' not in (s.headers.get('Accept') or ''):
            with DBI.lock: v=DBI.get(segs)
            return s.reply(v)
        s.send_response(200); s.cors(); s.send_header('Content-Type','text/event-stream'); s.send_header('Cache-Control','no-cache'); s.send_header('Connection','close'); s.end_headers()
        q=queue.Queue()
        with DBI.lock: q.put(('put',{'path':'/','data':DBI.get(segs)})); DBI.subs.append((segs,q))
        try:
            while True:
                try: ev,d=q.get(timeout=15)
                except queue.Empty: ev,d='keep-alive',None
                s.wfile.write(('event: %s\ndata: %s\n\n'%(ev,json.dumps(d))).encode()); s.wfile.flush()
        except Exception: pass
        finally:
            with DBI.lock:
                DBI.subs=[x for x in DBI.subs if x[1] is not q]
    def do_PUT(s):
        segs=s.segs(); v=s.body()
        if v==[] or v=={}: v=None
        with DBI.lock: DBI.set(segs,v); DBI.writes+=1; DBI.notify(segs,v)
        s.reply(v)
    def do_POST(s):
        segs=s.segs(); v=s.body(); key='-N'+('%012x'%int(time.time()*1000))+''.join(random.choice(string.ascii_letters) for _ in range(6))
        with DBI.lock: DBI.set(segs+[key],v); DBI.writes+=1; DBI.notify(segs+[key],v)
        s.reply({'name':key})
    def do_DELETE(s):
        segs=s.segs()
        with DBI.lock: DBI.set(segs,None); DBI.deletes+=1; DBI.notify(segs,None)
        s.reply(None)

def start(port=8765):
    srv=ThreadingHTTPServer(('127.0.0.1',port),H); srv.daemon_threads=True
    threading.Thread(target=srv.serve_forever,daemon=True).start(); return srv
if __name__=='__main__':
    start(); print('mock firebase on http://127.0.0.1:8765'); 
    while True: time.sleep(3600)
