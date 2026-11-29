// A stand-in for the Claude artifact 'room' capability, copied unchanged from tests/t7_friends.py (FAKE_CLAUDE).
(()=>{
  const stats={emits:0,maxEmit:0,maxPres:0,rejected:0};window.__fake=stats;
  const bytes=o=>new TextEncoder().encode(JSON.stringify(o)).length;
  function mkRoom(name){
    const bc=new BroadcastChannel('fakeclaude-'+name),peer=Math.random().toString(36).slice(2,18),peers=new Map(),tl={},pl=[];let mine={},open=true;
    const P=(id,pr,same)=>Object.freeze({peer:id,by:null,isMe:same,sameTab:same,kind:'viewer',guest:false,presence:pr,updatedAt:Date.now()});
    peers.set(peer,P(peer,Object.freeze({}),true));
    const fire=(j,u,l)=>{const snap=Object.freeze([...peers.values()]);for(const f of pl.slice())f({peers:snap,joined:j,updated:u,left:l})};
    bc.onmessage=e=>{const m=e.data;if(!open||!m)return;
      if(m.k==='emit'){for(const f of (tl[m.topic]||[]).slice())f({topic:m.topic,data:m.data,peer:m.peer,by:null,isMe:false,sameTab:false,kind:'viewer',guest:false})}
      else if(m.k==='pres'||m.k==='join'){const had=peers.has(m.peer),p=P(m.peer,Object.freeze(m.presence),false);peers.set(m.peer,p);fire(had?[]:[p],had?[p]:[],[]);if(m.k==='join')bc.postMessage({k:'pres',peer,presence:mine})}
      else if(m.k==='left'){const p=peers.get(m.peer);if(p){peers.delete(m.peer);fire([],[],[p])}}};
    bc.postMessage({k:'join',peer,presence:mine});
    return{name,connected:()=>open,onConnection(f){Promise.resolve().then(()=>f(true));return()=>{}},
      emit(topic,data){if(!/^[a-z][a-z0-9_.-]{0,47}$/.test(topic)||bytes(data)>4096){stats.rejected++;return Promise.reject({code:'invalid_argument',message:'limit'})}
        stats.emits++;stats.maxEmit=Math.max(stats.maxEmit,bytes(data));bc.postMessage({k:'emit',topic,data,peer});
        Promise.resolve().then(()=>{for(const f of (tl[topic]||[]).slice())f({topic,data,peer,by:null,isMe:true,sameTab:true,kind:'viewer',guest:false})});return Promise.resolve()},
      on(topic,f){(tl[topic]=tl[topic]||[]).push(f);return()=>{tl[topic]=tl[topic].filter(g=>g!==f)}},
      presence(patch){const n=Object.assign({},mine);for(const k in patch){if(patch[k]===null)delete n[k];else n[k]=patch[k]}
        if(bytes(n)>4096){stats.rejected++;return Promise.reject({code:'invalid_argument',message:'limit'})}
        stats.maxPres=Math.max(stats.maxPres,bytes(n));mine=n;const p=P(peer,Object.freeze(Object.assign({},n)),true);peers.set(peer,p);bc.postMessage({k:'pres',peer,presence:n});fire([],[p],[]);return Promise.resolve()},
      peers:()=>Object.freeze([...peers.values()]),
      onPeers(f){pl.push(f);Promise.resolve().then(()=>f({peers:Object.freeze([...peers.values()]),joined:[...peers.values()],updated:[],left:[]}));return()=>{const i=pl.indexOf(f);if(i>=0)pl.splice(i,1)}},
      leave(){if(open){open=false;bc.postMessage({k:'left',peer});bc.close()}return Promise.resolve()}};
  }
  const rooms={},lobby={join:n=>/^[a-z0-9][a-z0-9_.-]{0,47}$/.test(n)?Promise.resolve(rooms[n]||(rooms[n]=mkRoom(n))):Promise.reject({code:'invalid_argument'})};
  window.claude={use:n=>new Promise(r=>setTimeout(()=>r(n==='room'?lobby:null),30))};
})()
