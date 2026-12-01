// node round trip of the save record (lane 3a): lifts the real save functions out of the new file and the 0.3 file
const fs=require('fs');
function lift(file){const s=fs.readFileSync(file,'utf8');const grab=name=>{const i=s.indexOf('function '+name+'(');if(i<0)return '';let d=0,j=s.indexOf('{',i);for(;j<s.length;j++){if(s[j]==='{')d++;else if(s[j]==='}'){d--;if(!d)break}}return s.slice(i,j+1)};
  const src='const W=128,D=128,H=64,YMAX=2048;'+['packDiffs','unpackDiffs','packHi','toRec','fromRec'].map(grab).join('\n')+';return {packDiffs,unpackDiffs,toRec,fromRec,packHi:typeof packHi==="function"?packHi:null}';
  return new Function(src)()}
const NEW=lift(require('path').join(__dirname,'..','index.html')),OLD=lift(process.argv[2]||(()=>{const f='/tmp/diggy-03.html';require('fs').writeFileSync(f,require('child_process').execSync('git -C '+__dirname+' show 1d2105f4f:satellites/diggy-critters/index.html',{maxBuffer:1<<26}));return f})());
const I=(x,y,z)=>(y*128+z)*128+x;let bad=0;const ok=(n,c,i)=>{console.log((c?'PASS ':'FAIL ')+n,i===undefined?'':JSON.stringify(i));if(!c)bad++};
const clone=r=>structuredClone(r); // what IndexedDB does to a record
const same=(a,b)=>{const ka=Object.keys(a),kb=Object.keys(b);if(ka.length!==kb.length)return 'count '+ka.length+' vs '+kb.length;for(const k of ka)if(a[k]!==b[k])return 'at '+k+': '+a[k]+' vs '+b[k];return ''};
// 1. a tall build: low blocks, a 2,000 high pillar, a hollow 14x14 tower to the top, some air diffs (dug blocks) up high
const df={};for(let i=0;i<40;i++)df[I(70+i%8,31+(i>>3),60)]=12;df[I(70,63,62)]=20;
for(let y=31;y<2048;y++)df[I(100,y,30)]=3;
for(let y=64;y<2048;y++)for(let i=0;i<14;i++)for(const[a,b]of[[i,0],[i,13],[0,i],[13,i]])df[I(56+a,y,56+b)]=y%2?12:19;
df[I(100,1500,30)]=0;df[I(5,2047,5)]=87;
const base={v:4,game:'flat',kind:'flat',seed:12345,gems:3,mode:0,inv:{},items:{},hp:10,tod:.1,tier:0,goals:{},gst:{wv:3},crops:{},ptime:5,peace:0,ob:0,hunt:{t:0,fin:0},at:1};
const rec=clone(NEW.toRec(Object.assign({},base,{diffs:df})));
const back=NEW.fromRec(rec);
ok('tall_round_trip_every_block',!same(df,back.diffs),same(df,back.diffs)||{n:Object.keys(df).length,hiKB:rec.hi&&rec.hi.byteLength>>10});
ok('tall_record_fields_kept',!same(Object.assign({},base,{diffs:0}),Object.assign({},back,{diffs:0,gst:base.gst,inv:base.inv,items:base.items,goals:base.goals,crops:base.crops,hunt:base.hunt})));
// 2. a record written by 0.3 (no hi) reads in the new code exactly as the 0.3 code reads it
const lowdf={};for(let i=0;i<41;i++)lowdf[I(10+i,40,10)]=i%80;lowdf[I(3,0,3)]=0;
const oldRec=clone(OLD.toRec(Object.assign({},base,{gst:{wv:2},diffs:lowdf})));
const a=OLD.fromRec(clone(oldRec)),b=NEW.fromRec(clone(oldRec));
ok('old_record_reads_identically',!same(a.diffs,b.diffs)&&JSON.stringify(Object.assign({},a,{diffs:0}))===JSON.stringify(Object.assign({},b,{diffs:0})),same(a.diffs,b.diffs));
// 3. the new code writes an old world (nothing above 64) back as exactly the record 0.3 would write: same fields, same bytes, no hi
const reNew=NEW.toRec(b),reOld=OLD.toRec(a);
const bytes=x=>Buffer.from(x.blocks).toString('hex');
ok('old_world_rewritten_byte_for_byte',!('hi' in reNew)&&JSON.stringify(Object.keys(reNew).sort())===JSON.stringify(Object.keys(reOld).sort())&&bytes(reNew)===bytes(reOld),{keysNew:Object.keys(reNew).length,keysOld:Object.keys(reOld).length,hi:'hi' in reNew});
// 4. a tall record read by 0.3 does not break it (it ignores hi and keeps the low blocks)
const o3=OLD.fromRec(clone(rec));ok('old_reader_survives_tall_record',!!o3&&o3.diffs[I(70,63,62)]===20&&!Object.keys(o3.diffs).some(k=>+k>=128*128*64));
process.exitCode=bad?1:0;console.log(bad?'NODE SAVE: '+bad+' FAILED':'NODE SAVE: all pass');
