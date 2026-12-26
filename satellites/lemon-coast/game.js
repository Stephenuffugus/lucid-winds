/* Lemon Coast. Holds three.js, Copyright 2010-2025 Three.js Authors, MIT licence: see licences.txt */
(()=>{var Pe={"assets/world.json":"e566168ba6","assets/up-coast.json":"9c4874491d","assets/racers.json":"d750069378","assets/sfx.wav":"336d3c2fce","assets/sfx.json":"da0b0b031a","assets/music.mp3":"306ac228e9","assets/garden.json":"00b1a551bf","assets/up-garden.json":"7a2f6b9e2c","assets/reef.json":"9fbcb758ea","assets/up-reef.json":"b456eb05b7","assets/night.wav":"e2a500f216","assets/card-coast.jpg":"eeb2171112","assets/card-garden.jpg":"f3b74b14b0","assets/card-reef.jpg":"18dc98eb19"};var Ie={garden:8113196,reef:5858004,coast:7920464};var Qu=0,Wc=1,$u=2;var Gc=1,td=2,ls=3,Zs=0,he=1,ne=2,Js=0,ma=1,qc=2,jc=3,Xc=4,il=5,gr=100,ed=101,id=102,sd=103,nd=104,rd=200,sl=201,ad=202,od=203,ld=204,nl=205,cd=206,hd=207,ud=208,dd=209,pd=210,fd=211,md=212,gd=213,vd=214,rl=0,al=1,ol=2,ga=3,ll=4,cl=5,hl=6,ul=7,xd=0,yd=1,_d=2,Cs=0,bd=1,Sd=2,wd=3,Md=4,Td=5,Ed=6,Ad=7;var Yc=300,vr=301,Rn=302,dl=303,pl=304,va=306,ar=1e3,or=1001,fo=1002,yi=1003,Rd=1004;var xa=1005;var Le=1006,fl=1007;var Ni=1008;var Ps=1009,Kc=1010,Zc=1011,xr=1012,ml=1013,Is=1014,cs=1015,Qs=1016,gl=1017,vl=1018,yr=1020,Jc=35902,Qc=35899,Cd=1021,Pd=1022,bi=1023,ya=1026,_a=1027,_r=1028,xl=1029,Id=1030,$c=1031;var th=1033,yl=33776,_l=33777,bl=33778,Sl=33779,eh=35840,ih=35841,sh=35842,nh=35843,rh=36196,ah=37492,oh=37496,lh=37808,ch=37809,hh=37810,uh=37811,dh=37812,ph=37813,fh=37814,mh=37815,gh=37816,vh=37817,xh=37818,yh=37819,_h=37820,bh=37821,Sh=36492,wh=36494,Mh=36495,Th=36283,Eh=36284,Ah=36285,Rh=36286;var qr=2300,mo=2301,uo=2302,Uc=2400,zc=2401,kc=2402;var Ld=3201;var Nd=0,Dd=1,Cn="",vi="srgb",Es="srgb-linear",jr="linear",oe="srgb";var xn=7680;var Ud=512,zd=513,kd=514,ba=515,Fd=516,Od=517,Bd=518,Hd=519,Fc=35044,$s=35048;var Pn="300 es",As=2e3,Xr=2001;var Rs=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i!==void 0&&i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let s=i[t];if(s!==void 0){let n=s.indexOf(e);n!==-1&&s.splice(n,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let s=i.slice(0);for(let n=0,r=s.length;n<r;n++)s[n].call(this,t);t.target=null}}},Xe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var po=Math.PI/180,go=180/Math.PI;function br(){let a=4294967295*Math.random()|0,t=4294967295*Math.random()|0,e=4294967295*Math.random()|0,i=4294967295*Math.random()|0;return(Xe[255&a]+Xe[a>>8&255]+Xe[a>>16&255]+Xe[a>>24&255]+"-"+Xe[255&t]+Xe[t>>8&255]+"-"+Xe[t>>16&15|64]+Xe[t>>24&255]+"-"+Xe[63&e|128]+Xe[e>>8&255]+"-"+Xe[e>>16&255]+Xe[e>>24&255]+Xe[255&i]+Xe[i>>8&255]+Xe[i>>16&255]+Xe[i>>24&255]).toLowerCase()}function Wt(a,t,e){return Math.max(t,Math.min(e,a))}function zf(a,t){return(a%t+t)%t}function lc(a,t,e){return(1-e)*a+e*t}function kr(a,t){switch(t.constructor){case Float32Array:return a;case Uint32Array:return a/4294967295;case Uint16Array:return a/65535;case Uint8Array:return a/255;case Int32Array:return Math.max(a/2147483647,-1);case Int16Array:return Math.max(a/32767,-1);case Int8Array:return Math.max(a/127,-1);default:throw new Error("Invalid component type.")}}function ai(a,t){switch(t.constructor){case Float32Array:return a;case Uint32Array:return Math.round(4294967295*a);case Uint16Array:return Math.round(65535*a);case Uint8Array:return Math.round(255*a);case Int32Array:return Math.round(2147483647*a);case Int16Array:return Math.round(32767*a);case Int8Array:return Math.round(127*a);default:throw new Error("Invalid component type.")}}var ct=class a{constructor(t=0,e=0){a.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6],this.y=s[1]*e+s[4]*i+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Wt(this.x,t.x,e.x),this.y=Wt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Wt(this.x,t,e),this.y=Wt(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Wt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(Wt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),s=Math.sin(e),n=this.x-t.x,r=this.y-t.y;return this.x=n*i-r*s+t.x,this.y=n*s+r*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},qi=class{constructor(t=0,e=0,i=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=s}static slerpFlat(t,e,i,s,n,r,o){let l=i[s+0],h=i[s+1],c=i[s+2],u=i[s+3],d=n[r+0],p=n[r+1],m=n[r+2],x=n[r+3];if(o===0)return t[e+0]=l,t[e+1]=h,t[e+2]=c,void(t[e+3]=u);if(o===1)return t[e+0]=d,t[e+1]=p,t[e+2]=m,void(t[e+3]=x);if(u!==x||l!==d||h!==p||c!==m){let f=1-o,y=l*d+h*p+c*m+u*x,v=y>=0?1:-1,g=1-y*y;if(g>Number.EPSILON){let M=Math.sqrt(g),S=Math.atan2(M,y*v);f=Math.sin(f*S)/M,o=Math.sin(o*S)/M}let b=o*v;if(l=l*f+d*b,h=h*f+p*b,c=c*f+m*b,u=u*f+x*b,f===1-o){let M=1/Math.sqrt(l*l+h*h+c*c+u*u);l*=M,h*=M,c*=M,u*=M}}t[e]=l,t[e+1]=h,t[e+2]=c,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,s,n,r){let o=i[s],l=i[s+1],h=i[s+2],c=i[s+3],u=n[r],d=n[r+1],p=n[r+2],m=n[r+3];return t[e]=o*m+c*u+l*p-h*d,t[e+1]=l*m+c*d+h*u-o*p,t[e+2]=h*m+c*p+o*d-l*u,t[e+3]=c*m-o*u-l*d-h*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,s){return this._x=t,this._y=e,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,s=t._y,n=t._z,r=t._order,o=Math.cos,l=Math.sin,h=o(i/2),c=o(s/2),u=o(n/2),d=l(i/2),p=l(s/2),m=l(n/2);switch(r){case"XYZ":this._x=d*c*u+h*p*m,this._y=h*p*u-d*c*m,this._z=h*c*m+d*p*u,this._w=h*c*u-d*p*m;break;case"YXZ":this._x=d*c*u+h*p*m,this._y=h*p*u-d*c*m,this._z=h*c*m-d*p*u,this._w=h*c*u+d*p*m;break;case"ZXY":this._x=d*c*u-h*p*m,this._y=h*p*u+d*c*m,this._z=h*c*m+d*p*u,this._w=h*c*u-d*p*m;break;case"ZYX":this._x=d*c*u-h*p*m,this._y=h*p*u+d*c*m,this._z=h*c*m-d*p*u,this._w=h*c*u+d*p*m;break;case"YZX":this._x=d*c*u+h*p*m,this._y=h*p*u+d*c*m,this._z=h*c*m-d*p*u,this._w=h*c*u-d*p*m;break;case"XZY":this._x=d*c*u-h*p*m,this._y=h*p*u-d*c*m,this._z=h*c*m+d*p*u,this._w=h*c*u+d*p*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,s=Math.sin(i);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],s=e[4],n=e[8],r=e[1],o=e[5],l=e[9],h=e[2],c=e[6],u=e[10],d=i+o+u;if(d>0){let p=.5/Math.sqrt(d+1);this._w=.25/p,this._x=(c-l)*p,this._y=(n-h)*p,this._z=(r-s)*p}else if(i>o&&i>u){let p=2*Math.sqrt(1+i-o-u);this._w=(c-l)/p,this._x=.25*p,this._y=(s+r)/p,this._z=(n+h)/p}else if(o>u){let p=2*Math.sqrt(1+o-i-u);this._w=(n-h)/p,this._x=(s+r)/p,this._y=.25*p,this._z=(l+c)/p}else{let p=2*Math.sqrt(1+u-i-o);this._w=(r-s)/p,this._x=(n+h)/p,this._y=(l+c)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Wt(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let s=Math.min(1,e/i);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,s=t._y,n=t._z,r=t._w,o=e._x,l=e._y,h=e._z,c=e._w;return this._x=i*c+r*o+s*h-n*l,this._y=s*c+r*l+n*o-i*h,this._z=n*c+r*h+i*l-s*o,this._w=r*c-i*o-s*l-n*h,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let i=this._x,s=this._y,n=this._z,r=this._w,o=r*t._w+i*t._x+s*t._y+n*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=r,this._x=i,this._y=s,this._z=n,this;let l=1-o*o;if(l<=Number.EPSILON){let p=1-e;return this._w=p*r+e*this._w,this._x=p*i+e*this._x,this._y=p*s+e*this._y,this._z=p*n+e*this._z,this.normalize(),this}let h=Math.sqrt(l),c=Math.atan2(h,o),u=Math.sin((1-e)*c)/h,d=Math.sin(e*c)/h;return this._w=r*u+this._w*d,this._x=i*u+this._x*d,this._y=s*u+this._y*d,this._z=n*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),n=Math.sqrt(i);return this.set(s*Math.sin(t),s*Math.cos(t),n*Math.sin(e),n*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},k=class a{constructor(t=0,e=0,i=0){a.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Cu.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Cu.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,s=this.z,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6]*s,this.y=n[1]*e+n[4]*i+n[7]*s,this.z=n[2]*e+n[5]*i+n[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,n=t.elements,r=1/(n[3]*e+n[7]*i+n[11]*s+n[15]);return this.x=(n[0]*e+n[4]*i+n[8]*s+n[12])*r,this.y=(n[1]*e+n[5]*i+n[9]*s+n[13])*r,this.z=(n[2]*e+n[6]*i+n[10]*s+n[14])*r,this}applyQuaternion(t){let e=this.x,i=this.y,s=this.z,n=t.x,r=t.y,o=t.z,l=t.w,h=2*(r*s-o*i),c=2*(o*e-n*s),u=2*(n*i-r*e);return this.x=e+l*h+r*u-o*c,this.y=i+l*c+o*h-n*u,this.z=s+l*u+n*c-r*h,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,s=this.z,n=t.elements;return this.x=n[0]*e+n[4]*i+n[8]*s,this.y=n[1]*e+n[5]*i+n[9]*s,this.z=n[2]*e+n[6]*i+n[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Wt(this.x,t.x,e.x),this.y=Wt(this.y,t.y,e.y),this.z=Wt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Wt(this.x,t,e),this.y=Wt(this.y,t,e),this.z=Wt(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Wt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,s=t.y,n=t.z,r=e.x,o=e.y,l=e.z;return this.x=s*l-n*o,this.y=n*r-i*l,this.z=i*o-s*r,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return cc.copy(this).projectOnVector(t),this.sub(cc)}reflect(t){return this.sub(cc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(Wt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,s=this.z-t.z;return e*e+i*i+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let s=Math.sin(e)*t;return this.x=s*Math.sin(i),this.y=Math.cos(e)*t,this.z=s*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,4*e)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,3*e)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=2*Math.random()-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},cc=new k,Cu=new qi,Ft=class a{constructor(t,e,i,s,n,r,o,l,h){a.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,s,n,r,o,l,h)}set(t,e,i,s,n,r,o,l,h){let c=this.elements;return c[0]=t,c[1]=s,c[2]=o,c[3]=e,c[4]=n,c[5]=l,c[6]=i,c[7]=r,c[8]=h,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,n=this.elements,r=i[0],o=i[3],l=i[6],h=i[1],c=i[4],u=i[7],d=i[2],p=i[5],m=i[8],x=s[0],f=s[3],y=s[6],v=s[1],g=s[4],b=s[7],M=s[2],S=s[5],E=s[8];return n[0]=r*x+o*v+l*M,n[3]=r*f+o*g+l*S,n[6]=r*y+o*b+l*E,n[1]=h*x+c*v+u*M,n[4]=h*f+c*g+u*S,n[7]=h*y+c*b+u*E,n[2]=d*x+p*v+m*M,n[5]=d*f+p*g+m*S,n[8]=d*y+p*b+m*E,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],s=t[2],n=t[3],r=t[4],o=t[5],l=t[6],h=t[7],c=t[8];return e*r*c-e*o*h-i*n*c+i*o*l+s*n*h-s*r*l}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],n=t[3],r=t[4],o=t[5],l=t[6],h=t[7],c=t[8],u=c*r-o*h,d=o*l-c*n,p=h*n-r*l,m=e*u+i*d+s*p;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/m;return t[0]=u*x,t[1]=(s*h-c*i)*x,t[2]=(o*i-s*r)*x,t[3]=d*x,t[4]=(c*e-s*l)*x,t[5]=(s*n-o*e)*x,t[6]=p*x,t[7]=(i*l-h*e)*x,t[8]=(r*e-i*n)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,s,n,r,o){let l=Math.cos(n),h=Math.sin(n);return this.set(i*l,i*h,-i*(l*r+h*o)+r+t,-s*h,s*l,-s*(-h*r+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(hc.makeScale(t,e)),this}rotate(t){return this.premultiply(hc.makeRotation(-t)),this}translate(t,e){return this.premultiply(hc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<9;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},hc=new Ft;function Ch(a){for(let t=a.length-1;t>=0;--t)if(a[t]>=65535)return!0;return!1}function Yr(a){return document.createElementNS("http://www.w3.org/1999/xhtml",a)}function Vd(){let a=Yr("canvas");return a.style.display="block",a}var Pu={};function lr(a){a in Pu||(Pu[a]=!0,console.warn(a))}function Wd(a,t,e){return new Promise(function(i,s){setTimeout(function n(){switch(a.clientWaitSync(t,a.SYNC_FLUSH_COMMANDS_BIT,0)){case a.WAIT_FAILED:s();break;case a.TIMEOUT_EXPIRED:setTimeout(n,e);break;default:i()}},e)})}var Iu=new Ft().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Lu=new Ft().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function kf(){let a={enabled:!0,workingColorSpace:Es,spaces:{},convert:function(s,n,r){return this.enabled!==!1&&n!==r&&n&&r&&(this.spaces[n].transfer===oe&&(s.r=Ts(s.r),s.g=Ts(s.g),s.b=Ts(s.b)),this.spaces[n].primaries!==this.spaces[r].primaries&&(s.applyMatrix3(this.spaces[n].toXYZ),s.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===oe&&(s.r=rr(s.r),s.g=rr(s.g),s.b=rr(s.b))),s},workingToColorSpace:function(s,n){return this.convert(s,this.workingColorSpace,n)},colorSpaceToWorking:function(s,n){return this.convert(s,n,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===""?jr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,n=this.workingColorSpace){return s.fromArray(this.spaces[n].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,n,r){return s.copy(this.spaces[n].toXYZ).multiply(this.spaces[r].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,n){return lr("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),a.workingToColorSpace(s,n)},toWorkingColorSpace:function(s,n){return lr("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),a.colorSpaceToWorking(s,n)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return a.define({[Es]:{primaries:t,whitePoint:i,transfer:jr,toXYZ:Iu,fromXYZ:Lu,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:vi},outputColorSpaceConfig:{drawingBufferColorSpace:vi}},[vi]:{primaries:t,whitePoint:i,transfer:oe,toXYZ:Iu,fromXYZ:Lu,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:vi}}}),a}var Jt=kf();function Ts(a){return a<.04045?.0773993808*a:Math.pow(.9478672986*a+.0521327014,2.4)}function rr(a){return a<.0031308?12.92*a:1.055*Math.pow(a,.41666)-.055}var Yn,vo=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Yn===void 0&&(Yn=Yr("canvas")),Yn.width=t.width,Yn.height=t.height;let s=Yn.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),i=Yn}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Yr("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let s=i.getImageData(0,0,t.width,t.height),n=s.data;for(let r=0;r<n.length;r++)n[r]=255*Ts(n[r]/255);return i.putImageData(s,0,0),e}if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(255*Ts(e[i]/255)):e[i]=Ts(e[i]);return{data:e,width:t.width,height:t.height}}return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Ff=0,cr=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Ff++}),this.uuid=br(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let n;if(Array.isArray(s)){n=[];for(let r=0,o=s.length;r<o;r++)s[r].isDataTexture?n.push(uc(s[r].image)):n.push(uc(s[r]))}else n=uc(s);i.url=n}return e||(t.images[this.uuid]=i),i}};function uc(a){return typeof HTMLImageElement<"u"&&a instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&a instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&a instanceof ImageBitmap?vo.getDataURL(a):a.data?{data:Array.from(a.data),width:a.width,height:a.height,type:a.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Of=0,dc=new k,oi=class a extends Rs{constructor(t=a.DEFAULT_IMAGE,e=a.DEFAULT_MAPPING,i=1001,s=1001,n=1006,r=1008,o=1023,l=1009,h=a.DEFAULT_ANISOTROPY,c=""){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Of++}),this.uuid=br(),this.name="",this.source=new cr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=n,this.minFilter=r,this.anisotropy=h,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ct(0,0),this.repeat=new ct(1,1),this.center=new ct(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ft,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=c,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(dc).x}get height(){return this.source.getSize(dc).y}get depth(){return this.source.getSize(dc).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];s!==void 0?s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[e]=i:console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`)}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Yc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ar:t.x=t.x-Math.floor(t.x);break;case or:t.x=t.x<0?0:1;break;case fo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x)}if(t.y<0||t.y>1)switch(this.wrapT){case ar:t.y=t.y-Math.floor(t.y);break;case or:t.y=t.y<0?0:1;break;case fo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y)}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};oi.DEFAULT_IMAGE=null,oi.DEFAULT_MAPPING=Yc,oi.DEFAULT_ANISOTROPY=1;var se=class a{constructor(t=0,e=0,i=0,s=1){a.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,s){return this.x=t,this.y=e,this.z=i,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,s=this.z,n=this.w,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*s+r[12]*n,this.y=r[1]*e+r[5]*i+r[9]*s+r[13]*n,this.z=r[2]*e+r[6]*i+r[10]*s+r[14]*n,this.w=r[3]*e+r[7]*i+r[11]*s+r[15]*n,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,s,n,l=t.elements,h=l[0],c=l[4],u=l[8],d=l[1],p=l[5],m=l[9],x=l[2],f=l[6],y=l[10];if(Math.abs(c-d)<.01&&Math.abs(u-x)<.01&&Math.abs(m-f)<.01){if(Math.abs(c+d)<.1&&Math.abs(u+x)<.1&&Math.abs(m+f)<.1&&Math.abs(h+p+y-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let g=(h+1)/2,b=(p+1)/2,M=(y+1)/2,S=(c+d)/4,E=(u+x)/4,_=(m+f)/4;return g>b&&g>M?g<.01?(i=0,s=.707106781,n=.707106781):(i=Math.sqrt(g),s=S/i,n=E/i):b>M?b<.01?(i=.707106781,s=0,n=.707106781):(s=Math.sqrt(b),i=S/s,n=_/s):M<.01?(i=.707106781,s=.707106781,n=0):(n=Math.sqrt(M),i=E/n,s=_/n),this.set(i,s,n,e),this}let v=Math.sqrt((f-m)*(f-m)+(u-x)*(u-x)+(d-c)*(d-c));return Math.abs(v)<.001&&(v=1),this.x=(f-m)/v,this.y=(u-x)/v,this.z=(d-c)/v,this.w=Math.acos((h+p+y-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Wt(this.x,t.x,e.x),this.y=Wt(this.y,t.y,e.y),this.z=Wt(this.z,t.z,e.z),this.w=Wt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Wt(this.x,t,e),this.y=Wt(this.y,t,e),this.z=Wt(this.z,t,e),this.w=Wt(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Wt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},xo=class extends Rs{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Le,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new se(0,0,t,e),this.scissorTest=!1,this.viewport=new se(0,0,t,e);let s={width:t,height:e,depth:i.depth},n=new oi(s);this.textures=[];let r=i.count;for(let o=0;o<r;o++)this.textures[o]=n.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(t={}){let e={minFilter:Le,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let s=0,n=this.textures.length;s<n;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=i,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new cr(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},li=class extends xo{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},Kr=class extends oi{constructor(t=null,e=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=yi,this.minFilter=yi,this.wrapR=or,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var yo=class extends oi{constructor(t=null,e=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:s},this.magFilter=yi,this.minFilter=yi,this.wrapR=or,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ji=class{constructor(t=new k(1/0,1/0,1/0),e=new k(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(Vi.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(Vi.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=Vi.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let n=i.getAttribute("position");if(e===!0&&n!==void 0&&t.isInstancedMesh!==!0)for(let r=0,o=n.count;r<o;r++)t.isMesh===!0?t.getVertexPosition(r,Vi):Vi.fromBufferAttribute(n,r),Vi.applyMatrix4(t.matrixWorld),this.expandByPoint(Vi);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ha.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ha.copy(i.boundingBox)),Ha.applyMatrix4(t.matrixWorld),this.union(Ha)}let s=t.children;for(let n=0,r=s.length;n<r;n++)this.expandByObject(s[n],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Vi),Vi.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Fr),Va.subVectors(this.max,Fr),Kn.subVectors(t.a,Fr),Zn.subVectors(t.b,Fr),Jn.subVectors(t.c,Fr),Os.subVectors(Zn,Kn),Bs.subVectors(Jn,Zn),fn.subVectors(Kn,Jn);let e=[0,-Os.z,Os.y,0,-Bs.z,Bs.y,0,-fn.z,fn.y,Os.z,0,-Os.x,Bs.z,0,-Bs.x,fn.z,0,-fn.x,-Os.y,Os.x,0,-Bs.y,Bs.x,0,-fn.y,fn.x,0];return!!pc(e,Kn,Zn,Jn,Va)&&(e=[1,0,0,0,1,0,0,0,1],!!pc(e,Kn,Zn,Jn,Va)&&(Wa.crossVectors(Os,Bs),e=[Wa.x,Wa.y,Wa.z],pc(e,Kn,Zn,Jn,Va)))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Vi).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=.5*this.getSize(Vi).length()),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()||(xs[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),xs[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),xs[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),xs[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),xs[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),xs[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),xs[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),xs[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(xs)),this}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},xs=[new k,new k,new k,new k,new k,new k,new k,new k],Vi=new k,Ha=new ji,Kn=new k,Zn=new k,Jn=new k,Os=new k,Bs=new k,fn=new k,Fr=new k,Va=new k,Wa=new k,mn=new k;function pc(a,t,e,i,s){for(let n=0,r=a.length-3;n<=r;n+=3){mn.fromArray(a,n);let o=s.x*Math.abs(mn.x)+s.y*Math.abs(mn.y)+s.z*Math.abs(mn.z),l=t.dot(mn),h=e.dot(mn),c=i.dot(mn);if(Math.max(-Math.max(l,h,c),Math.min(l,h,c))>o)return!1}return!0}var Bf=new ji,Or=new k,fc=new k,ci=class{constructor(t=new k,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):Bf.setFromPoints(t).getCenter(i);let s=0;for(let n=0,r=t.length;n<r;n++)s=Math.max(s,i.distanceToSquared(t[n]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Or.subVectors(t,this.center);let e=Or.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),s=.5*(i-this.radius);this.center.addScaledVector(Or,s/i),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(fc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Or.copy(t.center).add(fc)),this.expandByPoint(Or.copy(t.center).sub(fc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},ys=new k,mc=new k,Ga=new k,Hs=new k,gc=new k,qa=new k,vc=new k,_n=class{constructor(t=new k,e=new k(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ys)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=ys.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(ys.copy(this.origin).addScaledVector(this.direction,e),ys.distanceToSquared(t))}distanceSqToSegment(t,e,i,s){mc.copy(t).add(e).multiplyScalar(.5),Ga.copy(e).sub(t).normalize(),Hs.copy(this.origin).sub(mc);let n=.5*t.distanceTo(e),r=-this.direction.dot(Ga),o=Hs.dot(this.direction),l=-Hs.dot(Ga),h=Hs.lengthSq(),c=Math.abs(1-r*r),u,d,p,m;if(c>0)if(u=r*l-o,d=r*o-l,m=n*c,u>=0)if(d>=-m)if(d<=m){let x=1/c;u*=x,d*=x,p=u*(u+r*d+2*o)+d*(r*u+d+2*l)+h}else d=n,u=Math.max(0,-(r*d+o)),p=-u*u+d*(d+2*l)+h;else d=-n,u=Math.max(0,-(r*d+o)),p=-u*u+d*(d+2*l)+h;else d<=-m?(u=Math.max(0,-(-r*n+o)),d=u>0?-n:Math.min(Math.max(-n,-l),n),p=-u*u+d*(d+2*l)+h):d<=m?(u=0,d=Math.min(Math.max(-n,-l),n),p=d*(d+2*l)+h):(u=Math.max(0,-(r*n+o)),d=u>0?n:Math.min(Math.max(-n,-l),n),p=-u*u+d*(d+2*l)+h);else d=r>0?-n:n,u=Math.max(0,-(r*d+o)),p=-u*u+d*(d+2*l)+h;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(mc).addScaledVector(Ga,d),p}intersectSphere(t,e){ys.subVectors(t.center,this.origin);let i=ys.dot(this.direction),s=ys.dot(ys)-i*i,n=t.radius*t.radius;if(s>n)return null;let r=Math.sqrt(n-s),o=i-r,l=i+r;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return!(t.radius<0)&&this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0?!0:t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,s,n,r,o,l,h=1/this.direction.x,c=1/this.direction.y,u=1/this.direction.z,d=this.origin;return h>=0?(i=(t.min.x-d.x)*h,s=(t.max.x-d.x)*h):(i=(t.max.x-d.x)*h,s=(t.min.x-d.x)*h),c>=0?(n=(t.min.y-d.y)*c,r=(t.max.y-d.y)*c):(n=(t.max.y-d.y)*c,r=(t.min.y-d.y)*c),i>r||n>s?null:((n>i||isNaN(i))&&(i=n),(r<s||isNaN(s))&&(s=r),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),i>l||o>s?null:((o>i||i!=i)&&(i=o),(l<s||s!=s)&&(s=l),s<0?null:this.at(i>=0?i:s,e)))}intersectsBox(t){return this.intersectBox(t,ys)!==null}intersectTriangle(t,e,i,s,n){gc.subVectors(e,t),qa.subVectors(i,t),vc.crossVectors(gc,qa);let r,o=this.direction.dot(vc);if(o>0){if(s)return null;r=1}else{if(!(o<0))return null;r=-1,o=-o}Hs.subVectors(this.origin,t);let l=r*this.direction.dot(qa.crossVectors(Hs,qa));if(l<0)return null;let h=r*this.direction.dot(gc.cross(Hs));if(h<0||l+h>o)return null;let c=-r*Hs.dot(vc);return c<0?null:this.at(c/o,n)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Rt=class a{constructor(t,e,i,s,n,r,o,l,h,c,u,d,p,m,x,f){a.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,s,n,r,o,l,h,c,u,d,p,m,x,f)}set(t,e,i,s,n,r,o,l,h,c,u,d,p,m,x,f){let y=this.elements;return y[0]=t,y[4]=e,y[8]=i,y[12]=s,y[1]=n,y[5]=r,y[9]=o,y[13]=l,y[2]=h,y[6]=c,y[10]=u,y[14]=d,y[3]=p,y[7]=m,y[11]=x,y[15]=f,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new a().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,i=t.elements,s=1/Qn.setFromMatrixColumn(t,0).length(),n=1/Qn.setFromMatrixColumn(t,1).length(),r=1/Qn.setFromMatrixColumn(t,2).length();return e[0]=i[0]*s,e[1]=i[1]*s,e[2]=i[2]*s,e[3]=0,e[4]=i[4]*n,e[5]=i[5]*n,e[6]=i[6]*n,e[7]=0,e[8]=i[8]*r,e[9]=i[9]*r,e[10]=i[10]*r,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,s=t.y,n=t.z,r=Math.cos(i),o=Math.sin(i),l=Math.cos(s),h=Math.sin(s),c=Math.cos(n),u=Math.sin(n);if(t.order==="XYZ"){let d=r*c,p=r*u,m=o*c,x=o*u;e[0]=l*c,e[4]=-l*u,e[8]=h,e[1]=p+m*h,e[5]=d-x*h,e[9]=-o*l,e[2]=x-d*h,e[6]=m+p*h,e[10]=r*l}else if(t.order==="YXZ"){let d=l*c,p=l*u,m=h*c,x=h*u;e[0]=d+x*o,e[4]=m*o-p,e[8]=r*h,e[1]=r*u,e[5]=r*c,e[9]=-o,e[2]=p*o-m,e[6]=x+d*o,e[10]=r*l}else if(t.order==="ZXY"){let d=l*c,p=l*u,m=h*c,x=h*u;e[0]=d-x*o,e[4]=-r*u,e[8]=m+p*o,e[1]=p+m*o,e[5]=r*c,e[9]=x-d*o,e[2]=-r*h,e[6]=o,e[10]=r*l}else if(t.order==="ZYX"){let d=r*c,p=r*u,m=o*c,x=o*u;e[0]=l*c,e[4]=m*h-p,e[8]=d*h+x,e[1]=l*u,e[5]=x*h+d,e[9]=p*h-m,e[2]=-h,e[6]=o*l,e[10]=r*l}else if(t.order==="YZX"){let d=r*l,p=r*h,m=o*l,x=o*h;e[0]=l*c,e[4]=x-d*u,e[8]=m*u+p,e[1]=u,e[5]=r*c,e[9]=-o*c,e[2]=-h*c,e[6]=p*u+m,e[10]=d-x*u}else if(t.order==="XZY"){let d=r*l,p=r*h,m=o*l,x=o*h;e[0]=l*c,e[4]=-u,e[8]=h*c,e[1]=d*u+x,e[5]=r*c,e[9]=p*u-m,e[2]=m*u-p,e[6]=o*c,e[10]=x*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Hf,t,Vf)}lookAt(t,e,i){let s=this.elements;return mi.subVectors(t,e),mi.lengthSq()===0&&(mi.z=1),mi.normalize(),Vs.crossVectors(i,mi),Vs.lengthSq()===0&&(Math.abs(i.z)===1?mi.x+=1e-4:mi.z+=1e-4,mi.normalize(),Vs.crossVectors(i,mi)),Vs.normalize(),ja.crossVectors(mi,Vs),s[0]=Vs.x,s[4]=ja.x,s[8]=mi.x,s[1]=Vs.y,s[5]=ja.y,s[9]=mi.y,s[2]=Vs.z,s[6]=ja.z,s[10]=mi.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,s=e.elements,n=this.elements,r=i[0],o=i[4],l=i[8],h=i[12],c=i[1],u=i[5],d=i[9],p=i[13],m=i[2],x=i[6],f=i[10],y=i[14],v=i[3],g=i[7],b=i[11],M=i[15],S=s[0],E=s[4],_=s[8],w=s[12],T=s[1],A=s[5],R=s[9],N=s[13],P=s[2],D=s[6],U=s[10],V=s[14],Y=s[3],it=s[7],O=s[11],K=s[15];return n[0]=r*S+o*T+l*P+h*Y,n[4]=r*E+o*A+l*D+h*it,n[8]=r*_+o*R+l*U+h*O,n[12]=r*w+o*N+l*V+h*K,n[1]=c*S+u*T+d*P+p*Y,n[5]=c*E+u*A+d*D+p*it,n[9]=c*_+u*R+d*U+p*O,n[13]=c*w+u*N+d*V+p*K,n[2]=m*S+x*T+f*P+y*Y,n[6]=m*E+x*A+f*D+y*it,n[10]=m*_+x*R+f*U+y*O,n[14]=m*w+x*N+f*V+y*K,n[3]=v*S+g*T+b*P+M*Y,n[7]=v*E+g*A+b*D+M*it,n[11]=v*_+g*R+b*U+M*O,n[15]=v*w+g*N+b*V+M*K,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],s=t[8],n=t[12],r=t[1],o=t[5],l=t[9],h=t[13],c=t[2],u=t[6],d=t[10],p=t[14];return t[3]*(+n*l*u-s*h*u-n*o*d+i*h*d+s*o*p-i*l*p)+t[7]*(+e*l*p-e*h*d+n*r*d-s*r*p+s*h*c-n*l*c)+t[11]*(+e*h*u-e*o*p-n*r*u+i*r*p+n*o*c-i*h*c)+t[15]*(-s*o*c-e*l*u+e*o*d+s*r*u-i*r*d+i*l*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],s=t[2],n=t[3],r=t[4],o=t[5],l=t[6],h=t[7],c=t[8],u=t[9],d=t[10],p=t[11],m=t[12],x=t[13],f=t[14],y=t[15],v=u*f*h-x*d*h+x*l*p-o*f*p-u*l*y+o*d*y,g=m*d*h-c*f*h-m*l*p+r*f*p+c*l*y-r*d*y,b=c*x*h-m*u*h+m*o*p-r*x*p-c*o*y+r*u*y,M=m*u*l-c*x*l-m*o*d+r*x*d+c*o*f-r*u*f,S=e*v+i*g+s*b+n*M;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let E=1/S;return t[0]=v*E,t[1]=(x*d*n-u*f*n-x*s*p+i*f*p+u*s*y-i*d*y)*E,t[2]=(o*f*n-x*l*n+x*s*h-i*f*h-o*s*y+i*l*y)*E,t[3]=(u*l*n-o*d*n-u*s*h+i*d*h+o*s*p-i*l*p)*E,t[4]=g*E,t[5]=(c*f*n-m*d*n+m*s*p-e*f*p-c*s*y+e*d*y)*E,t[6]=(m*l*n-r*f*n-m*s*h+e*f*h+r*s*y-e*l*y)*E,t[7]=(r*d*n-c*l*n+c*s*h-e*d*h-r*s*p+e*l*p)*E,t[8]=b*E,t[9]=(m*u*n-c*x*n-m*i*p+e*x*p+c*i*y-e*u*y)*E,t[10]=(r*x*n-m*o*n+m*i*h-e*x*h-r*i*y+e*o*y)*E,t[11]=(c*o*n-r*u*n-c*i*h+e*u*h+r*i*p-e*o*p)*E,t[12]=M*E,t[13]=(c*x*s-m*u*s+m*i*d-e*x*d-c*i*f+e*u*f)*E,t[14]=(m*o*s-r*x*s-m*i*l+e*x*l+r*i*f-e*o*f)*E,t[15]=(r*u*s-c*o*s+c*i*l-e*u*l-r*i*d+e*o*d)*E,this}scale(t){let e=this.elements,i=t.x,s=t.y,n=t.z;return e[0]*=i,e[4]*=s,e[8]*=n,e[1]*=i,e[5]*=s,e[9]*=n,e[2]*=i,e[6]*=s,e[10]*=n,e[3]*=i,e[7]*=s,e[11]*=n,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,s))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),s=Math.sin(e),n=1-i,r=t.x,o=t.y,l=t.z,h=n*r,c=n*o;return this.set(h*r+i,h*o-s*l,h*l+s*o,0,h*o+s*l,c*o+i,c*l-s*r,0,h*l-s*o,c*l+s*r,n*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,s,n,r){return this.set(1,i,n,0,t,1,r,0,e,s,1,0,0,0,0,1),this}compose(t,e,i){let s=this.elements,n=e._x,r=e._y,o=e._z,l=e._w,h=n+n,c=r+r,u=o+o,d=n*h,p=n*c,m=n*u,x=r*c,f=r*u,y=o*u,v=l*h,g=l*c,b=l*u,M=i.x,S=i.y,E=i.z;return s[0]=(1-(x+y))*M,s[1]=(p+b)*M,s[2]=(m-g)*M,s[3]=0,s[4]=(p-b)*S,s[5]=(1-(d+y))*S,s[6]=(f+v)*S,s[7]=0,s[8]=(m+g)*E,s[9]=(f-v)*E,s[10]=(1-(d+x))*E,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,i){let s=this.elements,n=Qn.set(s[0],s[1],s[2]).length(),r=Qn.set(s[4],s[5],s[6]).length(),o=Qn.set(s[8],s[9],s[10]).length();this.determinant()<0&&(n=-n),t.x=s[12],t.y=s[13],t.z=s[14],Wi.copy(this);let l=1/n,h=1/r,c=1/o;return Wi.elements[0]*=l,Wi.elements[1]*=l,Wi.elements[2]*=l,Wi.elements[4]*=h,Wi.elements[5]*=h,Wi.elements[6]*=h,Wi.elements[8]*=c,Wi.elements[9]*=c,Wi.elements[10]*=c,e.setFromRotationMatrix(Wi),i.x=n,i.y=r,i.z=o,this}makePerspective(t,e,i,s,n,r,o=2e3,l=!1){let h=this.elements,c=2*n/(e-t),u=2*n/(i-s),d=(e+t)/(e-t),p=(i+s)/(i-s),m,x;if(l)m=n/(r-n),x=r*n/(r-n);else if(o===As)m=-(r+n)/(r-n),x=-2*r*n/(r-n);else{if(o!==Xr)throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);m=-r/(r-n),x=-r*n/(r-n)}return h[0]=c,h[4]=0,h[8]=d,h[12]=0,h[1]=0,h[5]=u,h[9]=p,h[13]=0,h[2]=0,h[6]=0,h[10]=m,h[14]=x,h[3]=0,h[7]=0,h[11]=-1,h[15]=0,this}makeOrthographic(t,e,i,s,n,r,o=2e3,l=!1){let h=this.elements,c=2/(e-t),u=2/(i-s),d=-(e+t)/(e-t),p=-(i+s)/(i-s),m,x;if(l)m=1/(r-n),x=r/(r-n);else if(o===As)m=-2/(r-n),x=-(r+n)/(r-n);else{if(o!==Xr)throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);m=-1/(r-n),x=-n/(r-n)}return h[0]=c,h[4]=0,h[8]=0,h[12]=d,h[1]=0,h[5]=u,h[9]=0,h[13]=p,h[2]=0,h[6]=0,h[10]=m,h[14]=x,h[3]=0,h[7]=0,h[11]=0,h[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let s=0;s<16;s++)if(e[s]!==i[s])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},Qn=new k,Wi=new Rt,Hf=new k(0,0,0),Vf=new k(1,1,1),Vs=new k,ja=new k,mi=new k,Nu=new Rt,Du=new qi,Ii=class a{constructor(t=0,e=0,i=0,s=a.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,s=this._order){return this._x=t,this._y=e,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let s=t.elements,n=s[0],r=s[4],o=s[8],l=s[1],h=s[5],c=s[9],u=s[2],d=s[6],p=s[10];switch(e){case"XYZ":this._y=Math.asin(Wt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-c,p),this._z=Math.atan2(-r,n)):(this._x=Math.atan2(d,h),this._z=0);break;case"YXZ":this._x=Math.asin(-Wt(c,-1,1)),Math.abs(c)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,h)):(this._y=Math.atan2(-u,n),this._z=0);break;case"ZXY":this._x=Math.asin(Wt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-r,h)):(this._y=0,this._z=Math.atan2(l,n));break;case"ZYX":this._y=Math.asin(-Wt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,p),this._z=Math.atan2(l,n)):(this._x=0,this._z=Math.atan2(-r,h));break;case"YZX":this._z=Math.asin(Wt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-c,h),this._y=Math.atan2(-u,n)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-Wt(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(d,h),this._y=Math.atan2(o,n)):(this._x=Math.atan2(-c,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Nu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Nu,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Du.setFromEuler(this),this.setFromQuaternion(Du,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ii.DEFAULT_ORDER="XYZ";var Zr=class{constructor(){this.mask=1}set(t){this.mask=1<<t>>>0}enable(t){this.mask|=1<<t}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t}disable(t){this.mask&=~(1<<t)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return!!(this.mask&1<<t)}},Wf=0,Uu=new k,$n=new qi,_s=new Rt,Xa=new k,Br=new k,Gf=new k,qf=new qi,zu=new k(1,0,0),ku=new k(0,1,0),Fu=new k(0,0,1),Ou={type:"added"},jf={type:"removed"},tr={type:"childadded",child:null},xc={type:"childremoved",child:null},Pi=class a extends Rs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Wf++}),this.uuid=br(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=a.DEFAULT_UP.clone();let t=new k,e=new Ii,i=new qi,s=new k(1,1,1);e._onChange(function(){i.setFromEuler(e,!1)}),i._onChange(function(){e.setFromQuaternion(i,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Rt},normalMatrix:{value:new Ft}}),this.matrix=new Rt,this.matrixWorld=new Rt,this.matrixAutoUpdate=a.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=a.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Zr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return $n.setFromAxisAngle(t,e),this.quaternion.multiply($n),this}rotateOnWorldAxis(t,e){return $n.setFromAxisAngle(t,e),this.quaternion.premultiply($n),this}rotateX(t){return this.rotateOnAxis(zu,t)}rotateY(t){return this.rotateOnAxis(ku,t)}rotateZ(t){return this.rotateOnAxis(Fu,t)}translateOnAxis(t,e){return Uu.copy(t).applyQuaternion(this.quaternion),this.position.add(Uu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(zu,t)}translateY(t){return this.translateOnAxis(ku,t)}translateZ(t){return this.translateOnAxis(Fu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(_s.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?Xa.copy(t):Xa.set(t,e,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Br.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?_s.lookAt(Br,Xa,this.up):_s.lookAt(Xa,Br,this.up),this.quaternion.setFromRotationMatrix(_s),s&&(_s.extractRotation(s.matrixWorld),$n.setFromRotationMatrix(_s),this.quaternion.premultiply($n.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Ou),tr.child=t,this.dispatchEvent(tr),tr.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(jf),xc.child=t,this.dispatchEvent(xc),xc.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),_s.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),_s.multiply(t.parent.matrixWorld)),t.applyMatrix4(_s),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Ou),tr.child=t,this.dispatchEvent(tr),tr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,s=this.children.length;i<s;i++){let n=this.children[i].getObjectByProperty(t,e);if(n!==void 0)return n}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let s=this.children;for(let n=0,r=s.length;n<r;n++)s[n].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Br,t,Gf),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Br,qf,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,s=e.length;i<s;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let n=0,r=s.length;n<r;n++)s[n].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};function n(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON())),this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=n(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let h=0,c=l.length;h<c;h++){let u=l[h];n(t.shapes,u)}else n(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(n(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,h=this.material.length;l<h;l++)o.push(n(t.materials,this.material[l]));s.material=o}else s.material=n(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(n(t.animations,l))}}if(e){let o=r(t.geometries),l=r(t.materials),h=r(t.textures),c=r(t.images),u=r(t.shapes),d=r(t.skeletons),p=r(t.animations),m=r(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),h.length>0&&(i.textures=h),c.length>0&&(i.images=c),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),p.length>0&&(i.animations=p),m.length>0&&(i.nodes=m)}return i.object=s,i;function r(o){let l=[];for(let h in o){let c=o[h];delete c.metadata,l.push(c)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let s=t.children[i];this.add(s.clone())}return this}};Pi.DEFAULT_UP=new k(0,1,0),Pi.DEFAULT_MATRIX_AUTO_UPDATE=!0,Pi.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Gi=new k,bs=new k,yc=new k,Ss=new k,er=new k,ir=new k,Bu=new k,_c=new k,bc=new k,Sc=new k,wc=new se,Mc=new se,Tc=new se,ws=class a{constructor(t=new k,e=new k,i=new k){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,s){s.subVectors(i,e),Gi.subVectors(t,e),s.cross(Gi);let n=s.lengthSq();return n>0?s.multiplyScalar(1/Math.sqrt(n)):s.set(0,0,0)}static getBarycoord(t,e,i,s,n){Gi.subVectors(s,e),bs.subVectors(i,e),yc.subVectors(t,e);let r=Gi.dot(Gi),o=Gi.dot(bs),l=Gi.dot(yc),h=bs.dot(bs),c=bs.dot(yc),u=r*h-o*o;if(u===0)return n.set(0,0,0),null;let d=1/u,p=(h*l-o*c)*d,m=(r*c-o*l)*d;return n.set(1-p-m,m,p)}static containsPoint(t,e,i,s){return this.getBarycoord(t,e,i,s,Ss)!==null&&Ss.x>=0&&Ss.y>=0&&Ss.x+Ss.y<=1}static getInterpolation(t,e,i,s,n,r,o,l){return this.getBarycoord(t,e,i,s,Ss)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(n,Ss.x),l.addScaledVector(r,Ss.y),l.addScaledVector(o,Ss.z),l)}static getInterpolatedAttribute(t,e,i,s,n,r){return wc.setScalar(0),Mc.setScalar(0),Tc.setScalar(0),wc.fromBufferAttribute(t,e),Mc.fromBufferAttribute(t,i),Tc.fromBufferAttribute(t,s),r.setScalar(0),r.addScaledVector(wc,n.x),r.addScaledVector(Mc,n.y),r.addScaledVector(Tc,n.z),r}static isFrontFacing(t,e,i,s){return Gi.subVectors(i,e),bs.subVectors(t,e),Gi.cross(bs).dot(s)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,s){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,i,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Gi.subVectors(this.c,this.b),bs.subVectors(this.a,this.b),.5*Gi.cross(bs).length()}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return a.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return a.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,s,n){return a.getInterpolation(t,this.a,this.b,this.c,e,i,s,n)}containsPoint(t){return a.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return a.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,s=this.b,n=this.c,r,o;er.subVectors(s,i),ir.subVectors(n,i),_c.subVectors(t,i);let l=er.dot(_c),h=ir.dot(_c);if(l<=0&&h<=0)return e.copy(i);bc.subVectors(t,s);let c=er.dot(bc),u=ir.dot(bc);if(c>=0&&u<=c)return e.copy(s);let d=l*u-c*h;if(d<=0&&l>=0&&c<=0)return r=l/(l-c),e.copy(i).addScaledVector(er,r);Sc.subVectors(t,n);let p=er.dot(Sc),m=ir.dot(Sc);if(m>=0&&p<=m)return e.copy(n);let x=p*h-l*m;if(x<=0&&h>=0&&m<=0)return o=h/(h-m),e.copy(i).addScaledVector(ir,o);let f=c*m-p*u;if(f<=0&&u-c>=0&&p-m>=0)return Bu.subVectors(n,s),o=(u-c)/(u-c+(p-m)),e.copy(s).addScaledVector(Bu,o);let y=1/(f+x+d);return r=x*y,o=d*y,e.copy(i).addScaledVector(er,r).addScaledVector(ir,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Gd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ws={h:0,s:0,l:0},Ya={h:0,s:0,l:0};function Ec(a,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?a+6*(t-a)*e:e<.5?t:e<2/3?a+6*(t-a)*(2/3-e):a}var Gt=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=vi){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(255&t)/255,Jt.colorSpaceToWorking(this,e),this}setRGB(t,e,i,s=Jt.workingColorSpace){return this.r=t,this.g=e,this.b=i,Jt.colorSpaceToWorking(this,s),this}setHSL(t,e,i,s=Jt.workingColorSpace){if(t=zf(t,1),e=Wt(e,0,1),i=Wt(i,0,1),e===0)this.r=this.g=this.b=i;else{let n=i<=.5?i*(1+e):i+e-i*e,r=2*i-n;this.r=Ec(r,n,t+1/3),this.g=Ec(r,n,t),this.b=Ec(r,n,t-1/3)}return Jt.colorSpaceToWorking(this,s),this}setStyle(t,e=vi){function i(n){n!==void 0&&parseFloat(n)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let n,r=s[1],o=s[2];switch(r){case"rgb":case"rgba":if(n=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(n[4]),this.setRGB(Math.min(255,parseInt(n[1],10))/255,Math.min(255,parseInt(n[2],10))/255,Math.min(255,parseInt(n[3],10))/255,e);if(n=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(n[4]),this.setRGB(Math.min(100,parseInt(n[1],10))/100,Math.min(100,parseInt(n[2],10))/100,Math.min(100,parseInt(n[3],10))/100,e);break;case"hsl":case"hsla":if(n=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(n[4]),this.setHSL(parseFloat(n[1])/360,parseFloat(n[2])/100,parseFloat(n[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let n=s[1],r=n.length;if(r===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,e);if(r===6)return this.setHex(parseInt(n,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=vi){let i=Gd[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ts(t.r),this.g=Ts(t.g),this.b=Ts(t.b),this}copyLinearToSRGB(t){return this.r=rr(t.r),this.g=rr(t.g),this.b=rr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=vi){return Jt.workingToColorSpace(Ye.copy(this),t),65536*Math.round(Wt(255*Ye.r,0,255))+256*Math.round(Wt(255*Ye.g,0,255))+Math.round(Wt(255*Ye.b,0,255))}getHexString(t=vi){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Jt.workingColorSpace){Jt.workingToColorSpace(Ye.copy(this),e);let i=Ye.r,s=Ye.g,n=Ye.b,r=Math.max(i,s,n),o=Math.min(i,s,n),l,h,c=(o+r)/2;if(o===r)l=0,h=0;else{let u=r-o;switch(h=c<=.5?u/(r+o):u/(2-r-o),r){case i:l=(s-n)/u+(s<n?6:0);break;case s:l=(n-i)/u+2;break;case n:l=(i-s)/u+4}l/=6}return t.h=l,t.s=h,t.l=c,t}getRGB(t,e=Jt.workingColorSpace){return Jt.workingToColorSpace(Ye.copy(this),e),t.r=Ye.r,t.g=Ye.g,t.b=Ye.b,t}getStyle(t=vi){Jt.workingToColorSpace(Ye.copy(this),t);let e=Ye.r,i=Ye.g,s=Ye.b;return t!==vi?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(255*e)},${Math.round(255*i)},${Math.round(255*s)})`}offsetHSL(t,e,i){return this.getHSL(Ws),this.setHSL(Ws.h+t,Ws.s+e,Ws.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Ws),t.getHSL(Ya);let i=lc(Ws.h,Ya.h,e),s=lc(Ws.s,Ya.s,e),n=lc(Ws.l,Ya.l,e);return this.setHSL(i,s,n),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,s=this.b,n=t.elements;return this.r=n[0]*e+n[3]*i+n[6]*s,this.g=n[1]*e+n[4]*i+n[7]*s,this.b=n[2]*e+n[5]*i+n[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ye=new Gt;Gt.NAMES=Gd;var Xf=0,bn=class extends Rs{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Xf++}),this.uuid=br(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Gt(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=xn,this.stencilZFail=xn,this.stencilZPass=xn,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];s!==void 0?s&&s.isColor?s.set(i):s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[e]=i:console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`)}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};function s(n){let r=[];for(let o in n){let l=n[o];delete l.metadata,r.push(l)}return r}if(i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(i.blending=this.blending),this.side!==0&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==204&&(i.blendSrc=this.blendSrc),this.blendDst!==205&&(i.blendDst=this.blendDst),this.blendEquation!==100&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==xn&&(i.stencilFail=this.stencilFail),this.stencilZFail!==xn&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==xn&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData),e){let n=s(t.textures),r=s(t.images);n.length>0&&(i.textures=n),r.length>0&&(i.images=r)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let s=e.length;i=new Array(s);for(let n=0;n!==s;++n)i[n]=e[n].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Jr=class extends bn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Gt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ii,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Ms=Yf();function Yf(){let a=new ArrayBuffer(4),t=new Float32Array(a),e=new Uint32Array(a),i=new Uint32Array(512),s=new Uint32Array(512);for(let l=0;l<256;++l){let h=l-127;h<-27?(i[l]=0,i[256|l]=32768,s[l]=24,s[256|l]=24):h<-14?(i[l]=1024>>-h-14,i[256|l]=1024>>-h-14|32768,s[l]=-h-1,s[256|l]=-h-1):h<=15?(i[l]=h+15<<10,i[256|l]=h+15<<10|32768,s[l]=13,s[256|l]=13):h<128?(i[l]=31744,i[256|l]=64512,s[l]=24,s[256|l]=24):(i[l]=31744,i[256|l]=64512,s[l]=13,s[256|l]=13)}let n=new Uint32Array(2048),r=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let h=l<<13,c=0;for(;!(8388608&h);)h<<=1,c-=8388608;h&=-8388609,c+=947912704,n[l]=h|c}for(let l=1024;l<2048;++l)n[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)r[l]=l<<23;r[31]=1199570944,r[32]=2147483648;for(let l=33;l<63;++l)r[l]=2147483648+(l-32<<23);r[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:t,uint32View:e,baseTable:i,shiftTable:s,mantissaTable:n,exponentTable:r,offsetTable:o}}function Kf(a){Math.abs(a)>65504&&console.warn("THREE.DataUtils.toHalfFloat(): Value out of range."),a=Wt(a,-65504,65504),Ms.floatView[0]=a;let t=Ms.uint32View[0],e=t>>23&511;return Ms.baseTable[e]+((8388607&t)>>Ms.shiftTable[e])}function Zf(a){let t=a>>10;return Ms.uint32View[0]=Ms.mantissaTable[Ms.offsetTable[t]+(1023&a)]+Ms.exponentTable[t],Ms.floatView[0]}var Qr=class{static toHalfFloat(t){return Kf(t)}static fromHalfFloat(t){return Zf(t)}},Ce=new k,Ka=new ct,Jf=0,Qt=class{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Jf++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Fc,this.updateRanges=[],this.gpuType=cs,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let s=0,n=this.itemSize;s<n;s++)this.array[t+s]=e.array[i+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Ka.fromBufferAttribute(this,e),Ka.applyMatrix3(t),this.setXY(e,Ka.x,Ka.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)Ce.fromBufferAttribute(this,e),Ce.applyMatrix3(t),this.setXYZ(e,Ce.x,Ce.y,Ce.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)Ce.fromBufferAttribute(this,e),Ce.applyMatrix4(t),this.setXYZ(e,Ce.x,Ce.y,Ce.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ce.fromBufferAttribute(this,e),Ce.applyNormalMatrix(t),this.setXYZ(e,Ce.x,Ce.y,Ce.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ce.fromBufferAttribute(this,e),Ce.transformDirection(t),this.setXYZ(e,Ce.x,Ce.y,Ce.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=kr(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=ai(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=kr(e,this.array)),e}setX(t,e){return this.normalized&&(e=ai(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=kr(e,this.array)),e}setY(t,e){return this.normalized&&(e=ai(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=kr(e,this.array)),e}setZ(t,e){return this.normalized&&(e=ai(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=kr(e,this.array)),e}setW(t,e){return this.normalized&&(e=ai(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=ai(e,this.array),i=ai(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,s){return t*=this.itemSize,this.normalized&&(e=ai(e,this.array),i=ai(i,this.array),s=ai(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this}setXYZW(t,e,i,s,n){return t*=this.itemSize,this.normalized&&(e=ai(e,this.array),i=ai(i,this.array),s=ai(s,this.array),n=ai(n,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=s,this.array[t+3]=n,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Fc&&(t.usage=this.usage),t}};var $r=class extends Qt{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var ta=class extends Qt{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var Ct=class extends Qt{constructor(t,e,i){super(new Float32Array(t),e,i)}},Qf=0,Ci=new Rt,Ac=new Pi,sr=new k,gi=new ji,Hr=new ji,ke=new k,Nt=class a extends Rs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Qf++}),this.uuid=br(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Ch(t)?ta:$r)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let n=new Ft().getNormalMatrix(t);i.applyNormalMatrix(n),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Ci.makeRotationFromQuaternion(t),this.applyMatrix4(Ci),this}rotateX(t){return Ci.makeRotationX(t),this.applyMatrix4(Ci),this}rotateY(t){return Ci.makeRotationY(t),this.applyMatrix4(Ci),this}rotateZ(t){return Ci.makeRotationZ(t),this.applyMatrix4(Ci),this}translate(t,e,i){return Ci.makeTranslation(t,e,i),this.applyMatrix4(Ci),this}scale(t,e,i){return Ci.makeScale(t,e,i),this.applyMatrix4(Ci),this}lookAt(t){return Ac.lookAt(t),Ac.updateMatrix(),this.applyMatrix4(Ac.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(sr).negate(),this.translate(sr.x,sr.y,sr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let s=0,n=t.length;s<n;s++){let r=t[s];i.push(r.x,r.y,r.z||0)}this.setAttribute("position",new Ct(i,3))}else{let i=Math.min(t.length,e.count);for(let s=0;s<i;s++){let n=t[s];e.setXYZ(s,n.x,n.y,n.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ji);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute)return console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),void this.boundingBox.set(new k(-1/0,-1/0,-1/0),new k(1/0,1/0,1/0));if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,s=e.length;i<s;i++){let n=e[i];gi.setFromBufferAttribute(n),this.morphTargetsRelative?(ke.addVectors(this.boundingBox.min,gi.min),this.boundingBox.expandByPoint(ke),ke.addVectors(this.boundingBox.max,gi.max),this.boundingBox.expandByPoint(ke)):(this.boundingBox.expandByPoint(gi.min),this.boundingBox.expandByPoint(gi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ci);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute)return console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),void this.boundingSphere.set(new k,1/0);if(t){let i=this.boundingSphere.center;if(gi.setFromBufferAttribute(t),e)for(let n=0,r=e.length;n<r;n++){let o=e[n];Hr.setFromBufferAttribute(o),this.morphTargetsRelative?(ke.addVectors(gi.min,Hr.min),gi.expandByPoint(ke),ke.addVectors(gi.max,Hr.max),gi.expandByPoint(ke)):(gi.expandByPoint(Hr.min),gi.expandByPoint(Hr.max))}gi.getCenter(i);let s=0;for(let n=0,r=t.count;n<r;n++)ke.fromBufferAttribute(t,n),s=Math.max(s,i.distanceToSquared(ke));if(e)for(let n=0,r=e.length;n<r;n++){let o=e[n],l=this.morphTargetsRelative;for(let h=0,c=o.count;h<c;h++)ke.fromBufferAttribute(o,h),l&&(sr.fromBufferAttribute(t,h),ke.add(sr)),s=Math.max(s,i.distanceToSquared(ke))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0)return void console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");let i=e.position,s=e.normal,n=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Qt(new Float32Array(4*i.count),4));let r=this.getAttribute("tangent"),o=[],l=[];for(let _=0;_<i.count;_++)o[_]=new k,l[_]=new k;let h=new k,c=new k,u=new k,d=new ct,p=new ct,m=new ct,x=new k,f=new k;function y(_,w,T){h.fromBufferAttribute(i,_),c.fromBufferAttribute(i,w),u.fromBufferAttribute(i,T),d.fromBufferAttribute(n,_),p.fromBufferAttribute(n,w),m.fromBufferAttribute(n,T),c.sub(h),u.sub(h),p.sub(d),m.sub(d);let A=1/(p.x*m.y-m.x*p.y);isFinite(A)&&(x.copy(c).multiplyScalar(m.y).addScaledVector(u,-p.y).multiplyScalar(A),f.copy(u).multiplyScalar(p.x).addScaledVector(c,-m.x).multiplyScalar(A),o[_].add(x),o[w].add(x),o[T].add(x),l[_].add(f),l[w].add(f),l[T].add(f))}let v=this.groups;v.length===0&&(v=[{start:0,count:t.count}]);for(let _=0,w=v.length;_<w;++_){let T=v[_],A=T.start;for(let R=A,N=A+T.count;R<N;R+=3)y(t.getX(R+0),t.getX(R+1),t.getX(R+2))}let g=new k,b=new k,M=new k,S=new k;function E(_){M.fromBufferAttribute(s,_),S.copy(M);let w=o[_];g.copy(w),g.sub(M.multiplyScalar(M.dot(w))).normalize(),b.crossVectors(S,w);let T=b.dot(l[_])<0?-1:1;r.setXYZW(_,g.x,g.y,g.z,T)}for(let _=0,w=v.length;_<w;++_){let T=v[_],A=T.start;for(let R=A,N=A+T.count;R<N;R+=3)E(t.getX(R+0)),E(t.getX(R+1)),E(t.getX(R+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new Qt(new Float32Array(3*e.count),3),this.setAttribute("normal",i);else for(let d=0,p=i.count;d<p;d++)i.setXYZ(d,0,0,0);let s=new k,n=new k,r=new k,o=new k,l=new k,h=new k,c=new k,u=new k;if(t)for(let d=0,p=t.count;d<p;d+=3){let m=t.getX(d+0),x=t.getX(d+1),f=t.getX(d+2);s.fromBufferAttribute(e,m),n.fromBufferAttribute(e,x),r.fromBufferAttribute(e,f),c.subVectors(r,n),u.subVectors(s,n),c.cross(u),o.fromBufferAttribute(i,m),l.fromBufferAttribute(i,x),h.fromBufferAttribute(i,f),o.add(c),l.add(c),h.add(c),i.setXYZ(m,o.x,o.y,o.z),i.setXYZ(x,l.x,l.y,l.z),i.setXYZ(f,h.x,h.y,h.z)}else for(let d=0,p=e.count;d<p;d+=3)s.fromBufferAttribute(e,d+0),n.fromBufferAttribute(e,d+1),r.fromBufferAttribute(e,d+2),c.subVectors(r,n),u.subVectors(s,n),c.cross(u),i.setXYZ(d+0,c.x,c.y,c.z),i.setXYZ(d+1,c.x,c.y,c.z),i.setXYZ(d+2,c.x,c.y,c.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)ke.fromBufferAttribute(t,e),ke.normalize(),t.setXYZ(e,ke.x,ke.y,ke.z)}toNonIndexed(){function t(o,l){let h=o.array,c=o.itemSize,u=o.normalized,d=new h.constructor(l.length*c),p=0,m=0;for(let x=0,f=l.length;x<f;x++){p=o.isInterleavedBufferAttribute?l[x]*o.data.stride+o.offset:l[x]*c;for(let y=0;y<c;y++)d[m++]=h[p++]}return new Qt(d,c,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new a,i=this.index.array,s=this.attributes;for(let o in s){let l=t(s[o],i);e.setAttribute(o,l)}let n=this.morphAttributes;for(let o in n){let l=[],h=n[o];for(let c=0,u=h.length;c<u;c++){let d=t(h[c],i);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let r=this.groups;for(let o=0,l=r.length;o<l;o++){let h=r[o];e.addGroup(h.start,h.count,h.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let h in l)l[h]!==void 0&&(t[h]=l[h]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let h=i[l];t.data.attributes[l]=h.toJSON(t.data)}let s={},n=!1;for(let l in this.morphAttributes){let h=this.morphAttributes[l],c=[];for(let u=0,d=h.length;u<d;u++){let p=h[u];c.push(p.toJSON(t.data))}c.length>0&&(s[l]=c,n=!0)}n&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let r=this.groups;r.length>0&&(t.data.groups=JSON.parse(JSON.stringify(r)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let s=t.attributes;for(let h in s){let c=s[h];this.setAttribute(h,c.clone(e))}let n=t.morphAttributes;for(let h in n){let c=[],u=n[h];for(let d=0,p=u.length;d<p;d++)c.push(u[d].clone(e));this.morphAttributes[h]=c}this.morphTargetsRelative=t.morphTargetsRelative;let r=t.groups;for(let h=0,c=r.length;h<c;h++){let u=r[h];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Hu=new Rt,gn=new _n,Za=new ci,Vu=new k,Ja=new k,Qa=new k,$a=new k,Rc=new k,to=new k,Wu=new k,eo=new k,At=class extends Pi{constructor(t=new Nt,e=new Jr){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,e=Object.keys(t);if(e.length>0){let i=t[e[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,n=i.length;s<n;s++){let r=i[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[r]=s}}}}getVertexPosition(t,e){let i=this.geometry,s=i.attributes.position,n=i.morphAttributes.position,r=i.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(n&&o){to.set(0,0,0);for(let l=0,h=n.length;l<h;l++){let c=o[l],u=n[l];c!==0&&(Rc.fromBufferAttribute(u,t),r?to.addScaledVector(Rc,c):to.addScaledVector(Rc.sub(e),c))}e.add(to)}return e}raycast(t,e){let i=this.geometry,s=this.material,n=this.matrixWorld;if(s!==void 0){if(i.boundingSphere===null&&i.computeBoundingSphere(),Za.copy(i.boundingSphere),Za.applyMatrix4(n),gn.copy(t.ray).recast(t.near),Za.containsPoint(gn.origin)===!1&&(gn.intersectSphere(Za,Vu)===null||gn.origin.distanceToSquared(Vu)>(t.far-t.near)**2))return;Hu.copy(n).invert(),gn.copy(t.ray).applyMatrix4(Hu),i.boundingBox!==null&&gn.intersectsBox(i.boundingBox)===!1||this._computeIntersections(t,e,gn)}}_computeIntersections(t,e,i){let s,n=this.geometry,r=this.material,o=n.index,l=n.attributes.position,h=n.attributes.uv,c=n.attributes.uv1,u=n.attributes.normal,d=n.groups,p=n.drawRange;if(o!==null)if(Array.isArray(r))for(let m=0,x=d.length;m<x;m++){let f=d[m],y=r[f.materialIndex];for(let v=Math.max(f.start,p.start),g=Math.min(o.count,Math.min(f.start+f.count,p.start+p.count));v<g;v+=3)s=io(this,y,t,i,h,c,u,o.getX(v),o.getX(v+1),o.getX(v+2)),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=f.materialIndex,e.push(s))}else for(let m=Math.max(0,p.start),x=Math.min(o.count,p.start+p.count);m<x;m+=3)s=io(this,r,t,i,h,c,u,o.getX(m),o.getX(m+1),o.getX(m+2)),s&&(s.faceIndex=Math.floor(m/3),e.push(s));else if(l!==void 0)if(Array.isArray(r))for(let m=0,x=d.length;m<x;m++){let f=d[m],y=r[f.materialIndex];for(let v=Math.max(f.start,p.start),g=Math.min(l.count,Math.min(f.start+f.count,p.start+p.count));v<g;v+=3)s=io(this,y,t,i,h,c,u,v,v+1,v+2),s&&(s.faceIndex=Math.floor(v/3),s.face.materialIndex=f.materialIndex,e.push(s))}else for(let m=Math.max(0,p.start),x=Math.min(l.count,p.start+p.count);m<x;m+=3)s=io(this,r,t,i,h,c,u,m,m+1,m+2),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}};function io(a,t,e,i,s,n,r,o,l,h){a.getVertexPosition(o,Ja),a.getVertexPosition(l,Qa),a.getVertexPosition(h,$a);let c=(function(u,d,p,m,x,f,y,v){let g;if(g=d.side===1?m.intersectTriangle(y,f,x,!0,v):m.intersectTriangle(x,f,y,d.side===0,v),g===null)return null;eo.copy(v),eo.applyMatrix4(u.matrixWorld);let b=p.ray.origin.distanceTo(eo);return b<p.near||b>p.far?null:{distance:b,point:eo.clone(),object:u}})(a,t,e,i,Ja,Qa,$a,Wu);if(c){let u=new k;ws.getBarycoord(Wu,Ja,Qa,$a,u),s&&(c.uv=ws.getInterpolatedAttribute(s,o,l,h,u,new ct)),n&&(c.uv1=ws.getInterpolatedAttribute(n,o,l,h,u,new ct)),r&&(c.normal=ws.getInterpolatedAttribute(r,o,l,h,u,new k),c.normal.dot(i.direction)>0&&c.normal.multiplyScalar(-1));let d={a:o,b:l,c:h,normal:new k,materialIndex:0};ws.getNormal(Ja,Qa,$a,d.normal),c.face=d,c.barycoord=u}return c}var Sn=class a extends Nt{constructor(t=1,e=1,i=1,s=1,n=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:s,heightSegments:n,depthSegments:r};let o=this;s=Math.floor(s),n=Math.floor(n),r=Math.floor(r);let l=[],h=[],c=[],u=[],d=0,p=0;function m(x,f,y,v,g,b,M,S,E,_,w){let T=b/E,A=M/_,R=b/2,N=M/2,P=S/2,D=E+1,U=_+1,V=0,Y=0,it=new k;for(let O=0;O<U;O++){let K=O*A-N;for(let J=0;J<D;J++){let Z=J*T-R;it[x]=Z*v,it[f]=K*g,it[y]=P,h.push(it.x,it.y,it.z),it[x]=0,it[f]=0,it[y]=S>0?1:-1,c.push(it.x,it.y,it.z),u.push(J/E),u.push(1-O/_),V+=1}}for(let O=0;O<_;O++)for(let K=0;K<E;K++){let J=d+K+D*O,Z=d+K+D*(O+1),W=d+(K+1)+D*(O+1),G=d+(K+1)+D*O;l.push(J,Z,G),l.push(Z,W,G),Y+=6}o.addGroup(p,Y,w),p+=Y,d+=V}m("z","y","x",-1,-1,i,e,t,r,n,0),m("z","y","x",1,-1,i,e,-t,r,n,1),m("x","z","y",1,1,t,i,e,s,r,2),m("x","z","y",1,-1,t,i,-e,s,r,3),m("x","y","z",1,-1,t,e,i,s,n,4),m("x","y","z",-1,-1,t,e,-i,s,n,5),this.setIndex(l),this.setAttribute("position",new Ct(h,3)),this.setAttribute("normal",new Ct(c,3)),this.setAttribute("uv",new Ct(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function In(a){let t={};for(let e in a){t[e]={};for(let i in a[e]){let s=a[e][i];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=s.clone():Array.isArray(s)?t[e][i]=s.slice():t[e][i]=s}}return t}function Ke(a){let t={};for(let e=0;e<a.length;e++){let i=In(a[e]);for(let s in i)t[s]=i[s]}return t}function Ph(a){let t=a.getRenderTarget();return t===null?a.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Jt.workingColorSpace}var qd={clone:In,merge:Ke},Li=class extends bn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,this.fragmentShader=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=In(t.uniforms),this.uniformsGroups=(function(e){let i=[];for(let s=0;s<e.length;s++)i.push(e[s].clone());return i})(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let n=this.uniforms[s].value;n&&n.isTexture?e.uniforms[s]={type:"t",value:n.toJSON(t).uuid}:n&&n.isColor?e.uniforms[s]={type:"c",value:n.getHex()}:n&&n.isVector2?e.uniforms[s]={type:"v2",value:n.toArray()}:n&&n.isVector3?e.uniforms[s]={type:"v3",value:n.toArray()}:n&&n.isVector4?e.uniforms[s]={type:"v4",value:n.toArray()}:n&&n.isMatrix3?e.uniforms[s]={type:"m3",value:n.toArray()}:n&&n.isMatrix4?e.uniforms[s]={type:"m4",value:n.toArray()}:e.uniforms[s]={value:n}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}},Xs=class extends Pi{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Rt,this.projectionMatrix=new Rt,this.projectionMatrixInverse=new Rt,this.coordinateSystem=As,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Gs=new k,Gu=new ct,qu=new ct,He=class extends Xs{constructor(t=50,e=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=2*go*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(.5*po*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return 2*go*Math.atan(Math.tan(.5*po*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){Gs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Gs.x,Gs.y).multiplyScalar(-t/Gs.z),Gs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Gs.x,Gs.y).multiplyScalar(-t/Gs.z)}getViewSize(t,e){return this.getViewBounds(t,Gu,qu),e.subVectors(qu,Gu)}setViewOffset(t,e,i,s,n,r){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=n,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(.5*po*this.fov)/this.zoom,i=2*e,s=this.aspect*i,n=-.5*s,r=this.view;if(this.view!==null&&this.view.enabled){let l=r.fullWidth,h=r.fullHeight;n+=r.offsetX*s/l,e-=r.offsetY*i/h,s*=r.width/l,i*=r.height/h}let o=this.filmOffset;o!==0&&(n+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(n,n+s,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},nr=-90,_o=class extends Pi{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new He(nr,1,t,e);s.layers=this.layers,this.add(s);let n=new He(nr,1,t,e);n.layers=this.layers,this.add(n);let r=new He(nr,1,t,e);r.layers=this.layers,this.add(r);let o=new He(nr,1,t,e);o.layers=this.layers,this.add(o);let l=new He(nr,1,t,e);l.layers=this.layers,this.add(l);let h=new He(nr,1,t,e);h.layers=this.layers,this.add(h)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,s,n,r,o,l]=e;for(let h of e)this.remove(h);if(t===As)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),n.up.set(0,0,-1),n.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else{if(t!==Xr)throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),n.up.set(0,0,1),n.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1)}for(let h of e)this.add(h),h.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[n,r,o,l,h,c]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let x=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,s),t.render(e,n),t.setRenderTarget(i,1,s),t.render(e,r),t.setRenderTarget(i,2,s),t.render(e,o),t.setRenderTarget(i,3,s),t.render(e,l),t.setRenderTarget(i,4,s),t.render(e,h),i.texture.generateMipmaps=x,t.setRenderTarget(i,5,s),t.render(e,c),t.setRenderTarget(u,d,p),t.xr.enabled=m,i.texture.needsPMREMUpdate=!0}},ea=class extends oi{constructor(t=[],e=301,i,s,n,r,o,l,h,c){super(t,e,i,s,n,r,o,l,h,c),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},bo=class extends li{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},s=[i,i,i,i,i,i];this.texture=new ea(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Sn(5,5,5),n=new Li({name:"CubemapFromEquirect",uniforms:In(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:1,blending:0});n.uniforms.tEquirect.value=e;let r=new At(s,n),o=e.minFilter;return e.minFilter===Ni&&(e.minFilter=Le),new _o(1,10,this).update(t,r),e.minFilter=o,r.geometry.dispose(),r.material.dispose(),this}clear(t,e=!0,i=!0,s=!0){let n=t.getRenderTarget();for(let r=0;r<6;r++)t.setRenderTarget(this,r),t.clear(e,i,s);t.setRenderTarget(n)}},yn=class extends Pi{constructor(){super(),this.isGroup=!0,this.type="Group"}},$f={type:"move"},hr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new yn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new yn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new k,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new k),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new yn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new k,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new k),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let s=null,n=null,r=null,o=this._targetRay,l=this._grip,h=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(h&&t.hand){r=!0;for(let x of t.hand.values()){let f=e.getJointPose(x,i),y=this._getHandJoint(h,x);f!==null&&(y.matrix.fromArray(f.transform.matrix),y.matrix.decompose(y.position,y.rotation,y.scale),y.matrixWorldNeedsUpdate=!0,y.jointRadius=f.radius),y.visible=f!==null}let c=h.joints["index-finger-tip"],u=h.joints["thumb-tip"],d=c.position.distanceTo(u.position),p=.02,m=.005;h.inputState.pinching&&d>p+m?(h.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!h.inputState.pinching&&d<=p-m&&(h.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(n=e.getPose(t.gripSpace,i),n!==null&&(l.matrix.fromArray(n.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,n.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(n.linearVelocity)):l.hasLinearVelocity=!1,n.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(n.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,i),s===null&&n!==null&&(s=n),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent($f)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=n!==null),h!==null&&(h.visible=r!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new yn;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}};var os=class extends Pi{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ii,this.environmentIntensity=1,this.environmentRotation=new Ii,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var Og=new k;var Bg=new k,Hg=new k,Vg=new k,Wg=new ct,Gg=new ct,qg=new Rt,jg=new k,Xg=new k,Yg=new k,Kg=new ct,Zg=new ct,Jg=new ct;var Qg=new k,$g=new k;var tv=new k,ev=new se,iv=new se,sv=new k,nv=new Rt,rv=new k,av=new ci,ov=new Rt,lv=new _n;var Xi=class extends oi{constructor(t=null,e=1,i=1,s,n,r,o,l,h=1003,c=1003,u,d){super(null,r,o,l,h,c,s,n,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},cv=new Rt,hv=new Rt;var hi=class extends Qt{constructor(t,e,i,s=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},uv=new Rt,dv=new Rt;var pv=new ji,fv=new Rt,mv=new At,gv=new ci;var Cc=new k,tm=new k,em=new Ft,rs=class{constructor(t=new k(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,s){return this.normal.set(t,e,i),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let s=Cc.subVectors(i,e).cross(tm.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let i=t.delta(Cc),s=this.normal.dot(i);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let n=-(t.start.dot(this.normal)+this.constant)/s;return n<0||n>1?null:e.copy(t.start).addScaledVector(i,n)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||em.getNormalMatrix(t),s=this.coplanarPoint(Cc).applyMatrix4(t),n=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(n),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},vn=new ci,im=new ct(.5,.5),so=new k,wn=class{constructor(t=new rs,e=new rs,i=new rs,s=new rs,n=new rs,r=new rs){this.planes=[t,e,i,s,n,r]}set(t,e,i,s,n,r){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(s),o[4].copy(n),o[5].copy(r),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=2e3,i=!1){let s=this.planes,n=t.elements,r=n[0],o=n[1],l=n[2],h=n[3],c=n[4],u=n[5],d=n[6],p=n[7],m=n[8],x=n[9],f=n[10],y=n[11],v=n[12],g=n[13],b=n[14],M=n[15];if(s[0].setComponents(h-r,p-c,y-m,M-v).normalize(),s[1].setComponents(h+r,p+c,y+m,M+v).normalize(),s[2].setComponents(h+o,p+u,y+x,M+g).normalize(),s[3].setComponents(h-o,p-u,y-x,M-g).normalize(),i)s[4].setComponents(l,d,f,b).normalize(),s[5].setComponents(h-l,p-d,y-f,M-b).normalize();else if(s[4].setComponents(h-l,p-d,y-f,M-b).normalize(),e===As)s[5].setComponents(h+l,p+d,y+f,M+b).normalize();else{if(e!==Xr)throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);s[5].setComponents(l,d,f,b).normalize()}return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),vn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),vn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(vn)}intersectsSprite(t){vn.center.set(0,0,0);let e=im.distanceTo(t.center);return vn.radius=.7071067811865476+e,vn.applyMatrix4(t.matrixWorld),this.intersectsSphere(vn)}intersectsSphere(t){let e=this.planes,i=t.center,s=-t.radius;for(let n=0;n<6;n++)if(e[n].distanceToPoint(i)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let s=e[i];if(so.x=s.normal.x>0?t.max.x:t.min.x,so.y=s.normal.y>0?t.max.y:t.min.y,so.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(so)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},ss=new Rt,ns=new wn,So=class a{constructor(){this.coordinateSystem=As}intersectsObject(t,e){if(!e.isArrayCamera||e.cameras.length===0)return!1;for(let i=0;i<e.cameras.length;i++){let s=e.cameras[i];if(ss.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),ns.setFromProjectionMatrix(ss,s.coordinateSystem,s.reversedDepth),ns.intersectsObject(t))return!0}return!1}intersectsSprite(t,e){if(!e||!e.cameras||e.cameras.length===0)return!1;for(let i=0;i<e.cameras.length;i++){let s=e.cameras[i];if(ss.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),ns.setFromProjectionMatrix(ss,s.coordinateSystem,s.reversedDepth),ns.intersectsSprite(t))return!0}return!1}intersectsSphere(t,e){if(!e||!e.cameras||e.cameras.length===0)return!1;for(let i=0;i<e.cameras.length;i++){let s=e.cameras[i];if(ss.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),ns.setFromProjectionMatrix(ss,s.coordinateSystem,s.reversedDepth),ns.intersectsSphere(t))return!0}return!1}intersectsBox(t,e){if(!e||!e.cameras||e.cameras.length===0)return!1;for(let i=0;i<e.cameras.length;i++){let s=e.cameras[i];if(ss.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),ns.setFromProjectionMatrix(ss,s.coordinateSystem,s.reversedDepth),ns.intersectsBox(t))return!0}return!1}containsPoint(t,e){if(!e||!e.cameras||e.cameras.length===0)return!1;for(let i=0;i<e.cameras.length;i++){let s=e.cameras[i];if(ss.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),ns.setFromProjectionMatrix(ss,s.coordinateSystem,s.reversedDepth),ns.containsPoint(t))return!0}return!1}clone(){return new a}};var Oc=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(t,e,i,s){let n=this.pool,r=this.list;this.index>=n.length&&n.push({start:-1,count:-1,z:-1,index:-1});let o=n[this.index];r.push(o),this.index++,o.start=t,o.count=e,o.z=i,o.index=s}reset(){this.list.length=0,this.index=0}},vv=new Rt,xv=new Gt(1,1,1),yv=new wn,_v=new So,bv=new ji,Sv=new ci,wv=new k,Mv=new k,Tv=new k,Ev=new Oc,Av=new At;var Rv=new k,Cv=new k,Pv=new Rt,Iv=new _n,Lv=new ci,Nv=new k,Dv=new k;var Uv=new k,zv=new k;var kv=new Rt,Fv=new _n,Ov=new ci,Bv=new k;var Mn=class extends oi{constructor(t,e,i=1014,s,n,r,o=1003,l=1003,h,c=1026,u=1){if(c!==ya&&c!==1027)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");super({width:t,height:e,depth:u},s,n,r,o,l,c,i,h),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new cr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},ia=class extends oi{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},wo=class a extends Nt{constructor(t=1,e=1,i=4,s=8,n=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:i,radialSegments:s,heightSegments:n},e=Math.max(0,e),i=Math.max(1,Math.floor(i)),s=Math.max(3,Math.floor(s)),n=Math.max(1,Math.floor(n));let r=[],o=[],l=[],h=[],c=e/2,u=Math.PI/2*t,d=e,p=2*u+d,m=2*i+n,x=s+1,f=new k,y=new k;for(let v=0;v<=m;v++){let g=0,b=0,M=0,S=0;if(v<=i){let w=v/i,T=w*Math.PI/2;b=-c-t*Math.cos(T),M=t*Math.sin(T),S=-t*Math.cos(T),g=w*u}else if(v<=i+n){let w=(v-i)/n;b=w*e-c,M=t,S=0,g=u+w*d}else{let w=(v-i-n)/i,T=w*Math.PI/2;b=c+t*Math.sin(T),M=t*Math.cos(T),S=t*Math.sin(T),g=u+d+w*u}let E=Math.max(0,Math.min(1,g/p)),_=0;v===0?_=.5/s:v===m&&(_=-.5/s);for(let w=0;w<=s;w++){let T=w/s,A=T*Math.PI*2,R=Math.sin(A),N=Math.cos(A);y.x=-M*N,y.y=b,y.z=M*R,o.push(y.x,y.y,y.z),f.set(-M*N,S,M*R),f.normalize(),l.push(f.x,f.y,f.z),h.push(T+_,E)}if(v>0){let w=(v-1)*x;for(let T=0;T<s;T++){let A=w+T,R=w+T+1,N=v*x+T,P=v*x+T+1;r.push(A,R,N),r.push(R,P,N)}}}this.setIndex(r),this.setAttribute("position",new Ct(o,3)),this.setAttribute("normal",new Ct(l,3)),this.setAttribute("uv",new Ct(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},ur=class a extends Nt{constructor(t=1,e=32,i=0,s=2*Math.PI){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:s},e=Math.max(3,e);let n=[],r=[],o=[],l=[],h=new k,c=new ct;r.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=e;u++,d+=3){let p=i+u/e*s;h.x=t*Math.cos(p),h.y=t*Math.sin(p),r.push(h.x,h.y,h.z),o.push(0,0,1),c.x=(r[d]/t+1)/2,c.y=(r[d+1]/t+1)/2,l.push(c.x,c.y)}for(let u=1;u<=e;u++)n.push(u,u+1,0);this.setIndex(n),this.setAttribute("position",new Ct(r,3)),this.setAttribute("normal",new Ct(o,3)),this.setAttribute("uv",new Ct(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.radius,t.segments,t.thetaStart,t.thetaLength)}},sa=class a extends Nt{constructor(t=1,e=1,i=1,s=32,n=1,r=!1,o=0,l=2*Math.PI){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:s,heightSegments:n,openEnded:r,thetaStart:o,thetaLength:l};let h=this;s=Math.floor(s),n=Math.floor(n);let c=[],u=[],d=[],p=[],m=0,x=[],f=i/2,y=0;function v(g){let b=m,M=new ct,S=new k,E=0,_=g===!0?t:e,w=g===!0?1:-1;for(let A=1;A<=s;A++)u.push(0,f*w,0),d.push(0,w,0),p.push(.5,.5),m++;let T=m;for(let A=0;A<=s;A++){let R=A/s*l+o,N=Math.cos(R),P=Math.sin(R);S.x=_*P,S.y=f*w,S.z=_*N,u.push(S.x,S.y,S.z),d.push(0,w,0),M.x=.5*N+.5,M.y=.5*P*w+.5,p.push(M.x,M.y),m++}for(let A=0;A<s;A++){let R=b+A,N=T+A;g===!0?c.push(N,N+1,R):c.push(N+1,N,R),E+=3}h.addGroup(y,E,g===!0?1:2),y+=E}(function(){let g=new k,b=new k,M=0,S=(e-t)/i;for(let E=0;E<=n;E++){let _=[],w=E/n,T=w*(e-t)+t;for(let A=0;A<=s;A++){let R=A/s,N=R*l+o,P=Math.sin(N),D=Math.cos(N);b.x=T*P,b.y=-w*i+f,b.z=T*D,u.push(b.x,b.y,b.z),g.set(P,S,D).normalize(),d.push(g.x,g.y,g.z),p.push(R,1-w),_.push(m++)}x.push(_)}for(let E=0;E<s;E++)for(let _=0;_<n;_++){let w=x[_][E],T=x[_+1][E],A=x[_+1][E+1],R=x[_][E+1];(t>0||_!==0)&&(c.push(w,T,R),M+=3),(e>0||_!==n-1)&&(c.push(T,A,R),M+=3)}h.addGroup(y,M,0),y+=M})(),r===!1&&(t>0&&v(!0),e>0&&v(!1)),this.setIndex(c),this.setAttribute("position",new Ct(u,3)),this.setAttribute("normal",new Ct(d,3)),this.setAttribute("uv",new Ct(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Mo=class a extends sa{constructor(t=1,e=1,i=32,s=1,n=!1,r=0,o=2*Math.PI){super(0,t,e,i,s,n,r,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:s,openEnded:n,thetaStart:r,thetaLength:o}}static fromJSON(t){return new a(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ys=class a extends Nt{constructor(t=[],e=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:s};let n=[],r=[];function o(p,m,x,f){let y=f+1,v=[];for(let g=0;g<=y;g++){v[g]=[];let b=p.clone().lerp(x,g/y),M=m.clone().lerp(x,g/y),S=y-g;for(let E=0;E<=S;E++)v[g][E]=E===0&&g===y?b:b.clone().lerp(M,E/S)}for(let g=0;g<y;g++)for(let b=0;b<2*(y-g)-1;b++){let M=Math.floor(b/2);b%2==0?(l(v[g][M+1]),l(v[g+1][M]),l(v[g][M])):(l(v[g][M+1]),l(v[g+1][M+1]),l(v[g+1][M]))}}function l(p){n.push(p.x,p.y,p.z)}function h(p,m){let x=3*p;m.x=t[x+0],m.y=t[x+1],m.z=t[x+2]}function c(p,m,x,f){f<0&&p.x===1&&(r[m]=p.x-1),x.x===0&&x.z===0&&(r[m]=f/2/Math.PI+.5)}function u(p){return Math.atan2(p.z,-p.x)}function d(p){return Math.atan2(-p.y,Math.sqrt(p.x*p.x+p.z*p.z))}(function(p){let m=new k,x=new k,f=new k;for(let y=0;y<e.length;y+=3)h(e[y+0],m),h(e[y+1],x),h(e[y+2],f),o(m,x,f,p)})(s),(function(p){let m=new k;for(let x=0;x<n.length;x+=3)m.x=n[x+0],m.y=n[x+1],m.z=n[x+2],m.normalize().multiplyScalar(p),n[x+0]=m.x,n[x+1]=m.y,n[x+2]=m.z})(i),(function(){let p=new k;for(let m=0;m<n.length;m+=3){p.x=n[m+0],p.y=n[m+1],p.z=n[m+2];let x=u(p)/2/Math.PI+.5,f=d(p)/Math.PI+.5;r.push(x,1-f)}(function(){let m=new k,x=new k,f=new k,y=new k,v=new ct,g=new ct,b=new ct;for(let M=0,S=0;M<n.length;M+=9,S+=6){m.set(n[M+0],n[M+1],n[M+2]),x.set(n[M+3],n[M+4],n[M+5]),f.set(n[M+6],n[M+7],n[M+8]),v.set(r[S+0],r[S+1]),g.set(r[S+2],r[S+3]),b.set(r[S+4],r[S+5]),y.copy(m).add(x).add(f).divideScalar(3);let E=u(y);c(v,S+0,m,E),c(g,S+2,x,E),c(b,S+4,f,E)}})(),(function(){for(let m=0;m<r.length;m+=6){let x=r[m+0],f=r[m+2],y=r[m+4],v=Math.max(x,f,y),g=Math.min(x,f,y);v>.9&&g<.1&&(x<.2&&(r[m+0]+=1),f<.2&&(r[m+2]+=1),y<.2&&(r[m+4]+=1))}})()})(),this.setAttribute("position",new Ct(n,3)),this.setAttribute("normal",new Ct(n.slice(),3)),this.setAttribute("uv",new Ct(r,2)),s===0?this.computeVertexNormals():this.normalizeNormals()}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.vertices,t.indices,t.radius,t.details)}},To=class a extends Ys{constructor(t=1,e=0){let i=(1+Math.sqrt(5))/2,s=1/i;super([-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-s,-i,0,-s,i,0,s,-i,0,s,i,-s,-i,0,-s,i,0,s,-i,0,s,i,0,-i,0,-s,i,0,-s,-i,0,s,i,0,s],[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9],t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new a(t.radius,t.detail)}},no=new k,ro=new k,Pc=new k,ao=new ws,Eo=class extends Nt{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){let s=Math.pow(10,4),n=Math.cos(po*e),r=t.getIndex(),o=t.getAttribute("position"),l=r?r.count:o.count,h=[0,0,0],c=["a","b","c"],u=new Array(3),d={},p=[];for(let m=0;m<l;m+=3){r?(h[0]=r.getX(m),h[1]=r.getX(m+1),h[2]=r.getX(m+2)):(h[0]=m,h[1]=m+1,h[2]=m+2);let{a:x,b:f,c:y}=ao;if(x.fromBufferAttribute(o,h[0]),f.fromBufferAttribute(o,h[1]),y.fromBufferAttribute(o,h[2]),ao.getNormal(Pc),u[0]=`${Math.round(x.x*s)},${Math.round(x.y*s)},${Math.round(x.z*s)}`,u[1]=`${Math.round(f.x*s)},${Math.round(f.y*s)},${Math.round(f.z*s)}`,u[2]=`${Math.round(y.x*s)},${Math.round(y.y*s)},${Math.round(y.z*s)}`,u[0]!==u[1]&&u[1]!==u[2]&&u[2]!==u[0])for(let v=0;v<3;v++){let g=(v+1)%3,b=u[v],M=u[g],S=ao[c[v]],E=ao[c[g]],_=`${b}_${M}`,w=`${M}_${b}`;w in d&&d[w]?(Pc.dot(d[w].normal)<=n&&(p.push(S.x,S.y,S.z),p.push(E.x,E.y,E.z)),d[w]=null):_ in d||(d[_]={index0:h[v],index1:h[g],normal:Pc.clone()})}}for(let m in d)if(d[m]){let{index0:x,index1:f}=d[m];no.fromBufferAttribute(o,x),ro.fromBufferAttribute(o,f),p.push(no.x,no.y,no.z),p.push(ro.x,ro.y,ro.z)}this.setAttribute("position",new Ct(p,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}},_i=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,s=this.getPoint(0),n=0;e.push(0);for(let r=1;r<=t;r++)i=this.getPoint(r/t),n+=i.distanceTo(s),e.push(n),s=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let i=this.getLengths(),s=0,n=i.length,r;r=e||t*i[n-1];let o,l=0,h=n-1;for(;l<=h;)if(s=Math.floor(l+(h-l)/2),o=i[s]-r,o<0)l=s+1;else{if(!(o>0)){h=s;break}h=s-1}if(s=h,i[s]===r)return s/(n-1);let c=i[s];return(s+(r-c)/(i[s+1]-c))/(n-1)}getTangent(t,e){let s=t-1e-4,n=t+1e-4;s<0&&(s=0),n>1&&(n=1);let r=this.getPoint(s),o=this.getPoint(n),l=e||(r.isVector2?new ct:new k);return l.copy(o).sub(r).normalize(),l}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){let i=new k,s=[],n=[],r=[],o=new k,l=new Rt;for(let p=0;p<=t;p++){let m=p/t;s[p]=this.getTangentAt(m,new k)}n[0]=new k,r[0]=new k;let h=Number.MAX_VALUE,c=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);c<=h&&(h=c,i.set(1,0,0)),u<=h&&(h=u,i.set(0,1,0)),d<=h&&i.set(0,0,1),o.crossVectors(s[0],i).normalize(),n[0].crossVectors(s[0],o),r[0].crossVectors(s[0],n[0]);for(let p=1;p<=t;p++){if(n[p]=n[p-1].clone(),r[p]=r[p-1].clone(),o.crossVectors(s[p-1],s[p]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(Wt(s[p-1].dot(s[p]),-1,1));n[p].applyMatrix4(l.makeRotationAxis(o,m))}r[p].crossVectors(s[p],n[p])}if(e===!0){let p=Math.acos(Wt(n[0].dot(n[t]),-1,1));p/=t,s[0].dot(o.crossVectors(n[0],n[t]))>0&&(p=-p);for(let m=1;m<=t;m++)n[m].applyMatrix4(l.makeRotationAxis(s[m],p*m)),r[m].crossVectors(s[m],n[m])}return{tangents:s,normals:n,binormals:r}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},dr=class extends _i{constructor(t=0,e=0,i=1,s=1,n=0,r=2*Math.PI,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=s,this.aStartAngle=n,this.aEndAngle=r,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new ct){let i=e,s=2*Math.PI,n=this.aEndAngle-this.aStartAngle,r=Math.abs(n)<Number.EPSILON;for(;n<0;)n+=s;for(;n>s;)n-=s;n<Number.EPSILON&&(n=r?0:s),this.aClockwise!==!0||r||(n===s?n=-s:n-=s);let o=this.aStartAngle+t*n,l=this.aX+this.xRadius*Math.cos(o),h=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let c=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,p=h-this.aY;l=d*c-p*u+this.aX,h=d*u+p*c+this.aY}return i.set(l,h)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Ao=class extends dr{constructor(t,e,i,s,n,r){super(t,e,i,i,s,n,r),this.isArcCurve=!0,this.type="ArcCurve"}};function Ih(){let a=0,t=0,e=0,i=0;function s(n,r,o,l){a=n,t=o,e=-3*n+3*r-2*o-l,i=2*n-2*r+o+l}return{initCatmullRom:function(n,r,o,l,h){s(r,o,h*(o-n),h*(l-r))},initNonuniformCatmullRom:function(n,r,o,l,h,c,u){let d=(r-n)/h-(o-n)/(h+c)+(o-r)/c,p=(o-r)/c-(l-r)/(c+u)+(l-o)/u;d*=c,p*=c,s(r,o,d,p)},calc:function(n){let r=n*n;return a+t*n+e*r+i*(r*n)}}}var oo=new k,Ic=new Ih,Lc=new Ih,Nc=new Ih,Ro=class extends _i{constructor(t=[],e=!1,i="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=s}getPoint(t,e=new k){let i=e,s=this.points,n=s.length,r=(n-(this.closed?0:1))*t,o,l,h=Math.floor(r),c=r-h;this.closed?h+=h>0?0:(Math.floor(Math.abs(h)/n)+1)*n:c===0&&h===n-1&&(h=n-2,c=1),this.closed||h>0?o=s[(h-1)%n]:(oo.subVectors(s[0],s[1]).add(s[0]),o=oo);let u=s[h%n],d=s[(h+1)%n];if(this.closed||h+2<n?l=s[(h+2)%n]:(oo.subVectors(s[n-1],s[n-2]).add(s[n-1]),l=oo),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,m=Math.pow(o.distanceToSquared(u),p),x=Math.pow(u.distanceToSquared(d),p),f=Math.pow(d.distanceToSquared(l),p);x<1e-4&&(x=1),m<1e-4&&(m=x),f<1e-4&&(f=x),Ic.initNonuniformCatmullRom(o.x,u.x,d.x,l.x,m,x,f),Lc.initNonuniformCatmullRom(o.y,u.y,d.y,l.y,m,x,f),Nc.initNonuniformCatmullRom(o.z,u.z,d.z,l.z,m,x,f)}else this.curveType==="catmullrom"&&(Ic.initCatmullRom(o.x,u.x,d.x,l.x,this.tension),Lc.initCatmullRom(o.y,u.y,d.y,l.y,this.tension),Nc.initCatmullRom(o.z,u.z,d.z,l.z,this.tension));return i.set(Ic.calc(c),Lc.calc(c),Nc.calc(c)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(new k().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function ju(a,t,e,i,s){let n=.5*(i-t),r=.5*(s-e),o=a*a;return(2*e-2*i+n+r)*(a*o)+(-3*e+3*i-2*n-r)*o+n*a+e}function Wr(a,t,e,i){return(function(s,n){let r=1-s;return r*r*n})(a,t)+(function(s,n){return 2*(1-s)*s*n})(a,e)+(function(s,n){return s*s*n})(a,i)}function Gr(a,t,e,i,s){return(function(n,r){let o=1-n;return o*o*o*r})(a,t)+(function(n,r){let o=1-n;return 3*o*o*n*r})(a,e)+(function(n,r){return 3*(1-n)*n*n*r})(a,i)+(function(n,r){return n*n*n*r})(a,s)}var na=class extends _i{constructor(t=new ct,e=new ct,i=new ct,s=new ct){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new ct){let i=e,s=this.v0,n=this.v1,r=this.v2,o=this.v3;return i.set(Gr(t,s.x,n.x,r.x,o.x),Gr(t,s.y,n.y,r.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Co=class extends _i{constructor(t=new k,e=new k,i=new k,s=new k){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=s}getPoint(t,e=new k){let i=e,s=this.v0,n=this.v1,r=this.v2,o=this.v3;return i.set(Gr(t,s.x,n.x,r.x,o.x),Gr(t,s.y,n.y,r.y,o.y),Gr(t,s.z,n.z,r.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},ra=class extends _i{constructor(t=new ct,e=new ct){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new ct){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new ct){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Po=class extends _i{constructor(t=new k,e=new k){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new k){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new k){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},aa=class extends _i{constructor(t=new ct,e=new ct,i=new ct){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new ct){let i=e,s=this.v0,n=this.v1,r=this.v2;return i.set(Wr(t,s.x,n.x,r.x),Wr(t,s.y,n.y,r.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},oa=class extends _i{constructor(t=new k,e=new k,i=new k){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new k){let i=e,s=this.v0,n=this.v1,r=this.v2;return i.set(Wr(t,s.x,n.x,r.x),Wr(t,s.y,n.y,r.y),Wr(t,s.z,n.z,r.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},la=class extends _i{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new ct){let i=e,s=this.points,n=(s.length-1)*t,r=Math.floor(n),o=n-r,l=s[r===0?r:r-1],h=s[r],c=s[r>s.length-2?s.length-1:r+1],u=s[r>s.length-3?s.length-1:r+2];return i.set(ju(o,l.x,h.x,c.x,u.x),ju(o,l.y,h.y,c.y,u.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let s=t.points[e];this.points.push(new ct().fromArray(s))}return this}},Io=Object.freeze({__proto__:null,ArcCurve:Ao,CatmullRomCurve3:Ro,CubicBezierCurve:na,CubicBezierCurve3:Co,EllipseCurve:dr,LineCurve:ra,LineCurve3:Po,QuadraticBezierCurve:aa,QuadraticBezierCurve3:oa,SplineCurve:la}),Lo=class extends _i{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Io[i](e,t))}return this}getPoint(t,e){let i=t*this.getLength(),s=this.getCurveLengths(),n=0;for(;n<s.length;){if(s[n]>=i){let r=s[n]-i,o=this.curves[n],l=o.getLength(),h=l===0?0:1-r/l;return o.getPointAt(h,e)}n++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let i=0,s=this.curves.length;i<s;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],i;for(let s=0,n=this.curves;s<n.length;s++){let r=n[s],o=r.isEllipseCurve?2*t:r.isLineCurve||r.isLineCurve3?1:r.isSplineCurve?t*r.points.length:t,l=r.getPoints(o);for(let h=0;h<l.length;h++){let c=l[h];i&&i.equals(c)||(e.push(c),i=c)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let s=t.curves[e];this.curves.push(new Io[s.type]().fromJSON(s))}return this}},ca=class extends Lo{constructor(t){super(),this.type="Path",this.currentPoint=new ct,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let i=new ra(this.currentPoint.clone(),new ct(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,s){let n=new aa(this.currentPoint.clone(),new ct(t,e),new ct(i,s));return this.curves.push(n),this.currentPoint.set(i,s),this}bezierCurveTo(t,e,i,s,n,r){let o=new na(this.currentPoint.clone(),new ct(t,e),new ct(i,s),new ct(n,r));return this.curves.push(o),this.currentPoint.set(n,r),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),i=new la(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,s,n,r){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,i,s,n,r),this}absarc(t,e,i,s,n,r){return this.absellipse(t,e,i,i,s,n,r),this}ellipse(t,e,i,s,n,r,o,l){let h=this.currentPoint.x,c=this.currentPoint.y;return this.absellipse(t+h,e+c,i,s,n,r,o,l),this}absellipse(t,e,i,s,n,r,o,l){let h=new dr(t,e,i,s,n,r,o,l);if(this.curves.length>0){let u=h.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(h);let c=h.getPoint(1);return this.currentPoint.copy(c),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},ha=class extends ca{constructor(t){super(t),this.uuid=br(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let i=0,s=this.holes.length;i<s;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let s=t.holes[e];this.holes.push(new ca().fromJSON(s))}return this}};function sm(a,t,e=2){let i=t&&t.length,s=i?t[0]*e:a.length,n=Xu(a,0,s,e,!0),r=[];if(!n||n.next===n.prev)return r;let o,l,h;if(i&&(n=(function(c,u,d,p){let m=[];for(let x=0,f=u.length;x<f;x++){let y=Xu(c,u[x]*p,x<f-1?u[x+1]*p:c.length,p,!1);y===y.next&&(y.steiner=!0),m.push(um(y))}m.sort(lm);for(let x=0;x<m.length;x++)d=cm(m[x],d);return d})(a,t,n,e)),a.length>80*e){o=1/0,l=1/0;let c=-1/0,u=-1/0;for(let d=e;d<s;d+=e){let p=a[d],m=a[d+1];p<o&&(o=p),m<l&&(l=m),p>c&&(c=p),m>u&&(u=m)}h=Math.max(c-o,u-l),h=h!==0?32767/h:0}return ua(n,r,e,o,l,h,0),r}function Xu(a,t,e,i,s){let n;if(s===(function(r,o,l,h){let c=0;for(let u=o,d=l-h;u<l;u+=h)c+=(r[d]-r[u])*(r[u+1]+r[d+1]),d=u;return c})(a,t,e,i)>0)for(let r=t;r<e;r+=i)n=Yu(r/i|0,a[r],a[r+1],n);else for(let r=e-i;r>=t;r-=i)n=Yu(r/i|0,a[r],a[r+1],n);return n&&pr(n,n.next)&&(pa(n),n=n.next),n}function Tn(a,t){if(!a)return a;t||(t=a);let e,i=a;do if(e=!1,i.steiner||!pr(i,i.next)&&ve(i.prev,i,i.next)!==0)i=i.next;else{if(pa(i),i=t=i.prev,i===i.next)break;e=!0}while(e||i!==t);return t}function ua(a,t,e,i,s,n,r){if(!a)return;!r&&n&&(function(l,h,c,u){let d=l;do d.z===0&&(d.z=Bc(d.x,d.y,h,c,u)),d.prevZ=d.prev,d.nextZ=d.next,d=d.next;while(d!==l);d.prevZ.nextZ=null,d.prevZ=null,(function(p){let m,x=1;do{let f,y=p;p=null;let v=null;for(m=0;y;){m++;let g=y,b=0;for(let S=0;S<x&&(b++,g=g.nextZ,g);S++);let M=x;for(;b>0||M>0&&g;)b!==0&&(M===0||!g||y.z<=g.z)?(f=y,y=y.nextZ,b--):(f=g,g=g.nextZ,M--),v?v.nextZ=f:p=f,f.prevZ=v,v=f;y=g}v.nextZ=null,x*=2}while(m>1)})(d)})(a,i,s,n);let o=a;for(;a.prev!==a.next;){let l=a.prev,h=a.next;if(n?rm(a,i,s,n):nm(a))t.push(l.i,a.i,h.i),pa(a),a=h.next,o=h.next;else if((a=h)===o){r?r===1?ua(a=am(Tn(a),t),t,e,i,s,n,2):r===2&&om(a,t,e,i,s,n):ua(Tn(a),t,e,i,s,n,1);break}}}function nm(a){let t=a.prev,e=a,i=a.next;if(ve(t,e,i)>=0)return!1;let s=t.x,n=e.x,r=i.x,o=t.y,l=e.y,h=i.y,c=Math.min(s,n,r),u=Math.min(o,l,h),d=Math.max(s,n,r),p=Math.max(o,l,h),m=i.next;for(;m!==t;){if(m.x>=c&&m.x<=d&&m.y>=u&&m.y<=p&&Vr(s,o,n,l,r,h,m.x,m.y)&&ve(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function rm(a,t,e,i){let s=a.prev,n=a,r=a.next;if(ve(s,n,r)>=0)return!1;let o=s.x,l=n.x,h=r.x,c=s.y,u=n.y,d=r.y,p=Math.min(o,l,h),m=Math.min(c,u,d),x=Math.max(o,l,h),f=Math.max(c,u,d),y=Bc(p,m,t,e,i),v=Bc(x,f,t,e,i),g=a.prevZ,b=a.nextZ;for(;g&&g.z>=y&&b&&b.z<=v;){if(g.x>=p&&g.x<=x&&g.y>=m&&g.y<=f&&g!==s&&g!==r&&Vr(o,c,l,u,h,d,g.x,g.y)&&ve(g.prev,g,g.next)>=0||(g=g.prevZ,b.x>=p&&b.x<=x&&b.y>=m&&b.y<=f&&b!==s&&b!==r&&Vr(o,c,l,u,h,d,b.x,b.y)&&ve(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;g&&g.z>=y;){if(g.x>=p&&g.x<=x&&g.y>=m&&g.y<=f&&g!==s&&g!==r&&Vr(o,c,l,u,h,d,g.x,g.y)&&ve(g.prev,g,g.next)>=0)return!1;g=g.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=x&&b.y>=m&&b.y<=f&&b!==s&&b!==r&&Vr(o,c,l,u,h,d,b.x,b.y)&&ve(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function am(a,t){let e=a;do{let i=e.prev,s=e.next.next;!pr(i,s)&&Xd(i,e,e.next,s)&&da(i,s)&&da(s,i)&&(t.push(i.i,e.i,s.i),pa(e),pa(e.next),e=a=s),e=e.next}while(e!==a);return Tn(e)}function om(a,t,e,i,s,n){let r=a;do{let o=r.next.next;for(;o!==r.prev;){if(r.i!==o.i&&dm(r,o)){let l=Yd(r,o);return r=Tn(r,r.next),l=Tn(l,l.next),ua(r,t,e,i,s,n,0),void ua(l,t,e,i,s,n,0)}o=o.next}r=r.next}while(r!==a)}function lm(a,t){let e=a.x-t.x;return e===0&&(e=a.y-t.y,e===0)&&(e=(a.next.y-a.y)/(a.next.x-a.x)-(t.next.y-t.y)/(t.next.x-t.x)),e}function cm(a,t){let e=(function(s,n){let r=n,o=s.x,l=s.y,h,c=-1/0;if(pr(s,r))return r;do{if(pr(s,r.next))return r.next;if(l<=r.y&&l>=r.next.y&&r.next.y!==r.y){let x=r.x+(l-r.y)*(r.next.x-r.x)/(r.next.y-r.y);if(x<=o&&x>c&&(c=x,h=r.x<r.next.x?r:r.next,x===o))return h}r=r.next}while(r!==n);if(!h)return null;let u=h,d=h.x,p=h.y,m=1/0;r=h;do{if(o>=r.x&&r.x>=d&&o!==r.x&&jd(l<p?o:c,l,d,p,l<p?c:o,l,r.x,r.y)){let x=Math.abs(l-r.y)/(o-r.x);da(r,s)&&(x<m||x===m&&(r.x>h.x||r.x===h.x&&hm(h,r)))&&(h=r,m=x)}r=r.next}while(r!==u);return h})(a,t);if(!e)return t;let i=Yd(e,a);return Tn(i,i.next),Tn(e,e.next)}function hm(a,t){return ve(a.prev,a,t.prev)<0&&ve(t.next,a,a.next)<0}function Bc(a,t,e,i,s){return(a=1431655765&((a=858993459&((a=252645135&((a=16711935&((a=(a-e)*s|0)|a<<8))|a<<4))|a<<2))|a<<1))|(t=1431655765&((t=858993459&((t=252645135&((t=16711935&((t=(t-i)*s|0)|t<<8))|t<<4))|t<<2))|t<<1))<<1}function um(a){let t=a,e=a;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==a);return e}function jd(a,t,e,i,s,n,r,o){return(s-r)*(t-o)>=(a-r)*(n-o)&&(a-r)*(i-o)>=(e-r)*(t-o)&&(e-r)*(n-o)>=(s-r)*(i-o)}function Vr(a,t,e,i,s,n,r,o){return!(a===r&&t===o)&&jd(a,t,e,i,s,n,r,o)}function dm(a,t){return a.next.i!==t.i&&a.prev.i!==t.i&&!(function(e,i){let s=e;do{if(s.i!==e.i&&s.next.i!==e.i&&s.i!==i.i&&s.next.i!==i.i&&Xd(s,s.next,e,i))return!0;s=s.next}while(s!==e);return!1})(a,t)&&(da(a,t)&&da(t,a)&&(function(e,i){let s=e,n=!1,r=(e.x+i.x)/2,o=(e.y+i.y)/2;do s.y>o!=s.next.y>o&&s.next.y!==s.y&&r<(s.next.x-s.x)*(o-s.y)/(s.next.y-s.y)+s.x&&(n=!n),s=s.next;while(s!==e);return n})(a,t)&&(ve(a.prev,a,t.prev)||ve(a,t.prev,t))||pr(a,t)&&ve(a.prev,a,a.next)>0&&ve(t.prev,t,t.next)>0)}function ve(a,t,e){return(t.y-a.y)*(e.x-t.x)-(t.x-a.x)*(e.y-t.y)}function pr(a,t){return a.x===t.x&&a.y===t.y}function Xd(a,t,e,i){let s=co(ve(a,t,e)),n=co(ve(a,t,i)),r=co(ve(e,i,a)),o=co(ve(e,i,t));return s!==n&&r!==o||!(s!==0||!lo(a,e,t))||!(n!==0||!lo(a,i,t))||!(r!==0||!lo(e,a,i))||!(o!==0||!lo(e,t,i))}function lo(a,t,e){return t.x<=Math.max(a.x,e.x)&&t.x>=Math.min(a.x,e.x)&&t.y<=Math.max(a.y,e.y)&&t.y>=Math.min(a.y,e.y)}function co(a){return a>0?1:a<0?-1:0}function da(a,t){return ve(a.prev,a,a.next)<0?ve(a,t,a.next)>=0&&ve(a,a.prev,t)>=0:ve(a,t,a.prev)<0||ve(a,a.next,t)<0}function Yd(a,t){let e=Hc(a.i,a.x,a.y),i=Hc(t.i,t.x,t.y),s=a.next,n=t.prev;return a.next=t,t.prev=a,e.next=s,s.prev=e,i.next=e,e.prev=i,n.next=i,i.prev=n,i}function Yu(a,t,e,i){let s=Hc(a,t,e);return i?(s.next=i.next,s.prev=i,i.next.prev=s,i.next=s):(s.prev=s,s.next=s),s}function pa(a){a.next.prev=a.prev,a.prev.next=a.next,a.prevZ&&(a.prevZ.nextZ=a.nextZ),a.nextZ&&(a.nextZ.prevZ=a.prevZ)}function Hc(a,t,e){return{i:a,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}var Vc=class{static triangulate(t,e,i=2){return sm(t,e,i)}},as=class a{static area(t){let e=t.length,i=0;for(let s=e-1,n=0;n<e;s=n++)i+=t[s].x*t[n].y-t[n].x*t[s].y;return .5*i}static isClockWise(t){return a.area(t)<0}static triangulateShape(t,e){let i=[],s=[],n=[];Ku(t),Zu(i,t);let r=t.length;e.forEach(Ku);for(let l=0;l<e.length;l++)s.push(r),r+=e[l].length,Zu(i,e[l]);let o=Vc.triangulate(i,s);for(let l=0;l<o.length;l+=3)n.push(o.slice(l,l+3));return n}};function Ku(a){let t=a.length;t>2&&a[t-1].equals(a[0])&&a.pop()}function Zu(a,t){for(let e=0;e<t.length;e++)a.push(t[e].x),a.push(t[e].y)}var No=class a extends Nt{constructor(t=new ha([new ct(.5,.5),new ct(-.5,.5),new ct(-.5,-.5),new ct(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let i=this,s=[],n=[];for(let o=0,l=t.length;o<l;o++)r(t[o]);function r(o){let l=[],h=e.curveSegments!==void 0?e.curveSegments:12,c=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1,d=e.bevelEnabled===void 0||e.bevelEnabled,p=e.bevelThickness!==void 0?e.bevelThickness:.2,m=e.bevelSize!==void 0?e.bevelSize:p-.1,x=e.bevelOffset!==void 0?e.bevelOffset:0,f=e.bevelSegments!==void 0?e.bevelSegments:3,y=e.extrudePath,v=e.UVGenerator!==void 0?e.UVGenerator:pm,g,b,M,S,E,_=!1;y&&(g=y.getSpacedPoints(c),_=!0,d=!1,b=y.computeFrenetFrames(c,!1),M=new k,S=new k,E=new k),d||(f=0,p=0,m=0,x=0);let w=o.extractPoints(h),T=w.shape,A=w.holes;if(!as.isClockWise(T)){T=T.reverse();for(let H=0,C=A.length;H<C;H++){let F=A[H];as.isClockWise(F)&&(A[H]=F.reverse())}}function R(H){let C=10000000000000001e-36,F=H[0];for(let j=1;j<=H.length;j++){let B=j%H.length,st=H[B],Q=st.x-F.x,$=st.y-F.y,ht=Q*Q+$*$,mt=Math.max(Math.abs(st.x),Math.abs(st.y),Math.abs(F.x),Math.abs(F.y));ht<=C*mt*mt?(H.splice(B,1),j--):F=st}}R(T),A.forEach(R);let N=A.length,P=T;for(let H=0;H<N;H++){let C=A[H];T=T.concat(C)}function D(H,C,F){return C||console.error("THREE.ExtrudeGeometry: vec does not exist"),H.clone().addScaledVector(C,F)}let U=T.length;function V(H,C,F){let j,B,st,Q=H.x-C.x,$=H.y-C.y,ht=F.x-H.x,mt=F.y-H.y,ut=Q*Q+$*$,yt=Q*mt-$*ht;if(Math.abs(yt)>Number.EPSILON){let wt=Math.sqrt(ut),Tt=Math.sqrt(ht*ht+mt*mt),Xt=C.x-$/wt,ee=C.y+Q/wt,ie=((F.x-mt/Tt-Xt)*mt-(F.y+ht/Tt-ee)*ht)/(Q*mt-$*ht);j=Xt+Q*ie-H.x,B=ee+$*ie-H.y;let gt=j*j+B*B;if(gt<=2)return new ct(j,B);st=Math.sqrt(gt/2)}else{let wt=!1;Q>Number.EPSILON?ht>Number.EPSILON&&(wt=!0):Q<-Number.EPSILON?ht<-Number.EPSILON&&(wt=!0):Math.sign($)===Math.sign(mt)&&(wt=!0),wt?(j=-$,B=Q,st=Math.sqrt(ut)):(j=Q,B=$,st=Math.sqrt(ut/2))}return new ct(j/st,B/st)}let Y=[];for(let H=0,C=P.length,F=C-1,j=H+1;H<C;H++,F++,j++)F===C&&(F=0),j===C&&(j=0),Y[H]=V(P[H],P[F],P[j]);let it=[],O,K,J=Y.concat();for(let H=0,C=N;H<C;H++){let F=A[H];O=[];for(let j=0,B=F.length,st=B-1,Q=j+1;j<B;j++,st++,Q++)st===B&&(st=0),Q===B&&(Q=0),O[j]=V(F[j],F[st],F[Q]);it.push(O),J=J.concat(O)}if(f===0)K=as.triangulateShape(P,A);else{let H=[],C=[];for(let F=0;F<f;F++){let j=F/f,B=p*Math.cos(j*Math.PI/2),st=m*Math.sin(j*Math.PI/2)+x;for(let Q=0,$=P.length;Q<$;Q++){let ht=D(P[Q],Y[Q],st);rt(ht.x,ht.y,-B),j===0&&H.push(ht)}for(let Q=0,$=N;Q<$;Q++){let ht=A[Q];O=it[Q];let mt=[];for(let ut=0,yt=ht.length;ut<yt;ut++){let wt=D(ht[ut],O[ut],st);rt(wt.x,wt.y,-B),j===0&&mt.push(wt)}j===0&&C.push(mt)}}K=as.triangulateShape(H,C)}let Z=K.length,W=m+x;for(let H=0;H<U;H++){let C=d?D(T[H],J[H],W):T[H];_?(S.copy(b.normals[0]).multiplyScalar(C.x),M.copy(b.binormals[0]).multiplyScalar(C.y),E.copy(g[0]).add(S).add(M),rt(E.x,E.y,E.z)):rt(C.x,C.y,0)}for(let H=1;H<=c;H++)for(let C=0;C<U;C++){let F=d?D(T[C],J[C],W):T[C];_?(S.copy(b.normals[H]).multiplyScalar(F.x),M.copy(b.binormals[H]).multiplyScalar(F.y),E.copy(g[H]).add(S).add(M),rt(E.x,E.y,E.z)):rt(F.x,F.y,u/c*H)}for(let H=f-1;H>=0;H--){let C=H/f,F=p*Math.cos(C*Math.PI/2),j=m*Math.sin(C*Math.PI/2)+x;for(let B=0,st=P.length;B<st;B++){let Q=D(P[B],Y[B],j);rt(Q.x,Q.y,u+F)}for(let B=0,st=A.length;B<st;B++){let Q=A[B];O=it[B];for(let $=0,ht=Q.length;$<ht;$++){let mt=D(Q[$],O[$],j);_?rt(mt.x,mt.y+g[c-1].y,g[c-1].x+F):rt(mt.x,mt.y,u+F)}}}function G(H,C){let F=H.length;for(;--F>=0;){let j=F,B=F-1;B<0&&(B=H.length-1);for(let st=0,Q=c+2*f;st<Q;st++){let $=U*st,ht=U*(st+1);I(C+j+$,C+B+$,C+B+ht,C+j+ht)}}}function rt(H,C,F){l.push(H),l.push(C),l.push(F)}function dt(H,C,F){L(H),L(C),L(F);let j=s.length/3,B=v.generateTopUV(i,s,j-3,j-2,j-1);X(B[0]),X(B[1]),X(B[2])}function I(H,C,F,j){L(H),L(C),L(j),L(C),L(F),L(j);let B=s.length/3,st=v.generateSideWallUV(i,s,B-6,B-3,B-2,B-1);X(st[0]),X(st[1]),X(st[3]),X(st[1]),X(st[2]),X(st[3])}function L(H){s.push(l[3*H+0]),s.push(l[3*H+1]),s.push(l[3*H+2])}function X(H){n.push(H.x),n.push(H.y)}(function(){let H=s.length/3;if(d){let C=0,F=U*C;for(let j=0;j<Z;j++){let B=K[j];dt(B[2]+F,B[1]+F,B[0]+F)}C=c+2*f,F=U*C;for(let j=0;j<Z;j++){let B=K[j];dt(B[0]+F,B[1]+F,B[2]+F)}}else{for(let C=0;C<Z;C++){let F=K[C];dt(F[2],F[1],F[0])}for(let C=0;C<Z;C++){let F=K[C];dt(F[0]+U*c,F[1]+U*c,F[2]+U*c)}}i.addGroup(H,s.length/3-H,0)})(),(function(){let H=s.length/3,C=0;G(P,C),C+=P.length;for(let F=0,j=A.length;F<j;F++){let B=A[F];G(B,C),C+=B.length}i.addGroup(H,s.length/3-H,1)})()}this.setAttribute("position",new Ct(s,3)),this.setAttribute("uv",new Ct(n,2)),this.computeVertexNormals()}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return(function(e,i,s){if(s.shapes=[],Array.isArray(e))for(let n=0,r=e.length;n<r;n++){let o=e[n];s.shapes.push(o.uuid)}else s.shapes.push(e.uuid);return s.options=Object.assign({},i),i.extrudePath!==void 0&&(s.options.extrudePath=i.extrudePath.toJSON()),s})(this.parameters.shapes,this.parameters.options,t)}static fromJSON(t,e){let i=[];for(let n=0,r=t.shapes.length;n<r;n++){let o=e[t.shapes[n]];i.push(o)}let s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new Io[s.type]().fromJSON(s)),new a(i,t.options)}},pm={generateTopUV:function(a,t,e,i,s){let n=t[3*e],r=t[3*e+1],o=t[3*i],l=t[3*i+1],h=t[3*s],c=t[3*s+1];return[new ct(n,r),new ct(o,l),new ct(h,c)]},generateSideWallUV:function(a,t,e,i,s,n){let r=t[3*e],o=t[3*e+1],l=t[3*e+2],h=t[3*i],c=t[3*i+1],u=t[3*i+2],d=t[3*s],p=t[3*s+1],m=t[3*s+2],x=t[3*n],f=t[3*n+1],y=t[3*n+2];return Math.abs(o-c)<Math.abs(r-h)?[new ct(r,1-l),new ct(h,1-u),new ct(d,1-m),new ct(x,1-y)]:[new ct(o,1-l),new ct(c,1-u),new ct(p,1-m),new ct(f,1-y)]}},Do=class a extends Ys{constructor(t=1,e=0){let i=(1+Math.sqrt(5))/2;super([-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new a(t.radius,t.detail)}},Uo=class a extends Nt{constructor(t=[new ct(0,-.5),new ct(.5,0),new ct(0,.5)],e=12,i=0,s=2*Math.PI){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:i,phiLength:s},e=Math.floor(e),s=Wt(s,0,2*Math.PI);let n=[],r=[],o=[],l=[],h=[],c=1/e,u=new k,d=new ct,p=new k,m=new k,x=new k,f=0,y=0;for(let v=0;v<=t.length-1;v++)switch(v){case 0:f=t[v+1].x-t[v].x,y=t[v+1].y-t[v].y,p.x=1*y,p.y=-f,p.z=0*y,x.copy(p),p.normalize(),l.push(p.x,p.y,p.z);break;case t.length-1:l.push(x.x,x.y,x.z);break;default:f=t[v+1].x-t[v].x,y=t[v+1].y-t[v].y,p.x=1*y,p.y=-f,p.z=0*y,m.copy(p),p.x+=x.x,p.y+=x.y,p.z+=x.z,p.normalize(),l.push(p.x,p.y,p.z),x.copy(m)}for(let v=0;v<=e;v++){let g=i+v*c*s,b=Math.sin(g),M=Math.cos(g);for(let S=0;S<=t.length-1;S++){u.x=t[S].x*b,u.y=t[S].y,u.z=t[S].x*M,r.push(u.x,u.y,u.z),d.x=v/e,d.y=S/(t.length-1),o.push(d.x,d.y);let E=l[3*S+0]*b,_=l[3*S+1],w=l[3*S+0]*M;h.push(E,_,w)}}for(let v=0;v<e;v++)for(let g=0;g<t.length-1;g++){let b=g+v*t.length,M=b,S=b+t.length,E=b+t.length+1,_=b+1;n.push(M,S,_),n.push(E,_,S)}this.setIndex(n),this.setAttribute("position",new Ct(r,3)),this.setAttribute("uv",new Ct(o,2)),this.setAttribute("normal",new Ct(h,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.points,t.segments,t.phiStart,t.phiLength)}},zo=class a extends Ys{constructor(t=1,e=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new a(t.radius,t.detail)}},fr=class a extends Nt{constructor(t=1,e=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:s};let n=t/2,r=e/2,o=Math.floor(i),l=Math.floor(s),h=o+1,c=l+1,u=t/o,d=e/l,p=[],m=[],x=[],f=[];for(let y=0;y<c;y++){let v=y*d-r;for(let g=0;g<h;g++){let b=g*u-n;m.push(b,-v,0),x.push(0,0,1),f.push(g/o),f.push(1-y/l)}}for(let y=0;y<l;y++)for(let v=0;v<o;v++){let g=v+h*y,b=v+h*(y+1),M=v+1+h*(y+1),S=v+1+h*y;p.push(g,b,S),p.push(b,M,S)}this.setIndex(p),this.setAttribute("position",new Ct(m,3)),this.setAttribute("normal",new Ct(x,3)),this.setAttribute("uv",new Ct(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.width,t.height,t.widthSegments,t.heightSegments)}},ko=class a extends Nt{constructor(t=.5,e=1,i=32,s=1,n=0,r=2*Math.PI){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:i,phiSegments:s,thetaStart:n,thetaLength:r},i=Math.max(3,i);let o=[],l=[],h=[],c=[],u=t,d=(e-t)/(s=Math.max(1,s)),p=new k,m=new ct;for(let x=0;x<=s;x++){for(let f=0;f<=i;f++){let y=n+f/i*r;p.x=u*Math.cos(y),p.y=u*Math.sin(y),l.push(p.x,p.y,p.z),h.push(0,0,1),m.x=(p.x/e+1)/2,m.y=(p.y/e+1)/2,c.push(m.x,m.y)}u+=d}for(let x=0;x<s;x++){let f=x*(i+1);for(let y=0;y<i;y++){let v=y+f,g=v,b=v+i+1,M=v+i+2,S=v+1;o.push(g,b,S),o.push(b,M,S)}}this.setIndex(o),this.setAttribute("position",new Ct(l,3)),this.setAttribute("normal",new Ct(h,3)),this.setAttribute("uv",new Ct(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},Fo=class a extends Nt{constructor(t=new ha([new ct(0,.5),new ct(-.5,-.5),new ct(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let i=[],s=[],n=[],r=[],o=0,l=0;if(Array.isArray(t)===!1)h(t);else for(let c=0;c<t.length;c++)h(t[c]),this.addGroup(o,l,c),o+=l,l=0;function h(c){let u=s.length/3,d=c.extractPoints(e),p=d.shape,m=d.holes;as.isClockWise(p)===!1&&(p=p.reverse());for(let f=0,y=m.length;f<y;f++){let v=m[f];as.isClockWise(v)===!0&&(m[f]=v.reverse())}let x=as.triangulateShape(p,m);for(let f=0,y=m.length;f<y;f++){let v=m[f];p=p.concat(v)}for(let f=0,y=p.length;f<y;f++){let v=p[f];s.push(v.x,v.y,0),n.push(0,0,1),r.push(v.x,v.y)}for(let f=0,y=x.length;f<y;f++){let v=x[f],g=v[0]+u,b=v[1]+u,M=v[2]+u;i.push(g,b,M),l+=3}}this.setIndex(i),this.setAttribute("position",new Ct(s,3)),this.setAttribute("normal",new Ct(n,3)),this.setAttribute("uv",new Ct(r,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return(function(e,i){if(i.shapes=[],Array.isArray(e))for(let s=0,n=e.length;s<n;s++){let r=e[s];i.shapes.push(r.uuid)}else i.shapes.push(e.uuid);return i})(this.parameters.shapes,t)}static fromJSON(t,e){let i=[];for(let s=0,n=t.shapes.length;s<n;s++){let r=e[t.shapes[s]];i.push(r)}return new a(i,t.curveSegments)}},mr=class a extends Nt{constructor(t=1,e=32,i=16,s=0,n=2*Math.PI,r=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:s,phiLength:n,thetaStart:r,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let l=Math.min(r+o,Math.PI),h=0,c=[],u=new k,d=new k,p=[],m=[],x=[],f=[];for(let y=0;y<=i;y++){let v=[],g=y/i,b=0;y===0&&r===0?b=.5/e:y===i&&l===Math.PI&&(b=-.5/e);for(let M=0;M<=e;M++){let S=M/e;u.x=-t*Math.cos(s+S*n)*Math.sin(r+g*o),u.y=t*Math.cos(r+g*o),u.z=t*Math.sin(s+S*n)*Math.sin(r+g*o),m.push(u.x,u.y,u.z),d.copy(u).normalize(),x.push(d.x,d.y,d.z),f.push(S+b,1-g),v.push(h++)}c.push(v)}for(let y=0;y<i;y++)for(let v=0;v<e;v++){let g=c[y][v+1],b=c[y][v],M=c[y+1][v],S=c[y+1][v+1];(y!==0||r>0)&&p.push(g,b,S),(y!==i-1||l<Math.PI)&&p.push(b,M,S)}this.setIndex(p),this.setAttribute("position",new Ct(m,3)),this.setAttribute("normal",new Ct(x,3)),this.setAttribute("uv",new Ct(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},Oo=class a extends Ys{constructor(t=1,e=0){super([1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],[2,1,0,0,3,2,1,3,0,2,3,1],t,e),this.type="TetrahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new a(t.radius,t.detail)}},Bo=class a extends Nt{constructor(t=1,e=.4,i=12,s=48,n=2*Math.PI){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:s,arc:n},i=Math.floor(i),s=Math.floor(s);let r=[],o=[],l=[],h=[],c=new k,u=new k,d=new k;for(let p=0;p<=i;p++)for(let m=0;m<=s;m++){let x=m/s*n,f=p/i*Math.PI*2;u.x=(t+e*Math.cos(f))*Math.cos(x),u.y=(t+e*Math.cos(f))*Math.sin(x),u.z=e*Math.sin(f),o.push(u.x,u.y,u.z),c.x=t*Math.cos(x),c.y=t*Math.sin(x),d.subVectors(u,c).normalize(),l.push(d.x,d.y,d.z),h.push(m/s),h.push(p/i)}for(let p=1;p<=i;p++)for(let m=1;m<=s;m++){let x=(s+1)*p+m-1,f=(s+1)*(p-1)+m-1,y=(s+1)*(p-1)+m,v=(s+1)*p+m;r.push(x,f,v),r.push(f,y,v)}this.setIndex(r),this.setAttribute("position",new Ct(o,3)),this.setAttribute("normal",new Ct(l,3)),this.setAttribute("uv",new Ct(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}},Ho=class a extends Nt{constructor(t=1,e=.4,i=64,s=8,n=2,r=3){super(),this.type="TorusKnotGeometry",this.parameters={radius:t,tube:e,tubularSegments:i,radialSegments:s,p:n,q:r},i=Math.floor(i),s=Math.floor(s);let o=[],l=[],h=[],c=[],u=new k,d=new k,p=new k,m=new k,x=new k,f=new k,y=new k;for(let g=0;g<=i;++g){let b=g/i*n*Math.PI*2;v(b,n,r,t,p),v(b+.01,n,r,t,m),f.subVectors(m,p),y.addVectors(m,p),x.crossVectors(f,y),y.crossVectors(x,f),x.normalize(),y.normalize();for(let M=0;M<=s;++M){let S=M/s*Math.PI*2,E=-e*Math.cos(S),_=e*Math.sin(S);u.x=p.x+(E*y.x+_*x.x),u.y=p.y+(E*y.y+_*x.y),u.z=p.z+(E*y.z+_*x.z),l.push(u.x,u.y,u.z),d.subVectors(u,p).normalize(),h.push(d.x,d.y,d.z),c.push(g/i),c.push(M/s)}}for(let g=1;g<=i;g++)for(let b=1;b<=s;b++){let M=(s+1)*(g-1)+(b-1),S=(s+1)*g+(b-1),E=(s+1)*g+b,_=(s+1)*(g-1)+b;o.push(M,S,_),o.push(S,E,_)}function v(g,b,M,S,E){let _=Math.cos(g),w=Math.sin(g),T=M/b*g,A=Math.cos(T);E.x=S*(2+A)*.5*_,E.y=S*(2+A)*w*.5,E.z=S*Math.sin(T)*.5}this.setIndex(o),this.setAttribute("position",new Ct(l,3)),this.setAttribute("normal",new Ct(h,3)),this.setAttribute("uv",new Ct(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new a(t.radius,t.tube,t.tubularSegments,t.radialSegments,t.p,t.q)}},Vo=class a extends Nt{constructor(t=new oa(new k(-1,-1,0),new k(-1,1,0),new k(1,1,0)),e=64,i=1,s=8,n=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:i,radialSegments:s,closed:n};let r=t.computeFrenetFrames(e,n);this.tangents=r.tangents,this.normals=r.normals,this.binormals=r.binormals;let o=new k,l=new k,h=new ct,c=new k,u=[],d=[],p=[],m=[];function x(f){c=t.getPointAt(f/e,c);let y=r.normals[f],v=r.binormals[f];for(let g=0;g<=s;g++){let b=g/s*Math.PI*2,M=Math.sin(b),S=-Math.cos(b);l.x=S*y.x+M*v.x,l.y=S*y.y+M*v.y,l.z=S*y.z+M*v.z,l.normalize(),d.push(l.x,l.y,l.z),o.x=c.x+i*l.x,o.y=c.y+i*l.y,o.z=c.z+i*l.z,u.push(o.x,o.y,o.z)}}(function(){for(let f=0;f<e;f++)x(f);x(n===!1?e:0),(function(){for(let f=0;f<=e;f++)for(let y=0;y<=s;y++)h.x=f/e,h.y=y/s,p.push(h.x,h.y)})(),(function(){for(let f=1;f<=e;f++)for(let y=1;y<=s;y++){let v=(s+1)*(f-1)+(y-1),g=(s+1)*f+(y-1),b=(s+1)*f+y,M=(s+1)*(f-1)+y;m.push(v,g,M),m.push(g,b,M)}})()})(),this.setIndex(m),this.setAttribute("position",new Ct(u,3)),this.setAttribute("normal",new Ct(d,3)),this.setAttribute("uv",new Ct(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new a(new Io[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}},Wo=class extends Nt{constructor(t=null){if(super(),this.type="WireframeGeometry",this.parameters={geometry:t},t!==null){let e=[],i=new Set,s=new k,n=new k;if(t.index!==null){let r=t.attributes.position,o=t.index,l=t.groups;l.length===0&&(l=[{start:0,count:o.count,materialIndex:0}]);for(let h=0,c=l.length;h<c;++h){let u=l[h],d=u.start;for(let p=d,m=d+u.count;p<m;p+=3)for(let x=0;x<3;x++){let f=o.getX(p+x),y=o.getX(p+(x+1)%3);s.fromBufferAttribute(r,f),n.fromBufferAttribute(r,y),Ju(s,n,i)===!0&&(e.push(s.x,s.y,s.z),e.push(n.x,n.y,n.z))}}}else{let r=t.attributes.position;for(let o=0,l=r.count/3;o<l;o++)for(let h=0;h<3;h++){let c=3*o+h,u=3*o+(h+1)%3;s.fromBufferAttribute(r,c),n.fromBufferAttribute(r,u),Ju(s,n,i)===!0&&(e.push(s.x,s.y,s.z),e.push(n.x,n.y,n.z))}}this.setAttribute("position",new Ct(e,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}};function Ju(a,t,e){let i=`${a.x},${a.y},${a.z}-${t.x},${t.y},${t.z}`,s=`${t.x},${t.y},${t.z}-${a.x},${a.y},${a.z}`;return e.has(i)!==!0&&e.has(s)!==!0&&(e.add(i),e.add(s),!0)}var Hv=Object.freeze({__proto__:null,BoxGeometry:Sn,CapsuleGeometry:wo,CircleGeometry:ur,ConeGeometry:Mo,CylinderGeometry:sa,DodecahedronGeometry:To,EdgesGeometry:Eo,ExtrudeGeometry:No,IcosahedronGeometry:Do,LatheGeometry:Uo,OctahedronGeometry:zo,PlaneGeometry:fr,PolyhedronGeometry:Ys,RingGeometry:ko,ShapeGeometry:Fo,SphereGeometry:mr,TetrahedronGeometry:Oo,TorusGeometry:Bo,TorusKnotGeometry:Ho,TubeGeometry:Vo,WireframeGeometry:Wo});var En=class extends Li{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Go=class extends bn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},qo=class extends bn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function ho(a,t){return a&&a.constructor!==t?typeof t.BYTES_PER_ELEMENT=="number"?new t(a):Array.prototype.slice.call(a):a}function fm(a){return ArrayBuffer.isView(a)&&!(a instanceof DataView)}var An=class{constructor(t,e,i,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,s=e[i],n=e[i-1];i:{t:{let r;e:{s:if(!(t<s)){for(let o=i+2;;){if(s===void 0){if(t<n)break s;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(n=s,s=e[++i],t<s)break t}r=e.length;break e}if(!(t>=n)){let o=e[1];t<o&&(i=2,n=o);for(let l=i-2;;){if(n===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=n,n=e[--i-1],t>=n)break t}r=i,i=0;break e}break i}for(;i<r;){let o=i+r>>>1;t<e[o]?r=o:i=o+1}if(s=e[i],n=e[i-1],n===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,n,s)}return this.interpolate_(i,n,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,s=this.valueSize,n=t*s;for(let r=0;r!==s;++r)e[r]=i[n+r];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},jo=class extends An{constructor(t,e,i,s){super(t,e,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Uc,endingEnd:Uc}}intervalChanged_(t,e,i){let s=this.parameterPositions,n=t-2,r=t+1,o=s[n],l=s[r];if(o===void 0)switch(this.getSettings_().endingStart){case zc:n=t,o=2*e-i;break;case kc:n=s.length-2,o=e+s[n]-s[n+1];break;default:n=t,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case zc:r=t,l=2*i-e;break;case kc:r=1,l=i+s[1]-s[0];break;default:r=t-1,l=e}let h=.5*(i-e),c=this.valueSize;this._weightPrev=h/(e-o),this._weightNext=h/(l-i),this._offsetPrev=n*c,this._offsetNext=r*c}interpolate_(t,e,i,s){let n=this.resultBuffer,r=this.sampleValues,o=this.valueSize,l=t*o,h=l-o,c=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,p=this._weightNext,m=(i-e)/(s-e),x=m*m,f=x*m,y=-d*f+2*d*x-d*m,v=(1+d)*f+(-1.5-2*d)*x+(-.5+d)*m+1,g=(-1-p)*f+(1.5+p)*x+.5*m,b=p*f-p*x;for(let M=0;M!==o;++M)n[M]=y*r[c+M]+v*r[h+M]+g*r[l+M]+b*r[u+M];return n}},Xo=class extends An{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let n=this.resultBuffer,r=this.sampleValues,o=this.valueSize,l=t*o,h=l-o,c=(i-e)/(s-e),u=1-c;for(let d=0;d!==o;++d)n[d]=r[h+d]*u+r[l+d]*c;return n}},Yo=class extends An{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t){return this.copySampleValue_(t-1)}},xi=class{constructor(t,e,i,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=ho(e,this.TimeBufferType),this.values=ho(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:ho(t.times,Array),values:ho(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(i.interpolation=s)}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Yo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Xo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new jo(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case qr:e=this.InterpolantFactoryMethodDiscrete;break;case mo:e=this.InterpolantFactoryMethodLinear;break;case uo:e=this.InterpolantFactoryMethodSmooth}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0){if(t===this.DefaultInterpolation)throw new Error(i);this.setInterpolation(this.DefaultInterpolation)}return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return qr;case this.InterpolantFactoryMethodLinear:return mo;case this.InterpolantFactoryMethodSmooth:return uo}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,s=e.length;i!==s;++i)e[i]*=t}return this}trim(t,e){let i=this.times,s=i.length,n=0,r=s-1;for(;n!==s&&i[n]<t;)++n;for(;r!==-1&&i[r]>e;)--r;if(++r,n!==0||r!==s){n>=r&&(r=Math.max(r,1),n=r-1);let o=this.getValueSize();this.times=i.slice(n,r),this.values=this.values.slice(n*o,r*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,s=this.values,n=i.length;n===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let r=null;for(let o=0;o!==n;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(r!==null&&r>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,r),t=!1;break}r=l}if(s!==void 0&&fm(s))for(let o=0,l=s.length;o!==l;++o){let h=s[o];if(isNaN(h)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,h),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===uo,n=t.length-1,r=1;for(let o=1;o<n;++o){let l=!1,h=t[o];if(h!==t[o+1]&&(o!==1||h!==t[0]))if(s)l=!0;else{let c=o*i,u=c-i,d=c+i;for(let p=0;p!==i;++p){let m=e[c+p];if(m!==e[u+p]||m!==e[d+p]){l=!0;break}}}if(l){if(o!==r){t[r]=t[o];let c=o*i,u=r*i;for(let d=0;d!==i;++d)e[u+d]=e[c+d]}++r}}if(n>0){t[r]=t[n];for(let o=n*i,l=r*i,h=0;h!==i;++h)e[l+h]=e[o+h];++r}return r!==t.length?(this.times=t.slice(0,r),this.values=e.slice(0,r*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=new this.constructor(this.name,t,e);return i.createInterpolant=this.createInterpolant,i}};xi.prototype.ValueTypeName="",xi.prototype.TimeBufferType=Float32Array,xi.prototype.ValueBufferType=Float32Array,xi.prototype.DefaultInterpolation=mo;var qs=class extends xi{constructor(t,e,i){super(t,e,i)}};qs.prototype.ValueTypeName="bool",qs.prototype.ValueBufferType=Array,qs.prototype.DefaultInterpolation=qr,qs.prototype.InterpolantFactoryMethodLinear=void 0,qs.prototype.InterpolantFactoryMethodSmooth=void 0;var Ko=class extends xi{constructor(t,e,i,s){super(t,e,i,s)}};Ko.prototype.ValueTypeName="color";var Zo=class extends xi{constructor(t,e,i,s){super(t,e,i,s)}};Zo.prototype.ValueTypeName="number";var Jo=class extends An{constructor(t,e,i,s){super(t,e,i,s)}interpolate_(t,e,i,s){let n=this.resultBuffer,r=this.sampleValues,o=this.valueSize,l=(i-e)/(s-e),h=t*o;for(let c=h+o;h!==c;h+=4)qi.slerpFlat(n,0,r,h-o,r,h,l);return n}},fa=class extends xi{constructor(t,e,i,s){super(t,e,i,s)}InterpolantFactoryMethodLinear(t){return new Jo(this.times,this.values,this.getValueSize(),t)}};fa.prototype.ValueTypeName="quaternion",fa.prototype.InterpolantFactoryMethodSmooth=void 0;var js=class extends xi{constructor(t,e,i){super(t,e,i)}};js.prototype.ValueTypeName="string",js.prototype.ValueBufferType=Array,js.prototype.DefaultInterpolation=qr,js.prototype.InterpolantFactoryMethodLinear=void 0,js.prototype.InterpolantFactoryMethodSmooth=void 0;var Qo=class extends xi{constructor(t,e,i,s){super(t,e,i,s)}};Qo.prototype.ValueTypeName="vector";var $o=class{constructor(t,e,i){let s=this,n,r=!1,o=0,l=0,h=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this.abortController=new AbortController,this.itemStart=function(c){l++,r===!1&&s.onStart!==void 0&&s.onStart(c,o,l),r=!0},this.itemEnd=function(c){o++,s.onProgress!==void 0&&s.onProgress(c,o,l),o===l&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(c){s.onError!==void 0&&s.onError(c)},this.resolveURL=function(c){return n?n(c):c},this.setURLModifier=function(c){return n=c,this},this.addHandler=function(c,u){return h.push(c,u),this},this.removeHandler=function(c){let u=h.indexOf(c);return u!==-1&&h.splice(u,2),this},this.getHandler=function(c){for(let u=0,d=h.length;u<d;u+=2){let p=h[u],m=h[u+1];if(p.global&&(p.lastIndex=0),p.test(c))return m}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},Kd=new $o,tl=class{constructor(t){this.manager=t!==void 0?t:Kd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let i=this;return new Promise(function(s,n){i.load(t,s,e,n)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};tl.DEFAULT_MATERIAL_NAME="__DEFAULT";var Vv=new Rt,Wv=new k,Gv=new k;var qv=new Rt,jv=new k,Xv=new k;var Ks=class extends Xs{constructor(t=-1,e=1,i=1,s=-1,n=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=s,this.near=n,this.far=r,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,s,n,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=s,this.view.width=n,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,n=i-t,r=i+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let h=(this.right-this.left)/this.view.fullWidth/this.zoom,c=(this.top-this.bottom)/this.view.fullHeight/this.zoom;n+=h*this.view.offsetX,r=n+h*this.view.width,o-=c*this.view.offsetY,l=o-c*this.view.height}this.projectionMatrix.makeOrthographic(n,r,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var Yi=class extends Nt{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var Yv=new Rt,Kv=new Rt,Zv=new Rt;var el=class extends He{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var Jv=new k,Qv=new qi,$v=new k,t1=new k,e1=new k;var i1=new k,s1=new qi,n1=new k,r1=new k;var Lh="\\[\\]\\.:\\/",mm=new RegExp("["+Lh+"]","g"),Dc="[^"+Lh+"]",gm="[^"+Lh.replace("\\.","")+"]",vm=new RegExp("^"+/((?:WC+[\/:])*)/.source.replace("WC",Dc)+/(WCOD+)?/.source.replace("WCOD",gm)+/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Dc)+/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Dc)+"$"),xm=["material","materials","bones","map"],ce=class a{constructor(t,e,i){this.path=e,this.parsedPath=i||a.parseTrackName(e),this.node=a.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new a.Composite(t,e,i):new a(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(mm,"")}static parseTrackName(t){let e=vm.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let n=i.nodeName.substring(s+1);xm.indexOf(n)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=n)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(n){for(let r=0;r<n.length;r++){let o=n[r];if(o.name===e||o.uuid===e)return o;let l=i(o.children);if(l)return l}return null},s=i(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let s=0,n=i.length;s!==n;++s)t[e++]=i[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let s=0,n=i.length;s!==n;++s)i[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,n=i.length;s!==n;++s)i[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let s=0,n=i.length;s!==n;++s)i[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,s=e.propertyName,n=e.propertyIndex;if(t||(t=a.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t)return void console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");if(i){let h=e.objectIndex;switch(i){case"materials":if(!t.material)return void console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);if(!t.material.materials)return void console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);t=t.material.materials;break;case"bones":if(!t.skeleton)return void console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);t=t.skeleton.bones;for(let c=0;c<t.length;c++)if(t[c].name===h){h=c;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material)return void console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);if(!t.material.map)return void console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);t=t.material.map;break;default:if(t[i]===void 0)return void console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);t=t[i]}if(h!==void 0){if(t[h]===void 0)return void console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);t=t[h]}}let r=t[s];if(r===void 0){let h=e.nodeName;return void console.error("THREE.PropertyBinding: Trying to update property for track: "+h+"."+s+" but it wasn't found.",t)}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(n!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry)return void console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);if(!t.geometry.morphAttributes)return void console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);t.morphTargetDictionary[n]!==void 0&&(n=t.morphTargetDictionary[n])}l=this.BindingType.ArrayElement,this.resolvedProperty=r,this.propertyIndex=n}else r.fromArray!==void 0&&r.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=r):Array.isArray(r)?(l=this.BindingType.EntireArray,this.resolvedProperty=r):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ce.Composite=class{constructor(a,t,e){let i=e||ce.parseTrackName(t);this._targetGroup=a,this._bindings=a.subscribe_(t,i)}getValue(a,t){this.bind();let e=this._targetGroup.nCachedObjects_,i=this._bindings[e];i!==void 0&&i.getValue(a,t)}setValue(a,t){let e=this._bindings;for(let i=this._targetGroup.nCachedObjects_,s=e.length;i!==s;++i)e[i].setValue(a,t)}bind(){let a=this._bindings;for(let t=this._targetGroup.nCachedObjects_,e=a.length;t!==e;++t)a[t].bind()}unbind(){let a=this._bindings;for(let t=this._targetGroup.nCachedObjects_,e=a.length;t!==e;++t)a[t].unbind()}},ce.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},ce.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},ce.prototype.GetterByBindingType=[ce.prototype._getValue_direct,ce.prototype._getValue_array,ce.prototype._getValue_arrayElement,ce.prototype._getValue_toArray],ce.prototype.SetterByBindingTypeAndVersioning=[[ce.prototype._setValue_direct,ce.prototype._setValue_direct_setNeedsUpdate,ce.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ce.prototype._setValue_array,ce.prototype._setValue_array_setNeedsUpdate,ce.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ce.prototype._setValue_arrayElement,ce.prototype._setValue_arrayElement_setNeedsUpdate,ce.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ce.prototype._setValue_fromArray,ce.prototype._setValue_fromArray_setNeedsUpdate,ce.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var a1=new Float32Array(1);var o1=new Rt;var l1=new ct;var c1=new k,h1=new k,u1=new k,d1=new k,p1=new k,f1=new k,m1=new k;var g1=new k;var v1=new k,x1=new Rt,y1=new Rt;var _1=new k,b1=new Gt,S1=new Gt;var w1=new k,M1=new k,T1=new k;var E1=new k,A1=new Xs;var R1=new ji;var C1=new k;function Nh(a,t,e,i){let s=(function(n){switch(n){case Ps:case Kc:return{byteLength:1,components:1};case xr:case Zc:case Qs:return{byteLength:2,components:1};case gl:case vl:return{byteLength:2,components:4};case Is:case ml:case cs:return{byteLength:4,components:1};case Jc:case Qc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${n}.`)})(i);switch(e){case 1021:return a*t;case _r:case xl:return a*t/s.components*s.byteLength;case 1030:case 1031:return a*t*2/s.components*s.byteLength;case 1022:return a*t*3/s.components*s.byteLength;case bi:case 1033:return a*t*4/s.components*s.byteLength;case 33776:case 33777:return Math.floor((a+3)/4)*Math.floor((t+3)/4)*8;case 33778:case 33779:return Math.floor((a+3)/4)*Math.floor((t+3)/4)*16;case 35841:case 35843:return Math.max(a,16)*Math.max(t,8)/4;case 35840:case 35842:return Math.max(a,8)*Math.max(t,8)/2;case 36196:case 37492:return Math.floor((a+3)/4)*Math.floor((t+3)/4)*8;case 37496:case 37808:return Math.floor((a+3)/4)*Math.floor((t+3)/4)*16;case 37809:return Math.floor((a+4)/5)*Math.floor((t+3)/4)*16;case 37810:return Math.floor((a+4)/5)*Math.floor((t+4)/5)*16;case 37811:return Math.floor((a+5)/6)*Math.floor((t+4)/5)*16;case 37812:return Math.floor((a+5)/6)*Math.floor((t+5)/6)*16;case 37813:return Math.floor((a+7)/8)*Math.floor((t+4)/5)*16;case 37814:return Math.floor((a+7)/8)*Math.floor((t+5)/6)*16;case 37815:return Math.floor((a+7)/8)*Math.floor((t+7)/8)*16;case 37816:return Math.floor((a+9)/10)*Math.floor((t+4)/5)*16;case 37817:return Math.floor((a+9)/10)*Math.floor((t+5)/6)*16;case 37818:return Math.floor((a+9)/10)*Math.floor((t+7)/8)*16;case 37819:return Math.floor((a+9)/10)*Math.floor((t+9)/10)*16;case 37820:return Math.floor((a+11)/12)*Math.floor((t+9)/10)*16;case 37821:return Math.floor((a+11)/12)*Math.floor((t+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(a/4)*Math.ceil(t/4)*16;case 36283:case 36284:return Math.ceil(a/4)*Math.ceil(t/4)*8;case 36285:case 36286:return Math.ceil(a/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}})),typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function yp(){let a=null,t=!1,e=null,i=null;function s(n,r){e(n,r),i=a.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(i=a.requestAnimationFrame(s),t=!0)},stop:function(){a.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(n){e=n},setContext:function(n){a=n}}}function _m(a){let t=new WeakMap;return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(e){e.isInterleavedBufferAttribute&&(e=e.data);let i=t.get(e);i&&(a.deleteBuffer(i.buffer),t.delete(e))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);return void((!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version}))}let s=t.get(e);if(s===void 0)t.set(e,(function(n,r){let o=n.array,l=n.usage,h=o.byteLength,c=a.createBuffer(),u;if(a.bindBuffer(r,c),a.bufferData(r,o,l),n.onUploadCallback(),o instanceof Float32Array)u=a.FLOAT;else if(typeof Float16Array<"u"&&o instanceof Float16Array)u=a.HALF_FLOAT;else if(o instanceof Uint16Array)u=n.isFloat16BufferAttribute?a.HALF_FLOAT:a.UNSIGNED_SHORT;else if(o instanceof Int16Array)u=a.SHORT;else if(o instanceof Uint32Array)u=a.UNSIGNED_INT;else if(o instanceof Int32Array)u=a.INT;else if(o instanceof Int8Array)u=a.BYTE;else if(o instanceof Uint8Array)u=a.UNSIGNED_BYTE;else{if(!(o instanceof Uint8ClampedArray))throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+o);u=a.UNSIGNED_BYTE}return{buffer:c,type:u,bytesPerElement:o.BYTES_PER_ELEMENT,version:n.version,size:h}})(e,i));else if(s.version<e.version){if(s.size!==e.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");(function(n,r,o){let l=r.array,h=r.updateRanges;if(a.bindBuffer(o,n),h.length===0)a.bufferSubData(o,0,l);else{h.sort((u,d)=>u.start-d.start);let c=0;for(let u=1;u<h.length;u++){let d=h[c],p=h[u];p.start<=d.start+d.count+1?d.count=Math.max(d.count,p.start+p.count-d.start):(++c,h[c]=p)}h.length=c+1;for(let u=0,d=h.length;u<d;u++){let p=h[u];a.bufferSubData(o,p.start*l.BYTES_PER_ELEMENT,l,p.start,p.count)}r.clearUpdateRanges()}r.onUploadCallback()})(s.buffer,e,i),s.version=e.version}}}}var Bt={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:"gl_FragColor = linearToOutputTexel( gl_FragColor );",colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distanceRGBA_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distanceRGBA_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},pt={common:{diffuse:{value:new Gt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ft},alphaMap:{value:null},alphaMapTransform:{value:new Ft},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ft}},envmap:{envMap:{value:null},envMapRotation:{value:new Ft},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ft}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ft}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ft},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ft},normalScale:{value:new ct(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ft},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ft}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ft}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ft}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Gt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Gt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ft},alphaTest:{value:0},uvTransform:{value:new Ft}},sprite:{diffuse:{value:new Gt(16777215)},opacity:{value:1},center:{value:new ct(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ft},alphaMap:{value:null},alphaMapTransform:{value:new Ft},alphaTest:{value:0}}},hs={basic:{uniforms:Ke([pt.common,pt.specularmap,pt.envmap,pt.aomap,pt.lightmap,pt.fog]),vertexShader:Bt.meshbasic_vert,fragmentShader:Bt.meshbasic_frag},lambert:{uniforms:Ke([pt.common,pt.specularmap,pt.envmap,pt.aomap,pt.lightmap,pt.emissivemap,pt.bumpmap,pt.normalmap,pt.displacementmap,pt.fog,pt.lights,{emissive:{value:new Gt(0)}}]),vertexShader:Bt.meshlambert_vert,fragmentShader:Bt.meshlambert_frag},phong:{uniforms:Ke([pt.common,pt.specularmap,pt.envmap,pt.aomap,pt.lightmap,pt.emissivemap,pt.bumpmap,pt.normalmap,pt.displacementmap,pt.fog,pt.lights,{emissive:{value:new Gt(0)},specular:{value:new Gt(1118481)},shininess:{value:30}}]),vertexShader:Bt.meshphong_vert,fragmentShader:Bt.meshphong_frag},standard:{uniforms:Ke([pt.common,pt.envmap,pt.aomap,pt.lightmap,pt.emissivemap,pt.bumpmap,pt.normalmap,pt.displacementmap,pt.roughnessmap,pt.metalnessmap,pt.fog,pt.lights,{emissive:{value:new Gt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Bt.meshphysical_vert,fragmentShader:Bt.meshphysical_frag},toon:{uniforms:Ke([pt.common,pt.aomap,pt.lightmap,pt.emissivemap,pt.bumpmap,pt.normalmap,pt.displacementmap,pt.gradientmap,pt.fog,pt.lights,{emissive:{value:new Gt(0)}}]),vertexShader:Bt.meshtoon_vert,fragmentShader:Bt.meshtoon_frag},matcap:{uniforms:Ke([pt.common,pt.bumpmap,pt.normalmap,pt.displacementmap,pt.fog,{matcap:{value:null}}]),vertexShader:Bt.meshmatcap_vert,fragmentShader:Bt.meshmatcap_frag},points:{uniforms:Ke([pt.points,pt.fog]),vertexShader:Bt.points_vert,fragmentShader:Bt.points_frag},dashed:{uniforms:Ke([pt.common,pt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Bt.linedashed_vert,fragmentShader:Bt.linedashed_frag},depth:{uniforms:Ke([pt.common,pt.displacementmap]),vertexShader:Bt.depth_vert,fragmentShader:Bt.depth_frag},normal:{uniforms:Ke([pt.common,pt.bumpmap,pt.normalmap,pt.displacementmap,{opacity:{value:1}}]),vertexShader:Bt.meshnormal_vert,fragmentShader:Bt.meshnormal_frag},sprite:{uniforms:Ke([pt.sprite,pt.fog]),vertexShader:Bt.sprite_vert,fragmentShader:Bt.sprite_frag},background:{uniforms:{uvTransform:{value:new Ft},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Bt.background_vert,fragmentShader:Bt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ft}},vertexShader:Bt.backgroundCube_vert,fragmentShader:Bt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Bt.cube_vert,fragmentShader:Bt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Bt.equirect_vert,fragmentShader:Bt.equirect_frag},distanceRGBA:{uniforms:Ke([pt.common,pt.displacementmap,{referencePosition:{value:new k},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Bt.distanceRGBA_vert,fragmentShader:Bt.distanceRGBA_frag},shadow:{uniforms:Ke([pt.lights,pt.fog,{color:{value:new Gt(0)},opacity:{value:1}}]),vertexShader:Bt.shadow_vert,fragmentShader:Bt.shadow_frag}};hs.physical={uniforms:Ke([hs.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ft},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ft},clearcoatNormalScale:{value:new ct(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ft},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ft},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ft},sheen:{value:0},sheenColor:{value:new Gt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ft},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ft},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ft},transmissionSamplerSize:{value:new ct},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ft},attenuationDistance:{value:0},attenuationColor:{value:new Gt(0)},specularColor:{value:new Gt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ft},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ft},anisotropyVector:{value:new ct},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ft}}]),vertexShader:Bt.meshphysical_vert,fragmentShader:Bt.meshphysical_frag};var wl={r:0,b:0,g:0},Ln=new Ii,bm=new Rt;function Sm(a,t,e,i,s,n,r){let o=new Gt(0),l,h,c=n===!0?0:1,u=null,d=0,p=null;function m(f){let y=f.isScene===!0?f.background:null;return y&&y.isTexture&&(y=(f.backgroundBlurriness>0?e:t).get(y)),y}function x(f,y){f.getRGB(wl,Ph(a)),i.buffers.color.setClear(wl.r,wl.g,wl.b,y,r)}return{getClearColor:function(){return o},setClearColor:function(f,y=1){o.set(f),c=y,x(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(f){c=f,x(o,c)},render:function(f){let y=!1,v=m(f);v===null?x(o,c):v&&v.isColor&&(x(v,1),y=!0);let g=a.xr.getEnvironmentBlendMode();g==="additive"?i.buffers.color.setClear(0,0,0,1,r):g==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,r),(a.autoClear||y)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),a.clear(a.autoClearColor,a.autoClearDepth,a.autoClearStencil))},addToRenderList:function(f,y){let v=m(y);v&&(v.isCubeTexture||v.mapping===va)?(h===void 0&&(h=new At(new Sn(1,1,1),new Li({name:"BackgroundCubeMaterial",uniforms:In(hs.backgroundCube.uniforms),vertexShader:hs.backgroundCube.vertexShader,fragmentShader:hs.backgroundCube.fragmentShader,side:he,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(g,b,M){this.matrixWorld.copyPosition(M.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),Ln.copy(y.backgroundRotation),Ln.x*=-1,Ln.y*=-1,Ln.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(Ln.y*=-1,Ln.z*=-1),h.material.uniforms.envMap.value=v,h.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(bm.makeRotationFromEuler(Ln)),h.material.toneMapped=Jt.getTransfer(v.colorSpace)!==oe,u===v&&d===v.version&&p===a.toneMapping||(h.material.needsUpdate=!0,u=v,d=v.version,p=a.toneMapping),h.layers.enableAll(),f.unshift(h,h.geometry,h.material,0,0,null)):v&&v.isTexture&&(l===void 0&&(l=new At(new fr(2,2),new Li({name:"BackgroundMaterial",uniforms:In(hs.background.uniforms),vertexShader:hs.background.vertexShader,fragmentShader:hs.background.fragmentShader,side:Zs,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=v,l.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,l.material.toneMapped=Jt.getTransfer(v.colorSpace)!==oe,v.matrixAutoUpdate===!0&&v.updateMatrix(),l.material.uniforms.uvTransform.value.copy(v.matrix),u===v&&d===v.version&&p===a.toneMapping||(l.material.needsUpdate=!0,u=v,d=v.version,p=a.toneMapping),l.layers.enableAll(),f.unshift(l,l.geometry,l.material,0,0,null))},dispose:function(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}}}function wm(a,t){let e=a.getParameter(a.MAX_VERTEX_ATTRIBS),i={},s=h(null),n=s,r=!1;function o(y){return a.bindVertexArray(y)}function l(y){return a.deleteVertexArray(y)}function h(y){let v=[],g=[],b=[];for(let M=0;M<e;M++)v[M]=0,g[M]=0,b[M]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:v,enabledAttributes:g,attributeDivisors:b,object:y,attributes:{},index:null}}function c(){let y=n.newAttributes;for(let v=0,g=y.length;v<g;v++)y[v]=0}function u(y){d(y,0)}function d(y,v){let g=n.newAttributes,b=n.enabledAttributes,M=n.attributeDivisors;g[y]=1,b[y]===0&&(a.enableVertexAttribArray(y),b[y]=1),M[y]!==v&&(a.vertexAttribDivisor(y,v),M[y]=v)}function p(){let y=n.newAttributes,v=n.enabledAttributes;for(let g=0,b=v.length;g<b;g++)v[g]!==y[g]&&(a.disableVertexAttribArray(g),v[g]=0)}function m(y,v,g,b,M,S,E){E===!0?a.vertexAttribIPointer(y,v,g,M,S):a.vertexAttribPointer(y,v,g,b,M,S)}function x(){f(),r=!0,n!==s&&(n=s,o(n.object))}function f(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:function(y,v,g,b,M){let S=!1,E=(function(_,w,T){let A=T.wireframe===!0,R=i[_.id];R===void 0&&(R={},i[_.id]=R);let N=R[w.id];N===void 0&&(N={},R[w.id]=N);let P=N[A];return P===void 0&&(P=h(a.createVertexArray()),N[A]=P),P})(b,g,v);n!==E&&(n=E,o(n.object)),S=(function(_,w,T,A){let R=n.attributes,N=w.attributes,P=0,D=T.getAttributes();for(let U in D)if(D[U].location>=0){let V=R[U],Y=N[U];if(Y===void 0&&(U==="instanceMatrix"&&_.instanceMatrix&&(Y=_.instanceMatrix),U==="instanceColor"&&_.instanceColor&&(Y=_.instanceColor)),V===void 0||V.attribute!==Y||Y&&V.data!==Y.data)return!0;P++}return n.attributesNum!==P||n.index!==A})(y,b,g,M),S&&(function(_,w,T,A){let R={},N=w.attributes,P=0,D=T.getAttributes();for(let U in D)if(D[U].location>=0){let V=N[U];V===void 0&&(U==="instanceMatrix"&&_.instanceMatrix&&(V=_.instanceMatrix),U==="instanceColor"&&_.instanceColor&&(V=_.instanceColor));let Y={};Y.attribute=V,V&&V.data&&(Y.data=V.data),R[U]=Y,P++}n.attributes=R,n.attributesNum=P,n.index=A})(y,b,g,M),M!==null&&t.update(M,a.ELEMENT_ARRAY_BUFFER),(S||r)&&(r=!1,(function(_,w,T,A){c();let R=A.attributes,N=T.getAttributes(),P=w.defaultAttributeValues;for(let D in N){let U=N[D];if(U.location>=0){let V=R[D];if(V===void 0&&(D==="instanceMatrix"&&_.instanceMatrix&&(V=_.instanceMatrix),D==="instanceColor"&&_.instanceColor&&(V=_.instanceColor)),V!==void 0){let Y=V.normalized,it=V.itemSize,O=t.get(V);if(O===void 0)continue;let K=O.buffer,J=O.type,Z=O.bytesPerElement,W=J===a.INT||J===a.UNSIGNED_INT||V.gpuType===ml;if(V.isInterleavedBufferAttribute){let G=V.data,rt=G.stride,dt=V.offset;if(G.isInstancedInterleavedBuffer){for(let I=0;I<U.locationSize;I++)d(U.location+I,G.meshPerAttribute);_.isInstancedMesh!==!0&&A._maxInstanceCount===void 0&&(A._maxInstanceCount=G.meshPerAttribute*G.count)}else for(let I=0;I<U.locationSize;I++)u(U.location+I);a.bindBuffer(a.ARRAY_BUFFER,K);for(let I=0;I<U.locationSize;I++)m(U.location+I,it/U.locationSize,J,Y,rt*Z,(dt+it/U.locationSize*I)*Z,W)}else{if(V.isInstancedBufferAttribute){for(let G=0;G<U.locationSize;G++)d(U.location+G,V.meshPerAttribute);_.isInstancedMesh!==!0&&A._maxInstanceCount===void 0&&(A._maxInstanceCount=V.meshPerAttribute*V.count)}else for(let G=0;G<U.locationSize;G++)u(U.location+G);a.bindBuffer(a.ARRAY_BUFFER,K);for(let G=0;G<U.locationSize;G++)m(U.location+G,it/U.locationSize,J,Y,it*Z,it/U.locationSize*G*Z,W)}}else if(P!==void 0){let Y=P[D];if(Y!==void 0)switch(Y.length){case 2:a.vertexAttrib2fv(U.location,Y);break;case 3:a.vertexAttrib3fv(U.location,Y);break;case 4:a.vertexAttrib4fv(U.location,Y);break;default:a.vertexAttrib1fv(U.location,Y)}}}}p()})(y,v,g,b),M!==null&&a.bindBuffer(a.ELEMENT_ARRAY_BUFFER,t.get(M).buffer))},reset:x,resetDefaultState:f,dispose:function(){x();for(let y in i){let v=i[y];for(let g in v){let b=v[g];for(let M in b)l(b[M].object),delete b[M];delete v[g]}delete i[y]}},releaseStatesOfGeometry:function(y){if(i[y.id]===void 0)return;let v=i[y.id];for(let g in v){let b=v[g];for(let M in b)l(b[M].object),delete b[M];delete v[g]}delete i[y.id]},releaseStatesOfProgram:function(y){for(let v in i){let g=i[v];if(g[y.id]===void 0)continue;let b=g[y.id];for(let M in b)l(b[M].object),delete b[M];delete g[y.id]}},initAttributes:c,enableAttribute:u,disableUnusedAttributes:p}}function Mm(a,t,e){let i;function s(n,r,o){o!==0&&(a.drawArraysInstanced(i,n,r,o),e.update(r,i,o))}this.setMode=function(n){i=n},this.render=function(n,r){a.drawArrays(i,n,r),e.update(r,i,1)},this.renderInstances=s,this.renderMultiDraw=function(n,r,o){if(o===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,n,0,r,0,o);let l=0;for(let h=0;h<o;h++)l+=r[h];e.update(l,i,1)},this.renderMultiDrawInstances=function(n,r,o,l){if(o===0)return;let h=t.get("WEBGL_multi_draw");if(h===null)for(let c=0;c<n.length;c++)s(n[c],r[c],l[c]);else{h.multiDrawArraysInstancedWEBGL(i,n,0,r,0,l,0,o);let c=0;for(let u=0;u<o;u++)c+=r[u]*l[u];e.update(c,i,1)}}}function Tm(a,t,e,i){let s;function n(d){if(d==="highp"){if(a.getShaderPrecisionFormat(a.VERTEX_SHADER,a.HIGH_FLOAT).precision>0&&a.getShaderPrecisionFormat(a.FRAGMENT_SHADER,a.HIGH_FLOAT).precision>0)return"highp";d="mediump"}return d==="mediump"&&a.getShaderPrecisionFormat(a.VERTEX_SHADER,a.MEDIUM_FLOAT).precision>0&&a.getShaderPrecisionFormat(a.FRAGMENT_SHADER,a.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let r=e.precision!==void 0?e.precision:"highp",o=n(r);o!==r&&(console.warn("THREE.WebGLRenderer:",r,"not supported, using",o,"instead."),r=o);let l=e.logarithmicDepthBuffer===!0,h=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),c=a.getParameter(a.MAX_TEXTURE_IMAGE_UNITS),u=a.getParameter(a.MAX_VERTEX_TEXTURE_IMAGE_UNITS);return{isWebGL2:!0,getMaxAnisotropy:function(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let d=t.get("EXT_texture_filter_anisotropic");s=a.getParameter(d.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s},getMaxPrecision:n,textureFormatReadable:function(d){return d===bi||i.convert(d)===a.getParameter(a.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(d){let p=d===Qs&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(d!==Ps&&i.convert(d)!==a.getParameter(a.IMPLEMENTATION_COLOR_READ_TYPE)&&d!==cs&&!p)},precision:r,logarithmicDepthBuffer:l,reversedDepthBuffer:h,maxTextures:c,maxVertexTextures:u,maxTextureSize:a.getParameter(a.MAX_TEXTURE_SIZE),maxCubemapSize:a.getParameter(a.MAX_CUBE_MAP_TEXTURE_SIZE),maxAttributes:a.getParameter(a.MAX_VERTEX_ATTRIBS),maxVertexUniforms:a.getParameter(a.MAX_VERTEX_UNIFORM_VECTORS),maxVaryings:a.getParameter(a.MAX_VARYING_VECTORS),maxFragmentUniforms:a.getParameter(a.MAX_FRAGMENT_UNIFORM_VECTORS),vertexTextures:u>0,maxSamples:a.getParameter(a.MAX_SAMPLES)}}function Em(a){let t=this,e=null,i=0,s=!1,n=!1,r=new rs,o=new Ft,l={value:null,needsUpdate:!1};function h(c,u,d,p){let m=c!==null?c.length:0,x=null;if(m!==0){if(x=l.value,p!==!0||x===null){let f=d+4*m,y=u.matrixWorldInverse;o.getNormalMatrix(y),(x===null||x.length<f)&&(x=new Float32Array(f));for(let v=0,g=d;v!==m;++v,g+=4)r.copy(c[v]).applyMatrix4(y,o),r.normal.toArray(x,g),x[g+3]=r.constant}l.value=x,l.needsUpdate=!0}return t.numPlanes=m,t.numIntersection=0,x}this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(c,u){let d=c.length!==0||u||i!==0||s;return s=u,i=c.length,d},this.beginShadows=function(){n=!0,h(null)},this.endShadows=function(){n=!1},this.setGlobalState=function(c,u){e=h(c,u,0)},this.setState=function(c,u,d){let p=c.clippingPlanes,m=c.clipIntersection,x=c.clipShadows,f=a.get(c);if(!s||p===null||p.length===0||n&&!x)n?h(null):(function(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0})();else{let y=n?0:i,v=4*y,g=f.clippingState||null;l.value=g,g=h(p,u,v,d);for(let b=0;b!==v;++b)g[b]=e[b];f.clippingState=g,this.numIntersection=m?this.numPlanes:0,this.numPlanes+=y}}}function Am(a){let t=new WeakMap;function e(s,n){return n===dl?s.mapping=vr:n===pl&&(s.mapping=Rn),s}function i(s){let n=s.target;n.removeEventListener("dispose",i);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}return{get:function(s){if(s&&s.isTexture){let n=s.mapping;if(n===dl||n===pl){if(t.has(s))return e(t.get(s).texture,s.mapping);{let r=s.image;if(r&&r.height>0){let o=new bo(r.height);return o.fromEquirectangularTexture(a,s),t.set(s,o),s.addEventListener("dispose",i),e(o.texture,s.mapping)}return null}}}return s},dispose:function(){t=new WeakMap}}}var Zd=[.125,.215,.35,.446,.526,.582],Sa=20,Dh=new Ks,Jd=new Gt,Uh=null,zh=0,kh=0,Fh=!1,Dn=(1+Math.sqrt(5))/2,Sr=1/Dn,Qd=[new k(-Dn,Sr,0),new k(Dn,Sr,0),new k(-Sr,0,Dn),new k(Sr,0,Dn),new k(0,Dn,-Sr),new k(0,Dn,Sr),new k(-1,1,-1),new k(1,1,-1),new k(-1,1,1),new k(1,1,1)],Rm=new k,El=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,s=100,n={}){let{size:r=256,position:o=Rm}=n;Uh=this._renderer.getRenderTarget(),zh=this._renderer.getActiveCubeFace(),kh=this._renderer.getActiveMipmapLevel(),Fh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(r);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,i,s,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ep(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=tp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Uh,zh,kh),this._renderer.xr.enabled=Fh,t.scissorTest=!1,Ml(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===vr||t.mapping===Rn?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Uh=this._renderer.getRenderTarget(),zh=this._renderer.getActiveCubeFace(),kh=this._renderer.getActiveMipmapLevel(),Fh=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:Le,minFilter:Le,generateMipmaps:!1,type:Qs,format:bi,colorSpace:Es,depthBuffer:!1},s=$d(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=$d(t,e,i);let{_lodMax:n}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=(function(r){let o=[],l=[],h=[],c=r,u=r-4+1+Zd.length;for(let d=0;d<u;d++){let p=Math.pow(2,c);l.push(p);let m=1/p;d>r-4?m=Zd[d-r+4-1]:d===0&&(m=0),h.push(m);let x=1/(p-2),f=-x,y=1+x,v=[f,f,y,f,y,y,f,f,y,y,f,y],g=6,b=6,M=3,S=2,E=1,_=new Float32Array(M*b*g),w=new Float32Array(S*b*g),T=new Float32Array(E*b*g);for(let R=0;R<g;R++){let N=R%3*2/3-1,P=R>2?0:-1,D=[N,P,0,N+2/3,P,0,N+2/3,P+1,0,N,P,0,N+2/3,P+1,0,N,P+1,0];_.set(D,M*b*R),w.set(v,S*b*R);let U=[R,R,R,R,R,R];T.set(U,E*b*R)}let A=new Nt;A.setAttribute("position",new Qt(_,M)),A.setAttribute("uv",new Qt(w,S)),A.setAttribute("faceIndex",new Qt(T,E)),o.push(A),c>4&&c--}return{lodPlanes:o,sizeLods:l,sigmas:h}})(n)),this._blurMaterial=(function(r,o,l){let h=new Float32Array(Sa),c=new k(0,1,0);return new Li({name:"SphericalGaussianBlur",defines:{n:Sa,CUBEUV_TEXEL_WIDTH:1/o,CUBEUV_TEXEL_HEIGHT:1/l,CUBEUV_MAX_MIP:`${r}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:h},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:c}},vertexShader:Yh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Js,depthTest:!1,depthWrite:!1})})(n,t,e)}return s}_compileMaterial(t){let e=new At(this._lodPlanes[0],t);this._renderer.compile(e,Dh)}_sceneToCubeUV(t,e,i,s,n){let r=new He(90,1,e,i),o=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,c=h.autoClear,u=h.toneMapping;h.getClearColor(Jd),h.toneMapping=Cs,h.autoClear=!1,h.state.buffers.depth.getReversed()&&(h.setRenderTarget(s),h.clearDepth(),h.setRenderTarget(null));let d=new Jr({name:"PMREM.Background",side:he,depthWrite:!1,depthTest:!1}),p=new At(new Sn,d),m=!1,x=t.background;x?x.isColor&&(d.color.copy(x),t.background=null,m=!0):(d.color.copy(Jd),m=!0);for(let f=0;f<6;f++){let y=f%3;y===0?(r.up.set(0,o[f],0),r.position.set(n.x,n.y,n.z),r.lookAt(n.x+l[f],n.y,n.z)):y===1?(r.up.set(0,0,o[f]),r.position.set(n.x,n.y,n.z),r.lookAt(n.x,n.y+l[f],n.z)):(r.up.set(0,o[f],0),r.position.set(n.x,n.y,n.z),r.lookAt(n.x,n.y,n.z+l[f]));let v=this._cubeSize;Ml(s,y*v,f>2?v:0,v,v),h.setRenderTarget(s),m&&h.render(p,r),h.render(t,r)}p.geometry.dispose(),p.material.dispose(),h.toneMapping=u,h.autoClear=c,t.background=x}_textureToCubeUV(t,e){let i=this._renderer,s=t.mapping===vr||t.mapping===Rn;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=ep()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=tp());let n=s?this._cubemapMaterial:this._equirectMaterial,r=new At(this._lodPlanes[0],n);n.uniforms.envMap.value=t;let o=this._cubeSize;Ml(e,0,0,3*o,2*o),i.setRenderTarget(e),i.render(r,Dh)}_applyPMREM(t){let e=this._renderer,i=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let n=1;n<s;n++){let r=Math.sqrt(this._sigmas[n]*this._sigmas[n]-this._sigmas[n-1]*this._sigmas[n-1]),o=Qd[(s-n-1)%Qd.length];this._blur(t,n-1,n,r,o)}e.autoClear=i}_blur(t,e,i,s,n){let r=this._pingPongRenderTarget;this._halfBlur(t,r,e,i,s,"latitudinal",n),this._halfBlur(r,t,i,i,s,"longitudinal",n)}_halfBlur(t,e,i,s,n,r,o){let l=this._renderer,h=this._blurMaterial;r!=="latitudinal"&&r!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let c=new At(this._lodPlanes[s],h),u=h.uniforms,d=this._sizeLods[i]-1,p=isFinite(n)?Math.PI/(2*d):2*Math.PI/39,m=n/p,x=isFinite(n)?1+Math.floor(3*m):Sa;x>Sa&&console.warn(`sigmaRadians, ${n}, is too large and will clip, as it requested ${x} samples when the maximum is set to 20`);let f=[],y=0;for(let b=0;b<Sa;++b){let M=b/m,S=Math.exp(-M*M/2);f.push(S),b===0?y+=S:b<x&&(y+=2*S)}for(let b=0;b<f.length;b++)f[b]=f[b]/y;u.envMap.value=t.texture,u.samples.value=x,u.weights.value=f,u.latitudinal.value=r==="latitudinal",o&&(u.poleAxis.value=o);let{_lodMax:v}=this;u.dTheta.value=p,u.mipInt.value=v-i;let g=this._sizeLods[s];Ml(e,3*g*(s>v-4?s-v+4:0),4*(this._cubeSize-g),3*g,2*g),l.setRenderTarget(e),l.render(c,Dh)}};function $d(a,t,e){let i=new li(a,t,e);return i.texture.mapping=va,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function Ml(a,t,e,i,s){a.viewport.set(t,e,i,s),a.scissor.set(t,e,i,s)}function tp(){return new Li({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Yh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Js,depthTest:!1,depthWrite:!1})}function ep(){return new Li({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Yh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Js,depthTest:!1,depthWrite:!1})}function Yh(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Cm(a){let t=new WeakMap,e=null;function i(s){let n=s.target;n.removeEventListener("dispose",i);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}return{get:function(s){if(s&&s.isTexture){let n=s.mapping,r=n===dl||n===pl,o=n===vr||n===Rn;if(r||o){let l=t.get(s),h=l!==void 0?l.texture.pmremVersion:0;if(s.isRenderTargetTexture&&s.pmremVersion!==h)return e===null&&(e=new El(a)),l=r?e.fromEquirectangular(s,l):e.fromCubemap(s,l),l.texture.pmremVersion=s.pmremVersion,t.set(s,l),l.texture;if(l!==void 0)return l.texture;{let c=s.image;return r&&c&&c.height>0||o&&c&&(function(u){let d=0,p=6;for(let m=0;m<p;m++)u[m]!==void 0&&d++;return d===p})(c)?(e===null&&(e=new El(a)),l=r?e.fromEquirectangular(s):e.fromCubemap(s),l.texture.pmremVersion=s.pmremVersion,t.set(s,l),s.addEventListener("dispose",i),l.texture):null}}}return s},dispose:function(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}}}function Pm(a){let t={};function e(i){if(t[i]!==void 0)return t[i];let s;switch(i){case"WEBGL_depth_texture":s=a.getExtension("WEBGL_depth_texture")||a.getExtension("MOZ_WEBGL_depth_texture")||a.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=a.getExtension("EXT_texture_filter_anisotropic")||a.getExtension("MOZ_EXT_texture_filter_anisotropic")||a.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=a.getExtension("WEBGL_compressed_texture_s3tc")||a.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||a.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=a.getExtension("WEBGL_compressed_texture_pvrtc")||a.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=a.getExtension(i)}return t[i]=s,s}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let s=e(i);return s===null&&lr("THREE.WebGLRenderer: "+i+" extension not supported."),s}}}function Im(a,t,e,i){let s={},n=new WeakMap;function r(l){let h=l.target;h.index!==null&&t.remove(h.index);for(let u in h.attributes)t.remove(h.attributes[u]);h.removeEventListener("dispose",r),delete s[h.id];let c=n.get(h);c&&(t.remove(c),n.delete(h)),i.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,e.memory.geometries--}function o(l){let h=[],c=l.index,u=l.attributes.position,d=0;if(c!==null){let x=c.array;d=c.version;for(let f=0,y=x.length;f<y;f+=3){let v=x[f+0],g=x[f+1],b=x[f+2];h.push(v,g,g,b,b,v)}}else{if(u===void 0)return;{let x=u.array;d=u.version;for(let f=0,y=x.length/3-1;f<y;f+=3){let v=f+0,g=f+1,b=f+2;h.push(v,g,g,b,b,v)}}}let p=new(Ch(h)?ta:$r)(h,1);p.version=d;let m=n.get(l);m&&t.remove(m),n.set(l,p)}return{get:function(l,h){return s[h.id]===!0||(h.addEventListener("dispose",r),s[h.id]=!0,e.memory.geometries++),h},update:function(l){let h=l.attributes;for(let c in h)t.update(h[c],a.ARRAY_BUFFER)},getWireframeAttribute:function(l){let h=n.get(l);if(h){let c=l.index;c!==null&&h.version<c.version&&o(l)}else o(l);return n.get(l)}}}function Lm(a,t,e){let i,s,n;function r(o,l,h){h!==0&&(a.drawElementsInstanced(i,l,s,o*n,h),e.update(l,i,h))}this.setMode=function(o){i=o},this.setIndex=function(o){s=o.type,n=o.bytesPerElement},this.render=function(o,l){a.drawElements(i,l,s,o*n),e.update(l,i,1)},this.renderInstances=r,this.renderMultiDraw=function(o,l,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,l,0,s,o,0,h);let c=0;for(let u=0;u<h;u++)c+=l[u];e.update(c,i,1)},this.renderMultiDrawInstances=function(o,l,h,c){if(h===0)return;let u=t.get("WEBGL_multi_draw");if(u===null)for(let d=0;d<o.length;d++)r(o[d]/n,l[d],c[d]);else{u.multiDrawElementsInstancedWEBGL(i,l,0,s,o,0,c,0,h);let d=0;for(let p=0;p<h;p++)d+=l[p]*c[p];e.update(d,i,1)}}}function Nm(a){let t={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:{geometries:0,textures:0},render:t,programs:null,autoReset:!0,reset:function(){t.calls=0,t.triangles=0,t.points=0,t.lines=0},update:function(e,i,s){switch(t.calls++,i){case a.TRIANGLES:t.triangles+=s*(e/3);break;case a.LINES:t.lines+=s*(e/2);break;case a.LINE_STRIP:t.lines+=s*(e-1);break;case a.LINE_LOOP:t.lines+=s*e;break;case a.POINTS:t.points+=s*e;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",i)}}}}function Dm(a,t,e){let i=new WeakMap,s=new se;return{update:function(n,r,o){let l=n.morphTargetInfluences,h=r.morphAttributes.position||r.morphAttributes.normal||r.morphAttributes.color,c=h!==void 0?h.length:0,u=i.get(r);if(u===void 0||u.count!==c){let _=function(){S.dispose(),i.delete(r),r.removeEventListener("dispose",_)};u!==void 0&&u.texture.dispose();let d=r.morphAttributes.position!==void 0,p=r.morphAttributes.normal!==void 0,m=r.morphAttributes.color!==void 0,x=r.morphAttributes.position||[],f=r.morphAttributes.normal||[],y=r.morphAttributes.color||[],v=0;d===!0&&(v=1),p===!0&&(v=2),m===!0&&(v=3);let g=r.attributes.position.count*v,b=1;g>t.maxTextureSize&&(b=Math.ceil(g/t.maxTextureSize),g=t.maxTextureSize);let M=new Float32Array(g*b*4*c),S=new Kr(M,g,b,c);S.type=cs,S.needsUpdate=!0;let E=4*v;for(let w=0;w<c;w++){let T=x[w],A=f[w],R=y[w],N=g*b*4*w;for(let P=0;P<T.count;P++){let D=P*E;d===!0&&(s.fromBufferAttribute(T,P),M[N+D+0]=s.x,M[N+D+1]=s.y,M[N+D+2]=s.z,M[N+D+3]=0),p===!0&&(s.fromBufferAttribute(A,P),M[N+D+4]=s.x,M[N+D+5]=s.y,M[N+D+6]=s.z,M[N+D+7]=0),m===!0&&(s.fromBufferAttribute(R,P),M[N+D+8]=s.x,M[N+D+9]=s.y,M[N+D+10]=s.z,M[N+D+11]=R.itemSize===4?s.w:1)}}u={count:c,texture:S,size:new ct(g,b)},i.set(r,u),r.addEventListener("dispose",_)}if(n.isInstancedMesh===!0&&n.morphTexture!==null)o.getUniforms().setValue(a,"morphTexture",n.morphTexture,e);else{let d=0;for(let m=0;m<l.length;m++)d+=l[m];let p=r.morphTargetsRelative?1:1-d;o.getUniforms().setValue(a,"morphTargetBaseInfluence",p),o.getUniforms().setValue(a,"morphTargetInfluences",l)}o.getUniforms().setValue(a,"morphTargetsTexture",u.texture,e),o.getUniforms().setValue(a,"morphTargetsTextureSize",u.size)}}}function Um(a,t,e,i){let s=new WeakMap;function n(r){let o=r.target;o.removeEventListener("dispose",n),e.remove(o.instanceMatrix),o.instanceColor!==null&&e.remove(o.instanceColor)}return{update:function(r){let o=i.render.frame,l=r.geometry,h=t.get(r,l);if(s.get(h)!==o&&(t.update(h),s.set(h,o)),r.isInstancedMesh&&(r.hasEventListener("dispose",n)===!1&&r.addEventListener("dispose",n),s.get(r)!==o&&(e.update(r.instanceMatrix,a.ARRAY_BUFFER),r.instanceColor!==null&&e.update(r.instanceColor,a.ARRAY_BUFFER),s.set(r,o))),r.isSkinnedMesh){let c=r.skeleton;s.get(c)!==o&&(c.update(),s.set(c,o))}return h},dispose:function(){s=new WeakMap}}}var _p=new oi,ip=new Mn(1,1),bp=new Kr,Sp=new yo,wp=new ea,sp=[],np=[],rp=new Float32Array(16),ap=new Float32Array(9),op=new Float32Array(4);function Mr(a,t,e){let i=a[0];if(i<=0||i>0)return a;let s=t*e,n=sp[s];if(n===void 0&&(n=new Float32Array(s),sp[s]=n),t!==0){i.toArray(n,0);for(let r=1,o=0;r!==t;++r)o+=e,a[r].toArray(n,o)}return n}function Ne(a,t){if(a.length!==t.length)return!1;for(let e=0,i=a.length;e<i;e++)if(a[e]!==t[e])return!1;return!0}function De(a,t){for(let e=0,i=t.length;e<i;e++)a[e]=t[e]}function Rl(a,t){let e=np[t];e===void 0&&(e=new Int32Array(t),np[t]=e);for(let i=0;i!==t;++i)e[i]=a.allocateTextureUnit();return e}function zm(a,t){let e=this.cache;e[0]!==t&&(a.uniform1f(this.addr,t),e[0]=t)}function km(a,t){let e=this.cache;if(t.x!==void 0)e[0]===t.x&&e[1]===t.y||(a.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ne(e,t))return;a.uniform2fv(this.addr,t),De(e,t)}}function Fm(a,t){let e=this.cache;if(t.x!==void 0)e[0]===t.x&&e[1]===t.y&&e[2]===t.z||(a.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)e[0]===t.r&&e[1]===t.g&&e[2]===t.b||(a.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ne(e,t))return;a.uniform3fv(this.addr,t),De(e,t)}}function Om(a,t){let e=this.cache;if(t.x!==void 0)e[0]===t.x&&e[1]===t.y&&e[2]===t.z&&e[3]===t.w||(a.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ne(e,t))return;a.uniform4fv(this.addr,t),De(e,t)}}function Bm(a,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ne(e,t))return;a.uniformMatrix2fv(this.addr,!1,t),De(e,t)}else{if(Ne(e,i))return;op.set(i),a.uniformMatrix2fv(this.addr,!1,op),De(e,i)}}function Hm(a,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ne(e,t))return;a.uniformMatrix3fv(this.addr,!1,t),De(e,t)}else{if(Ne(e,i))return;ap.set(i),a.uniformMatrix3fv(this.addr,!1,ap),De(e,i)}}function Vm(a,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ne(e,t))return;a.uniformMatrix4fv(this.addr,!1,t),De(e,t)}else{if(Ne(e,i))return;rp.set(i),a.uniformMatrix4fv(this.addr,!1,rp),De(e,i)}}function Wm(a,t){let e=this.cache;e[0]!==t&&(a.uniform1i(this.addr,t),e[0]=t)}function Gm(a,t){let e=this.cache;if(t.x!==void 0)e[0]===t.x&&e[1]===t.y||(a.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ne(e,t))return;a.uniform2iv(this.addr,t),De(e,t)}}function qm(a,t){let e=this.cache;if(t.x!==void 0)e[0]===t.x&&e[1]===t.y&&e[2]===t.z||(a.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ne(e,t))return;a.uniform3iv(this.addr,t),De(e,t)}}function jm(a,t){let e=this.cache;if(t.x!==void 0)e[0]===t.x&&e[1]===t.y&&e[2]===t.z&&e[3]===t.w||(a.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ne(e,t))return;a.uniform4iv(this.addr,t),De(e,t)}}function Xm(a,t){let e=this.cache;e[0]!==t&&(a.uniform1ui(this.addr,t),e[0]=t)}function Ym(a,t){let e=this.cache;if(t.x!==void 0)e[0]===t.x&&e[1]===t.y||(a.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ne(e,t))return;a.uniform2uiv(this.addr,t),De(e,t)}}function Km(a,t){let e=this.cache;if(t.x!==void 0)e[0]===t.x&&e[1]===t.y&&e[2]===t.z||(a.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ne(e,t))return;a.uniform3uiv(this.addr,t),De(e,t)}}function Zm(a,t){let e=this.cache;if(t.x!==void 0)e[0]===t.x&&e[1]===t.y&&e[2]===t.z&&e[3]===t.w||(a.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ne(e,t))return;a.uniform4uiv(this.addr,t),De(e,t)}}function Jm(a,t,e){let i=this.cache,s=e.allocateTextureUnit(),n;i[0]!==s&&(a.uniform1i(this.addr,s),i[0]=s),this.type===a.SAMPLER_2D_SHADOW?(ip.compareFunction=ba,n=ip):n=_p,e.setTexture2D(t||n,s)}function Qm(a,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(a.uniform1i(this.addr,s),i[0]=s),e.setTexture3D(t||Sp,s)}function $m(a,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(a.uniform1i(this.addr,s),i[0]=s),e.setTextureCube(t||wp,s)}function t0(a,t,e){let i=this.cache,s=e.allocateTextureUnit();i[0]!==s&&(a.uniform1i(this.addr,s),i[0]=s),e.setTexture2DArray(t||bp,s)}function e0(a,t){a.uniform1fv(this.addr,t)}function i0(a,t){let e=Mr(t,this.size,2);a.uniform2fv(this.addr,e)}function s0(a,t){let e=Mr(t,this.size,3);a.uniform3fv(this.addr,e)}function n0(a,t){let e=Mr(t,this.size,4);a.uniform4fv(this.addr,e)}function r0(a,t){let e=Mr(t,this.size,4);a.uniformMatrix2fv(this.addr,!1,e)}function a0(a,t){let e=Mr(t,this.size,9);a.uniformMatrix3fv(this.addr,!1,e)}function o0(a,t){let e=Mr(t,this.size,16);a.uniformMatrix4fv(this.addr,!1,e)}function l0(a,t){a.uniform1iv(this.addr,t)}function c0(a,t){a.uniform2iv(this.addr,t)}function h0(a,t){a.uniform3iv(this.addr,t)}function u0(a,t){a.uniform4iv(this.addr,t)}function d0(a,t){a.uniform1uiv(this.addr,t)}function p0(a,t){a.uniform2uiv(this.addr,t)}function f0(a,t){a.uniform3uiv(this.addr,t)}function m0(a,t){a.uniform4uiv(this.addr,t)}function g0(a,t,e){let i=this.cache,s=t.length,n=Rl(e,s);Ne(i,n)||(a.uniform1iv(this.addr,n),De(i,n));for(let r=0;r!==s;++r)e.setTexture2D(t[r]||_p,n[r])}function v0(a,t,e){let i=this.cache,s=t.length,n=Rl(e,s);Ne(i,n)||(a.uniform1iv(this.addr,n),De(i,n));for(let r=0;r!==s;++r)e.setTexture3D(t[r]||Sp,n[r])}function x0(a,t,e){let i=this.cache,s=t.length,n=Rl(e,s);Ne(i,n)||(a.uniform1iv(this.addr,n),De(i,n));for(let r=0;r!==s;++r)e.setTextureCube(t[r]||wp,n[r])}function y0(a,t,e){let i=this.cache,s=t.length,n=Rl(e,s);Ne(i,n)||(a.uniform1iv(this.addr,n),De(i,n));for(let r=0;r!==s;++r)e.setTexture2DArray(t[r]||bp,n[r])}var Bh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=(function(s){switch(s){case 5126:return zm;case 35664:return km;case 35665:return Fm;case 35666:return Om;case 35674:return Bm;case 35675:return Hm;case 35676:return Vm;case 5124:case 35670:return Wm;case 35667:case 35671:return Gm;case 35668:case 35672:return qm;case 35669:case 35673:return jm;case 5125:return Xm;case 36294:return Ym;case 36295:return Km;case 36296:return Zm;case 35678:case 36198:case 36298:case 36306:case 35682:return Jm;case 35679:case 36299:case 36307:return Qm;case 35680:case 36300:case 36308:case 36293:return $m;case 36289:case 36303:case 36311:case 36292:return t0}})(e.type)}},Hh=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=(function(s){switch(s){case 5126:return e0;case 35664:return i0;case 35665:return s0;case 35666:return n0;case 35674:return r0;case 35675:return a0;case 35676:return o0;case 5124:case 35670:return l0;case 35667:case 35671:return c0;case 35668:case 35672:return h0;case 35669:case 35673:return u0;case 5125:return d0;case 36294:return p0;case 36295:return f0;case 36296:return m0;case 35678:case 36198:case 36298:case 36306:case 35682:return g0;case 35679:case 36299:case 36307:return v0;case 35680:case 36300:case 36308:case 36293:return x0;case 36289:case 36303:case 36311:case 36292:return y0}})(e.type)}},Vh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let s=this.seq;for(let n=0,r=s.length;n!==r;++n){let o=s[n];o.setValue(t,e[o.id],i)}}},Oh=/(\w+)(\])?(\[|\.)?/g;function lp(a,t){a.seq.push(t),a.map[t.id]=t}function _0(a,t,e){let i=a.name,s=i.length;for(Oh.lastIndex=0;;){let n=Oh.exec(i),r=Oh.lastIndex,o=n[1],l=n[2]==="]",h=n[3];if(l&&(o|=0),h===void 0||h==="["&&r+2===s){lp(e,h===void 0?new Bh(o,a,t):new Hh(o,a,t));break}{let c=e.map[o];c===void 0&&(c=new Vh(o),lp(e,c)),e=c}}}var wr=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<i;++s){let n=t.getActiveUniform(e,s);_0(n,t.getUniformLocation(e,n.name),this)}}setValue(t,e,i,s){let n=this.map[e];n!==void 0&&n.setValue(t,i,s)}setOptional(t,e,i){let s=e[i];s!==void 0&&this.setValue(t,i,s)}static upload(t,e,i,s){for(let n=0,r=e.length;n!==r;++n){let o=e[n],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let i=[];for(let s=0,n=t.length;s!==n;++s){let r=t[s];r.id in e&&i.push(r)}return i}};function cp(a,t,e){let i=a.createShader(t);return a.shaderSource(i,e),a.compileShader(i),i}var b0=0,hp=new Ft;function up(a,t,e){let i=a.getShaderParameter(t,a.COMPILE_STATUS),s=(a.getShaderInfoLog(t)||"").trim();if(i&&s==="")return"";let n=/ERROR: 0:(\d+)/.exec(s);if(n){let r=parseInt(n[1]);return e.toUpperCase()+`

`+s+`

`+(function(o,l){let h=o.split(`
`),c=[],u=Math.max(l-6,0),d=Math.min(l+6,h.length);for(let p=u;p<d;p++){let m=p+1;c.push(`${m===l?">":" "} ${m}: ${h[p]}`)}return c.join(`
`)})(a.getShaderSource(t),r)}return s}function S0(a,t){let e=(function(i){Jt._getMatrix(hp,Jt.workingColorSpace,i);let s=`mat3( ${hp.elements.map(n=>n.toFixed(4))} )`;switch(Jt.getTransfer(i)){case jr:return[s,"LinearTransferOETF"];case oe:return[s,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[s,"LinearTransferOETF"]}})(t);return[`vec4 ${a}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function w0(a,t){let e;switch(t){case bd:e="Linear";break;case Sd:e="Reinhard";break;case wd:e="Cineon";break;case Md:e="ACESFilmic";break;case Ed:e="AgX";break;case Ad:e="Neutral";break;case Td:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+a+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Tl=new k;function M0(){return Jt.getLuminanceCoefficients(Tl),["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${Tl.x.toFixed(4)}, ${Tl.y.toFixed(4)}, ${Tl.z.toFixed(4)} );`,"	return dot( weights, rgb );","}"].join(`
`)}function wa(a){return a!==""}function dp(a,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return a.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function pp(a,t){return a.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var T0=/^[ \t]*#include +<([\w\d./]+)>/gm;function Wh(a){return a.replace(T0,A0)}var E0=new Map;function A0(a,t){let e=Bt[t];if(e===void 0){let i=E0.get(t);if(i===void 0)throw new Error("Can not resolve #include <"+t+">");e=Bt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i)}return Wh(e)}var R0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function fp(a){return a.replace(R0,C0)}function C0(a,t,e,i){let s="";for(let n=parseInt(t);n<parseInt(e);n++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+n+" ]").replace(/UNROLLED_LOOP_INDEX/g,n);return s}function mp(a){let t=`precision ${a.precision} float;
	precision ${a.precision} int;
	precision ${a.precision} sampler2D;
	precision ${a.precision} samplerCube;
	precision ${a.precision} sampler3D;
	precision ${a.precision} sampler2DArray;
	precision ${a.precision} sampler2DShadow;
	precision ${a.precision} samplerCubeShadow;
	precision ${a.precision} sampler2DArrayShadow;
	precision ${a.precision} isampler2D;
	precision ${a.precision} isampler3D;
	precision ${a.precision} isamplerCube;
	precision ${a.precision} isampler2DArray;
	precision ${a.precision} usampler2D;
	precision ${a.precision} usampler3D;
	precision ${a.precision} usamplerCube;
	precision ${a.precision} usampler2DArray;
	`;return a.precision==="highp"?t+=`
#define HIGH_PRECISION`:a.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:a.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function P0(a,t,e,i){let s=a.getContext(),n=e.defines,r=e.vertexShader,o=e.fragmentShader,l=(function(A){let R="SHADOWMAP_TYPE_BASIC";return A.shadowMapType===Gc?R="SHADOWMAP_TYPE_PCF":A.shadowMapType===td?R="SHADOWMAP_TYPE_PCF_SOFT":A.shadowMapType===ls&&(R="SHADOWMAP_TYPE_VSM"),R})(e),h=(function(A){let R="ENVMAP_TYPE_CUBE";if(A.envMap)switch(A.envMapMode){case vr:case Rn:R="ENVMAP_TYPE_CUBE";break;case va:R="ENVMAP_TYPE_CUBE_UV"}return R})(e),c=(function(A){let R="ENVMAP_MODE_REFLECTION";return A.envMap&&A.envMapMode===Rn&&(R="ENVMAP_MODE_REFRACTION"),R})(e),u=(function(A){let R="ENVMAP_BLENDING_NONE";if(A.envMap)switch(A.combine){case xd:R="ENVMAP_BLENDING_MULTIPLY";break;case yd:R="ENVMAP_BLENDING_MIX";break;case _d:R="ENVMAP_BLENDING_ADD"}return R})(e),d=(function(A){let R=A.envMapCubeUVHeight;if(R===null)return null;let N=Math.log2(R)-2,P=1/R;return{texelWidth:1/(3*Math.max(Math.pow(2,N),112)),texelHeight:P,maxMip:N}})(e),p=(function(A){return[A.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",A.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(wa).join(`
`)})(e),m=(function(A){let R=[];for(let N in A){let P=A[N];P!==!1&&R.push("#define "+N+" "+P)}return R.join(`
`)})(n),x=s.createProgram(),f,y,v=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(wa).join(`
`),f.length>0&&(f+=`
`),y=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(wa).join(`
`),y.length>0&&(y+=`
`)):(f=[mp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(wa).join(`
`),y=[mp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.envMap?"#define "+c:"",e.envMap?"#define "+u:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Cs?"#define TONE_MAPPING":"",e.toneMapping!==Cs?Bt.tonemapping_pars_fragment:"",e.toneMapping!==Cs?w0("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Bt.colorspace_pars_fragment,S0("linearToOutputTexel",e.outputColorSpace),M0(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(wa).join(`
`)),r=Wh(r),r=dp(r,e),r=pp(r,e),o=Wh(o),o=dp(o,e),o=pp(o,e),r=fp(r),o=fp(o),e.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,f=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+f,y=["#define varying in",e.glslVersion===Pn?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Pn?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+y);let g=v+f+r,b=v+y+o,M=cp(s,s.VERTEX_SHADER,g),S=cp(s,s.FRAGMENT_SHADER,b);function E(A){if(a.debug.checkShaderErrors){let R=s.getProgramInfoLog(x)||"",N=s.getShaderInfoLog(M)||"",P=s.getShaderInfoLog(S)||"",D=R.trim(),U=N.trim(),V=P.trim(),Y=!0,it=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(Y=!1,typeof a.debug.onShaderError=="function")a.debug.onShaderError(s,x,M,S);else{let O=up(s,M,"vertex"),K=up(s,S,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+D+`
`+O+`
`+K)}else D!==""?console.warn("THREE.WebGLProgram: Program Info Log:",D):U!==""&&V!==""||(it=!1);it&&(A.diagnostics={runnable:Y,programLog:D,vertexShader:{log:U,prefix:f},fragmentShader:{log:V,prefix:y}})}s.deleteShader(M),s.deleteShader(S),_=new wr(s,x),w=(function(R,N){let P={},D=R.getProgramParameter(N,R.ACTIVE_ATTRIBUTES);for(let U=0;U<D;U++){let V=R.getActiveAttrib(N,U),Y=V.name,it=1;V.type===R.FLOAT_MAT2&&(it=2),V.type===R.FLOAT_MAT3&&(it=3),V.type===R.FLOAT_MAT4&&(it=4),P[Y]={type:V.type,location:R.getAttribLocation(N,Y),locationSize:it}}return P})(s,x)}let _,w;s.attachShader(x,M),s.attachShader(x,S),e.index0AttributeName!==void 0?s.bindAttribLocation(x,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x),this.getUniforms=function(){return _===void 0&&E(this),_},this.getAttributes=function(){return w===void 0&&E(this),w};let T=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=s.getProgramParameter(x,37297)),T},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=b0++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=M,this.fragmentShader=S,this}var I0=0,Gh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,i=t.fragmentShader,s=this._getShaderStage(e),n=this._getShaderStage(i),r=this._getShaderCacheForMaterial(t);return r.has(s)===!1&&(r.add(s),s.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new qh(t),e.set(t,i)),i}},qh=class{constructor(t){this.id=I0++,this.code=t,this.usedTimes=0}};function L0(a,t,e,i,s,n,r){let o=new Zr,l=new Gh,h=new Set,c=[],u=s.logarithmicDepthBuffer,d=s.vertexTextures,p=s.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(f){return h.add(f),f===0?"uv":`uv${f}`}return{getParameters:function(f,y,v,g,b){let M=g.fog,S=b.geometry,E=f.isMeshStandardMaterial?g.environment:null,_=(f.isMeshStandardMaterial?e:t).get(f.envMap||E),w=_&&_.mapping===va?_.image.height:null,T=m[f.type];f.precision!==null&&(p=s.getMaxPrecision(f.precision),p!==f.precision&&console.warn("THREE.WebGLProgram.getParameters:",f.precision,"not supported, using",p,"instead."));let A=S.morphAttributes.position||S.morphAttributes.normal||S.morphAttributes.color,R=A!==void 0?A.length:0,N,P,D,U,V=0;if(S.morphAttributes.position!==void 0&&(V=1),S.morphAttributes.normal!==void 0&&(V=2),S.morphAttributes.color!==void 0&&(V=3),T){let je=hs[T];N=je.vertexShader,P=je.fragmentShader}else N=f.vertexShader,P=f.fragmentShader,l.update(f),D=l.getVertexShaderID(f),U=l.getFragmentShaderID(f);let Y=a.getRenderTarget(),it=a.state.buffers.depth.getReversed(),O=b.isInstancedMesh===!0,K=b.isBatchedMesh===!0,J=!!f.map,Z=!!f.matcap,W=!!_,G=!!f.aoMap,rt=!!f.lightMap,dt=!!f.bumpMap,I=!!f.normalMap,L=!!f.displacementMap,X=!!f.emissiveMap,H=!!f.metalnessMap,C=!!f.roughnessMap,F=f.anisotropy>0,j=f.clearcoat>0,B=f.dispersion>0,st=f.iridescence>0,Q=f.sheen>0,$=f.transmission>0,ht=F&&!!f.anisotropyMap,mt=j&&!!f.clearcoatMap,ut=j&&!!f.clearcoatNormalMap,yt=j&&!!f.clearcoatRoughnessMap,wt=st&&!!f.iridescenceMap,Tt=st&&!!f.iridescenceThicknessMap,Xt=Q&&!!f.sheenColorMap,ee=Q&&!!f.sheenRoughnessMap,ie=!!f.specularMap,gt=!!f.specularColorMap,Et=!!f.specularIntensityMap,qt=$&&!!f.transmissionMap,qe=$&&!!f.thicknessMap,St=!!f.gradientMap,re=!!f.alphaMap,Yt=f.alphaTest>0,Fi=!!f.alphaHash,gs=!!f.extensions,q=Cs;f.toneMapped&&(Y!==null&&Y.isXRRenderTarget!==!0||(q=a.toneMapping));let ze={shaderID:T,shaderType:f.type,shaderName:f.name,vertexShader:N,fragmentShader:P,defines:f.defines,customVertexShaderID:D,customFragmentShaderID:U,isRawShaderMaterial:f.isRawShaderMaterial===!0,glslVersion:f.glslVersion,precision:p,batching:K,batchingColor:K&&b._colorsTexture!==null,instancing:O,instancingColor:O&&b.instanceColor!==null,instancingMorph:O&&b.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:Y===null?a.outputColorSpace:Y.isXRRenderTarget===!0?Y.texture.colorSpace:Es,alphaToCoverage:!!f.alphaToCoverage,map:J,matcap:Z,envMap:W,envMapMode:W&&_.mapping,envMapCubeUVHeight:w,aoMap:G,lightMap:rt,bumpMap:dt,normalMap:I,displacementMap:d&&L,emissiveMap:X,normalMapObjectSpace:I&&f.normalMapType===Dd,normalMapTangentSpace:I&&f.normalMapType===Nd,metalnessMap:H,roughnessMap:C,anisotropy:F,anisotropyMap:ht,clearcoat:j,clearcoatMap:mt,clearcoatNormalMap:ut,clearcoatRoughnessMap:yt,dispersion:B,iridescence:st,iridescenceMap:wt,iridescenceThicknessMap:Tt,sheen:Q,sheenColorMap:Xt,sheenRoughnessMap:ee,specularMap:ie,specularColorMap:gt,specularIntensityMap:Et,transmission:$,transmissionMap:qt,thicknessMap:qe,gradientMap:St,opaque:f.transparent===!1&&f.blending===ma&&f.alphaToCoverage===!1,alphaMap:re,alphaTest:Yt,alphaHash:Fi,combine:f.combine,mapUv:J&&x(f.map.channel),aoMapUv:G&&x(f.aoMap.channel),lightMapUv:rt&&x(f.lightMap.channel),bumpMapUv:dt&&x(f.bumpMap.channel),normalMapUv:I&&x(f.normalMap.channel),displacementMapUv:L&&x(f.displacementMap.channel),emissiveMapUv:X&&x(f.emissiveMap.channel),metalnessMapUv:H&&x(f.metalnessMap.channel),roughnessMapUv:C&&x(f.roughnessMap.channel),anisotropyMapUv:ht&&x(f.anisotropyMap.channel),clearcoatMapUv:mt&&x(f.clearcoatMap.channel),clearcoatNormalMapUv:ut&&x(f.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:yt&&x(f.clearcoatRoughnessMap.channel),iridescenceMapUv:wt&&x(f.iridescenceMap.channel),iridescenceThicknessMapUv:Tt&&x(f.iridescenceThicknessMap.channel),sheenColorMapUv:Xt&&x(f.sheenColorMap.channel),sheenRoughnessMapUv:ee&&x(f.sheenRoughnessMap.channel),specularMapUv:ie&&x(f.specularMap.channel),specularColorMapUv:gt&&x(f.specularColorMap.channel),specularIntensityMapUv:Et&&x(f.specularIntensityMap.channel),transmissionMapUv:qt&&x(f.transmissionMap.channel),thicknessMapUv:qe&&x(f.thicknessMap.channel),alphaMapUv:re&&x(f.alphaMap.channel),vertexTangents:!!S.attributes.tangent&&(I||F),vertexColors:f.vertexColors,vertexAlphas:f.vertexColors===!0&&!!S.attributes.color&&S.attributes.color.itemSize===4,pointsUvs:b.isPoints===!0&&!!S.attributes.uv&&(J||re),fog:!!M,useFog:f.fog===!0,fogExp2:!!M&&M.isFogExp2,flatShading:f.flatShading===!0&&f.wireframe===!1,sizeAttenuation:f.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:it,skinning:b.isSkinnedMesh===!0,morphTargets:S.morphAttributes.position!==void 0,morphNormals:S.morphAttributes.normal!==void 0,morphColors:S.morphAttributes.color!==void 0,morphTargetsCount:R,morphTextureStride:V,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:f.dithering,shadowMapEnabled:a.shadowMap.enabled&&v.length>0,shadowMapType:a.shadowMap.type,toneMapping:q,decodeVideoTexture:J&&f.map.isVideoTexture===!0&&Jt.getTransfer(f.map.colorSpace)===oe,decodeVideoTextureEmissive:X&&f.emissiveMap.isVideoTexture===!0&&Jt.getTransfer(f.emissiveMap.colorSpace)===oe,premultipliedAlpha:f.premultipliedAlpha,doubleSided:f.side===ne,flipSided:f.side===he,useDepthPacking:f.depthPacking>=0,depthPacking:f.depthPacking||0,index0AttributeName:f.index0AttributeName,extensionClipCullDistance:gs&&f.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(gs&&f.extensions.multiDraw===!0||K)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:f.customProgramCacheKey()};return ze.vertexUv1s=h.has(1),ze.vertexUv2s=h.has(2),ze.vertexUv3s=h.has(3),h.clear(),ze},getProgramCacheKey:function(f){let y=[];if(f.shaderID?y.push(f.shaderID):(y.push(f.customVertexShaderID),y.push(f.customFragmentShaderID)),f.defines!==void 0)for(let v in f.defines)y.push(v),y.push(f.defines[v]);return f.isRawShaderMaterial===!1&&((function(v,g){v.push(g.precision),v.push(g.outputColorSpace),v.push(g.envMapMode),v.push(g.envMapCubeUVHeight),v.push(g.mapUv),v.push(g.alphaMapUv),v.push(g.lightMapUv),v.push(g.aoMapUv),v.push(g.bumpMapUv),v.push(g.normalMapUv),v.push(g.displacementMapUv),v.push(g.emissiveMapUv),v.push(g.metalnessMapUv),v.push(g.roughnessMapUv),v.push(g.anisotropyMapUv),v.push(g.clearcoatMapUv),v.push(g.clearcoatNormalMapUv),v.push(g.clearcoatRoughnessMapUv),v.push(g.iridescenceMapUv),v.push(g.iridescenceThicknessMapUv),v.push(g.sheenColorMapUv),v.push(g.sheenRoughnessMapUv),v.push(g.specularMapUv),v.push(g.specularColorMapUv),v.push(g.specularIntensityMapUv),v.push(g.transmissionMapUv),v.push(g.thicknessMapUv),v.push(g.combine),v.push(g.fogExp2),v.push(g.sizeAttenuation),v.push(g.morphTargetsCount),v.push(g.morphAttributeCount),v.push(g.numDirLights),v.push(g.numPointLights),v.push(g.numSpotLights),v.push(g.numSpotLightMaps),v.push(g.numHemiLights),v.push(g.numRectAreaLights),v.push(g.numDirLightShadows),v.push(g.numPointLightShadows),v.push(g.numSpotLightShadows),v.push(g.numSpotLightShadowsWithMaps),v.push(g.numLightProbes),v.push(g.shadowMapType),v.push(g.toneMapping),v.push(g.numClippingPlanes),v.push(g.numClipIntersection),v.push(g.depthPacking)})(y,f),(function(v,g){o.disableAll(),g.supportsVertexTextures&&o.enable(0),g.instancing&&o.enable(1),g.instancingColor&&o.enable(2),g.instancingMorph&&o.enable(3),g.matcap&&o.enable(4),g.envMap&&o.enable(5),g.normalMapObjectSpace&&o.enable(6),g.normalMapTangentSpace&&o.enable(7),g.clearcoat&&o.enable(8),g.iridescence&&o.enable(9),g.alphaTest&&o.enable(10),g.vertexColors&&o.enable(11),g.vertexAlphas&&o.enable(12),g.vertexUv1s&&o.enable(13),g.vertexUv2s&&o.enable(14),g.vertexUv3s&&o.enable(15),g.vertexTangents&&o.enable(16),g.anisotropy&&o.enable(17),g.alphaHash&&o.enable(18),g.batching&&o.enable(19),g.dispersion&&o.enable(20),g.batchingColor&&o.enable(21),g.gradientMap&&o.enable(22),v.push(o.mask),o.disableAll(),g.fog&&o.enable(0),g.useFog&&o.enable(1),g.flatShading&&o.enable(2),g.logarithmicDepthBuffer&&o.enable(3),g.reversedDepthBuffer&&o.enable(4),g.skinning&&o.enable(5),g.morphTargets&&o.enable(6),g.morphNormals&&o.enable(7),g.morphColors&&o.enable(8),g.premultipliedAlpha&&o.enable(9),g.shadowMapEnabled&&o.enable(10),g.doubleSided&&o.enable(11),g.flipSided&&o.enable(12),g.useDepthPacking&&o.enable(13),g.dithering&&o.enable(14),g.transmission&&o.enable(15),g.sheen&&o.enable(16),g.opaque&&o.enable(17),g.pointsUvs&&o.enable(18),g.decodeVideoTexture&&o.enable(19),g.decodeVideoTextureEmissive&&o.enable(20),g.alphaToCoverage&&o.enable(21),v.push(o.mask)})(y,f),y.push(a.outputColorSpace)),y.push(f.customProgramCacheKey),y.join()},getUniforms:function(f){let y=m[f.type],v;if(y){let g=hs[y];v=qd.clone(g.uniforms)}else v=f.uniforms;return v},acquireProgram:function(f,y){let v;for(let g=0,b=c.length;g<b;g++){let M=c[g];if(M.cacheKey===y){v=M,++v.usedTimes;break}}return v===void 0&&(v=new P0(a,y,f,n),c.push(v)),v},releaseProgram:function(f){if(--f.usedTimes===0){let y=c.indexOf(f);c[y]=c[c.length-1],c.pop(),f.destroy()}},releaseShaderCache:function(f){l.remove(f)},programs:c,dispose:function(){l.dispose()}}}function N0(){let a=new WeakMap;return{has:function(t){return a.has(t)},get:function(t){let e=a.get(t);return e===void 0&&(e={},a.set(t,e)),e},remove:function(t){a.delete(t)},update:function(t,e,i){a.get(t)[e]=i},dispose:function(){a=new WeakMap}}}function D0(a,t){return a.groupOrder!==t.groupOrder?a.groupOrder-t.groupOrder:a.renderOrder!==t.renderOrder?a.renderOrder-t.renderOrder:a.material.id!==t.material.id?a.material.id-t.material.id:a.z!==t.z?a.z-t.z:a.id-t.id}function gp(a,t){return a.groupOrder!==t.groupOrder?a.groupOrder-t.groupOrder:a.renderOrder!==t.renderOrder?a.renderOrder-t.renderOrder:a.z!==t.z?t.z-a.z:a.id-t.id}function vp(){let a=[],t=0,e=[],i=[],s=[];function n(r,o,l,h,c,u){let d=a[t];return d===void 0?(d={id:r.id,object:r,geometry:o,material:l,groupOrder:h,renderOrder:r.renderOrder,z:c,group:u},a[t]=d):(d.id=r.id,d.object=r,d.geometry=o,d.material=l,d.groupOrder=h,d.renderOrder=r.renderOrder,d.z=c,d.group=u),t++,d}return{opaque:e,transmissive:i,transparent:s,init:function(){t=0,e.length=0,i.length=0,s.length=0},push:function(r,o,l,h,c,u){let d=n(r,o,l,h,c,u);l.transmission>0?i.push(d):l.transparent===!0?s.push(d):e.push(d)},unshift:function(r,o,l,h,c,u){let d=n(r,o,l,h,c,u);l.transmission>0?i.unshift(d):l.transparent===!0?s.unshift(d):e.unshift(d)},finish:function(){for(let r=t,o=a.length;r<o;r++){let l=a[r];if(l.id===null)break;l.id=null,l.object=null,l.geometry=null,l.material=null,l.group=null}},sort:function(r,o){e.length>1&&e.sort(r||D0),i.length>1&&i.sort(o||gp),s.length>1&&s.sort(o||gp)}}}function U0(){let a=new WeakMap;return{get:function(t,e){let i=a.get(t),s;return i===void 0?(s=new vp,a.set(t,[s])):e>=i.length?(s=new vp,i.push(s)):s=i[e],s},dispose:function(){a=new WeakMap}}}function z0(){let a={};return{get:function(t){if(a[t.id]!==void 0)return a[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new k,color:new Gt};break;case"SpotLight":e={position:new k,direction:new k,color:new Gt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new k,color:new Gt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new k,skyColor:new Gt,groundColor:new Gt};break;case"RectAreaLight":e={color:new Gt,position:new k,halfWidth:new k,halfHeight:new k}}return a[t.id]=e,e}}}var k0=0;function F0(a,t){return(t.castShadow?2:0)-(a.castShadow?2:0)+(t.map?1:0)-(a.map?1:0)}function O0(a){let t=new z0,e=(function(){let o={};return{get:function(l){if(o[l.id]!==void 0)return o[l.id];let h;switch(l.type){case"DirectionalLight":case"SpotLight":h={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct};break;case"PointLight":h={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct,shadowCameraNear:1,shadowCameraFar:1e3}}return o[l.id]=h,h}}})(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let o=0;o<9;o++)i.probe.push(new k);let s=new k,n=new Rt,r=new Rt;return{setup:function(o){let l=0,h=0,c=0;for(let E=0;E<9;E++)i.probe[E].set(0,0,0);let u=0,d=0,p=0,m=0,x=0,f=0,y=0,v=0,g=0,b=0,M=0;o.sort(F0);for(let E=0,_=o.length;E<_;E++){let w=o[E],T=w.color,A=w.intensity,R=w.distance,N=w.shadow&&w.shadow.map?w.shadow.map.texture:null;if(w.isAmbientLight)l+=T.r*A,h+=T.g*A,c+=T.b*A;else if(w.isLightProbe){for(let P=0;P<9;P++)i.probe[P].addScaledVector(w.sh.coefficients[P],A);M++}else if(w.isDirectionalLight){let P=t.get(w);if(P.color.copy(w.color).multiplyScalar(w.intensity),w.castShadow){let D=w.shadow,U=e.get(w);U.shadowIntensity=D.intensity,U.shadowBias=D.bias,U.shadowNormalBias=D.normalBias,U.shadowRadius=D.radius,U.shadowMapSize=D.mapSize,i.directionalShadow[u]=U,i.directionalShadowMap[u]=N,i.directionalShadowMatrix[u]=w.shadow.matrix,f++}i.directional[u]=P,u++}else if(w.isSpotLight){let P=t.get(w);P.position.setFromMatrixPosition(w.matrixWorld),P.color.copy(T).multiplyScalar(A),P.distance=R,P.coneCos=Math.cos(w.angle),P.penumbraCos=Math.cos(w.angle*(1-w.penumbra)),P.decay=w.decay,i.spot[p]=P;let D=w.shadow;if(w.map&&(i.spotLightMap[g]=w.map,g++,D.updateMatrices(w),w.castShadow&&b++),i.spotLightMatrix[p]=D.matrix,w.castShadow){let U=e.get(w);U.shadowIntensity=D.intensity,U.shadowBias=D.bias,U.shadowNormalBias=D.normalBias,U.shadowRadius=D.radius,U.shadowMapSize=D.mapSize,i.spotShadow[p]=U,i.spotShadowMap[p]=N,v++}p++}else if(w.isRectAreaLight){let P=t.get(w);P.color.copy(T).multiplyScalar(A),P.halfWidth.set(.5*w.width,0,0),P.halfHeight.set(0,.5*w.height,0),i.rectArea[m]=P,m++}else if(w.isPointLight){let P=t.get(w);if(P.color.copy(w.color).multiplyScalar(w.intensity),P.distance=w.distance,P.decay=w.decay,w.castShadow){let D=w.shadow,U=e.get(w);U.shadowIntensity=D.intensity,U.shadowBias=D.bias,U.shadowNormalBias=D.normalBias,U.shadowRadius=D.radius,U.shadowMapSize=D.mapSize,U.shadowCameraNear=D.camera.near,U.shadowCameraFar=D.camera.far,i.pointShadow[d]=U,i.pointShadowMap[d]=N,i.pointShadowMatrix[d]=w.shadow.matrix,y++}i.point[d]=P,d++}else if(w.isHemisphereLight){let P=t.get(w);P.skyColor.copy(w.color).multiplyScalar(A),P.groundColor.copy(w.groundColor).multiplyScalar(A),i.hemi[x]=P,x++}}m>0&&(a.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=pt.LTC_FLOAT_1,i.rectAreaLTC2=pt.LTC_FLOAT_2):(i.rectAreaLTC1=pt.LTC_HALF_1,i.rectAreaLTC2=pt.LTC_HALF_2)),i.ambient[0]=l,i.ambient[1]=h,i.ambient[2]=c;let S=i.hash;S.directionalLength===u&&S.pointLength===d&&S.spotLength===p&&S.rectAreaLength===m&&S.hemiLength===x&&S.numDirectionalShadows===f&&S.numPointShadows===y&&S.numSpotShadows===v&&S.numSpotMaps===g&&S.numLightProbes===M||(i.directional.length=u,i.spot.length=p,i.rectArea.length=m,i.point.length=d,i.hemi.length=x,i.directionalShadow.length=f,i.directionalShadowMap.length=f,i.pointShadow.length=y,i.pointShadowMap.length=y,i.spotShadow.length=v,i.spotShadowMap.length=v,i.directionalShadowMatrix.length=f,i.pointShadowMatrix.length=y,i.spotLightMatrix.length=v+g-b,i.spotLightMap.length=g,i.numSpotLightShadowsWithMaps=b,i.numLightProbes=M,S.directionalLength=u,S.pointLength=d,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=x,S.numDirectionalShadows=f,S.numPointShadows=y,S.numSpotShadows=v,S.numSpotMaps=g,S.numLightProbes=M,i.version=k0++)},setupView:function(o,l){let h=0,c=0,u=0,d=0,p=0,m=l.matrixWorldInverse;for(let x=0,f=o.length;x<f;x++){let y=o[x];if(y.isDirectionalLight){let v=i.directional[h];v.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),h++}else if(y.isSpotLight){let v=i.spot[u];v.position.setFromMatrixPosition(y.matrixWorld),v.position.applyMatrix4(m),v.direction.setFromMatrixPosition(y.matrixWorld),s.setFromMatrixPosition(y.target.matrixWorld),v.direction.sub(s),v.direction.transformDirection(m),u++}else if(y.isRectAreaLight){let v=i.rectArea[d];v.position.setFromMatrixPosition(y.matrixWorld),v.position.applyMatrix4(m),r.identity(),n.copy(y.matrixWorld),n.premultiply(m),r.extractRotation(n),v.halfWidth.set(.5*y.width,0,0),v.halfHeight.set(0,.5*y.height,0),v.halfWidth.applyMatrix4(r),v.halfHeight.applyMatrix4(r),d++}else if(y.isPointLight){let v=i.point[c];v.position.setFromMatrixPosition(y.matrixWorld),v.position.applyMatrix4(m),c++}else if(y.isHemisphereLight){let v=i.hemi[p];v.direction.setFromMatrixPosition(y.matrixWorld),v.direction.transformDirection(m),p++}}},state:i}}function xp(a){let t=new O0(a),e=[],i=[],s={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:function(n){s.camera=n,e.length=0,i.length=0},state:s,setupLights:function(){t.setup(e)},setupLightsView:function(n){t.setupView(e,n)},pushLight:function(n){e.push(n)},pushShadow:function(n){i.push(n)}}}function B0(a){let t=new WeakMap;return{get:function(e,i=0){let s=t.get(e),n;return s===void 0?(n=new xp(a),t.set(e,[n])):i>=s.length?(n=new xp(a),s.push(n)):n=s[i],n},dispose:function(){t=new WeakMap}}}function H0(a,t,e){let i=new wn,s=new ct,n=new ct,r=new se,o=new Go({depthPacking:Ld}),l=new qo,h={},c=e.maxTextureSize,u={[Zs]:he,[he]:Zs,[ne]:ne},d=new Li({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ct},radius:{value:4}},vertexShader:`void main() {
	gl_Position = vec4( position, 1.0 );
}`,fragmentShader:`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`}),p=d.clone();p.defines.HORIZONTAL_PASS=1;let m=new Nt;m.setAttribute("position",new Qt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new At(m,d),f=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Gc;let y=this.type;function v(S,E){let _=t.update(x);d.defines.VSM_SAMPLES!==S.blurSamples&&(d.defines.VSM_SAMPLES=S.blurSamples,p.defines.VSM_SAMPLES=S.blurSamples,d.needsUpdate=!0,p.needsUpdate=!0),S.mapPass===null&&(S.mapPass=new li(s.x,s.y)),d.uniforms.shadow_pass.value=S.map.texture,d.uniforms.resolution.value=S.mapSize,d.uniforms.radius.value=S.radius,a.setRenderTarget(S.mapPass),a.clear(),a.renderBufferDirect(E,null,_,d,x,null),p.uniforms.shadow_pass.value=S.mapPass.texture,p.uniforms.resolution.value=S.mapSize,p.uniforms.radius.value=S.radius,a.setRenderTarget(S.map),a.clear(),a.renderBufferDirect(E,null,_,p,x,null)}function g(S,E,_,w){let T=null,A=_.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(A!==void 0)T=A;else if(T=_.isPointLight===!0?l:o,a.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0||E.alphaToCoverage===!0){let R=T.uuid,N=E.uuid,P=h[R];P===void 0&&(P={},h[R]=P);let D=P[N];D===void 0&&(D=T.clone(),P[N]=D,E.addEventListener("dispose",M)),T=D}return T.visible=E.visible,T.wireframe=E.wireframe,T.side=w===ls?E.shadowSide!==null?E.shadowSide:E.side:E.shadowSide!==null?E.shadowSide:u[E.side],T.alphaMap=E.alphaMap,T.alphaTest=E.alphaToCoverage===!0?.5:E.alphaTest,T.map=E.map,T.clipShadows=E.clipShadows,T.clippingPlanes=E.clippingPlanes,T.clipIntersection=E.clipIntersection,T.displacementMap=E.displacementMap,T.displacementScale=E.displacementScale,T.displacementBias=E.displacementBias,T.wireframeLinewidth=E.wireframeLinewidth,T.linewidth=E.linewidth,_.isPointLight===!0&&T.isMeshDistanceMaterial===!0&&(a.properties.get(T).light=_),T}function b(S,E,_,w,T){if(S.visible===!1)return;if(S.layers.test(E.layers)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&T===ls)&&(!S.frustumCulled||i.intersectsObject(S))){S.modelViewMatrix.multiplyMatrices(_.matrixWorldInverse,S.matrixWorld);let R=t.update(S),N=S.material;if(Array.isArray(N)){let P=R.groups;for(let D=0,U=P.length;D<U;D++){let V=P[D],Y=N[V.materialIndex];if(Y&&Y.visible){let it=g(S,Y,w,T);S.onBeforeShadow(a,S,E,_,R,it,V),a.renderBufferDirect(_,null,R,it,S,V),S.onAfterShadow(a,S,E,_,R,it,V)}}}else if(N.visible){let P=g(S,N,w,T);S.onBeforeShadow(a,S,E,_,R,P,null),a.renderBufferDirect(_,null,R,P,S,null),S.onAfterShadow(a,S,E,_,R,P,null)}}let A=S.children;for(let R=0,N=A.length;R<N;R++)b(A[R],E,_,w,T)}function M(S){S.target.removeEventListener("dispose",M);for(let E in h){let _=h[E],w=S.target.uuid;w in _&&(_[w].dispose(),delete _[w])}}this.render=function(S,E,_){if(f.enabled===!1||f.autoUpdate===!1&&f.needsUpdate===!1||S.length===0)return;let w=a.getRenderTarget(),T=a.getActiveCubeFace(),A=a.getActiveMipmapLevel(),R=a.state;R.setBlending(Js),R.buffers.depth.getReversed()===!0?R.buffers.color.setClear(0,0,0,0):R.buffers.color.setClear(1,1,1,1),R.buffers.depth.setTest(!0),R.setScissorTest(!1);let N=y!==ls&&this.type===ls,P=y===ls&&this.type!==ls;for(let D=0,U=S.length;D<U;D++){let V=S[D],Y=V.shadow;if(Y===void 0){console.warn("THREE.WebGLShadowMap:",V,"has no shadow.");continue}if(Y.autoUpdate===!1&&Y.needsUpdate===!1)continue;s.copy(Y.mapSize);let it=Y.getFrameExtents();if(s.multiply(it),n.copy(Y.mapSize),(s.x>c||s.y>c)&&(s.x>c&&(n.x=Math.floor(c/it.x),s.x=n.x*it.x,Y.mapSize.x=n.x),s.y>c&&(n.y=Math.floor(c/it.y),s.y=n.y*it.y,Y.mapSize.y=n.y)),Y.map===null||N===!0||P===!0){let K=this.type!==ls?{minFilter:yi,magFilter:yi}:{};Y.map!==null&&Y.map.dispose(),Y.map=new li(s.x,s.y,K),Y.map.texture.name=V.name+".shadowMap",Y.camera.updateProjectionMatrix()}a.setRenderTarget(Y.map),a.clear();let O=Y.getViewportCount();for(let K=0;K<O;K++){let J=Y.getViewport(K);r.set(n.x*J.x,n.y*J.y,n.x*J.z,n.y*J.w),R.viewport(r),Y.updateMatrices(V,K),i=Y.getFrustum(),b(E,_,Y.camera,V,this.type)}Y.isPointLightShadow!==!0&&this.type===ls&&v(Y,_),Y.needsUpdate=!1}y=this.type,f.needsUpdate=!1,a.setRenderTarget(w,T,A)}}var V0={[rl]:al,[ol]:hl,[ll]:ul,[ga]:cl,[al]:rl,[hl]:ol,[ul]:ll,[cl]:ga};function W0(a,t){let e=new function(){let C=!1,F=new se,j=null,B=new se(0,0,0,0);return{setMask:function(st){j===st||C||(a.colorMask(st,st,st,st),j=st)},setLocked:function(st){C=st},setClear:function(st,Q,$,ht,mt){mt===!0&&(st*=ht,Q*=ht,$*=ht),F.set(st,Q,$,ht),B.equals(F)===!1&&(a.clearColor(st,Q,$,ht),B.copy(F))},reset:function(){C=!1,j=null,B.set(-1,0,0,0)}}},i=new function(){let C=!1,F=!1,j=null,B=null,st=null;return{setReversed:function(Q){if(F!==Q){let $=t.get("EXT_clip_control");Q?$.clipControlEXT($.LOWER_LEFT_EXT,$.ZERO_TO_ONE_EXT):$.clipControlEXT($.LOWER_LEFT_EXT,$.NEGATIVE_ONE_TO_ONE_EXT),F=Q;let ht=st;st=null,this.setClear(ht)}},getReversed:function(){return F},setTest:function(Q){Q?W(a.DEPTH_TEST):G(a.DEPTH_TEST)},setMask:function(Q){j===Q||C||(a.depthMask(Q),j=Q)},setFunc:function(Q){if(F&&(Q=V0[Q]),B!==Q){switch(Q){case rl:a.depthFunc(a.NEVER);break;case al:a.depthFunc(a.ALWAYS);break;case ol:a.depthFunc(a.LESS);break;case ga:a.depthFunc(a.LEQUAL);break;case ll:a.depthFunc(a.EQUAL);break;case cl:a.depthFunc(a.GEQUAL);break;case hl:a.depthFunc(a.GREATER);break;case ul:a.depthFunc(a.NOTEQUAL);break;default:a.depthFunc(a.LEQUAL)}B=Q}},setLocked:function(Q){C=Q},setClear:function(Q){st!==Q&&(F&&(Q=1-Q),a.clearDepth(Q),st=Q)},reset:function(){C=!1,j=null,B=null,st=null,F=!1}}},s=new function(){let C=!1,F=null,j=null,B=null,st=null,Q=null,$=null,ht=null,mt=null;return{setTest:function(ut){C||(ut?W(a.STENCIL_TEST):G(a.STENCIL_TEST))},setMask:function(ut){F===ut||C||(a.stencilMask(ut),F=ut)},setFunc:function(ut,yt,wt){j===ut&&B===yt&&st===wt||(a.stencilFunc(ut,yt,wt),j=ut,B=yt,st=wt)},setOp:function(ut,yt,wt){Q===ut&&$===yt&&ht===wt||(a.stencilOp(ut,yt,wt),Q=ut,$=yt,ht=wt)},setLocked:function(ut){C=ut},setClear:function(ut){mt!==ut&&(a.clearStencil(ut),mt=ut)},reset:function(){C=!1,F=null,j=null,B=null,st=null,Q=null,$=null,ht=null,mt=null}}},n=new WeakMap,r=new WeakMap,o={},l={},h=new WeakMap,c=[],u=null,d=!1,p=null,m=null,x=null,f=null,y=null,v=null,g=null,b=new Gt(0,0,0),M=0,S=!1,E=null,_=null,w=null,T=null,A=null,R=a.getParameter(a.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,P=0,D=a.getParameter(a.VERSION);D.indexOf("WebGL")!==-1?(P=parseFloat(/^WebGL (\d)/.exec(D)[1]),N=P>=1):D.indexOf("OpenGL ES")!==-1&&(P=parseFloat(/^OpenGL ES (\d)/.exec(D)[1]),N=P>=2);let U=null,V={},Y=a.getParameter(a.SCISSOR_BOX),it=a.getParameter(a.VIEWPORT),O=new se().fromArray(Y),K=new se().fromArray(it);function J(C,F,j,B){let st=new Uint8Array(4),Q=a.createTexture();a.bindTexture(C,Q),a.texParameteri(C,a.TEXTURE_MIN_FILTER,a.NEAREST),a.texParameteri(C,a.TEXTURE_MAG_FILTER,a.NEAREST);for(let $=0;$<j;$++)C===a.TEXTURE_3D||C===a.TEXTURE_2D_ARRAY?a.texImage3D(F,0,a.RGBA,1,1,B,0,a.RGBA,a.UNSIGNED_BYTE,st):a.texImage2D(F+$,0,a.RGBA,1,1,0,a.RGBA,a.UNSIGNED_BYTE,st);return Q}let Z={};function W(C){o[C]!==!0&&(a.enable(C),o[C]=!0)}function G(C){o[C]!==!1&&(a.disable(C),o[C]=!1)}Z[a.TEXTURE_2D]=J(a.TEXTURE_2D,a.TEXTURE_2D,1),Z[a.TEXTURE_CUBE_MAP]=J(a.TEXTURE_CUBE_MAP,a.TEXTURE_CUBE_MAP_POSITIVE_X,6),Z[a.TEXTURE_2D_ARRAY]=J(a.TEXTURE_2D_ARRAY,a.TEXTURE_2D_ARRAY,1,1),Z[a.TEXTURE_3D]=J(a.TEXTURE_3D,a.TEXTURE_3D,1,1),e.setClear(0,0,0,1),i.setClear(1),s.setClear(0),W(a.DEPTH_TEST),i.setFunc(ga),L(!1),X(Wc),W(a.CULL_FACE),I(Js);let rt={[gr]:a.FUNC_ADD,[ed]:a.FUNC_SUBTRACT,[id]:a.FUNC_REVERSE_SUBTRACT};rt[sd]=a.MIN,rt[nd]=a.MAX;let dt={[rd]:a.ZERO,[sl]:a.ONE,[ad]:a.SRC_COLOR,[ld]:a.SRC_ALPHA,[pd]:a.SRC_ALPHA_SATURATE,[ud]:a.DST_COLOR,[cd]:a.DST_ALPHA,[od]:a.ONE_MINUS_SRC_COLOR,[nl]:a.ONE_MINUS_SRC_ALPHA,[dd]:a.ONE_MINUS_DST_COLOR,[hd]:a.ONE_MINUS_DST_ALPHA,[fd]:a.CONSTANT_COLOR,[md]:a.ONE_MINUS_CONSTANT_COLOR,[gd]:a.CONSTANT_ALPHA,[vd]:a.ONE_MINUS_CONSTANT_ALPHA};function I(C,F,j,B,st,Q,$,ht,mt,ut){if(C!==Js){if(d===!1&&(W(a.BLEND),d=!0),C===il)st=st||F,Q=Q||j,$=$||B,F===m&&st===y||(a.blendEquationSeparate(rt[F],rt[st]),m=F,y=st),j===x&&B===f&&Q===v&&$===g||(a.blendFuncSeparate(dt[j],dt[B],dt[Q],dt[$]),x=j,f=B,v=Q,g=$),ht.equals(b)!==!1&&mt===M||(a.blendColor(ht.r,ht.g,ht.b,mt),b.copy(ht),M=mt),p=C,S=!1;else if(C!==p||ut!==S){if(m===gr&&y===gr||(a.blendEquation(a.FUNC_ADD),m=gr,y=gr),ut)switch(C){case ma:a.blendFuncSeparate(a.ONE,a.ONE_MINUS_SRC_ALPHA,a.ONE,a.ONE_MINUS_SRC_ALPHA);break;case qc:a.blendFunc(a.ONE,a.ONE);break;case jc:a.blendFuncSeparate(a.ZERO,a.ONE_MINUS_SRC_COLOR,a.ZERO,a.ONE);break;case Xc:a.blendFuncSeparate(a.DST_COLOR,a.ONE_MINUS_SRC_ALPHA,a.ZERO,a.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",C)}else switch(C){case ma:a.blendFuncSeparate(a.SRC_ALPHA,a.ONE_MINUS_SRC_ALPHA,a.ONE,a.ONE_MINUS_SRC_ALPHA);break;case qc:a.blendFuncSeparate(a.SRC_ALPHA,a.ONE,a.ONE,a.ONE);break;case jc:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Xc:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",C)}x=null,f=null,v=null,g=null,b.set(0,0,0),M=0,p=C,S=ut}}else d===!0&&(G(a.BLEND),d=!1)}function L(C){E!==C&&(C?a.frontFace(a.CW):a.frontFace(a.CCW),E=C)}function X(C){C!==Qu?(W(a.CULL_FACE),C!==_&&(C===Wc?a.cullFace(a.BACK):C===$u?a.cullFace(a.FRONT):a.cullFace(a.FRONT_AND_BACK))):G(a.CULL_FACE),_=C}function H(C,F,j){C?(W(a.POLYGON_OFFSET_FILL),T===F&&A===j||(a.polygonOffset(F,j),T=F,A=j)):G(a.POLYGON_OFFSET_FILL)}return{buffers:{color:e,depth:i,stencil:s},enable:W,disable:G,bindFramebuffer:function(C,F){return l[C]!==F&&(a.bindFramebuffer(C,F),l[C]=F,C===a.DRAW_FRAMEBUFFER&&(l[a.FRAMEBUFFER]=F),C===a.FRAMEBUFFER&&(l[a.DRAW_FRAMEBUFFER]=F),!0)},drawBuffers:function(C,F){let j=c,B=!1;if(C){j=h.get(F),j===void 0&&(j=[],h.set(F,j));let st=C.textures;if(j.length!==st.length||j[0]!==a.COLOR_ATTACHMENT0){for(let Q=0,$=st.length;Q<$;Q++)j[Q]=a.COLOR_ATTACHMENT0+Q;j.length=st.length,B=!0}}else j[0]!==a.BACK&&(j[0]=a.BACK,B=!0);B&&a.drawBuffers(j)},useProgram:function(C){return u!==C&&(a.useProgram(C),u=C,!0)},setBlending:I,setMaterial:function(C,F){C.side===ne?G(a.CULL_FACE):W(a.CULL_FACE);let j=C.side===he;F&&(j=!j),L(j),C.blending===ma&&C.transparent===!1?I(Js):I(C.blending,C.blendEquation,C.blendSrc,C.blendDst,C.blendEquationAlpha,C.blendSrcAlpha,C.blendDstAlpha,C.blendColor,C.blendAlpha,C.premultipliedAlpha),i.setFunc(C.depthFunc),i.setTest(C.depthTest),i.setMask(C.depthWrite),e.setMask(C.colorWrite);let B=C.stencilWrite;s.setTest(B),B&&(s.setMask(C.stencilWriteMask),s.setFunc(C.stencilFunc,C.stencilRef,C.stencilFuncMask),s.setOp(C.stencilFail,C.stencilZFail,C.stencilZPass)),H(C.polygonOffset,C.polygonOffsetFactor,C.polygonOffsetUnits),C.alphaToCoverage===!0?W(a.SAMPLE_ALPHA_TO_COVERAGE):G(a.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:L,setCullFace:X,setLineWidth:function(C){C!==w&&(N&&a.lineWidth(C),w=C)},setPolygonOffset:H,setScissorTest:function(C){C?W(a.SCISSOR_TEST):G(a.SCISSOR_TEST)},activeTexture:function(C){C===void 0&&(C=a.TEXTURE0+R-1),U!==C&&(a.activeTexture(C),U=C)},bindTexture:function(C,F,j){j===void 0&&(j=U===null?a.TEXTURE0+R-1:U);let B=V[j];B===void 0&&(B={type:void 0,texture:void 0},V[j]=B),B.type===C&&B.texture===F||(U!==j&&(a.activeTexture(j),U=j),a.bindTexture(C,F||Z[C]),B.type=C,B.texture=F)},unbindTexture:function(){let C=V[U];C!==void 0&&C.type!==void 0&&(a.bindTexture(C.type,null),C.type=void 0,C.texture=void 0)},compressedTexImage2D:function(){try{a.compressedTexImage2D(...arguments)}catch(C){console.error("THREE.WebGLState:",C)}},compressedTexImage3D:function(){try{a.compressedTexImage3D(...arguments)}catch(C){console.error("THREE.WebGLState:",C)}},texImage2D:function(){try{a.texImage2D(...arguments)}catch(C){console.error("THREE.WebGLState:",C)}},texImage3D:function(){try{a.texImage3D(...arguments)}catch(C){console.error("THREE.WebGLState:",C)}},updateUBOMapping:function(C,F){let j=r.get(F);j===void 0&&(j=new WeakMap,r.set(F,j));let B=j.get(C);B===void 0&&(B=a.getUniformBlockIndex(F,C.name),j.set(C,B))},uniformBlockBinding:function(C,F){let j=r.get(F).get(C);n.get(F)!==j&&(a.uniformBlockBinding(F,j,C.__bindingPointIndex),n.set(F,j))},texStorage2D:function(){try{a.texStorage2D(...arguments)}catch(C){console.error("THREE.WebGLState:",C)}},texStorage3D:function(){try{a.texStorage3D(...arguments)}catch(C){console.error("THREE.WebGLState:",C)}},texSubImage2D:function(){try{a.texSubImage2D(...arguments)}catch(C){console.error("THREE.WebGLState:",C)}},texSubImage3D:function(){try{a.texSubImage3D(...arguments)}catch(C){console.error("THREE.WebGLState:",C)}},compressedTexSubImage2D:function(){try{a.compressedTexSubImage2D(...arguments)}catch(C){console.error("THREE.WebGLState:",C)}},compressedTexSubImage3D:function(){try{a.compressedTexSubImage3D(...arguments)}catch(C){console.error("THREE.WebGLState:",C)}},scissor:function(C){O.equals(C)===!1&&(a.scissor(C.x,C.y,C.z,C.w),O.copy(C))},viewport:function(C){K.equals(C)===!1&&(a.viewport(C.x,C.y,C.z,C.w),K.copy(C))},reset:function(){a.disable(a.BLEND),a.disable(a.CULL_FACE),a.disable(a.DEPTH_TEST),a.disable(a.POLYGON_OFFSET_FILL),a.disable(a.SCISSOR_TEST),a.disable(a.STENCIL_TEST),a.disable(a.SAMPLE_ALPHA_TO_COVERAGE),a.blendEquation(a.FUNC_ADD),a.blendFunc(a.ONE,a.ZERO),a.blendFuncSeparate(a.ONE,a.ZERO,a.ONE,a.ZERO),a.blendColor(0,0,0,0),a.colorMask(!0,!0,!0,!0),a.clearColor(0,0,0,0),a.depthMask(!0),a.depthFunc(a.LESS),i.setReversed(!1),a.clearDepth(1),a.stencilMask(4294967295),a.stencilFunc(a.ALWAYS,0,4294967295),a.stencilOp(a.KEEP,a.KEEP,a.KEEP),a.clearStencil(0),a.cullFace(a.BACK),a.frontFace(a.CCW),a.polygonOffset(0,0),a.activeTexture(a.TEXTURE0),a.bindFramebuffer(a.FRAMEBUFFER,null),a.bindFramebuffer(a.DRAW_FRAMEBUFFER,null),a.bindFramebuffer(a.READ_FRAMEBUFFER,null),a.useProgram(null),a.lineWidth(1),a.scissor(0,0,a.canvas.width,a.canvas.height),a.viewport(0,0,a.canvas.width,a.canvas.height),o={},U=null,V={},l={},h=new WeakMap,c=[],u=null,d=!1,p=null,m=null,x=null,f=null,y=null,v=null,g=null,b=new Gt(0,0,0),M=0,S=!1,E=null,_=null,w=null,T=null,A=null,O.set(0,0,a.canvas.width,a.canvas.height),K.set(0,0,a.canvas.width,a.canvas.height),e.reset(),i.reset(),s.reset()}}}function G0(a,t,e,i,s,n,r){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator<"u"&&/OculusBrowser/g.test(navigator.userAgent),h=new ct,c=new WeakMap,u,d=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(I,L){return p?new OffscreenCanvas(I,L):Yr("canvas")}function x(I,L,X){let H=1,C=dt(I);if((C.width>X||C.height>X)&&(H=X/Math.max(C.width,C.height)),H<1){if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let F=Math.floor(H*C.width),j=Math.floor(H*C.height);u===void 0&&(u=m(F,j));let B=L?m(F,j):u;return B.width=F,B.height=j,B.getContext("2d").drawImage(I,0,0,F,j),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+C.width+"x"+C.height+") to ("+F+"x"+j+")."),B}return"data"in I&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+C.width+"x"+C.height+")."),I}return I}function f(I){return I.generateMipmaps}function y(I){a.generateMipmap(I)}function v(I){return I.isWebGLCubeRenderTarget?a.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?a.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?a.TEXTURE_2D_ARRAY:a.TEXTURE_2D}function g(I,L,X,H,C=!1){if(I!==null){if(a[I]!==void 0)return a[I];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let F=L;if(L===a.RED&&(X===a.FLOAT&&(F=a.R32F),X===a.HALF_FLOAT&&(F=a.R16F),X===a.UNSIGNED_BYTE&&(F=a.R8)),L===a.RED_INTEGER&&(X===a.UNSIGNED_BYTE&&(F=a.R8UI),X===a.UNSIGNED_SHORT&&(F=a.R16UI),X===a.UNSIGNED_INT&&(F=a.R32UI),X===a.BYTE&&(F=a.R8I),X===a.SHORT&&(F=a.R16I),X===a.INT&&(F=a.R32I)),L===a.RG&&(X===a.FLOAT&&(F=a.RG32F),X===a.HALF_FLOAT&&(F=a.RG16F),X===a.UNSIGNED_BYTE&&(F=a.RG8)),L===a.RG_INTEGER&&(X===a.UNSIGNED_BYTE&&(F=a.RG8UI),X===a.UNSIGNED_SHORT&&(F=a.RG16UI),X===a.UNSIGNED_INT&&(F=a.RG32UI),X===a.BYTE&&(F=a.RG8I),X===a.SHORT&&(F=a.RG16I),X===a.INT&&(F=a.RG32I)),L===a.RGB_INTEGER&&(X===a.UNSIGNED_BYTE&&(F=a.RGB8UI),X===a.UNSIGNED_SHORT&&(F=a.RGB16UI),X===a.UNSIGNED_INT&&(F=a.RGB32UI),X===a.BYTE&&(F=a.RGB8I),X===a.SHORT&&(F=a.RGB16I),X===a.INT&&(F=a.RGB32I)),L===a.RGBA_INTEGER&&(X===a.UNSIGNED_BYTE&&(F=a.RGBA8UI),X===a.UNSIGNED_SHORT&&(F=a.RGBA16UI),X===a.UNSIGNED_INT&&(F=a.RGBA32UI),X===a.BYTE&&(F=a.RGBA8I),X===a.SHORT&&(F=a.RGBA16I),X===a.INT&&(F=a.RGBA32I)),L===a.RGB&&(X===a.UNSIGNED_INT_5_9_9_9_REV&&(F=a.RGB9_E5),X===a.UNSIGNED_INT_10F_11F_11F_REV&&(F=a.R11F_G11F_B10F)),L===a.RGBA){let j=C?jr:Jt.getTransfer(H);X===a.FLOAT&&(F=a.RGBA32F),X===a.HALF_FLOAT&&(F=a.RGBA16F),X===a.UNSIGNED_BYTE&&(F=j===oe?a.SRGB8_ALPHA8:a.RGBA8),X===a.UNSIGNED_SHORT_4_4_4_4&&(F=a.RGBA4),X===a.UNSIGNED_SHORT_5_5_5_1&&(F=a.RGB5_A1)}return F!==a.R16F&&F!==a.R32F&&F!==a.RG16F&&F!==a.RG32F&&F!==a.RGBA16F&&F!==a.RGBA32F||t.get("EXT_color_buffer_float"),F}function b(I,L){let X;return I?L===null||L===Is||L===yr?X=a.DEPTH24_STENCIL8:L===cs?X=a.DEPTH32F_STENCIL8:L===xr&&(X=a.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):L===null||L===Is||L===yr?X=a.DEPTH_COMPONENT24:L===cs?X=a.DEPTH_COMPONENT32F:L===xr&&(X=a.DEPTH_COMPONENT16),X}function M(I,L){return f(I)===!0||I.isFramebufferTexture&&I.minFilter!==yi&&I.minFilter!==Le?Math.log2(Math.max(L.width,L.height))+1:I.mipmaps!==void 0&&I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?L.mipmaps.length:1}function S(I){let L=I.target;L.removeEventListener("dispose",S),(function(X){let H=i.get(X);if(H.__webglInit===void 0)return;let C=X.source,F=d.get(C);if(F){let j=F[H.__cacheKey];j.usedTimes--,j.usedTimes===0&&_(X),Object.keys(F).length===0&&d.delete(C)}i.remove(X)})(L),L.isVideoTexture&&c.delete(L)}function E(I){let L=I.target;L.removeEventListener("dispose",E),(function(X){let H=i.get(X);if(X.depthTexture&&(X.depthTexture.dispose(),i.remove(X.depthTexture)),X.isWebGLCubeRenderTarget)for(let F=0;F<6;F++){if(Array.isArray(H.__webglFramebuffer[F]))for(let j=0;j<H.__webglFramebuffer[F].length;j++)a.deleteFramebuffer(H.__webglFramebuffer[F][j]);else a.deleteFramebuffer(H.__webglFramebuffer[F]);H.__webglDepthbuffer&&a.deleteRenderbuffer(H.__webglDepthbuffer[F])}else{if(Array.isArray(H.__webglFramebuffer))for(let F=0;F<H.__webglFramebuffer.length;F++)a.deleteFramebuffer(H.__webglFramebuffer[F]);else a.deleteFramebuffer(H.__webglFramebuffer);if(H.__webglDepthbuffer&&a.deleteRenderbuffer(H.__webglDepthbuffer),H.__webglMultisampledFramebuffer&&a.deleteFramebuffer(H.__webglMultisampledFramebuffer),H.__webglColorRenderbuffer)for(let F=0;F<H.__webglColorRenderbuffer.length;F++)H.__webglColorRenderbuffer[F]&&a.deleteRenderbuffer(H.__webglColorRenderbuffer[F]);H.__webglDepthRenderbuffer&&a.deleteRenderbuffer(H.__webglDepthRenderbuffer)}let C=X.textures;for(let F=0,j=C.length;F<j;F++){let B=i.get(C[F]);B.__webglTexture&&(a.deleteTexture(B.__webglTexture),r.memory.textures--),i.remove(C[F])}i.remove(X)})(L)}function _(I){let L=i.get(I);a.deleteTexture(L.__webglTexture);let X=I.source;delete d.get(X)[L.__cacheKey],r.memory.textures--}let w=0;function T(I,L){let X=i.get(I);if(I.isVideoTexture&&(function(H){let C=r.render.frame;c.get(H)!==C&&(c.set(H,C),H.update())})(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&X.__version!==I.version){let H=I.image;if(H===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else{if(H.complete!==!1)return void V(X,I,L);console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete")}}else I.isExternalTexture&&(X.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(a.TEXTURE_2D,X.__webglTexture,a.TEXTURE0+L)}let A={[ar]:a.REPEAT,[or]:a.CLAMP_TO_EDGE,[fo]:a.MIRRORED_REPEAT},R={[yi]:a.NEAREST,[Rd]:a.NEAREST_MIPMAP_NEAREST,[xa]:a.NEAREST_MIPMAP_LINEAR,[Le]:a.LINEAR,[fl]:a.LINEAR_MIPMAP_NEAREST,[Ni]:a.LINEAR_MIPMAP_LINEAR},N={[Ud]:a.NEVER,[Hd]:a.ALWAYS,[zd]:a.LESS,[ba]:a.LEQUAL,[kd]:a.EQUAL,[Bd]:a.GEQUAL,[Fd]:a.GREATER,[Od]:a.NOTEQUAL};function P(I,L){if(L.type!==cs||t.has("OES_texture_float_linear")!==!1||L.magFilter!==Le&&L.magFilter!==fl&&L.magFilter!==xa&&L.magFilter!==Ni&&L.minFilter!==Le&&L.minFilter!==fl&&L.minFilter!==xa&&L.minFilter!==Ni||console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),a.texParameteri(I,a.TEXTURE_WRAP_S,A[L.wrapS]),a.texParameteri(I,a.TEXTURE_WRAP_T,A[L.wrapT]),I!==a.TEXTURE_3D&&I!==a.TEXTURE_2D_ARRAY||a.texParameteri(I,a.TEXTURE_WRAP_R,A[L.wrapR]),a.texParameteri(I,a.TEXTURE_MAG_FILTER,R[L.magFilter]),a.texParameteri(I,a.TEXTURE_MIN_FILTER,R[L.minFilter]),L.compareFunction&&(a.texParameteri(I,a.TEXTURE_COMPARE_MODE,a.COMPARE_REF_TO_TEXTURE),a.texParameteri(I,a.TEXTURE_COMPARE_FUNC,N[L.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(L.magFilter===yi||L.minFilter!==xa&&L.minFilter!==Ni||L.type===cs&&t.has("OES_texture_float_linear")===!1)return;if(L.anisotropy>1||i.get(L).__currentAnisotropy){let X=t.get("EXT_texture_filter_anisotropic");a.texParameterf(I,X.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(L.anisotropy,s.getMaxAnisotropy())),i.get(L).__currentAnisotropy=L.anisotropy}}}function D(I,L){let X=!1;I.__webglInit===void 0&&(I.__webglInit=!0,L.addEventListener("dispose",S));let H=L.source,C=d.get(H);C===void 0&&(C={},d.set(H,C));let F=(function(j){let B=[];return B.push(j.wrapS),B.push(j.wrapT),B.push(j.wrapR||0),B.push(j.magFilter),B.push(j.minFilter),B.push(j.anisotropy),B.push(j.internalFormat),B.push(j.format),B.push(j.type),B.push(j.generateMipmaps),B.push(j.premultiplyAlpha),B.push(j.flipY),B.push(j.unpackAlignment),B.push(j.colorSpace),B.join()})(L);if(F!==I.__cacheKey){C[F]===void 0&&(C[F]={texture:a.createTexture(),usedTimes:0},r.memory.textures++,X=!0),C[F].usedTimes++;let j=C[I.__cacheKey];j!==void 0&&(C[I.__cacheKey].usedTimes--,j.usedTimes===0&&_(L)),I.__cacheKey=F,I.__webglTexture=C[F].texture}return X}function U(I,L,X){return Math.floor(Math.floor(I/X)/L)}function V(I,L,X){let H=a.TEXTURE_2D;(L.isDataArrayTexture||L.isCompressedArrayTexture)&&(H=a.TEXTURE_2D_ARRAY),L.isData3DTexture&&(H=a.TEXTURE_3D);let C=D(I,L),F=L.source;e.bindTexture(H,I.__webglTexture,a.TEXTURE0+X);let j=i.get(F);if(F.version!==j.__version||C===!0){e.activeTexture(a.TEXTURE0+X);let B=Jt.getPrimaries(Jt.workingColorSpace),st=L.colorSpace===Cn?null:Jt.getPrimaries(L.colorSpace),Q=L.colorSpace===Cn||B===st?a.NONE:a.BROWSER_DEFAULT_WEBGL;a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,L.flipY),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,L.premultiplyAlpha),a.pixelStorei(a.UNPACK_ALIGNMENT,L.unpackAlignment),a.pixelStorei(a.UNPACK_COLORSPACE_CONVERSION_WEBGL,Q);let $=x(L.image,!1,s.maxTextureSize);$=rt(L,$);let ht=n.convert(L.format,L.colorSpace),mt=n.convert(L.type),ut,yt=g(L.internalFormat,ht,mt,L.colorSpace,L.isVideoTexture);P(H,L);let wt=L.mipmaps,Tt=L.isVideoTexture!==!0,Xt=j.__version===void 0||C===!0,ee=F.dataReady,ie=M(L,$);if(L.isDepthTexture)yt=b(L.format===_a,L.type),Xt&&(Tt?e.texStorage2D(a.TEXTURE_2D,1,yt,$.width,$.height):e.texImage2D(a.TEXTURE_2D,0,yt,$.width,$.height,0,ht,mt,null));else if(L.isDataTexture)if(wt.length>0){Tt&&Xt&&e.texStorage2D(a.TEXTURE_2D,ie,yt,wt[0].width,wt[0].height);for(let gt=0,Et=wt.length;gt<Et;gt++)ut=wt[gt],Tt?ee&&e.texSubImage2D(a.TEXTURE_2D,gt,0,0,ut.width,ut.height,ht,mt,ut.data):e.texImage2D(a.TEXTURE_2D,gt,yt,ut.width,ut.height,0,ht,mt,ut.data);L.generateMipmaps=!1}else Tt?(Xt&&e.texStorage2D(a.TEXTURE_2D,ie,yt,$.width,$.height),ee&&(function(gt,Et,qt,qe){let St=gt.updateRanges;if(St.length===0)e.texSubImage2D(a.TEXTURE_2D,0,0,0,Et.width,Et.height,qt,qe,Et.data);else{St.sort((q,ze)=>q.start-ze.start);let re=0;for(let q=1;q<St.length;q++){let ze=St[re],je=St[q],me=ze.start+ze.count,hn=U(je.start,Et.width,4),un=U(ze.start,Et.width,4);je.start<=me+1&&hn===un&&U(je.start+je.count-1,Et.width,4)===hn?ze.count=Math.max(ze.count,je.start+je.count-ze.start):(++re,St[re]=je)}St.length=re+1;let Yt=a.getParameter(a.UNPACK_ROW_LENGTH),Fi=a.getParameter(a.UNPACK_SKIP_PIXELS),gs=a.getParameter(a.UNPACK_SKIP_ROWS);a.pixelStorei(a.UNPACK_ROW_LENGTH,Et.width);for(let q=0,ze=St.length;q<ze;q++){let je=St[q],me=Math.floor(je.start/4),hn=Math.ceil(je.count/4),un=me%Et.width,Ur=Math.floor(me/Et.width),ka=hn;a.pixelStorei(a.UNPACK_SKIP_PIXELS,un),a.pixelStorei(a.UNPACK_SKIP_ROWS,Ur),e.texSubImage2D(a.TEXTURE_2D,0,un,Ur,ka,1,qt,qe,Et.data)}gt.clearUpdateRanges(),a.pixelStorei(a.UNPACK_ROW_LENGTH,Yt),a.pixelStorei(a.UNPACK_SKIP_PIXELS,Fi),a.pixelStorei(a.UNPACK_SKIP_ROWS,gs)}})(L,$,ht,mt)):e.texImage2D(a.TEXTURE_2D,0,yt,$.width,$.height,0,ht,mt,$.data);else if(L.isCompressedTexture)if(L.isCompressedArrayTexture){Tt&&Xt&&e.texStorage3D(a.TEXTURE_2D_ARRAY,ie,yt,wt[0].width,wt[0].height,$.depth);for(let gt=0,Et=wt.length;gt<Et;gt++)if(ut=wt[gt],L.format!==bi)if(ht!==null)if(Tt){if(ee)if(L.layerUpdates.size>0){let qt=Nh(ut.width,ut.height,L.format,L.type);for(let qe of L.layerUpdates){let St=ut.data.subarray(qe*qt/ut.data.BYTES_PER_ELEMENT,(qe+1)*qt/ut.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(a.TEXTURE_2D_ARRAY,gt,0,0,qe,ut.width,ut.height,1,ht,St)}L.clearLayerUpdates()}else e.compressedTexSubImage3D(a.TEXTURE_2D_ARRAY,gt,0,0,0,ut.width,ut.height,$.depth,ht,ut.data)}else e.compressedTexImage3D(a.TEXTURE_2D_ARRAY,gt,yt,ut.width,ut.height,$.depth,0,ut.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Tt?ee&&e.texSubImage3D(a.TEXTURE_2D_ARRAY,gt,0,0,0,ut.width,ut.height,$.depth,ht,mt,ut.data):e.texImage3D(a.TEXTURE_2D_ARRAY,gt,yt,ut.width,ut.height,$.depth,0,ht,mt,ut.data)}else{Tt&&Xt&&e.texStorage2D(a.TEXTURE_2D,ie,yt,wt[0].width,wt[0].height);for(let gt=0,Et=wt.length;gt<Et;gt++)ut=wt[gt],L.format!==bi?ht!==null?Tt?ee&&e.compressedTexSubImage2D(a.TEXTURE_2D,gt,0,0,ut.width,ut.height,ht,ut.data):e.compressedTexImage2D(a.TEXTURE_2D,gt,yt,ut.width,ut.height,0,ut.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Tt?ee&&e.texSubImage2D(a.TEXTURE_2D,gt,0,0,ut.width,ut.height,ht,mt,ut.data):e.texImage2D(a.TEXTURE_2D,gt,yt,ut.width,ut.height,0,ht,mt,ut.data)}else if(L.isDataArrayTexture)if(Tt){if(Xt&&e.texStorage3D(a.TEXTURE_2D_ARRAY,ie,yt,$.width,$.height,$.depth),ee)if(L.layerUpdates.size>0){let gt=Nh($.width,$.height,L.format,L.type);for(let Et of L.layerUpdates){let qt=$.data.subarray(Et*gt/$.data.BYTES_PER_ELEMENT,(Et+1)*gt/$.data.BYTES_PER_ELEMENT);e.texSubImage3D(a.TEXTURE_2D_ARRAY,0,0,0,Et,$.width,$.height,1,ht,mt,qt)}L.clearLayerUpdates()}else e.texSubImage3D(a.TEXTURE_2D_ARRAY,0,0,0,0,$.width,$.height,$.depth,ht,mt,$.data)}else e.texImage3D(a.TEXTURE_2D_ARRAY,0,yt,$.width,$.height,$.depth,0,ht,mt,$.data);else if(L.isData3DTexture)Tt?(Xt&&e.texStorage3D(a.TEXTURE_3D,ie,yt,$.width,$.height,$.depth),ee&&e.texSubImage3D(a.TEXTURE_3D,0,0,0,0,$.width,$.height,$.depth,ht,mt,$.data)):e.texImage3D(a.TEXTURE_3D,0,yt,$.width,$.height,$.depth,0,ht,mt,$.data);else if(L.isFramebufferTexture){if(Xt)if(Tt)e.texStorage2D(a.TEXTURE_2D,ie,yt,$.width,$.height);else{let gt=$.width,Et=$.height;for(let qt=0;qt<ie;qt++)e.texImage2D(a.TEXTURE_2D,qt,yt,gt,Et,0,ht,mt,null),gt>>=1,Et>>=1}}else if(wt.length>0){if(Tt&&Xt){let gt=dt(wt[0]);e.texStorage2D(a.TEXTURE_2D,ie,yt,gt.width,gt.height)}for(let gt=0,Et=wt.length;gt<Et;gt++)ut=wt[gt],Tt?ee&&e.texSubImage2D(a.TEXTURE_2D,gt,0,0,ht,mt,ut):e.texImage2D(a.TEXTURE_2D,gt,yt,ht,mt,ut);L.generateMipmaps=!1}else if(Tt){if(Xt){let gt=dt($);e.texStorage2D(a.TEXTURE_2D,ie,yt,gt.width,gt.height)}ee&&e.texSubImage2D(a.TEXTURE_2D,0,0,0,ht,mt,$)}else e.texImage2D(a.TEXTURE_2D,0,yt,ht,mt,$);f(L)&&y(H),j.__version=F.version,L.onUpdate&&L.onUpdate(L)}I.__version=L.version}function Y(I,L,X,H,C,F){let j=n.convert(X.format,X.colorSpace),B=n.convert(X.type),st=g(X.internalFormat,j,B,X.colorSpace),Q=i.get(L),$=i.get(X);if($.__renderTarget=L,!Q.__hasExternalTextures){let ht=Math.max(1,L.width>>F),mt=Math.max(1,L.height>>F);C===a.TEXTURE_3D||C===a.TEXTURE_2D_ARRAY?e.texImage3D(C,F,st,ht,mt,L.depth,0,j,B,null):e.texImage2D(C,F,st,ht,mt,0,j,B,null)}e.bindFramebuffer(a.FRAMEBUFFER,I),G(L)?o.framebufferTexture2DMultisampleEXT(a.FRAMEBUFFER,H,C,$.__webglTexture,0,W(L)):(C===a.TEXTURE_2D||C>=a.TEXTURE_CUBE_MAP_POSITIVE_X&&C<=a.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&a.framebufferTexture2D(a.FRAMEBUFFER,H,C,$.__webglTexture,F),e.bindFramebuffer(a.FRAMEBUFFER,null)}function it(I,L,X){if(a.bindRenderbuffer(a.RENDERBUFFER,I),L.depthBuffer){let H=L.depthTexture,C=H&&H.isDepthTexture?H.type:null,F=b(L.stencilBuffer,C),j=L.stencilBuffer?a.DEPTH_STENCIL_ATTACHMENT:a.DEPTH_ATTACHMENT,B=W(L);G(L)?o.renderbufferStorageMultisampleEXT(a.RENDERBUFFER,B,F,L.width,L.height):X?a.renderbufferStorageMultisample(a.RENDERBUFFER,B,F,L.width,L.height):a.renderbufferStorage(a.RENDERBUFFER,F,L.width,L.height),a.framebufferRenderbuffer(a.FRAMEBUFFER,j,a.RENDERBUFFER,I)}else{let H=L.textures;for(let C=0;C<H.length;C++){let F=H[C],j=n.convert(F.format,F.colorSpace),B=n.convert(F.type),st=g(F.internalFormat,j,B,F.colorSpace),Q=W(L);X&&G(L)===!1?a.renderbufferStorageMultisample(a.RENDERBUFFER,Q,st,L.width,L.height):G(L)?o.renderbufferStorageMultisampleEXT(a.RENDERBUFFER,Q,st,L.width,L.height):a.renderbufferStorage(a.RENDERBUFFER,st,L.width,L.height)}}a.bindRenderbuffer(a.RENDERBUFFER,null)}function O(I,L){if(L&&L.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(a.FRAMEBUFFER,I),!L.depthTexture||!L.depthTexture.isDepthTexture)throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let X=i.get(L.depthTexture);X.__renderTarget=L,X.__webglTexture&&L.depthTexture.image.width===L.width&&L.depthTexture.image.height===L.height||(L.depthTexture.image.width=L.width,L.depthTexture.image.height=L.height,L.depthTexture.needsUpdate=!0),T(L.depthTexture,0);let H=X.__webglTexture,C=W(L);if(L.depthTexture.format===ya)G(L)?o.framebufferTexture2DMultisampleEXT(a.FRAMEBUFFER,a.DEPTH_ATTACHMENT,a.TEXTURE_2D,H,0,C):a.framebufferTexture2D(a.FRAMEBUFFER,a.DEPTH_ATTACHMENT,a.TEXTURE_2D,H,0);else{if(L.depthTexture.format!==_a)throw new Error("Unknown depthTexture format");G(L)?o.framebufferTexture2DMultisampleEXT(a.FRAMEBUFFER,a.DEPTH_STENCIL_ATTACHMENT,a.TEXTURE_2D,H,0,C):a.framebufferTexture2D(a.FRAMEBUFFER,a.DEPTH_STENCIL_ATTACHMENT,a.TEXTURE_2D,H,0)}}function K(I){let L=i.get(I),X=I.isWebGLCubeRenderTarget===!0;if(L.__boundDepthTexture!==I.depthTexture){let H=I.depthTexture;if(L.__depthDisposeCallback&&L.__depthDisposeCallback(),H){let C=()=>{delete L.__boundDepthTexture,delete L.__depthDisposeCallback,H.removeEventListener("dispose",C)};H.addEventListener("dispose",C),L.__depthDisposeCallback=C}L.__boundDepthTexture=H}if(I.depthTexture&&!L.__autoAllocateDepthBuffer){if(X)throw new Error("target.depthTexture not supported in Cube render targets");let H=I.texture.mipmaps;H&&H.length>0?O(L.__webglFramebuffer[0],I):O(L.__webglFramebuffer,I)}else if(X){L.__webglDepthbuffer=[];for(let H=0;H<6;H++)if(e.bindFramebuffer(a.FRAMEBUFFER,L.__webglFramebuffer[H]),L.__webglDepthbuffer[H]===void 0)L.__webglDepthbuffer[H]=a.createRenderbuffer(),it(L.__webglDepthbuffer[H],I,!1);else{let C=I.stencilBuffer?a.DEPTH_STENCIL_ATTACHMENT:a.DEPTH_ATTACHMENT,F=L.__webglDepthbuffer[H];a.bindRenderbuffer(a.RENDERBUFFER,F),a.framebufferRenderbuffer(a.FRAMEBUFFER,C,a.RENDERBUFFER,F)}}else{let H=I.texture.mipmaps;if(H&&H.length>0?e.bindFramebuffer(a.FRAMEBUFFER,L.__webglFramebuffer[0]):e.bindFramebuffer(a.FRAMEBUFFER,L.__webglFramebuffer),L.__webglDepthbuffer===void 0)L.__webglDepthbuffer=a.createRenderbuffer(),it(L.__webglDepthbuffer,I,!1);else{let C=I.stencilBuffer?a.DEPTH_STENCIL_ATTACHMENT:a.DEPTH_ATTACHMENT,F=L.__webglDepthbuffer;a.bindRenderbuffer(a.RENDERBUFFER,F),a.framebufferRenderbuffer(a.FRAMEBUFFER,C,a.RENDERBUFFER,F)}}e.bindFramebuffer(a.FRAMEBUFFER,null)}let J=[],Z=[];function W(I){return Math.min(s.maxSamples,I.samples)}function G(I){let L=i.get(I);return I.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&L.__useRenderToTexture!==!1}function rt(I,L){let X=I.colorSpace,H=I.format,C=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||X!==Es&&X!==Cn&&(Jt.getTransfer(X)===oe?H===bi&&C===Ps||console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",X)),L}function dt(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(h.width=I.naturalWidth||I.width,h.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(h.width=I.displayWidth,h.height=I.displayHeight):(h.width=I.width,h.height=I.height),h}this.allocateTextureUnit=function(){let I=w;return I>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+I+" texture units while this GPU supports only "+s.maxTextures),w+=1,I},this.resetTextureUnits=function(){w=0},this.setTexture2D=T,this.setTexture2DArray=function(I,L){let X=i.get(I);I.isRenderTargetTexture===!1&&I.version>0&&X.__version!==I.version?V(X,I,L):e.bindTexture(a.TEXTURE_2D_ARRAY,X.__webglTexture,a.TEXTURE0+L)},this.setTexture3D=function(I,L){let X=i.get(I);I.isRenderTargetTexture===!1&&I.version>0&&X.__version!==I.version?V(X,I,L):e.bindTexture(a.TEXTURE_3D,X.__webglTexture,a.TEXTURE0+L)},this.setTextureCube=function(I,L){let X=i.get(I);I.version>0&&X.__version!==I.version?(function(H,C,F){if(C.image.length!==6)return;let j=D(H,C),B=C.source;e.bindTexture(a.TEXTURE_CUBE_MAP,H.__webglTexture,a.TEXTURE0+F);let st=i.get(B);if(B.version!==st.__version||j===!0){e.activeTexture(a.TEXTURE0+F);let Q=Jt.getPrimaries(Jt.workingColorSpace),$=C.colorSpace===Cn?null:Jt.getPrimaries(C.colorSpace),ht=C.colorSpace===Cn||Q===$?a.NONE:a.BROWSER_DEFAULT_WEBGL;a.pixelStorei(a.UNPACK_FLIP_Y_WEBGL,C.flipY),a.pixelStorei(a.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),a.pixelStorei(a.UNPACK_ALIGNMENT,C.unpackAlignment),a.pixelStorei(a.UNPACK_COLORSPACE_CONVERSION_WEBGL,ht);let mt=C.isCompressedTexture||C.image[0].isCompressedTexture,ut=C.image[0]&&C.image[0].isDataTexture,yt=[];for(let St=0;St<6;St++)yt[St]=mt||ut?ut?C.image[St].image:C.image[St]:x(C.image[St],!0,s.maxCubemapSize),yt[St]=rt(C,yt[St]);let wt=yt[0],Tt=n.convert(C.format,C.colorSpace),Xt=n.convert(C.type),ee=g(C.internalFormat,Tt,Xt,C.colorSpace),ie=C.isVideoTexture!==!0,gt=st.__version===void 0||j===!0,Et=B.dataReady,qt,qe=M(C,wt);if(P(a.TEXTURE_CUBE_MAP,C),mt){ie&&gt&&e.texStorage2D(a.TEXTURE_CUBE_MAP,qe,ee,wt.width,wt.height);for(let St=0;St<6;St++){qt=yt[St].mipmaps;for(let re=0;re<qt.length;re++){let Yt=qt[re];C.format!==bi?Tt!==null?ie?Et&&e.compressedTexSubImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+St,re,0,0,Yt.width,Yt.height,Tt,Yt.data):e.compressedTexImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+St,re,ee,Yt.width,Yt.height,0,Yt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):ie?Et&&e.texSubImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+St,re,0,0,Yt.width,Yt.height,Tt,Xt,Yt.data):e.texImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+St,re,ee,Yt.width,Yt.height,0,Tt,Xt,Yt.data)}}}else{if(qt=C.mipmaps,ie&&gt){qt.length>0&&qe++;let St=dt(yt[0]);e.texStorage2D(a.TEXTURE_CUBE_MAP,qe,ee,St.width,St.height)}for(let St=0;St<6;St++)if(ut){ie?Et&&e.texSubImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+St,0,0,0,yt[St].width,yt[St].height,Tt,Xt,yt[St].data):e.texImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+St,0,ee,yt[St].width,yt[St].height,0,Tt,Xt,yt[St].data);for(let re=0;re<qt.length;re++){let Yt=qt[re].image[St].image;ie?Et&&e.texSubImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+St,re+1,0,0,Yt.width,Yt.height,Tt,Xt,Yt.data):e.texImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+St,re+1,ee,Yt.width,Yt.height,0,Tt,Xt,Yt.data)}}else{ie?Et&&e.texSubImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+St,0,0,0,Tt,Xt,yt[St]):e.texImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+St,0,ee,Tt,Xt,yt[St]);for(let re=0;re<qt.length;re++){let Yt=qt[re];ie?Et&&e.texSubImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+St,re+1,0,0,Tt,Xt,Yt.image[St]):e.texImage2D(a.TEXTURE_CUBE_MAP_POSITIVE_X+St,re+1,ee,Tt,Xt,Yt.image[St])}}}f(C)&&y(a.TEXTURE_CUBE_MAP),st.__version=B.version,C.onUpdate&&C.onUpdate(C)}H.__version=C.version})(X,I,L):e.bindTexture(a.TEXTURE_CUBE_MAP,X.__webglTexture,a.TEXTURE0+L)},this.rebindTextures=function(I,L,X){let H=i.get(I);L!==void 0&&Y(H.__webglFramebuffer,I,I.texture,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,0),X!==void 0&&K(I)},this.setupRenderTarget=function(I){let L=I.texture,X=i.get(I),H=i.get(L);I.addEventListener("dispose",E);let C=I.textures,F=I.isWebGLCubeRenderTarget===!0,j=C.length>1;if(j||(H.__webglTexture===void 0&&(H.__webglTexture=a.createTexture()),H.__version=L.version,r.memory.textures++),F){X.__webglFramebuffer=[];for(let B=0;B<6;B++)if(L.mipmaps&&L.mipmaps.length>0){X.__webglFramebuffer[B]=[];for(let st=0;st<L.mipmaps.length;st++)X.__webglFramebuffer[B][st]=a.createFramebuffer()}else X.__webglFramebuffer[B]=a.createFramebuffer()}else{if(L.mipmaps&&L.mipmaps.length>0){X.__webglFramebuffer=[];for(let B=0;B<L.mipmaps.length;B++)X.__webglFramebuffer[B]=a.createFramebuffer()}else X.__webglFramebuffer=a.createFramebuffer();if(j)for(let B=0,st=C.length;B<st;B++){let Q=i.get(C[B]);Q.__webglTexture===void 0&&(Q.__webglTexture=a.createTexture(),r.memory.textures++)}if(I.samples>0&&G(I)===!1){X.__webglMultisampledFramebuffer=a.createFramebuffer(),X.__webglColorRenderbuffer=[],e.bindFramebuffer(a.FRAMEBUFFER,X.__webglMultisampledFramebuffer);for(let B=0;B<C.length;B++){let st=C[B];X.__webglColorRenderbuffer[B]=a.createRenderbuffer(),a.bindRenderbuffer(a.RENDERBUFFER,X.__webglColorRenderbuffer[B]);let Q=n.convert(st.format,st.colorSpace),$=n.convert(st.type),ht=g(st.internalFormat,Q,$,st.colorSpace,I.isXRRenderTarget===!0),mt=W(I);a.renderbufferStorageMultisample(a.RENDERBUFFER,mt,ht,I.width,I.height),a.framebufferRenderbuffer(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0+B,a.RENDERBUFFER,X.__webglColorRenderbuffer[B])}a.bindRenderbuffer(a.RENDERBUFFER,null),I.depthBuffer&&(X.__webglDepthRenderbuffer=a.createRenderbuffer(),it(X.__webglDepthRenderbuffer,I,!0)),e.bindFramebuffer(a.FRAMEBUFFER,null)}}if(F){e.bindTexture(a.TEXTURE_CUBE_MAP,H.__webglTexture),P(a.TEXTURE_CUBE_MAP,L);for(let B=0;B<6;B++)if(L.mipmaps&&L.mipmaps.length>0)for(let st=0;st<L.mipmaps.length;st++)Y(X.__webglFramebuffer[B][st],I,L,a.COLOR_ATTACHMENT0,a.TEXTURE_CUBE_MAP_POSITIVE_X+B,st);else Y(X.__webglFramebuffer[B],I,L,a.COLOR_ATTACHMENT0,a.TEXTURE_CUBE_MAP_POSITIVE_X+B,0);f(L)&&y(a.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(j){for(let B=0,st=C.length;B<st;B++){let Q=C[B],$=i.get(Q),ht=a.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(ht=I.isWebGL3DRenderTarget?a.TEXTURE_3D:a.TEXTURE_2D_ARRAY),e.bindTexture(ht,$.__webglTexture),P(ht,Q),Y(X.__webglFramebuffer,I,Q,a.COLOR_ATTACHMENT0+B,ht,0),f(Q)&&y(ht)}e.unbindTexture()}else{let B=a.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(B=I.isWebGL3DRenderTarget?a.TEXTURE_3D:a.TEXTURE_2D_ARRAY),e.bindTexture(B,H.__webglTexture),P(B,L),L.mipmaps&&L.mipmaps.length>0)for(let st=0;st<L.mipmaps.length;st++)Y(X.__webglFramebuffer[st],I,L,a.COLOR_ATTACHMENT0,B,st);else Y(X.__webglFramebuffer,I,L,a.COLOR_ATTACHMENT0,B,0);f(L)&&y(B),e.unbindTexture()}I.depthBuffer&&K(I)},this.updateRenderTargetMipmap=function(I){let L=I.textures;for(let X=0,H=L.length;X<H;X++){let C=L[X];if(f(C)){let F=v(I),j=i.get(C).__webglTexture;e.bindTexture(F,j),y(F),e.unbindTexture()}}},this.updateMultisampleRenderTarget=function(I){if(I.samples>0){if(G(I)===!1){let L=I.textures,X=I.width,H=I.height,C=a.COLOR_BUFFER_BIT,F=I.stencilBuffer?a.DEPTH_STENCIL_ATTACHMENT:a.DEPTH_ATTACHMENT,j=i.get(I),B=L.length>1;if(B)for(let Q=0;Q<L.length;Q++)e.bindFramebuffer(a.FRAMEBUFFER,j.__webglMultisampledFramebuffer),a.framebufferRenderbuffer(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0+Q,a.RENDERBUFFER,null),e.bindFramebuffer(a.FRAMEBUFFER,j.__webglFramebuffer),a.framebufferTexture2D(a.DRAW_FRAMEBUFFER,a.COLOR_ATTACHMENT0+Q,a.TEXTURE_2D,null,0);e.bindFramebuffer(a.READ_FRAMEBUFFER,j.__webglMultisampledFramebuffer);let st=I.texture.mipmaps;st&&st.length>0?e.bindFramebuffer(a.DRAW_FRAMEBUFFER,j.__webglFramebuffer[0]):e.bindFramebuffer(a.DRAW_FRAMEBUFFER,j.__webglFramebuffer);for(let Q=0;Q<L.length;Q++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(C|=a.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(C|=a.STENCIL_BUFFER_BIT)),B){a.framebufferRenderbuffer(a.READ_FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.RENDERBUFFER,j.__webglColorRenderbuffer[Q]);let $=i.get(L[Q]).__webglTexture;a.framebufferTexture2D(a.DRAW_FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,$,0)}a.blitFramebuffer(0,0,X,H,0,0,X,H,C,a.NEAREST),l===!0&&(J.length=0,Z.length=0,J.push(a.COLOR_ATTACHMENT0+Q),I.depthBuffer&&I.resolveDepthBuffer===!1&&(J.push(F),Z.push(F),a.invalidateFramebuffer(a.DRAW_FRAMEBUFFER,Z)),a.invalidateFramebuffer(a.READ_FRAMEBUFFER,J))}if(e.bindFramebuffer(a.READ_FRAMEBUFFER,null),e.bindFramebuffer(a.DRAW_FRAMEBUFFER,null),B)for(let Q=0;Q<L.length;Q++){e.bindFramebuffer(a.FRAMEBUFFER,j.__webglMultisampledFramebuffer),a.framebufferRenderbuffer(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0+Q,a.RENDERBUFFER,j.__webglColorRenderbuffer[Q]);let $=i.get(L[Q]).__webglTexture;e.bindFramebuffer(a.FRAMEBUFFER,j.__webglFramebuffer),a.framebufferTexture2D(a.DRAW_FRAMEBUFFER,a.COLOR_ATTACHMENT0+Q,a.TEXTURE_2D,$,0)}e.bindFramebuffer(a.DRAW_FRAMEBUFFER,j.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.resolveDepthBuffer===!1&&l){let L=I.stencilBuffer?a.DEPTH_STENCIL_ATTACHMENT:a.DEPTH_ATTACHMENT;a.invalidateFramebuffer(a.DRAW_FRAMEBUFFER,[L])}}},this.setupDepthRenderbuffer=K,this.setupFrameBufferTexture=Y,this.useMultisampledRTT=G}function q0(a,t){return{convert:function(e,i=Cn){let s,n=Jt.getTransfer(i);if(e===Ps)return a.UNSIGNED_BYTE;if(e===gl)return a.UNSIGNED_SHORT_4_4_4_4;if(e===vl)return a.UNSIGNED_SHORT_5_5_5_1;if(e===Jc)return a.UNSIGNED_INT_5_9_9_9_REV;if(e===Qc)return a.UNSIGNED_INT_10F_11F_11F_REV;if(e===Kc)return a.BYTE;if(e===Zc)return a.SHORT;if(e===xr)return a.UNSIGNED_SHORT;if(e===ml)return a.INT;if(e===Is)return a.UNSIGNED_INT;if(e===cs)return a.FLOAT;if(e===Qs)return a.HALF_FLOAT;if(e===Cd)return a.ALPHA;if(e===Pd)return a.RGB;if(e===bi)return a.RGBA;if(e===ya)return a.DEPTH_COMPONENT;if(e===_a)return a.DEPTH_STENCIL;if(e===_r)return a.RED;if(e===xl)return a.RED_INTEGER;if(e===Id)return a.RG;if(e===$c)return a.RG_INTEGER;if(e===th)return a.RGBA_INTEGER;if(e===yl||e===_l||e===bl||e===Sl)if(n===oe){if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s===null)return null;if(e===yl)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(e===_l)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(e===bl)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(e===Sl)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else{if(s=t.get("WEBGL_compressed_texture_s3tc"),s===null)return null;if(e===yl)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(e===_l)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(e===bl)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(e===Sl)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}if(e===eh||e===ih||e===sh||e===nh){if(s=t.get("WEBGL_compressed_texture_pvrtc"),s===null)return null;if(e===eh)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(e===ih)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(e===sh)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(e===nh)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}if(e===rh||e===ah||e===oh){if(s=t.get("WEBGL_compressed_texture_etc"),s===null)return null;if(e===rh||e===ah)return n===oe?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(e===oh)return n===oe?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC}if(e===lh||e===ch||e===hh||e===uh||e===dh||e===ph||e===fh||e===mh||e===gh||e===vh||e===xh||e===yh||e===_h||e===bh){if(s=t.get("WEBGL_compressed_texture_astc"),s===null)return null;if(e===lh)return n===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(e===ch)return n===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(e===hh)return n===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(e===uh)return n===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(e===dh)return n===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(e===ph)return n===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(e===fh)return n===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(e===mh)return n===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(e===gh)return n===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(e===vh)return n===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(e===xh)return n===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(e===yh)return n===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(e===_h)return n===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(e===bh)return n===oe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}if(e===Sh||e===wh||e===Mh){if(s=t.get("EXT_texture_compression_bptc"),s===null)return null;if(e===Sh)return n===oe?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(e===wh)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(e===Mh)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}if(e===Th||e===Eh||e===Ah||e===Rh){if(s=t.get("EXT_texture_compression_rgtc"),s===null)return null;if(e===Th)return s.COMPRESSED_RED_RGTC1_EXT;if(e===Eh)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(e===Ah)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(e===Rh)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}return e===yr?a.UNSIGNED_INT_24_8:a[e]!==void 0?a[e]:null}}}var jh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new ia(t.texture);t.depthNear===e.depthNear&&t.depthFar===e.depthFar||(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new Li({vertexShader:`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,fragmentShader:`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new At(new fr(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Xh=class extends Rs{constructor(t,e){super();let i=this,s=null,n=1,r=null,o="local-floor",l=1,h=null,c=null,u=null,d=null,p=null,m=null,x=typeof XRWebGLBinding<"u",f=new jh,y={},v=e.getContextAttributes(),g=null,b=null,M=[],S=[],E=new ct,_=null,w=new He;w.viewport=new se;let T=new He;T.viewport=new se;let A=[w,T],R=new el,N=null,P=null;function D(Z){let W=S.indexOf(Z.inputSource);if(W===-1)return;let G=M[W];G!==void 0&&(G.update(Z.inputSource,Z.frame,h||r),G.dispatchEvent({type:Z.type,data:Z.inputSource}))}function U(){s.removeEventListener("select",D),s.removeEventListener("selectstart",D),s.removeEventListener("selectend",D),s.removeEventListener("squeeze",D),s.removeEventListener("squeezestart",D),s.removeEventListener("squeezeend",D),s.removeEventListener("end",U),s.removeEventListener("inputsourceschange",V);for(let Z=0;Z<M.length;Z++){let W=S[Z];W!==null&&(S[Z]=null,M[Z].disconnect(W))}N=null,P=null,f.reset();for(let Z in y)delete y[Z];t.setRenderTarget(g),p=null,d=null,u=null,s=null,b=null,J.stop(),i.isPresenting=!1,t.setPixelRatio(_),t.setSize(E.width,E.height,!1),i.dispatchEvent({type:"sessionend"})}function V(Z){for(let W=0;W<Z.removed.length;W++){let G=Z.removed[W],rt=S.indexOf(G);rt>=0&&(S[rt]=null,M[rt].disconnect(G))}for(let W=0;W<Z.added.length;W++){let G=Z.added[W],rt=S.indexOf(G);if(rt===-1){for(let I=0;I<M.length;I++){if(I>=S.length){S.push(G),rt=I;break}if(S[I]===null){S[I]=G,rt=I;break}}if(rt===-1)break}let dt=M[rt];dt&&dt.connect(G)}}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let W=M[Z];return W===void 0&&(W=new hr,M[Z]=W),W.getTargetRaySpace()},this.getControllerGrip=function(Z){let W=M[Z];return W===void 0&&(W=new hr,M[Z]=W),W.getGripSpace()},this.getHand=function(Z){let W=M[Z];return W===void 0&&(W=new hr,M[Z]=W),W.getHandSpace()},this.setFramebufferScaleFactor=function(Z){n=Z,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){o=Z,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return h||r},this.setReferenceSpace=function(Z){h=Z},this.getBaseLayer=function(){return d!==null?d:p},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(s,e)),u},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(g=t.getRenderTarget(),s.addEventListener("select",D),s.addEventListener("selectstart",D),s.addEventListener("selectend",D),s.addEventListener("squeeze",D),s.addEventListener("squeezestart",D),s.addEventListener("squeezeend",D),s.addEventListener("end",U),s.addEventListener("inputsourceschange",V),v.xrCompatible!==!0&&await e.makeXRCompatible(),_=t.getPixelRatio(),t.getSize(E),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let W=null,G=null,rt=null;v.depth&&(rt=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,W=v.stencil?_a:ya,G=v.stencil?yr:Is);let dt={colorFormat:e.RGBA8,depthFormat:rt,scaleFactor:n};u=this.getBinding(),d=u.createProjectionLayer(dt),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),b=new li(d.textureWidth,d.textureHeight,{format:bi,type:Ps,depthTexture:new Mn(d.textureWidth,d.textureHeight,G,void 0,void 0,void 0,void 0,void 0,void 0,W),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}else{let W={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:n};p=new XRWebGLLayer(s,e,W),s.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),b=new li(p.framebufferWidth,p.framebufferHeight,{format:bi,type:Ps,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),h=null,r=await s.requestReferenceSpace(o),J.setContext(s),J.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return f.getDepthTexture()};let Y=new k,it=new k;function O(Z,W){W===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(W.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;let W=Z.near,G=Z.far;f.texture!==null&&(f.depthNear>0&&(W=f.depthNear),f.depthFar>0&&(G=f.depthFar)),R.near=T.near=w.near=W,R.far=T.far=w.far=G,N===R.near&&P===R.far||(s.updateRenderState({depthNear:R.near,depthFar:R.far}),N=R.near,P=R.far),R.layers.mask=6|Z.layers.mask,w.layers.mask=3&R.layers.mask,T.layers.mask=5&R.layers.mask;let rt=Z.parent,dt=R.cameras;O(R,rt);for(let I=0;I<dt.length;I++)O(dt[I],rt);dt.length===2?(function(I,L,X){Y.setFromMatrixPosition(L.matrixWorld),it.setFromMatrixPosition(X.matrixWorld);let H=Y.distanceTo(it),C=L.projectionMatrix.elements,F=X.projectionMatrix.elements,j=C[14]/(C[10]-1),B=C[14]/(C[10]+1),st=(C[9]+1)/C[5],Q=(C[9]-1)/C[5],$=(C[8]-1)/C[0],ht=(F[8]+1)/F[0],mt=j*$,ut=j*ht,yt=H/(-$+ht),wt=yt*-$;if(L.matrixWorld.decompose(I.position,I.quaternion,I.scale),I.translateX(wt),I.translateZ(yt),I.matrixWorld.compose(I.position,I.quaternion,I.scale),I.matrixWorldInverse.copy(I.matrixWorld).invert(),C[10]===-1)I.projectionMatrix.copy(L.projectionMatrix),I.projectionMatrixInverse.copy(L.projectionMatrixInverse);else{let Tt=j+yt,Xt=B+yt,ee=mt-wt,ie=ut+(H-wt),gt=st*B/Xt*Tt,Et=Q*B/Xt*Tt;I.projectionMatrix.makePerspective(ee,ie,gt,Et,Tt,Xt),I.projectionMatrixInverse.copy(I.projectionMatrix).invert()}})(R,w,T):R.projectionMatrix.copy(w.projectionMatrix),(function(I,L,X){X===null?I.matrix.copy(L.matrixWorld):(I.matrix.copy(X.matrixWorld),I.matrix.invert(),I.matrix.multiply(L.matrixWorld)),I.matrix.decompose(I.position,I.quaternion,I.scale),I.updateMatrixWorld(!0),I.projectionMatrix.copy(L.projectionMatrix),I.projectionMatrixInverse.copy(L.projectionMatrixInverse),I.isPerspectiveCamera&&(I.fov=2*go*Math.atan(1/I.projectionMatrix.elements[5]),I.zoom=1)})(Z,R,rt)},this.getCamera=function(){return R},this.getFoveation=function(){if(d!==null||p!==null)return l},this.setFoveation=function(Z){l=Z,d!==null&&(d.fixedFoveation=Z),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=Z)},this.hasDepthSensing=function(){return f.texture!==null},this.getDepthSensingMesh=function(){return f.getMesh(R)},this.getCameraTexture=function(Z){return y[Z]};let K=null,J=new yp;J.setAnimationLoop(function(Z,W){if(c=W.getViewerPose(h||r),m=W,c!==null){let G=c.views;p!==null&&(t.setRenderTargetFramebuffer(b,p.framebuffer),t.setRenderTarget(b));let rt=!1;G.length!==R.cameras.length&&(R.cameras.length=0,rt=!0);for(let I=0;I<G.length;I++){let L=G[I],X=null;if(p!==null)X=p.getViewport(L);else{let C=u.getViewSubImage(d,L);X=C.viewport,I===0&&(t.setRenderTargetTextures(b,C.colorTexture,C.depthStencilTexture),t.setRenderTarget(b))}let H=A[I];H===void 0&&(H=new He,H.layers.enable(I),H.viewport=new se,A[I]=H),H.matrix.fromArray(L.transform.matrix),H.matrix.decompose(H.position,H.quaternion,H.scale),H.projectionMatrix.fromArray(L.projectionMatrix),H.projectionMatrixInverse.copy(H.projectionMatrix).invert(),H.viewport.set(X.x,X.y,X.width,X.height),I===0&&(R.matrix.copy(H.matrix),R.matrix.decompose(R.position,R.quaternion,R.scale)),rt===!0&&R.cameras.push(H)}let dt=s.enabledFeatures;if(dt&&dt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){u=i.getBinding();let I=u.getDepthInformation(G[0]);I&&I.isValid&&I.texture&&f.init(I,s.renderState)}if(dt&&dt.includes("camera-access")&&x){t.state.unbindTexture(),u=i.getBinding();for(let I=0;I<G.length;I++){let L=G[I].camera;if(L){let X=y[L];X||(X=new ia,y[L]=X);let H=u.getCameraImage(L);X.sourceTexture=H}}}}for(let G=0;G<M.length;G++){let rt=S[G],dt=M[G];rt!==null&&dt!==void 0&&dt.update(rt,W,h||r)}K&&K(Z,W),W.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:W}),m=null}),this.setAnimationLoop=function(Z){K=Z},this.dispose=function(){}}},Nn=new Ii,j0=new Rt;function X0(a,t){function e(s,n){s.matrixAutoUpdate===!0&&s.updateMatrix(),n.value.copy(s.matrix)}function i(s,n){s.opacity.value=n.opacity,n.color&&s.diffuse.value.copy(n.color),n.emissive&&s.emissive.value.copy(n.emissive).multiplyScalar(n.emissiveIntensity),n.map&&(s.map.value=n.map,e(n.map,s.mapTransform)),n.alphaMap&&(s.alphaMap.value=n.alphaMap,e(n.alphaMap,s.alphaMapTransform)),n.bumpMap&&(s.bumpMap.value=n.bumpMap,e(n.bumpMap,s.bumpMapTransform),s.bumpScale.value=n.bumpScale,n.side===he&&(s.bumpScale.value*=-1)),n.normalMap&&(s.normalMap.value=n.normalMap,e(n.normalMap,s.normalMapTransform),s.normalScale.value.copy(n.normalScale),n.side===he&&s.normalScale.value.negate()),n.displacementMap&&(s.displacementMap.value=n.displacementMap,e(n.displacementMap,s.displacementMapTransform),s.displacementScale.value=n.displacementScale,s.displacementBias.value=n.displacementBias),n.emissiveMap&&(s.emissiveMap.value=n.emissiveMap,e(n.emissiveMap,s.emissiveMapTransform)),n.specularMap&&(s.specularMap.value=n.specularMap,e(n.specularMap,s.specularMapTransform)),n.alphaTest>0&&(s.alphaTest.value=n.alphaTest);let r=t.get(n),o=r.envMap,l=r.envMapRotation;o&&(s.envMap.value=o,Nn.copy(l),Nn.x*=-1,Nn.y*=-1,Nn.z*=-1,o.isCubeTexture&&o.isRenderTargetTexture===!1&&(Nn.y*=-1,Nn.z*=-1),s.envMapRotation.value.setFromMatrix4(j0.makeRotationFromEuler(Nn)),s.flipEnvMap.value=o.isCubeTexture&&o.isRenderTargetTexture===!1?-1:1,s.reflectivity.value=n.reflectivity,s.ior.value=n.ior,s.refractionRatio.value=n.refractionRatio),n.lightMap&&(s.lightMap.value=n.lightMap,s.lightMapIntensity.value=n.lightMapIntensity,e(n.lightMap,s.lightMapTransform)),n.aoMap&&(s.aoMap.value=n.aoMap,s.aoMapIntensity.value=n.aoMapIntensity,e(n.aoMap,s.aoMapTransform))}return{refreshFogUniforms:function(s,n){n.color.getRGB(s.fogColor.value,Ph(a)),n.isFog?(s.fogNear.value=n.near,s.fogFar.value=n.far):n.isFogExp2&&(s.fogDensity.value=n.density)},refreshMaterialUniforms:function(s,n,r,o,l){n.isMeshBasicMaterial||n.isMeshLambertMaterial?i(s,n):n.isMeshToonMaterial?(i(s,n),(function(h,c){c.gradientMap&&(h.gradientMap.value=c.gradientMap)})(s,n)):n.isMeshPhongMaterial?(i(s,n),(function(h,c){h.specular.value.copy(c.specular),h.shininess.value=Math.max(c.shininess,1e-4)})(s,n)):n.isMeshStandardMaterial?(i(s,n),(function(h,c){h.metalness.value=c.metalness,c.metalnessMap&&(h.metalnessMap.value=c.metalnessMap,e(c.metalnessMap,h.metalnessMapTransform)),h.roughness.value=c.roughness,c.roughnessMap&&(h.roughnessMap.value=c.roughnessMap,e(c.roughnessMap,h.roughnessMapTransform)),c.envMap&&(h.envMapIntensity.value=c.envMapIntensity)})(s,n),n.isMeshPhysicalMaterial&&(function(h,c,u){h.ior.value=c.ior,c.sheen>0&&(h.sheenColor.value.copy(c.sheenColor).multiplyScalar(c.sheen),h.sheenRoughness.value=c.sheenRoughness,c.sheenColorMap&&(h.sheenColorMap.value=c.sheenColorMap,e(c.sheenColorMap,h.sheenColorMapTransform)),c.sheenRoughnessMap&&(h.sheenRoughnessMap.value=c.sheenRoughnessMap,e(c.sheenRoughnessMap,h.sheenRoughnessMapTransform))),c.clearcoat>0&&(h.clearcoat.value=c.clearcoat,h.clearcoatRoughness.value=c.clearcoatRoughness,c.clearcoatMap&&(h.clearcoatMap.value=c.clearcoatMap,e(c.clearcoatMap,h.clearcoatMapTransform)),c.clearcoatRoughnessMap&&(h.clearcoatRoughnessMap.value=c.clearcoatRoughnessMap,e(c.clearcoatRoughnessMap,h.clearcoatRoughnessMapTransform)),c.clearcoatNormalMap&&(h.clearcoatNormalMap.value=c.clearcoatNormalMap,e(c.clearcoatNormalMap,h.clearcoatNormalMapTransform),h.clearcoatNormalScale.value.copy(c.clearcoatNormalScale),c.side===he&&h.clearcoatNormalScale.value.negate())),c.dispersion>0&&(h.dispersion.value=c.dispersion),c.iridescence>0&&(h.iridescence.value=c.iridescence,h.iridescenceIOR.value=c.iridescenceIOR,h.iridescenceThicknessMinimum.value=c.iridescenceThicknessRange[0],h.iridescenceThicknessMaximum.value=c.iridescenceThicknessRange[1],c.iridescenceMap&&(h.iridescenceMap.value=c.iridescenceMap,e(c.iridescenceMap,h.iridescenceMapTransform)),c.iridescenceThicknessMap&&(h.iridescenceThicknessMap.value=c.iridescenceThicknessMap,e(c.iridescenceThicknessMap,h.iridescenceThicknessMapTransform))),c.transmission>0&&(h.transmission.value=c.transmission,h.transmissionSamplerMap.value=u.texture,h.transmissionSamplerSize.value.set(u.width,u.height),c.transmissionMap&&(h.transmissionMap.value=c.transmissionMap,e(c.transmissionMap,h.transmissionMapTransform)),h.thickness.value=c.thickness,c.thicknessMap&&(h.thicknessMap.value=c.thicknessMap,e(c.thicknessMap,h.thicknessMapTransform)),h.attenuationDistance.value=c.attenuationDistance,h.attenuationColor.value.copy(c.attenuationColor)),c.anisotropy>0&&(h.anisotropyVector.value.set(c.anisotropy*Math.cos(c.anisotropyRotation),c.anisotropy*Math.sin(c.anisotropyRotation)),c.anisotropyMap&&(h.anisotropyMap.value=c.anisotropyMap,e(c.anisotropyMap,h.anisotropyMapTransform))),h.specularIntensity.value=c.specularIntensity,h.specularColor.value.copy(c.specularColor),c.specularColorMap&&(h.specularColorMap.value=c.specularColorMap,e(c.specularColorMap,h.specularColorMapTransform)),c.specularIntensityMap&&(h.specularIntensityMap.value=c.specularIntensityMap,e(c.specularIntensityMap,h.specularIntensityMapTransform))})(s,n,l)):n.isMeshMatcapMaterial?(i(s,n),(function(h,c){c.matcap&&(h.matcap.value=c.matcap)})(s,n)):n.isMeshDepthMaterial?i(s,n):n.isMeshDistanceMaterial?(i(s,n),(function(h,c){let u=t.get(c).light;h.referencePosition.value.setFromMatrixPosition(u.matrixWorld),h.nearDistance.value=u.shadow.camera.near,h.farDistance.value=u.shadow.camera.far})(s,n)):n.isMeshNormalMaterial?i(s,n):n.isLineBasicMaterial?((function(h,c){h.diffuse.value.copy(c.color),h.opacity.value=c.opacity,c.map&&(h.map.value=c.map,e(c.map,h.mapTransform))})(s,n),n.isLineDashedMaterial&&(function(h,c){h.dashSize.value=c.dashSize,h.totalSize.value=c.dashSize+c.gapSize,h.scale.value=c.scale})(s,n)):n.isPointsMaterial?(function(h,c,u,d){h.diffuse.value.copy(c.color),h.opacity.value=c.opacity,h.size.value=c.size*u,h.scale.value=.5*d,c.map&&(h.map.value=c.map,e(c.map,h.uvTransform)),c.alphaMap&&(h.alphaMap.value=c.alphaMap,e(c.alphaMap,h.alphaMapTransform)),c.alphaTest>0&&(h.alphaTest.value=c.alphaTest)})(s,n,r,o):n.isSpriteMaterial?(function(h,c){h.diffuse.value.copy(c.color),h.opacity.value=c.opacity,h.rotation.value=c.rotation,c.map&&(h.map.value=c.map,e(c.map,h.mapTransform)),c.alphaMap&&(h.alphaMap.value=c.alphaMap,e(c.alphaMap,h.alphaMapTransform)),c.alphaTest>0&&(h.alphaTest.value=c.alphaTest)})(s,n):n.isShadowMaterial?(s.color.value.copy(n.color),s.opacity.value=n.opacity):n.isShaderMaterial&&(n.uniformsNeedUpdate=!1)}}}function Y0(a,t,e,i){let s={},n={},r=[],o=a.getParameter(a.MAX_UNIFORM_BUFFER_BINDINGS);function l(u,d,p,m){let x=u.value,f=d+"_"+p;if(m[f]===void 0)return m[f]=typeof x=="number"||typeof x=="boolean"?x:x.clone(),!0;{let y=m[f];if(typeof x=="number"||typeof x=="boolean"){if(y!==x)return m[f]=x,!0}else if(y.equals(x)===!1)return y.copy(x),!0}return!1}function h(u){let d={boundary:0,storage:0};return typeof u=="number"||typeof u=="boolean"?(d.boundary=4,d.storage=4):u.isVector2?(d.boundary=8,d.storage=8):u.isVector3||u.isColor?(d.boundary=16,d.storage=12):u.isVector4?(d.boundary=16,d.storage=16):u.isMatrix3?(d.boundary=48,d.storage=48):u.isMatrix4?(d.boundary=64,d.storage=64):u.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",u),d}function c(u){let d=u.target;d.removeEventListener("dispose",c);let p=r.indexOf(d.__bindingPointIndex);r.splice(p,1),a.deleteBuffer(s[d.id]),delete s[d.id],delete n[d.id]}return{bind:function(u,d){let p=d.program;i.uniformBlockBinding(u,p)},update:function(u,d){let p=s[u.id];p===void 0&&((function(f){let y=f.uniforms,v=0,g=16;for(let M=0,S=y.length;M<S;M++){let E=Array.isArray(y[M])?y[M]:[y[M]];for(let _=0,w=E.length;_<w;_++){let T=E[_],A=Array.isArray(T.value)?T.value:[T.value];for(let R=0,N=A.length;R<N;R++){let P=h(A[R]),D=v%g,U=D%P.boundary,V=D+U;v+=U,V!==0&&g-V<P.storage&&(v+=g-V),T.__data=new Float32Array(P.storage/Float32Array.BYTES_PER_ELEMENT),T.__offset=v,v+=P.storage}}}let b=v%g;b>0&&(v+=g-b),f.__size=v,f.__cache={}})(u),p=(function(f){let y=(function(){for(let M=0;M<o;M++)if(r.indexOf(M)===-1)return r.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0})();f.__bindingPointIndex=y;let v=a.createBuffer(),g=f.__size,b=f.usage;return a.bindBuffer(a.UNIFORM_BUFFER,v),a.bufferData(a.UNIFORM_BUFFER,g,b),a.bindBuffer(a.UNIFORM_BUFFER,null),a.bindBufferBase(a.UNIFORM_BUFFER,y,v),v})(u),s[u.id]=p,u.addEventListener("dispose",c));let m=d.program;i.updateUBOMapping(u,m);let x=t.render.frame;n[u.id]!==x&&((function(f){let y=s[f.id],v=f.uniforms,g=f.__cache;a.bindBuffer(a.UNIFORM_BUFFER,y);for(let b=0,M=v.length;b<M;b++){let S=Array.isArray(v[b])?v[b]:[v[b]];for(let E=0,_=S.length;E<_;E++){let w=S[E];if(l(w,b,E,g)===!0){let T=w.__offset,A=Array.isArray(w.value)?w.value:[w.value],R=0;for(let N=0;N<A.length;N++){let P=A[N],D=h(P);typeof P=="number"||typeof P=="boolean"?(w.__data[0]=P,a.bufferSubData(a.UNIFORM_BUFFER,T+R,w.__data)):P.isMatrix3?(w.__data[0]=P.elements[0],w.__data[1]=P.elements[1],w.__data[2]=P.elements[2],w.__data[3]=0,w.__data[4]=P.elements[3],w.__data[5]=P.elements[4],w.__data[6]=P.elements[5],w.__data[7]=0,w.__data[8]=P.elements[6],w.__data[9]=P.elements[7],w.__data[10]=P.elements[8],w.__data[11]=0):(P.toArray(w.__data,R),R+=D.storage/Float32Array.BYTES_PER_ELEMENT)}a.bufferSubData(a.UNIFORM_BUFFER,T,w.__data)}}}a.bindBuffer(a.UNIFORM_BUFFER,null)})(u),n[u.id]=x)},dispose:function(){for(let u in s)a.deleteBuffer(s[u]);r=[],s={},n={}}}}var Al=class{constructor(t={}){let{canvas:e=Vd(),context:i=null,depth:s=!0,stencil:n=!1,alpha:r=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:h=!1,powerPreference:c="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1}=t,p;if(this.isWebGLRenderer=!0,i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=r;let m=new Uint32Array(4),x=new Int32Array(4),f=null,y=null,v=[],g=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Cs,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let b=this,M=!1;this._outputColorSpace=vi;let S=0,E=0,_=null,w=-1,T=null,A=new se,R=new se,N=null,P=new Gt(0),D=0,U=e.width,V=e.height,Y=1,it=null,O=null,K=new se(0,0,U,V),J=new se(0,0,U,V),Z=!1,W=new wn,G=!1,rt=!1,dt=new Rt,I=new k,L=new se,X={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},H=!1;function C(){return _===null?Y:1}let F,j,B,st,Q,$,ht,mt,ut,yt,wt,Tt,Xt,ee,ie,gt,Et,qt,qe,St,re,Yt,Fi,gs,q=i;function ze(z,tt){return e.getContext(z,tt)}try{let z={alpha:!0,depth:s,stencil:n,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:h,powerPreference:c,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"180"}`),e.addEventListener("webglcontextlost",hn,!1),e.addEventListener("webglcontextrestored",un,!1),e.addEventListener("webglcontextcreationerror",Ur,!1),q===null){let tt="webgl2";if(q=ze(tt,z),q===null)throw ze(tt)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(z){throw console.error("THREE.WebGLRenderer: "+z.message),z}function je(){F=new Pm(q),F.init(),Yt=new q0(q,F),j=new Tm(q,F,t,Yt),B=new W0(q,F),j.reversedDepthBuffer&&d&&B.buffers.depth.setReversed(!0),st=new Nm(q),Q=new N0,$=new G0(q,F,B,Q,j,Yt,st),ht=new Am(b),mt=new Cm(b),ut=new _m(q),Fi=new wm(q,ut),yt=new Im(q,ut,st,Fi),wt=new Um(q,yt,ut,st),qe=new Dm(q,j,$),gt=new Em(Q),Tt=new L0(b,ht,mt,F,j,Fi,gt),Xt=new X0(b,Q),ee=new U0,ie=new B0(F),qt=new Sm(b,ht,mt,B,wt,p,l),Et=new H0(b,wt,j),gs=new Y0(q,st,j,B),St=new Mm(q,F,st),re=new Lm(q,F,st),st.programs=Tt.programs,b.capabilities=j,b.extensions=F,b.properties=Q,b.renderLists=ee,b.shadowMap=Et,b.state=B,b.info=st}je();let me=new Xh(b,q);function hn(z){z.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),M=!0}function un(){console.log("THREE.WebGLRenderer: Context Restored."),M=!1;let z=st.autoReset,tt=Et.enabled,nt=Et.autoUpdate,ot=Et.needsUpdate,et=Et.type;je(),st.autoReset=z,Et.enabled=tt,Et.autoUpdate=nt,Et.needsUpdate=ot,Et.type=et}function Ur(z){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",z.statusMessage)}function ka(z){let tt=z.target;tt.removeEventListener("dispose",ka),(function(nt){(function(ot){let et=Q.get(ot).programs;et!==void 0&&(et.forEach(function(lt){Tt.releaseProgram(lt)}),ot.isShaderMaterial&&Tt.releaseShaderCache(ot))})(nt),Q.remove(nt)})(tt)}function tc(z,tt,nt){z.transparent===!0&&z.side===ne&&z.forceSinglePass===!1?(z.side=he,z.needsUpdate=!0,Oa(z,tt,nt),z.side=Zs,z.needsUpdate=!0,Oa(z,tt,nt),z.side=ne):Oa(z,tt,nt)}this.xr=me,this.getContext=function(){return q},this.getContextAttributes=function(){return q.getContextAttributes()},this.forceContextLoss=function(){let z=F.get("WEBGL_lose_context");z&&z.loseContext()},this.forceContextRestore=function(){let z=F.get("WEBGL_lose_context");z&&z.restoreContext()},this.getPixelRatio=function(){return Y},this.setPixelRatio=function(z){z!==void 0&&(Y=z,this.setSize(U,V,!1))},this.getSize=function(z){return z.set(U,V)},this.setSize=function(z,tt,nt=!0){me.isPresenting?console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting."):(U=z,V=tt,e.width=Math.floor(z*Y),e.height=Math.floor(tt*Y),nt===!0&&(e.style.width=z+"px",e.style.height=tt+"px"),this.setViewport(0,0,z,tt))},this.getDrawingBufferSize=function(z){return z.set(U*Y,V*Y).floor()},this.setDrawingBufferSize=function(z,tt,nt){U=z,V=tt,Y=nt,e.width=Math.floor(z*nt),e.height=Math.floor(tt*nt),this.setViewport(0,0,z,tt)},this.getCurrentViewport=function(z){return z.copy(A)},this.getViewport=function(z){return z.copy(K)},this.setViewport=function(z,tt,nt,ot){z.isVector4?K.set(z.x,z.y,z.z,z.w):K.set(z,tt,nt,ot),B.viewport(A.copy(K).multiplyScalar(Y).round())},this.getScissor=function(z){return z.copy(J)},this.setScissor=function(z,tt,nt,ot){z.isVector4?J.set(z.x,z.y,z.z,z.w):J.set(z,tt,nt,ot),B.scissor(R.copy(J).multiplyScalar(Y).round())},this.getScissorTest=function(){return Z},this.setScissorTest=function(z){B.setScissorTest(Z=z)},this.setOpaqueSort=function(z){it=z},this.setTransparentSort=function(z){O=z},this.getClearColor=function(z){return z.copy(qt.getClearColor())},this.setClearColor=function(){qt.setClearColor(...arguments)},this.getClearAlpha=function(){return qt.getClearAlpha()},this.setClearAlpha=function(){qt.setClearAlpha(...arguments)},this.clear=function(z=!0,tt=!0,nt=!0){let ot=0;if(z){let et=!1;if(_!==null){let lt=_.texture.format;et=lt===th||lt===$c||lt===xl}if(et){let lt=_.texture.type,vt=lt===Ps||lt===Is||lt===xr||lt===yr||lt===gl||lt===vl,_t=qt.getClearColor(),Mt=qt.getClearAlpha(),Pt=_t.r,Lt=_t.g,It=_t.b;vt?(m[0]=Pt,m[1]=Lt,m[2]=It,m[3]=Mt,q.clearBufferuiv(q.COLOR,0,m)):(x[0]=Pt,x[1]=Lt,x[2]=It,x[3]=Mt,q.clearBufferiv(q.COLOR,0,x))}else ot|=q.COLOR_BUFFER_BIT}tt&&(ot|=q.DEPTH_BUFFER_BIT),nt&&(ot|=q.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),q.clear(ot)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",hn,!1),e.removeEventListener("webglcontextrestored",un,!1),e.removeEventListener("webglcontextcreationerror",Ur,!1),qt.dispose(),ee.dispose(),ie.dispose(),Q.dispose(),ht.dispose(),mt.dispose(),wt.dispose(),Fi.dispose(),gs.dispose(),Tt.dispose(),me.dispose(),me.removeEventListener("sessionstart",xu),me.removeEventListener("sessionend",yu),dn.stop()},this.renderBufferDirect=function(z,tt,nt,ot,et,lt){tt===null&&(tt=X);let vt=et.isMesh&&et.matrixWorld.determinant()<0,_t=(function(Kt,ge,Be,Vt,Ut){ge.isScene!==!0&&(ge=X),$.resetTextureUnits();let Oi=ge.fog,sc=Vt.isMeshStandardMaterial?ge.environment:null,Ba=_===null?b.outputColorSpace:_.isXRRenderTarget===!0?_.texture.colorSpace:Es,ks=(Vt.isMeshStandardMaterial?mt:ht).get(Vt.envMap||sc),es=Vt.vertexColors===!0&&!!Be.attributes.color&&Be.attributes.color.itemSize===4,jn=!!Be.attributes.tangent&&(!!Vt.normalMap||Vt.anisotropy>0),vs=!!Be.morphAttributes.position,nc=!!Be.morphAttributes.normal,Xn=!!Be.morphAttributes.color,Tu=Cs;Vt.toneMapped&&(_!==null&&_.isXRRenderTarget!==!0||(Tu=b.toneMapping));let Eu=Be.morphAttributes.position||Be.morphAttributes.normal||Be.morphAttributes.color,If=Eu!==void 0?Eu.length:0,Zt=Q.get(Vt),Lf=y.state.lights;if(G===!0&&(rt===!0||Kt!==T)){let Ri=Kt===T&&Vt.id===w;gt.setState(Vt,Kt,Ri)}let Bi=!1;Vt.version===Zt.__version?Zt.needsLights&&Zt.lightsStateVersion!==Lf.state.version||Zt.outputColorSpace!==Ba||Ut.isBatchedMesh&&Zt.batching===!1?Bi=!0:Ut.isBatchedMesh||Zt.batching!==!0?Ut.isBatchedMesh&&Zt.batchingColor===!0&&Ut.colorTexture===null||Ut.isBatchedMesh&&Zt.batchingColor===!1&&Ut.colorTexture!==null||Ut.isInstancedMesh&&Zt.instancing===!1?Bi=!0:Ut.isInstancedMesh||Zt.instancing!==!0?Ut.isSkinnedMesh&&Zt.skinning===!1?Bi=!0:Ut.isSkinnedMesh||Zt.skinning!==!0?Ut.isInstancedMesh&&Zt.instancingColor===!0&&Ut.instanceColor===null||Ut.isInstancedMesh&&Zt.instancingColor===!1&&Ut.instanceColor!==null||Ut.isInstancedMesh&&Zt.instancingMorph===!0&&Ut.morphTexture===null||Ut.isInstancedMesh&&Zt.instancingMorph===!1&&Ut.morphTexture!==null||Zt.envMap!==ks||Vt.fog===!0&&Zt.fog!==Oi?Bi=!0:Zt.numClippingPlanes===void 0||Zt.numClippingPlanes===gt.numPlanes&&Zt.numIntersection===gt.numIntersection?(Zt.vertexAlphas!==es||Zt.vertexTangents!==jn||Zt.morphTargets!==vs||Zt.morphNormals!==nc||Zt.morphColors!==Xn||Zt.toneMapping!==Tu||Zt.morphTargetsCount!==If)&&(Bi=!0):Bi=!0:Bi=!0:Bi=!0:Bi=!0:(Bi=!0,Zt.__version=Vt.version);let pn=Zt.currentProgram;Bi===!0&&(pn=Oa(Vt,ge,Ut));let Au=!1,zr=!1,rc=!1,Re=pn.getUniforms(),Fs=Zt.uniforms;if(B.useProgram(pn.program)&&(Au=!0,zr=!0,rc=!0),Vt.id!==w&&(w=Vt.id,zr=!0),Au||T!==Kt){B.buffers.depth.getReversed()&&Kt.reversedDepth!==!0&&(Kt._reversedDepth=!0,Kt.updateProjectionMatrix()),Re.setValue(q,"projectionMatrix",Kt.projectionMatrix),Re.setValue(q,"viewMatrix",Kt.matrixWorldInverse);let Ri=Re.map.cameraPosition;Ri!==void 0&&Ri.setValue(q,I.setFromMatrixPosition(Kt.matrixWorld)),j.logarithmicDepthBuffer&&Re.setValue(q,"logDepthBufFC",2/(Math.log(Kt.far+1)/Math.LN2)),(Vt.isMeshPhongMaterial||Vt.isMeshToonMaterial||Vt.isMeshLambertMaterial||Vt.isMeshBasicMaterial||Vt.isMeshStandardMaterial||Vt.isShaderMaterial)&&Re.setValue(q,"isOrthographic",Kt.isOrthographicCamera===!0),T!==Kt&&(T=Kt,zr=!0,rc=!0)}if(Ut.isSkinnedMesh){Re.setOptional(q,Ut,"bindMatrix"),Re.setOptional(q,Ut,"bindMatrixInverse");let Ri=Ut.skeleton;Ri&&(Ri.boneTexture===null&&Ri.computeBoneTexture(),Re.setValue(q,"boneTexture",Ri.boneTexture,$))}Ut.isBatchedMesh&&(Re.setOptional(q,Ut,"batchingTexture"),Re.setValue(q,"batchingTexture",Ut._matricesTexture,$),Re.setOptional(q,Ut,"batchingIdTexture"),Re.setValue(q,"batchingIdTexture",Ut._indirectTexture,$),Re.setOptional(q,Ut,"batchingColorTexture"),Ut._colorsTexture!==null&&Re.setValue(q,"batchingColorTexture",Ut._colorsTexture,$));let ac=Be.morphAttributes;ac.position===void 0&&ac.normal===void 0&&ac.color===void 0||qe.update(Ut,Be,pn),(zr||Zt.receiveShadow!==Ut.receiveShadow)&&(Zt.receiveShadow=Ut.receiveShadow,Re.setValue(q,"receiveShadow",Ut.receiveShadow)),Vt.isMeshGouraudMaterial&&Vt.envMap!==null&&(Fs.envMap.value=ks,Fs.flipEnvMap.value=ks.isCubeTexture&&ks.isRenderTargetTexture===!1?-1:1),Vt.isMeshStandardMaterial&&Vt.envMap===null&&ge.environment!==null&&(Fs.envMapIntensity.value=ge.environmentIntensity),zr&&(Re.setValue(q,"toneMappingExposure",b.toneMappingExposure),Zt.needsLights&&(Hi=rc,(is=Fs).ambientLightColor.needsUpdate=Hi,is.lightProbe.needsUpdate=Hi,is.directionalLights.needsUpdate=Hi,is.directionalLightShadows.needsUpdate=Hi,is.pointLights.needsUpdate=Hi,is.pointLightShadows.needsUpdate=Hi,is.spotLights.needsUpdate=Hi,is.spotLightShadows.needsUpdate=Hi,is.rectAreaLights.needsUpdate=Hi,is.hemisphereLights.needsUpdate=Hi),Oi&&Vt.fog===!0&&Xt.refreshFogUniforms(Fs,Oi),Xt.refreshMaterialUniforms(Fs,Vt,Y,V,y.state.transmissionRenderTarget[Kt.id]),wr.upload(q,wu(Zt),Fs,$));var is,Hi;if(Vt.isShaderMaterial&&Vt.uniformsNeedUpdate===!0&&(wr.upload(q,wu(Zt),Fs,$),Vt.uniformsNeedUpdate=!1),Vt.isSpriteMaterial&&Re.setValue(q,"center",Ut.center),Re.setValue(q,"modelViewMatrix",Ut.modelViewMatrix),Re.setValue(q,"normalMatrix",Ut.normalMatrix),Re.setValue(q,"modelMatrix",Ut.matrixWorld),Vt.isShaderMaterial||Vt.isRawShaderMaterial){let Ri=Vt.uniformsGroups;for(let oc=0,Nf=Ri.length;oc<Nf;oc++){let Ru=Ri[oc];gs.update(Ru,pn),gs.bind(Ru,pn)}}return pn})(z,tt,nt,ot,et);B.setMaterial(ot,vt);let Mt=nt.index,Pt=1;if(ot.wireframe===!0){if(Mt=yt.getWireframeAttribute(nt),Mt===void 0)return;Pt=2}let Lt=nt.drawRange,It=nt.attributes.position,Ht=Lt.start*Pt,de=(Lt.start+Lt.count)*Pt;lt!==null&&(Ht=Math.max(Ht,lt.start*Pt),de=Math.min(de,(lt.start+lt.count)*Pt)),Mt!==null?(Ht=Math.max(Ht,0),de=Math.min(de,Mt.count)):It!=null&&(Ht=Math.max(Ht,0),de=Math.min(de,It.count));let be=de-Ht;if(be<0||be===1/0)return;let Ae;Fi.setup(et,ot,_t,nt,Mt);let pe=St;if(Mt!==null&&(Ae=ut.get(Mt),pe=re,pe.setIndex(Ae)),et.isMesh)ot.wireframe===!0?(B.setLineWidth(ot.wireframeLinewidth*C()),pe.setMode(q.LINES)):pe.setMode(q.TRIANGLES);else if(et.isLine){let Kt=ot.linewidth;Kt===void 0&&(Kt=1),B.setLineWidth(Kt*C()),et.isLineSegments?pe.setMode(q.LINES):et.isLineLoop?pe.setMode(q.LINE_LOOP):pe.setMode(q.LINE_STRIP)}else et.isPoints?pe.setMode(q.POINTS):et.isSprite&&pe.setMode(q.TRIANGLES);if(et.isBatchedMesh)if(et._multiDrawInstances!==null)lr("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),pe.renderMultiDrawInstances(et._multiDrawStarts,et._multiDrawCounts,et._multiDrawCount,et._multiDrawInstances);else if(F.get("WEBGL_multi_draw"))pe.renderMultiDraw(et._multiDrawStarts,et._multiDrawCounts,et._multiDrawCount);else{let Kt=et._multiDrawStarts,ge=et._multiDrawCounts,Be=et._multiDrawCount,Vt=Mt?ut.get(Mt).bytesPerElement:1,Ut=Q.get(ot).currentProgram.getUniforms();for(let Oi=0;Oi<Be;Oi++)Ut.setValue(q,"_gl_DrawID",Oi),pe.render(Kt[Oi]/Vt,ge[Oi])}else if(et.isInstancedMesh)pe.renderInstances(Ht,be,et.count);else if(nt.isInstancedBufferGeometry){let Kt=nt._maxInstanceCount!==void 0?nt._maxInstanceCount:1/0,ge=Math.min(nt.instanceCount,Kt);pe.renderInstances(Ht,be,ge)}else pe.render(Ht,be)},this.compile=function(z,tt,nt=null){nt===null&&(nt=z),y=ie.get(nt),y.init(tt),g.push(y),nt.traverseVisible(function(et){et.isLight&&et.layers.test(tt.layers)&&(y.pushLight(et),et.castShadow&&y.pushShadow(et))}),z!==nt&&z.traverseVisible(function(et){et.isLight&&et.layers.test(tt.layers)&&(y.pushLight(et),et.castShadow&&y.pushShadow(et))}),y.setupLights();let ot=new Set;return z.traverse(function(et){if(!(et.isMesh||et.isPoints||et.isLine||et.isSprite))return;let lt=et.material;if(lt)if(Array.isArray(lt))for(let vt=0;vt<lt.length;vt++){let _t=lt[vt];tc(_t,nt,et),ot.add(_t)}else tc(lt,nt,et),ot.add(lt)}),y=g.pop(),ot},this.compileAsync=function(z,tt,nt=null){let ot=this.compile(z,tt,nt);return new Promise(et=>{function lt(){ot.forEach(function(vt){Q.get(vt).currentProgram.isReady()&&ot.delete(vt)}),ot.size!==0?setTimeout(lt,10):et(z)}F.get("KHR_parallel_shader_compile")!==null?lt():setTimeout(lt,10)})};let ec=null;function xu(){dn.stop()}function yu(){dn.start()}let dn=new yp;function ic(z,tt,nt,ot){if(z.visible===!1)return;if(z.layers.test(tt.layers)){if(z.isGroup)nt=z.renderOrder;else if(z.isLOD)z.autoUpdate===!0&&z.update(tt);else if(z.isLight)y.pushLight(z),z.castShadow&&y.pushShadow(z);else if(z.isSprite){if(!z.frustumCulled||W.intersectsSprite(z)){ot&&L.setFromMatrixPosition(z.matrixWorld).applyMatrix4(dt);let lt=wt.update(z),vt=z.material;vt.visible&&f.push(z,lt,vt,nt,L.z,null)}}else if((z.isMesh||z.isLine||z.isPoints)&&(!z.frustumCulled||W.intersectsObject(z))){let lt=wt.update(z),vt=z.material;if(ot&&(z.boundingSphere!==void 0?(z.boundingSphere===null&&z.computeBoundingSphere(),L.copy(z.boundingSphere.center)):(lt.boundingSphere===null&&lt.computeBoundingSphere(),L.copy(lt.boundingSphere.center)),L.applyMatrix4(z.matrixWorld).applyMatrix4(dt)),Array.isArray(vt)){let _t=lt.groups;for(let Mt=0,Pt=_t.length;Mt<Pt;Mt++){let Lt=_t[Mt],It=vt[Lt.materialIndex];It&&It.visible&&f.push(z,lt,It,nt,L.z,Lt)}}else vt.visible&&f.push(z,lt,vt,nt,L.z,null)}}let et=z.children;for(let lt=0,vt=et.length;lt<vt;lt++)ic(et[lt],tt,nt,ot)}function _u(z,tt,nt,ot){let et=z.opaque,lt=z.transmissive,vt=z.transparent;y.setupLightsView(nt),G===!0&&gt.setGlobalState(b.clippingPlanes,nt),ot&&B.viewport(A.copy(ot)),et.length>0&&Fa(et,tt,nt),lt.length>0&&Fa(lt,tt,nt),vt.length>0&&Fa(vt,tt,nt),B.buffers.depth.setTest(!0),B.buffers.depth.setMask(!0),B.buffers.color.setMask(!0),B.setPolygonOffset(!1)}function bu(z,tt,nt,ot){if((nt.isScene===!0?nt.overrideMaterial:null)!==null)return;y.state.transmissionRenderTarget[ot.id]===void 0&&(y.state.transmissionRenderTarget[ot.id]=new li(1,1,{generateMipmaps:!0,type:F.has("EXT_color_buffer_half_float")||F.has("EXT_color_buffer_float")?Qs:Ps,minFilter:Ni,samples:4,stencilBuffer:n,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Jt.workingColorSpace}));let et=y.state.transmissionRenderTarget[ot.id],lt=ot.viewport||A;et.setSize(lt.z*b.transmissionResolutionScale,lt.w*b.transmissionResolutionScale);let vt=b.getRenderTarget(),_t=b.getActiveCubeFace(),Mt=b.getActiveMipmapLevel();b.setRenderTarget(et),b.getClearColor(P),D=b.getClearAlpha(),D<1&&b.setClearColor(16777215,.5),b.clear(),H&&qt.render(nt);let Pt=b.toneMapping;b.toneMapping=Cs;let Lt=ot.viewport;if(ot.viewport!==void 0&&(ot.viewport=void 0),y.setupLightsView(ot),G===!0&&gt.setGlobalState(b.clippingPlanes,ot),Fa(z,nt,ot),$.updateMultisampleRenderTarget(et),$.updateRenderTargetMipmap(et),F.has("WEBGL_multisampled_render_to_texture")===!1){let It=!1;for(let Ht=0,de=tt.length;Ht<de;Ht++){let be=tt[Ht],Ae=be.object,pe=be.geometry,Kt=be.material,ge=be.group;if(Kt.side===ne&&Ae.layers.test(ot.layers)){let Be=Kt.side;Kt.side=he,Kt.needsUpdate=!0,Su(Ae,nt,ot,pe,Kt,ge),Kt.side=Be,Kt.needsUpdate=!0,It=!0}}It===!0&&($.updateMultisampleRenderTarget(et),$.updateRenderTargetMipmap(et))}b.setRenderTarget(vt,_t,Mt),b.setClearColor(P,D),Lt!==void 0&&(ot.viewport=Lt),b.toneMapping=Pt}function Fa(z,tt,nt){let ot=tt.isScene===!0?tt.overrideMaterial:null;for(let et=0,lt=z.length;et<lt;et++){let vt=z[et],_t=vt.object,Mt=vt.geometry,Pt=vt.group,Lt=vt.material;Lt.allowOverride===!0&&ot!==null&&(Lt=ot),_t.layers.test(nt.layers)&&Su(_t,tt,nt,Mt,Lt,Pt)}}function Su(z,tt,nt,ot,et,lt){z.onBeforeRender(b,tt,nt,ot,et,lt),z.modelViewMatrix.multiplyMatrices(nt.matrixWorldInverse,z.matrixWorld),z.normalMatrix.getNormalMatrix(z.modelViewMatrix),et.onBeforeRender(b,tt,nt,ot,z,lt),et.transparent===!0&&et.side===ne&&et.forceSinglePass===!1?(et.side=he,et.needsUpdate=!0,b.renderBufferDirect(nt,tt,ot,et,z,lt),et.side=Zs,et.needsUpdate=!0,b.renderBufferDirect(nt,tt,ot,et,z,lt),et.side=ne):b.renderBufferDirect(nt,tt,ot,et,z,lt),z.onAfterRender(b,tt,nt,ot,et,lt)}function Oa(z,tt,nt){tt.isScene!==!0&&(tt=X);let ot=Q.get(z),et=y.state.lights,lt=y.state.shadowsArray,vt=et.state.version,_t=Tt.getParameters(z,et.state,lt,tt,nt),Mt=Tt.getProgramCacheKey(_t),Pt=ot.programs;ot.environment=z.isMeshStandardMaterial?tt.environment:null,ot.fog=tt.fog,ot.envMap=(z.isMeshStandardMaterial?mt:ht).get(z.envMap||ot.environment),ot.envMapRotation=ot.environment!==null&&z.envMap===null?tt.environmentRotation:z.envMapRotation,Pt===void 0&&(z.addEventListener("dispose",ka),Pt=new Map,ot.programs=Pt);let Lt=Pt.get(Mt);if(Lt!==void 0){if(ot.currentProgram===Lt&&ot.lightsStateVersion===vt)return Mu(z,_t),Lt}else _t.uniforms=Tt.getUniforms(z),z.onBeforeCompile(_t,b),Lt=Tt.acquireProgram(_t,Mt),Pt.set(Mt,Lt),ot.uniforms=_t.uniforms;let It=ot.uniforms;return(z.isShaderMaterial||z.isRawShaderMaterial)&&z.clipping!==!0||(It.clippingPlanes=gt.uniform),Mu(z,_t),ot.needsLights=(function(Ht){return Ht.isMeshLambertMaterial||Ht.isMeshToonMaterial||Ht.isMeshPhongMaterial||Ht.isMeshStandardMaterial||Ht.isShadowMaterial||Ht.isShaderMaterial&&Ht.lights===!0})(z),ot.lightsStateVersion=vt,ot.needsLights&&(It.ambientLightColor.value=et.state.ambient,It.lightProbe.value=et.state.probe,It.directionalLights.value=et.state.directional,It.directionalLightShadows.value=et.state.directionalShadow,It.spotLights.value=et.state.spot,It.spotLightShadows.value=et.state.spotShadow,It.rectAreaLights.value=et.state.rectArea,It.ltc_1.value=et.state.rectAreaLTC1,It.ltc_2.value=et.state.rectAreaLTC2,It.pointLights.value=et.state.point,It.pointLightShadows.value=et.state.pointShadow,It.hemisphereLights.value=et.state.hemi,It.directionalShadowMap.value=et.state.directionalShadowMap,It.directionalShadowMatrix.value=et.state.directionalShadowMatrix,It.spotShadowMap.value=et.state.spotShadowMap,It.spotLightMatrix.value=et.state.spotLightMatrix,It.spotLightMap.value=et.state.spotLightMap,It.pointShadowMap.value=et.state.pointShadowMap,It.pointShadowMatrix.value=et.state.pointShadowMatrix),ot.currentProgram=Lt,ot.uniformsList=null,Lt}function wu(z){if(z.uniformsList===null){let tt=z.currentProgram.getUniforms();z.uniformsList=wr.seqWithValue(tt.seq,z.uniforms)}return z.uniformsList}function Mu(z,tt){let nt=Q.get(z);nt.outputColorSpace=tt.outputColorSpace,nt.batching=tt.batching,nt.batchingColor=tt.batchingColor,nt.instancing=tt.instancing,nt.instancingColor=tt.instancingColor,nt.instancingMorph=tt.instancingMorph,nt.skinning=tt.skinning,nt.morphTargets=tt.morphTargets,nt.morphNormals=tt.morphNormals,nt.morphColors=tt.morphColors,nt.morphTargetsCount=tt.morphTargetsCount,nt.numClippingPlanes=tt.numClippingPlanes,nt.numIntersection=tt.numClipIntersection,nt.vertexAlphas=tt.vertexAlphas,nt.vertexTangents=tt.vertexTangents,nt.toneMapping=tt.toneMapping}dn.setAnimationLoop(function(z){ec&&ec(z)}),typeof self<"u"&&dn.setContext(self),this.setAnimationLoop=function(z){ec=z,me.setAnimationLoop(z),z===null?dn.stop():dn.start()},me.addEventListener("sessionstart",xu),me.addEventListener("sessionend",yu),this.render=function(z,tt){if(tt!==void 0&&tt.isCamera!==!0)return void console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");if(M===!0)return;if(z.matrixWorldAutoUpdate===!0&&z.updateMatrixWorld(),tt.parent===null&&tt.matrixWorldAutoUpdate===!0&&tt.updateMatrixWorld(),me.enabled===!0&&me.isPresenting===!0&&(me.cameraAutoUpdate===!0&&me.updateCamera(tt),tt=me.getCamera()),z.isScene===!0&&z.onBeforeRender(b,z,tt,_),y=ie.get(z,g.length),y.init(tt),g.push(y),dt.multiplyMatrices(tt.projectionMatrix,tt.matrixWorldInverse),W.setFromProjectionMatrix(dt,As,tt.reversedDepth),rt=this.localClippingEnabled,G=gt.init(this.clippingPlanes,rt),f=ee.get(z,v.length),f.init(),v.push(f),me.enabled===!0&&me.isPresenting===!0){let lt=b.xr.getDepthSensingMesh();lt!==null&&ic(lt,tt,-1/0,b.sortObjects)}ic(z,tt,0,b.sortObjects),f.finish(),b.sortObjects===!0&&f.sort(it,O),H=me.enabled===!1||me.isPresenting===!1||me.hasDepthSensing()===!1,H&&qt.addToRenderList(f,z),this.info.render.frame++,G===!0&&gt.beginShadows();let nt=y.state.shadowsArray;Et.render(nt,z,tt),G===!0&&gt.endShadows(),this.info.autoReset===!0&&this.info.reset();let ot=f.opaque,et=f.transmissive;if(y.setupLights(),tt.isArrayCamera){let lt=tt.cameras;if(et.length>0)for(let vt=0,_t=lt.length;vt<_t;vt++)bu(ot,et,z,lt[vt]);H&&qt.render(z);for(let vt=0,_t=lt.length;vt<_t;vt++){let Mt=lt[vt];_u(f,z,Mt,Mt.viewport)}}else et.length>0&&bu(ot,et,z,tt),H&&qt.render(z),_u(f,z,tt);_!==null&&E===0&&($.updateMultisampleRenderTarget(_),$.updateRenderTargetMipmap(_)),z.isScene===!0&&z.onAfterRender(b,z,tt),Fi.resetDefaultState(),w=-1,T=null,g.pop(),g.length>0?(y=g[g.length-1],G===!0&&gt.setGlobalState(b.clippingPlanes,y.state.camera)):y=null,v.pop(),f=v.length>0?v[v.length-1]:null},this.getActiveCubeFace=function(){return S},this.getActiveMipmapLevel=function(){return E},this.getRenderTarget=function(){return _},this.setRenderTargetTextures=function(z,tt,nt){let ot=Q.get(z);ot.__autoAllocateDepthBuffer=z.resolveDepthBuffer===!1,ot.__autoAllocateDepthBuffer===!1&&(ot.__useRenderToTexture=!1),Q.get(z.texture).__webglTexture=tt,Q.get(z.depthTexture).__webglTexture=ot.__autoAllocateDepthBuffer?void 0:nt,ot.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(z,tt){let nt=Q.get(z);nt.__webglFramebuffer=tt,nt.__useDefaultFramebuffer=tt===void 0};let Rf=q.createFramebuffer();this.setRenderTarget=function(z,tt=0,nt=0){_=z,S=tt,E=nt;let ot=!0,et=null,lt=!1,vt=!1;if(z){let _t=Q.get(z);if(_t.__useDefaultFramebuffer!==void 0)B.bindFramebuffer(q.FRAMEBUFFER,null),ot=!1;else if(_t.__webglFramebuffer===void 0)$.setupRenderTarget(z);else if(_t.__hasExternalTextures)$.rebindTextures(z,Q.get(z.texture).__webglTexture,Q.get(z.depthTexture).__webglTexture);else if(z.depthBuffer){let Lt=z.depthTexture;if(_t.__boundDepthTexture!==Lt){if(Lt!==null&&Q.has(Lt)&&(z.width!==Lt.image.width||z.height!==Lt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");$.setupDepthRenderbuffer(z)}}let Mt=z.texture;(Mt.isData3DTexture||Mt.isDataArrayTexture||Mt.isCompressedArrayTexture)&&(vt=!0);let Pt=Q.get(z).__webglFramebuffer;z.isWebGLCubeRenderTarget?(et=Array.isArray(Pt[tt])?Pt[tt][nt]:Pt[tt],lt=!0):et=z.samples>0&&$.useMultisampledRTT(z)===!1?Q.get(z).__webglMultisampledFramebuffer:Array.isArray(Pt)?Pt[nt]:Pt,A.copy(z.viewport),R.copy(z.scissor),N=z.scissorTest}else A.copy(K).multiplyScalar(Y).floor(),R.copy(J).multiplyScalar(Y).floor(),N=Z;if(nt!==0&&(et=Rf),B.bindFramebuffer(q.FRAMEBUFFER,et)&&ot&&B.drawBuffers(z,et),B.viewport(A),B.scissor(R),B.setScissorTest(N),lt){let _t=Q.get(z.texture);q.framebufferTexture2D(q.FRAMEBUFFER,q.COLOR_ATTACHMENT0,q.TEXTURE_CUBE_MAP_POSITIVE_X+tt,_t.__webglTexture,nt)}else if(vt){let _t=tt;for(let Mt=0;Mt<z.textures.length;Mt++){let Pt=Q.get(z.textures[Mt]);q.framebufferTextureLayer(q.FRAMEBUFFER,q.COLOR_ATTACHMENT0+Mt,Pt.__webglTexture,nt,_t)}}else if(z!==null&&nt!==0){let _t=Q.get(z.texture);q.framebufferTexture2D(q.FRAMEBUFFER,q.COLOR_ATTACHMENT0,q.TEXTURE_2D,_t.__webglTexture,nt)}w=-1},this.readRenderTargetPixels=function(z,tt,nt,ot,et,lt,vt,_t=0){if(!z||!z.isWebGLRenderTarget)return void console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Mt=Q.get(z).__webglFramebuffer;if(z.isWebGLCubeRenderTarget&&vt!==void 0&&(Mt=Mt[vt]),Mt){B.bindFramebuffer(q.FRAMEBUFFER,Mt);try{let Pt=z.textures[_t],Lt=Pt.format,It=Pt.type;if(!j.textureFormatReadable(Lt))return void console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");if(!j.textureTypeReadable(It))return void console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");tt>=0&&tt<=z.width-ot&&nt>=0&&nt<=z.height-et&&(z.textures.length>1&&q.readBuffer(q.COLOR_ATTACHMENT0+_t),q.readPixels(tt,nt,ot,et,Yt.convert(Lt),Yt.convert(It),lt))}finally{let Pt=_!==null?Q.get(_).__webglFramebuffer:null;B.bindFramebuffer(q.FRAMEBUFFER,Pt)}}},this.readRenderTargetPixelsAsync=async function(z,tt,nt,ot,et,lt,vt,_t=0){if(!z||!z.isWebGLRenderTarget)throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Mt=Q.get(z).__webglFramebuffer;if(z.isWebGLCubeRenderTarget&&vt!==void 0&&(Mt=Mt[vt]),Mt){if(tt>=0&&tt<=z.width-ot&&nt>=0&&nt<=z.height-et){B.bindFramebuffer(q.FRAMEBUFFER,Mt);let Pt=z.textures[_t],Lt=Pt.format,It=Pt.type;if(!j.textureFormatReadable(Lt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!j.textureTypeReadable(It))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ht=q.createBuffer();q.bindBuffer(q.PIXEL_PACK_BUFFER,Ht),q.bufferData(q.PIXEL_PACK_BUFFER,lt.byteLength,q.STREAM_READ),z.textures.length>1&&q.readBuffer(q.COLOR_ATTACHMENT0+_t),q.readPixels(tt,nt,ot,et,Yt.convert(Lt),Yt.convert(It),0);let de=_!==null?Q.get(_).__webglFramebuffer:null;B.bindFramebuffer(q.FRAMEBUFFER,de);let be=q.fenceSync(q.SYNC_GPU_COMMANDS_COMPLETE,0);return q.flush(),await Wd(q,be,4),q.bindBuffer(q.PIXEL_PACK_BUFFER,Ht),q.getBufferSubData(q.PIXEL_PACK_BUFFER,0,lt),q.deleteBuffer(Ht),q.deleteSync(be),lt}throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(z,tt=null,nt=0){let ot=Math.pow(2,-nt),et=Math.floor(z.image.width*ot),lt=Math.floor(z.image.height*ot),vt=tt!==null?tt.x:0,_t=tt!==null?tt.y:0;$.setTexture2D(z,0),q.copyTexSubImage2D(q.TEXTURE_2D,nt,0,0,vt,_t,et,lt),B.unbindTexture()};let Cf=q.createFramebuffer(),Pf=q.createFramebuffer();this.copyTextureToTexture=function(z,tt,nt=null,ot=null,et=0,lt=null){let vt,_t,Mt,Pt,Lt,It,Ht,de,be;lt===null&&(et!==0?(lr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),lt=et,et=0):lt=0);let Ae=z.isCompressedTexture?z.mipmaps[lt]:z.image;if(nt!==null)vt=nt.max.x-nt.min.x,_t=nt.max.y-nt.min.y,Mt=nt.isBox3?nt.max.z-nt.min.z:1,Pt=nt.min.x,Lt=nt.min.y,It=nt.isBox3?nt.min.z:0;else{let es=Math.pow(2,-et);vt=Math.floor(Ae.width*es),_t=Math.floor(Ae.height*es),Mt=z.isDataArrayTexture?Ae.depth:z.isData3DTexture?Math.floor(Ae.depth*es):1,Pt=0,Lt=0,It=0}ot!==null?(Ht=ot.x,de=ot.y,be=ot.z):(Ht=0,de=0,be=0);let pe=Yt.convert(tt.format),Kt=Yt.convert(tt.type),ge;tt.isData3DTexture?($.setTexture3D(tt,0),ge=q.TEXTURE_3D):tt.isDataArrayTexture||tt.isCompressedArrayTexture?($.setTexture2DArray(tt,0),ge=q.TEXTURE_2D_ARRAY):($.setTexture2D(tt,0),ge=q.TEXTURE_2D),q.pixelStorei(q.UNPACK_FLIP_Y_WEBGL,tt.flipY),q.pixelStorei(q.UNPACK_PREMULTIPLY_ALPHA_WEBGL,tt.premultiplyAlpha),q.pixelStorei(q.UNPACK_ALIGNMENT,tt.unpackAlignment);let Be=q.getParameter(q.UNPACK_ROW_LENGTH),Vt=q.getParameter(q.UNPACK_IMAGE_HEIGHT),Ut=q.getParameter(q.UNPACK_SKIP_PIXELS),Oi=q.getParameter(q.UNPACK_SKIP_ROWS),sc=q.getParameter(q.UNPACK_SKIP_IMAGES);q.pixelStorei(q.UNPACK_ROW_LENGTH,Ae.width),q.pixelStorei(q.UNPACK_IMAGE_HEIGHT,Ae.height),q.pixelStorei(q.UNPACK_SKIP_PIXELS,Pt),q.pixelStorei(q.UNPACK_SKIP_ROWS,Lt),q.pixelStorei(q.UNPACK_SKIP_IMAGES,It);let Ba=z.isDataArrayTexture||z.isData3DTexture,ks=tt.isDataArrayTexture||tt.isData3DTexture;if(z.isDepthTexture){let es=Q.get(z),jn=Q.get(tt),vs=Q.get(es.__renderTarget),nc=Q.get(jn.__renderTarget);B.bindFramebuffer(q.READ_FRAMEBUFFER,vs.__webglFramebuffer),B.bindFramebuffer(q.DRAW_FRAMEBUFFER,nc.__webglFramebuffer);for(let Xn=0;Xn<Mt;Xn++)Ba&&(q.framebufferTextureLayer(q.READ_FRAMEBUFFER,q.COLOR_ATTACHMENT0,Q.get(z).__webglTexture,et,It+Xn),q.framebufferTextureLayer(q.DRAW_FRAMEBUFFER,q.COLOR_ATTACHMENT0,Q.get(tt).__webglTexture,lt,be+Xn)),q.blitFramebuffer(Pt,Lt,vt,_t,Ht,de,vt,_t,q.DEPTH_BUFFER_BIT,q.NEAREST);B.bindFramebuffer(q.READ_FRAMEBUFFER,null),B.bindFramebuffer(q.DRAW_FRAMEBUFFER,null)}else if(et!==0||z.isRenderTargetTexture||Q.has(z)){let es=Q.get(z),jn=Q.get(tt);B.bindFramebuffer(q.READ_FRAMEBUFFER,Cf),B.bindFramebuffer(q.DRAW_FRAMEBUFFER,Pf);for(let vs=0;vs<Mt;vs++)Ba?q.framebufferTextureLayer(q.READ_FRAMEBUFFER,q.COLOR_ATTACHMENT0,es.__webglTexture,et,It+vs):q.framebufferTexture2D(q.READ_FRAMEBUFFER,q.COLOR_ATTACHMENT0,q.TEXTURE_2D,es.__webglTexture,et),ks?q.framebufferTextureLayer(q.DRAW_FRAMEBUFFER,q.COLOR_ATTACHMENT0,jn.__webglTexture,lt,be+vs):q.framebufferTexture2D(q.DRAW_FRAMEBUFFER,q.COLOR_ATTACHMENT0,q.TEXTURE_2D,jn.__webglTexture,lt),et!==0?q.blitFramebuffer(Pt,Lt,vt,_t,Ht,de,vt,_t,q.COLOR_BUFFER_BIT,q.NEAREST):ks?q.copyTexSubImage3D(ge,lt,Ht,de,be+vs,Pt,Lt,vt,_t):q.copyTexSubImage2D(ge,lt,Ht,de,Pt,Lt,vt,_t);B.bindFramebuffer(q.READ_FRAMEBUFFER,null),B.bindFramebuffer(q.DRAW_FRAMEBUFFER,null)}else ks?z.isDataTexture||z.isData3DTexture?q.texSubImage3D(ge,lt,Ht,de,be,vt,_t,Mt,pe,Kt,Ae.data):tt.isCompressedArrayTexture?q.compressedTexSubImage3D(ge,lt,Ht,de,be,vt,_t,Mt,pe,Ae.data):q.texSubImage3D(ge,lt,Ht,de,be,vt,_t,Mt,pe,Kt,Ae):z.isDataTexture?q.texSubImage2D(q.TEXTURE_2D,lt,Ht,de,vt,_t,pe,Kt,Ae.data):z.isCompressedTexture?q.compressedTexSubImage2D(q.TEXTURE_2D,lt,Ht,de,Ae.width,Ae.height,pe,Ae.data):q.texSubImage2D(q.TEXTURE_2D,lt,Ht,de,vt,_t,pe,Kt,Ae);q.pixelStorei(q.UNPACK_ROW_LENGTH,Be),q.pixelStorei(q.UNPACK_IMAGE_HEIGHT,Vt),q.pixelStorei(q.UNPACK_SKIP_PIXELS,Ut),q.pixelStorei(q.UNPACK_SKIP_ROWS,Oi),q.pixelStorei(q.UNPACK_SKIP_IMAGES,sc),lt===0&&tt.generateMipmaps&&q.generateMipmap(ge),B.unbindTexture()},this.initRenderTarget=function(z){Q.get(z).__webglFramebuffer===void 0&&$.setupRenderTarget(z)},this.initTexture=function(z){z.isCubeTexture?$.setTextureCube(z,0):z.isData3DTexture?$.setTexture3D(z,0):z.isDataArrayTexture||z.isCompressedArrayTexture?$.setTexture2DArray(z,0):$.setTexture2D(z,0),B.unbindTexture()},this.resetState=function(){S=0,E=0,_=null,B.reset(),Fi.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return As}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Jt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Jt._getUnpackColorSpace()}};var Ze={D:6.5,H:3.05,la:4.2,ly:.86,fov:64,fs:5,fk:9,shift:0,gD:1,gH:.5,stick:66,drift:66,fizz:176,map:1,ink:44,lod:40,detail:25,grass:40};var Mp=`
precision highp float; precision highp int; precision highp sampler2DShadow;
uniform vec3 uSun; uniform vec3 uCam; uniform float uTime; uniform vec4 uQ; // uQ.x shadow taps, y grass fade, z unused
uniform sampler2DShadow uSh0; uniform sampler2DShadow uSh1; uniform mat4 uShM0; uniform mat4 uShM1; uniform sampler2D uNoise;

#ifdef EVE
const vec3 LITE = vec3(1.13,.985,.76);
vec3 skyCol(vec3 d){ float h=clamp(d.y,-.1,1.); float s=pow(max(dot(normalize(vec3(d.x,.001,d.z)),normalize(vec3(uSun.x,0.,uSun.z))),0.),2.);
  vec3 c=mix(mix(vec3(1.,.64,.50),vec3(1.,.80,.42),s),mix(vec3(.93,.52,.60),vec3(1.,.60,.42),s),smoothstep(-.02,.16,h)); c=mix(c,vec3(.62,.44,.76),smoothstep(.10,.38,h)); c=mix(c,vec3(.28,.30,.64),smoothstep(.32,.85,h)); return c; }
vec3 fogIt(vec3 c, vec3 p){ vec3 v=p-uCam; float d=length(v); float f=1.-exp(-pow(d*.0034,1.35)); vec3 fc=mix(vec3(.74,.50,.72),vec3(1.,.72,.46),pow(max(dot(v/d,normalize(vec3(uSun.x,.05,uSun.z))),0.),3.)*.85); return mix(c,fc,f*.78); }
#elif defined(DAWN)
const vec3 LITE = vec3(1.10,.90,.80);
vec3 skyCol(vec3 d){ float h=clamp(d.y,-.1,1.); float s=pow(max(dot(normalize(vec3(d.x,.001,d.z)),normalize(vec3(uSun.x,0.,uSun.z))),0.),2.);
  vec3 c=mix(mix(vec3(.96,.56,.60),vec3(1.,.74,.46),s),mix(vec3(.42,.62,.76),vec3(.98,.66,.56),s),smoothstep(-.02,.13,h)); c=mix(c,vec3(.16,.50,.68),smoothstep(.06,.28,h)); c=mix(c,vec3(.08,.27,.52),smoothstep(.20,.48,h)); c=mix(c,vec3(.07,.14,.38),smoothstep(.42,.90,h)); return c; }
vec3 fogIt(vec3 c, vec3 p){ vec3 v=p-uCam; float d=length(v); float f=1.-exp(-pow(d*.0042,1.3)); vec3 fc=mix(vec3(.24,.50,.66),vec3(1.,.66,.52),pow(max(dot(v/d,normalize(vec3(uSun.x,.05,uSun.z))),0.),3.)*.85); return mix(c,fc,f*.80); }
#else
const vec3 LITE = vec3(1.075,1.01,0.90);
vec3 skyCol(vec3 d){ float h=clamp(d.y,-.1,1.); vec3 c=mix(vec3(.985,.90,.76),vec3(.56,.86,.95),smoothstep(-.02,.20,h)); c=mix(c,vec3(.20,.56,.90),smoothstep(.12,.62,h)); return c; }
vec3 fogIt(vec3 c, vec3 p){ vec3 v=p-uCam; float d=length(v); float f=1.-exp(-pow(d*.0030,1.35)); vec3 fc=mix(vec3(.62,.80,.95),vec3(.98,.88,.78),pow(max(dot(v/d,normalize(vec3(uSun.x,.05,uSun.z))),0.),4.)*.75); return mix(c,fc,f*.80); }
#endif
float tap(sampler2DShadow s, vec3 c){ return texture(s,c); }
float sunVis(vec3 p, vec3 n){
  vec4 a=uShM0*vec4(p+n*.14,1.); vec3 c=a.xyz*.5+.5; float v=1.;
  if(c.x>.001&&c.x<.999&&c.y>.001&&c.y<.999&&c.z<1.){ c.z-=.0006; vec2 t=.75/vec2(textureSize(uSh0,0));
    if(uQ.x>2.) v=(tap(uSh0,c+vec3(t.x,t.y,0.))+tap(uSh0,c+vec3(-t.x,t.y,0.))+tap(uSh0,c+vec3(t.x,-t.y,0.))+tap(uSh0,c+vec3(-t.x,-t.y,0.)))*.25; else v=tap(uSh0,c); }
  a=uShM1*vec4(p+n*.03,1.); c=a.xyz*.5+.5;
  if(c.x>.01&&c.x<.99&&c.y>.01&&c.y<.99&&c.z<1.){ c.z-=.0025; if(uQ.x>2.){ vec2 t=vec2(.6/float(textureSize(uSh1,0).x)); v=min(v,(tap(uSh1,c+vec3(t.x,t.y,0.))+tap(uSh1,c+vec3(-t.x,t.y,0.))+tap(uSh1,c+vec3(t.x,-t.y,0.))+tap(uSh1,c+vec3(-t.x,-t.y,0.)))*.25); } else v=min(v,tap(uSh1,c)); }
  return smoothstep(.30,.70,v);
}

#ifdef EVE
vec3 shadeTint(vec3 n){ return mix(vec3(.56,.37,.62),vec3(.50,.52,.90),n.y*.5+.5); }
#elif defined(DAWN)
vec3 shadeTint(vec3 n){ return mix(vec3(.30,.38,.62),vec3(.30,.54,.78),n.y*.5+.5); }
#else
vec3 shadeTint(vec3 n){ return mix(vec3(.50,.41,.64),vec3(.55,.56,.86),n.y*.5+.5); }
#endif

`,us=Mp+`
vec3 toon(vec3 alb, vec3 n, vec3 p, float ao, float vis){
  float nl=dot(n,uSun); float w=max(fwidth(nl),.012);
  float b=smoothstep(-w,w,nl-.06)*vis;
  vec3 sh=alb*shadeTint(n); sh+=max(min(alb.r,alb.g)-alb.b,0.)*vec3(.17,.02,-.03); sh=mix(sh,sh*vec3(.72,.62,.80),smoothstep(.75,.25,ao));
  vec3 li=alb*LITE*mix(.86,1.,smoothstep(.25,.7,ao));
  li*=1.+.085*smoothstep(-w,w,nl-.80);            // third tone where the sun hits square on
  return mix(sh,li,b);
}
`;var fe=`
precision highp float; precision highp int;
uniform mat4 projectionMatrix, viewMatrix, modelMatrix; uniform float uTime;
in vec3 position; in vec3 nrm; in vec4 col; in vec4 prm;
#ifdef SKINNED
uniform mat4 uB[20]; in vec4 bone;
#endif
#ifdef INST
in vec4 i0; in vec4 i1; in vec3 tint;
#endif
#ifdef HULL
in vec3 hull; uniform vec2 uRes; uniform vec3 uCam; uniform float uInk;
#endif
out vec3 vP; out vec3 vN; out vec4 vC; out vec4 vM;
void main(){
  vec3 p=position, n=nrm; vec4 c=col;
#ifdef HULL
  vec3 h=hull;
#else
  vec3 h=n;
#endif
#ifdef SKINNED
  mat4 m=uB[int(bone.x+.5)]; if(bone.z<.995) m=m*bone.z+uB[int(bone.y+.5)]*(1.-bone.z);
  p=(m*vec4(p,1.)).xyz; n=mat3(m)*n; h=mat3(m)*h;
#else
  #ifdef INST
    float hop=max(0.,sin(uTime*(6.5+fract(i1.x*3.7)*2.)+i1.w*6.)); 
    float sw=sin(uTime*3.+i1.w*9.)*.12*p.y; float cc=cos(i1.x),ss=sin(i1.x);
    if(c.r>.99&&c.g>.99) c.rgb*=tint;
    p.y*=1.+.10*(hop-.5); p*=i0.w; p.x+=sw; p=vec3(p.x*cc+p.z*ss,p.y+hop*.28,-p.x*ss+p.z*cc)+i0.xyz; n=vec3(n.x*cc+n.z*ss,n.y,-n.x*ss+n.z*cc); h=vec3(h.x*cc+h.z*ss,h.y,-h.x*ss+h.z*cc);
  #endif
  p=(modelMatrix*vec4(p,1.)).xyz; n=mat3(modelMatrix)*n; h=mat3(modelMatrix)*h;
  if(prm.y>0.){ float k=prm.y; float g=sin(uTime*1.3+p.x*.12+p.z*.09); p.x+=k*(sin(uTime*2.1+p.x*.55+p.y*.8)*.075+g*.07); p.z+=k*cos(uTime*1.7+p.z*.5+p.y*.6)*.075; }
#endif
  vP=p; vN=n; vC=c; vM=prm;
  vec4 q=projectionMatrix*viewMatrix*vec4(p,1.);
#ifdef HULL
  vec4 e=projectionMatrix*viewMatrix*vec4(p+normalize(h)*.05,1.); vec2 d=(e.xy/e.w-q.xy/q.w)*uRes; float l=length(d); d=l>1e-5?d/l:vec2(0.);
  float px=clamp(uInk*uRes.y*.0165/q.w, .0, uRes.y*.0042)*prm.w; px=max(px, min(prm.w,1.)*uRes.y*.0009);
  q.xy+=d*px*2./uRes*q.w; q.z+=.0006*q.w;
#endif
  gl_Position=q;
}`,Ve=us+`
in vec3 vP; in vec3 vN; in vec4 vC; in vec4 vM; out vec4 o; uniform vec4 uFlash; uniform float uRim;
void main(){
#ifdef SKINNED
#endif
  vec3 n=normalize(vN); vec3 V=normalize(uCam-vP); float vis=sunVis(vP,n);
  vec3 alb=vC.rgb; vec3 c=toon(alb,n,vP,vC.a,vis);
#ifdef SKINNED
  c=mix(c,alb*vec3(1.0,.95,.97),.40);
#elif defined(INST)
  c=mix(c,alb*vec3(1.0,.95,.97),vM.x>.85?.62:.28);
#endif
  if(vM.x>.05){ // lacquer: a hard sun glint and a crisp sky line running along the body
    vec3 R=reflect(-V,n); float w=max(fwidth(R.y),.01); float sky=smoothstep(-w,w,R.y-.12-.05*sin(R.x*5.+R.z*3.)); float top=smoothstep(-w,w,R.y-.62);
    c=mix(c,c*.80+vec3(.55,.80,.95)*.26,sky*vM.x*.75); c+=vec3(.16,.16,.13)*top*vM.x*vis;
    float s=dot(n,normalize(uSun+V)); float g=max(fwidth(s),.002); c=mix(c,vec3(1.,.99,.93),smoothstep(-g,g,s-mix(.997,.984,vM.x))*vis*vM.x);
  }
#ifdef SKINNED
  { float f=1.-max(dot(n,V),0.); float g=max(fwidth(f),.02); float rs=smoothstep(-.35,.25,dot(n,uSun)); // warm rim toward the sun, cool one away from it
    c+=mix(alb*vec3(.10,.16,.30)+vec3(.03,.06,.12),alb*vec3(.38,.32,.18)+vec3(.16,.13,.06),rs*vis)*smoothstep(-g,g,f-.66)*uRim*(1.-vM.z); }
#endif
#ifdef DAWN
  c=mix(c,alb*1.22+vec3(.05,.035,.02),vM.z);
#else
  c=mix(c,alb*1.04,vM.z);
#endif
#ifdef SKINNED
  o=vec4(fogIt(c,vP),1.-uFlash.w);
#else
  o=vec4(fogIt(c,vP),1.);
#endif
}`,ds=us+`
in vec3 vP; in vec3 vN; in vec4 vC; in vec4 vM; out vec4 o; uniform vec4 uFlash;
void main(){ if(vM.w<.02) discard;
#ifdef SKINNED
#endif
  vec3 c=mix(vec3(.165,.085,.17),vC.rgb*vec3(.42,.30,.44),.38); o=vec4(fogIt(c,vP),1.);
#ifdef SKINNED
  o.a=1.-uFlash.w;
#endif
}`,en=`
precision highp float; precision highp int; uniform mat4 projectionMatrix, viewMatrix, modelMatrix; in vec3 position;
#ifdef SKINNED
uniform mat4 uB[20]; in vec4 bone;
#endif
void main(){
#ifdef SKINNED
  mat4 m=uB[int(bone.x+.5)]; if(bone.z<.995) m=m*bone.z+uB[int(bone.y+.5)]*(1.-bone.z); vec3 p=(m*vec4(position,1.)).xyz;
#else
  vec3 p=(modelMatrix*vec4(position,1.)).xyz;
#endif
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,sn="precision mediump float; out vec4 o; void main(){ o=vec4(1.); }",Tp=`

#ifdef EVE
vec3 grassCol(vec2 p, float dry){ vec4 a=texture(uNoise,p*.0135), b=texture(uNoise,p*.06+.3); float k=a.r*.65+b.g*.35;
  float st=fract((p.x*.8+p.y*.6)/9.+(b.r-.5)*.03); vec3 c=mix(vec3(.36,.655,.27),vec3(.47,.755,.29),smoothstep(.49,.51,abs(st-.5)*2.));
  c=mix(c,vec3(.62,.84,.32),smoothstep(.60,.612,k)); c=mix(c,vec3(.255,.545,.29),smoothstep(.385,.372,k));
  return mix(c,vec3(.80,.80,.36),smoothstep(.66,.68,dry+(b.r-.5)*.35)*.5); }
#elif defined(DAWN)
vec3 grassCol(vec2 p, float dry){ vec4 a=texture(uNoise,p*.0105), b=texture(uNoise,p*.043+.3); float k=a.r*.65+b.g*.35;
  vec3 c=vec3(.245,.620,.555); c=mix(c,vec3(.380,.725,.600),smoothstep(.50,.515,k)); c=mix(c,vec3(.640,.835,.610),smoothstep(.61,.622,k)); c=mix(c,vec3(.170,.490,.510),smoothstep(.385,.372,k));
  return mix(c,vec3(.930,.640,.640),smoothstep(.60,.62,dry+(b.r-.5)*.35)*.62); }
#else
vec3 grassCol(vec2 p, float dry){ vec4 a=texture(uNoise,p*.0105), b=texture(uNoise,p*.043+.3); float k=a.r*.65+b.g*.35;
  vec3 c=vec3(.475,.745,.225); c=mix(c,vec3(.60,.83,.26),smoothstep(.50,.515,k)); c=mix(c,vec3(.735,.885,.32),smoothstep(.61,.622,k)); c=mix(c,vec3(.36,.655,.235),smoothstep(.385,.372,k));
  return mix(c,vec3(.89,.83,.38),smoothstep(.60,.62,dry+(b.r-.5)*.35)*.55); }
#endif

`,Ep="precision highp float; uniform mat4 projectionMatrix, viewMatrix; in vec3 position; in vec3 nrm; in vec4 msk; out vec3 vP; out vec3 vN; out vec4 vK; void main(){ vP=position; vN=nrm; vK=msk; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }",Ap=us+Tp+`
in vec3 vP; in vec3 vN; in vec4 vK; out vec4 o;
void main(){
  vec3 n=normalize(vN); vec4 a=texture(uNoise,vP.xz*.021), b=texture(uNoise,vP.xz*.11); float edge=vK.x*40.; float dist=length(vP-uCam);
  float steep=1.-n.y; vec3 g=grassCol(vP.xz,vK.w*.6+.12);
  // pale worn verge beside the road
  float v=edge-1.9-(a.g-.5)*2.4-(b.r-.5)*1.0; 
#ifdef EVE
g=mix(vec3(.62,.80,.34),g,smoothstep(-.03,.03,v));
#elif defined(DAWN)
g=mix(vec3(.965,.800,.750),g,smoothstep(-.03,.03,v));
#else
g=mix(vec3(.93,.80,.55),g,smoothstep(-.03,.03,v));
#endif
 g=mix(g,g*vec3(.80,.86,.78),smoothstep(-.02,.02,v)*smoothstep(.20,.16,v));
  // village paving: big irregular slabs with a thin joint
  vec2 q=vP.xz*.62; q.x+=floor(q.y)*.5; vec2 f=fract(q); float jw=.045+fwidth(q.x)*.8; float joint=min(min(f.x,1.-f.x),min(f.y,1.-f.y)); float id=fract(sin(dot(floor(q),vec2(12.9,78.2)))*43758.5);
  vec3 pv=mix(vec3(.945,.845,.690),vec3(.985,.905,.765),step(.5,id)); pv=mix(pv,vec3(.90,.775,.625),step(.86,id)); pv=mix(vec3(.80,.665,.545),pv,mix(1.,smoothstep(jw*.5,jw,joint),smoothstep(75.,25.,dist)));
#ifdef DAWN
  pv=mix(vec3(.50,.66,.70),mix(vec3(.72,.87,.85),vec3(.97,.87,.84),step(.62,id)),smoothstep(.62,.80,dot(pv,vec3(.4,.4,.2))));
#endif
  float pm=smoothstep(.49,.51,vK.y+(a.r-.5)*.25); vec3 c=mix(g,pv,pm);
#ifdef EVE
  float sand=0.;
  { // turned earth in the beds: furrows, crumbs, pebbles
    float bed=smoothstep(.49,.51,vK.z+(a.r-.5)*.30); float fu=abs(fract((vP.x*.3+vP.z*.95)/2.2+(b.r-.5)*.10)-.5)*2.; vec3 so=mix(vec3(.44,.27,.25),vec3(.58,.36,.28),smoothstep(.42,.46,fu)); so=mix(so,vec3(.70,.46,.34),smoothstep(.80,.84,fu)); so=mix(so,vec3(.80,.62,.50),smoothstep(.93,.95,texture(uNoise,vP.xz*.23).r)*step(dist,60.)); c=mix(c,so,bed);
    // tiles under the pool water
    if(vP.y<.75){ vec2 tq=abs(fract(vP.xz*.5)-.5); c=mix(vec3(.36,.80,.92),vec3(.86,.98,1.),smoothstep(.44,.46,max(tq.x,tq.y))); } }
#else
  // sand, wet sand
  float sy=vP.y+(a.r-.5)*.9; float sand=max(smoothstep(.49,.51,vK.z-(1.-smoothstep(3.6,2.6,sy))*.0-smoothstep(2.6,3.4,sy)*.7), smoothstep(1.15,1.1,sy)*(1.-smoothstep(.25,.3,steep)));
  vec3 sd=mix(vec3(.985,.865,.625),vec3(1.,.915,.70),smoothstep(.40,.64,b.g)); { float rp=sin((vP.x*.8+vP.z*1.7)*2.4+a.g*9.); sd=mix(sd,sd*vec3(.955,.93,.915),smoothstep(.15,.9,rp)*.6); } sd=mix(sd,vec3(.86,.70,.50),smoothstep(.62,.55,vP.y+(a.g-.5)*.35)); c=mix(c,sd,sand);
#endif
#ifdef DAWN
  c=mix(c,mix(vec3(.72,.60,.68),vec3(1.,.885,.835),smoothstep(.66,.92,dot(c,vec3(.4,.4,.2)))),sand);
#endif
  // rock: strata bands, facets from the real triangles
  float rk=smoothstep(.30,.32,steep+(b.g-.5)*.10);
  if(rk>0.){ vec3 fn=normalize(cross(dFdx(vP),dFdy(vP))); n=normalize(mix(n,fn,.75*rk)); float s=vP.y+(a.r-.5)*3.2+(b.r-.5)*.7; float bd=abs(fract(s/3.1)-.5); 
#ifdef EVE
vec3 r=mix(vec3(.50,.31,.27),vec3(.62,.40,.31),smoothstep(.17,.19,bd));
#elif defined(DAWN)
vec3 r=mix(vec3(.700,.480,.700),vec3(.860,.620,.760),smoothstep(.17,.19,bd));
#else
vec3 r=mix(vec3(.90,.60,.44),vec3(.965,.735,.545),smoothstep(.17,.19,bd));
#endif
 r=mix(r,
#ifdef DAWN
vec3(.980,.690,.680)
#else
vec3(.80,.475,.375)
#endif
,smoothstep(.075,.06,abs(fract(s/3.1+.13)-.5)));
    r=mix(r,vec3(.60,.42,.40),smoothstep(.9,.7,vP.y+(b.r-.5))); c=mix(c,r,rk); }
  // hand-inked lip where grass meets rock
  c=mix(c,c*vec3(.62,.55,.62),smoothstep(.025,.0,abs(steep+(b.g-.5)*.10-.305))*(1.-pm)*(1.-sand));
  float vis=sunVis(vP,n); o=vec4(fogIt(toon(c,n,vP,1.,vis),vP),1.);
}`,Rp=Mp+Tp+`
uniform mat4 projectionMatrix, viewMatrix; in vec3 position; in vec4 i0; in vec4 i1; out vec3 vP; out vec3 vCol; out float vT; uniform vec3 uKart;
void main(){ float cc=cos(i1.x),ss=sin(i1.x); vec3 p=position; float t=p.y; float d=distance(i0.xz,uCam.xz); float k=smoothstep(uQ.y,uQ.y*.62,d); p*=i0.w*k; p=vec3(p.x*cc+p.z*ss,p.y,-p.x*ss+p.z*cc);
  float g=texture(uNoise,i0.xz*.012+vec2(uTime*.035,uTime*.02)).b; float w=(g-.40)*1.5+sin(uTime*3.+i0.x*1.3+i0.z)*.10; p.x+=w*t*t*.32; p.z+=w*t*t*.2;
  vec2 pk=i0.xz-uKart.xz; float pd=length(pk); p.xz+=normalize(pk+.001)*smoothstep(2.4,.6,pd)*t*.5;
  vP=p+i0.xyz; vT=t; vec3 base=grassCol(i0.xz,i1.y); 
  vCol=i1.z>.5?(t>.62?(i1.z>2.5?vec3(1.,.42,.62):i1.z>1.5?vec3(1.,.98,.92):vec3(1.,.83,.13)):base*vec3(.86,.93,.8)):mix(base*vec3(.86,.92,.82),base*vec3(1.13,1.10,1.02),t)+smoothstep(.56,.72,g)*t*vec3(.13,.13,.05);
  float vis=sunVis(i0.xyz+vec3(0.,.15,0.),vec3(0.,1.,0.)); vCol*=mix(shadeTint(vec3(0.,1.,0.)),LITE,vis);
  gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,Cp=us+"in vec3 vP; in vec3 vCol; in float vT; out vec4 o; void main(){ o=vec4(fogIt(vCol,vP),1.); }",Cl="precision highp float; uniform mat4 projectionMatrix, viewMatrix; in vec3 position; in vec3 nrm; in vec4 ruv; in vec2 rx; out vec3 vP; out vec3 vN; out vec4 vR; out vec2 vX; void main(){ vP=position; vN=nrm; vR=ruv; vX=rx; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }",Pp=us+`
in vec3 vP; in vec3 vN; in vec4 vR; in vec2 vX; out vec4 o; uniform float uUp; // 1 in the upright view | vR: lateral m, along m, half width, curvature | vX: surface, bend arrow
float ln(float d,float w){ float a=fwidth(d)*.7+.0005; return smoothstep(w+a,w-a,abs(d)); }
float lw(float d,float w,float a){ return smoothstep(w+a,w-a,abs(d)); }
float h1(float x){ return fract(sin(x*91.7)*4731.3); }
float h2(vec2 p){ return fract(sin(dot(p,vec2(41.3,17.7)))*4375.85); }
float h21(vec2 p){ return h2(p); }
float bx2(vec2 p,vec2 r){ vec2 d=abs(p)-r; return max(d.x,d.y); }
// ---- the road as a finished floor, for the tall picture: its near four metres fill a third of the screen
vec3 upRoad(vec3 c,float u,float s,float hw,float sf,float dist,vec4 a,vec4 b){
  float au=abs(u), fw=fwidth(s)+.001, nr=smoothstep(46.,13.,dist), nn=smoothstep(26.,8.,dist);
#ifdef EVE
  if(sf<.5){ // patio: cushions of small slate and terracotta bricks in framed squares, a daisy of river pebbles in every other one
    vec2 PS=vec2(3.2,3.2), pg=vec2(u/PS.x+.5,s/PS.y), pk=floor(pg), pf=(fract(pg)-.5)*PS; float alt=mod(pk.x+pk.y,2.); float bx=1.6-max(abs(pf.x),abs(pf.y));
    vec2 q=alt>.5?vec2(pf.y,pf.x):pf; vec2 sz=vec2(.44,.22), g=q/sz; g.x+=.5*mod(floor(g.y),2.); vec2 k=floor(g),e=fract(g); float id=h2(k+pk*7.); vec2 d=min(e,1.-e)*sz; float j=min(d.x,d.y);
    vec3 t=alt>.5?mix(vec3(.800,.520,.440),vec3(.860,.590,.490),step(.45,id)):mix(vec3(.700,.665,.770),vec3(.770,.730,.815),step(.45,id)); t=mix(t,t*vec3(.88,.86,.94),step(.80,id)); t=mix(t,t*1.07,nn*smoothstep(.060,.035,(1.-e.y)*sz.y));
    vec3 far=alt>.5?vec3(.815,.540,.455):vec3(.725,.690,.785); vec3 jo=mix(vec3(.470,.430,.520),vec3(.440,.600,.360),step(.52,a.b)); c=mix(far,mix(jo,t,smoothstep(.007,.020+fw*.5,j)),nr);
    if(alt<.5){ float r=length(pf), an=atan(pf.y,pf.x), av=fwidth(r)+.004; float pt=.86+.34*abs(cos(an*4.)); vec2 mc=vec2(an*4./3.1416,r/.16); float mj=max(abs(fract(mc.x*2.)-.5)*r*.35,abs(fract(mc.y)-.5)*.16);
      vec3 m=mix(vec3(.985,.955,.900),vec3(.930,.880,.850),step(.5,h2(floor(vec2(mc.x*2.,mc.y))))); m=mix(m,vec3(.995,.760,.200),smoothstep(.36+av,.36-av,r)); m=mix(m,m*vec3(.80,.76,.84),nn*smoothstep(.060,.074,mj)); m=mix(m,vec3(.36,.30,.44),ln(r-.38,.025)+ln(r-pt,.022)); c=mix(c,m,smoothstep(pt+av,pt-av,r)); }
    { float ab=fwidth(bx)+.003; float lw2=abs(pf.x)>abs(pf.y)?s:u; float bj=abs(fract(lw2/.8)-.5)*.8; vec3 m=mix(vec3(.945,.880,.830),vec3(.900,.830,.800),step(.5,h2(vec2(floor(lw2/.8),pk.x+pk.y*3.)))); m=mix(m,vec3(.540,.470,.540),nn*smoothstep(.022+fw*.5,.008,.4-bj)); c=mix(c,m,smoothstep(.13+ab,.13-ab,bx)); c=mix(c,vec3(.480,.400,.480),ln(bx-.14,.012)*nr); }
  } else if(sf<1.5){ // brick path: basket weave, and a wagon wheel of cut brick every nine metres
    vec2 wq=vec2(u,s)/.52, wk=floor(wq), wf=fract(wq); float o=mod(wk.x+wk.y,2.); float ac=o>.5?wf.x:wf.y, ap=fract(ac*2.); float j=min(min(wf.x,1.-wf.x),min(wf.y,1.-wf.y))*.52; j=min(j,min(ap,1.-ap)*.26); float id=h2(wk*3.+floor(ac*2.)+o);
    vec3 t=mix(vec3(.790,.420,.330),vec3(.850,.500,.380),step(.4,id)); t=mix(t,vec3(.710,.370,.330),step(.78,id)); t=mix(t,vec3(.900,.610,.460),step(.92,id)); vec3 jo=mix(vec3(.560,.330,.330),vec3(.470,.560,.330),step(.60,a.b));
    c=mix(vec3(.795,.435,.345),mix(jo,t,smoothstep(.006,.020+fw*.5,j)),nr);
    float zc=(floor(s/9.)+.5)*9.; vec2 p=vec2(u,s-zc); float r=length(p), an=atan(p.y,p.x)/6.2832; if(r<2.3){ float av=fwidth(r)+.004; float ring=floor(r/.38), n=max(6.,ring*9.+3.); float jr=min(fract(r/.38),1.-fract(r/.38))*.38, ja=min(fract(an*n),1.-fract(an*n))/n*6.2832*r; float iw=h2(vec2(ring,floor(an*n)));
      vec3 m=mod(ring,2.)<.5?mix(vec3(.945,.860,.760),vec3(.900,.790,.700),step(.5,iw)):mix(vec3(.830,.460,.360),vec3(.760,.400,.340),step(.5,iw)); m=mix(m,vec3(.360,.520,.720),step(4.5,ring)*step(ring,5.5)*step(.5,fract(floor(an*n)*.5)+.01)); m=mix(vec3(.520,.310,.320),m,mix(1.,smoothstep(.006,.022+fw*.5,min(jr,ja)),nr)); m=mix(m,vec3(.995,.770,.220),smoothstep(.36+av,.36-av,r)); c=mix(c,m,smoothstep(2.24+av,2.24-av,r)); c=mix(c,vec3(.420,.250,.300),ln(r-2.26,.03)); }
    { float m=hw-.62; float gj=abs(fract(s/.30)-.5)*.30; vec3 e=mix(vec3(.700,.360,.320),vec3(.860,.540,.410),step(.5,h1(floor(s/.30)))); e=mix(e,vec3(.480,.290,.310),smoothstep(.13,.145,gj)*nr); c=mix(c,e,smoothstep(.24+fw,.24-fw,abs(au-m))); }
  } else if(sf<2.5){ // lawn: a mown diamond chequer, a path of stepping stones that wanders, daisies in drifts
    vec2 dq=vec2(u+s*.62,u-s*.62)/3.0; vec2 dk=abs(fract(dq)-.5)*2.; float da=fwidth(dq.x)*1.5; float ms=smoothstep(.5-da,.5+da,dk.x); ms=mix(ms,1.-ms,smoothstep(.5-da,.5+da,dk.y)); c=mix(vec3(.400,.680,.300),vec3(.560,.800,.350),ms); c=mix(c,c*vec3(1.12,1.07,1.02),smoothstep(.60,.61,a.r+(b.r-.5)*.12)*.6);
    if(nn>0.){ vec2 gq=vec2(u/.16,s/.34); gq.x+=.5*mod(floor(gq.y),2.); vec2 gi=floor(gq), gf=fract(gq)-.5; float gh=h2(gi); float l=gf.x+(gh-.5)*.5+gf.y*mix(-.5,.5,ms); float bl=(1.-smoothstep(.06,.12+fw,abs(l)-.05*(.5-gf.y)))*step(abs(gf.y),.38)*step(.46,gh); c=mix(c,mix(vec3(.330,.590,.270),vec3(.700,.890,.420),step(.74,gh)),bl*nn*.75); }
    { float cl=smoothstep(.50,.66,texture(uNoise,vP.xz*.052+.21).g); vec2 g=vec2(u,s)/.62, k=floor(g); float h=h2(k), h3=fract(h*57.3); vec2 p=(fract(g)-.5-vec2(h-.5,h3-.5)*.5)*.62; float r=length(p); float e=fw*.5+.004; float pt=.085+.032*cos(atan(p.y,p.x)*7.+h*20.); float on=step(1.-cl*.62-.05,h)*smoothstep(34.,18.,dist);
      c=mix(c,c*vec3(.70,.80,.80),(1.-smoothstep(pt-e,pt+e,length(p-vec2(.03,-.04))))*on); c=mix(c,mix(vec3(.99,.98,.95),vec3(.99,.76,.86),step(.62,h3)),(1.-smoothstep(pt-e,pt+e,r))*on); c=mix(c,vec3(.99,.78,.18),(1.-smoothstep(.036-e,.036+e,r))*on); }
    { float k=floor(s/1.9); float zc=(k+.5)*1.9; float h=h1(k+.3); vec2 p=vec2(u-1.3*sin(k*.42)-(h-.5)*.4,s-zc); float an=atan(p.y,p.x), r=length(p*vec2(.86,1.12)); float R=.66+.07*sin(an*3.+h*20.)+.04*sin(an*5.+h*50.); float av=fwidth(r)+.004; c=mix(c,c*vec3(.70,.78,.80),smoothstep(R+.12+av,R+.02-av,length((p-vec2(.04,-.10))*vec2(.86,1.12)))); vec3 m=mix(vec3(.800,.755,.830),vec3(.880,.820,.835),step(.5,h)); float sp=length(p); float swl=abs(fract(sp/.17+an/6.2832*(h>.5?1.:-1.))-.5)*.17; m=mix(m,m*vec3(.86,.83,.90),smoothstep(.030,.018,swl)*nn*step(sp,.52)); m=mix(m,vec3(.500,.700,.380),smoothstep(.56,.60,b.r)*smoothstep(R-.25,R,r)); c=mix(c,m,smoothstep(R+av,R-av,r)); }
  } else if(sf<3.5){ // decking: wide boards, a painted ladder of leaves up the middle
    vec2 g=vec2(u/2.4+h1(floor(s/.34))*3.,s/.34), k=floor(g), e=fract(g); float id=h2(k); float j=min(min(e.x,1.-e.x)*2.4,min(e.y,1.-e.y)*.34); vec3 t=mix(vec3(.780,.530,.370),vec3(.850,.610,.430),step(.4,id)); t=mix(t,vec3(.700,.460,.350),step(.80,id)); t=mix(t,t*.92,nn*smoothstep(.10,.03,abs(fract(e.y*2.+id*7.+(b.b-.5)*.6)-.5))); t=mix(t,t*1.07,nn*smoothstep(.07,.04,(1.-e.y)*.34)); c=mix(vec3(.790,.545,.385),mix(vec3(.440,.270,.280),t,smoothstep(.006,.020+fw*.5,j)),nr);
    float k2=floor(s/1.5), sg=mod(k2,2.)*2.-1.; vec2 p=vec2(u*sg-.62,s-(k2+.5)*1.5); p=vec2(p.x*.86+p.y*.5,p.y*.86-p.x*.5); float lf=abs(p.y)-.30*(1.-p.x*p.x/.42); float av=fwidth(lf)+.004; float wear=smoothstep(.20,.34,b.g*.6+a.r*.4+.08); vec3 m=mix(vec3(.985,.945,.840),vec3(.260,.560,.520),step(0.,sg)); m=mix(m,m*.80,smoothstep(.03,.015,abs(p.y))); c=mix(c,m,smoothstep(av,-av,lf)*step(abs(p.x),.65)*.92*wear*step(.02,j)); c=mix(c,vec3(.985,.945,.840),ln(u,.045)*wear*.9);
  } else { // bed soil: raked in long waves, little footprints
    float rk=abs(fract(s/.42+.35*sin(u*1.3)+(b.r-.5)*.3)-.5)*2.; c=mix(mix(vec3(.500,.315,.280),vec3(.620,.410,.320),smoothstep(.42,.58,rk)),vec3(.560,.360,.300),1.-nr); c=mix(c,vec3(.800,.640,.510),smoothstep(.925,.94,texture(uNoise,vP.xz*.31).g)*nn); }
#elif defined(DAWN)
  if(sf<.5){ // the quay: shell tiles in rows like fish scales, sea green into pearl, with a great starfish inlaid every seven metres
    vec2 g=vec2(u/.52,s/.30); float ro=floor(g.y), best=0., idd=0.; vec2 bp=vec2(0.); float fy=fract(g.y); vec3 t=vec3(0.); float edge=1.;
    { float r1=ro+1.; vec2 q=vec2(fract(g.x+.5*mod(r1,2.))-.5,fy-1.+.0); float l=length(q*vec2(1.,.62)); float inA=step(l,.56); float r0=ro; vec2 q0=vec2(fract(g.x+.5*mod(r0,2.))-.5,fy); vec2 q2=q0*vec2(1.,.62); float l0=length(q2); float use=step(l0,.56); vec2 kk=use>.5?vec2(floor(g.x+.5*mod(r0,2.)),r0):vec2(floor(g.x+.5*mod(r1-2.,2.)),r1-2.); idd=h2(kk); float ll=use>.5?l0:length(vec2(fract(g.x+.5*mod(r1-2.,2.))-.5,fy+1.)*vec2(1.,.62)); edge=use>.5?.56-l0:1.; best=ll; }
    float band=.5+.5*sin(s*.24+u*.5+(a.r-.5)*3.); t=mix(vec3(.560,.800,.790),vec3(.700,.875,.850),step(.45,idd)); t=mix(t,vec3(.420,.700,.740),step(.80,idd)); vec3 pk=mix(vec3(.960,.830,.790),vec3(.985,.900,.850),step(.5,idd)); t=mix(t,pk,step(.62,band+(idd-.5)*.5)); t=mix(t,t*1.07,nn*smoothstep(.20,.10,best));
    vec3 far=mix(vec3(.600,.820,.805),vec3(.970,.860,.815),smoothstep(.45,.75,band)); c=mix(far,mix(t*vec3(.62,.70,.76),t,smoothstep(.020,.055+fw*1.5,edge)),nr);
    { float zc=(floor(s/7.)+.5)*7.; float sd=mod(floor(s/7.),2.); vec2 p=vec2(u-(sd-.5)*1.7,s-zc); float r=length(p), an=atan(p.x,p.y)+sd*.6; if(r<1.8){ float av=fwidth(r)+.004; float w=abs(fract(an/6.2832*5.+.5)-.5)*2.; float R=mix(1.55,.52,pow(w,.62)); vec3 m=mix(vec3(.985,.500,.360),vec3(1.,.640,.440),smoothstep(.20,.16,w)); float dt=length(vec2(fract(r/.20)-.5,w*r*3.2-.0)); m=mix(m,vec3(1.,.900,.740),smoothstep(.30,.20,dt)*nn*step(.22,r)); m=mix(m,vec3(1.,.930,.820),smoothstep(.16+av,.16-av,r)); c=mix(c,c*vec3(.72,.80,.86),smoothstep(R+.16,R+.02,length(p-vec2(.05,-.08)))); c=mix(c,m,smoothstep(R+av,R-av,r)); c=mix(c,vec3(.480,.200,.280),ln(r-R,.028)); } }
    { float m=hw-.86,h=.36; float v=(au-m)/h, av=fwidth(v)+.01; float ww=.5*sin(s*2.1); vec3 q=mix(vec3(.985,.955,.910),vec3(.120,.470,.600),smoothstep(ww-av,ww+av,v)); q=mix(q,vec3(.070,.310,.450),smoothstep(.80-av,.80+av,abs(v))); c=mix(c,q,smoothstep(1.+av,1.-av,abs(v))); }
  } else if(sf<1.5){ // cut coral: big rounded blocks, pale pink, with the coral's own pores
    vec2 g=vec2(u/.70,s/.50); g.x+=.5*mod(floor(g.y),2.); vec2 k=floor(g), e=abs(fract(g)-.5); float id=h2(k); float d=length(max(e-vec2(.34,.28),0.))/.16; vec3 t=mix(vec3(.945,.780,.740),vec3(.975,.850,.800),step(.45,id)); t=mix(t,vec3(.880,.700,.710),step(.80,id)); vec2 pg=vec2(u,s)/.11; float ph=h2(floor(pg)); t=mix(t,t*vec3(.86,.80,.84),nn*step(.62,ph)*smoothstep(.30,.18,length(fract(pg)-.5))); c=mix(vec3(.930,.780,.745),mix(t,vec3(.620,.470,.560),smoothstep(.72-fw,.96+fw,d)),nr);
  } else if(sf<2.5){ // the island road: rolled shell and coral sand, pale rose, long tide lines in white, whole shells pressed in
    c=mix(vec3(.905,.735,.700),vec3(.940,.785,.735),smoothstep(.55,.56,a.r+(b.r-.5)*.10)); c=mix(c,vec3(.850,.680,.690),smoothstep(.62,.63,a.b+(b.g-.5)*.12));
    float gn=smoothstep(16.,6.,dist); if(gn>0.){ vec2 gp=vec2(u,s)/.12, gk=floor(gp); float g=h21(gk); vec2 go=vec2(h21(gk+3.7),h21(gk+8.2))*.5+.25; float gd=length(fract(gp)-go); float gr=.10+.12*fract(g*13.); float gm=smoothstep(gr+.10,gr,gd)*gn; c=mix(c,g>.72?vec3(1.,.955,.900):vec3(.740,.560,.620),gm*(step(.72,g)+step(g,.22)*.7)); }
    { float tl=s/5.2+.16*sin(u*.9+floor(s/5.2)*2.)+.05*sin(u*2.7); float f=abs(fract(tl)-.5)*5.2; c=mix(c,vec3(1.,.965,.920),(ln(f-.10,.055)+.55*ln(f-.42,.030))*smoothstep(.14,.28,b.b+a.g*.3)*.9); c=mix(c,c*vec3(.93,.96,1.),smoothstep(.40,.0,f-.42)*.35); }
    { vec2 g=vec2(u,s)/2.3, k=floor(g); float h=h2(k+2.), h3=fract(h*41.); if(h>.38){ vec2 p=(fract(g)-.5-vec2(h3-.5,fract(h*97.)-.5)*.45)*2.3; float an=h*60.; p=vec2(p.x*cos(an)-p.y*sin(an),p.x*sin(an)+p.y*cos(an)); p.y+=.26; float r=length(p), q=atan(p.x,p.y); float R=.50*(1.-.10*abs(sin(q*7.)))*step(abs(q),1.25); float av=fwidth(r)+.004; vec3 m=h3<.5?vec3(1.,.930,.860):h3<.8?vec3(.990,.640,.560):vec3(.560,.840,.850); m=mix(m,m*vec3(.82,.74,.80),smoothstep(.06,.02,abs(fract(q*2.4)-.5)*r)*nn); m=mix(m,m*.9,step(.5,fract(r/.16))*.6); c=mix(c,c*vec3(.72,.70,.78),smoothstep(R+.10,R+.01,length(p-vec2(.03,-.05)))*step(.01,R)*nn); c=mix(c,m,smoothstep(R+av,R-av,r)*step(.01,R)*smoothstep(40.,24.,dist)); } }
  } else { // the pier: driftwood in short staggered boards, a painted shoal swimming the way you race
    float pier=step(3.5,sf); vec2 g=vec2(u/2.1+h1(floor(s/.30))*3.,s/.30), k=floor(g), e=fract(g); float id=h2(k); float j=min(min(e.x,1.-e.x)*2.1,min(e.y,1.-e.y)*.30); vec3 t=mix(vec3(.720,.745,.770),vec3(.810,.825,.825),step(.42,id)); t=mix(t,vec3(.620,.655,.710),step(.82,id)); t=mix(t,vec3(.880,.830,.780),step(.93,id)); t=mix(t,t*.92,nn*smoothstep(.10,.03,abs(fract(e.y*2.+id*7.+(b.b-.5)*.6)-.5))); t=mix(t,t*1.06,nn*smoothstep(.07,.04,(1.-e.y)*.30)); c=mix(vec3(.745,.765,.785),mix(vec3(.330,.360,.460),t,smoothstep(.006,.020+fw*.5,j)),nr);
    { float nl=abs(abs(u)-hw*.55); c=mix(c,c*.66,smoothstep(.040,.026,length(vec2(nl,(e.y-.5)*.30)))*nn); }
    { vec2 fq=vec2(u/2.3+.5*mod(floor(s/3.6),2.),s/3.6), fk=floor(fq); float h=h2(fk+4.); vec2 p=(fract(fq)-.5)*vec2(2.3,3.6); p.x+=(h-.5)*.5+.10*sin(p.y*3.+h*9.); float bd=abs(p.x)-.40*sqrt(max(0.,1.-(p.y-.22)*(p.y-.22)/.75)); float tail=max(abs(p.x)-(-.62-p.y)*.75-.02,max(p.y+.62,-1.10-p.y)); float f=p.y>-.63?bd:tail; if(abs(p.y-.22)>.866&&p.y>0.) f=1.; float av=fwidth(p.y)+.006; float wear=smoothstep(.18,.32,b.r*.6+a.g*.4+.10)*step(.012,j); vec3 m=h<.36?vec3(.110,.560,.640):h<.70?vec3(1.,.520,.380):vec3(.995,.800,.380); m=mix(m,vec3(.99,.97,.93),smoothstep(.09,.06,abs(abs(p.y-.05)-.24))*step(abs(p.y-.05),.4)); m=mix(m,vec3(.99,.97,.93),smoothstep(.10,.07,length(vec2(abs(p.x)-.14,p.y-.74)))); c=mix(c,m,smoothstep(av,-av,f)*.92*mix(.75,1.,wear)*step(.10,h)*step(au,hw-1.1)); }
    if(pier>.5) c=mix(c,vec3(.100,.600,.660),smoothstep(hw-.62,hw-.56,au)*smoothstep(hw-.06,hw-.12,au)); else c=mix(c,vec3(.965,.850,.760),smoothstep(.0,.02,au-hw+1.0-(a.g-.35)*4.5-(b.r-.5)*.6)); }
#else
  if(sf<.5){ // quay: fields of small setts framed by pale kerb stones, a tile star in every field. The frame lines run away from the camera and give the tall picture its depth
    vec2 PS=vec2(3.5,5.25), pg=vec2(u/PS.x+.5,s/PS.y), pk=floor(pg), pf=(fract(pg)-.5)*PS; vec2 ed=PS*.5-abs(pf); float alt=mod(pk.x+pk.y,2.);
    vec2 sz=vec2(.36,.235); vec2 g=vec2(u,s)/sz; g.x+=.5*mod(floor(g.y),2.); vec2 k=floor(g),e=fract(g); float id=h21(k); vec2 d=min(e,1.-e)*sz; float j=min(d.x,d.y);
    vec3 t=mix(vec3(.925,.838,.735),vec3(.895,.790,.700),step(.34,id)); t=mix(t,vec3(.865,.780,.740),step(.70,id)); t=mix(t,vec3(.955,.885,.770),step(.90,id));
    vec3 ro=mix(vec3(.890,.690,.590),vec3(.855,.645,.560),step(.40,id)); ro=mix(ro,vec3(.915,.735,.625),step(.78,id)); t=mix(t,ro,alt);
    t=mix(t,t*1.055,nn*smoothstep(.060,.040,(1.-e.y)*sz.y)); t=mix(t,t*vec3(.90,.87,.90),nn*smoothstep(.052,.032,e.y*sz.y));
    vec3 far=mix(vec3(.910,.822,.728),vec3(.882,.682,.585),alt); c=mix(far,mix(mix(vec3(.665,.555,.550),vec3(.610,.450,.440),alt),t,smoothstep(.007,.018+fw*.5,j)),nr);
    // the star: sea green ring, cream field, coral heart, laid in small square tiles
    { float q=abs(pf.x)/.98+abs(pf.y)/1.42, av=fwidth(q)+.004; vec2 mc=abs(fract(pf/.15)-.5); vec3 m=mix(vec3(.985,.945,.865),vec3(.150,.520,.590),smoothstep(.66-av,.66+av,q)); m=mix(m,vec3(.910,.470,.350),smoothstep(.34+av,.34-av,q)); m*=1.-.11*nn*smoothstep(.36,.46,max(mc.x,mc.y)); m=mix(m,vec3(.985,.945,.865),smoothstep(.93-av,.93+av,q)); c=mix(c,m,smoothstep(1.02+av,1.02-av,q)); }
    // the frame: long pale stones, a thin joint either side
    { float bx=min(ed.x,ed.y), lw=ed.x<ed.y?s:u; float bj=abs(fract(lw/.875)-.5)*.875; float ab=fwidth(bx)+.003; vec3 m=mix(vec3(.975,.925,.835),vec3(.950,.885,.790),step(.5,h21(vec2(floor(lw/.875),pk.x+pk.y*3.)))); m=mix(m,vec3(.690,.580,.560),nn*smoothstep(.020+fw*.5,.008,.4375-bj)); c=mix(c,m,smoothstep(.17+ab,.17-ab,bx)); c=mix(c,vec3(.640,.510,.510),ln(bx-.18,.012)*nr); }
    { float m=hw-.98,h=.40; float v=(au-m)/h; float ww=.58*sin(s*2.4+(u>0.?0.:1.8)); float av=fwidth(v)+.01; vec3 q=mix(vec3(.985,.955,.885),vec3(.150,.520,.590),smoothstep(ww-av,ww+av,v)); vec2 mc=abs(fract(vec2(u,s)/.16)-.5); q*=1.-.10*nn*smoothstep(.36,.46,max(mc.x,mc.y)); q=mix(q,vec3(.085,.38,.47),smoothstep(.82-av,.82+av,abs(v))); c=mix(c,q,smoothstep(1.+av,1.-av,abs(v))); }
  } else if(sf<1.5){ // village: rows of small stones laid in soft fans, a gutter of long stones down the middle
    float W=3.1, x=fract(u/W+.5)-.5; float bow=.46*sqrt(max(0.,1.-3.6*x*x)); float r=(s-bow)/.265; float ro=floor(r), y=fract(r); float px=u/.31+.5*mod(ro,2.); float id=h21(vec2(floor(px),ro)); vec2 q=abs(vec2(fract(px),y)-.5); float d=length(max(q-vec2(.27,.23),0.))/.23;
    vec3 t=mix(vec3(.905,.750,.630),vec3(.862,.690,.590),step(.36,id)); t=mix(t,vec3(.810,.655,.615),step(.70,id)); t=mix(t,vec3(.945,.825,.700),step(.88,id)); t=mix(t,t*1.06,nn*smoothstep(.52,.70,y)*(1.-smoothstep(.70,.88,d)));
    c=mix(vec3(.855,.705,.605),mix(t,vec3(.610,.470,.470),smoothstep(.74-fw,.96+fw,d)),nr);
    float gv=au/.40; float gs=s/.72+.5*step(0.,u); vec2 gk=vec2(floor(u/.40),floor(gs)); float gj=min(min(fract(u/.40),1.-fract(u/.40))*.40,min(fract(gs),1.-fract(gs))*.72); vec3 gc=mix(vec3(.950,.880,.785),vec3(.905,.820,.730),h21(gk)); gc=mix(gc,vec3(.610,.470,.470),(1.-smoothstep(.010,.024+fw*.6,gj))*nr); c=mix(c,gc,smoothstep(1.02,.98,gv)); c=mix(c,vec3(.610,.470,.470),ln(au-.415,.022)*nr);
    // a threshold of pale stone and sea green tiles every sixteen metres
    float st=abs(fract(s/16.+.5)-.5)*16.; vec2 tq=vec2(u/.42,(fract(s/16.+.5)-.5)*16./.42); float dd=abs(fract(tq.x)-.5)+abs(tq.y); vec3 tc=mix(vec3(.985,.935,.850),vec3(.200,.560,.600),smoothstep(.40+fw,.40-fw,dd)); tc=mix(tc,vec3(.900,.500,.380),smoothstep(.16+fw,.16-fw,dd)); tc=mix(tc,vec3(.610,.470,.470),ln(st-.42,.022)*nr); c=mix(c,tc,smoothstep(.44+fw,.44-fw,st));
  } else if(sf<2.5){ // asphalt: warm mauve in broad flat patches, fine round grit close by, a few neat mends, twin lemon lines
    c=vec3(.690,.640,.690); c=mix(c,vec3(.730,.682,.715),smoothstep(.55,.56,a.r+(b.r-.5)*.10)); c=mix(c,vec3(.655,.604,.668),smoothstep(.62,.63,a.b+(b.g-.5)*.12));
    float gn=smoothstep(15.,6.,dist); if(gn>0.){ vec2 gp=vec2(u,s)/.13, gk=floor(gp); float g=h21(gk); vec2 go=vec2(h21(gk+3.7),h21(gk+8.2))*.5+.25; float gd=length(fract(gp)-go); float gr=.10+.10*fract(g*13.); float gm=smoothstep(gr+.10,gr,gd)*gn; c+=gm*(step(.72,g)*.060-step(g,.26)*.055); }
    vec2 pc=vec2(floor((u+hw)/3.3),floor(s/11.)); float ph=h21(pc+3.1); if(ph>.72){ vec2 f=vec2(fract((u+hw)/3.3)*3.3,fract(s/11.)*11.); vec2 lo=vec2(.35+ph*.5,1.+ph*2.), hi=lo+vec2(1.5+ph*.6,2.4+3.*fract(ph*7.)); vec2 md=(lo+hi)*.5; float m=.16-length(max(abs(f-md)-(hi-lo)*.5+.16,0.)); c=mix(c,vec3(.635,.585,.655),smoothstep(-.01,.01+fw*.4,m)); c=mix(c,vec3(.520,.460,.560),ln(m,.030)*nr*.8); }
    // a painted wave runs up the middle, sea and foam, with a string of small lemon slices riding in its bends; every fourteen metres a broad rose band crosses under it
    { float bd=abs(fract(s/14.)-.5)*14.; c=mix(c,vec3(.800,.640,.640),smoothstep(1.5+fw,1.5-fw,bd)*.75); c=mix(c,vec3(.985,.930,.850),ln(bd-1.72,.07)*nr*.85);
      float ws=6.2832*s/9.33, wc=1.15*sin(ws), wd=abs(u-wc)*inversesqrt(1.+.60*cos(ws)*cos(ws)); float wr=smoothstep(.10,.24,b.g*.6+a.r*.4);
      c=mix(c,vec3(.990,.955,.880),smoothstep(.62+fw,.62-fw,wd)*.92); vec3 sea=mix(vec3(.150,.560,.620),vec3(.300,.720,.720),step(.0,u-wc)); c=mix(c,sea,smoothstep(.46+fw,.46-fw,wd)*mix(.80,.96,wr)); c=mix(c,vec3(.985,.985,.940),ln(wd-.0,.045)*nr*.9);
      float kz=floor(s/4.665-.25+.5), sz=(kz+.25)*4.665; float sg=mod(kz,2.)<.5?-1.:1.; vec2 lp=vec2(u-sg*.55,s-sz); float lr=length(lp), la=abs(fract(atan(lp.x,lp.y)/6.2832*6.)-.5)/6.*6.2832*lr; vec3 lc=mix(vec3(1.,.95,.78),vec3(1.,.82,.16),smoothstep(.03-fw,.03+fw,la)*smoothstep(.46+fw,.46-fw,lr)); lc=mix(lc,vec3(.99,.70,.10),smoothstep(.54-fw,.54+fw,lr)); c=mix(c,lc,smoothstep(.62+fw,.62-fw,lr)*.95); }
    { float m=hw-1.25; c=mix(c,vec3(.200,.600,.630),ln(au-m,.26)*.90*smoothstep(.12,.22,b.b+a.g*.3)); c=mix(c,vec3(.995,.965,.890),(ln(au-m-.36,.06)+ln(au-m+.36,.06))*.9); }
  } else { c=mix(c,vec3(.985,.955,.885),ln(au-1.9,.10)*smoothstep(.25,.40,b.g+.12)*.85); }
  // a slice of lemon painted on the ground every thirty two metres
  { float zc=(floor(s/32.)+.62)*32.; float sd=h21(vec2(floor(s/32.),7.)); vec2 p=vec2(u-(sd-.5)*3.2,s-zc); float R=1.95, rr=length(p); if(rr<R+.2&&sf<2.5&&abs(zc-576.)>24.&&zc>20.){ float ar=fwidth(rr)+.004; float an=abs(fract(atan(p.x,p.y)/6.2832*9.)-.5)/9.*6.2832*rr; vec3 l=mix(vec3(1.,.95,.78),vec3(1.,.83,.16),smoothstep(.10-ar,.10+ar,an)*smoothstep(.22,.30,rr)*smoothstep(1.52+ar,1.52-ar,rr)); l=mix(l,vec3(.99,.72,.10),smoothstep(1.74-ar,1.74+ar,rr)); float wear=smoothstep(.20,.34,b.r*.6+a.g*.4+.10); c=mix(c,mix(c,l,.93*wear),smoothstep(R+ar,R-ar,rr)); c=mix(c,vec3(.30,.19,.28),ln(rr-R,.035)*.55*wear); } }
#endif
  // tyre marks that wander across the road in pairs
  { float w1=1.7*sin(s*.047)+.8*sin(s*.113+2.), w2=2.6*sin(s*.031+4.)+.7*sin(s*.09); float t1=ln(abs(u-w1)-.70,.085)*smoothstep(.40,.56,texture(uNoise,vec2(.3,s*.011)).r), t2=ln(abs(u-w2)-.70,.075)*smoothstep(.46,.60,texture(uNoise,vec2(.7,s*.009)).g); c*=1.-vec3(.115,.125,.090)*max(t1,t2*.8); }
#ifdef DAWN
  // petals and leaves the wind has left
  { vec2 g=vec2(u,s)/.85, k=floor(g); float h=h21(k+.5); float hn=smoothstep(.45,.75,a.b)+smoothstep(hw-2.2,hw,au); if(h<.42*hn&&nn>0.){ vec2 o=vec2(h21(k+9.1),h21(k+4.7))*.6+.2; vec2 p=(fract(g)-o)*.85; float an=h*90.; p=vec2(p.x*cos(an)-p.y*sin(an),p.x*sin(an)+p.y*cos(an)); float m=length(p*vec2(1.,1.9)); float pk=fract(h*57.); vec3 l=pk<.45?vec3(1.,.60,.50):pk<.62?vec3(1.,.96,.90):pk<.86?vec3(.20,.56,.44):vec3(.50,.84,.86); c=mix(c,l,smoothstep(.115+fw*.4,.095,m)*nn); } }
#else
  // petals and leaves the wind has left
  { vec2 g=vec2(u,s)/.85, k=floor(g); float h=h21(k+.5); float hn=smoothstep(.45,.75,a.b)+smoothstep(hw-2.2,hw,au); if(h<.42*hn&&nn>0.){ vec2 o=vec2(h21(k+9.1),h21(k+4.7))*.6+.2; vec2 p=(fract(g)-o)*.85; float an=h*90.; p=vec2(p.x*cos(an)-p.y*sin(an),p.x*sin(an)+p.y*cos(an)); float m=length(p*vec2(1.,1.9)); float pk=fract(h*57.); vec3 l=pk<.45?vec3(.97,.30,.58):pk<.62?vec3(1.,.62,.78):pk<.86?vec3(.42,.66,.25):vec3(1.,.84,.20); c=mix(c,l,smoothstep(.115+fw*.4,.095,m)*nn); } }
#endif
  return c; }
void main(){
  vec3 n=normalize(vN); float u=vR.x,s=vR.y,hw=vR.z; float au=abs(u); float dist=length(vP-uCam); float near=smoothstep(90.,30.,dist);
  vec4 a=texture(uNoise,vP.xz*.030), b=texture(uNoise,vP.xz*.17), d=texture(uNoise,vP.xz*3.7); float sf=vX.x; vec3 c;
  float fs=fwidth(s)+.0005, fu=fwidth(u)+.0005, aa=fs*.8; float close=smoothstep(30.,8.,dist);
  // where the karts run: toward the inside of a bend, two wheel tracks in a wider polished band
  float rx=u+clamp(vR.w*24.,-1.,1.)*hw*.40; float wob=(a.b-.5)*1.5+(b.b-.5)*.35;
  float trk=lw(abs(rx+wob*.5)-.62,.25,fu*.8+.015)*smoothstep(.14,.30,b.g+d.b*.25); float pol=smoothstep(1.95+fu,1.95-fu,abs(rx)+wob);
#ifdef EVE
  vec3 as,qs,cb,bw;
  { float pl=s/.78; float pf=fract(pl); float pi=h1(floor(pl)); bw=mix(vec3(.800,.560,.385),vec3(.860,.625,.430),step(.4,pi)); bw=mix(bw,vec3(.745,.505,.355),step(.82,pi)); { float gr=abs(fract(u*1.1+pi*7.+(b.b-.5)*1.6)-.5); bw=mix(bw,bw*.90,smoothstep(.05,.02,gr)*near); } bw=mix(vec3(.500,.320,.290),bw,mix(.85,smoothstep(.02,.05+aa,min(pf,1.-pf)),smoothstep(70.,22.,dist))); }
  { // patio: big square flags in two warm greys, moss in the joints
    vec2 pq=vec2(u/2.05,s/2.05); vec2 pf2=fract(pq); float pid=h2(floor(pq)); float pj=min(min(pf2.x,1.-pf2.x),min(pf2.y,1.-pf2.y))*2.05; qs=mix(vec3(.80,.72,.74),vec3(.90,.80,.76),step(.45,pid)); qs=mix(qs,vec3(.72,.63,.70),step(.82,pid)); qs=mix(qs,qs*vec3(.92,.88,.93),smoothstep(.60,.61,a.g+(b.r-.5)*.15)); qs=mix(mix(vec3(.52,.44,.50),vec3(.45,.60,.36),step(.55,a.b)),qs,mix(1.,smoothstep(.05,.075+aa,pj),near));
    qs=mix(qs,qs*1.05,step(.80,d.r)*close); qs=mix(qs,qs*.94,step(.84,d.g)*close);
    // brick laid in herringbone
    vec2 hq=vec2(u,s)/.62; hq=vec2(hq.x+hq.y,hq.y-hq.x)*.7071; vec2 hc=floor(hq); float hm=mod(hc.x-hc.y,4.); vec2 hl; vec2 hid=hc; vec2 hs2; if(hm<2.){ hid.x=hc.x-hm; hl=vec2(hq.x-hid.x,hq.y-hc.y); hs2=vec2(2.,1.);} else { hid.y=hc.y-(3.-hm); hl=vec2(hq.x-hc.x,hq.y-hid.y); hs2=vec2(1.,2.);} float hj=min(min(hl.x,hs2.x-hl.x),min(hl.y,hs2.y-hl.y)); float hi=fract(sin(dot(hid,vec2(27.1,61.7)))*9631.3);
    cb=mix(vec3(.80,.42,.33),vec3(.88,.52,.38),step(.45,hi)); cb=mix(cb,vec3(.68,.33,.32),step(.82,hi)); cb=mix(cb,vec3(.93,.80,.68),(1.-smoothstep(.05,.09+aa,hj))*mix(.25,1.,smoothstep(60.,16.,dist)));
    // the lawn, mown across the road, with chalk down each side
    float ms=smoothstep(.49-aa*.3,.51+aa*.3,abs(fract(s/6.4)-.5)*2.), mu=smoothstep(.48-aa*.3,.52+aa*.3,abs(fract(u/5.2+.25)-.5)*2.); ms=mix(ms,1.-ms,mu); as=mix(vec3(.425,.700,.300),vec3(.580,.825,.340),ms);
    { float gn=smoothstep(26.,9.,dist); // the mower's comb: short leaning blades, every cell its own; daisies and clover where the wheels go least
      if(gn>.01){ vec2 gq=vec2(u/.30,s/.62); gq.x+=.5*mod(floor(gq.y),2.); vec2 gi=floor(gq), gf=fract(gq)-.5; float gh=fract(sin(dot(gi,vec2(41.3,17.9)))*7531.7); float lean=gf.x+(gh-.5)*.5+gf.y*(mix(-.5,.5,ms)); float bl=(1.-smoothstep(.05,.05+aa*2.+.04,abs(lean)-.06*(.5-gf.y)))*step(abs(gf.y),.36)*step(.52,gh); as=mix(as,mix(vec3(.34,.60,.27),vec3(.70,.90,.42),step(.80,gh)),bl*gn*.85);
        vec2 dq=vec2(u,s)/1.45; vec2 di=floor(dq); float dh=fract(sin(dot(di,vec2(27.1,61.7)))*9631.3), dk=fract(dh*57.3); vec2 dc=(fract(dq)-.5-vec2(dh-.5,dk-.5)*.5)*1.45; float dr=length(dc), da=atan(dc.y,dc.x); float want=step(.66-.30*smoothstep(1.5,4.5,au),dh); float pet=.115+.030*cos(da*7.+dh*20.); float e=aa*.5+.004;
        as=mix(as,as*vec3(.72,.80,.80),(1.-smoothstep(pet-e,pet+e,length(dc-vec2(.035,-.045))))*want*gn); as=mix(as,mix(vec3(.99,.98,.95),vec3(.99,.80,.86),step(.7,dk)),(1.-smoothstep(pet-e,pet+e,dr))*want*gn); as=mix(as,vec3(.98,.77,.18),(1.-smoothstep(.045-e,.045+e,dr))*want*gn); } } as=mix(as,as*vec3(.88,.93,.86),smoothstep(.58,.59,a.r+(b.r-.5)*.12)); as=mix(as,vec3(.70,.84,.42),smoothstep(.74,.75,a.g+(b.g-.5)*.2+(1.-smoothstep(0.,2.2,au))*.06)*.75);
    // bed soil: raked across
    float rk2=abs(fract(s/1.15+(b.r-.5)*.25)-.5)*2.; vec3 so=mix(vec3(.52,.33,.285),vec3(.62,.41,.32),smoothstep(.45,.50,rk2)); so=mix(so,vec3(.46,.28,.265),smoothstep(.62,.63,a.g)); so=mix(so,vec3(.80,.63,.50),smoothstep(.925,.94,texture(uNoise,vP.xz*.21).g)*near);
    c=sf<.5?qs:sf<1.5?cb:sf<2.5?as:sf<3.5?bw:so; }
  c=mix(c,c*vec3(.93,.90,.93),trk*(sf<2.5?1.:.4)); c=mix(c,c*vec3(.975,.965,.975),pol*(sf<2.5?1.:0.));
#else
  vec3 bw=vec3(.8,.56,.385);
  if(sf<.5){ // quay paving: small courses of stone, every sixth course one long dark one
    vec2 q=vec2(u/.72,s/.48); float row=floor(q.y); float band=step(4.5,mod(row,6.)); q.x=q.x*mix(1.,.5,band)+.5*mod(row,2.); vec2 f=fract(q); float id=h2(floor(q)+row*.37);
    float j=min(min(f.x,1.-f.x)*.72*mix(1.,2.,band),min(f.y,1.-f.y)*.48); float fj=smoothstep(.26,.09,fs)*smoothstep(.36,.12,fu);
    vec3 qs=mix(vec3(.895,.800,.700),vec3(.930,.845,.745),step(.45,id)); qs=mix(qs,vec3(.845,.730,.640),step(.80,id)); qs=mix(qs,vec3(.955,.880,.785),step(.93,id)); qs=mix(vec3(.905,.815,.715),qs,fj);
    qs=mix(qs,vec3(.800,.668,.610),band*mix(.45,.9,fj)); qs=mix(qs,qs*vec3(.93,.90,.92),smoothstep(.60,.61,a.g+(b.r-.5)*.15));
    float jl=smoothstep(.016,.030+aa*.4,j); qs=mix(vec3(.715,.600,.565),qs,mix(1.,jl,fj));
    qs=mix(qs,min(qs*1.05,vec3(1.)),smoothstep(.085,.06,min(f.y,1.-f.y)*.48)*step(.5,f.y)*jl*fj*close);     // the far edge of each stone catches the light
    qs=mix(qs,qs*.93,step(.90,d.r)*close*(1.-band));                                                       // chips
    qs=mix(qs,qs*vec3(.925,.895,.925),trk); qs=mix(qs,qs*vec3(.972,.962,.972),pol); c=qs; }
  else if(sf<1.5){ // village cobble: rows of small stones, a gutter of long flat stones down the middle
    vec2 cq=vec2(u/.52,s/.39); cq.x+=.5*mod(floor(cq.y),2.); vec2 cf=fract(cq)-.5; float ci=fract(sin(dot(floor(cq),vec2(27.1,61.7)))*9631.3); float cd=length(max(abs(cf)-vec2(.26,.20),0.))/.24; float ca=aa*1.2;
    vec3 cb=mix(vec3(.840,.680,.575),vec3(.885,.735,.620),step(.5,ci)); cb=mix(cb,vec3(.790,.620,.545),step(.85,ci)); vec3 cflat=vec3(.845,.690,.585); cb=mix(cb,vec3(.655,.500,.480),smoothstep(.75-ca,.95+ca,cd)); cb=mix(cb,min(cb*1.06,vec3(1.)),smoothstep(.10,.16,cf.y)*smoothstep(.62,.40,cd)*close);
    { float gy=fract(s/1.04+.5*step(0.,u)); float gj=min(min(gy,1.-gy)*1.04,min(au,.42-au)); float gi=h1(floor(s/1.04+.5*step(0.,u))+step(0.,u)*7.); vec3 gs=mix(vec3(.905,.790,.690),vec3(.870,.745,.655),step(.5,gi)); gs=mix(vec3(.655,.500,.480),gs,smoothstep(.016,.034+aa*.4,gj)); cb=mix(cb,gs,step(au,.42)); }
    cb=mix(cflat,cb,smoothstep(52.,16.,dist)); cb=mix(cb,cb*vec3(1.05,1.05,1.04),smoothstep(.5,.51,a.r));
    cb=mix(cb,cb*vec3(.93,.90,.93),trk); cb=mix(cb,cb*vec3(.975,.965,.975),pol); c=cb; }
  else if(sf<2.5){ // asphalt: calm warm mauve; newer patches, sealed cracks and grit near the camera, rubber on the line
    vec3 as=vec3(.655,.612,.668); as=mix(as,vec3(.678,.636,.688),smoothstep(.55,.56,a.r+(b.r-.5)*.10)); { float seam=abs(fract(s/14.+.25)-.5)*14.; as=mix(as,as*.90,smoothstep(.07,.04,abs(seam-3.5))*near); as=mix(as,as*vec3(1.045,1.03,1.02),step(au,hw*.30)); }
    { float pc=floor(s/17.), ps=fract(s/17.)*17.; float on=step(.5,h1(pc)); float px=(h1(pc+.5)-.5)*hw*1.2, pw=1.0+h1(pc+.3)*1.2, pl=1.8+h1(pc+.7)*4.5; float pin=lw(u-px,pw,fu)*lw(ps-8.5,pl,fs), pi2=lw(u-px,pw-.07,fu)*lw(ps-8.5,pl-.07,fs);
      as=mix(as,as*vec3(.935,.93,.95),pin*on*near); }
    as=mix(as,as*1.06,step(.86,d.r)*close); as=mix(as,as*.94,step(.89,d.g)*close);       // grit
    as=mix(as,as*vec3(.885,.86,.90),trk); as=mix(as,as*vec3(.955,.945,.96),pol); c=as; }
  else { // boardwalk
    float pw=.44; float pl=s/pw; float pf=fract(pl); float pr=floor(pl); float pi=h1(pr); float jf=smoothstep(.45,.12,fs/pw); float bu=(u+hw)/2.6+pi*5.; float pj=h2(vec2(pr,floor(bu)));
    bw=mix(vec3(.800,.560,.385),vec3(.862,.628,.432),step(.42,pj)); bw=mix(bw,vec3(.742,.502,.352),step(.84,pj)); bw=mix(bw,vec3(.835,.612,.455),step(.93,pj));
    { float pg=h2(vec2(floor(pl*.2),floor((u+hw)/3.1))); bw=mix(mix(vec3(.800,.566,.388),vec3(.838,.598,.412),pg),bw,jf); }
    { float gr=abs(fract(pf*2.+pi*7.+(b.b-.5)*.5)-.5); bw=mix(bw,bw*.935,smoothstep(.09,.03,gr)*close); }
    { float be=min(fract(bu),1.-fract(bu))*2.6; bw=mix(bw,vec3(.56,.37,.30),smoothstep(.030,.012,be)*jf*.8); }
    bw=mix(vec3(.56,.37,.30),bw,mix(.95,smoothstep(.025,.075+fs/pw,min(pf,1.-pf)),jf));
    { float nl=abs(abs(u)-hw*.62); float nd=length(vec2(nl,(pf-.5)*pw)); bw=mix(bw,bw*.72,smoothstep(.05,.035,nd)*close); }   // nail heads
    bw=mix(bw,vec3(.985,.875,.64),smoothstep(.0,.02,au-hw+1.1-(a.g-.35)*4.5-(b.r-.5)*.6)*step(sf,3.5)); // sand drifting in, but not out on a pier
    
#ifdef DAWN
    if(sf>2.5)
#else
    if(sf>3.5)
#endif
    { float lu=dot(bw,vec3(.5,.4,.3)); vec3 dw=mix(vec3(.43,.45,.52),vec3(.87,.86,.82),clamp((lu-.46)*2.86,0.,1.)); dw=mix(dw,vec3(.97,.93,.84),step(.9,fract(sin(floor(pl)*37.3)*911.7))*step(.6,lu)*smoothstep(46.,16.,dist)); dw=mix(vec3(.80,.79,.76),dw,smoothstep(80.,26.,dist)); dw=mix(dw,vec3(.20,.70,.72),smoothstep(hw-.62,hw-.56,au)*smoothstep(hw-.06,hw-.12,au)); bw=dw; }
    c=bw; }
#ifdef DAWN
  if(uUp<.5&&sf<2.5){ float lu=dot(c,vec3(.4,.4,.2)); c=sf<.5?mix(vec3(.40,.60,.68),mix(vec3(.735,.895,.875),vec3(.985,.900,.865),step(.70,a.b+(b.g-.5)*.2)),smoothstep(.58,.80,lu)):mix(vec3(.60,.42,.52),vec3(.955,.790,.745),smoothstep(.46,.72,lu)); }
#endif
#endif
  if(uUp>.5) c=upRoad(c,u,s,hw,sf,dist,a,b);
  // worn, sandy edges and painted arrows that warn of the bend
  { float g=smoothstep(.0,.02,au-hw+.75-(b.g-.45)*1.5-(a.r-.4)*1.2); c=mix(c,mix(c,
#ifdef EVE
vec3(.45,.66,.32),.75),g*(sf<1.5?1.:0.)
#else
vec3(.93,.83,.66),.60),g*(sf<2.5?1.:0.)
#endif
); }
  float chip=mix(1.,step(.17,d.b+(b.r-.5)*.2),close);   // paint is chipped close to
  if(abs(vX.y)>.5){ float dd=vX.y; float q0=s/7.; float cell=fract(q0)*7.; float x=u*dd; float ch=abs(abs(cell-3.)*1.15+x*1.0-.2); float m1=step(ch,.42)*step(abs(cell-3.),1.45); c=mix(c,vec3(1.,.96,.84),m1*.92*smoothstep(80.,40.,dist)*chip); }
  // edge line + kerb
  float ed=ln(au-hw+.42,.11); c=mix(c,vec3(1.,.975,.90),ed*step(sf,2.5)*chip);
  float kb=step(hw,au), ko=au-hw; float bend=smoothstep(.016,.020,abs(vR.w)); float ka=fwidth(s/2.6); float st2=smoothstep(.5-ka,.5+ka,abs(fract(s/2.6)-.5)*2.);
  vec3 kc=mix(mix(vec3(.99,.96,.89),vec3(.955,.905,.83),step(.5,h1(floor(s/1.3)))),
#ifdef EVE
mix(vec3(.16,.36,.80),vec3(1.,.95,.84),st2),max(bend,.0))
#else
mix(mix(
#ifdef DAWN
vec3(.96,.34,.56)
#else
vec3(.93,.29,.27)
#endif
,vec3(.10,.62,.68),step(3.5,sf)),vec3(1.,.97,.90),st2),bend)
#endif
;
#ifdef DAWN
  if(uUp>.5) kc=mix(mix(sf<.5?vec3(1.,.62,.52):vec3(.24,.72,.74),vec3(1.,.97,.92),st2),kc,bend);
#elif !defined(EVE)
  if(uUp>.5) kc=mix(mix(sf<.5?vec3(.13,.60,.63):sf<1.5?vec3(.90,.44,.30):vec3(.98,.76,.16),vec3(1.,.97,.90),st2),kc,bend);
#endif
  { float kq=fract(s/1.3); float kj=min(kq,1.-kq)*1.3; float kf=smoothstep(64.,22.,dist);
    kc=mix(kc,kc*vec3(.74,.68,.78),smoothstep(.022+aa*.5,.010,kj)*kf);                                   // joints between the kerb stones
    kc=mix(kc,kc*vec3(.86,.80,.88),bend*step(.60,a.g+(d.r-.5)*.5)*smoothstep(.62,.30,ko)*.9);            // rubber where karts ride it
    kc=mix(kc,kc*vec3(.90,.86,.92),smoothstep(.76-fu,.76+fu,ko));                                         // the outer chamfer
    kc=mix(kc,min(kc*1.05,vec3(1.)),lw(ko-.155,.03,fu)*kf);                                               // the lit arris
    kc=mix(kc,kc*vec3(.70,.64,.80),smoothstep(.115+fu,.115-fu,ko)); }                                     // the face that rises from the road, in shade
  c=mix(c,kc,kb); c=mix(c,vec3(.30,.19,.28),ln(au-hw,.035)*smoothstep(110.,30.,dist));
  // centre dashes on asphalt
  c=mix(c,vec3(1.,.93,.70),ln(u,.09)*step(fract(s/6.),.45)*chip
#ifdef EVE
*0.);
#else
*step(1.5,sf)*step(sf,2.5)*.9*(1.-uUp));
#endif

  // start line
  { float z=s; if(z>0.&&z<2.4&&au<hw){ float k=mod(floor(z/.8)+floor((u+40.)/.8),2.); c=mix(vec3(.20,.13,.22),vec3(1.,.98,.93),k); } if(au<hw&&(abs(z-2.55)<.12||abs(z+.15)<.12)) c=vec3(.93,.29,.27); }
  float lip=smoothstep(.0,.03,au-hw-.925); c=mix(c,mix(vec3(.30,.19,.28),
#ifdef EVE
vec3(.60,.78,.36),smoothstep(.05,.08,au-hw-.925)
#else
mix(vec3(.93,.80,.62),bw*vec3(.84,.80,.84),step(3.5,sf)),smoothstep(.05,.08,au-hw-.925)
#endif
),lip); n=normalize(mix(n,vec3(0.,1.,0.),lip));
  float vis=max(sunVis(vP,n),lip*.75);
#if !defined(EVE) && !defined(DAWN)
  if(uUp>.5&&vis<.95&&sf>1.5&&sf<2.5&&s<566.){ // sun coins: the light that comes through leaves, in clusters
    float cl=.25+.65*smoothstep(.36,.54,texture(uNoise,vP.xz*.045+.37).r), sp=0.; for(int i=0;i<2;i++){ float cs=i==0?.84:.52; vec2 g=(i==0?vP.xz:vP.zx+3.1)/cs, k=floor(g); float h=h21(k+float(i)*5.); vec2 of=vec2(h21(k+2.3),h21(k+6.1))*.44+.28; vec2 q=(fract(g)-of)*cs; q=vec2(q.x*.8+q.y*.6,q.y*.8-q.x*.6)*vec2(1.,1.45); float R=cs*(.12+.18*h)*cl*step(.28,h); float l=length(q), w=fwidth(l)+.016; sp=max(sp,smoothstep(R+w,R-w,l)*step(.02,R)); } vis=max(vis,max(.10,sp*.72*smoothstep(60.,24.,dist))); }
#endif
  o=vec4(fogIt(toon(c,n,vP,1.,vis),vP),1.);
}`,Ip=us+`in vec3 vP; in vec3 vN; in vec4 vR; in vec2 vX; out vec4 o;
void main(){ float u=vR.x, v=vR.y; float HW=vR.z, LN=vR.w; float X=u*HW, Y=v*LN; float ex=HW-abs(X), ey=min(Y,LN-Y), e=min(ex,ey); float fe=fwidth(e)+.001;
  if(vX.x>1.5){ // a short cut: lemon yellow arrows between two dashed lines
    float fy=fwidth(Y)+.001, fx=fwidth(X)+.001; float cy=fract(Y/3.2)*3.2; vec4 d=texture(uNoise,vP.xz*3.7); float ch=smoothstep(.15+fy,.15-fy,abs(cy-2.1+abs(X)*.62))*smoothstep(1.05+fx,1.05-fx,abs(X))*step(.20,d.b); float bd=smoothstep(.07+fx,.07-fx,abs(ex-.22))*step(.42,fract(Y/1.5))*step(.12,d.b);
    float m=max(ch,bd)*smoothstep(.2,1.6,ey); if(m<.5) discard; vec3 c=mix(vec3(1.,.975,.88),vec3(1.,.86,.34),step(.5,ch)); float vis=sunVis(vP,vec3(0.,1.,0.)); o=vec4(fogIt(c*mix(vec3(.72,.70,.90),vec3(1.,.985,.945),vis),vP),1.); return; }
  if(vX.x>.5){ // where a leap comes down: a hatched line to aim for, then three arrows pointing on
    vec4 d=texture(uNoise,vP.xz*3.7); float fy=fwidth(Y)+.001, fx=fwidth(X)+.001; float bar=smoothstep(.55+fy,.55-fy,abs(Y-1.0))*step(.5,fract((X+Y*.6)/1.1)); float cy=fract((Y-2.6)/2.7)*2.7; float ch=smoothstep(.34+fy,.34-fy,abs(cy-1.9+abs(X)*.55))*step(2.6,Y)*step(abs(X),1.9)*step(Y,10.6);
    float m=max(bar,ch)*step(.07,d.b)*smoothstep(0.,.3,ex); if(m<.5) discard; vec3 c=vec3(1.,.96,.84); float vis=sunVis(vP,vec3(0.,1.,0.)); o=vec4(fogIt(c*mix(vec3(.72,.70,.90),vec3(1.,.985,.945),vis),vP),1.); return; }
  float k=fract(v*3.-uTime*2.6+abs(u)*.75); float w=fwidth(v*3.)+.02; float ch=smoothstep(.0,w,k)*smoothstep(.5+w,.5,k);
  vec3 c=mix(vec3(1.,.42,.16),vec3(1.,.88,.20),ch); c=mix(c,vec3(1.,.97,.62),ch*smoothstep(.37-w,.37,k));        // the leading edge of each chevron is the brightest
  c=mix(c,vec3(.90,.29,.15),(1.-ch)*smoothstep(.62+w,.62,k)*smoothstep(.5,.5+w,k));                                   // and it throws a deeper band behind it
  
  c=mix(c,c*.80,smoothstep(.36+fe,.36-fe,e));                                                                         // the frame's shadow on the plate
  vec3 fr=mix(vec3(1.,.975,.90),vec3(.93,.885,.82),smoothstep(.12+fe,.12-fe,e)); c=mix(c,fr,smoothstep(.27+fe,.27-fe,e));   // cream frame, a darker outer step
  { vec2 bq=vec2(ex-.135,(fract(Y/.9167)-.5)*.9167); if(ey<ex) bq=vec2(ey-.135,(fract((X+HW)/.85)-.5)*.85); float bd=length(bq); c=mix(c,vec3(.50,.36,.44),smoothstep(.062,.05,bd)); c=mix(c,vec3(.93,.90,.90),smoothstep(.03,.02,length(bq-vec2(.012,.012)))); }  // bolts
  c=mix(c,vec3(.32,.12,.22),smoothstep(.05+fe,.05-fe,e));
  float vis=sunVis(vP,vec3(0.,1.,0.)); o=vec4(fogIt(c*mix(vec3(.80,.74,.92),vec3(1.05,1.,.95),vis),vP),1.); }`,Lp="precision highp float; uniform mat4 projectionMatrix, viewMatrix; uniform vec3 uCam; in vec3 position; out vec3 vP; void main(){ vec3 p=position; vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }",Np=us+`in vec3 vP; out vec4 o; uniform sampler2D uH; uniform vec4 uHG;
float web(vec2 p){ return texture(uNoise,p).a; }
void main(){
  vec2 uv=(vP.xz-uHG.xy)*uHG.zw; float h=-6.; if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.) h=mix(-6.,texture(uH,uv).r,smoothstep(0.,.04,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y))));
  vec3 V=uCam-vP; float d=length(V); V/=d; float near=smoothstep(260.,40.,d); float t=uTime;
  vec4 a=texture(uNoise,vP.xz*.013+vec2(t*.004,-t*.003)); vec2 wob=(texture(uNoise,vP.xz*.035+vec2(t*.013,t*.010)).rg-.5);
  float dep=-h+(a.r-.5)*2.2;

#ifdef EVE
  vec3 c=mix(vec3(.10,.62,.84),vec3(.24,.78,.90),step(.5,a.r)); { vec2 tq=abs(fract((vP.xz+wob*1.6)*.42)-.5); c=mix(c,vec3(.50,.92,.96),smoothstep(.43,.46,max(tq.x,tq.y))*.8); }
#elif defined(DAWN)
  vec3 c=vec3(.05,.24,.46); c=mix(c,vec3(.04,.36,.56),smoothstep(5.6,5.5,dep)); c=mix(c,vec3(.03,.52,.64),smoothstep(4.1,4.0,dep)); c=mix(c,vec3(.08,.74,.74),smoothstep(2.5,2.42,dep)); c=mix(c,vec3(.42,.96,.82),smoothstep(1.15,1.08,dep));
#else
  vec3 c=vec3(.055,.42,.74); c=mix(c,vec3(.05,.55,.80),smoothstep(5.6,5.5,dep)); c=mix(c,vec3(.10,.69,.82),smoothstep(4.1,4.0,dep)); c=mix(c,vec3(.27,.82,.83),smoothstep(2.5,2.42,dep)); c=mix(c,vec3(.58,.92,.84),smoothstep(1.15,1.08,dep));
#endif
  c=mix(c,c*vec3(.88,.95,.98),smoothstep(.56,.57,a.g)*near);
  // drawn wave lines: thin web, broken up by a slow mask
  float w1=web(vP.xz*.045+wob*.35+vec2(t*.012,0.)); float ma=texture(uNoise,vP.xz*.009-vec2(t*.006,0.)).b; float th=mix(.93,.86,smoothstep(3.,1.,dep)); float fw=fwidth(w1)*1.2+.012; c=mix(c,mix(c,vec3(.93,1.,.98),.80),smoothstep(th,th+fw,w1)*smoothstep(.42,.52,ma+smoothstep(3.5,1.,dep)*.2)*near);
  // shore foam: a solid lip and two travelling lines
  float sh=-h+(wob.x)*.7; float pul=fract(t*.13); float lip=smoothstep(.34,.28,sh+.10*sin(t*1.1+vP.x*.3)); 
  float l1=mix(.4,2.6,pul); float f1=smoothstep(.13,.09,abs(sh-l1))*(1.-pul)*step(.30,web(vP.xz*.08)); float p2=fract(pul+.5); float f2=smoothstep(.12,.08,abs(sh-mix(.4,2.6,p2)))*(1.-p2)*step(.30,web(vP.xz*.08+.4));
  c=mix(c,vec3(1.,.995,.96),clamp(lip+(f1+f2)*1.3,0.,1.));
  // sun road: hard sparkles that gather toward the sun
  vec3 sd=normalize(vec3(uSun.x,0.,uSun.z)); float al=max(dot(-V,normalize(vec3(uSun.x,-.12,uSun.z))),0.); float sp=texture(uNoise,vec2(vP.x*.05,vP.z*.05)+vec2(t*.02,-t*.013)).r*texture(uNoise,vP.zx*.071-vec2(t*.016,t*.02)).g; float lim=mix(.46,.20,pow(al,5.)); c=mix(c,vec3(1.,.965,.80),smoothstep(lim,lim+.02,sp)*smoothstep(.55,.9,al)*.9);
  float vis=sunVis(vP,vec3(0.,1.,0.)); c*=mix(vec3(.66,.72,.88),vec3(1.),vis);
  float fr=pow(1.-max(V.y,0.),5.); 
#ifdef EVE
c=mix(c,vec3(1.,.70,.56),fr*.65);
#elif defined(DAWN)
c=mix(c,vec3(.98,.60,.58),fr*.50);
#else
c=mix(c,vec3(.55,.86,.94),fr*.42);
#endif

  o=vec4(fogIt(c,vP),1.);
}`,Dp="precision highp float; uniform mat4 projectionMatrix, viewMatrix; in vec3 position; out vec3 vD; void main(){ vD=position; vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=q.xyww; }",Up=us+`in vec3 vD; out vec4 o;
void main(){ vec3 d=normalize(vD); vec3 c=skyCol(d); float s=dot(d,uSun); 
#ifdef EVE
c+=vec3(.22,.16,.0)*pow(max(s,0.),8.); c=mix(c,vec3(1.,.92,.58),smoothstep(.965,.966,s)*.30); c=mix(c,vec3(1.,.92,.60),smoothstep(.980,.981,s)*.45); c=mix(c,vec3(1.,.98,.80),smoothstep(.9905,.9912,s)); { vec2 q=vec2(atan(d.x,d.z)*18.,d.y*24.); vec2 f=fract(q)-.5; float id=fract(sin(dot(floor(q),vec2(12.9,78.2)))*43758.5); c=mix(c,vec3(1.,.97,.86),step(.90,id)*smoothstep(.10,.07,length(f)*(1.+id))*smoothstep(.34,.55,d.y)); }
#elif defined(DAWN)
{ vec2 q=vec2(atan(d.x,d.z)*20.,d.y*26.); vec2 f=fract(q)-.5; float id=fract(sin(dot(floor(q),vec2(12.9,78.2)))*43758.5); c=mix(c,vec3(.86,.98,1.),step(.84,id)*smoothstep(.09,.06,length(f)*(1.+id))*smoothstep(.24,.46,d.y)); } c+=vec3(.26,.13,.04)*pow(max(s,0.),7.); c=mix(c,vec3(1.,.93,.74),smoothstep(.972,.973,s)*.28); c=mix(c,vec3(1.,.95,.80),smoothstep(.984,.985,s)*.45); c=mix(c,vec3(1.,.99,.90),smoothstep(.9925,.9932,s));
#else
c+=vec3(.20,.13,.02)*pow(max(s,0.),12.); c=mix(c,vec3(1.,.985,.88),smoothstep(.9972,.9978,s)); c=mix(c,vec3(1.,.95,.74),smoothstep(.9925,.9930,s)*.30); c=mix(c,vec3(1.,.93,.70),smoothstep(.982,.983,s)*.14);
#endif

  o=vec4(c,1.); }`,zp=`precision highp float; uniform mat4 projectionMatrix, viewMatrix; in vec3 position; in vec4 i0; in vec4 i1; in vec4 i2; out vec2 vQ; out vec4 vC; flat out float vS; out vec3 vP;
void main(){ vQ=position.xy; vC=i1; vS=i2.x; float r=i2.y; vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); vec2 q=position.xy*smoothstep(1.2,4.2,-(viewMatrix*vec4(i0.xyz,1.)).z); float st=i2.z; q.y*=1.+st; float c=cos(r),s=sin(r); q=vec2(q.x*c-q.y*s,q.x*s+q.y*c)*i0.w; vP=i0.xyz+rt*q.x+up*q.y; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); { vec4 nq=projectionMatrix*(viewMatrix*vec4(vP,1.)+vec4(0.,0.,min(.55,i0.w*1.3),0.)); gl_Position.z=nq.z/nq.w*gl_Position.w; } }`,kp=us+`in vec2 vQ; in vec4 vC; flat in float vS; in vec3 vP; out vec4 o;
void main(){ float r=length(vQ); vec3 c=vC.rgb; float a=0.; float w=fwidth(r)*1.2;
  if(vS<.5){ // puff: a little three-lobed cloud, two tones
    float d=min(min(length(vQ-vec2(-.30,-.18))-.52,length(vQ-vec2(.34,-.22))-.46),length(vQ-vec2(.04,.26))-.56); w=fwidth(d); a=smoothstep(w,-w,d);
    float k=min(min(length(vQ-vec2(-.24,-.04))-.42,length(vQ-vec2(.38,-.08))-.34),length(vQ-vec2(.08,.36))-.46); c=mix(c*vec3(.80,.77,.90),c,smoothstep(w,-w,k)); }
  else if(vS<1.5){ // star spark
    vec2 q=abs(vQ); float k=q.x*q.y*9.+r; a=smoothstep(.72,.72-w*2.,k); c=mix(vec3(1.),c,smoothstep(.16,.24,k)); a*=step(.02,vC.a); }
  else if(vS<2.5){ // streak
    a=smoothstep(1.,.2,abs(vQ.x))*smoothstep(1.,.75,abs(vQ.y)); a=step(.45,a)*vC.a; }
  else if(vS<3.5){ // ring
    float t=1.-vC.a; float R=mix(.35,.95,t); a=smoothstep(w,0.,abs(r-R)-.10*(1.-t)-.01); }
  else if(vS<4.5){ // confetti
    a=step(abs(vQ.x),.8)*step(abs(vQ.y),.45); }
  else { a=smoothstep(1.,0.,r); a=a*a*vC.a; } // glow
  if(a<.02) discard; o=vec4(c,a); }`,Fp="precision highp float; uniform mat4 projectionMatrix, viewMatrix; uniform float uTime; in vec3 position; in vec3 al; out vec3 vA; void main(){ vA=vec3(al.x,al.y,uTime-al.z); gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); gl_Position.z-=.0008*gl_Position.w; }",Op="precision highp float; in vec3 vA; out vec4 o; void main(){ float e=1.-abs(vA.y); float al=vA.x*smoothstep(0.,.6,e)*(1.-.5*smoothstep(.2,1.5,vA.z))*(1.-smoothstep(1.5,4.2,vA.z))*.40; o=vec4(.27,.18,.29,al); }",Bp=us+"in vec3 vP; in vec3 vN; in vec4 vR; in vec2 vX; out vec4 o; uniform sampler2D uTex; void main(){ vec4 t=texture(uTex,vR.xy); if(t.a<.5) discard; vec3 n=normalize(vN); o=vec4(fogIt(t.rgb/max(t.a,.01)*1.02,vP),1.); }",Hp="precision highp float; uniform vec2 uRes; in vec3 position; in vec2 uv; in vec4 col; out vec2 vU; out vec4 vC; void main(){ vU=uv; vC=col; gl_Position=vec4(position.x/uRes.x*2.-1.,1.-position.y/uRes.y*2.,0.,1.); }",Vp="precision highp float; in vec2 vU; in vec4 vC; out vec4 o; uniform sampler2D uTex; void main(){ vec4 t=texture(uTex,vU); o=t*vec4(vC.rgb*vC.a,vC.a); }";var{sin:Ue,cos:ui,floor:we,min:nn,max:Ki,abs:Je,hypot:Un,PI:Kh,sqrt:k_}=Math,at=(a,t=0,e=1)=>a<t?t:a>e?e:a,xt=(a,t,e)=>a+(t-a)*e,Il=(a,t,e)=>(e=at((e-a)/(t-a)),e*e*(3-2*e)),rn=a=>()=>(a=Math.imul(a,1103515245)+12345&2147483647)/2147483647;function K0(){let t=new Uint8Array(262144),e=rn(99);for(let o=0;o<3;o++){let l=new Float32Array(65536),h=1;for(let f of[4,8,16,32,64]){let y=new Float32Array(f*f);for(let v=0;v<f*f;v++)y[v]=e();for(let v=0;v<256;v++){let g=v/256*f,b=we(g),M=g-b;M=M*M*(3-2*M);let S=b*f,E=(b+1)%f*f;for(let _=0;_<256;_++){let w=_/256*f,T=we(w),A=w-T;A=A*A*(3-2*A);let R=(T+1)%f;l[v*256+_]+=h*xt(xt(y[S+T],y[S+R],A),xt(y[E+T],y[E+R],A),M)}}h*=.5}let c=new Uint32Array(256*256);for(let f=0;f<c.length;f++)c[f]=f;let u=new Uint32Array(4097),d=1e9,p=-1e9;for(let f of l)f<d&&(d=f),f>p&&(p=f);for(let f of l)u[we((f-d)/(p-d)*4095)]++;let m=0,x=new Float32Array(4096);for(let f=0;f<4096;f++)m+=u[f],x[f]=m/(256*256);for(let f=0;f<l.length;f++)t[f*4+o]=x[we((l[f]-d)/(p-d)*4095)]*255}let i=12,s=[],n=[];for(let o=0;o<i*i;o++)s.push(.15+e()*.7),n.push(.15+e()*.7);for(let o=0;o<256;o++)for(let l=0;l<256;l++){let h=l/256*i,c=o/256*i,u=we(h),d=we(c),p=9,m=9;for(let x=-1;x<=1;x++)for(let f=-1;f<=1;f++){let y=(d+x+i)%i*i+(u+f+i)%i,v=Un(u+f+s[y]-h,d+x+n[y]-c);v<p?(m=p,p=v):v<m&&(m=v)}t[(o*256+l)*4+3]=255*(1-at((m-p)*1.25))}let r=new Xi(t,256,256,bi);return r.wrapS=r.wrapT=ar,r.magFilter=Le,r.minFilter=Ni,r.generateMipmaps=!0,r.anisotropy=4,r.needsUpdate=!0,r}var Z0={day:{sun:[-.64,.5,.5],defs:{},shd:[.7,.74,.92],mid:[.885,.895,.975],lit:[1,.985,.945],glo:[1,1,.99],hz:[.93,.91,.9],far:[[.5,.66,.86],[.58,.73,.9]],mist:".80,.88,.93",floor:2.6,tuft:[2.5,15,.42,.42],dust:[1,.95,.85]},evening:{sun:[-.72,.4,.46],defs:{EVE:1},shd:[.6,.46,.74],mid:[.9,.6,.7],lit:[1,.8,.62],glo:[1,.93,.72],hz:[1,.78,.56],far:[[.4,.34,.62],[.52,.41,.68]],mist:".98,.70,.58",floor:.9,tuft:[1.7,13,.75,.95],dust:[1,.9,.66]},dawn:{sun:[-.56,.36,-.62],defs:{DAWN:1},shd:[.2,.4,.62],mid:[.52,.52,.72],lit:[1,.7,.62],glo:[1,.88,.7],hz:[1,.7,.62],far:[[.14,.32,.5],[.22,.44,.6]],mist:".70,.58,.68",floor:2.6,tuft:[2.5,15,.42,.42],dust:[1,.93,.84]}};function Wp(a,t="day"){let e=Z0[t],i=(h,c)=>{let u=new li(h,c,{depthBuffer:!0,stencilBuffer:!1,generateMipmaps:!1,minFilter:yi,magFilter:yi,format:_r}),d=new Mn(h,c,Is);return d.compareFunction=ba,d.magFilter=d.minFilter=Le,u.depthTexture=d,u},s=new k(...e.sun).normalize(),n=i(a.shadow,Math.round(a.shadow*.72)),r=i(a.dyn,a.dyn),o={uSun:{value:s},uCam:{value:new k},uTime:{value:0},uQ:{value:new se(a.taps,a.grass,0,0)},uSh0:{value:n.depthTexture},uSh1:{value:r.depthTexture},uShM0:{value:new Rt},uShM1:{value:new Rt},uNoise:{value:K0()},uRes:{value:new ct(1,1)},uInk:{value:1},uKart:{value:new k},uRim:{value:1},uFlash:{value:new se(1,1,1,0)},uUp:{value:0}};return{U:o,mat:(h,c,u={})=>{let{defs:d={},uni:p={},...m}=u;return new En({glslVersion:Pn,vertexShader:h,fragmentShader:c,defines:{...e.defs,...d},uniforms:{...o,...p},...m})},rt0:n,rt1:r,sun:s,look:e}}var Zh=a=>{let t=atob(a.data),e=t.length,i=new Uint8Array(e);for(let s=0;s<e;s++)i[s]=t.charCodeAt(s);return{bin:i.buffer,meta:a.meta}},ae=(a,t,e=!1)=>new Qt(a,t,e);function di(a){let t=new Nt;return t.setAttribute("position",ae(a.p,3)),t.setAttribute("nrm",ae(a.n,4,!0)),t.setAttribute("col",ae(a.c,4,!0)),t.setAttribute("prm",ae(a.m,4,!0)),a.h&&t.setAttribute("hull",ae(a.h,4,!0)),a.b&&t.setAttribute("bone",ae(a.b,4)),t.setIndex(ae(a.i,1)),t}function Ma(a,t,e){let i=t.n,s=new DataView(a,t.vo,i*24),n=new Float32Array(i*3),r=new Int8Array(i*4),o=new Uint8Array(i*4),l=new Uint8Array(i*4),h=new Int8Array(i*4),c=e?new Float32Array(i*4):new Uint8Array(i);for(let d=0;d<i;d++){let p=d*24;for(let m=0;m<3;m++)n[d*3+m]=s.getInt16(p+m*2,!0)/t.Q,r[d*4+m]=s.getInt8(p+6+m),h[d*4+m]=s.getInt8(p+9+m);for(let m=0;m<4;m++)o[d*4+m]=s.getUint8(p+12+m),l[d*4+m]=s.getUint8(p+16+m);e?(c[d*4]=s.getUint8(p+20),c[d*4+1]=s.getUint8(p+21),c[d*4+2]=s.getUint8(p+22)/255):c[d]=s.getUint8(p+20)}let u=t.big?new Uint32Array(a.slice(t.io,t.io+t.ni*4)):new Uint16Array(a.slice(t.io,t.io+t.ni*2));return{p:n,n:r,c:o,m:l,h,b:c,i:u}}var Pl=class{constructor(t,e,i,s,n,r,o=null){this.up=!1,this.upr=o,this.trk=r,this.cm=t,this.meta=i,this.q=n;let l=this.scene=new os;l.matrixWorldAutoUpdate=!0,this.lib={};for(let u in i.lib)this.lib[u]=this.split(Ma(e,i.lib[u],!1),/house|shop|far|crates|stall|tower|statue|fishboat|lamp|barrel|fence|shed|kennel|big/.test(u));let h=i.track;this.track={N:h.N,ds:h.ds,L:h.L,g0:h.g0,g1:h.g1,tag:h.tag,a:new Float32Array(e.slice(h.o,h.o+h.N*40))};let c=i.grid;this.H=new Int16Array(e.slice(c.h,c.h+c.NX*c.NZ*2)),this.M=new Uint8Array(e.slice(c.m,c.m+c.NX*c.NZ*4)),this.G=c,this.mToon=t.mat(fe,Ve),this.mHull=t.mat(fe,ds,{defs:{HULL:1},side:he}),this.mDepth=t.mat(en,sn,{side:ne,colorWrite:!1}),this.shadowScene=new os,this.hulls=[],this.sky(),this.terrain(),this.sea(),this.road(),this.tiles(),this.grass(),this.dyn(),this.crowd(),this.signs(s),this.bakeShadow=!0}split(t,e){let i=[],s=[],n=[],r=[],o=t.p,l=t.i,h=(c,u)=>Un(o[c*3]-o[u*3],o[c*3+1]-o[u*3+1],o[c*3+2]-o[u*3+2]);for(let c=0;c<l.length;c+=3){let u=l[c],d=l[c+1],p=l[c+2],m=e&&Ki(h(u,d),h(d,p),h(p,u))<.62;(m?s:i).push(u,d,p),Ki(t.m[u*4+3],t.m[d*4+3],t.m[p*4+3])>16&&(m?r:n).push(u,d,p)}return t.big=i,t.small=s,t.hb=n,t.hs=r,t}h(t,e){let i=this.G,s=at((t-i.X0)/i.CS,0,i.NX-1.01),n=at((e-i.Z0)/i.CS,0,i.NZ-1.01),r=we(s),o=we(n),l=s-r,h=n-o,c=this.H,u=o*i.NX+r;return xt(xt(c[u],c[u+1],l),xt(c[u+i.NX],c[u+i.NX+1],l),h)/200}add(t,e,i=0,s=!0){let n=new At(t,e);if(n.renderOrder=i,n.matrixAutoUpdate=!1,this.scene.add(n),s){let r=new At(t,this.mDepth);r.matrixAutoUpdate=!1,this.shadowScene.add(r)}return n}sky(){let t=this.cm,e=new mr(500,32,20),i=new At(e,t.mat(Dp,Up,{side:he,depthWrite:!1}));i.renderOrder=-10,i.frustumCulled=!1,this.scene.add(i);let s=t.look,n=s.hz,r=s.defs.EVE,o=Math.atan2(t.sun.x,t.sun.z),l=f=>{let y=rn(31),v=[],g=[],b=[],M=.3,S=(P,D,U,V,Y,it,O=f?14:22)=>{let K=v.length/3,J=(Z,W)=>{W=Ki(W,it-M*.035*Je(Ue(Z*7/M+it*90)));let G=900;v.push(Ue(Z)*ui(W)*G,Ue(W)*G,ui(Z)*ui(W)*G);let rt=Il(.17,0,W);g.push(xt(Y[0],n[0],rt*.62),xt(Y[1],n[1],rt*.62),xt(Y[2],n[2],rt*.62))};J(P,D);for(let Z=0;Z<=O;Z++){let W=Z/O*2*Kh;J(P+ui(W)*U/ui(D),D+Ue(W)*V)}for(let Z=1;Z<=O;Z++)b.push(K,K+Z+1,K+Z)},E=s.shd,_=s.mid,w=s.lit,T=s.glo,A=(P,D,U,V,Y,it=1)=>{M=U;let O=Ue(o-P)>0?1:-1;ui(o-P)>.93&&(O*=.4),V*=.68;let K=[];for(let J=0;J<Y;J++){let Z=(J+.5)/Y*2-1,W=Math.pow(Ki(0,1-Je(Z)**1.8),.7),G=1+we(W*3.2*it);for(let rt=0;rt<G;rt++){let dt=U*(.105+.095*W+.045*y())*(1-.12*rt);K.push([P+Z*U*(1-.24*rt)+(y()-.5)*U*.08,D+rt*V*.27*(1-.1*rt)+dt*.3+y()*V*.08,dt])}}K.sort((J,Z)=>Z[1]-J[1]);for(let J of K)S(J[0],J[1],J[2],J[2],E,D);for(let J of K)S(J[0]+O*J[2]*.13,J[1]+J[2]*.17,J[2]*.89,J[2]*.87,_,D+V*.05);for(let J of K)S(J[0]+O*J[2]*.27,J[1]+J[2]*.32,J[2]*.7,J[2]*.68,w,D+V*.16);for(let J of K)y()<.6&&S(J[0]+O*J[2]*.4,J[1]+J[2]*.46,J[2]*.4,J[2]*.4,T,D+V*.25)},R=(P,D,U,V,Y)=>{M=U;let it=Ue(o-P)>0?1:-1;ui(o-P)>.93&&(it*=.4);let O=[],K=(y()-.5)*U*.5,J=W=>.5*Math.pow(1-W,.62)*(.86+.22*Ue(W*9+P*5))+.1;for(let W=0;W<6;W++){let G=W/5,rt=J(G)*U;O.push([P+K*G+(y()-.5)*U*.06,D+V*G*.86+rt*.18,rt*.86,1])}for(let W=0;W<7;W++){let G=(W+.3)/7,rt=J(G)*U;for(let dt of[-1,1]){let I=U*(.115-.035*G)*(.75+y()*.6);O.push([P+K*G+dt*rt*(.84+y()*.16),D+V*G*.86+I*.2+(y()-.5)*V*.04,I,0])}}for(let W of[-1,1])for(let G=0;G<4;G++){let rt=U*(.15-.03*G)*(.9+y()*.25);O.push([P+W*U*(.24+.135*G),D+rt*(.42-.1*G),rt,0])}for(let W=0;W<4;W++){let G=U*(.07+y()*.04);O.push([P+K+(W-1.5)*U*.085,D+V*.9+(1.2-Je(W-1.5))*U*.05,G,0])}O.sort((W,G)=>G[1]-W[1]);let Z=(W,G,rt,dt,I,L)=>{for(let X of O)S(X[0]+it*X[2]*W*(X[3]?.6:1),X[1]+X[2]*G*(X[3]?.6:1),X[2]*rt,X[2]*dt,I,L)};Z(0,0,1,1,E,D),Z(.12,.14,.92,.9,_,D+V*.03),Z(.27,.29,.74,.72,w,D+V*.09);for(let W of O)!W[3]&&y()<.7&&S(W[0]+it*W[2]*.4,W[1]+W[2]*.44,W[2]*.42,W[2]*.42,T,D+V*.16)};for(let P=0;P<26;P++)A(P/26*2*Kh+y()*.12,.012+y()*.012,.1+y()*.1,.05+y()*.03,f?5:6,.6);if(f)for(let[P,D,U,V,Y]of[[.42,.05,.34,.4,8],[1.1,.07,.3,.33,7],[1.72,.045,.4,.46,9],[2.3,.08,.26,.3,7],[2.86,.05,.38,.42,8],[3.42,.07,.3,.36,7],[4.02,.045,.38,.45,9],[4.6,.08,.28,.31,7],[5.22,.05,.38,.43,8],[5.85,.07,.3,.35,7]])R(P,D,U,V,Y);else for(let[P,D,U,V,Y,it]of[[1.45,.045,.42,.26,9,1.5],[2.35,.06,.3,.17,8,1.1],[3.05,.04,.46,.3,10,1.6],[3.95,.07,.28,.15,7,1],[4.55,.045,.4,.24,9,1.4],[5.5,.09,.26,.13,7,.9],[.15,.05,.38,.2,9,1.2],[.85,.1,.24,.11,6,.8]])A(P,D,U,V,Y,it);for(let P=0;P<(f?14:9);P++)A(P*(f?.45:.7)+.3,(f?.36:.42)+y()*.25,.1+y()*.08,.04,5,.5);let N=new Nt;return N.setAttribute("position",ae(new Float32Array(v),3)),N.setAttribute("color",ae(new Float32Array(g),3)),N.setIndex(b),N},h=t.mat("precision highp float; uniform mat4 projectionMatrix, viewMatrix, modelMatrix; in vec3 position; in vec3 color; out vec3 vC; void main(){ vC=color; vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*mat3(modelMatrix)*position,1.); gl_Position=q.xyww; }","precision highp float; in vec3 vC; out vec4 o; void main(){ o=vec4(vC,1.); }",{depthWrite:!1,depthTest:!0,side:ne});for(let f of this.upr?["clouds","cloudsUp"]:["clouds"]){let y=this[f]=new At(l(f==="cloudsUp"),h);y.renderOrder=-9,y.frustumCulled=!1,this.scene.add(y)}let c=[],u=[],d=[],p=(f,y,v,g,b)=>{let M=rn(b),S=26,E=[];for(let _=0;_<=S;_++){let w=_/S;E.push(g*(Math.pow(Ue(Kh*w),.8)*(.55+.45*Ue(w*7+b)*.5+.25*M())))}for(let[_,w,T]of[[1,s.far[0],0],[.62,s.far[1],-.4]]){let A=c.length/3;for(let R=0;R<=S;R++){let N=f+(R/S-.5)*v,P=y-(1-_)*20;for(let D of[-3,Ki(-2,E[R]*_+T)])c.push(Ue(N)*P-30,D,ui(N)*P),u.push(...w);if(R<S){let D=A+R*2;d.push(D,D+1,D+2,D+2,D+1,D+3)}}}};p(1.75,820,.3,78,1),p(2.75,860,.22,56,2),p(4.2,840,.34,92,3),p(5.75,850,.2,50,4),p(.55,860,.26,64,5);let m=new Nt;m.setAttribute("position",ae(new Float32Array(c),3)),m.setAttribute("color",ae(new Float32Array(u),3)),m.setIndex(d);let x=new At(m,t.mat("precision highp float; uniform mat4 projectionMatrix, viewMatrix; in vec3 position; in vec3 color; out vec3 vC; out float vy; void main(){ vC=color; vy=position.y; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }",`precision highp float; in vec3 vC; in float vy; out vec4 o; void main(){ o=vec4(mix(vec3(${s.mist}),vC,smoothstep(-2.,26.,vy)),1.); }`,{side:ne}));x.frustumCulled=!1,x.renderOrder=-8,this.scene.add(x)}terrain(){let t=this.G,{NX:e,NZ:i,CS:s,X0:n,Z0:r}=t,o=this.H,l=this.cm.mat(Ep,Ap),h=24,c=(u,d)=>o[at(d,0,i-1)*e+at(u,0,e-1)]/200;for(let u=0;u<i-1;u+=h)for(let d=0;d<e-1;d+=h){let p=nn(h,e-1-d),m=nn(h,i-1-u),x=!1,f=new Float32Array((p+1)*(m+1)*3),y=new Int8Array((p+1)*(m+1)*4),v=new Uint8Array((p+1)*(m+1)*4),g=0;for(let S=0;S<=m;S++)for(let E=0;E<=p;E++){let _=d+E,w=u+S,T=c(_,w);T>-2.5&&(x=!0),f[g*3]=n+_*s,f[g*3+1]=T,f[g*3+2]=r+w*s;let A=c(_-1,w)-c(_+1,w),R=c(_,w-1)-c(_,w+1),N=s*2,P=Un(A,N,R);y[g*4]=A/P*127,y[g*4+1]=N/P*127,y[g*4+2]=R/P*127;let D=(w*e+_)*4;for(let U=0;U<4;U++)v[g*4+U]=this.M[D+U];g++}if(!x)continue;let b=[];for(let S=0;S<m;S++)for(let E=0;E<p;E++){let _=S*(p+1)+E,w=_+1,T=_+p+1,A=T+1,R=N=>f[N*3+1];Ki(R(_),R(w),R(T),R(A))<-3||(Je(R(_)-R(A))<Je(R(w)-R(T))?b.push(_,T,A,_,A,w):b.push(_,T,w,w,T,A))}let M=new Nt;M.setAttribute("position",ae(f,3)),M.setAttribute("nrm",ae(y,4,!0)),M.setAttribute("msk",ae(v,4,!0)),M.setIndex(b),this.add(M,l,2)}}sea(){let t=this.G,e=new Float32Array(t.NX*t.NZ);for(let h=0;h<e.length;h++)e[h]=at(this.H[h]/200,-6,2);let i=new Uint16Array(e.length);for(let h=0;h<e.length;h++)i[h]=Qr.toHalfFloat(e[h]);let s=new Xi(i,t.NX,t.NZ,_r,Qs);s.magFilter=s.minFilter=Le,s.needsUpdate=!0;let n=this.cm.mat(Lp,Np,{uni:{uH:{value:s},uHG:{value:new se(t.X0-t.CS/2,t.Z0-t.CS/2,1/(t.NX*t.CS),1/(t.NZ*t.CS))}}}),r=1400,o=new Nt;o.setAttribute("position",ae(new Float32Array([-r,0,-r,r,0,-r,r,0,r,-r,0,r]),3)),o.setIndex([0,2,1,0,3,2]);let l=this.add(o,n,3,!1);l.frustumCulled=!1}tr(t){let e=this.track.a,i=(t%this.track.N+this.track.N)%this.track.N*10;return{x:e[i],y:e[i+1],z:e[i+2],tx:e[i+3],tz:e[i+4],hw:e[i+5],k:e[i+6],bank:e[i+7],surf:e[i+8],gap:e[i+9]}}road(){let t=this.track.N,e=this.cm.mat(Cl,Pp),i=54;for(let u=0;u<t;u+=i){let d=[],p=[],m=[],x=[],f=[],y=nn(i,t-u),v=[-1,-.5,0,.5,1],g=(M,S)=>S;for(let M=0;M<=y;M++){let S=this.tr(u+M),E=S.hw,_=0,w=Math.round((we((u+M)*this.track.ds/7)+.5)*7/this.track.ds),T=this.tr(w);for(let Y=6;Y<34;Y+=4){let it=this.tr(w+Y).k;Je(it)>Je(_)&&(_=it)}let A=Je(T.k)<.022&&Je(_)>.036&&!S.gap?_>0?1:-1:0,R=[-E-2.1,-E-.95,-E-.9,-E,-E*.5,0,E*.5,E,E+.9,E+.95,E+2.1],N=[-.6,-.1,.09,.05,0,0,0,.05,.09,-.1,-.6],P=Math.tan(S.bank),D=1/Un(1,P),U=(this.tr(u+M+2).y-this.tr(u+M-2).y)/(4*this.track.ds);R.forEach((Y,it)=>{d.push(S.x+S.tz*Y,S.y-Y*P+N[it],S.z-S.tx*Y);let O=[S.tz*P-S.tx*U,1,-S.tx*P-S.tz*U],K=Un(...O);p.push(O[0]/K,O[1]/K,O[2]/K),m.push(Y,(u+M)*this.track.ds,E,S.k),x.push(S.surf,A)});let V=S.gap&&this.tr(u+M+1).gap;if(M<y&&!V&&!(S.gap||this.tr(u+M+1).gap&&!1))for(let Y=0;Y<10;Y++){let it=M*11+Y,O=it+1,K=it+11,J=K+1;f.push(it,J,O,it,K,J)}}if(!f.length)continue;let b=new Nt;b.setAttribute("position",ae(new Float32Array(d),3)),b.setAttribute("nrm",ae(new Float32Array(p),3)),b.setAttribute("ruv",ae(new Float32Array(m),4)),b.setAttribute("rx",ae(new Float32Array(x),2)),b.setIndex(f),this.add(b,e,1)}let s=this.pads=this.trk.pads.map(u=>({...u})),n=[],r=[],o=[],l=[],h=[];for(let u of s){u.w=u.w||1.7,u.len=5.5;let d=n.length/3;for(let p=0;p<=6;p++){let m=u.s+p/6*u.len,x=we(m),f=m-x,y=this.tr(x),v=this.tr(x+1);for(let g of[-1,1]){let b=u.d+g*u.w,M=xt(y.y,v.y,f)-b*Math.tan(xt(y.bank,v.bank,f))+.045;n.push(xt(y.x,v.x,f)+y.tz*b,M,xt(y.z,v.z,f)-y.tx*b),r.push(0,1,0),o.push(g,p/6,u.w,u.len*this.track.ds),l.push(0,0)}if(p<6){let g=d+p*2;h.push(g,g+1,g+3,g,g+3,g+2)}}}for(let u=0;u<t;u++)if(this.tr(u).gap&&!this.tr(u+1).gap){let d=n.length/3,p=u+2.5,m=11/this.track.ds;for(let x=0;x<=8;x++){let f=p+x/8*m,y=we(f),v=f-y,g=this.tr(y),b=this.tr(y+1),M=xt(g.hw,b.hw,v)-.7;for(let S of[-1,1]){let E=S*M,_=xt(g.y,b.y,v)-E*Math.tan(xt(g.bank,b.bank,v))+.04;n.push(xt(g.x,b.x,v)+g.tz*E,_,xt(g.z,b.z,v)-g.tx*E),r.push(0,1,0),o.push(S,x/8,M,11),l.push(1,0)}if(x<8){let S=d+x*2;h.push(S,S+1,S+3,S,S+3,S+2)}}}for(let u of this.trk.slow||[])if(u.cut){let d=n.length/3,p=this.track.ds,m=(u.s0-5)/p,x=(u.s1-u.s0+9)/p,f=(u.d0+u.d1)/2,y=(u.d1-u.d0)/2-.5,v=14;for(let g=0;g<=v;g++){let b=m+g/v*x,M=we(b),S=b-M,E=this.tr(M),_=this.tr(M+1);for(let w of[-1,1]){let T=f+w*y,A=xt(E.y,_.y,S)-T*Math.tan(xt(E.bank,_.bank,S))+.07;n.push(xt(E.x,_.x,S)+E.tz*T,A,xt(E.z,_.z,S)-E.tx*T),r.push(0,1,0),o.push(w,g/v,y,x*p),l.push(2,0)}if(g<v){let w=d+g*2;h.push(w,w+1,w+3,w,w+3,w+2)}}}let c=new Nt;c.setAttribute("position",ae(new Float32Array(n),3)),c.setAttribute("nrm",ae(new Float32Array(r),3)),c.setAttribute("ruv",ae(new Float32Array(o),4)),c.setAttribute("rx",ae(new Float32Array(l),2)),c.setIndex(h),this.add(c,this.cm.mat(Cl,Ip,{side:ne,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),2,!1).frustumCulled=!1}brush(t,e,i,s,n){let r=t.c,[o,l]=this.trk.trim;if(!(r[e*4+1]>r[e*4]*1.12&&r[e*4+1]>r[e*4+2]*1.12))return!1;for(let h=o;h<=l;h++){let c=this.tr(h),u=i-c.x,d=n-c.z;if(Je(u*c.tx+d*c.tz)>1)continue;let p=Je(u*c.tz-d*c.tx),m=s-c.y;return p<c.hw+3.2&&m>.1&&m<7.4}return!1}tiles(){let e=new Map,i=(f,y)=>we(f/44)+","+we(y/44),s=(f,y)=>{let v=i(f,y);return e.has(v)||e.set(v,{p:[],i:0,v:0,parts:[]}),e.get(v)};for(let f of this.meta.place){let y=this.lib[f[0]],v=s(f[1],f[3]);v.parts.push([y,f]),v.v+=y.p.length/3,v.i+=y.i.length}let n=this.upr;if(n)for(let f of n.meta.place){let y=this.lib[f[0]],v=s(f[1],f[3]);(v.up=v.up||[]).push([y,f])}let r=(f,y)=>{let v=new Map;for(let g=0;g<f.i.length;g+=3){let b=f.i[g],M=f.i[g+1],S=f.i[g+2],E=(f.p[b*3]+f.p[M*3]+f.p[S*3])/3,_=(f.p[b*3+2]+f.p[M*3+2]+f.p[S*3+2])/3;if(y&&this.brush(f,b,E,(f.p[b*3+1]+f.p[M*3+1]+f.p[S*3+1])/3,_))continue;let w=i(E,_);s(E,_),v.has(w)||v.set(w,{m:new Map,i:[],v:[]});let T=v.get(w);for(let A of[b,M,S]){let R=T.m.get(A);R===void 0&&(R=T.v.length,T.m.set(A,R),T.v.push(A)),T.i.push(R)}}return v},o=this.lib.still,l=r(o,this.trk.trim),h=n?Ma(n.bin,n.meta.lib.soup,!1):null,c=h?r(h):new Map,u=0;this.tl=[];let d=f=>this.lib[f+"_lo"],p=(f,y,v,g,b,M,S)=>{for(let[E,_]of v){let w=S&&d(_[0])||E,T=w.p.length/3,A=ui(_[4]),R=Ue(_[4]),N=_[5];for(let P=0;P<T;P++){let D=w.p[P*3]*N,U=w.p[P*3+1]*N,V=w.p[P*3+2]*N,Y=y+P;f.p[Y*3]=D*A+V*R+_[1],f.p[Y*3+1]=U+_[2],f.p[Y*3+2]=-D*R+V*A+_[3];for(let O of S?["n"]:["n","h"]){let K=w[O][P*4],J=w[O][P*4+2];f[O][Y*4]=K*A+J*R,f[O][Y*4+1]=w[O][P*4+1],f[O][Y*4+2]=-K*R+J*A}let it=w.b[P];for(let O=0;O<3;O++)f.c[Y*4+O]=it?w.c[P*4+O]*_[6+O]/255:w.c[P*4+O];f.c[Y*4+3]=w.c[P*4+3];for(let O=0;O<4;O++)f.m[Y*4+O]=w.m[P*4+O]}if(S)for(let P of w.i)M.push(P+y);else for(let P in M)for(let D of w[P])M[P].push(D+y);y+=T}if(g){g.v.forEach((E,_)=>{let w=y+_;for(let T=0;T<3;T++)f.p[w*3+T]=b.p[E*3+T];for(let T=0;T<4;T++)f.n[w*4+T]=b.n[E*4+T],f.c[w*4+T]=b.c[E*4+T],f.m[w*4+T]=b.m[E*4+T],f.h[w*4+T]=b.h[E*4+T]});for(let E=0;E<g.i.length;E+=3){let _=g.i[E]+y,w=g.i[E+1]+y,T=g.i[E+2]+y;M.big.push(_,w,T),f.m[_*4+3]>16&&M.hb.push(_,w,T)}g.o=y,y+=g.v.length}return y},m=(f,y)=>{if(!y)return null;let v=new Nt;return v.setAttribute("position",ae(f.subarray(0,y*3),3)),v.computeBoundingSphere(),v.boundingSphere},x=(f,y)=>({p:new Float32Array(f*3),n:new Int8Array(f*4),c:new Uint8Array(f*4),m:new Uint8Array(f*4),...y?{h:new Int8Array(f*4)}:{}});for(let[f,y]of e){let v=l.get(f),g=c.get(f),b=y.up||[],M=(G,rt)=>G.reduce((dt,[I,L])=>dt+(rt&&d(L[0])||I).p.length/3,0),S=M(y.parts)+(v?v.v.length:0)+M(b)+(g?g.v.length:0),E=x(S,!0),_={big:[],small:[],hb:[],hs:[]},w={big:[],small:[],hb:[],hs:[]},T=p(E,0,y.parts,v,o,_);p(E,T,b,g,h,w);let A=S>65535?Uint32Array:Uint16Array;E.i=new A([...w.small,...w.big,..._.big,..._.small]);let R=di(E),N=[m(E.p,T),m(E.p,S)],P=new Nt;for(let G of["position","nrm","col","prm","hull"])P.setAttribute(G,R.attributes[G]);P.setIndex(ae(new A([...w.hs,...w.hb,..._.hb,..._.hs]),1));let D=M(y.parts,1)+M(b,1),U=x(D),V=[],Y=[],it=p(U,0,y.parts,null,null,V,1);p(U,it,b,null,null,Y,1);let O=this.add(R,this.mToon,0),K=null,J=null;if(D){U.i=new(D>65535?Uint32Array:Uint16Array)([...Y,...V]);let G=di(U);J=[m(U.p,it),m(U.p,D)],K=new At(G,this.mToon),K.matrixAutoUpdate=!1,this.scene.add(K)}let Z=null;if(v||g){let G=new Nt;for(let rt of["position","nrm","col","prm"])G.setAttribute(rt,R.attributes[rt]);G.setIndex(ae(new A([...g?g.i.map(rt=>rt+g.o):[],...v?v.i.map(rt=>rt+v.o):[]]),1)),Z=new At(G,this.mToon),Z.matrixAutoUpdate=!1,this.scene.add(Z)}let W=new At(P,this.mHull);W.matrixAutoUpdate=!1,W.renderOrder=1,this.scene.add(W),this.tl.push({me:O,lo:K,so:Z,hu:W,g:R,hg:P,bs:N,lb:J,xs:w.small.length,xb:w.big.length,nb:_.big.length,ns:_.small.length,hxs:w.hs.length,hxb:w.hb.length,hb:_.hb.length,hs:_.hs.length,fx:Y.length,fn:V.length,sx:g?g.i.length:0,sn:v?v.i.length:0}),u+=(_.big.length+_.small.length)/3}if(this.lib.bg){let f=this.lib.bg,y=[[],[],[],[]],v=[[],[],[],[]];for(let g=0;g<f.i.length;g+=3){let b=f.i[g],M=f.i[g+1],S=f.i[g+2],E=f.p[b*3],_=f.p[b*3+2]+40,w=Je(E)>Je(_)?E>0?0:1:_>0?2:3;y[w].push(b,M,S),f.m[b*4+3]>16&&v[w].push(b,M,S)}y.forEach((g,b)=>{for(let[M,S,E]of[[g,this.mToon,0],[v[b],this.mHull,1]]){if(!M.length)continue;let _=new Map,w=[],T=M.map(N=>{let P=_.get(N);return P===void 0&&(P=w.length,_.set(N,P),w.push(N)),P}),A=(N,P,D)=>{let U=new D(w.length*P);return w.forEach((V,Y)=>{for(let it=0;it<P;it++)U[Y*P+it]=N[V*P+it]}),U},R=di({p:A(f.p,3,Float32Array),n:A(f.n,4,Int8Array),c:A(f.c,4,Uint8Array),m:A(f.m,4,Uint8Array),h:A(f.h,4,Int8Array),i:w.length>65535?new Uint32Array(T):new Uint16Array(T)});R.computeBoundingSphere(),this.add(R,S,E,!1),u+=E?0:T.length/3}})}this.setUp(!1),this.stat={tiles:e.size,tris:u}}setUp(t){this.up=t;for(let e of this.tl){let i=e.bs[t?1:0];if(e.none=!i,i&&(e.g.boundingSphere=e.hg.boundingSphere=i,e.so&&(e.so.geometry.boundingSphere=i)),e.lo&&(e.lo.geometry.boundingSphere=e.lb[t?1:0]||e.lb[1]),e.lo&&e.lo.geometry.setDrawRange(t?0:e.fx,e.fn+(t?e.fx:0)),e.so&&e.so.geometry.setDrawRange(t?0:e.sx,e.sn+(t?e.sx:0)),this.range(e,!1),e.none)for(let s of[e.me,e.lo,e.so,e.hu])s&&(s.visible=!1)}this.clouds&&(this.clouds.visible=!t),this.cloudsUp&&(this.cloudsUp.visible=t)}range(t,e){let i=this.up,s=t.xs+t.xb,n=t.hxs+t.hxb;t.g.setDrawRange(i?e?0:t.xs:s,(i?t.xb+(e?t.xs:0):0)+t.nb+(e?t.ns:0)),t.hg.setDrawRange(i?e?0:t.hxs:n,(i?t.hxb+(e?t.hxs:0):0)+t.hb+(e?t.hs:0))}grass(){let t=rn(7),e=new Map,i=this.track,s=20,n=(g,b,M,S)=>{let E=we(g/s)+","+we(b/s);e.has(E)||e.set(E,[]),e.get(E).push([g,this.h(g,b)-.03,b,M,t()*6.28,S])},r=(g,b,M)=>{let S=this.G,E=at(Math.round((g-S.X0)/S.CS),0,S.NX-1),_=at(Math.round((b-S.Z0)/S.CS),0,S.NZ-1);return this.M[(_*S.NX+E)*4+M]/255},o=this.cm.look,l=o.defs.EVE,[h,c,u,d]=o.tuft;for(let g=this.trk.green||0;g<i.N;g+=1){let b=!l&&!this.trk.nobz&&g>700&&g<826,M=this.tr(g);if(!M.gap)for(let S=0;S<this.q.tufts;S++){let E=t()<.5?1:-1,_=h+Math.pow(t(),1.5)*c,w=E*(M.hw+_),T=M.x+M.tz*w+(t()-.5),A=M.z-M.tx*w+(t()-.5),R=this.h(T,A);if(R<(b?3.35:o.floor)||Un(this.h(T+1.5,A)-R,this.h(T,A+1.5)-R)/1.5>.55||r(T,A,1)>.35||r(T,A,2)>.4&&!b||r(T,A,0)*40<_*.55)continue;let P=Ue(T*.35)*Ue(A*.31),D=t()<(P>.25?.42:.05)?1+we(t()*3):0;n(T,A,(u+t()*d)*(D?.95:1),D)}}let p=[],m=[],x=rn(3);for(let g=0;g<6;g++){let b=g/6*6.28+x()*.6,M=.1+x()*.16,S=.085+x()*.03,E=.75+x()*.45,_=.22+x()*.2,w=ui(b),T=Ue(b),A=p.length/3;p.push(w*M-T*S,0,T*M+w*S,w*M+T*S,0,T*M-w*S,w*(M+_*.4)+T*S*.8,E*.6,T*(M+_*.4)-w*S*.8,w*(M+_*.4)-T*S*.8,E*.6,T*(M+_*.4)+w*S*.8,w*(M+_),E,T*(M+_)),m.push(A,A+1,A+2,A,A+2,A+3,A+3,A+2,A+4)}let f=this.cm.mat(Rp,Cp,{side:ne});this.tufts=[];let y=0,v=ae(new Float32Array(p),3);for(let[g,b]of e){let M=new Yi;M.setAttribute("position",v),M.setIndex(m);let S=new Float32Array(b.length*4),E=new Float32Array(b.length*4),_=0,w=0,T=0;b.forEach((R,N)=>{S.set(R.slice(0,4),N*4),E.set([R[4],r(R[0],R[2],3)*.6+.12,R[5],0],N*4),_+=R[0],w+=R[1],T+=R[2]}),M.setAttribute("i0",new hi(S,4)),M.setAttribute("i1",new hi(E,4)),M.instanceCount=b.length,M.boundingSphere=new ci(new k(_/b.length,w/b.length,T/b.length),18);let A=this.add(M,f,1,!1);this.tufts.push(A),y+=b.length}this.stat.tufts=y}dyn(){this.movers=[];for(let t of this.meta.dyn){let e=this.lib[t.k],i=e.geo||(e.geo=di({...e,b:null})),n=t.lamp!==void 0?this.cm.mat(fe,"precision highp float; in vec3 vP; in vec3 vN; in vec4 vC; in vec4 vM; out vec4 o; uniform vec3 uC; void main(){ o=vec4(uC*(vN.y>.45?1.12:1.),1.); }",{uni:{uC:{value:new k(.36,.25,.36)}}}):this.mToon,r=new At(i,n),o=new At(i,this.mHull);for(let l of[r,o])l.position.set(t.x,t.y,t.z),l.rotation.order="YXZ",l.rotation.y=t.yaw,l.scale.setScalar(t.s||1),this.scene.add(l);o.renderOrder=1,this.movers.push({e:t,o:r,h:o,ph:t.x*.7+t.z})}}crowd(){let t=this.cm.mat(fe,Ve,{defs:{INST:1}}),e=this.cm.mat(fe,ds,{defs:{INST:1,HULL:1},side:he});this.fans=[];let i={};for(let s of this.meta.crowd){let n=s[0]+(we((s[1]+400)/70)+"_"+we((s[3]+400)/70));(i[n]=i[n]||[]).push(s)}for(let s in i){let n=i[s],r=this.lib[n[0][0]];if(/^fan[ABC]$/.test(n[0][0])&&!r.dress){r.dress=1;let x={fanA:[240,78,74],fanB:[34,184,184],fanC:[255,214,40]}[n[0][0]],f=r.c;for(let y=0;y<r.p.length/3;y++){let v=r.p[y*3],g=r.p[y*3+1],b=r.p[y*3+2],M=y*4;f[M]<253||f[M+1]<253||f[M+2]<253||(g>.12&&g<.64&&b>.105&&Je(v)<.23?(f[M]=255,f[M+1]=246,f[M+2]=228):g>1.3&&b>.01&&n[0][0]==="fanB"&&(f[M]=255,f[M+1]=176,f[M+2]=196))}}let o=di({...r,b:null}),l=new Yi;for(let x of["position","nrm","prm","hull"])l.setAttribute(x,o.getAttribute(x));let h=new Float32Array(n.length*4),c=new Float32Array(n.length*4),u=new k;n.forEach((x,f)=>{h.set([x[1],x[2],x[3],x[5]],f*4),c.set([x[4],0,0,x[9]],f*4),u.add(new k(x[1],x[2],x[3]))}),l.setAttribute("col",o.getAttribute("col")),l.setIndex(o.getIndex()),l.setAttribute("i0",new hi(h,4)),l.setAttribute("i1",new hi(c,4));let d=new Float32Array(n.length*3);n.forEach((x,f)=>d.set([x[6]/255,x[7]/255,x[8]/255],f*3)),l.setAttribute("tint",new hi(d,3)),l.instanceCount=n.length,l.boundingSphere=new ci(u.multiplyScalar(1/n.length),45);let p=this.add(l,t,0,!1),m=this.add(l,e,1,!1);this.fans.push(p,m)}}signs(t){let e=this.meta.signs,i=t(1024,256),s=i.getContext("2d");this.signCanvas=i,s.clearRect(0,0,1024,256),s.fillStyle="#fff6e8",s.fillRect(0,0,1024,128),s.fillStyle="#ffd21f",s.fillRect(0,128,1024,128);let n=(x,f,y,v,g)=>{for(let b=0;b<v/g;b++)for(let M=0;M<y/g;M++)s.fillStyle=(M+b)%2?"#2a1626":"#fff6e8",s.fillRect(x+M*g,f+b*g,g,g)};n(0,0,128,128,32),n(896,0,128,128,32),s.textAlign="center",s.textBaseline="middle",s.font='92px "Lilita One"',s.lineJoin="round",s.fillStyle="#e8354a",s.fillText(this.trk.sign[0],512,68),s.fillStyle="#e8354a",s.font='88px "Lilita One"',s.fillText(this.trk.sign[1],512,196);let r=s.measureText(this.trk.sign[1]).width/2,o=s.getImageData(0,0,1024,256).data,l=new Xi(new Uint8Array(o.buffer.slice(0)),1024,256);l.flipY=!1,l.generateMipmaps=!0,l.minFilter=Ni,l.magFilter=Le,l.anisotropy=4,l.needsUpdate=!0;let h=[],c=[],u=[],d=[],p=[];this.slide=[];for(let x of e){x.id===1&&this.slide.push({s:x,o:u.length/4,h:(r+12)/1024*x.w,a:0});let f=[ui(x.yaw),0,-Ue(x.yaw)],y=[Ue(x.yaw),0,ui(x.yaw)],v=h.length/3;for(let[g,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])h.push(x.x+f[0]*g*x.w/2+y[0]*.02,x.y+b*x.h/2,x.z+f[2]*g*x.w/2+y[2]*.02),c.push(...y),u.push((g+1)/2,(x.id+(1-b)/2)*.5,0,0),d.push(0,0);p.push(v,v+1,v+2,v,v+2,v+3)}let m=new Nt;m.setAttribute("position",ae(new Float32Array(h),3)),m.setAttribute("nrm",ae(new Float32Array(c),3)),m.setAttribute("ruv",this.slideA=ae(new Float32Array(u),4)),m.setAttribute("rx",ae(new Float32Array(d),2)),m.setIndex(p),this.add(m,this.cm.mat(Cl,Bp,{uni:{uTex:{value:l}}}),0,!1).frustumCulled=!1}slideSigns(t){let e=t.matrixWorld.elements,i=-e[8],s=-e[10],n=this.slideA.array,r=!1,o=Un(i,s)||1,l=this.up?Math.tan(t.fov*Math.PI/360)*t.aspect:0;for(let h of this.slide){let c=h.s,u=ui(c.yaw),d=-Ue(c.yaw),p=c.x-e[12],m=c.z-e[14],x=0;if(this.up){let f=1e9,y=-1e9,v=p*p+m*m<2e4;for(let g of[-1,1]){let b=i/o+g*e[0]*l,M=s/o+g*e[2]*l,S=b*d-M*u,E=Je(S)>.05?(p*d-m*u)/S:-1;if(E<1){v=!1;break}let _=(b*E-p)*u+(M*E-m)*d;f=nn(f,_),y=Ki(y,_)}if(v){let g=h.h+.7,b=c.w/2-h.h;x=f+g>y-g?(f+y)/2:Ki(f+g,nn(0,y-g)),x=Ki(-b,nn(b,x))}}if(Je(x-h.a)>.002){h.a=x,r=!0;for(let f=0;f<4;f++)n[(h.o+f)*4]=(f===1||f===2?1:0)-x/c.w}}r&&(this.slideA.needsUpdate=!0)}setLamps(t){for(let e of this.movers)if(e.e.lamp!==void 0){let i=t>=0&&e.e.lamp<t,s=e.o.material.uniforms.uC.value;t===9?s.set(.35,.9,.35):i?s.set(1,.35,.28):s.set(.36,.25,.36)}}staticShadow(t){let e=this.cm,i=this.sc0=new Ks,s=e.sun,n=new k(...this.trk.mid||[-34,6,0]);i.position.copy(n).addScaledVector(s,260),i.up.set(0,1,0),i.lookAt(n),i.updateMatrixWorld(),i.left=-176,i.right=176,i.top=127,i.bottom=-127,i.near=60,i.far=470;let r=new k,o=1e9,l=-1e9,h=1e9,c=-1e9;for(let u=0;u<this.H.length;u+=3){let d=this.H[u]/200;d<-.5||(r.set(this.G.X0+u%this.G.NX*this.G.CS,d,this.G.Z0+we(u/this.G.NX)*this.G.CS).applyMatrix4(i.matrixWorldInverse),o=nn(o,r.x),l=Ki(l,r.x),h=nn(h,r.y),c=Ki(c,r.y))}i.left=o-3,i.right=l+3,i.bottom=h-3,i.top=c+(this.lib.bg?26:12),i.updateProjectionMatrix();for(let u of this.tl)this.range(u,!1);t.setRenderTarget(e.rt0),t.clear(),t.render(this.shadowScene,i),t.setRenderTarget(null),e.U.uShM0.value.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse)}update(t,e,i){i&&this.slideSigns(i);for(let r of this.movers){let o=r.e;if(o.spin)r.o.rotation.z=r.h.rotation.z=e*o.spin;else if(o.bob){let l=o.bob===2?1.3:.16,h=o.bob===2?.35:1.1,c=o.y+Ue(e*h+r.ph)*l;r.o.position.y=r.h.position.y=c;let u=Ue(e*h*.8+r.ph*2)*(o.bob===2?.02:.06),d=ui(e*h*.7+r.ph)*(o.bob===2?.015:.045);r.o.rotation.z=r.h.rotation.z=u,r.o.rotation.x=r.h.rotation.x=d}}this.clouds.rotation.y=e*.0022,this.cloudsUp&&(this.cloudsUp.rotation.y=e*.0022);let s=this.up?Ze:this.q,n=(this.up&&this.thin||1)*(this.trk.look==="dawn"?this.up?.43:.78:this.up&&this.trk.look==="day"?.58:1);for(let r of this.tl){if(r.none)continue;let o=this.up&&r.bs[0]||r.g.boundingSphere,l=o.center.distanceTo(i.position)-o.radius;r.hu.visible=l<s.ink*n;let h=l<s.lod*n;r.me.visible=h,r.lo&&(r.lo.visible=!h&&(this.up||r.fn>0)),r.so&&(r.so.visible=!h&&(this.up||r.sn>0)),this.range(r,l<s.detail*n)}for(let r of this.tufts){let o=r.geometry.boundingSphere;r.visible=o.center.distanceTo(i.position)-o.radius<s.grass}}};var Qe={coast:{name:"Lemon Coast",file:"assets/world.json",up:"assets/up-coast.json",look:"day",cheer:[350,750],par:53.5,sign:["LEMON COAST","MIND THE GAP"],mid:[-34,6,0],green:280,blurb:"Harbour, hill, cliff leap, beach",pads:[{s:74,d:0,w:6.2},{s:128,d:-2.4},{s:213,d:1.8},{s:368,d:4.6},{s:446,d:2.6},{s:546,d:0,w:3.2},{s:689,d:-2.2},{s:812,d:2.4}],lemons:[[30,-2.5,5,.12],[92,2.4,5],[150,2.4,6,.35],[236,-2.4,5,.8],[272,2.6,4],[322,-3,7,-.1],[392,3.4,5,-.3],[470,-2,5,-.35],[516,2.2,4],[612,-2.6,5,.4],[655,1.5,4],[716,2.6,6,.35],[764,3.4,4],[800,-2.6,5]],title:[[522,-1.6],[517.6,1.5],[515.6,-3.6],[513.2,-.7],[512,3],[509.4,1]],tup:760,stage:522,leap:24,posts:[],slow:[{s0:350,s1:364,d0:1.4,d1:7.6,kind:"sand",cut:1,pay:1.3}],leak:[[262,-2.6],[286,1.4]],wy:0,hint:[128,215],big:[[296,-3],[745,-3]],pace:-.022,rule:{kind:"wind",name:"Sail for speed",s0:576,s1:625,a:2.4,w:2.6,v:47,out:26,h:2.5,m0:611,m1:635}},garden:{name:"Lantern Lawn",trim:[752,824],file:"assets/garden.json",up:"assets/up-garden.json",look:"evening",cheer:[320,654,703,912],par:63,sign:["LANTERN LAWN","SPLASH DOWN"],mid:[-8,6,-34],green:280,blurb:"Patio, hose bend, kennel, pool leap",pads:[{s:62,d:0,w:6.2},{s:132,d:-2.4},{s:196,d:2.2},{s:404,d:-2.4},{s:502,d:4},{s:575,d:4.4},{s:632,d:0,w:3.2},{s:652,d:0,w:3.2},{s:752,d:2.4},{s:884,d:-2.2},{s:958,d:2.4}],lemons:[[46,2.5,5,-.12],[92,-2.4,5],[158,-2.4,5],[238,2.4,7,.35],[318,-2.6,4],[352,-2.6,5,-.2],[446,-2.4,5,.3],[494,-3.8,5],[546,-3.2,6,-.1],[612,-2.2,4],[700,2.2,4,-.3],[780,2.6,6,-.3],[838,-2.6,5],[904,2.4,5],[960,-2.6,4]],title:[[640,-1.6],[635.6,1.5],[633.6,-3.6],[631.2,-.7],[630,3],[627.4,1]],stage:640,posts:[{s:508,d:0,r:1.15}],slow:[{s0:270,s1:286,d0:2.2,d1:7.2,kind:"puddle"},{s0:818,s1:834,d0:-7,d1:-1.6,kind:"soil"},{s0:556,s1:570,d0:1.4,d1:7.2,kind:"soil",cut:1,pay:4.4,mul:1.66}],wy:0,leap:20,hint:[210,300],big:[[190,-3.2],[730,-3]],pace:.02,spread:.045,rule:{kind:"hose",name:"Hop to soak a rival",hoses:[{s:264,d0:1.2,d1:9.4,at:4.2,vy:11.6},{s:610,d0:.9,d1:9.2,at:3.6,vy:8.2},{s:812,d0:-8.4,d1:-.9,at:-3.8,vy:10.2}]}},reef:{name:"Sunrise Reef",file:"assets/reef.json",up:"assets/up-reef.json",look:"dawn",nobz:1,cheer:[440,650,760],par:53.5,sign:["SUNRISE REEF","HOLD ON TIGHT"],mid:[5,6,-10],green:560,blurb:"Quay, open pier, palms, cliff leap",pads:[{s:70,d:0,w:6.2},{s:150,d:-2.4},{s:306,d:3},{s:404,d:-2.4},{s:459,d:4.4},{s:520,d:2.4},{s:681,d:0,w:3.2},{s:697,d:0,w:3.2},{s:800,d:-2.2},{s:850,d:2.4}],lemons:[[30,-2.5,5,.12],[92,2.4,8],[206,-2.6,5],[232,3.2,4,.3],[254,8.6,12,0,4.6],[322,-2,4],[344,-2.5,5],[392,3,5,-.3],[426,-3,6,-.1],[474,2.6,4],[500,-2.6,4],[556,2.2,5],[610,2.6,6,.2],[660,3,5],[762,-2.4,5],[790,2.4,4],[812,-2.6,5]],title:[[262,-1.6],[257.6,1.5],[255.6,-3.6],[253.2,-.7],[252,3],[249.4,1]],stage:262,posts:[],slow:[{s0:440,s1:454,d0:1.4,d1:7.2,kind:"pool",cut:1,pay:4.4,mul:1.66}],open:[{s0:246,s1:318,side:1},{s0:266,s1:318,side:-1}],wy:0,leap:19,hint:[226,300],big:[[140,-3],[606,3]],pace:-.044,spread:.045,rule:{kind:"wave",name:"Surf for lemons",s0:182,s1:318,c:-2.3,a:2.3,w:2.7,crest:1.15,h:1.15,idle:8,v:44}}},xe=Object.keys(Qe);var Di=[{id:"own",name:"Own colours",need:0},{id:"sky",name:"Sky",need:1,a:[70,178,255],b:[24,84,168],css:"#46b2ff"},{id:"coral",name:"Coral",need:3,a:[255,112,92],b:[158,38,58],css:"#ff705c"},{id:"lime",name:"Lime",need:6,a:[158,220,48],b:[62,118,40],css:"#9edc30"},{id:"grape",name:"Grape",need:9,a:[168,88,226],b:[84,32,132],css:"#a858e2"},{id:"night",name:"Midnight",need:13,a:[62,66,122],b:[26,24,62],css:"#3e427a"},{id:"gold",name:"Cup gold",need:99,a:[255,206,58],b:[176,96,20],css:"#ffce3a"}],J0=[10,8,6,4,2,1],ni=[{id:"gentle",name:"Gentle",mid:[-.07,-.06,-.05,0,0],form:.06,tug:.4,pace:-.016,step:.015,spread:.068,speed:.93,help:1,par:1.105,need:0},{id:"zesty",name:"Zesty",mid:[0,0,.03,.035,.018],pace:-.034,up:.028,lead:-.022,ace:.12,tug:.7,form:.016,speed:1,help:.5,par:1,need:0},{id:"fiery",drop:3,name:"Fiery",mid:[0,.015,.066,.082,.066],pace:.006,dn:.024,lead:.018,ace:.06,tug:.5,back:.8,form:.005,speed:1.06,help:.25,par:.955,need:6}],Me=a=>ni.find(t=>t.id===a.cls)||ni[1],zn=(a,t=a.cls)=>t==="gentle"?a.sg:t==="fiery"?a.sf:a.stars,Zi=(a,t=a.cls)=>t==="gentle"?a.bg:t==="fiery"?a.bf:a.best,Er=(a,t)=>Nl(a)>=t.need,Ll=(a,t)=>Math.round(Qe[a].par*t.par*2)/2,Ar=a=>Math.min(3,a.st|0),qp=["","New: the big lemon. Boost after it to spill juice","New: save ten lemons and cross the short cut","New: knockout races are open"],Q0=.015,Qh=(a,t=Me(a))=>Math.max(-3,Math.min(3,((a.fm&&a.fm[t.id])??(t.id==="fiery"?-1:0))|0)),Ta=(a,t=Me(a))=>Qh(a,t)+4;function jp(a,t){let e=Me(a).id;(!a.fm||typeof a.fm!="object")&&(a.fm={});let i=Qh(a),s=Math.max(-3,Math.min(3,i+(t===1?1:t>=(Me(a).drop||4)?-1:0)));return a.fm[e]=s,s-i}var $0=[0,.006,.036,.044,.05];function Xp(a,t,e={}){let i=Me(t),s=e.stage??Ar(t),n=i.id==="gentle"&&s<2,r=e.kind==="ko"&&!xe.some(o=>((t.ko||{})[i.id+":"+o]|0)===1);return e.kind==="ko"&&!e.koAt&&(e={...e,koAt:ig(e.id,i)}),{laps:2,lemons:a.lemons,help:t.races<1?1:Math.min(1,i.help+(t.last>=5?.3:0)),pace:(n?s<1?-.045:-.035:(a.pace||0)-(i.id==="fiery"&&e.id==="garden"?.036:0))+(o=>o*((o>0?i.up:i.dn)||i.step||Q0))(Qh(t,i))+i.pace-.004-(e.kind==="ko"?(i.id==="gentle"?.03:0)+(r?.038:0)-(i.id==="zesty"?.008:0):0),speed:i.speed,spread:(i.spread||0)+(a.spread||0),lead:r?0:i.lead,mid:i.mid.map((o,l)=>(o+(e.id==="reef"?$0[l]*(i.id==="fiery"?1:i.id==="zesty"?.6:0):0))*(e.kind==="ko"&&i.id==="fiery"?.75:1)),ace:(i.ace||0)+(e.kind==="ko"?.04:0),tug:i.tug??1,back:i.back,form:i.form??.022,leak:s>=1?a.leak:[],big:s>=1?a.big:[],pour:s>=2?2:1,sling:s>=2,shuffle:!0,stage:s,...e}}var $h=()=>({v:2,st:0,ko:{},dn:0,streak:0,days:0,stars:{},sg:{},sf:{},cw:{},cls:"gentle",best:{},bg:{},bf:{},races:0,cups:0,key:"maple",paint:"own",last:0}),Yp=["maple","penguin","frog","hippo","cheetah","rabbit"];function Kp(a,t=0){let e=$h();try{let i=JSON.parse(a||"null");i&&typeof i=="object"&&(e={...e,...i,fm:{...i.fm},ko:{...i.ko},stars:{...i.stars},sg:{...i.sg},sf:{...i.sf},cw:{...i.cw},best:{...i.best},bg:{...i.bg},bf:{...i.bf}},i.cls||(e.cls=i.races>0?"zesty":"gentle"),i.st===void 0&&(e.st=i.races>0?3:0))}catch{}for(let i of xe){for(let s of[e.stars,e.sg,e.sf])s[i]=(s[i]|0)&7;e.best[i]=+e.best[i]||0,e.bg[i]=+e.bg[i]||0,e.bf[i]=+e.bf[i]||0}t>0&&!e.races&&!a&&(e.cls="zesty",e.st=3),e.st=Math.max(0,Math.min(3,e.st|0)),t>0&&(!e.best.coast||t<e.best.coast)&&(e.best.coast=t),e.best.coast&&(e.stars.coast|=1),ps(e,e.paint)||(e.paint="own"),Yp.includes(e.key)||(e.key="maple"),(!ni.some(i=>i.id===e.cls)||!Er(e,Me(e)))&&(e.cls="zesty");for(let i of ni)e.cw[i.id]=+e.cw[i.id]||0;return e.cups>0&&!ni.some(i=>e.cw[i.id])&&(e.cw.zesty=e.cups),e.races=+e.races||0,e.cups=+e.cups||0,e.last=+e.last||0,e.dn=+e.dn||0,e.streak=+e.streak||0,e.days=Math.min(400,+e.days||0),e}var tg=["top3","juice","sparks","lemons","sling","win"];function kn(a){if(!(a>0))return null;let t=a*2654435761>>>0;return{dn:a,kind:tg[t%6],id:xe[(t>>>4)%xe.length],key:Yp[(t>>>8)%6]}}var tu=(a,t)=>a.kind==="top3"?"First three with "+t[a.key]:a.kind==="win"?"Win with "+t[a.key]:a.kind==="juice"?"Catch a rival with juice":a.kind==="sparks"?"Orange sparks three times":a.kind==="lemons"?"Pick up 20 lemons":"Slingshot twice",Zp=(a,t,e,i,s)=>!!a&&t===a.id&&(a.kind==="top3"?i<=3&&e===a.key:a.kind==="win"?i===1&&e===a.key:a.kind==="juice"?s.got>=1:a.kind==="sparks"?s.sparks>=3:a.kind==="lemons"?s.lem>=20:s.sling>=2);function Jp(a,t){return a.dn===t?!1:(a.streak=a.dn===t-1?(a.streak|0)+1:1,a.dn=t,a.days=(a.days|0)+1,!0)}var Jh=a=>(a&1)+(a>>1&1)+(a>>2&1),Qp=(a,t,e=a.cls)=>e+":"+t,Ea=(a,t,e=a.cls)=>a.ko[Qp(a,t,e)]|0,eg=a=>Object.keys(a.ko||{}).filter(t=>a.ko[t]===1&&xe.includes(t.split(":")[1])).length,ig=(a,t=ni[1])=>[.36,.52,.68,.84].map(e=>Math.round(Ll(a,t)*e*2)/2);function eu(a,t,e){let i=Qp(a,t),s=a.ko[i]|0,n=Di.filter(h=>ps(a,h.id)).length,r=!s||e<s;r&&(a.ko[i]=e),a.races++,a.st=Math.min(3,(a.st|0)+1),a.last=e;let o=jp(a,e),l=Di.filter(h=>ps(a,h.id));return{ko:1,fm:o,place:e,best:r,first:r&&e===1,stars:0,fresh:0,paint:l.length>n?l[l.length-1].id==="gold"?l[l.length-2].id:l[l.length-1].id:null}}var Nl=a=>xe.reduce((t,e)=>t+Jh(a.stars[e])+Jh(a.sg[e])+Jh(a.sf[e]),0)+(a.days|0)+eg(a);function ps(a,t){let e=Di.find(i=>i.id===t);return!!e&&(e.id==="gold"?a.cups>0:Nl(a)>=e.need)}var sg=(a,t,e,i=ni[1])=>1|(t<=3?2:0)|(t===1&&e<=Ll(a,i)?4:0),ng=a=>Gp(a/60)+":"+String(Gp(a%60)).padStart(2,"0"),Gp=Math.floor,iu=(a,t=ni[1])=>["Finish in the first three","Finish in the first three","Win inside "+ng(Ll(a,t))],Fn=(a,t)=>{let e=zn(a)[t];return e&1?e&2?e&4?3:2:1:0},Aa=(a,t)=>{let e=Fn(a,t),i=Zi(a)[t];return e===2&&i&&i<=Ll(t,Me(a))?"Win: your time is good":iu(t,Me(a))[e]};function $p(a,t,e,i){let s=zn(a),n=sg(t,e,i,Me(a)),r=s[t],o=Di.filter(d=>ps(a,d.id)).length,l=Zi(a),h=!l[t]||i<l[t];h&&(l[t]=i),s[t]=r|n,a.races++,a.st=Math.min(3,(a.st|0)+1),a.last=e;let c=jp(a,e),u=Di.filter(d=>ps(a,d.id)).slice(0);return{fm:c,place:e,stars:s[t],fresh:s[t]&~r,best:h,paint:u.length>o?u[u.length-1].id==="gold"?u[u.length-2].id:u[u.length-1].id:null}}var tf=()=>({i:0,pts:{},last:{}});function ef(a,t){return t.forEach((e,i)=>{a.pts[e]=(a.pts[e]||0)+J0[i],a.last[e]=i}),a.i++,rg(a)}var rg=a=>Object.keys(a.pts).sort((t,e)=>a.pts[e]-a.pts[t]||a.last[t]-a.last[e]);var{sin:Te,cos:ag,abs:Dl,exp:og,PI:lg,min:Z_,max:J_}=Math,zl=()=>new Rt,Ul=zl(),Q_=zl(),sf=new Ii(0,0,0,"YXZ"),cg=new k,an={chassis:0,torso:1,head:2,earL:3,earR:4,tail:5,wh:10,steer:14,sc0:15,sc1:16,eyes:17,hands:18},Si=(a,t,e,i,s,n,r=1,o=1,l=1,h=0,c=0,u=0)=>{sf.set(i,s,n),Ul.makeRotationFromEuler(sf),(r!==1||o!==1||l!==1)&&Ul.scale(cg.set(r,o,l));let d=Ul.elements;return d[12]=e[0]+h-(d[0]*e[0]+d[4]*e[1]+d[8]*e[2]),d[13]=e[1]+c-(d[1]*e[0]+d[5]*e[1]+d[9]*e[2]),d[14]=e[2]+u-(d[2]*e[0]+d[6]*e[1]+d[10]*e[2]),a.multiplyMatrices(t,Ul)},nu=class{constructor(t,e,i=0){this.k=t,this.d=e,this.x=i,this.v=0}step(t,e){let i=e>.02?2:1;e/=i;for(let s=0;s<i;s++)this.v+=((t-this.x)*this.k-this.v*this.d)*e,this.x+=this.v*e;return this.x}kick(t){this.v+=t}},$e=["maple","penguin","frog","hippo","cheetah","rabbit"],Cr={maple:"#12b3b0",penguin:"#e5383f",frog:"#ff5fa2",hippo:"#7a4fe0",cheetah:"#2f6bff",rabbit:"#ffc21f"},hg={maple:[[18,179,176],[12,109,124]],penguin:[[229,56,63],[124,28,51]],frog:[[255,95,162],[138,42,106]],hippo:[[122,79,224],[62,35,128]],cheetah:[[47,107,255],[29,47,134]],rabbit:[[255,194,31],[163,90,18]]},Rr=class{constructor(t,e,i,s,n,r){this.key=s;let o=i.racers[s];this.name=o.name,this.piv=o.piv,this.W=i.wheels;let l=this.gh=di(Ma(e,o,!0));this.gl=di(Ma(e,o.lo,!0)),this.b=Array.from({length:20},zl),this.flash=new se(1,1,1,0);let h={uB:{value:this.b},uFlash:{value:this.flash}};this.mesh=new At(l,t.mat(fe,Ve,{defs:{SKINNED:1},uni:h})),this.hull=new At(l,t.mat(fe,ds,{defs:{SKINNED:1,HULL:1},uni:h,side:he})),this.cast=new At(this.gl,t.mat(en,sn,{defs:{SKINNED:1},uni:h,side:ne,colorWrite:!1})),this.pre=new At(l,t.mat(fe,Ve,{defs:{SKINNED:1},uni:h,colorWrite:!1,transparent:!0})),this.pre.visible=!1,this.pre.renderOrder=2;for(let u of[this.pre,this.mesh,this.hull,this.cast])u.frustumCulled=!1,u.matrixAutoUpdate=!1;this.hull.renderOrder=1,n.add(this.pre,this.mesh,this.hull),r.add(this.cast);let c=(u,d)=>new nu(u,d);this.s={dy:c(130,9),y:c(210,15),pitch:c(150,13),roll:c(150,10),tq:c(120,13),hy:c(70,12),hz:c(90,12),ear:c(150,9),earz:c(150,9),sq:c(420,22),jump:c(160,12)},this.tl=Array.from({length:5},(u,d)=>({y:c(95-d*13,8.5-d*.9),p:c(95-d*13,8.5-d*.9)})),this.sc=[c(110,8),c(70,6)],this.spin=0,this.blink=2,this.t=Math.random()*9,this.base=zl(),this.wp=Array.from({length:4},()=>new k),this.pipe=[new k,new k],this.up=new k(0,1,0)}fade(t){this.flash.w=t;let e=t>.004,i=t<.99;if(this.mesh.visible=this.hull.visible=i,this.pre.visible=e&&i,e!==this.mesh.material.transparent){for(let s of[this.mesh,this.hull])s.material.transparent=e;this.mesh.renderOrder=e?3:0,this.hull.renderOrder=e?4:1}}pose(t,e){let i=this.s,s=this.piv;this.t+=e;let n=this.t,r=t.speed,o=at(r/25),l=t.yaw+i.dy.step(t.drift*.26,e),h=[Te(l),0,ag(l)],c=[t.nx,t.ny,t.nz],u=h[0]*c[0]+h[1]*c[1]+h[2]*c[2],d=[h[0]-c[0]*u,h[1]-c[1]*u,h[2]-c[2]*u],p=Math.hypot(...d);d=d.map(W=>W/p);let m=[c[1]*d[2]-c[2]*d[1],c[2]*d[0]-c[0]*d[2],c[0]*d[1]-c[1]*d[0]],x=this.base;x.set(m[0],c[0],d[0],t.x,m[1],c[1],d[1],t.y,m[2],c[2],d[2],t.z,0,0,0,1);let f=(o*(Te(n*47)*.006+Te(n*31+1)*.005)+(t.rev||0)*Te(n*71)*.016+(t.charge||0)*Te(n*83)*.007)*(t.air?0:1),y=i.y.step(t.air?.06:0,e),v=i.sq.step(0,e),g=i.pitch.step(at(-t.acc*.0052,-.1,.09)+(t.boost?-.055:0)+(t.air?at(-t.vy*.052-.05,-.27,.22):0)-(t.squat||0)*.2,e),b=i.roll.step(at(t.lat*.0058,-.14,.14)+t.drift*.135,e),M=Si(this.b[0],x,[0,.25,0],g,0,b+Te(n*23)*.004*o,1-v*.5,1+v,1-v*.4,0,y+f,0);this.spin+=r*e;let S=this.W,E=at(t.steer*.42-t.drift*.62,-.62,.62);for(let W=0;W<4;W++){let G=W<2,rt=W%2?-1:1,dt=G?S.FR:S.RR,I=[rt*(G?S.FX:S.RX),dt,G?S.FZ:S.RZ],L=t.air?-.09:-rt*b*.12+y*.35,X=!G&&t.drift*rt>0?.05*Dl(t.drift):0;Si(this.b[an.wh+W],x,I,this.spin/dt%(2*lg),G?E:0,0,1,1,1,0,L+X,0)}let _=i.hy.step(t.steer*.4+t.drift*.62+(t.look||0),e),w=i.tq.step(t.steer*.22+t.drift*.36,e),T=i.hz.step(-t.steer*.16-t.drift*.2,e),A=(1-o)*Te(n*3.1)*.03,R=i.jump.step(t.air?.1:0,e)+(t.cheer?Dl(Te(n*7))*.13:0),N=Si(this.b[1],M,s.torso,-g*.8+(t.air?-.12:0)+A*.4+(t.boost?-.09:0),w*.55,-w*1.15,1,1+v*.6+A*.6,1,0,R,0),P=Si(this.b[2],N,s.head,(t.boost?.1:.02)-(t.squat||0)*.34-(t.cheer?.16+Dl(Te(n*7))*.1:0)+Te(n*2.2)*.02,_,T-w*.3+(t.cheer?Te(n*7)*.14:0),1+v*-.3,1+v*.5,1-v*.3,0,f*1.6,0);this.blink-=e,this.blink<-.13&&(this.blink=1.6+Math.random()*3.2),Si(this.b[an.eyes],P,s.eyes,0,0,0,1,this.blink<0?.12:1,1);let D=i.ear.step(-o*.4-(t.boost?.28:0)-i.y.v*.22-(t.air?.12:0)+Te(n*13)*.03*o,e),U=i.earz.step(t.lat*.004-_*.1,e);Si(this.b[3],P,s.ears[0],D,0,U-.02+(Te(n*1.7)>.985?.2:0)),Si(this.b[4],P,s.ears[1],D,0,U+.02),Si(this.b[an.steer],M,s.steer,0,0,t.steer*.9-t.drift*.7);{let W=this.hand=(this.hand||0)+((t.cheer||t.fly&&t.air?1:0)-(this.hand||0))*(1-og(-e*9)),G=this.b[an.hands];if(W<.01)G.copy(this.b[an.steer]),this.b[19].copy(G);else{let rt=t.cheer?Te(n*14)*.16:0,dt=W*W*(3-2*W);Si(G,N,[.15,s.steer[1],.28],-.7*dt,0,-.35*dt+rt,1,1,1,.5*dt,(.6+rt*.4)*dt,-.26*dt),Si(this.b[19],N,[-.15,s.steer[1],.28],-.7*dt,0,.35*dt+rt,1,1,1,-.5*dt,(.6-rt*.4)*dt,-.26*dt)}}let V=M;for(let W=0;W<5;W++){let G=Te(n*((t.cheer?11:4.2)+o*5)-W*.95)*(t.cheer?.16:.05+.05*o)*(W+1)*.5,rt=this.tl[W].y.step(at(-t.lat*.0066-t.drift*.24,-.46,.46)+G*1.5,e),dt=this.tl[W].p.step(at(-i.y.v*.16-t.vy*.026,-.42,.42)-o*.07-(t.boost?.07:0)+G*.8,e);V=Si(this.b[an.tail+W],V,s.tail[W],dt,rt,0)}let Y=this.sc[0].step(-t.lat*.01-t.drift*.2,e),it=this.sc[1].step(-t.lat*.012-t.drift*.2,e),O=Si(this.b[an.sc0],N,s.scarf,(1-o)*-.95+Te(n*11)*.12*o+.02+(t.boost?.16:0)+at(-t.vy*.05,-.2,.35)*(t.air?1:0),Y+Te(n*8.3)*.12*o,Te(n*9)*.2*o);Si(this.b[an.sc1],O,s.scarf2,(1-o)*-.25+Te(n*11-1.4)*.3*o,it+Te(n*8.3-1.2)*.22*o,Te(n*9-1)*.2*o);let K=x.elements,J=(W,G,rt,dt,I=K)=>W.set(I[0]*G+I[4]*rt+I[8]*dt+I[12],I[1]*G+I[5]*rt+I[9]*dt+I[13],I[2]*G+I[6]*rt+I[10]*dt+I[14]);J(this.wp[0],S.FX,0,S.FZ),J(this.wp[1],-S.FX,0,S.FZ),J(this.wp[2],S.RX,0,S.RZ),J(this.wp[3],-S.RX,0,S.RZ);let Z=M.elements;J(this.pipe[0],.27,.8,-1.14,Z),J(this.pipe[1],-.27,.8,-1.14,Z)}paint(t){if(t===(this.pid||"own"))return;this.pid=t;let e=Di.find(i=>i.id===t);for(let i of[this.gh,this.gl]){let s=i.attributes.col,n=s.array,r=i.userData.col||(i.userData.col=n.slice());for(let o=0;o<n.length;o+=4){let l=null;if(e&&e.a)for(let h=0;h<2;h++){let c=hg[this.key][h];r[o]===c[0]&&r[o+1]===c[1]&&r[o+2]===c[2]&&(l=h?e.b:e.a)}for(let h=0;h<3;h++)n[o+h]=l?l[h]:r[o+h]}s.needsUpdate=!0}}show(t){this.mesh.visible=this.hull.visible=this.cast.visible=t}lod(t){let e=t?this.gh:this.gl;this.mesh.geometry!==e&&(this.mesh.geometry=this.hull.geometry=e)}land(t){this.s.sq.x=-.09,this.s.y.kick(-at(t*.2,.3,2.4)),this.s.sq.kick(-at(t*.95,1.2,8.2)),this.s.pitch.kick(at(t*.1,0,1.1))}bump(t){this.s.roll.kick(t),this.s.sq.kick(-Dl(t)*.5)}};var{sin:Ui,cos:on,abs:Ot,min:Dt,max:zt,hypot:ln,exp:Fe,floor:Ns,sign:wi,atan2:We,PI:Pr,sqrt:Ol,tan:nf}=Math,Ji=a=>{for(;a>Pr;)a-=2*Pr;for(;a<-Pr;)a+=2*Pr;return a},Ir={time:[2.1,5.7],mul:[1.35,1.42],knock:.9,cut:1},kl=10,ug=3,dg=.42,Fl=[62,40,.7],pg={wind:[2.8,.16],wave:[1,0],hose:[1,0]},Ra=a=>(a=at(a),a*a*(3-2*a)),ti={top:25,boost:[1.25,1.3,1.35],time:[1,1.55,2.1],tier:[.48,1.05,1.75],grav:21,kr:.82},Ls={rest:.72,lean:.98,blend:.26,grip:4.8,hold:10.5},fg=a=>Ls.rest*Fe(Ls.lean*a),mg=a=>a>0?at(Math.log(a/Ls.rest)/Ls.lean,-1,1):-1,Bl=class{constructor(t){this.posts=[],this.slow=[],this.wy=0,Object.assign(this,t);let e=this.N;this.line=new Float32Array(e);let i=this.line,s=o=>this.a[o*10+5]-2,n=o=>(o=(o+e)%e,this.a[o*10]+this.a[o*10+4]*i[o]),r=o=>(o=(o+e)%e,this.a[o*10+2]-this.a[o*10+3]*i[o]);for(let o of[24,12,6,3])for(let l=0;l<160;l++)for(let h=0;h<e;h++){let c=(n(h-o)+n(h+o))/2-n(h),u=(r(h-o)+r(h+o))/2-r(h),d=c*this.a[h*10+4]-u*this.a[h*10+3];i[h]=at(i[h]+d*.5,-s(h),s(h))}this.vmax=new Float32Array(e);for(let o=0;o<e;o++){let l=[n(o-5),r(o-5)],h=[n(o),r(o)],c=[n(o+5),r(o+5)],u=Ji(We(c[0]-h[0],c[1]-h[1])-We(h[0]-l[0],h[1]-l[1]));this.vmax[o]=Dt(60,1.75/(Ot(u)/(5*this.ds)+.001))}}lane(t,e=1){let i=this.rule;return i?i.kind==="wind"?e*xt(i.a,-i.a*.25,Ra((t-i.s0-8)/(i.s1-i.s0-14))):i.c+e*i.a*Ui(at((t-i.s0)/(i.s1-i.s0))*Pr*3):0}g(t,e){return this.a[(t%this.N+this.N)%this.N*10+e]}find(t,e,i,s){let n=1e9,r=i;for(let g=-7;g<=9;g++){let b=((i+g)%this.N+this.N)%this.N,M=this.a[b*10]-t,S=this.a[b*10+2]-e,E=M*M+S*S;E<n&&(n=E,r=b)}let o=r*10,l=this.a,h=(t-l[o])*l[o+3]+(e-l[o+2])*l[o+4],c=r;h<0&&(c=(r-1+this.N)%this.N,h+=this.ds);let u=at(h/this.ds),d=g=>xt(l[c*10+g],this.g(c+1,g),u);s.i=r,s.i0=c,s.f=u,s.s=(c+u)*this.ds;let p=d(0),m=d(2);s.tx=d(3),s.tz=d(4),s.d=(t-p)*s.tz-(e-m)*s.tx,s.bank=d(7);let x=nf(s.bank);s.y=d(1)-s.d*x,s.hw=d(5),s.k=d(6),s.gap=l[c*10+9]&&this.g(c+1,9)?1:0;let f=(this.g(c+2,1)-this.g(c-1,1))/(3*this.ds),y=[s.tz*x-s.tx*f,1,-s.tx*x-s.tz*f],v=ln(...y);return s.nx=y[0]/v,s.ny=1/v,s.nz=y[2]/v,s}},ru=class{constructor(t,e,i){this.T=t,this.key=e,this.idx=i,this.trait=yg[e],this.r={},this.in={steer:0,drift:!1,fizz:!1,go:1},this.m={top:1,turn:1,acc:1,mass:1},this.ev=[],this.reset(0,0)}reset(t,e){this.ix=this.iz=this.lk=0;let i=this.T,s=(Ns(t/i.ds)%i.N+i.N)%i.N,n=i.g(s,0)+i.g(s,4)*e,r=i.g(s,2)-i.g(s,3)*e;return this.x=n,this.z=r,i.find(n,r,s,this.r),this.y=this.r.y,this.h=We(this.r.tx,this.r.tz),this.vx=this.vz=this.vy=0,this.spd=0,this.steer=0,this.sr=0,this.db=0,this.yr=0,this.as=0,this.gq=0,this.gr=Ls.hold,this.tf=1,this.bt=1,this.ba=0,this.lk=0,this.kn=0,this.ks=0,this.dry=0,this.tint=0,this.dr=0,this.dDir=0,this.ch=0,this.tier=0,this.hop=0,this.boost=0,this.bMul=1,this.air=!1,this.airT=0,this.lat=0,this.acc=0,this.lap=0,this.prevS=this.r.s,this.dist=t<0?t:t-i.L,this.lemons=0,this.fizz=0,this.done=!1,this.fallT=0,this.backT=0,this.badT=0,this.guard=0,this.mud=0,this.padCd=0,this.nx=this.r.nx,this.ny=this.r.ny,this.nz=this.r.nz,this.wall=0,this.edge=0,this.dT=1,this.finT=0,this.draft=0,this.stun=0,this.juice=!1,this.zest=0,this.ram=0,this.fallS=null,this.slip=0,this.slipCd=0,this.idleT=0,this.spill=!1,this.sail=0,this.wind=!1,this.windT=0,this.wave=null,this.waveT=0,this.lift=0,this.liftV=0,this.hopT=0,this.hop2=0,this.cliff=0,this.marks=0,this.gift=0,this.gifts=0,this.giftWas=0,this.pD=!0,this}doBoost(t,e,i=0){this.boost=zt(this.boost,Dt(2.8,zt(this.boost,0)*.6+(ti.time[t]+i)*(this.trait==="burn"?1.25:1))),this.bMul=zt(this.boost>0?this.bMul:1,ti.boost[t]),this.bT=t,this.ev.push(["boost",t,e])}pour(t){let[e,i]=this.gift>0?pg[this.T.rule.kind]:[1,0];this.boost=Dt(9,zt(this.boost,0)*.6+Ir.time[t-1]*e*(this.trait==="burn"?1.25:1)),this.bMul=zt(this.boost>0?this.bMul:1,Ir.mul[t-1]+(t<2?i:0)),this.bT=2,this.zest=t>=2?this.boost:0,this.ram=t>=2?this.boost:0,this.ev.push(["boost",2,"fizz",t,e>1])}drop(t,e){let i=this.lemons>5?this.lemons-5:Dt(t,this.lemons);i>0&&(this.lemons-=i,this.ev.push(["drop",i,e]))}step(t,e){let i=this.T,s=this.in,n=this.m,r=Ui(this.h),o=on(this.h),l=this.vx*r+this.vz*o,h=this.vx*o-this.vz*r,c=l;{let S=this.dDir&&(s.steer-this.sr)*this.dDir<0?.66:1,E=t*11*S;this.sr+=at(s.steer-this.sr,-E,E),this.steer+=(this.sr-this.steer)*(1-Fe(-t*55))}let u=this.steer;if(this.fallT>0){if(this.fallT-=t,this.vy-=ti.grav*t*.3,this.y=zt(this.y+this.vy*t,i.wy-2.2),this.fallT<=0){let S=this.fallS!=null?this.fallS:(i.g1+7)*i.ds,E=this.lap,_=this.dist,w=this.lemons,T=this.juice,A=this.bigLap;this.reset(S,0),this.lap=E,this.lemons=w,this.juice=T,this.bigLap=A,this.dist=_+(S-(_%i.L+i.L)%i.L),this.vx=this.r.tx*17,this.vz=this.r.tz*17,this.y+=1.2,this.air=!0,this.stun=1,this.ev.push(["back"])}return}if(this.backT>0){this.backT-=t;let S=Dt(1,t*9),E=this.r,_=E.tz*E.d,w=-E.tx*E.d;this.x-=_*S,this.z-=w*S,this.h+=Ji(We(E.tx,E.tz)-this.h)*S,i.find(this.x,this.z,E.i,E),this.y=E.y+Ui(at(this.backT/.5)*Pr)*.9,this.vx=E.tx*14,this.vz=E.tz*14,this.spd=14,this.backT<=0&&(this.air=!0,this.airT=0,this.vy=0,this.ev.push(["back"]));return}if(!e&&this.human){let S=Ot(Ji(We(this.r.tx,this.r.tz)-this.h));if(this.badT=s.go&&!this.air&&l<5&&this.run>1.5||S>2&&!this.air?this.badT+t:0,this.run=(this.run||0)+t,this.badT>.7){this.badT=0,this.dDir=0,this.dr=0,this.ch=0,this.tier=0,this.backT=.5,this.ev.push(["lift"]);return}}else this.run=0;if(!e){this.rules(t,l),i.rule&&(r=Ui(this.h),o=on(this.h),c=l=this.vx*r+this.vz*o,h=this.vx*o-this.vz*r);{let K=Ot(s.steer)>.16?s.steer:Ot(u)>.2?u:0;s.drift&&!this.dDir&&!this.air&&l>11&&K?(this.dDir=wi(K),this.ch=0,this.tier=0,this.tint=0,this.hop=.16,this.dT=0,this.ev.push(["hop"])):this.dDir&&this.dT<.2&&(this.dT+=t,this.human&&s.steer*this.dDir<-.3&&i.g(this.r.i+5,6)*this.dDir<.008&&(this.dDir=-this.dDir,this.ch=0,this.tint=0,this.dT=1))}if(this.dDir){let K=u*this.dDir,J=(K>0?.8+.55*K:.8+.4*K)*(this.trait==="spark"?1.3:1);this.air||(this.ch+=t*J);let Z=0,W=0;for(let G=0;G<3;G++)this.ch>ti.tier[G]&&(Z=G+1),this.ch>ti.tier[G]-.14*J&&(W=G+1);if(this.tint=W,Z>this.tier&&(this.tier=Z,this.ev.push(["tier",Z])),!s.drift||l<8){let G=this.tier,rt=this.ch;this.dDir=0,this.ch=0,this.tier=0,this.tint=0,G&&l>=8&&this.doBoost(G-1,"drift",.34*at((rt-ti.tier[G-1])/((ti.tier[G]||2.9)-ti.tier[G-1])))}}this.dr+=(this.dDir-this.dr)*(1-Fe(-t*(this.dDir?7:6))),this.db+=at(this.dDir-this.db,-t/Ls.blend,t/Ls.blend);let S=Ra(Ot(this.db)),E=wi(this.db);if(s.fizz&&this.lemons>=5&&(!this.air||this.gift>0)){let K=Dt(this.pmax||2,Ns(this.lemons/5));this.lemons-=5*K,this.pour(K),s.fizz=!1,this.juice&&(this.spill=!0)}{let K=this.wave||this.wind;this.zest>0&&!K&&(this.zest-=t),this.ram>0&&!K&&(this.ram-=t)}this.slip>0&&(this.slip-=t),this.slipCd>0&&(this.slipCd-=t),this.human&&(this.idleT=Ot(s.steer)<.12?this.idleT+t:0);let _=ti.top*n.top*(1+Dt(5,this.lemons)*.003)*(this.draft>.6?1.035:1)*(1-this.mud*(this.zest>0?0:this.help>=1?.5:.62))*(this.slip>0?this.boost>0?.95:.76:1);this.boost>0?(this.wave||this.wind||(this.boost-=t),this.boost<=0&&(this.bMul=1)):this.bMul=1,this.bt+=this.bMul>this.bt?Dt(this.bMul-this.bt,t*4):zt(this.bMul-this.bt,-t*.34),_*=this.bt;let w=this.boost>0||this.wave||this.wind;this.ba+=((w?1:0)-this.ba)*(1-Fe(-t*(w?13:9)));let T=this.wave,A=i.rule;T?_=zt(_,T.v+at((T.s-this.r.s)*1.7,-5,5)):this.wind?_=zt(_,A.v*n.top*(this.boost>0?1.15:1)):this.sail>0&&(_=Dt(_,A.out*n.top));let R=l/_,N=R<1?xt(n.acc*xt(21,5.2,Math.pow(at(R),1.4)),34,this.ba):-7.5*(R-1)*8;s.go||(N=-Dt(14,l*3+.5)),this.air&&!this.sail&&(N*=.3),this.stun>0&&(this.stun-=t),l+=N*t,l>_&&R<1&&(l=_),(this.mud||this.slip>0)&&l>_&&(l-=Dt(l-_,t*22));let P=xt(u*u*9.5,.25,S);if(this.lk>1e-4){let K=Dt(this.lk*(1-Fe(-t*11)),t*4.2);this.lk-=K,l*=Fe(-K),this.guard>0&&(h*=Fe(-K))}l-=P*t*at(l/25)*1.4;let D=at(l/9);this.tf+=((this.setT>0||this.ram>0?1.2:1)*(this.sail>0?.95:this.air?.35:1)-this.tf)*(1-Fe(-t*11));let U=xt(u*xt(2.5,1.24,at(l/25))*n.turn,E*fg(u*E),S)*D*this.tf;U=this.assist(U,l,t),U=this.yr+at(U-this.yr,-t*20,t*20),this.yr=U,this.h+=U*t,r=Ui(this.h),o=on(this.h),this.kn=zt(0,this.kn-t*4),this.gr+=((this.sail>0?6.5:this.air?this.windT>0?5:.4:xt(Ls.hold,Ls.grip,S)*(this.setT>0?1.35:1))-this.gr)*(1-Fe(-t*(this.air?30:12)));let V=this.vx*o-this.vz*r;this.kn<=0&&(this.ks=V);let Y=(this.ks+(V-this.ks)*Fe(-this.kn*8*t))*Fe(-this.gr*(1-.95*at(this.guard*9))*t),it=this.vx*r+this.vz*o,O=Ot(h)>.1?Ol(zt(0,it*it+(h*h-Y*Y)*.7))-it:0;l=l+(it-c)+zt(0,O)*.6,h=Y,this.vx=r*l+o*h,this.vz=o*l-r*h}this.acc+=((l-c)/t-this.acc)*Dt(1,t*10),this.lat+=(this.vx*0+(this.yr||0)*l-this.lat)*Dt(1,t*9),this.x+=this.vx*t,this.z+=this.vz*t;let d=i.find(this.x,this.z,this.r.i,this.r),p=d.s-this.prevS;p<-i.L/2&&(p+=i.L),p>i.L/2&&(p-=i.L),this.prevS=d.s,this.dist+=p;let m=Ns(this.dist/i.L)+1;m>this.lap&&(this.lap=m,this.ev.push(["lap",m])),this.lift+=((this.liftV||0)-this.lift)*Dt(1,t*9);let x=d.gap,f=x?-9:d.y+this.lift;if(this.air){if(this.airT+=t,this.sail>0){let S=this.vx*d.tx+this.vz*d.tz,E=(i.g(d.i+4,1)-i.g(d.i,1))/(4*i.ds)*S,_=this.y-d.y,w=at(E,-6,3)+(this.wind?at((i.rule.h-_)*2.2,-3,3.4):d.s<i.g1*i.ds+8?.2:-2.3);this.vy+=(w-this.vy)*Dt(1,t*(this.airT<.25?2:6))}else this.vy-=ti.grav*t;if(this.y+=this.vy*t,!x&&this.y<=f)if(this.y<f-1.6)this.fall();else{let S=-this.vy+(this.gy||0);if(this.air=!1,this.y=f,this.ev.push(["land",zt(0,S),this.airT]),this.hop2)this.hop2=0,this.dry=.8,this.setT=zt(this.setT||0,1.3),this.doBoost(2,"hose");else if(this.windT>.3){let E=i.rule,_=d.s>E.m0-this.help*2&&d.s<E.m1+this.help*2;this.doBoost(_?2:0,"wind"),this.setT=_?1.6:.35,_&&(this.marks++,this.pay(),this.boost=zt(this.boost+1.8,2.5),this.bMul=zt(this.bMul,1.5)),this.ev.push(["mark",_])}else this.airT>(this.trait==="hop"?.28:.55)&&this.doBoost(this.trait==="hop"?1:0,"land");this.windT=0,this.sail=0,this.cliff=0,this.wind=!1,this.airT=0,this.vy=0}else this.y<i.wy+.1&&x&&this.fall()}else{let S=(f-this.y)/t,E=this.y+(this.gy||0)*t;if(x||E-f>.16){if(this.air=!0,this.airT=0,this.vy=at(this.gy||0,-4,9),x){this.vy=zt(this.vy,3.4);{let _=this.vx*d.tx+this.vz*d.tz,w=i.leap||0;w&&_<w&&_>4&&(this.vx+=d.tx*(w-_),this.vz+=d.tz*(w-_))}this.ev.push(["jump"]),i.rule&&i.rule.kind==="wind"&&(this.cliff=1,this.windT=0)}this.y+=this.vy*t}else this.gy=xt(this.gy||0,at(S,-12,12),Dt(1,t*22)),this.y=f}this.hop>0&&(this.hop-=t);let y=Dt(1,t*(this.air?2.5:14)),v=this.air?[0,1,0]:[d.nx,d.ny,d.nz];this.nx=xt(this.nx,v[0],y),this.ny=xt(this.ny,v[1],y),this.nz=xt(this.nz,v[2],y),this.dry>0&&(this.dry-=t);let g=0;if(!this.air){for(let S of i.slow)if((S.cut||!(this.dry>0))&&d.s>S.s0&&d.s<S.s1&&d.d>S.d0&&d.d<S.d1&&this.trait!=="sure"&&(g=S.cut?1:.68,!this.mudIn)){this.mudIn=!0;let E=S.cut&&this.zest>0;this.ev.push(E?["cut",S.kind]:["mud",S.kind,S.cut?1:0]),E&&(this.doBoost(2,"cut"),this.boost+=S.pay??Ir.cut,this.bMul=zt(this.bMul,S.mul||1),this.zest=zt(this.zest,this.boost),this.setT=zt(this.setT||0,.6))}}g||(this.mudIn=!1),this.mud+=(g-this.mud)*Dt(1,t*9),this.wall=0,this.guard>0&&(this.guard-=t),this.scr>0&&(this.scr-=t),this.hitCd>0&&(this.hitCd-=t);let b=d.hw+1.75-ti.kr,M=0;if(i.open)for(let S of i.open)S.side===wi(d.d)&&d.s>S.s0&&d.s<S.s1&&(M=1);if(this.air&&!M&&(x||this.y>d.y+.5||this.edge>0)&&Ot(d.d)>b-2.6){let S=wi(d.d),E=S*d.tz,_=-S*d.tx,w=this.vx*E+this.vz*_,T=at((Ot(d.d)-b+2.6)/2.6,0,1.6),A=w>-3?zt(-3*zt(0,T-.8),w-(w+3)*(1-Fe(-t*15*T))):w,R=Dt(0,A-w),N=ln(this.vx,this.vz);this.vx+=E*R,this.vz+=_*R;let P=N/zt(1,ln(this.vx,this.vz));P<1.05&&(this.vx*=P,this.vz*=P),this.h+=at(Ji(We(this.vx,this.vz)-this.h),-1.6*t,1.6*t)*T,this.edge=.6}else this.edge>0&&(this.edge-=t);if(this.edge>0&&!M&&Ot(d.d)>b){let S=wi(d.d),E=Dt(Ot(d.d)-b,7*t);this.x-=S*d.tz*E,this.z+=S*d.tx*E;let _=(this.vx*d.tz-this.vz*d.tx)*S;_>0&&(this.vx-=S*d.tz*_,this.vz+=S*d.tx*_)}else if(Ot(d.d)>b&&!x){let S=wi(d.d);M?Ot(d.d)>b+.75&&!this.air&&(this.fallS=d.s+8,this.fall()):this.touch(-S*d.tz,S*d.tx,Ot(d.d)-b,S,t)}if(!this.air||this.y<d.y+1.2)for(let S of i.posts){let E=this.x-S.x,_=this.z-S.z,w=S.r+ti.kr*.9,T=E*E+_*_;if(T<w*w&&T>1e-6){let A=Ol(T),R=E*d.tx+_*d.tz,N=E*d.tz-_*d.tx,P=wi(N)||(this.r.d>=S.d?1:-1),D=Dt(24*t,zt(0,Ol(zt(0,w*w-R*R))-Ot(N)));this.x+=d.tz*P*D,this.z-=d.tx*P*D,this.hitCd>0||(this.hitCd=.6,this.ev.push(["hit",4,-P,1]))}}this.spd=l+(zt(l,ln(this.vx,this.vz))-l)*at(this.guard*10),this.padCd-=t}rules(t,e){let i=this.T,s=i.rule,n=this.r,r=this.in,o=r.drift&&!this.pD;if(this.pD=r.drift,this.hopT>0&&(this.hopT-=t),!s)return;let l=n.s,h=this.rs===void 0?l:this.rs;if(this.rs=l,this.paidT>0&&(this.paidT-=t),this.setT>0&&(this.setT-=t),s.kind==="wind"){if(this.air?this.cliff&&!(this.sail>0)&&r.drift&&l<s.s1-12&&(this.sail=1,this.dDir=0,this.ch=0,this.tier=0,this.ev.push(["sail"])):this.cliff=0,this.sail>0)if(!r.drift||l>s.s1&&l<s.s1+60)this.sail=0,this.wind=!1,this.setT=1.6,this.vy=Dt(this.vy,-7),this.cliff=2,this.ev.push(["fold"]);else{let c=Ot(n.d-i.lane(l,this.lap%2?-1:1))<s.w;c&&(this.windT+=t,this.wind||this.ev.push(["wind"])),this.wind=c}}else if(s.kind==="hose"){if(this.air&&this.hop2){let c=n.hw-2.8,u=at(n.d,-c,c)-n.d,d=We(this.vx,this.vz),p=at(Ji(We(n.tx,n.tz)+at(u*.09+at(r.steer)*.1,-.3,.3)-d)*7,-2.6,2.6)*t,m=on(p),x=Ui(p),f=this.vx;this.vx=f*m+this.vz*x,this.vz=this.vz*m-f*x,this.h+=p}for(let c of s.hoses){let u=c.s-l;u>30||u<-6||n.d<c.d0||n.d>c.d1||(o&&!this.air&&u<e*(this.help>=1?.5:.38)&&u>-1.2?(this.air=!0,this.airT=0,this.vy=c.vy,this.y+=.05,this.hop2=1,this.hopT=c.vy*2/ti.grav+.5,this.dDir=0,this.ch=0,this.tier=0,this.pay(),this.jet=1,this.ev.push(["hose"])):!this.air&&l>=c.s&&h<c.s&&c.s-h<4&&(this.vx*=.93,this.vz*=.93,this.hop=.14,this.ev.push(["trip"])))}}if(this.air&&(this.hop2||this.sail>0||this.windT>0)){let c=this.vx*n.tx+this.vz*n.tz,u=n.k*c*t,d=on(u),p=Ui(u),m=this.vx;this.vx=m*d+this.vz*p,this.vz=this.vz*d-m*p,this.h+=u}this.wave?(this.waveT+=t,this.waveT>.9&&!this.waveP&&(this.waveP=1,this.pay())):this.waveP=0,this.gift=this.wave||this.wind||this.hopT>0?1:0}pay(){this.gifts++,this.paidT=10}assist(t,e,i){let s=this.r;this.as+=(this.help2(t,e)-this.as)*(1-Fe(-i*24));let n=t+this.as;if(this.gq+=((this.guard>0?1:0)-this.gq)*(1-Fe(-i*(this.guard>0?17:12))),this.gq>.004){let r=Ji(We(s.tx,s.tz)+(this.gs||0)*.12-this.h);n=xt(n,(t*r<0?0:t)+at(r*5,-2,2),this.gq)}return n}help2(t,e){let i=this.r,s=this.T,n=this.setT>0?zt(this.help||0,.9):this.help||0;if(n&&(this.wave||this.wind)&&!this.dDir){let v=this.wave?this.wave.m:this.lap%2?-1:1,g=9+e*.2,b=(s.lane(i.s+g,v)-i.d)/g,M=Ji(We(this.vx,this.vz)-We(i.tx,i.tz));return at((b-M)*3+(this.air?0:s.g(i.i+3,6)*e),-1,1)*Dt(.75,.3+n*.5)}if(!n||this.air||e<6)return 0;let r=this.vx*i.tz-this.vz*i.tx,o=i.d+r*.42,l=i.hw-.9,h=Ot(o)-l*.62;if(this.dDir){let v=wi(o);return h<=0?0:this.dDir!==v?-v*at(h*.35)*.75*n:-t*at(h*.3)*.5*n}let c=(5+e*.34)/s.ds+i.f,u=Ns(c),d=c-u,p=xt(s.g(i.i0+u,3),s.g(i.i0+u+1,3),d),m=xt(s.g(i.i0+u,4),s.g(i.i0+u+1,4),d),x=Ji(We(p,m)-We(this.vx,this.vz));if(h>0&&wi(x)===wi(o))return 0;let f=h>0?at(h/(l*.45))*.95*n:0,y=n*xt(.62*xt(1,.3,at((this.idleT-2.5)/2.5)),.16,Ra(Ot(this.steer)/.35));return at(x*3.2,-1.25,1.25)*zt(f,y)}touch(t,e,i,s,n,r){let o=this.r;this.x+=t*i,this.z+=e*i;let l=this.vx*t+this.vz*e;if(l>=0)return;let h=-l,c=ln(this.vx,this.vz);this.vx-=t*l*1.22,this.vz-=e*l*1.22,this.wall=h;let u=at((c-13)/11,.08,1);if(h>1.1)this.lk=Dt(.5,this.lk-u*Math.log(1-at((h-1)*.03,0,.36)*(r?.45:1)*(this.trait==="tough"?.5:1)*(1-.45*at((this.help||0)*1.4-.4)))),this.kn=0,this.guard=zt(this.guard,.1+Dt(.3,h*.035)),this.gs=-s;else{let p=Fe(-n*.55);this.vx*=p,this.vz*=p,Ot(this.in.steer)<.16&&!this.dDir&&(this.guard=zt(this.guard,.12),this.gs=-s)}let d=this.vx*o.tx+this.vz*o.tz;if(d<9&&this.in.go&&h>1.1&&(this.vx+=o.tx*(9-d),this.vz+=o.tz*(9-d),d=9),h>1.1&&d>=9){let p=c*.98;p>d&&(this.lk=Dt(1.3,this.lk+(Math.log(p/d)*.8+h*.032*(r?.4:1))*u),this.vx+=o.tx*(p-d),this.vz+=o.tz*(p-d))}h>3.2?(this.hitCd>0||(this.hitCd=.45,this.ev.push(["hit",h,s,r]),h>6.5&&!r&&this.drop(2,"wall")),h>8&&!r&&(this.dDir=0,this.ch=0,this.tier=0)):this.scr>0||(this.scr=.05,this.ev.push(["scrape",h,s]))}fall(){this.drop(3,"fall"),this.sail=0,this.wind=!1,this.cliff=0,this.fallT=.75,this.vx*=.2,this.vz*=.2,this.vy=Dt(this.vy,-3),this.ev.push(["splash"])}},gg=(a,t)=>a.rank[t]===0,Hl=class{constructor(t,e,i){this.k=t,this.r=rn(e*7919+13),this.o={skill:1,lane:0,wob:.5,drift:1,rule:0,tap:.03,...i},this.t=this.r()*10,this.err=0,this.errT=4+this.r()*8,this.lane=this.o.lane,this.hold=0}step(t,e){let i=this.k,s=i.T,n=i.r,r=this.o;this.t+=t;let o=zt(6,i.spd);{let T=e.player,A=i.dist-T.dist;if(i!==T&&(A>1.5&&A<16||A<-1&&A>-9)&&!T.done){let R=n.d-T.r.d,N=A<0?3.3:2.6,P=Ot(R)<N-.3?(R>=0?1:-1)*(N-Ot(R)):0;this.shy=xt(this.shy||0,P*1.3,Dt(1,t*1.6))}else this.shy=xt(this.shy||0,0,Dt(1,t))}(this.errT-=t)<0&&(this.errT=9+this.r()*10,this.err=(this.r()-.5)*2.4),this.err*=Fe(-t*.8);let l=0;for(let T of e.karts){if(T===i||T.out)continue;let A=T.dist-i.dist;if(A>.3&&A<9){let R=T.r.d-n.d;Ot(R)<2.1&&(l+=(R>0?-1:1)*(1-A/9)*2.6)}}this.av=xt(this.av||0,l,Dt(1,t*4));let h=4.5+o*.42,c=n.i+Math.round(h/s.ds),u=(c%s.N+s.N)%s.N,d=s.g(c,5)-1.5,p=at(s.line[u]*.86+this.lane*(1-Dt(1,Ot(s.g(c,6))*14))+Ui(this.t*.5+r.lane)*r.wob+this.err+this.av+(this.shy||0),-d,d);if(r.pads&&e.pads)for(let T of e.pads){let A=T.s*s.ds-n.s;if(A<-s.L/2&&(A+=s.L),A>1&&A<r.pads){p=xt(p,at(T.d,-d,d),Dt(1,(r.pads-A)/12));break}}if(i.ram>0&&r.hunt)for(let T of e.karts){let A=T.dist-i.dist;if(T!==i&&!T.out&&A>-.5&&A<26&&!(T.slipCd>0)){p=at(T.r.d,-d,d);break}}{let T=e.bigFor(i);if(T&&(zt(1,i.lap)*5+i.idx*3+e.sd)%10/10<(r.big??.6)){let A=T.s-n.s;A<-s.L/2&&(A+=s.L),A>1&&A<48&&(p=xt(p,at(T.d,-d,d),Dt(1,(48-A)/16)))}}for(let T of s.posts){let A=T.s-n.s;if(A<-s.L/2&&(A+=s.L),A>-2&&A<34){let R=T.r+1.9,N=T.side||(p>=T.d?1:-1);(N>0?p<T.d+R:p>T.d-R)&&(p=T.d+N*R)}}for(let T of s.slow){if(i.hop2)continue;let A=T.s0-n.s;if(A<-s.L/2&&(A+=s.L),T.cut&&i.zest>0){A<40&&A>-(T.s1-T.s0)&&(p=T.d0*.35+T.d1*.65);continue}let R=T.cut?2.3:1.2;A<(T.cut?40:26)&&A>-(T.s1-T.s0)&&p>T.d0-R+.2&&p<T.d1+R-.2&&(p=Ot(T.d0-1-p)<Ot(T.d1+1-p)&&T.d0-1>-d||T.d1+1>d?T.d0-R:T.d1+R)}for(let T of e.slicks){if(T.by===i||T.t<.5)continue;let A=T.s-n.s;if(A<-s.L/2&&(A+=s.L),A>2&&A<28&&Ot(p-T.d)<2.3&&(T.id*7+i.idx*13)%10/10<(r.dodge??.7)){let R=T.d>d-2.6?-1:T.d<-d+2.6||p>=T.d?1:-1;p=at(T.d+R*2.5,-d,d)}}let m=s.rule,x=0,f=0,y=0;if(this.tapT=0,m&&(zt(1,i.lap)*7+i.idx*3+e.sd)%10/10<r.rule){if(m.kind==="wind")(i.sail>0||n.s>m.s0-60&&n.s<m.s0+2)&&(y=1,p=at(s.lane(zt(n.s,m.s0)+h,i.lap%2?-1:1),-d,d)),n.s>m.s0&&n.s<m.s0+3&&(this.err2=(this.r()-.5)*4*r.tap),i.air&&i.cliff&&(x=n.s<(m.m0+m.m1)/2-o*.55+(this.err2||0)*o?3:4);else if(m.kind==="hose")for(let T of m.hoses){let A=T.s-n.s;A>-2&&A<44&&(f=1,p=at(T.at,-d,d),A<24&&(x=1),A>8&&A<9.5&&(this.err2=(this.r()-.5)*2*r.tap),A<o*.2+(this.err2||0)*o&&(x=2))}else if(m.kind==="wave"){let T=i.wave,A=60;if(!T)for(let R of e.waves){let N=R.s-n.s;R.a>.3&&N>-1&&N<A&&R.s<m.s1-22&&(A=N,T=R)}T?(y=1,p=at(s.lane(n.s+h,T.m),-d,d)):n.s>m.s0-40&&n.s<m.s0&&(p=at(m.c,-d,d))}}c>s.g0-26&&c<s.g1+6&&!(m&&m.kind==="wind"&&r.rule)&&(p*=.35),this.want!==void 0&&(p=at(this.want,-d,d));let v=s.g(c,0)+s.g(c,4)*p,g=s.g(c,2)-s.g(c,3)*p,b=We(i.vx,i.vz),M=i.dDir?xt(i.h,b,.55):i.h,S=Ji(We(v-i.x,g-i.z)-M),E=at(S*(i.dDir?3.4:3),-1,1);y&&!i.dDir&&(E=at(((p-n.d)/h-Ji(b-We(n.tx,n.tz)))*3.4+(i.air?0:s.g(n.i+4,6)*o/1.35),-1,1));let _=0;for(let T of[6,12,20])_+=s.g(n.i+T,6)/3;let w=s.g(n.i+4,6);if(!i.dDir)r.drift&&Ot(_)>.03&&Ot(w)>.018&&i.spd>16&&wi(_)===wi(S||_)&&!i.air?(i.in.drift=!0,Ot(E)<.3&&(E=wi(_)*.5)):i.in.drift=!1;else{let T=v-i.x,A=g-i.z,R=ln(T,A)+.1,N=2*Ui(Ji(We(T,A)-b))/R*i.spd*1.15;E=mg(N*i.dDir/(i.tf||1))*i.dDir;let P=(s.g(n.i+8,6)+s.g(n.i+14,6)+s.g(n.i+20,6))/3*i.dDir,D=(i.vx*n.tz-i.vz*n.tx)*i.dDir,U=-(n.d*i.dDir)>n.hw-1.3&&D<-1.5||n.d*i.dDir>n.hw-1.2&&D>.5;this.open=P<.012?(this.open||0)+t:0;let V=Dt(3,r.drift+(r.drift>1&&P>.022?1:0));i.in.drift=!(U&&i.ch>.25||this.open>.22||i.tier>=V&&P<.03||i.tier>=3)}if(x&&(i.in.drift=x===3||x===2&&!i.air),i.in.steer=E,i.in.go=1,i.juice){this.jt=(this.jt||0)+t;let T=!1;for(let A of e.karts){let R=i.dist-A.dist;A!==i&&R>3&&R<13&&Ot(A.r.d-n.d)<2.4&&(T=!0)}i.in.fizz=i.lemons>=5&&!i.air&&Ot(_)<.02&&(T&&this.jt>.8||this.jt>9)}else this.jt=0,i.in.fizz=i.lemons>=5&&Ot(_)<.012&&this.t%3<.1}},vg=-3.2,xg=(a,t)=>{for(let e=a.length-1;e>0;e--){let i=Ns(t()*(e+1));[a[e],a[i]]=[a[i],a[e]]}return a},Ca={maple:[1.004,1,1,1],penguin:[1.003,.975,.98,1.05],frog:[.998,1.07,1.05,.9],hippo:[1.002,.94,.92,1.5],cheetah:[1.009,.93,.98,1],rabbit:[.998,1.06,1.12,.85]},yg={maple:"lemons",penguin:"sure",frog:"hop",hippo:"tough",cheetah:"burn",rabbit:"spark"},Lr=class{constructor(t,e,i={}){this.T=t,this.pads=i.pads||null;let s=i.seed!==void 0?rn(i.seed*131+17):Math.random;for(let c of t.posts)if(c.x===void 0){let u=Ns(c.s/t.ds);c.x=t.g(u,0)+t.g(u,4)*c.d,c.z=t.g(u,2)-t.g(u,3)*c.d}this.laps=i.laps||2,this.ko=i.kind==="ko"?{at:i.koAt||[19,27,35,43],i:0}:null,this.koLeft=null,this.koLast=null,this.karts=e.map((c,u)=>new ru(t,c,u)),this.player=this.karts[0],this.speed=i.speed||1;for(let c of this.karts){let u=Ca[c.key];c.m={top:u[0]*this.speed,turn:u[1],acc:u[2],mass:u[3]}}for(let c of this.karts)c.pmax=i.pour||2;this.sling=i.sling!==!1,this.player.human=!0,this.player.help=i.help??.5,this.auto=new Hl(this.player,1,{lane:0,wob:.2,drift:2});let n=[2.4,-2.2,1.2,-3,.2],r=i.rank||(i.shuffle?xg([0,1,2,3,4],s):[0,1,2,3,4]);this.rank=r,this.ace=i.ace||0;let o=r.map(c=>[1.01,.97,.91,.87,.83][c]+(i.pace||0)-(i.spread||0)*c/4+(c<2&&i.lead||0)-(c&&i.lead<0?.014:0)+((i.mid||[])[c]||0));this.drv=this.karts.slice(1).map((c,u)=>new Hl(c,u+3,{lane:n[u],wob:.55,drift:u%2?1:2,rule:r[u]<2?.55:.3,tap:.05})),this.form=o.map(()=>0),this.newForm=()=>{for(let c=0;c<o.length;c++)this.form[c]=(s()+s()-1)*(i.form??.022)},this.newForm(),this.base=o,this.tug=i.tug??1,this.back=i.back??this.tug,this.lem=[];let l=(c,u,d,p=0,m=3.4)=>{for(let x=0;x<d;x++)this.lem.push({s:c+x*m,d:u+p*x,t:0})};for(let c of i.lemons||[])l(...c);let h=c=>{let u=Ns(c.s/t.ds),d=c.s/t.ds-u,p=m=>xt(t.g(u,m),t.g(u+1,m),d);c.x=p(0)+p(4)*c.d,c.z=p(2)-p(3)*c.d,c.y=p(1)-c.d*nf(p(7))+.75};for(let c of this.lem)h(c);this.big=(i.big||[]).map(([c,u])=>({s:c,d:u}));for(let c of this.big)h(c),c.y+=.55;this.slicks=[],this.sid=0,this.waves=[],this.wid=0,this.leak=(i.leak||[]).map(([c,u])=>{let d={s:c,d:u};h(d);let p={};return t.find(d.x,d.z,Ns(c/t.ds),p),{x:d.x,z:d.z,y:p.y,nx:p.nx,ny:p.ny,nz:p.nz,s:c,d:u}}),this.leakT=1.5,this.leakI=0,this.sd=Ns(s()*10),this.grid()}bigFor(t){let e=this.big.length;return e&&t.bigLap!==t.lap?this.big[(zt(1,t.lap)-1)%e]:null}grid(t=2.6){let e=[5,0,1,2,3,4];this.karts.forEach((i,s)=>{let n=e[s],r=-5.5-n*3.1;i.reset(r,(n%2?-1:1)*t),i.dist=r,i.lap=0,i.prevS=(r%this.T.L+this.T.L)%this.T.L,i.done=!1,i.place=n+1,i.lemons=i.trait==="lemons"?2:0,i.bigLap=-1}),this.slicks.length=0,this.waves.length=0,this.waveCd=0,this.newForm(),this.t=-99,this.state="grid",this.over=0;for(let i of this.lem)i.t=0;this.finish=[]}start(){this.state="count",this.t=-3.6}step(t,e,i){this.t+=t;let s=this.state==="run"||this.state==="done";if(this.state==="count"&&this.t>=0){this.state="run";for(let c of this.karts)c.ev.push(["go"]),c!==this.player&&(c.boost=0);this.player.in.pre&&this.player.doBoost(this.player.in.pre>1?1:0,"start")}let n=this.player,r=null,o=null;for(let c=1;c<this.karts.length;c++){let u=this.karts[c];if(u.done||u.out)continue;let d=u.dist-n.dist;d>0&&(!r||d<r.dist-n.dist)&&(r=u),d<=0&&(!o||d>o.dist-n.dist)&&(o=u)}for(let c=0;c<this.drv.length;c++){let u=this.karts[c+1];if(u.out)continue;this.drv[c].step(t,this);let d=n.dist-u.dist,p=this.laps*this.T.L-n.dist,m=this.base[c]+this.form[c],x=at(1-this.t/9);m+=x*.035,this.ace&&gg(this,c)&&d>22&&this.t>10&&(m+=at((d-22)*.0045,0,this.ace)*(p<this.T.L*.35?.75:1));let f=u===r||u===o,y=p<this.T.L*.35,v=y?d>0?0:f?1:n.help>.4?.9:.6:1,g=f?1.4:1;if(m+=at(d*(d<0?9e-4*(1+.5*n.help+1.3*n.help*n.help)*g:9e-4*g),-.055-.01*n.help-.095*n.help*n.help-(f?.02:0),f?.034:.028)*v*(d<0?this.back:this.tug),n.paidT>0&&n.help>.2){let b=Dt(1,n.help*2);m+=d<0?zt(-.09,d*.0045-.006)*b:-Dt(.03,zt(0,(m-this.base[c]-this.form[c])*.5))*b}if(d<0&&!y){let b=1e9;for(let M of this.karts){if(M===u||M.out)continue;let S=u.dist-M.dist;S>0&&S<b&&(b=S)}b>30&&b<1e8&&(m-=at((b-30)*.0016,0,.05))}u.m.top=m*(1+(Ca[u.key][0]-1)*.6)*this.speed,s||(u.in.drift=!1)}(i||n.done)&&this.auto.step(t,this),n.done?(this.auto.want=vg,n.in.fizz=!1,this.t-n.finT>.35&&(n.in.go=0,n.in.drift=!1,n.boost=Dt(n.boost,.01))):this.auto.want=void 0;for(let c of this.karts)c.out&&c!==n||(c.step(t,!s),s||(c.spd=0),c.jet&&(c.jet=0,c.human&&s&&this.soak(c)));s&&this.contact(t),this.T.rule&&this.T.rule.kind==="wave"&&this.surf(t);for(let c of this.karts)if(!(c.fallT>0||c.out)){if(c.padCd<=0&&!c.air)for(let u of e){let d=c.r.s/this.T.ds-u.s;if(d>-.6&&d<(u.len||5.5)/this.T.ds&&Ot(c.r.d-u.d)<u.w+.4){c.padCd=.7,c.doBoost(1,"pad");break}}for(let u of this.lem){if(u.t>0)continue;let d=u.x-c.x,p=u.z-c.z;d*d+p*p<2.1&&Ot(u.y-c.y-.6)<1.8&&(u.t=c===n?9:4,c.lemons<kl&&c.lemons++,c.ev.push(["lemon",u]))}}for(let c of this.lem)c.t>0&&(c.t-=t);if(s)for(let c of this.karts){if(c.fallT>0||c.out)continue;let u=this.bigFor(c);if(u&&!c.done){let d=u.x-c.x,p=u.z-c.z;d*d+p*p<6.2&&Ot(u.y-c.y-.6)<2.4&&(c.bigLap=c.lap,c.lemons=Dt(kl,c.lemons+5),c.juice=!0,c.knockCd=zt(c.knockCd||0,this.t+2),c.ev.push(["big",u]))}if(c.spill){c.spill=!1;let d=this.T,p=c.r.i;if(p>d.g0-40&&p<d.g1+10||c.air)continue;c.juice=!1;let m={x:c.x-Ui(c.h)*1.5,z:c.z-on(c.h)*1.5,y:c.r.y,nx:c.r.nx,ny:c.r.ny,nz:c.r.nz,s:c.r.s,d:c.r.d,t:7,T:7,by:c,id:++this.sid};this.slicks.push(m),c.ev.push(["spill",m])}}if(s&&this.leak.length&&(this.leakT-=t)<0){this.leakT=3.2;let c=this.leak[this.leakI++%this.leak.length];this.slicks.some(u=>u.leak===c&&u.t>.4)||this.slicks.push({...c,t:9,T:9,by:null,id:++this.sid,leak:c})}for(let c of this.slicks)if(c.t-=t,!(c.t<.4||c.T-c.t<.25))for(let u of this.karts){if(u===c.by||u.air||u.fallT>0||u.backT>0||u.slipCd>0||u.done||u.out||u.trait==="sure"||u.zest>0)continue;let d=c.x-u.x,p=c.z-u.z;if(d*d+p*p<3.4){u.slip=.95,u.slipCd=4,u.drop(2,"juice");let m=u.boost>0?.97:.86;u.vx*=m,u.vz*=m,c.t=.4,u.ev.push(["slip",c]);break}}if(this.slicks.length&&this.slicks[0].t<=0&&this.slicks.shift(),s&&this.ko&&!n.done){let c=this.ko,u=c.at[c.i],d=this.karts.filter(p=>!p.out&&!p.done).sort((p,m)=>p.dist-m.dist);if(u!==void 0&&d.length>1){let p=d[0];this.koLeft=u-this.t,this.koLast=p,this.koN=d.length,this.t>=u&&(p.out=!0,p.outT=this.t,c.i++,p.ev.push(["out",d.length]),this.koLeft=c.at[c.i]!==void 0&&d.length>2?c.at[c.i]-this.t:null,this.koLast=d[1],this.koN=d.length-1,p===n&&(n.done=!0,n.finT=this.t,this.state="done"))}else this.koLeft=null,this.koLast=null,this.koN=d.length}let l=c=>c.out?-1e6+c.outT:c.done?1e6-c.finT:c.dist-c.place*.4,h=[...this.karts].sort((c,u)=>l(u)-l(c));if(h.forEach((c,u)=>c.place=u+1),this.order=h,s)for(let c of this.karts)!c.done&&c.dist>=this.laps*this.T.L&&(c.done=!0,c.finT=this.t,this.finish.push(c),c.ev.push(["finish",this.finish.length]),c===n&&(this.state="done"))}soak(t){let e=null,i=0;for(let s of[1,-1]){for(let n of this.karts){if(n===t||n.out||n.done||n.air||n.fallT>0||n.backT>0||n.slipCd>0)continue;let r=(n.dist-t.dist)*s;r>0&&r<(s>0?Fl[0]:Fl[1])&&(!e||r<i)&&(e=n,i=r)}if(e)break}e&&(e.slip=.8,e.slipCd=3,e.vx*=Fl[2],e.vz*=Fl[2],t.soaked=(t.soaked||0)+1,t.ev.push(["soak",e]))}surf(t){let e=this.T.rule,i=this.T,s=this.waves,n=!1;for(let r of this.karts){if(r.out)continue;let o=r.r.s;o>e.s0-62&&o<e.s0-4&&(n=!0)}this.waveCd-=t,n&&this.waveCd<=0&&!s.some(r=>!r.n&&r.s<e.s0+30)&&(this.waveCd=.55,s.push({s:e.s0,v:e.idle,a:0,n:0,m:this.wid++%2?-1:1,t:0,d:0}));{let r=this.player,o=r.r.s;!r.wave&&!r.out&&o>e.s0-20&&o<e.s1-60&&!(r.waveT>.5&&o>e.s0+20)&&this.waveCd<.3&&!s.some(l=>!l.n&&l.s>o-1&&l.s<o+34)&&(this.waveCd=.55,s.push({s:zt(e.s0,o+22),v:e.idle,a:0,n:0,m:this.wid++%2?-1:1,t:0,d:0})),o<e.s0-20&&(r.waveT=0)}for(let r of s){r.t+=t,r.n=0;let o=e.idle;for(let l of this.karts)if(l.wave===r){r.n++;let h=Ot(l.r.d-i.lane(l.r.s,r.m)),c=h<e.crest;l.swT=(l.swT||0)+t,c&&(l.sw=(l.sw||0)+t),c&&l.human&&(l.wl=(l.wl||0)+t,l.wl>dg&&(l.wl=0,l.lemons<kl&&(l.lemons++,l.ev.push(["lemon",{x:l.x,y:l.y+.8,z:l.z}])))),l.crest=c,o=zt(o,e.v*l.m.top*(c?1.05:l.help>=1?.94:.86)*(l.boost>0?1.16:1))}if(r.v+=at(o-r.v,-t*14,t*26),r.s+=r.v*t,r.a=r.s>e.s1?r.a-t*2.2:Dt(1,r.a+t*2.4),r.d=i.lane(r.s,r.m),r.s>e.s1&&r.n){for(let l of this.karts)if(l.wave===r){l.wave=null,l.setT=1.4;let h=(l.sw||0)>.7*(l.swT||1);l.doBoost(0,"wave"),h&&l.human&&(l.lemons=kl),l.sw=l.swT=0,l.ev.push(["waveend",h])}}}for(;s.length&&s[0].a<=0&&s[0].s>e.s1;)s.shift();for(let r=s.length-1;r>=0;r--)s[r].a<=0&&s[r].s>e.s1&&s.splice(r,1);for(let r of this.karts){let o=0,l=r.r.s;if(r.out||r.fallT>0||r.backT>0){r.wave=null,r.liftV=0;continue}for(let h of s){let c=h.s-l,u=Ot(r.r.d-i.lane(l,h.m));c>-6&&c<7&&u<e.w+1.2&&(o=zt(o,h.a*e.h*(1-Ra(c>0?(c-1.5)/5:(-c-1.9)/1.75))*(1-Ra((u-e.w-.3)/1.8)))),r.wave===h?(u>e.w+.7||c>7||c<-5||r.air)&&(r.wave=null,(r.swT||0)>.5&&!r.air&&r.doBoost(0,"wave"),r.sw=r.swT=0,r.ev.push(["waveoff"])):!r.wave&&!r.air&&h.a>.5&&c<3.2&&c>-1.5&&u<e.w&&h.s<e.s1-14&&(r.wave=h,r.waveT=0,r.sw0>l-160&&r.sw0<=l||(r.sw=r.swT=0),r.sw0=l,h.v=zt(h.v,Dt(r.spd,e.v*r.m.top)),r.ev.push(["wave"]))}r.liftV=o}}contact(t){let e=this.karts;for(let i of e)if(i.ix||i.iz){let s=1-Fe(-t*17);i.vx+=i.ix*s,i.vz+=i.iz*s,i.ix*=1-s,i.iz*=1-s,i.kn=zt(i.kn,.6),Ot(i.ix)+Ot(i.iz)<.02&&(i.ix=i.iz=0)}for(let i=0;i<e.length;i++)for(let s=i+1;s<e.length;s++){let n=e[i],r=e[s];if(n.out||r.out||n.fallT>0||r.fallT>0||Ot(n.y-r.y)>1.4)continue;let o=r.x-n.x,l=r.z-n.z,h=o*Ui(n.h)+l*on(n.h),c=ln(o,l),u=ln(c*c-h*h>0?Ol(c*c-h*h):0,h*.8);if(u<1.62&&u>.001){let d=o/c,p=l/c,m=(1.62-u)*(1.62-u>.5?1:1-Fe(-t*16)),x=n.wave||n.wind?9:1,f=r.wave||r.wind?9:1,y=r.m.mass*f/(n.m.mass*x+r.m.mass*f),v=1-y;n.x-=d*m*y,n.z-=p*m*y,r.x+=d*m*v,r.z+=p*m*v;for(let[b,M,S]of[[n,r,1],[r,n,-1]])b.ram>0&&b.human&&!(M.slipCd>0)&&(M.slip=.8,M.slipCd=3,M.vx=M.vx*.82+S*d*3.5,M.vz=M.vz*.82+S*p*3.5,b.boost=Dt(9,b.boost+Ir.knock),b.ram=Dt(9,b.ram+Ir.knock),b.zest=Dt(9,b.zest+Ir.knock),b.ev.push(["ram",M]));let g=(r.vx+(r.ix||0)-n.vx-(n.ix||0))*d+(r.vz+(r.iz||0)-n.vz-(n.iz||0))*p;if(g<0){let b=at((-g-1)/1.6,0,1),M=-g*(1+.12*b)+1.2*b;n.ix=(n.ix||0)-d*M*y,n.iz=(n.iz||0)-p*M*y,r.ix=(r.ix||0)+d*M*v,r.iz=(r.iz||0)+p*M*v;let S=d*on(n.h)-p*Ui(n.h);if(b>0&&(n.kn=r.kn=1,(-g>2.6||!((n.touchT||0)>this.t)||!((r.touchT||0)>this.t))&&(n.ev.push(["bump",-g,S,r]),r.ev.push(["bump",-g,-S,n])),n.touchT=r.touchT=this.t+.3),-g>ug)for(let E of[n,r])E.human&&E.lemons>5&&!(E.ram>0)&&!(E.wave||E.wind)&&!(E.knockCd>this.t)&&(E.knockCd=this.t+2,E.drop(5,(E===n?r:n).key))}}}for(let i of e){let s=0;for(let n of e){if(n===i||n.out)continue;let r=n.dist-i.dist;r>2&&r<10&&Ot(n.r.d-i.r.d)<1.6&&(s=1)}i.draft=at(i.draft+(s?t*1.1:-t*1.6),0,1),i.draft>.6?i.dT=(i.dT||0)+t:(i.dT>1&&!s&&!i.air&&i.boost<=0&&!i.done&&this.sling&&(i.boost=.8,i.bMul=1.17,i.bT=0,i.ev.push(["boost",0,"sling"])),i.dT=0)}}};var{sin:Vl,cos:Pa,random:Se,PI:_g,max:c2,min:bg,floor:Sg,exp:wg,hypot:au}=Math,rf=a=>{let t=new Gt(a);return[t.r,t.g,t.b]},On=["#ffe9b8","#39b8ff","#ff9a1f","#ff4fa8"].map(rf),Wl=class{constructor(t,e,i){this.n=i,this.p=Array.from({length:i},()=>({l:0})),this.i=0;let s=new Yi;s.setAttribute("position",new Qt(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),s.setIndex([0,1,2,0,2,3]);let n=y=>{let v=new hi(new Float32Array(i*4),4);return v.setUsage($s),s.setAttribute(y,v),v};this.a=n("i0"),this.b=n("i1"),this.c=n("i2"),this.g=s,this.m=new At(s,t.mat(zp,kp,{transparent:!0,depthWrite:!1})),this.m.frustumCulled=!1,this.m.renderOrder=20,e.add(this.m),this.SN=150,this.SK=12;let r=this.SN*this.SK;this.sp=new Float32Array(r*6),this.sa=new Float32Array(r*6);let o=[];for(let y=0;y<this.SK;y++)for(let v=0;v<this.SN;v++){let g=(y*this.SN+v)*2,b=(y*this.SN+(v+1)%this.SN)*2;o.push(g,g+1,b+1,g,b+1,b)}let l=new Nt;this.spa=new Qt(this.sp,3),this.saa=new Qt(this.sa,3),l.setAttribute("position",this.spa),l.setAttribute("al",this.saa),l.setIndex(o),this.sm=new At(l,t.mat(Fp,Op,{transparent:!0,depthWrite:!1,side:ne})),this.sm.frustumCulled=!1,this.sm.renderOrder=5,e.add(this.sm),this.sh=Array.from({length:this.SK},()=>({i:0,on:!1,x:0,z:0})),this.cm=t;let h=[],c=[],u=[],d=10,p=[[0,.62],[.12,1],[.3,1.22],[.52,1.02],[.74,.58],[.9,.24]],m=(y,v,g,b)=>{let M=h.length/3,S=p.length;for(let[E,_]of p)for(let w=0;w<d;w++){let T=w/d*2*_g;h.push(Pa(T)*y*_,Vl(T)*y*_,b+v*E),c.push(...g)}h.push(0,0,b+v),c.push(...g);for(let E=0;E<S;E++)for(let _=0;_<d;_++){let w=M+E*d+_,T=M+E*d+(_+1)%d;E<S-1?u.push(w,T,T+d,w,T+d,w+d):u.push(w,T,M+S*d)}};m(.15,1.02,[3,3,3],-.04),m(.122,.95,[1,1,1],0),m(.088,.6,[2,2,2],-.02);let x=new Yi;x.setAttribute("position",new Qt(new Float32Array(h),3)),x.setAttribute("color",new Qt(new Float32Array(c),3)),x.setIndex(u),this.FN=110;let f=y=>{let v=new hi(new Float32Array(this.FN*4),4);return v.setUsage($s),x.setAttribute(y,v),v};this.f0=f("i0"),this.f1=f("i1"),this.f2=f("i2"),this.fg=x,this.fc=0,this.fm=new At(x,t.mat("precision highp float; uniform mat4 projectionMatrix, viewMatrix; in vec3 position; in vec3 color; in vec4 i0; in vec4 i1; in vec4 i2; out vec3 vC; void main(){ vec3 z=normalize(i1.xyz); { vec3 fw=-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]); float pr=dot(z,fw); z=normalize(z-fw*pr*.22+vec3(0.,.05*abs(pr),0.)); } vec3 x=normalize(cross(vec3(0.,1.,0.),z)), y=cross(z,x); vec3 p=i0.xyz+(x*position.x+y*position.y)*i0.w+z*position.z*i1.w; float fz=clamp(position.z,0.,1.); vC=color.r>2.5?i2.rgb*.30+vec3(.10,.02,.12):color.r>1.5?mix(i2.rgb,vec3(1.,1.,.92),.90-.25*fz):mix(mix(mix(i2.rgb,vec3(1.,.93,.55),.50),i2.rgb,smoothstep(.10,.42,fz)),i2.rgb*vec3(.92,.66,.74)+vec3(.04,0.,.05),smoothstep(.55,.95,fz)); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); if(color.r>2.5) gl_Position.z+=.004*gl_Position.w; else if(color.r>1.5) gl_Position.z-=.004*gl_Position.w; }","precision highp float; in vec3 vC; out vec4 o; void main(){ o=vec4(vC,1.); }",{side:ne})),this.fm.frustumCulled=!1,this.fm.renderOrder=6,e.add(this.fm)}add(t){let e=this.p[this.i];this.i=(this.i+1)%this.n,Object.assign(e,{x:0,y:0,z:0,vx:0,vy:0,vz:0,g:0,drag:0,s:.3,s1:0,l:1,L:1,c:[1,1,1],sh:0,r:0,vr:0,st:0,a:1},t),e.L=e.l}puff(t,e,i,s,n,r,o,l,h){this.add({x:t,y:e,z:i,vx:s,vy:n,vz:r,s:o,s1:o*1.9,l,c:h,sh:0,drag:2.4,r:(Se()-.5)*1.2,vr:(Se()-.5)*1.2})}star(t,e,i,s,n,r,o,l,h,c=9){this.add({x:t,y:e,z:i,vx:s,vy:n,vz:r,s:o,s1:0,l,c:h,sh:1,g:c,drag:.6,r:Se()*6,vr:(Se()-.5)*8})}glow(t,e,i,s,n,r,o,l=0,h=0){this.add({x:t,y:e,z:i,vx:l,vz:h,s,s1:s*1.1,l:n,c:r,a:o,sh:5})}ring(t,e,i,s,n,r,o=0,l=0){this.add({x:t,y:e,z:i,vx:o,vz:l,s,s1:s*1.5,l:n,c:r,sh:3})}burst(t,e,i,s,n,r=5,o=.22,l=0,h=0){for(let c=0;c<s;c++){let u=Se()*6.28,d=Se()*1.4;this.star(t,e,i,l+Pa(u)*Pa(d)*r*(.5+Se()*.6),Vl(d)*r*.9+1,h+Vl(u)*Pa(d)*r*(.5+Se()*.6),o*(.6+Se()*.8),.35+Se()*.35,n)}}confetti(t,e,i,s){let n=["#ffd21f","#ff4fa8","#22b8b8","#ffffff","#ff7a2a","#6cc24a"].map(rf);for(let r=0;r<s;r++){let o=Se()*6.28;this.add({x:t+(Se()-.5)*3,y:e+Se(),z:i+(Se()-.5)*3,vx:Pa(o)*(1+Se()*4),vy:5+Se()*6,vz:Vl(o)*(1+Se()*4),g:6,drag:1.6,s:.1+Se()*.06,s1:.12,l:3.2+Se()*2.2,c:n[Sg(Se()*6)],sh:4,r:Se()*6,vr:(Se()-.5)*14})}}flame(t,e,i,s,n,r,o,l,h){if(this.fc>=this.FN)return;let c=this.fc++*4;this.f0.array.set([t,e,i,o],c),this.f1.array.set([s,n,r,l],c),this.f2.array.set([...h,1],c)}skid(t,e,i,s,n,r,o,l=.17,h=1){let c=this.sh[t];if(!o){c.on&&(c.on=!1,this.put(t,c,e,i,s,n,r,l,0));return}if(c.on||(c.on=!0,this.put(t,c,e,i,s,n,r,l,0)),au(e-c.x,s-c.z)>.34){let u=e-c.x,d=s-c.z,p=au(u,d);if(p<3){let m=-d/p,x=u/p;m*n+x*r<0&&(m=-m,x=-x);let f=.55;n=n*(1-f)+m*f,r=r*(1-f)+x*f;let y=au(n,r)||1;n/=y,r/=y}this.put(t,c,e,i,s,n,r,l,h)}}put(t,e,i,s,n,r,o,l,h){let c=(t*this.SN+e.i)*2;this.sp.set([i+r*l,s+.03,n+o*l,i-r*l,s+.03,n-o*l],c*3);let u=this.cm.U.uTime.value,d=this.sa;d[c*3]=d[c*3+3]=h,d[c*3+1]=1,d[c*3+4]=-1,d[c*3+2]=d[c*3+5]=u;let p=(t*this.SN+(e.i+1)%this.SN)*2;this.sp.copyWithin(p*3,c*3,c*3+6),d[p*3]=d[p*3+3]=0,d[p*3+1]=1,d[p*3+4]=-1;let m=(t*this.SN+(e.i+2)%this.SN)*2;d[m*3]=d[m*3+3]=0,e.i=(e.i+1)%this.SN,e.x=i,e.z=n,this.skd=!0}step(t){let e=0,i=this.a.array,s=this.b.array,n=this.c.array;for(let r of this.p){if(r.l<=0||(r.l-=t,r.l<=0))continue;let o=wg(-r.drag*t);r.vx*=o,r.vy=r.vy*o-r.g*t,r.vz*=o,r.x+=r.vx*t,r.y+=r.vy*t,r.z+=r.vz*t,r.r+=r.vr*t;let l=1-r.l/r.L,h=e*4;i[h]=r.x,i[h+1]=r.y,i[h+2]=r.z,i[h+3]=r.sh===0?xt(r.s,r.s1,1-(1-l)*(1-l))*bg(1,l*9+.35)*(l>.55?1-Math.pow((l-.55)/.45,1.6):1):xt(r.s,r.s1,l),s[h]=r.c[0],s[h+1]=r.c[1],s[h+2]=r.c[2],s[h+3]=(r.sh===4?1:1-l)*r.a,n[h]=r.sh,n[h+1]=r.r,n[h+2]=r.st,e++}this.g.instanceCount=e,this.a.needsUpdate=this.b.needsUpdate=this.c.needsUpdate=!0,this.fg.instanceCount=this.fc,this.f0.needsUpdate=this.f1.needsUpdate=this.f2.needsUpdate=!0,this.fm.visible=this.fc>0,this.fc=0,this.skd&&(this.spa.needsUpdate=this.saa.needsUpdate=!0,this.skd=!1)}};var{sin:hf,cos:Gl,PI:Bn,min:Mi,max:Ds,exp:lu,abs:af,round:Mg,floor:v2}=Math,Hn=(a,t=0,e=1)=>Mi(e,Ds(t,a)),Ee="#2a1230",pi="#fff8ea",Tg="#ffd21f",Ia="#f0414d",of="#12b3b0",lf="#ff9a1f",$t=[1,.86,.2],fs=[1,1,1],Eg={maple:"Good at it all, starts with two lemons",penguin:"Sure feet: juice and puddles never slow him",frog:"Turns on a leaf, every landing is a boost",hippo:"Shoves the others, shrugs off walls",cheetah:"Fastest flat out, boosts burn longer",rabbit:"First off the line, sparks come quicker"};var cf=a=>[1,3,5].map(t=>parseInt(a.slice(t,t+2),16)/255),Ag=(()=>{let a=[9,9,9,9],t=[0,0,0,0];for(let i of $e)Ca[i].forEach((s,n)=>{a[n]=Mi(a[n],s),t[n]=Ds(t[n],s)});let e={};for(let i of $e)e[i]=[0,1,2,3].map(s=>{let n=(Ca[i][s]-a[s])/(t[s]-a[s]);return 1+Mg((s===3?Math.sqrt(n):n)*4)});return e})();function uf(a,t){let{cell:e,pill:i,btn:s}=a,n=(f,y,v,g,b=.5)=>{f.beginPath();for(let M=0;M<10;M++){let S=-Bn/2+M*Bn/5,E=M%2?g*b:g;f[M?"lineTo":"moveTo"](y+Gl(S)*E,v+hf(S)*E)}f.closePath()},r=(f,y,v)=>e(f,124,124,g=>{g.lineJoin="round",n(g,62,69,46),g.lineWidth=20,g.strokeStyle=Ee,g.stroke(),n(g,62,64,46),g.stroke(),n(g,62,64,46),g.lineWidth=7,g.fillStyle=y,g.strokeStyle=y,g.stroke(),g.fill(),v&&(g.save(),n(g,62,64,46),g.clip(),g.fillStyle=v,g.beginPath(),g.ellipse(50,44,40,26,-.5,0,7),g.fill(),g.restore())});r("star1","#ffc21a","#ffe56a"),r("star0","rgba(255,248,234,.34)"),e("dot",104,108,f=>{f.beginPath(),f.arc(52,56,40,0,7),f.fillStyle=Ee,f.fill(),f.beginPath(),f.arc(52,52,40,0,7),f.fillStyle="#fff",f.fill(),f.lineWidth=7,f.strokeStyle=Ee,f.stroke(),f.beginPath(),f.arc(52,52,27,3.5,4.9),f.lineWidth=6,f.strokeStyle="rgba(255,255,255,.75)",f.stroke()}),e("gloss",104,108,f=>{f.beginPath(),f.arc(52,52,26,3.5,4.9),f.lineWidth=8,f.lineCap="round",f.strokeStyle="rgba(255,255,255,.75)",f.stroke()}),e("ring",128,128,f=>{f.beginPath(),f.arc(64,64,54,0,7),f.lineWidth=16,f.strokeStyle=Ee,f.stroke(),f.lineWidth=8,f.strokeStyle=Tg,f.stroke()}),e("lock",64,72,f=>{f.lineWidth=9,f.strokeStyle=Ee,f.beginPath(),f.arc(32,30,14,Bn,0),f.lineTo(46,38),f.moveTo(18,38),f.lineTo(18,30),f.stroke(),f.fillStyle=Ee,f.beginPath(),f.roundRect(8,32,48,34,9),f.fill(),f.fillStyle=pi,f.beginPath(),f.arc(32,48,6,0,7),f.fill()}),e("seg1",60,34,f=>{f.beginPath(),f.roundRect(4,4,52,26,9),f.fillStyle="#fff",f.fill(),f.lineWidth=6,f.strokeStyle=Ee,f.stroke()}),e("cupi",124,132,f=>{let y=(v,g,b)=>{f.beginPath(),f.moveTo(30,18),f.lineTo(94,18),f.bezierCurveTo(94,62,80,78,68,82),f.lineTo(68,98),f.lineTo(88,104),f.lineTo(88,116),f.lineTo(36,116),f.lineTo(36,104),f.lineTo(56,98),f.lineTo(56,82),f.bezierCurveTo(44,78,30,62,30,18),f.closePath(),v&&(f.fillStyle=v,f.fill()),f.lineWidth=b,f.strokeStyle=g,f.stroke()};f.lineWidth=20,f.strokeStyle=Ee,f.beginPath(),f.arc(30,38,16,.6,5.6),f.stroke(),f.beginPath(),f.arc(94,38,16,Bn-2.4,Bn+2.4),f.stroke(),f.lineWidth=8,f.strokeStyle="#ffc21a",f.beginPath(),f.arc(30,38,16,.6,5.6),f.stroke(),f.beginPath(),f.arc(94,38,16,Bn-2.4,Bn+2.4),f.stroke(),y("#ffc21a",Ee,9),f.fillStyle="#ffe56a",f.beginPath(),f.ellipse(46,44,7,20,.1,0,7),f.fill()}),s("back",60,pi,"#3a2348",(f,y,v,g)=>{f.strokeStyle=pi,f.lineWidth=g*.2,f.beginPath(),f.moveTo(y+g*.14,v-g*.38),f.lineTo(y-g*.26,v),f.lineTo(y+g*.14,v+g*.38),f.stroke()}),i("cls_gentle",330,112,"#58b83c",Ee,"GENTLE",64,pi),i("cls_zesty",330,112,lf,Ee,"ZESTY",64,pi),i("cls_fiery",330,112,Ia,Ee,"FIERY",64,pi),i("ready",480,140,Ia,Ee,"READY",90,pi),i("next",480,140,of,Ee,"TRACKS",84,pi),i("cnext",480,140,Ia,Ee,"NEXT RACE",74,pi),i("ctab",480,140,Ia,Ee,"CUP TABLE",74,pi),i("cupb",520,140,lf,Ee,"RACE THE CUP",66,pi),i("kob",330,104,"#8a4fd0",Ee,"KNOCKOUT",54,pi),i("rcb",216,104,Ia,Ee,"RACE",54,pi),i("quit",560,140,of,Ee,"TRACKS",78,pi);let o=xe.length,l=512*o,h=a.cardCv=t(l,336),c={u:{value:null}};a.card=c;let u=o+1,d=new Nt;c.P=new Float32Array(u*12),c.A=new Float32Array(u*16);let p=new Float32Array(u*8);for(let f=0;f<u;f++)p.set(f?[(f-1)/o,0,f/o,0,f/o,320/336,(f-1)/o,320/336]:Array(4).fill([.5/o,331/336]).flat(),f*8);let m=(f,y)=>new Qt(f,y);d.setAttribute("position",c.p=m(c.P,3)),d.setAttribute("uv",m(p,2)),d.setAttribute("col",c.a=m(c.A,4)),d.setIndex(Array.from({length:u},(f,y)=>[0,1,2,0,2,3].map(v=>v+y*4)).flat());let x=a.mesh.material.clone();x.uniforms={uRes:a.uRes,uTex:c.u},c.m=new At(d,x),c.m.frustumCulled=!1,c.m.renderOrder=-1,c.m.visible=!1,a.scene.add(c.m)}function df(a,t){let e=a.cardCv,i=e.width,s=e.getContext("2d");s.clearRect(0,0,i,336),s.fillStyle="#fff",s.fillRect(250,326,12,10),t.forEach((l,h)=>{if(!l)return;s.save(),s.beginPath(),s.roundRect(h*512+12,12,488,290,34),s.fillStyle=Ee,s.fill(),s.beginPath(),s.roundRect(h*512+20,18,472,274,28),s.clip();let c=Ds(472/l.width,274/l.height);s.drawImage(l,h*512+256-l.width*c/2,155-l.height*c/2,l.width*c,l.height*c),s.restore()});let n=s.getImageData(0,0,i,336).data,r=new Uint8Array(n.length);for(let l=0;l<n.length;l+=4){let h=n[l+3]/255;r[l]=n[l]*h,r[l+1]=n[l+1]*h,r[l+2]=n[l+2]*h,r[l+3]=n[l+3]}let o=new Xi(r,i,336);o.minFilter=o.magFilter=Le,o.needsUpdate=!0,a.card.u.value?.dispose(),a.card.u.value=o}var ou=(a,t,e,i,s,n,r,o=[1,1,1])=>{let l=a.card;l.m.visible=!!l.u.value,[e,i,e+s,i,e+s,i+n,e,i+n].forEach((h,c)=>{l.P[t*12+(c>>1)*3+(c&1)]=h});for(let h=0;h<4;h++)l.A.set([...o,r],t*16+h*4);l.p.needsUpdate=l.a.needsUpdate=!0},ei=(a,t,e,i,s,n)=>{a.btn[t]={x:e,y:i,w:s,h:n}},cu=(a,t,e,i,s,n={})=>{for(let r=0;r<3;r++)a.s(s>>r&1?"star1":"star0",t+(r-1)*i*.98,e+(r===1?-i*.1:0)*(n.flat?0:1),i*1.18*(n.pop?.[r]??1),{a:n.a??1,r:(r-1)*(n.flat?0:.12)})},pf=(a,t,e,i)=>{a.s("back",e.l+20*i,e.t+22*i,48*i),ei(t,"back",e.l+20*i,e.t+22*i,52*i,52*i)};function ff(a,t,e){let{w:i}=a,s=a.h,n=t.L,r=n.u,o=n.land,l=t.tt,h=t.book,c=1-Math.pow(1-Hn(l*3.2),3),u=o?i*.725:i/2,d=o?Mi(i*.5,410*r):Mi(i-24*r,420*r),p=(1-c)*60*r;pf(a,t,n,r),a.text("CHOOSE YOUR RACER",o?u:i/2+22*r,o?n.t+20*r:n.t+24*r,27*r,{c:$t});{let S=u-d/2-6*r,E=d+12*r,_=o?n.t+40*r:s*.558-36*r,w=o?s-t.ins.b-72*r:s-t.ins.b-92*r;a.plate(S,_,E,w-_,.46*c)}let m=o?s*.232:s*.558,x=Mi(d/6,62*r);$e.forEach((S,E)=>{let _=u+(E-2.5)*x,w=S===t.pick,T=m+(w?-3*r:0)+p*(.3+E*.1);w&&a.s("ring",_,T,x*1.14*(1+.25*(t.pop||0))),a.s("f_"+S,_,T,x*(w?.98:.88),{a:w?1:.86}),ei(t,"face_"+S,_,m,x-1,Ds(52*r,x))}),m+=o?52*r:58*r,a.text(t.names[t.pick],u,m,(o?34:38)*r*(1+.1*(t.pop||0))),m+=(o?27:30)*r,a.text(Eg[t.pick],u,m,15.5*r);let f=["SPEED","GRIP","START","WEIGHT"],y=[[1,.42,.36],[.16,.78,.74],[1,.66,.16],[.72,.5,.95]],v=d*.5;m+=(o?25:30)*r;for(let S=0;S<4;S++){let E=u+(S%2?v*.06:-v*.98),_=m+(S>>1)*(o?23:27)*r;a.text(f[S],E+v*.3,_,13.5*r,{al:"r"});for(let w=0;w<5;w++){let T=w<Ag[t.pick][S],A=Hn(l*4-w*.18);a.s("seg1",E+v*.42+w*v*.115,_-1*r,15*r*(T?A:1),{c:T?y[S]:[.55,.47,.58],a:T?1:.55})}}m+=(o?62:76)*r;let g=Mi(d/7,56*r),b="";Di.forEach((S,E)=>{let _=u+(E-3)*g,w=ps(h,S.id),T=h.paint===S.id,A=S.id==="own"?cf(Cr[t.pick]):cf(S.css);T&&a.s("ring",_,m,50*r*(1+.2*(t.pop||0))),a.s("dot",_,m+1*r,42*r,{c:A,a:w?1:.5}),w?a.s("gloss",_,m+1*r,42*r):(a.s("lock",_,m-3*r,20*r),S.id==="gold"?a.s("cupi",_+13*r,m+13*r,20*r):(a.s("star1",_+8*r,m+14*r,17*r),a.text(""+S.need,_+20*r,m+14*r,14*r))),ei(t,"paint_"+S.id,_,m,Mi(g-1,48*r+4),50*r),T&&(b=S.id==="own"?S.name:S.name+" paint")}),t.tell&&t.tellT>l&&(b=t.tell),m+=(o?34:38)*r,a.text(b,u,m,14.5*r,{c:$t});let M=o?Mi(s-t.ins.b-36*r,m+45*r):Mi(s-t.ins.b-50*r,m+62*r);a.s("ready",u,M,62*r*(1+.03*hf(l*4))),ei(t,"go",u,M,190*r,60*r)}function mf(a,t,e){let{w:i}=a,s=a.h,n=t.L,r=n.u,o=n.land,l=t.tt,h=t.book;a.card.u.value?ou(a,0,0,0,i,s,.55*Hn(l*4),[.13,.05,.17]):a.rect(0,0,i,s,[.13,.05,.17],.55*Hn(l*4)),pf(a,t,n,r),o||a.text("CHOOSE A TRACK",i/2+10*r,n.t+22*r,24*r,{c:$t}),a.s("star1",n.r-(o?58:50)*r,n.t+20*r,(o?30:26)*r),a.text(Nl(h)+"",n.r-(o?40:34)*r,n.t+21*r,(o?20:17)*r,{al:"l"});{let m=o?n.t+22*r:n.t+70*r,x=(o?112:118)*r;ni.forEach((f,y)=>{let v=i/2+(y-1)*x-(o?14*r:0),g=h.cls===f.id,b=Er(h,f);a.s("cls_"+f.id,v,m,(g?44:37)*r*(g?1+.06*(t.pop||0):1),{a:b?g?1:.82:.42}),g&&(a.rect(v-40*r,m+23*r,80*r,4*r,$t,1),b&&Ar(h)>=3&&a.text("Level "+Ta(h,f)+" of 7",o?i/2+1.5*x+56*r:v,o?m+1*r:m+38*r,(o?14.5:12.5)*r,{c:$t})),b||(a.s("lock",v+38*r,m-13*r,20*r),a.s("star1",v-25*r,m+27*r,17*r),a.text(f.need+" stars",v+7*r,m+28*r,13.5*r,{c:$t})),ei(t,"cls_"+f.id,v,m,x-8*r,50*r)}),t.pop=Ds(0,(t.pop||0)-e*2.6)}let c=xe.length;if(!o){let m=s-t.ins.b-44*r,x=n.t+124*r,f=m-(kn(t.dn)?118:48)*r,y=11*r,v=Mi(192*r,(f-x-y*(c-1))/c),g=14*r,b=i-14*r,M=x+Ds(0,(f-x-v*c-y*(c-1))/2);xe.forEach((S,E)=>{let _=Qe[S],w=Hn(l*3.6-E*.3),T=1-Math.pow(1-w,3),A=M+E*(v+y)+(1-T)*50*r,R=38*r,N=v-R-4*r,P=Mi(N*1.6,(b-g)*.62),D=P/1.6,U=g,V=A+R+4*r,Y=U+P+4*r,it=b-Y,O=Y+it/2;a.plate(g,A,b-g,R,.92*T),a.text(_.name,g+16*r,A+R/2+1*r,23*r,{a:T,al:"l"}),cu(a,b-52*r,A+R/2,25*r,zn(h)[S],{a:T}),ou(a,E+1,U,V+(N-D)/2,P,D,T),t.hud.card.u.value||a.plate(U,V,P,N,.7),a.plate(Y,V,it,N,.84*T);{let G=_.rule.name,rt=(G.length*7.9+22)*r;a.plate(U+5*r,V+(N-D)/2+5*r,rt,26*r,.86*T),a.text(G,U+5*r+rt/2,V+(N-D)/2+17.5*r,15.5*r,{a:T,c:$t})}let K=Zi(h)[S];a.text(K?"Best "+a.fmt(K):zn(h)[S]||Ea(h,S)?"":"New",O,V+17*r,15.5*r,{a:T,c:K?fs:$t});let J=Fn(h,S),Z=J<3?Aa(h,S):"All three stars",W=[""];for(let G of Z.split(" ")){let rt=(W[W.length-1]+" "+G).trim();rt.length>17&&W[W.length-1]?W.push(G):W[W.length-1]=rt}if(J<3&&a.text("Next star",O,V+38*r,12*r,{a:T*.85,c:$t}),W.forEach((G,rt)=>a.text(G,O,V+(J<3?55:46)*r+rt*15*r,13*r,{a:T,c:J<3?fs:$t})),a.s("rcb",U+50*r,V+N-26*r,38*r,{a:T}),Ar(h)>=3){let G=O,rt=V+N-27*r,dt=Ea(h,S);a.s("kob",G,rt,36*r,{a:T}),dt&&a.text(dt===1?"Knockout won":"Knockout best "+["","1st","2nd","3rd","4th","5th","6th"][dt],O,rt-30*r,12*r,{a:T,c:dt===1?$t:fs}),ei(t,"ko_"+S,G,rt,it-6*r,48*r)}ei(t,"card_"+S,(g+b)/2,A+v/2,b-g,v)})}let u=o?Mi((n.r-n.l-20*r-14*r*(c-1))/c,s*.5*1.6):Mi(i-34*r,s*.158*1.6),d=u*.625;o&&xe.forEach((m,x)=>{let f=Qe[m],y=Hn(l*3.6-x*.3),v=1-Math.pow(1-y,3),g=o?i/2+(x-(c-1)/2)*(u+14*r):i/2,b=(o?s*.43:s*(.238+x*.222))+(1-v)*50*r;ou(a,x+1,g-u/2,b-d/2,u,d,v),a.plate(g-u/2-6*r,b+d/2-16*r,u+12*r,58*r,.8*v),t.hud.card.u.value||a.plate(g-u/2,b-d/2,u,d,.7),a.plate(g-f.name.length*7.6*r-14*r,b-d*.5-19*r,f.name.length*15.2*r+28*r,38*r,.92*v),a.text(f.name,g,b-d*.5+5*r,25*r,{a:v});{let E=f.rule.name,_=(E.length*8+24)*r;a.plate(g-_/2,b-d*.5+23*r,_,27*r,.86*v),a.text(E,g,b-d*.5+36*r,16*r,{a:v,c:$t})}let M=b+d*.5+10*r;cu(a,g-u*.24,M,29*r,zn(h)[m],{a:v}),a.text(Zi(h)[m]?"Best "+a.fmt(Zi(h)[m]):zn(h)[m]||Ea(h,m)?"":"New",g+u*.2,M-1*r,17*r,{a:v,c:Zi(h)[m]?fs:$t});let S=Fn(h,m);if(a.text(S<3?"Next star: "+Aa(h,m):"All three stars",g,M+24*r,14*r,{a:v*.95,c:S<3?fs:$t}),Ar(h)>=3){a.s("rcb",g-u/2+50*r,b+d/2-37*r,38*r,{a:v});let E=g+u/2-64*r,_=b+d/2-37*r,w=Ea(h,m);if(a.s("kob",E,_,38*r,{a:v}),w===1&&a.s("star1",E+54*r,_-19*r,24*r,{a:v}),w>1){let T="Best: "+["","1st","2nd","3rd","4th","5th","6th"][w];a.plate(E-52*r,_-43*r,104*r,22*r,.8*v),a.text(T,E,_-31*r,13.5*r,{a:v})}ei(t,"ko_"+m,E,_,124*r,48*r)}ei(t,"card_"+m,g,b+14*r,u-8*r,d+40*r)});let p=o?s-t.ins.b-36*r:s-t.ins.b-44*r;{let m=kn(t.dn);if(m){let x=h.dn===t.dn,f=x?"Today is done":"Today: "+tu(m,t.names),y=x?"Days in a row: "+h.streak:"on "+Qe[m.id].name+(h.streak>0&&h.dn===t.dn-1?"   Days in a row: "+h.streak:""),v=(Ds(f.length,y.length*.86)*8.2+56)*r,g=o?n.r-v/2-2*r:i/2,b=o?p:p-82*r;a.plate(g-v/2,b-25*r,v,50*r,.86),a.s(x?"star1":"star0",g-v/2+22*r,b-1*r,32*r),a.text(f,g+16*r,b-8*r,16*r,{c:x?$t:fs}),a.text(y,g+16*r,b+12*r,13.5*r,{c:x?fs:$t})}}if(o&&kn(t.dn)){let m=n.l+150*r;a.s("cupb",m,p,54*r),a.s("cupi",m-116*r,p-2*r,40*r),a.text(h.cw[h.cls]?Me(h).name+" cup won":"All three tracks",m+112*r,p+1*r,13.5*r,{al:"l",c:h.cw[h.cls]?$t:fs}),ei(t,"cup",m,p,200*r,56*r);return}a.s("cupb",i/2,p,58*r),a.s("cupi",i/2-124*r,p-2*r,42*r),(o||h.cw[h.cls])&&a.text(h.cw[h.cls]?Me(h).name+" cup won":Me(h).name+" cup: all three tracks",i/2+(o?160:0)*r,o?p:p-43*r,13*r,{c:h.cups?$t:fs}),ei(t,"cup",i/2,p,210*r,58*r)}function gf(a,t,e){let{w:i}=a,s=a.h,n=t.L,r=n.u,o=n.land,l=t.tt,h=t.cupT,c=h.indexOf(t.pick),u=o?i*.73:i/2;a.s("cupi",o?u-150*r:i/2,o?n.t+24*r:n.t+38*r,(o?46:74)*r*(1+.3*lu(-l*5)*Gl(l*12))),a.text(c===0&&!(t.cup&&t.cup.i<t.nTracks)?"THE "+Me(t.book).name.toUpperCase()+" CUP IS YOURS":["FIRST","SECOND","THIRD","FOURTH","FIFTH","SIXTH"][c]+(t.cup&&t.cup.i<t.nTracks?" SO FAR":" IN THE CUP"),o?u+22*r:i/2,o?n.t+24*r:n.t+94*r,27*r,{c:$t});let d=43*r,p=o?s*.225:s*.52;h.forEach((m,x)=>{let f=1-Math.pow(1-Hn(l*3-(5-x)*.25),3);if(f<=0)return;let y=p+x*d,v=u+(1-f)*160*r;a.s(m===t.pick?"rowme":"row",v,y,d*1.1,{a:f}),a.text(""+(x+1),v-d*2.86,y+d*.05,d*.5,{a:f,ink:1}),a.s("f_"+m,v-d*2.22,y-d*.04,d*.92,{a:f}),a.text(t.names[m],v-d*1.66,y+d*.05,d*.46,{al:"l",a:f,ink:1}),a.text(t.cup.pts[m]+"",v+d*2.92,y+d*.05,d*.5,{al:"r",mono:!0,a:f,ink:1})});{let m=ni.indexOf(Me(t.book)),x=ni[m+1],f=t.cup&&t.cup.i<t.nTracks?"Race "+(t.cup.i+1)+" of "+t.nTracks+" is next":t.cupWon?"Cup gold paint is yours":c===0&&x&&!t.book.cw[x.id]?Er(t.book,x)?"Next: the "+x.name+" cup":x.name+" cup opens at "+x.need+" stars":c>0?"Race it again to win it":"";if(f){let y=o?i*.27:i/2,v=o?s-t.ins.b-30*r:p-42*r,g=(f.length*9.4+30)*r;a.plate(y-g/2,v-17*r,g,34*r,.85),a.text(f,y,v+4*r,18*r,{c:$t})}}if(l>1.6){let m=o?s-t.ins.b-34*r:s-t.ins.b-52*r;a.s("cupb",u-(o?72:78)*r,m,50*r),ei(t,"cup",u-(o?72:78)*r,m,172*r,50*r),a.s("next",u+100*r,m,50*r),ei(t,"next",u+100*r,m,150*r,50*r)}}function vf(a,t,e,i,s){let n=t.won,r=t.tt;if(!n)return;if(n.ko){if(r>1.2){let c=[];if(n.first?c.push(["Knockout won: one more star",$t]):n.best&&n.place<=3&&c.push(["Your best knockout here",$t]),n.place>1)c.push([n.place===2?"Next: be first to the flag":"Next: be the last kart racing",0]);else{let u=t.book,d=ni.indexOf(Me(u)),p=ni[d+1],m=xe.find(x=>x!==t.tid&&((u.ko||{})[u.cls+":"+x]|0)!==1);c.push([m?"Next: win the "+Qe[m].name+" knockout":p&&Er(u,p)?"Next: win one in "+p.name:"Next: win it a level higher",$t,m?"ko_"+m:0])}n.fm&&!n.paint&&c.push([(n.fm>0?"Up to ":"Down to ")+Me(t.book).name+" level "+Ta(t.book),n.fm>0?$t:0]),n.paint&&c.push(["New paint: "+Di.find(u=>u.id===n.paint).name,$t]),n.first&&a.s("star1",e,i+4*s,44*s*(1+.5*lu(-(r-1.2)*8)*Gl((r-1.2)*16))),c.forEach(([u,d,p],m)=>{let x=m&&!t.L.land,f=x?a.w/2:e,y=x?a.h*.53+(m-1)*27*s:i+(n.first?40:8)*s+m*27*s,v=(u.length*7.6+26+(p?24:0))*s;a.plate(f-v/2,y-13*s,v,25*s,p?.9:.62),a.text(u,f-(p?11:0)*s,y,15.5*s,d?{c:d}:{}),p&&(a.s("chev",f+v/2-16*s,y-1*s,20*s,{sx:-1}),ei(t,p,f,y,v,48*s))})}return}let o=n.stars,l=[0,1,2].map(c=>{if(!(n.fresh>>c&1))return 1;let u=r-1.1-c*.38;return u<0?0:1+.9*lu(-u*8)*Gl(u*16)});for(let c=0;c<3;c++)n.fresh>>c&1&&r-1.1-c*.38>0&&!(t.dinged>>c&1)&&(t.dinged|=1<<c,t.sound("tier",c));let h=o;for(let c=0;c<3;c++)l[c]||(h&=~(1<<c),l[c]=1);if(cu(a,e,i,34*s,h,{pop:l}),r>1.9){let c=Fn(t.book,t.tid),u=[],d="",p="";{let m=Ar(t.book);t.stg<3&&m>t.stg&&!t.cup&&(p=m>=3?"ko_"+t.tid:"",d=m===1?"Next race: the big lemon":m===2?"Next race: the short cut opens":"New: knockout races are open")}{let m=n.gap&&n.place<4?n.gap[1].toFixed(1)+"s behind "+n.gap[0]:"",x=n.fm?(n.fm>0?"Up to ":"Down to ")+Me(t.book).name+" level "+Ta(t.book):"";m&&u.push([m,0]),n.left&&u.push([n.left+" lemons left unpoured",0]),x&&u.push([x,n.fm>0?$t:0])}if(!d)if(c<3)d="Next: "+Aa(t.book,t.tid);else{let m=xe.find(f=>Fn(t.book,f)<3),x=Zi(t.book)[t.tid];p=!n.best&&m&&t.book.races%2&&!t.cup?"card_"+m:"",d=n.best||!m?"Next: race your own ghost":m&&t.book.races%2?"Next: three stars on "+Qe[m].name:"Next: beat your best "+a.fmt(x)}if(n.paint){let m="ew paint: "+Di.find(x=>x.id===n.paint).name;n.fm>0&&u.length?(u.pop(),u.push(["Level up, n"+m,$t])):u.push(["N"+m,$t])}for(t.dayWon&&u.push(["Today is done. Days in a row: "+t.book.streak,$t]);u.length>2;)n.left?u.pop():u.shift();if(t.L.land){let m=[[d,$t],...u].map(([y,v],g)=>{if(y.length<=(g?23:17))return[[y],v];let b=y.length/2,M=-1;for(let S=0;S<y.length;S++)y[S]===" "&&(M<0||af(S-b)<af(M-b))&&(M=S);return[[y.slice(0,M),y.slice(M+1)],v]}),x=y=>y.reduce((v,g)=>v+(g[0].length*17+13)*s,0);for(;m.length>1&&i+40*s+x(m)>a.h-8*s;)m.splice(1,1);let f=i+24*s;m.forEach(([y,v],g)=>{let b=g?1.06:1.36,M=p&&!g?1:0,S=(Ds(...y.map(_=>_.length))*7.4*b+24+M*22)*s,E=(y.length*17*b+9)*s;a.plate(e-S/2,f,S,E,g?.72:.9),y.forEach((_,w)=>a.text(_,e-M*10*s,f+(12.5+w*17)*b*s,15*b*s,v?{c:v}:{})),M&&(a.s("chev",e+S/2-15*s,f+E/2,22*s,{sx:-1}),ei(t,p,e,f+E/2,S,Ds(48*s,E))),f+=E+5*s});return}{let m=(d.length*10.6+34+(p?30:0))*s,x=a.h*.522;a.plate(a.w/2-m/2,x-20*s,m,38*s,.9),a.text(d,a.w/2-(p?13:0)*s,x+3*s,21*s,{c:$t}),p&&(a.s("chev",a.w/2+m/2-20*s,x-1*s,26*s,{sx:-1}),ei(t,p,a.w/2,x,m,48*s))}u.forEach(([m,x],f)=>{let y=f?a.w/2:e,v=f?a.h*.522+35*s:i+37*s,g=(m.length*7.6+26)*s;a.plate(y-g/2,v-13*s,g,25*s,.62),a.text(m,y,v+2*s,15.5*s,x?{c:x}:{})})}}function xf(a,t,e,i,s,n){if(t.race.ko){let y=t.L.land?"Knockout: the last kart drops out, four times. Be the one left":"Knockout: last kart out, four times",v=(y.length*7.7+30)*s;a.plate(e-v/2,i-18*s,v,36*s,.82*n),a.text(y,e,i,16*s,{a:n,c:$t});return}if(t.stg<3&&!t.cup){let y=t.stg>0?qp[t.stg]:iu(t.tid,Me(t.book))[0],v=(y.length*8.2+52)*s,g=t.stg===1?"lemon":"star1";a.plate(e-v/2,i-18*s,v,36*s,.8*n),a.s(g,e-v/2+21*s,i-1*s,28*s,{a:n}),a.text(y,e+13*s,i,16.5*s,{a:n,c:t.stg>0?$t:fs});return}let r=Fn(t.book,t.tid),o=t.cup?"Cup race "+(t.cup.i+1)+" of "+xe.length:r<3?Aa(t.book,t.tid):"Beat your best "+a.fmt(Zi(t.book)[t.tid]),l=(o.length*8.4+48)*s,h=t.L.land,c=t.race,u=c.karts[1+c.rank.indexOf(0)],d=u?(t.cup?"":"Level "+Ta(t.book)+". ")+"One to beat: "+t.names[u.key]:"",p=(d.length*7.6+52)*s,m=!!u&&(h||l+p+10*s<a.w-16*s),x=m?e-(p+10*s)/2:e,f=m?e+(l+10*s)/2:e;if(a.plate(x-l/2,i-17*s,l,34*s,.72*n),a.s(t.cup?"cupi":"star1",x-l/2+20*s,i-1*s,28*s,{a:n}),a.text(o,x+13*s,i,17*s,{a:n}),u){let y=m?i:i+38*s;a.plate(f-p/2,y-16*s,p,32*s,.72*n),a.s("f_"+u.key,f-p/2+19*s,y-1*s,27*s,{a:n}),a.text(d,f+14*s,y,15.5*s,{a:n});{let v=kn(t.dn);if(v&&v.id===t.tid&&t.book.dn!==t.dn&&(!(v.kind==="top3"||v.kind==="win")||v.key===t.pick)){let g="Today: "+tu(v,t.names),b=(g.length*7.6+26)*s,M=y+(t.L.land?-36:36)*s;a.plate(e-b/2,M-15*s,b,30*s,.72*n),a.text(g,e,M,15*s,{a:n,c:$t});return}}if(t.ghost.run&&!t.cup&&t.book.races<8){let v="The pale kart is your best run",g=(v.length*7.4+26)*s,b=y+(t.L.land?-36:36)*s;a.plate(e-g/2,b-15*s,g,30*s,.72*n),a.text(v,e,b,15*s,{a:n})}}}function yf(a,t){let e=a.book,i=s=>{s===a.tid?a.begin():a.onTrack?.(s)};if(t==="race")return a.choose(),!0;if(t==="go")return e.races<1&&a.tid==="coast"?a.begin():a.tracks(),!0;if(t==="back")return a.mode==="tracks"?a.choose():a.title(),!0;if(t.startsWith("face_"))return a.setPick(t.slice(5)),!0;if(t.startsWith("paint_")){let s=Di.find(n=>n.id===t.slice(6));return ps(e,s.id)?a.setPaint(s.id):(a.tell=s.id==="gold"?"Win the cup for "+s.name:s.name+" needs "+s.need+(s.need===1?" star":" stars"),a.tellT=a.tt+2.4),!0}if(t.startsWith("cls_")){let s=ni.find(n=>n.id===t.slice(4));return Er(e,s)?e.cls!==s.id&&(e.cls=s.id,a.pop=1,a.sound("hop"),a.keep?.()):(a.note=s.name+" opens at "+s.need+" stars",a.noteT=2.4),!0}return t.startsWith("card_")?(a.cup=null,a.kind="race",i(t.slice(5)),!0):t.startsWith("ko_")?(a.cup=null,a.kind="ko",i(t.slice(3)),!0):t==="cup"?(a.kind="race",a.cup=tf(),i(xe[0]),!0):t==="next"?(a.cup=null,a.tracks(),!0):t==="cnext"?(i(xe[a.cup.i]),!0):t==="ctab"?(a.mode="cup",a.tt=0,a.spin=-.9,a.btn={},a.sound(a.cupT[0]===a.pick?"finish":"results"),!0):t==="again"||t==="restart"?(a.begin(),!0):!1}var{sin:Ge,cos:Vn,PI:_f,min:Oe,max:Ti,floor:Nr,round:Rg,abs:cn,exp:La,hypot:Cg}=Math,ue="#2a1230",ye="#fff8ea",fi="#ffd21f",hu="#f0414d",uu="#12b3b0",Qi=4096,Na=a=>`${a}px "Lilita One", "Arial Rounded MT Bold", sans-serif`,ql=class{constructor(t,e){this.S=2048;let i=this.cv=e(2048,Qi),s=i.getContext("2d");this.sp={};let n=4,r=4,o=0,l=[],h=(_,w,T,A,R=.5,N=.5)=>{w=Math.ceil(w),T=Math.ceil(T);let P,D,U=null;for(let V of l)T<=V.h&&V.x+w+4<=2048&&(!U||V.h<U.h)&&(U=V);U?(P=U.x,D=U.y,U.x+=w+6):(n+w+4>2048&&(l.push({x:n,y:r,h:o}),n=4,r+=o+6,o=0),P=n,D=r,n+=w+6,o=Ti(o,T)),s.save(),s.translate(P,D),s.beginPath(),s.rect(0,0,w,T),s.clip(),s.lineJoin="round",s.lineCap="round",A(s,w,T),s.restore(),this.sp[_]={x:P,y:D,w,h:T,ax:R,ay:N}};this.cell=h;let c=(_,w,T,A,R,N,P=.17,D=ue,U=.06)=>{_.font=Na(R),_.textAlign="center",_.textBaseline="alphabetic",U&&(_.lineWidth=R*P*1.6,_.strokeStyle=D,_.strokeText(w,T,A+R*U),_.fillStyle=D,_.fillText(w,T,A+R*U)),_.lineWidth=R*P*1.6,_.strokeStyle=D,_.strokeText(w,T,A),_.fillStyle=N,_.fillText(w,T,A)},u=(_,w)=>(s.font=Na(w),s.measureText(_).width);h("px",8,8,_=>{_.fillStyle="#fff",_.fillRect(0,0,8,8)}),h("plate",64,64,_=>{_.fillStyle="#2a1230",_.beginPath(),_.roundRect(0,0,64,64,20),_.fill()});let d=96;this.G=d,this.gl={};for(let _ of"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789:.,!/+x-&'?%"){let w=u(_,d);this.gl[_]=w,h("_"+_,w+36,d*1.42,(T,A)=>c(T,_,A/2,d*1.02,d,"#fff",.13,ue,.05),.5,.5)}for(let _ of"abcdefghijklmnopqrstuvwxyzBCDFGLMPRSTW0123456789:.+".split("").filter((w,T,A)=>A.indexOf(w)===T)){let T=u(_,56);h("~"+_,T+16,56*1.42,(A,R)=>{A.fillStyle=ue,A.font=Na(56),A.textAlign="center",A.fillText(_,R/2,56*1.02)},.5,.5)}let p=[fi,"#e9eef7","#ff9d4d",ye,ye,ye];for(let _=1;_<=6;_++){let T=u(""+_,170);h("p"+_,T+70,170*1.18,(N,P)=>{N.save(),N.transform(1,0,-.12,1,14,0),c(N,""+_,P/2,170*.9,170,p[_-1],.15),N.restore()},.5,.5);let A=["st","nd","rd","th","th","th"][_-1],R=u(A,84);h("o"+_,R+44,84*1.35,(N,P)=>{N.save(),N.transform(1,0,-.12,1,6,0),c(N,A,P/2,84*.98,84,p[_-1],.17),N.restore()})}let m=(_,w,T,A,R)=>{let N=u(w,T);h(_,N+T*.9,T*1.75,(P,D,U)=>{if(R){P.beginPath();let V=22;for(let Y=0;Y<=V*2;Y++){let it=Y/(V*2)*2*_f,O=Y%2?.8:1;P[Y?"lineTo":"moveTo"](D/2+Vn(it)*D*.485*O,U/2+Ge(it)*U*.48*O)}P.closePath(),P.fillStyle=R,P.strokeStyle=ue,P.lineWidth=T*.07,P.fill(),P.stroke()}P.save(),P.translate(D/2,U/2),P.rotate(-.06),c(P,w,0,T*.36,T,A,.16),P.restore()})};m("c3","3",168,ye),m("c2","2",168,ye),m("c1","1",168,fi),m("go","GO",168,fi,hu),m("t1","NICE",92,"#7fd6ff"),m("t2","SWEET",98,"#ffb03a"),m("t3","JUICY",110,"#ff7cc0"),m("final","FINAL LAP",110,fi),m("fin","FINISH",138,ye,uu),m("splash","SPLASH",100,"#8fe9f5"),m("fizz","FIZZ",110,fi),m("mega","MEGA FIZZ",92,"#ff7cc0"),m("bigl","BIG LEMON",104,fi),m("slip","SLIPPED",104,"#ffe14a"),m("gotcha","GOTCHA",108,"#a6ec5c"),m("cut","SHORT CUT",96,"#a6ec5c"),m("out","KNOCKED OUT",84,"#ff8a7a"),m("sling","SLINGSHOT",92,"#bfe9ff"),m("rocket","ROCKET START",78,fi),m("wind","SAILING",80,"#bfe9ff"),m("mark","PERFECT",88,fi),m("hose","HOPPED",80,"#c6f04e"),m("wave","SURFING",80,"#7deee2"),m("crest","TEN LEMONS",88,"#ffd95a"),m("fizzg","LONG FIZZ",78,"#ffb03a"),m("soak","SOAKED",96,"#8fe9f5");let x=(_,w,T,A)=>{_.save(),_.translate(w,T),_.rotate(-.5);let R=()=>{_.beginPath(),_.ellipse(0,0,A,A*.78,0,0,7),_.moveTo(A*.8,-A*.3),_.quadraticCurveTo(A*1.35,0,A*.8,A*.3),_.moveTo(-A*.8,-A*.3),_.quadraticCurveTo(-A*1.25,0,-A*.8,A*.3)};R(),_.strokeStyle=ue,_.lineWidth=A*.36,_.stroke(),R(),_.fillStyle=fi,_.fill(),_.save(),R(),_.clip(),_.fillStyle="#f0a81a",_.beginPath(),_.ellipse(0,0,A*2,A*2,0,0,7),_.ellipse(A*.12,-A*.22,A*1.12,A*.86,0,0,7,!0),_.fill("evenodd"),_.restore(),_.fillStyle="#fffbd8",_.beginPath(),_.ellipse(A*.28,-A*.38,A*.26,A*.13,.3,0,7),_.fill(),_.restore(),_.save(),_.translate(w+A*.62,T-A*.78),_.rotate(.5),_.beginPath(),_.ellipse(A*.25,0,A*.42,A*.2,0,0,7),_.strokeStyle=ue,_.lineWidth=A*.2,_.stroke(),_.fillStyle="#58b83c",_.fill(),_.restore()};h("lemon",100,100,_=>x(_,48,54,30)),h("chev",96,120,_=>{let w=()=>{_.beginPath(),_.moveTo(70,14),_.lineTo(22,60),_.lineTo(70,106)};_.lineJoin="round",_.lineCap="round",w(),_.lineWidth=34,_.strokeStyle=ue,_.stroke(),w(),_.lineWidth=18,_.strokeStyle=fi,_.stroke()}),h("pip0",44,44,_=>{_.beginPath(),_.arc(22,22,13,0,7),_.fillStyle="rgba(42,18,48,.45)",_.fill(),_.lineWidth=5,_.strokeStyle=ue,_.stroke()}),h("pip1",44,44,_=>{_.beginPath(),_.arc(22,22,13,0,7),_.fillStyle=fi,_.fill(),_.lineWidth=5,_.strokeStyle=ue,_.stroke(),_.beginPath(),_.arc(18,17,4,0,7),_.fillStyle="#fffbe0",_.fill()});let f=(_,w,T,A,R)=>h(_,w*2+16,w*2+20,(N,P)=>{let D=P/2;N.beginPath(),N.arc(D,D+5,w,0,7),N.fillStyle=ue,N.fill(),N.beginPath(),N.arc(D,D,w-2,0,7),N.fillStyle=T,N.fill(),N.lineWidth=6,N.strokeStyle=ue,N.stroke(),N.beginPath(),N.arc(D,D,w*.8,0,7),N.fillStyle=A,N.fill(),R(N,D,D,w)},.5,.48),y=(_,w,T,A)=>{_.strokeStyle=ue;for(let[R,N]of[[A*.3,ue],[A*.15,ye]]){_.lineWidth=R,_.strokeStyle=N;for(let P of[-.2,.2])_.beginPath(),_.moveTo(w+A*(P-.28),T+A*.44),_.bezierCurveTo(w+A*(P-.3),T,w+A*(P+.36),T+A*.06,w+A*(P+.24),T-A*.44),_.stroke()}};f("drift0",120,"#fff8ea","#3a2348",y),f("drift1",120,"#39b8ff","#155a9c",y),f("drift2",120,"#ff9a1f","#a8480c",y),f("drift3",120,"#ff4fa8","#9c1662",y),f("fizzb",96,fi,"#e8354a",(_,w,T,A)=>{x(_,w-2,T+4,A*.42)}),f("fizzj",96,"#a6ec5c","#e8354a",(_,w,T,A)=>{x(_,w-8,T-4,A*.4);for(let[R,N,P]of[[.34,.36,.17],[.02,.5,.12],[.52,.1,.11]]){let D=w+A*R,U=T+A*N,V=A*P;_.beginPath(),_.moveTo(D,U-V*1.7),_.bezierCurveTo(D+V*1.3,U-V*.1,D+V,U+V,D,U+V),_.bezierCurveTo(D-V,U+V,D-V*1.3,U-V*.1,D,U-V*1.7),_.fillStyle=fi,_.fill(),_.lineWidth=A*.07,_.strokeStyle=ue,_.stroke()}}),f("pause",60,ye,"#3a2348",(_,w,T,A)=>{_.fillStyle=ye;for(let R of[-1,1])_.beginPath(),_.roundRect(w+R*A*.25-A*.13,T-A*.36,A*.26,A*.72,6),_.fill()});let v=_=>(w,T,A,R)=>{if(w.fillStyle=ye,w.beginPath(),w.moveTo(T-R*.48,A-R*.16),w.lineTo(T-R*.25,A-R*.16),w.lineTo(T+R*.02,A-R*.42),w.lineTo(T+R*.02,A+R*.42),w.lineTo(T-R*.25,A+R*.16),w.lineTo(T-R*.48,A+R*.16),w.closePath(),w.fill(),w.strokeStyle=ye,w.lineWidth=R*.12,_)for(let N of[.2,.4])w.beginPath(),w.arc(T+R*.08,A,R*N,-.8,.8),w.stroke();else w.beginPath(),w.moveTo(T+R*.2,A-R*.18),w.lineTo(T+R*.52,A+R*.18),w.moveTo(T+R*.52,A-R*.18),w.lineTo(T+R*.2,A+R*.18),w.stroke()};f("snd1",60,ye,"#3a2348",v(!0)),f("snd0",60,ye,"#8a5a78",v(!1)),f("full",60,ye,"#3a2348",(_,w,T,A)=>{_.strokeStyle=ye,_.lineWidth=A*.13;for(let[R,N]of[[1,1],[1,-1],[-1,1],[-1,-1]])_.beginPath(),_.moveTo(w+R*A*.4,T+N*A*.12),_.lineTo(w+R*A*.4,T+N*A*.4),_.lineTo(w+R*A*.12,T+N*A*.4),_.stroke()}),f("fps",60,ye,"#3a2348",(_,w,T,A)=>{_.fillStyle=ye,_.font=Na(A*.62),_.textAlign="center",_.fillText("FPS",w,T+A*.22)}),h("base",240,240,_=>{_.beginPath(),_.arc(120,120,104,0,7),_.fillStyle="rgba(42,18,48,.46)",_.fill(),_.lineWidth=9,_.strokeStyle="rgba(255,248,234,.75)",_.stroke(),_.fillStyle="rgba(255,248,234,.85)";for(let w of[1,-1])_.beginPath(),_.moveTo(120+w*88,120),_.lineTo(120+w*66,102),_.lineTo(120+w*66,138),_.closePath(),_.fill()}),h("knob",130,136,_=>{_.beginPath(),_.arc(65,70,54,0,7),_.fillStyle=ue,_.fill(),_.beginPath(),_.arc(65,65,53,0,7),_.fillStyle=ye,_.fill(),_.lineWidth=6,_.strokeStyle=ue,_.stroke(),_.beginPath(),_.arc(65,65,34,0,7),_.fillStyle=uu,_.fill()});let g=(_,w,T,A,R,N,P,D)=>h(_,w+20,T+26,(U,V)=>{U.beginPath(),U.roundRect(10,14,w,T,T*.42),U.fillStyle=ue,U.fill(),U.beginPath(),U.roundRect(10,6,w,T,T*.42),U.fillStyle=A,U.fill(),U.lineWidth=7,U.strokeStyle=R,U.stroke(),N&&c(U,N,V/2,6+T/2+P*.35,P,D||"#fff",.14)});g("race",560,150,hu,ue,"RACE",96,ye),g("again",600,140,hu,ue,"RACE AGAIN",84,ye),g("resume",560,140,uu,ue,"KEEP RACING",78,ye),g("restart",560,140,"#ff9a1f",ue,"START OVER",78,ye),g("row",690,92,ye,ue),g("rowme",690,92,fi,ue),h("logo",1180,560,(_,w,T)=>{let A=(R,N,P,D,U)=>{_.font=Na(P);let V=[...R].map(O=>_.measureText(O).width*1+P*.015),Y=V.reduce((O,K)=>O+K,0),it=O=>{let K=w/2-Y/2;[...R].forEach((J,Z)=>{let W=K+V[Z]/2,G=(W-w/2)/(Y/2);_.save(),_.translate(W,N+D*G*G),_.rotate(G*D*.0032+(Z%2?.025:-.025)),O(J,P,Z),_.restore(),K+=V[Z]})};_.textAlign="center",_.textBaseline="alphabetic",it((O,K)=>{_.strokeStyle=ue,_.lineWidth=K*.36,_.strokeText(O,0,K*.1),_.strokeText(O,0,0)}),it((O,K)=>{_.strokeStyle="#fff8ea",_.lineWidth=K*.17,_.strokeText(O,0,0)}),it((O,K,J)=>{if(O==="O"&&R==="LEMON"){x(_,0,-K*.34,K*.34);return}_.fillStyle=U[1],_.fillText(O,0,0),_.save(),_.beginPath(),_.rect(-K,-K*1.2,K*2,K*.86),_.clip(),_.fillStyle=U[0],_.fillText(O,0,0),_.restore()})};A("LEMON",236,232,34,["#ffe14a","#ffb91a"]),A("COAST",470,232,-24,["#ff6a5e","#e8354a"])}),this.big=m,this.tex=null,this.x=s,this.pill=g,this.btn=f;let b=700;this.N=b,this.P=new Float32Array(b*12),this.T=new Float32Array(b*8),this.C=new Float32Array(b*16);let M=new Uint16Array(b*6);for(let _=0;_<b;_++)M.set([_*4,_*4+1,_*4+2,_*4,_*4+2,_*4+3],_*6);let S=this.g=new Nt,E=(_,w)=>{let T=new Qt(_,w);return T.setUsage($s),T};S.setAttribute("position",this.pa=E(this.P,3)),S.setAttribute("uv",this.ta=E(this.T,2)),S.setAttribute("col",this.ca=E(this.C,4)),S.setIndex(new Qt(M,1)),this.uRes={value:new ct},this.mesh=new At(S,new En({glslVersion:Pn,vertexShader:Hp,fragmentShader:Vp,uniforms:{uRes:this.uRes,uTex:{value:this.tex}},side:ne,transparent:!0,depthTest:!1,depthWrite:!1,blending:il,blendSrc:sl,blendDst:nl})),this.mesh.frustumCulled=!1,this.scene=new os,this.scene.add(this.mesh),this.cam=new Xs,this.n=0,this.toasts=[],uf(this,e),this.end0=()=>r+o}upload(){let t=this.x.getImageData(0,0,2048,Qi).data,e=new Uint8Array(t.length);for(let s=0;s<t.length;s+=4){let n=t[s+3]/255;e[s]=t[s]*n,e[s+1]=t[s+1]*n,e[s+2]=t[s+2]*n,e[s+3]=t[s+3]}let i=this.tex=new Xi(e,2048,Qi);i.generateMipmaps=!0,i.minFilter=Ni,i.magFilter=Le,i.needsUpdate=!0}faces(t){t.forEach((e,i)=>this.cell("f_"+$e[i],136,136,(s,n)=>{s.beginPath(),s.arc(68,68,58,0,7),s.fillStyle=Cr[$e[i]],s.fill(),s.save(),s.beginPath(),s.arc(68,68,58,0,7),s.clip(),s.drawImage(e,8,8,120,120),s.restore(),s.lineWidth=7,s.strokeStyle=ue,s.beginPath(),s.arc(68,68,58,0,7),s.stroke()})),this.end0()>Qi&&console.error("Lemon Coast: the display sheet is full, "+this.end0()+" of "+Qi),this.upload(),this.mesh.material.uniforms.uTex.value=this.tex}quad(t,e,i,s,n,r,o){if(this.n>=this.N)return;let l=this.n++,h=this.P,c=this.T,u=this.C;for(let d=0;d<4;d++)h[l*12+d*3]=t[d*2],h[l*12+d*3+1]=t[d*2+1],u.set([r[0],r[1],r[2],o],l*16+d*4);c.set([e,i,s,i,s,n,e,n],l*8)}s(t,e,i,s,n={}){let r=this.sp[t];if(!r)return;let o=s/r.h,l=r.w*o*(n.sx||1),h=s*(n.sy||1),c=n.r||0,u=Vn(c),d=Ge(c),p=-l*r.ax,m=-h*r.ay,x=(v,g)=>[e+v*u-g*d,i+v*d+g*u],f=2048,y=Qi;this.quad([...x(p,m),...x(p+l,m),...x(p+l,m+h),...x(p,m+h)],r.x/f,r.y/y,(r.x+r.w)/f,(r.y+r.h)/y,n.c||[1,1,1],n.a??1)}plate(t,e,i,s,n,r=[1,1,1]){let o=this.sp.plate,l=Math.min(i*.5,s*.5,22*(this.pu||9)),h=2048,c=Qi,u=[t,t+l,t+i-l,t+i],d=[e,e+l,e+s-l,e+s],p=[0,.5,.5,1].map(x=>(o.x+1+x*(o.w-2))/h),m=[0,.5,.5,1].map(x=>(o.y+1+x*(o.h-2))/c);for(let x=0;x<3;x++)for(let f=0;f<3;f++)u[f+1]-u[f]<.01||d[x+1]-d[x]<.01||this.quad([u[f],d[x],u[f+1],d[x],u[f+1],d[x+1],u[f],d[x+1]],p[f],m[x],p[f+1],m[x+1],r,n)}text(t,e,i,s,n={}){let r=s/this.G,o=0;for(let h of t)o+=h===" "?this.G*.26:n.mono&&h>="0"&&h<="9"?this.gl[0]:this.gl[h]||0;o*=r;let l=n.al==="l"?e:n.al==="r"?e-o:e-o/2;for(let h of t){if(h===" "){l+=this.G*.26*r;continue}let c=(n.mono&&h>="0"&&h<="9"?this.gl[0]:this.gl[h]||0)*r;this.s((n.ink?"~":"_")+h,l+c/2,i,this.G*1.42*r,{c:n.c,a:n.a}),l+=c}return o}rect(t,e,i,s,n,r){let o=this.sp.px;this.quad([t,e,t+i,e,t+i,e+s,t,e+s],(o.x+3)/2048,(o.y+3)/Qi,(o.x+4)/2048,(o.y+4)/Qi,n,r)}line(t,e,i,s,n,r,o,l=n){let h=this.sp.px,c=l/n,u=i-t,d=s-e,p=Cg(u,d)||1,m=-d/p*n/2,x=u/p*n/2;this.quad([t+m*c,e+x*c,i+m,s+x,i-m,s-x,t-m*c,e-x*c],(h.x+3)/2048,(h.y+3)/Qi,(h.x+4)/2048,(h.y+4)/Qi,r,o)}over(t,e,i){let s=this.v3||(this.v3=t.cam.position.clone()),{w:n,h:r}=this,o=t.race.player;s.set(e.x,e.y+2.9,e.z).applyMatrix4(t.cam.matrixWorldInverse);let l=s.z<-2;s.applyMatrix4(t.cam.projectionMatrix);let h=(s.x*.5+.5)*n,c=(.5-s.y*.5)*r;s.set(o.x,o.y+2.5,o.z).project(t.cam);let u=(s.x*.5+.5)*n,d=(.5-s.y*.5)*r,p=r*(n>r?.255:.235);if(!l||h<0||h>n){let m=(e.x-o.x)*Vn(o.h)-(e.z-o.z)*Ge(o.h)>=0?-1:1;return h=u+m*(n>r?230:112)*i,c=d+(n>r?10:-6)*i,h=at(h,(n>r?110:86)*i,n-(n>r?205:86)*i),[h,Ti(c,p)]}return h=at(h,110*i,n-(n>r?205:110)*i),cn(h-u)<150*i&&(c=Oe(c,d-44*i)),[h,Ti(c,p)]}toast(t,e=1,i=.95,s=null){t!=="fin"&&this.toasts.some(n=>n.n==="fin")||(this.toasts=t==="fin"||t==="final"?[]:this.toasts.filter(n=>n.n==="final"&&n.t<.9),!this.toasts.length&&this.toasts.push({n:t,t:0,big:e,dur:i,at:s}))}tick(t){for(let e of this.toasts)e.t+=t;this.toasts=this.toasts.filter(e=>e.t<e.dur)}begin(t,e){this.w=t,this.h=e,this.uRes.value.set(t,e),this.n=0}end(t){this.pa.needsUpdate=this.ta.needsUpdate=this.ca.needsUpdate=!0,this.g.setDrawRange(0,this.n*6),this.n&&t.render(this.scene,this.cam)}layout(t,e,i){let s=t>e,n=s?at(e/412,.8,1.9):at(t/412,.8,1.9),r=14*n,o={u:n,land:s,l:i.l+r,r:t-i.r-r,t:i.t+r*.8,b:e-i.b-r};return o.drift={x:o.r-(s?64:56)*n,y:o.b-(s?66:Ze.drift)*n,r:52*n},o.fizz={x:o.r-(s?170:46)*n,y:o.b-(s?48:Ze.fizz)*n,r:40*n},o.pause={x:o.r-20*n,y:o.t+22*n,r:22*n},o.stick={x:o.l+(s?92:72)*n,y:o.b-(s?78:Ze.stick)*n,r:46*n},o}fmt(t){t=Ti(0,t);let e=Nr(t/60),i=Nr(t%60),s=Nr(t*100%100);return e+":"+(i<10?"0":"")+i+"."+(s<10?"0":"")+s}draw(t,e){let{w:i,h:s}=this,n=t.L=this.layout(i,s,t.ins),r=n.u,o=t.race,l=o.player,h=t.mode;if(this.pu=r,h==="title"){let p=t.tt,m=n.land?Oe(i*.5/1180,s*.62/560):Oe(i*.92/1180,s*.34/560),x=1+.35*La(-p*6)*Vn(p*14),f=n.land?i*.29:i*.5,y=n.land?s*.4:s*.165;this.s("logo",f,y+Ge(p*1.4)*3*r,560*m*x);let v=n.land?s*.82:s*.895,g=t.btn.race={x:f,y:v,w:196*r,h:58*r};this.s("race",g.x,g.y,66*r*(1+.03*Ge(p*4))),this.s(t.snd?"snd1":"snd0",n.r-20*r,n.t+22*r,46*r),t.btn.snd={x:n.r-20*r,y:n.t+22*r,w:50*r,h:50*r},t.canFull&&(this.s("full",n.r-78*r,n.t+22*r,46*r),t.btn.full={x:n.r-78*r,y:n.t+22*r,w:50*r,h:50*r}),this.fps(t,n);return}if(t.noteT>0&&(t.noteT-=e),this.card.m.visible=!1,h==="pick"){ff(this,t,e),this.fps(t,n);return}if(h==="tracks"){if(mf(this,t,e),t.noteT>0){let p=(t.note.length*8.6+30)*r;this.plate(i/2-p/2,s*.5-19*r,p,36*r,.92),this.text(t.note,i/2,s*.5,17*r,{c:[1,.86,.2]})}this.fps(t,n);return}if(h==="cup"){gf(this,t,e);return}let c=h==="race",u=o.state==="count"||o.state==="grid";if(t.lines>.02&&!t.calm)for(let m=0;m<26;m++){let x=m/26*2*_f+Nr(t.time*15+m*3)*.7,f=.72+.22*cn(Ge(m*7.3+Nr(t.time*15))),y=.5,v=i/2,g=s*.46,b=i*.6,M=s*.68;this.line(v+Vn(x)*b*f,g+Ge(x)*M*f,v+Vn(x)*b*(f+y),g+Ge(x)*M*(f+y),(3+7*cn(Ge(m*3.1)))*r,[1,1,.94],t.lines*.85,.01)}let d=n.t+(o.ko?214:182)*r;if(h!=="results"){let p=t.placePop=Ti(0,(t.placePop||0)-e*3),m=n.land?.72:1,x=78*r*m*(1+p*.35);this.s("p"+l.place,n.l+36*m*r,n.t+(n.land?26:40)*r,x),this.s("o"+l.place,n.l+(l.place===1?70:80)*m*r,n.t+(n.land?38:56)*r,38*m*r);let f=n.land?i/2:i/2+14*r;if(o.state==="count"&&o.t>-3||((!l.done||!n.land)&&this.plate(f-66*r,n.t+2*r,132*r,58*r,n.land?.46:.8),l.done||this.text("LAP "+at(l.lap,1,o.laps)+"/"+o.laps,f,n.t+16*r,20*r,{c:[1,.86,.2]}),this.text(this.fmt(o.state==="done"?l.finT:Ti(0,o.t)),f,n.t+44*r,26*r,{mono:!0,a:l.done&&n.land?0:1})),l.done||this.map(t,n,r),o.ko&&c&&o.state==="run"&&o.t>1.7&&!l.done){let _=o.koLast,w=o.koLeft,T=n.land?f:n.l+2*r,A=n.t+(n.land?78:178)*r,R=t.koMsg;if(R&&t.time-R.t<2.6&&R.key!==l.key){let P=t.names[R.key]+" is out. "+R.n+" left",D=(P.length*8.5+58)*r,U=n.land?T-D/2:T,V=1+.25*La(-(t.time-R.t)*9);this.plate(U,A-18*r,D,36*r,.86),this.s("f_"+R.key,U+21*r,A-1*r,30*r*V),this.text(P,U+D/2+15*r,A,17*r,{c:[1,.62,.56]})}else if(_&&w!=null){let P=_===l,D=w<5.5,U=(P?"You are last: out in ":"Last kart out in ")+Ti(1,Math.ceil(w)),V=(U.length*8.5+58)*r,Y=n.land?T-V/2:T,it=D?1+.05*Ge(t.time*14):1;this.plate(Y,A-18*r,V,36*r,.86),P&&this.rect(Y+3*r,A-15*r,V-6*r,30*r,[.93,.16,.22],.55+.25*Ge(t.time*10)),this.s("f_"+_.key,Y+21*r,A-1*r,30*r*it),this.text(U,Y+V/2+15*r,A,17*r*it,{c:P?[1,1,1]:D?[1,.86,.2]:[1,.97,.92]})}else if(o.koN===2&&o.ko.i>=o.ko.at.length){let P="Last two: first to the flag wins",D=(P.length*8.3+30)*r,U=n.land?T-D/2:T;this.plate(U,A-16*r,D,32*r,.8),this.text(P,U+D/2,A,16*r,{c:[1,.86,.2]})}}let y=n.l+(n.land?108:14)*r,v=n.t+(n.land?13:104)*r,g=l.lemons>=5;if(!l.done){this.plate(y-18*r,v-15*r,(l.lemons>=5?166:114)*r,30*r,n.land?.8:.9);let _=t.lemPop=Ti(0,(t.lemPop||0)-e*4);this.s("lemon",y,v,34*r*(1+_*.4));for(let T=0;T<5;T++)this.s(((l.pmax||3)===1?Oe(5,l.lemons)>T:l.lemons>T)?"pip1":"pip0",y+(26+T*15)*r,v,17*r);g&&(l.pmax||3)>1&&this.text(l.lemons>=10?"x2":l.lemons+"/10",y+101*r,v,17*r*(1+.12*Ge(t.time*9)*(l.lemons>=10?1:0)),{al:"l",c:l.lemons>=10?[1,.49,.75]:[1,.86,.2]});let w=1.3-(t.time-(t.dropAt??-9));w>0&&this.text("-"+t.dropN,y+(g?156:118)*r,v-(1.3-w)*14*r,19*r,{al:"l",c:[1,.45,.4],a:Oe(1,w*2)})}if(c&&!u&&!l.done){let _=o.order,w=_.indexOf(l),T=w>0?_[w-1]:_[1];if(T&&!T.done){let D=cn(T.dist-l.dist)/Ti(10,l.spd),U=n.t+(n.land?43:138)*r;n.land||this.plate(y-18*r,U-15*r,96*r,30*r,.8),this.s("f_"+T.key,y,U,(n.land?25:29)*r),this.text((w>0?"":"+")+Oe(99,D).toFixed(1)+"s",y+18*r,U+1*r,19*r,{al:"l",c:w>0?[1,1,1]:[1,.86,.2]})}let A=t.track,R=A.g(l.r.i+34,6),N=A.g(l.r.i+46,6),P=A.g(l.r.i+6,6);if(t.race.player.help>=.4&&cn(R)>.04&&cn(N)>.035&&cn(P)<.03&&l.spd>17){let D=R>0?1:-1,U=1+.14*Ge(t.time*14),V=s*(n.land?t.race.ko?.34:.2:.145);for(let Y of[0,1,2])this.s("chev",i/2-D*(Y*30-30)*r,V,(n.land?46:52)*r*(1+.16*Ge(t.time*13-Y*1.1)),{sx:D})}}if(c&&!u&&!l.done&&t.book.races<7&&t.stg>=2){let _=t.track;for(let w of _.slow)if(w.cut){let T=w.s0-l.r.s;if(T<-_.L/2&&(T+=_.L),T>2&&T<88&&(l.zest>0||l.lemons>=5)){t.cutNear=t.time;let A=l.zest>0?"Short cut "+(w.d0+w.d1>0?"left":"right")+": straight across":l.lemons>=10?"Short cut "+(w.d0+w.d1>0?"left":"right")+": pour "+(w.pay>2?"ten for a huge boost":"your ten now"):"Deep "+w.kind+" on the "+(w.d0+w.d1>0?"left":"right")+": go round, or bring ten",R=(A.length*7.5+26)*r,N=n.land?n.b-24*r:d;t.say&&t.time-t.say.t<1.8||(this.plate(i/2-R/2,N-14*r,R,28*r,.66),this.text(A,i/2,N,15.5*r,{c:[1,.86,.2]}))}}}if(c&&!u&&(this.s("pause",n.pause.x,n.pause.y,46*r),t.btn.pause={x:n.pause.x,y:n.pause.y,w:52*r,h:52*r}),t.touch&&c&&!l.done){l.tier>0&&(t.drifted=!0,t.book.sl=1);let _=n.drift,w=l.in.drift&&!t.auto,T=l.dDir?l.tier:0,A=t.rules.now(),R=A&&A.hot;if(this.s("drift"+T,_.x,_.y+(w?3*r:0),_.r*2.1*(w?.94:1)*((t.teach||R)&&!w?1.1+.1*Ge(t.time*9):1),{a:w||l.dDir?1:.86}),A){let U=_.x,V=g&&!n.land?_.y+_.r+16*r:_.y-_.r-12*r;this.text(A.t,U,V,(R?26:21)*r,R?{c:[1,.86,.2]}:{a:.9})}else t.book.races<3&&!t.teach&&!w&&!l.dDir&&t.hintK!==1&&this.text("Slide",_.x,_.y-_.r-9*r,13.5*r,{a:.95});if(g){let U=n.fizz,V=Oe(l.pmax||3,Nr(l.lemons/5));this.s(l.juice?"fizzj":"fizzb",U.x,U.y,U.r*2.15*(l.juice?1.1:1)*(1+.05*Ge(t.time*8))*(1+.09*(V-1))),V>1&&this.text("x"+V,U.x+U.r*.78,U.y-U.r*.8,24*r,{c:V>2?[1,.49,.75]:[1,.86,.2]})}let N=t.stick,P=N.on?N.x0:n.stick.x,D=N.on?N.y0:n.stick.y;this.s("base",P,D,n.stick.r*2.3,{a:N.on?1:.88}),this.s("knob",P+at(N.dx||0,-1,1)*n.stick.r*.72*(N.on?1:0),D,n.stick.r*1.12,{a:1})}else!t.touch&&c&&!l.done&&(g&&this.text("F  FIZZ",i/2,n.b-14*r,20*r,{c:[1,.86,.2]}),t.hint>0&&this.text("Arrows steer   Space drifts",i/2,n.b-14*r-(g?26*r:0),18*r,{a:Oe(1,t.hint)}));let b=!n.land&&this.toasts.length>0;b&&t.say&&t.time-t.say.t<1.8&&(t.say.t=t.time);let M=c&&!u?t.dodge:null,S=c&&!u&&!l.done&&!b&&!M&&!(t.time-(t.cutNear??-9)<.4)?t.rules.tip():null;if(S){let _=(S.length*9+34)*r,w=n.land?n.b-28*r:d;this.plate(i/2-_/2,w-17*r,_,34*r,.86),this.text(S,i/2,w-1*r,18.5*r,{c:[1,.86,.2]})}let E=M&&!b&&!(t.time-(t.cutNear??-9)<.1)?M:c&&!u&&!l.done&&!S&&!b&&!M&&t.say&&t.time-t.say.t<1.8?t.say:null;if(E){let _=(E.s.length*9+34)*r,w=n.land?n.b-28*r:d;this.plate(i/2-_/2,w-17*r,_,34*r,.86),this.text(E.s,i/2,w-1*r,18.5*r,{c:E.bad?[1,.66,.6]:[.65,.93,.36]})}if(t.touch&&c){let _=!!S||!!E||t.time-(t.cutNear??-9)<.5,w=(u||o.t<2.5)&&t.book.races<2?1:_?0:!t.drifted&&!t.book.sl&&t.book.races<3&&!l.done&&o.t>2.5&&!(g&&(t.fizzed|0)<1)&&!t.rules.now()&&(t.bends|0)<4&&(l.r.i>t.trk.hint[0]&&l.r.i<t.trk.hint[1]||cn(t.track.g(l.r.i+14,6))>.02)?2:t.book.races<2&&!l.done&&!u&&o.t>=2.5&&o.t<16&&(t.fizzed|0)<1&&l.lemons<5&&!S&&!b?3:0;if(w===2&&!t.teach&&(t.bends=(t.bends|0)+1),t.teach=w===2,w){let T=w===1?"Drag to steer":w===3?"Five lemons make a boost":"Slide: hold in the bend, let go for a boost",A=(w===1?112:w===3?252:336)*r,R=w===1?Ti(n.l+A/2,n.stick.x):w===3?i/2:n.r-A/2,N=w===1?n.stick.y-n.stick.r*1.62:w===3?n.land?n.b-28*r:d:n.land?n.drift.y-n.drift.r-40*r:w===2&&g?n.drift.y+n.drift.r+20*r:n.fizz.y-n.fizz.r*1.7;this.plate(R-A/2,N-(w>=2?18:15)*r,A,(w>=2?32:26)*r,w>=2?.85:.62),this.text(T,R,N-1*r,(w>=2?18.5:15)*r,w>=2?{c:[1,.86,.2]}:{})}else if(!u&&!l.done){let T=!_&&!t.rules.now()&&l.dDir&&l.tier>=1&&(t.paid|0)<2,A=t.track.rule&&t.track.rule.kind==="wind",R=!S&&t.stg!==2&&l.gift&&A&&l.lemons>=5&&!l.done&&(l.gifts|0)<2&&t.book.races<10&&!(t.time-(t.cutNear||-9)<.5),N=!S&&!R&&t.stg>=3&&l.lemons>=10&&(t.megaSeen|0)<2&&!(t.time-(t.cutNear||-9)<.5),P=!E&&(R||!S&&t.stg!==2&&!(t.time-(t.cutNear||-9)<.5)&&(N||g&&(l.juice||t.stg<2||l.lemons<10)&&(l.juice?(t.spilt|0)<2:(t.fizzed|0)<2||(t.saved|0)<1&&t.stg>=2&&t.book.races<7&&l.lemons<10)));{let D=R?5:T?1:P&&!(t.stg>=2&&l.lemons<10&&t.book.races>4)?N?4:l.juice?2:3:0;if(D!==t.hintK){t.hintK=D;let U=t.hintN||(t.hintN={});U[D]=(U[D]|0)+1,t.hintT0=(D===3||D===4)&&U[D]>2?-99:t.time}}if((T||P&&t.hintK)&&t.time-t.hintT0<5.5&&(n.land||!this.toasts.length)){let D=o.order.some(Z=>Z!==l&&!Z.out&&Z.dist>l.dist&&Z.dist<l.dist+45),U=t.stg>=2&&!R&&!T&&l.lemons<10,V="Ten pays far more, a knock spills it",Y=R?"Boost now: it lasts double":T?"Let go to boost":N&&D?"Pour ten: knock karts to boost longer":U?V:l.juice?"Boost and spill juice":"Tap for a boost",it=(R?226:T?124:N&&D?320:U?250:l.juice?168:124)*r,O=T&&!R?n.drift:n.fizz,K=Oe(O.x,n.r-it/2),J=O.y-O.r*(T&&n.land?1.55:1.7);if(n.land)if(it>200*r){let Z=n.b-28*r,W=(Y.length*8.1+30)*r;this.plate(i/2-W/2,Z-16*r,W,32*r,.8),this.text(Y,i/2,Z-1*r,16.5*r,{c:[1,.86,.2]})}else this.plate(K-it/2,J-15*r,it,26*r,.62),this.text(Y,K,J-1*r,15*r);else{let Z=(Y.length*8.1+30)*r,W=d;this.plate(i/2-Z/2,W-16*r,Z,32*r,.8),this.text(Y,i/2,W-1*r,16.5*r,{c:[1,.86,.2]})}}}}}if(o.state==="count"){let p=-o.t;if(p<3){let m=Math.ceil(p),x=m-p,f=1+.7*La(-x*9);this.s("c"+m,i/2,n.t+(n.land?58:76)*r,(n.land?96:128)*r*f,{a:Oe(1,(1-x)*5),r:(1-Oe(1,x*6))*.3})}}(o.state==="count"||n.land&&o.state==="run"&&o.t<1.2)&&xf(this,t,i/2,n.land?s-34*r:s*.735,r,o.state==="count"?1:at(1.2-o.t));for(let p of this.toasts){let m=p.t/p.dur;if(m>=1||!n.land&&p.n!=="fin"&&p.n!=="final"&&t.time-(t.cutNear??-9)<.1)continue;let x=1+.55*La(-p.t*13)*Vn(p.t*22);if(p.at){let[f,y]=this.over(t,p.at,r);this.s(p.n,f,y-m*10*r,(n.land?58:62)*r*p.big*x,{a:Oe(1,(1-m)*5)});continue}this.s(p.n,i/2,s*(n.land?p.n==="fin"?.13:o.ko?.325:.265:p.n==="fin"?.2:o.ko?.265:.232)-m*10*r,(n.land?p.n==="fin"?44:66:p.n==="fin"?80:68)*r*p.big*x,{a:Oe(1,(1-m)*5)})}if(h==="pause"){this.rect(0,0,i,s,[.12,.05,.16],.55);let p=s/2;this.text("PAUSED",i/2,p-128*r,46*r,{c:[1,.86,.2]}),[["resume",-70],["restart",-6],["quit",58]].forEach(([m,x])=>{this.s(m,i/2,p+x*r,56*r),t.btn[m]={x:i/2,y:p+x*r,w:214*r,h:56*r}}),this.s(t.snd?"snd1":"snd0",i/2-112*r,p+122*r,46*r),t.btn.snd={x:i/2-112*r,y:p+122*r,w:50*r,h:50*r};{let m=186*r,x=i/2+34*r,f=p+122*r;this.plate(x-m/2,f-23*r,m,46*r,.92),this.text(t.showFps?"Frame counter on":"Frame counter off",x,f,15.5*r,{c:t.showFps?[1,.86,.2]:[1,1,1]}),t.btn.fps={x,y:f,w:m,h:50*r}}}if(h==="results"){let p=t.tt,m=(n.land?44:42)*r,x=n.land?i*.755:i/2,f=n.land?s/2-m*3.45:n.t+216*r;if(this.s("p"+l.place,n.land?i*.12:i*.22,n.land?s*.24:n.t+74*r,(n.land?130:120)*r*(1+.4*La(-p*7))),this.s("o"+l.place,(n.land?i*.12:i*.22)+(l.place===1?54:70)*r,(n.land?s*.24:n.t+74*r)+30*r,52*r),o.ko){let v=l.out?"Knocked out":l.place===1?"Knockout won":"Second at the flag",g=n.land?i*.15:i*.68,b=n.land?s*.24+84*r:n.t+62*r,M=(n.land?21:24)*r,S=v.length*M*.56+26*r;this.plate(g-S/2,b-M*.86,S,M*1.6,.7),this.text(v,g,b,M,{c:l.out?[1,.66,.6]:l.place===1?[1,.86,.2]:[1,.97,.92]})}else this.text(this.fmt(l.finT),n.land?i*.15:i*.68,n.land?s*.24+84*r:n.t+62*r,(n.land?28:36)*r,{mono:!0});t.best&&!o.ko&&this.text(t.newBest&&t.book.races>1&&l.place<4?"New best":"Best "+this.fmt(t.best),n.land?i*.15:i*.68,n.land?s*.24+112*r:n.t+96*r,(n.land?19:22)*r,{c:[1,.86,.2]}),vf(this,t,n.land?i*.15:i*.68,n.land?s*.24+146*r:n.t+128*r,r);let y=0;if((t.cup&&t.cupOrd?t.cupOrd.map(v=>o.karts.find(g=>g.key===v)):o.order).forEach((v,g)=>{let b=at(p*3-g*.28-.3);if(b<=0)return;let M=1-Math.pow(1-b,3),S=f+g*m,E=x+(1-M)*160*r;this.s(v===l?"rowme":"row",E,S,m*1.1,{a:M}),this.text(""+(g+1),E-m*2.86,S+m*.05,m*.5,{a:M,ink:1}),this.s("f_"+v.key,E-m*2.22,S-m*.04,m*.92,{a:M}),this.text(t.names[v.key],E-m*1.66,S+m*.05,m*.46,{al:"l",a:M,ink:1}),this.text(t.cup?"+"+[10,8,6,4,2,1][g]+"  "+t.cup.pts[v.key]:v.out?"Dropped":o.ko?v.done?g?"Second":"Winner":g?g<2?"Second":"Out later":"Winner":v.done||v.estT?this.fmt(y=v.done?v.finT:Ti(v.estT,y+.31,o.t+.1)):"...",E+m*2.92,S+m*.05,m*.4,{al:"r",mono:!o.ko||!!t.cup,a:M,ink:1})}),p>1.4){let v=n.land?Oe(s-bf(t,40*r),f+m*6.55):s-bf(t,78*r),g=n.land?x:i/2,b=1+.03*Ge(p*4);if(t.cup){let M=t.cup.i>=t.nTracks?"ctab":"cnext";this.s(M,g,v,60*r*b),t.btn[M]={x:g,y:v,w:220*r,h:60*r}}else{let M=n.land?72:88,S=n.land?118:109;this.s("again",g-M*r,v,56*r*b),t.btn.again={x:g-M*r,y:v,w:200*r,h:58*r},this.s("next",g+S*r,v,56*r),t.btn.next={x:g+S*r,y:v,w:164*r,h:58*r}}}}this.fps(t,n)}fps(t,e){t.showFps&&this.text(Rg(t.fps)+" fps  q"+t.quality.toFixed(2),e.l,e.b+4*e.u,13*e.u,{al:"l"})}map(t,e,i){let s=t.race.T;if(!this.mp){let m=1e9,x=-1e9,f=1e9,y=-1e9;for(let v=0;v<s.N;v++)m=Oe(m,s.a[v*10]),x=Ti(x,s.a[v*10]),f=Oe(f,s.a[v*10+2]),y=Ti(y,s.a[v*10+2]);this.mp={x0:m,z0:f,w:x-m,h:y-f}}let n=this.mp,r=(e.land,92*i),o=Oe(r/n.w,(e.land?112:130)*i/n.h),l=e.land?e.r-r-54*i:(e.l+e.r)/2-r/2-6*i,h=e.land?e.t+8*i:e.b-n.h*o-14*i;{let m=r+20*i,x=n.h*o+20*i;this.plate(l-10*i,h-10*i,m,x,.66)}let c=m=>l+(m-n.x0)*o,u=m=>h+(m-n.z0)*o,d=11;for(let[m,x,f]of[[8*i,[.165,.07,.19],.9],[4*i,[1,.97,.92],1]])for(let y=0;y<s.N;y+=d){let v=Oe(s.N,y+d)%s.N;s.a[y*10+9]&&m<6*i||this.line(c(s.a[y*10]),u(s.a[y*10+2]),c(s.a[v*10]),u(s.a[v*10+2]),m,x,f)}let p=[...t.race.karts].reverse();for(let m of p){if(m.out)continue;m===t.race.player?this.s("f_"+m.key,c(m.x),u(m.z),23*i):this.s("f_"+m.key,c(m.x),u(m.z),14*i)}}},bf=(a,t)=>a.ins.b+t*.7;var{max:Sf,min:du,floor:Pg,round:Dr,hypot:jl,PI:Xl}=Math,Ig=a=>{for(;a>Xl;)a-=2*Xl;for(;a<-Xl;)a+=2*Xl;return a},Yl=class{constructor(t){this.g=t,this.rec=[],this.run=null,this.v=null}set(t){this.run=t&&Array.isArray(t.d)&&t.d.length>50&&t.d.length%5===0?t:null}begin(){this.rec=[],this.next=0;let t=this.g;this.v&&this.v.key!==this.run?.k&&(this.v.show(!1),this.v=null),this.run&&!this.v&&t.rv[this.run.k]&&(this.v=new Rr(t.cm,t.racers.bin,t.racers.meta,this.run.k,t.sc,t.dynSh),this.v.cast.visible=!1,this.v.show(!1)),this.v?.paint(this.run.p)}keep(t){let e=this.g,i={k:e.pick,p:e.book.paint,t:Dr(t*1e3)/1e3,d:this.rec.slice()};this.set(i),e.onGhost?.(e.tid,i)}step(t){let e=this.g,i=e.race,s=i.player,n=e.mode==="race"&&(i.state==="run"||i.state==="done");n&&!s.done&&i.t>=this.next&&(this.next=i.t-i.t%.1+.1,this.rec.push(Dr(s.x*20),Dr(s.y*20),Dr(s.z*20),Dr(s.h*500),Dr(s.dr*100)));let r=this.v,o=this.run?.d;if(!r)return;if(!n||s.done||!o){r.show(!1);return}let l=o.length/5,h=i.t/.1,c=du(l-2,Pg(h)),u=du(1,h-c);if(h>l){r.show(!1);return}let d=c*5,p=d+5,m=(S,E)=>(o[d+S]+(o[p+S]-o[d+S])*u)/E,x=m(0,20),f=m(1,20),y=m(2,20),v=o[d+3]/500+Ig((o[p+3]-o[d+3])/500)*u,g=e.cam.position,b=du(jl(x-g.x,y-g.z)-3.2,(jl(x-s.x,y-s.z)-4.2)*.6);r.show(!0),r.cast.visible=!1,r.flash.w=b<0?1:Sf(.52,1-b*.35),r.flash.w>.99&&r.show(!1);let M=jl(o[p]-o[d],o[p+2]-o[d+2])/20/.1;r.pose({x,y:f,z:y,yaw:v,nx:0,ny:1,nz:0,speed:M,steer:0,drift:m(4,100),lat:0,acc:0,vy:0,air:!1,boost:!1},Sf(t,.001)),r.lod(jl(x-g.x,y-g.z)<24)}};var{sin:te,cos:le,abs:Ei,min:Wn,max:Gn,hypot:Da,exp:U2,PI:ri,atan2:wf,random:kt}=Math,Lg=a=>[1,3,5].map(t=>parseInt(a.slice(t,t+2),16)),Us=class{constructor(){this.p=[],this.n=[],this.c=[],this.m=[],this.q=[],this.i=[]}v(t,e,i,s=[0,0,0,160],n){let r=Da(...e)||1;return this.p.push(...t),this.n.push(...e.map(o=>o/r*127),0),this.c.push(...i,255),this.m.push(...s),n&&this.q.push(...n),this.p.length/3-1}quad(t,e,i,s){this.i.push(t,e,i,t,i,s)}tube(t,e,i,s=[0,0,0,160],n=8,r){let o=null;t.forEach((l,h)=>{let c=t[Gn(0,h-1)],u=t[Wn(t.length-1,h+1)],d=[u[0]-c[0],u[1]-c[1],u[2]-c[2]],p=Da(...d)||1;d=d.map(b=>b/p);let m=Ei(d[1])>.9?[1,0,0]:[0,1,0],x=[m[1]*d[2]-m[2]*d[1],m[2]*d[0]-m[0]*d[2],m[0]*d[1]-m[1]*d[0]],f=Da(...x);x=x.map(b=>b/f);let y=[d[1]*x[2]-d[2]*x[1],d[2]*x[0]-d[0]*x[2],d[0]*x[1]-d[1]*x[0]],v=typeof e=="function"?e(h):e,g=[];for(let b=0;b<n;b++){let M=b/n*2*ri,S=le(M),E=te(M),_=[0,1,2].map(w=>x[w]*S+y[w]*E);g.push(this.v([0,1,2].map(w=>l[w]+_[w]*v),_,typeof i=="function"?i(h,b):i,s,r?r(l,h):null))}if(o)for(let b=0;b<n;b++){let M=(b+1)%n;this.quad(o[b],o[M],g[M],g[b])}o=g})}ball(t,e,i,s=[40,0,60,170],n=10,r=7,o=1,l){let h=this.p.length/3;for(let c=0;c<=r;c++)for(let u=0;u<n;u++){let d=c/r*ri,p=u/n*2*ri,m=[te(d)*le(p),le(d),te(d)*te(p)];this.v([t[0]+m[0]*e,t[1]+m[1]*e*o,t[2]+m[2]*e],m,i,s,l)}for(let c=0;c<r;c++)for(let u=0;u<n;u++){let d=(u+1)%n;this.quad(h+c*n+u,h+c*n+d,h+(c+1)*n+d,h+(c+1)*n+u)}}geo(){let t=di({p:new Float32Array(this.p),n:new Int8Array(this.n),c:new Uint8Array(this.c),m:new Uint8Array(this.m),h:new Int8Array(this.n),i:new Uint16Array(this.i)});return this.q.length&&t.setAttribute("q",new Qt(new Float32Array(this.q),4)),t}},Kl=class{constructor(t){this.G=t;let e=this.q=t.track.rule;if(this.sc=t.sc,this.cm=t.cm,this.parts=[],this.hot=[],this.acc=0,!e)return;this[e.kind+"Make"](e);let i=t.world,s=t.track.ds;this.cuts=t.track.slow.filter(n=>n.cut).map(n=>{let r=i.tr(Math.round(n.s0/s)).hw;return{k:n,u:this.arrows([46,37,28,19,10].map(o=>n.s0-o),o=>at((n.d0+n.d1)/2,-r+2,r-2)*[.12,.36,.62,.84,1][o],1.6,[255,112,178]),m:this.parts[this.parts.length-1]}})}mesh(t,e=fe,i=Ve,s={}){let n=new At(t,this.cm.mat(e,i,s));return n.frustumCulled=!1,this.sc.add(n),this.parts.push(n),n}pair(t,e=fe,i={},s=Ve){let n=this.mesh(t,e,s,{uni:i}),r=this.mesh(t,e,ds,{defs:{HULL:1},uni:i,side:he});return r.renderOrder=1,[n,r]}cast(t){let e=new At(t,this.cm.mat(en,sn,{side:ne,colorWrite:!1}));return e.frustumCulled=!1,this.G.dynSh.add(e),e}at(t,e,i=0){let s=this.G.world,n=this.G.track.ds,r=t/n,o=Math.floor(r),l=r-o,h=s.tr(o),c=s.tr(o+1),u=d=>xt(h[d],c[d],l);return[u("x")+h.tz*e,u("y")-e*Math.tan(u("bank"))+i,u("z")-h.tx*e]}windMake(t){this.sails=$e.map(o=>{let l=new Us,h=Lg(Cr[o]),c=[255,246,226],u=16,d=1.95,p=(v,g,b)=>{let M=v*d,S=g>.99||g<.01?.1*Ei(te((v+1)*4*ri)):0;return[M,3.42-1.02*v*v+.2*te(g*ri)*(1-v*v*.5)+(g-.5)*.62-b-S*.6,xt(-.8,.95,g)]};for(let v of[0,.07]){let g=l.p.length/3,b=v?-1:1;for(let M=0;M<u;M++){let S=(M>>1)%2?c:h,E=l.p.length/3;for(let _=0;_<=6;_++)for(let w of[0,1]){let T=(M+w)/u*2-1,A=_/6,R=p(T-.01,A,v),N=p(T+.01,A,v),P=[-(N[1]-R[1])*50*b,1*b,-.35*b];l.v(p(T,A,v),P,v?S.map(D=>D*.93):S,[0,0,v?90:40,170])}for(let _=0;_<6;_++){let w=E+_*2;v?l.quad(w,w+1,w+3,w+2):l.quad(w,w+2,w+3,w+1)}}}for(let v of[-1,1])for(let g of[0,1])l.tube([p(v*.86,g?.9:.1,.05),[v*.5,.62,g?.42:-.42]],.024,[74,40,84],[0,0,120,0],5);let m=l.geo(),[x,f]=this.pair(m),y=this.cast(m);for(let v of[x,f,y])v.matrixAutoUpdate=!1,v.visible=!1;return{key:o,a:x,b:f,d:y,x:0,v:0,m:new Rt}});{let o=new Us,l=this.G.world,h=this.G.track.ds,c=Math.round(t.s0/h)-8;for(;!l.tr(c).gap;)c++;for(;l.tr(c).gap;)c++;let u=this.far=c*h,d=l.tr(c),p=d.hw,m=(M,S,E)=>{let _=this.at(u,M,S);return[_[0]-d.tx*E,_[1],_[2]-d.tz*E]},x=[-d.tx,.25,-d.tz],f=[255,246,226],y=[42,18,48],v=(M,S)=>.55+.16*te(S*1.1+M*.9)-S*.05,g=(M,S,E,_,w,T,A)=>{let P=o.p.length/3;for(let D=0;D<=9;D++)for(let U=0;U<=8;U++){let V=U/8*2-1,Y=E-(_-w*(1-Ei(V)))*D/9;o.v(m(M+V*S,Y,v(V,-Y)+A),x,D>7?T.map(it=>it*.9):T,[0,0,60,200])}for(let D=0;D<9;D++)for(let U=0;U<8;U++){let V=P+D*9+U;o.quad(V,V+1,V+8+2,V+8+1)}},b=(M,S,E,_,w,T,A=0,R=2*ri,N=28)=>{let P=o.p.length/3;for(let D=0;D<=N;D++)for(let U of[E,_]){let V=xt(A,R,D/N),Y=le(V)*U,it=S+te(V)*U;o.v(m(M+Y,it,v(Y/1.6,-it)+T),x,w,[0,0,90,180])}for(let D=0;D<N;D++){let U=P+D*2;o.quad(U,U+1,U+3,U+2)}};[[-.62,[38,168,172],7.2],[0,[232,72,70],8.4],[.62,[38,168,172],7.2]].forEach(([M,S,E])=>{let _=M*p,w=p*.25;g(_,w+.09,-.55,E+.12,1.35,y,0),g(_,w,-.6,E,1.3,f,.03),g(_,w-.22,-.6,E-.45,1.2,S,.06);let T=-.6-E*.36,A=w*.74;b(_,T,0,A,y,.09),b(_,T,0,A*.93,[255,198,20],.11),b(_,T,0,A*.78,f,.13);for(let R=0;R<8;R++){let N=(R+.5)/8*2*ri;b(_,T,A*.13,A*.68,[255,206,36],.15,N-.3,N+.3,4)}}),this.flags=this.mesh(o.geo(),fe,Ve,{side:ne})}{let o=new Us,l=(t.m0+t.m1)/2,h=(t.m1-t.m0)/2,c=5,u=72,d=(m,x,f,y,v=0,g=2*ri,b=u)=>{let M=o.p.length/3,S=Math.max(2,Math.ceil((x-m)*8));for(let E=0;E<=S;E++)for(let _=0;_<=b;_++){let w=xt(m,x,E/S),T=xt(v,g,_/b);o.v(this.at(l+le(T)*w*h,te(T)*w*c,y),[0,1,0],f,[0,0,150,0])}for(let E=0;E<S;E++)for(let _=0;_<b;_++){let w=M+E*(b+1)+_;o.quad(w,w+1,w+b+2,w+b+1)}};d(0,1,[42,18,48],.03),d(0,.955,[255,198,20],.04),d(0,.82,[255,248,214],.05);for(let m=0;m<8;m++){let x=(m+.5)/8*2*ri;d(.15,.72,[255,214,40],.06,x-.31,x+.31,8)}this.mu={uHot:{value:0}};let p=this.mesh(o.geo(),fe,Ve.replace("in vec3 vP;","uniform float uHot; in vec3 vP;").replace("vec3 alb=vC.rgb;","vec3 alb=vC.rgb; alb=vC.r>.5?mix(alb,vC.b>.5?vec3(1.,.93,.30):vec3(1.,1.,.94),uHot*step(.45,fract(uTime*5.))):alb;"),{uni:this.mu,side:ne});p.material.polygonOffset=!0,p.material.polygonOffsetFactor=-2,p.material.polygonOffsetUnits=-6}let e=this.at(t.s0-2,0)[1],i=this.at(t.s0+22,0)[1];this.up=o=>{let l=at((o-t.s0)/22);return(l<1?xt(e,i,l*l*(3-2*l)):this.at(o,0)[1])+t.h+.75},this.mid=(o,l)=>{let h=this.at(o,this.G.track.lane(o,l));return h[1]=this.up(o),h};let s=`precision highp float; uniform mat4 projectionMatrix, viewMatrix; uniform float uTime,uOut,uP; in vec3 position; in vec3 nrm; in vec4 q; out vec3 vN;
      void main(){ float f=fract((q.x-uTime*34.)/q.w+q.y); float w=pow(clamp((f-.12)/.80,0.,1.),.75)*smoothstep(1.,.93,f)*q.z*smoothstep(uP+7.,uP+24.,q.x); vec3 p=position+nrm*(w+(w>.01?uOut:0.)); vN=nrm; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,n="precision highp float; in vec3 vN; out vec4 o; void main(){ o=vec4(mix(vec3(.66,.87,.98),vec3(1.),smoothstep(-.25,-.10,normalize(vN).y)),1.); }",r="precision highp float; out vec4 o; void main(){ o=vec4(.13,.36,.52,1.); }";this.uP={value:0},this.wind=[-1,1].map(o=>{let l=[],h=[],c=[],u=[],d=t.s0+2,p=t.s1+3,m=6;for(let f=0;f<6;f++){let y=f/6*2*ri,v=l.length/3,g=17+f%3*5,b=0;for(let M=d;M<=p;M+=.8,b++){let S=(M-d)/(p-d),E=Il(0,.12,S)*Il(1,.86,S),_=y+(M-d)*.07*o,w=this.mid(M,o),T=this.G.world.tr(Math.round(M/this.G.track.ds)),A=le(_)*2.7,R=[w[0]+T.tz*A,w[1]+te(_)*1.95,w[2]-T.tx*A];for(let N=0;N<m;N++){let P=N/m*2*ri;l.push(...R),h.push(T.tz*le(P),te(P),-T.tx*le(P)),c.push(M,f*.37,(.07+.03*(f%2))*E,g)}if(b)for(let N=0;N<m;N++){let P=v+(b-1)*m+N,D=v+(b-1)*m+(N+1)%m;u.push(P,D,D+m,P,D+m,P+m)}}}let x=new Nt;return x.setAttribute("position",new Qt(new Float32Array(l),3)),x.setAttribute("nrm",new Qt(new Float32Array(h),3)),x.setAttribute("q",new Qt(new Float32Array(c),4)),x.setIndex(u),[this.mesh(x,s,n,{uni:{uOut:{value:0},uP:this.uP},side:ne}),this.mesh(x,s,r,{uni:{uOut:{value:.03},uP:this.uP},side:he})]});{let o=[],l=[],h=[],c=[];for(let m=0;m<3;m++)for(let f=0;f<=22;f++){let y=f/22,v=m*2*ri/3+y*1.92,g=2.35-.62*Math.pow(Gn(0,(y-.62)/.38),1.6),b=(.02+.115*Math.pow(te(ri*Wn(1,y*.8+.18)),1.2))*(y<.02?.2:1),M=[le(v)*g,te(v)*g*.86,-.25+y*.5],S=o.length/3;for(let E=0;E<7;E++){let _=E/7*2*ri,w=[le(v)*le(_),te(v)*le(_),te(_)];o.push(...M),l.push(...w),h.push(b)}if(f)for(let E=0;E<7;E++){let _=S-7+E,w=S-7+(E+1)%7;c.push(_,w,w+7,_,w+7,_+7)}}let d=new Nt;d.setAttribute("position",new Qt(new Float32Array(o),3)),d.setAttribute("nrm",new Qt(new Float32Array(l),3)),d.setAttribute("q",new Qt(new Float32Array(h),1)),d.setIndex(c);let p="precision highp float; uniform mat4 projectionMatrix, viewMatrix, modelMatrix; uniform float uOut,uW; in vec3 position; in vec3 nrm; in float q; out vec3 vN; void main(){ vN=mat3(modelMatrix)*nrm; gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position+nrm*(q+uOut)*uW,1.); }";this.rings=[8,18,28,38,48].map(m=>{let x={value:1},f=this.mesh(d,p,n,{uni:{uOut:{value:0},uW:x},side:ne}),y=this.mesh(d,p,r,{uni:{uOut:{value:.035},uW:x},side:Zs});for(let v of[f,y])v.matrixAutoUpdate=!1;return{s:t.s0+m,a:f,b:y,k:1,uW:x}})}}arrows(t,e,i,s){let n=new Us;t.forEach((l,h)=>{for(let[c,u,d]of[[0,[42,18,48],.03],[.13,s,.045]]){let p=n.p.length/3;for(let m of[-1,0,1]){let x=(e.call?e(h):e)+m*(i-c),f=(1-Ei(m))*1.55;for(let y of[c,1.15-c])n.v(this.at(l+f+y+(m?0:c*.4*(y===c?1:-1)*0),x,d),[0,1,0],u,[0,0,150,0],[h,0,0,0])}for(let m=0;m<2;m++){let x=p+m*2;n.quad(x,x+1,x+3,x+2)}}});let r={uHot:{value:0}},o=this.mesh(n.geo(),fe.replace("in vec3 position;","in vec4 q; in vec3 position; out float vK;").replace("vP=p; vN=n;","vK=q.x; vP=p; vN=n;"),Ve.replace("in vec3 vP;","in float vK; uniform float uHot; in vec3 vP;").replace("vec3 alb=vC.rgb;","vec3 alb=vC.rgb; float hk=uHot*step(.5,fract(uTime*5.-vK*.33)); alb=vC.r>.5?mix(alb,vec3(1.,.83,.12),max(uHot*.5,hk)):alb;"),{uni:r,side:ne});return o.material.polygonOffset=!0,o.material.polygonOffsetFactor=-2,o.material.polygonOffsetUnits=-6,r}hoseMake(t){let e=this.G,i=e.world,s=fe.replace("in vec3 position;","in vec4 q; in vec3 position;").replace("p=(modelMatrix*vec4(p,1.)).xyz;","{ float b=pow(max(0.,sin(q.w*1.15+uTime*7.)),6.); p=q.xyz+(p-q.xyz)*(1.+.42*b); } p=(modelMatrix*vec4(p,1.)).xyz;");this.hoses=t.hoses.map(n=>{let r=new Us,o=n.at>0?1:-1,l=o>0?n.d0:n.d1,h=o>0?n.d1:n.d0,c=i.tr(Math.round(n.s/e.track.ds)).hw,u=[],d=[],p=46,m=Ei(h-l)+4.2;for(let R=0;R<=p;R++){let N=R/p*m,P=l+o*N,D=.42*te(N*1.05+n.s)*Wn(1,N*.6),U=this.at(n.s+D,P,.23);if(Ei(P)>c+.4){let V=i.h(U[0],U[2])+.23;U[1]=xt(U[1],V,at(Ei(P)-c-.4))}u.push(U),d.push(N)}let x=u[p],f=l+o*(m+1);for(let R=1;R<=54;R++){let N=R/54*2*ri*3.2,P=this.at(n.s,f,0),D=i.tr(Math.round(n.s/e.track.ds)),U=1,V=-le(N)*o*U,Y=te(N)*U,it=P[0]+D.tz*V+D.tx*Y,O=P[2]-D.tx*V+D.tz*Y;u.push([it,i.h(it,O)+.23+R/54*.62,O]),d.push(m+R*.36)}let y=[236,62,52],v=[255,248,220];r.tube(u,.24,(R,N)=>(N+R)%10<2?v:y,[60,0,40,230],10,(R,N)=>[...R,d[N]]);let g=u[0],b=u[1],M=[g[0]-b[0],0,g[2]-b[2]],S=Da(...M),E=M.map(R=>R/S),_=[[0,.24],[.02,.33],[.16,.34],[.18,.26],[.52,.17],[.55,.24],[.68,.24],[.69,.1]];r.tube(_.map(([R])=>[g[0]+E[0]*R,g[1]+R*.3+.04,g[2]+E[2]*R]),R=>_[R][1],R=>R===1||R===2?[36,120,176]:[255,196,52],[220,0,30,240],12,R=>[...R,-1.4]),this.pair(r.geo(),s);let w=[g[0]+E[0]*.75,g[1]+.3,g[2]+E[2]*.75],T=Wn(1.7,Ei(n.d1-n.d0)/2),A=this.arrows([n.s-10.6,n.s-7.4,n.s-4.2],at(n.at,-c+T+.3,c-T-.3),T,[255,248,214]);return{h:n,u:A,tip:w,T:E}})}waveMake(t){let e=new Us,i=t.w+1.5,s=22,n=26,r=-6.6,o=3.9,l=b=>(b=at(b),b*b*(3-2*b)),h=b=>1-l((Ei(b)-t.w+.45)/1.75),c=(b,M)=>t.h*h(b)*(M<0?1-l((-M-1.5)/5):1-l((M-1.9)/1.75))-.05-(M<r+.3?.1:0);this.f=c;for(let b=0;b<=n;b++)for(let M=0;M<=s;M++){let S=xt(-i,i,M/s),E=xt(r,o,b/n),_=.05;e.v([S,c(S,E),E],[-(c(S+_,E)-c(S-_,E))/(2*_),1,-(c(S,E+_)-c(S,E-_))/(2*_)],[30,170,182],[120,0,30,0])}for(let b=0;b<n;b++)for(let M=0;M<s;M++){let S=b*(s+1)+M;e.quad(S,S+s+1,S+s+2,S+1)}let u=e.geo(),d=new Us,p=7,m=()=>(p=p*16807%2147483647)/2147483647,x=11;for(let b=0;b<x;b++){let M=xt(-1,1,b/(x-1))*(t.w+.35),S=2.15-Ei(M)*Ei(M)*.1+(m()-.5)*.25;d.ball([M,c(M,S)+.1,S],.4+m()*.16-Ei(M)*.045,[255,255,255],[0,0,90,210],9,6,.85)}for(let b=0;b<9;b++){let M=xt(-1,1,b/8)*(t.w+.5);d.ball([M,.1,3.5-Ei(M)*.22+(m()-.5)*.2],.26+m()*.14,[236,252,255],[0,0,90,150],8,5,.8)}for(let b of[-1,1])for(let M=0;M<3;M++){let S=1.5-M*.62;d.ball([b*(t.w+.72+M*.16),c(b*(t.w+.72+M*.16),S)*.8+.04,S],.4-M*.1+m()*.05,[246,254,255],[0,0,90,160],8,5,.8)}let f=d.geo(),y=fe.replace("in vec3 position;","in vec3 position; out vec3 vL;").replace("p=(modelMatrix*vec4(p,1.)).xyz;","vL=p; p=(modelMatrix*vec4(p,1.)).xyz;"),v=Ve.replace("in vec3 vP;","in vec3 vL; in vec3 vP;").replace("vec3 alb=vC.rgb;",`float zz=vL.z+.32*sin(vL.x*2.1+uTime*2.)+.16*sin(vL.x*5.3-uTime*3.); float hgt=clamp(vL.y/1.1,0.,1.);
      vec3 alb=mix(vec3(.05,.47,.60),vec3(.10,.70,.74),smoothstep(.25,.30,hgt)); alb=mix(alb,vec3(.34,.87,.83),smoothstep(.70,.74,hgt+.07*sin(vL.x*3.+uTime*2.5)));
      { float cx=abs(vL.x+.12*sin(vL.z*2.+uTime*4.)); float on=step(cx,1.12)*step(.30,hgt)*step(vL.z,1.75); alb=mix(alb,mix(vec3(1.,.90,.34),vec3(1.,.97,.70),step(cx,.80)),on*step(.42,fract((vL.z-uTime*3.4)*.42+abs(vL.x)*.30))); }
      float st=fract((zz+uTime*2.6)/2.4); float bar=step(1.12,abs(vL.x))*step(.80+.10*sin(vL.x*1.7+floor((zz+uTime*2.6)/2.4)*2.),st)*step(vL.z,1.4)*step(.12,hgt); alb=mix(alb,vec3(.93,1.,.98),bar); alb=mix(alb,vec3(1.),step(1.55,zz)*step(zz,2.5)); alb=mix(alb,vec3(.90,.99,1.),step(hgt,.10+.05*sin(vL.x*4.+vL.z*3.+uTime*4.))*max(step(-2.4,vL.z),step(.62,fract(vL.x*.42+.16*sin(vL.z*1.3+uTime*1.6)+.07*sin(vL.z*3.1-uTime*2.)))));`),g=fe.replace("p=(modelMatrix*vec4(p,1.)).xyz;","p.y+=.10*sin(uTime*7.+p.x*2.3); p.z+=.08*sin(uTime*5.+p.x*3.1); p=(modelMatrix*vec4(p,1.)).xyz;");this.waves=Array.from({length:7},()=>{let b=this.mesh(u,y,v),[M,S]=this.pair(f,g);for(let E of[b,M,S])E.matrixAutoUpdate=!1,E.visible=!1;return[b,M,S]})}tip(){let t=this.G,e=this.q,i=t.race.player;if(!e||i.done||i.fallT>0||t.book.races>9&&i.lap>1)return null;let s=i.r.s;if(i.gifts>0)return e.kind==="wind"&&i.lap===2&&i.lemons>=5&&!(i.boost>0)&&s>e.s0-150&&s<e.s0-62?"Save five for the wind: lasts double":null;if(e.kind==="wind"){let n=this.now();return n?n.go?"Let go: land on the lemon":i.sail>0?i.wind?null:"Steer into the white wind":"Hold slide off the cliff to sail":s>e.s0-62&&s<e.s0?"Hold slide off the cliff to sail":null}if(i.gift)return null;if(e.kind==="hose"){for(let{h:n}of this.hoses||[]){let r=n.s-s;if(r>0&&r<62)return i.r.d>n.d0&&i.r.d<n.d1||r>34?"Tap slide at the arrows: soak a rival":"Arrows are on the "+(n.at>0?"left":"right")}return null}return s>e.s0-52&&s<e.s1-40?i.wave?"Stay on the crest for more lemons":"Drive up on the wave: free lemons":null}now(){let t=this.G.race.player,e=this.q;if(!e||t.done||t.fallT>0)return null;let i=t.r.s;if(e.kind==="wind"){if(t.sail>0){let n=i+t.spd*.55>e.m0+4;return{t:n?"Let go":"Hold",hot:n,go:n}}let s=e.s0-i;return t.air&&t.cliff===1&&i<e.s1-12?{t:"Hold",hot:!t.in.drift}:!t.air&&s>0&&s<30?{t:"Hold",hot:s<12&&!t.in.drift}:null}if(!this.hoses||t.air)return null;for(let{h:s}of this.hoses){let n=s.s-i;if(n>0&&n<34&&t.r.d>s.d0&&t.r.d<s.d1)return{t:"Hop",hot:n<t.spd*.4}}return null}event(t,e,i,s){let n=this.G,r=n.fx,[o]=e;if(s){if(o==="sail"&&i&&n.sound("up"),o==="wind"&&i&&(n.c.k=Gn(n.c.k,.7),n.lines=1,n.sound("boost",0),n.buzz(18),(!t.saidW||t.saidW!==t.lap)&&(t.saidW=t.lap,(n.W<n.H||t.lap<2)&&n.hud.toast("wind",n.W<n.H?1:.8,.6))),o==="mark"){let l=e[1];if(l){for(let h=0;h<(i?26:8);h++){let c=kt()*6.28,u=3+kt()*5;r.add({x:t.x,y:t.y+.15,z:t.z,vx:le(c)*u+t.vx*.6,vy:3+kt()*5,vz:te(c)*u+t.vz*.6,g:14,s:.17,s1:.07,l:.7,c:h%3?[1,.86,.18]:[1,.98,.84],sh:4,r:kt()*6,vr:8})}r.ring(t.x,t.y+.15,t.z,.9,.3,[1,.9,.3],t.vx,t.vz)}i&&l&&(n.sound("tier",2),n.c.k=1,n.lines=1,n.c.sh=Gn(n.c.sh,.18),n.buzz(35),n.hud.toast("mark",n.W<n.H?1.05:.9,1))}if(o==="hose"){for(let l=0;l<(i?18:8);l++){let h=kt()*6.28;r.add({x:t.x,y:t.y+.2,z:t.z,vx:le(h)*3*kt()+t.vx*.5,vy:3+kt()*4,vz:te(h)*3*kt()+t.vz*.5,g:15,s:.18,s1:.05,l:.6,c:[.78,.95,1],sh:0})}r.ring(t.x,t.y+.2,t.z,.7,.25,[1,.95,.6],t.vx,t.vz),i&&(n.sound("hop"),n.sound("jump"),n.buzz(25),n.hud.toast("hose",1,.9))}if(o==="soak"){let l=e[1],h=i?26:10,c=l.x+l.vx*.32-t.x,u=l.z+l.vz*.32-t.z;for(let d=0;d<h;d++){let p=.35+kt()*.65,m=.38+kt()*.12;r.add({x:t.x+(kt()-.5)*.8,y:t.y+.4,z:t.z+(kt()-.5)*.8,vx:c/m*p,vy:4+kt()*2,vz:u/m*p,g:18,s:.24+kt()*.14,s1:.14,l:m,c:d%3?[.62,.9,1]:[1,1,1],sh:0})}for(let d=0;d<22;d++){let p=kt()*6.28,m=2+kt()*4;r.add({x:l.x+l.vx*.1,y:l.y+.8,z:l.z+l.vz*.1,vx:le(p)*m+l.vx*.8,vy:4+kt()*5,vz:te(p)*m+l.vz*.8,g:15,s:.3,s1:.08,l:.9,c:d%3?[.62,.9,1]:[1,1,1],sh:0})}r.ring(l.x,l.y+.2,l.z,1,.35,[.78,.95,1],l.vx,l.vz),i&&(n.sound("splash"),n.buzz(35))}if(o==="trip"){for(let l=0;l<(i?10:4);l++){let h=kt()*6.28;r.add({x:t.x,y:t.y+.1,z:t.z,vx:le(h)*2*kt()+t.vx*.4,vy:2+kt()*3,vz:te(h)*2*kt()+t.vz*.4,g:15,s:.15,s1:.05,l:.5,c:[.78,.95,1],sh:0})}i&&(n.sound("bump",3),n.c.sh=Gn(n.c.sh,.2),n.c.dip=.1)}if(o==="wave"){for(let l=0;l<(i?20:8);l++){let h=l%2?1:-1,c=n.cl(t);r.add({x:t.x+c.x*h*.9,y:t.y+.1,z:t.z+c.z*h*.9,vx:c.x*h*(2+kt()*3)+t.vx*.7,vy:3+kt()*4,vz:c.z*h*(2+kt()*3)+t.vz*.7,g:13,s:.24,s1:.08,l:.7,c:[.92,1,1],sh:0})}i&&(n.sound("splash"),n.c.k=Gn(n.c.k,.8),n.lines=1,n.buzz(25),t.saidW!==t.lap&&(t.saidW=t.lap,n.hud.toast("wave",1,.9)))}if(o==="waveend"){for(let l=0;l<16;l++){let h=kt()*6.28;r.add({x:t.x,y:t.y+.1,z:t.z,vx:le(h)*5*kt()+t.vx*.5,vy:4+kt()*5,vz:te(h)*5*kt()+t.vz*.5,g:15,s:.3,s1:.1,l:.8,c:[.92,1,1],sh:0})}i&&(n.sound("splash"),e[1]&&n.hud.toast("crest",1,1))}}}missed(t){let e=this.G,i=this.q,s=t.r.s,n=i.kind==="wind"?i.s1+14:i.kind==="wave"?i.s1+6:-1;this.pr!==e.race&&(this.pr=e.race,this.pg=0,this.ps=s);let r=this.ps;if(this.ps=s,n<0||t.done||t.fallT>0||!(r<n&&s>=n&&s-r<8))return;let o=t.gifts;o===(this.pg|0)&&this.mr!==e.race&&(this.mr=e.race,e.say={t:e.time,s:i.kind==="wind"?"Missed the wind: 3 seconds of speed":"Missed the wave: ride it for lemons",bad:1}),this.pg=o}update(t){let e=this.G,i=this.q,s=e.time;if(!i)return;let n=e.live(),r=e.race.karts,o=e.race.player,l=e.fx;n&&this.missed(o),this.acc+=t;let h=this.acc>1/40;if(h&&(this.acc=0),this.sails)for(let c of this.sails){let u=r.find(x=>x.key===c.key),d=e.rv[c.key],p=n&&u.sail>0&&!u.out;p&&c.x<.5&&c.v>=0&&(c.x=.5);for(let x=0;x<2;x++)c.v+=(((p?1:0)-c.x)*(p?170:240)-c.v*(p?13:24))*t/2,c.x+=c.v*t/2;c.x=at(c.x,0,1.25);let m=c.x>.03&&!u.out;if(c.a.visible=c.b.visible=c.d.visible=m&&d.mesh.visible,m){let x=u.wind?1:0,f=c.m.copy(d.base).elements,y=c.x,v=te(s*(x?17:7)+u.idx)*(x?.035:.02),g=[(.35+.65*y)*(1+v),y*(1-v*.8+(x?.05:0)),.4+.6*y];for(let b=0;b<3;b++)f[b]*=g[0],f[4+b]*=g[1],f[8+b]*=g[2];for(let b of[c.a,c.b,c.d])b.matrix.copy(c.m),b.matrixWorldNeedsUpdate=!0}}if(this.flags){let c=this.far-o.r.s;this.flags.visible=c>-3&&c<150}if(this.mu){let c=n?this.now():null;this.mu.uHot.value+=((c&&c.go?1:0)-this.mu.uHot.value)*Wn(1,t*20)}if(this.wind){let c=o.r.s,u=o.done||o.lap%2?-1:1;this.wind.forEach((p,m)=>p.forEach(x=>x.visible=(m?1:-1)===(n?u:-1))),this.uP.value=n?c:i.s0-40;let d=n?u:-1;for(let p of this.rings){let m=p.s-c,x=n&&m<13&&m>-60;p.k=at(p.k+(x?-t*5:t*2)),p.uW.value=p.k*(2-p.k)*at(1.35-m/45,.3,1);let f=this.mid(p.s,d),y=e.world.tr(Math.round(p.s/e.track.ds)),v=wf(y.tx,y.tz),g=(s*2.6+p.s*.35)*d,b=(1.12+(1-p.k)*.35)*(1+.04*te(s*5+p.s)),S=p.k>.02&&!(n&&m<-1.5);if(p.a.visible=p.b.visible=S,S){let E=le(v),_=te(v),w=le(g)*b,T=te(g)*b;p.a.matrix.set(E*w,-E*T,_,f[0],T,w,0,f[1],-_*w,_*T,E,f[2],0,0,0,1),p.b.matrix.copy(p.a.matrix),p.a.matrixWorldNeedsUpdate=p.b.matrixWorldNeedsUpdate=!0}}if(n&&h&&c>i.s0-90&&c<i.s1)for(let p=0;p<2;p++){let m=i.s0+4+kt()*(i.s1-i.s0-10),x=kt()*6.28,f=this.mid(m,u),y=e.world.tr(Math.round(m/e.track.ds));l.add({x:f[0]+y.tz*le(x)*2.2,y:f[1]+te(x)*1.5,z:f[2]-y.tx*le(x)*2.2,vx:y.tx*24,vy:-5,vz:y.tz*24,s:.13,s1:.1,l:.8,c:p?[1,1,1]:kt()<.5?[.45,.76,.28]:[1,.83,.25],sh:4,r:kt()*6,vr:9})}}for(let c of this.cuts||[]){let u=c.k.s0-o.r.s;u<-e.track.L/2&&(u+=e.track.L),c.m.visible=u>-20&&u<150,c.u.uHot.value+=((n&&!o.done&&u>2&&u<88&&(o.lemons>=10||o.zest>0)?1:0)-c.u.uHot.value)*Wn(1,t*12)}if(this.hoses)for(let c of this.hoses){let u=c.h.s-o.r.s,d=n&&!o.done&&u>0&&u<o.spd*.4&&o.r.d>c.h.d0&&o.r.d<c.h.d1?1:0;c.u.uHot.value+=(d-c.u.uHot.value)*Wn(1,t*20);let p=e.cam.position,m=Da(c.tip[0]-p.x,c.tip[2]-p.z);if(h&&m<85)for(let x=0;x<3;x++)l.add({x:c.tip[0],y:c.tip[1],z:c.tip[2],vx:c.T[0]*(3.4+kt()*1.4)+(kt()-.5)*1.1,vy:3.4+kt()*1.6,vz:c.T[2]*(3.4+kt()*1.4)+(kt()-.5)*1.1,g:10,s:.12+kt()*.08,s1:.2,l:.72,c:kt()<.4?[1,1,1]:[.62,.88,1],sh:0})}if(this.waves){let c=n?e.race.waves:[];this.waves.forEach((u,d)=>{let p=c[d],m=!!p&&p.a>.02;for(let E of u)E.visible=m;if(!m)return;let x=this.at(p.s,p.d),f=this.at(p.s-2,e.track.lane(p.s-2,p.m)),y=this.at(p.s+2,e.track.lane(p.s+2,p.m)),v=e.world.tr(Math.round(p.s/e.track.ds)),g=wf(v.tx,v.tz),b=Gn(.02,p.a),M=u[0].matrix,S=Math.tan(v.bank);M.set(le(g),0,te(g),x[0],-S,b,0,x[1]+.03,-te(g),0,le(g),x[2],0,0,0,1);for(let E of u)E.matrix.copy(M),E.matrixWorldNeedsUpdate=!0;if(h&&p.n)for(let E=0;E<3;E++){let _=(kt()-.5)*2*(i.w+.8),w=1.8+kt()*1.4;l.add({x:x[0]+le(g)*_+te(g)*w,y:x[1]+p.a*.8*i.h,z:x[2]-te(g)*_+le(g)*w,vx:te(g)*p.v*.9+le(g)*_*.8,vy:2+kt()*3,vz:le(g)*p.v*.9-te(g)*_*.8,g:12,s:.16+kt()*.12,s1:.06,l:.55,c:[.95,1,1],sh:0})}})}}};var{sin:bt,cos:jt,abs:zi,min:ii,max:_e,hypot:Ua,exp:si,floor:pu,PI:Ai,atan2:fu,sign:Mf,random:ft}=Math,zs=a=>{for(;a>Ai;)a-=2*Ai;for(;a<-Ai;)a+=2*Ai;return a};var mu={0:[1,.95,.85],1:[1,.93,.82],2:[.98,.93,.92],3:[1,.91,.7],4:[.86,.62,.44],5:[.94,1,1]},Zl=class{constructor({renderer:t,assets:e,mk:i,quality:s="high",laps:n=2,track:r="coast",book:o=null,hud:l=null}){this.tid=r,this.trk=Qe[r],this.nTracks=xe.length,this.book=o||$h(),this.laps=n,this.pick=this.book.key,this.cup=null,this.kind="race",this.racers=e.racers,Jt.enabled=!1;let h=this.r=t;h.outputColorSpace=Es,h.autoClear=!1,h.shadowMap.enabled=!1;let c=this.q=s==="high"?{dyn:2048,shadow:4096,taps:4,grass:62,tufts:14,ink:64,detail:32,lod:50,fx:420}:{dyn:1024,shadow:2048,taps:1,grass:40,tufts:9,ink:45,detail:18,lod:34,fx:260},u=this.cm=Wp(c,this.trk.look);this.world=new Pl(u,e.world.bin,e.world.meta,i,c,this.trk,e.world.up);let d=this.sc=this.world.scene;this.dynSh=new os,this.track=new Bl({...this.world.track,posts:this.trk.posts,slow:this.trk.slow,wy:this.trk.wy,leap:this.trk.leap,open:this.trk.open,rule:this.trk.rule}),this.race=new Lr(this.track,$e,{laps:n,lemons:this.trk.lemons}),this.names={},this.rv={};for(let p of $e)this.rv[p]=new Rr(u,e.racers.bin,e.racers.meta,p,d,this.dynSh),this.names[p]=this.rv[p].name;this.fx=new Wl(u,d,c.fx),this.hud=l||new ql(u,i),this.hud.mp=null,this.ghost=new Yl(this),this.cam=new He(60,1,.12,1300),this.sc1=new Ks(-17,17,17,-17,1,90),this.table(),this.lemons(),this.juice(),this.rules=new Kl(this),this.time=0,this.spin=0,this.mode="title",this.tt=0,this.ins={l:0,r:0,t:0,b:0},this.btn={},this.stick={on:!1,dx:0},this.touch=!0,this.auto=!1,this.snd=!0,this.showFps=!1,this.fps=60,this.quality=1,this.hint=0,this.sound=()=>{},this.buzz=()=>{},this.c={air:0,dip:0,off:0,gy:0,sl:0,yaw:0,x:0,y:0,z:0,fov:60,sh:0,lx:0,ly:0,lz:0,vy:0,k:0},this.lines=0,this.slow=1,this.best=0,h.setRenderTarget(u.rt1),h.clear(),h.setRenderTarget(null),this.world.staticShadow(h),l||this.portraits(i),this.dress(),this.title()}lemons(){let t=this.world.lib,e=[],i=[],s=[],n=[],r=[],o=[],l=18,h=14,c=v=>{let g=-1+2*v,b=Math.sqrt(_e(0,1-Math.pow(ii(1,zi(g)/.86),2.3)));return[g,b*.8+.105*si(-Math.pow((zi(g)-.9)/.1,2))*(zi(g)>.99?0:1)]};for(let v=0;v<=h;v++){let g=v/h,[b,M]=c(g),[S,E]=c(ii(1,g+.01)),[_,w]=c(_e(0,g-.01)),T=-(E-w),A=S-_,R=Ua(T,A)||1;T/=R,A/=R,(v===0||v===h)&&(T=v?1:-1,A=0);for(let N=0;N<l;N++){let P=N/l*2*Ai;e.push(M*jt(P)*.4,b*.47,M*bt(P)*.4);let D=[A*jt(P)*127,T*127,A*bt(P)*127];i.push(...D,0),r.push(...D,0),s.push(255,b<-.9||b>.9?205:217,31,255),n.push(230,0,0,240)}}for(let v=0;v<h;v++)for(let g=0;g<l;g++){let b=v*l+g,M=v*l+(g+1)%l;o.push(b,b+l,M+l,b,M+l,M)}let u=v=>{let g=e.length/3,b=[jt(v),bt(v)];for(let[M,S,E]of[[0,0,.46],[.15,.1,.56],[.15,-.1,.56],[.31,0,.5]])e.push(b[0]*M-b[1]*S,E,b[1]*M+b[0]*S),i.push(0,127,0,0),r.push(b[0]*90,60,b[1]*90,0),s.push(88,190,60,255),n.push(0,0,0,200);o.push(g,g+1,g+2,g+2,g+1,g+3,g,g+2,g+1,g+2,g+3,g+1)};u(.4),u(2.6);let d=di({p:new Float32Array(e),n:new Int8Array(i),c:new Uint8Array(s),m:new Uint8Array(n),h:new Int8Array(r),i:new Uint16Array(o)}),p=new Yi;for(let v in d.attributes)p.setAttribute(v,d.attributes[v]);p.setIndex(d.index);let m=this.race.lem;this.la=new hi(new Float32Array((m.length+1)*4),4),m.forEach((v,g)=>this.la.array.set([v.x,v.y,v.z,1],g*4)),this.la.setUsage($s),p.setAttribute("i0",this.la);let x=fe.replace("in vec4 i0; in vec4 i1; in vec3 tint;","in vec4 i0;").replace(/if\(c\.r>\.99[\s\S]*?\+i0\.xyz;/,"float a=uTime*2.4+i0.x*.3; float cc=cos(a),ss=sin(a),tl=.35; p=vec3(p.x*cos(tl)-p.y*sin(tl),p.x*sin(tl)+p.y*cos(tl),p.z)*i0.w; n=vec3(n.x*cos(tl)-n.y*sin(tl),n.x*sin(tl)+n.y*cos(tl),n.z); h=vec3(h.x*cos(tl)-h.y*sin(tl),h.x*sin(tl)+h.y*cos(tl),h.z); p=vec3(p.x*cc+p.z*ss,p.y+sin(uTime*2.6+i0.x+i0.z)*.10,-p.x*ss+p.z*cc)+i0.xyz;").replace(/float hop=max[\s\S]*?;\s*/,"").replace(/float sw=sin[\s\S]*?cc=cos\(i1\.x\),ss=sin\(i1\.x\);/,""),f=this.cm.mat(x,Ve,{defs:{INST:1}}),y=this.cm.mat(x,ds,{defs:{INST:1,HULL:1},side:he});for(let v of[f,y]){let g=new At(p,v);g.frustumCulled=!1,g.renderOrder=v===y?1:0,this.sc.add(g),(this.lmesh=this.lmesh||[]).push(g)}}portraits(t){let e=this.r,i=128,s=new li(i,i,{samples:4}),n=new He(26,1,.1,20),r=[],o=this.sc.children.map(u=>u.visible),l=new Gt(0,0,0),h=this.cm.U.uShM0.value.clone(),c=this.cm.U.uShM1.value.clone();this.cm.U.uShM0.value.makeTranslation(9,9,9),this.cm.U.uShM1.value.makeTranslation(9,9,9),this.cm.U.uRes.value.set(i,i),this.sc.children.forEach(u=>u.visible=!1);for(let u of $e){let d=this.rv[u];d.mesh.visible=d.hull.visible=!0,d.pose(this.still(0,0,0,-.35),.001);let p=u==="rabbit"?1.55:u==="penguin"?1.5:1.38,m=u==="rabbit"?3.4:3;n.position.set(-.55,p+.15,m),n.lookAt(0,p,0),n.updateMatrixWorld(),this.cm.U.uCam.value.copy(n.position),e.setRenderTarget(s),e.setClearColor(l,0),e.clear(),e.render(this.sc,n);let x=new Uint8Array(i*i*4);e.readRenderTargetPixels(s,0,0,i,i,x);let f=t(i,i),y=f.getContext("2d"),v=y.createImageData(i,i);for(let g=0;g<i;g++)v.data.set(x.subarray((i-1-g)*i*4,(i-g)*i*4),g*i*4);y.putImageData(v,0,0),r.push(f),d.mesh.visible=d.hull.visible=!1}this.sc.children.forEach((u,d)=>u.visible=o[d]),this.cm.U.uShM0.value.copy(h),this.cm.U.uShM1.value.copy(c),e.setRenderTarget(null),s.dispose(),this.hud.faces(r)}juice(){let t=[],e=[],i=[],s=[],n=[],o=u=>.94+.17*bt(u*3+1)+.11*bt(u*5+2)+.1*bt(u*8+.6)*(.6+.4*bt(u+2)),l=(u,d,p,m=0,x=0,f=1)=>{let y=t.length/3;t.push(m,d,x),e.push(0,127,0,0),i.push(...p,255),s.push(0,0,0,235);for(let v=0;v<56;v++){let g=v/56*2*Ai;t.push(m+bt(g)*o(g)*u,d,x+jt(g)*o(g)*u*f),e.push(0,127,0,0),i.push(...p,255),s.push(0,0,0,235)}for(let v=0;v<56;v++)n.push(y,y+1+v,y+1+(v+1)%56)};for(let[u,d,p]of[[.35,1.28,.17],[1.5,1.36,.11],[2.35,1.22,.2],[3.7,1.38,.13],[4.55,1.2,.1],[5.5,1.4,.18]]){let m=bt(u)*d,x=jt(u)*d;l(p+.045,.02,[196,112,24],m,x),l(p,.04,[255,200,34],m,x),l(p*.36,.06,[255,250,214],m-p*.25,x-p*.25,.7)}l(1.045,.02,[196,112,24]),l(.99,.03,[243,170,28]),l(.93,.04,[255,208,44],-.025,-.05),l(.55,.06,[255,231,108],-.16,-.14),l(.17,.08,[255,252,224],-.4,-.3,.6),l(.09,.08,[255,252,224],-.1,-.52,.7);let h=di({p:new Float32Array(t),n:new Int8Array(e),c:new Uint8Array(i),m:new Uint8Array(s),h:new Int8Array(e),i:new Uint16Array(n)}),c=this.cm.mat(fe,Ve);c.polygonOffset=!0,c.polygonOffsetFactor=-2,c.polygonOffsetUnits=-6,this.jm=[0,1,2,3,4,5].map(()=>{let u=new At(h,c);return u.visible=!1,u.frustumCulled=!1,this.sc.add(u),u}),this.up=new k(0,1,0),this.jn=new k;{let u=new ur(1,20);u.rotateX(-Ai/2),this.bl=[0,1,2,3,4,5].map(()=>{let d=new At(u,this.cm.mat("precision highp float; uniform mat4 projectionMatrix, modelViewMatrix; in vec3 position; out vec2 vQ; void main(){ vQ=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z-=.0010*gl_Position.w; }","precision highp float; in vec2 vQ; uniform vec4 uC; out vec4 o; void main(){ float r=length(vQ)+.05*sin(atan(vQ.y,vQ.x)*7.); float w=fwidth(r)+.004; float a=.5*(1.-smoothstep(.93-w,.93+w,r))+.5*(1.-smoothstep(.56-w,.56+w,r)); o=vec4(uC.rgb,a*uC.a); }",{transparent:!0,depthWrite:!1,uni:{uC:{value:new se(1,1,1,0)}}}));return d.visible=!1,d.frustumCulled=!1,d.renderOrder=4,this.sc.add(d),d}),this.ash=[0,1,2,3,4,5].map(()=>{let d=new At(u,this.cm.mat("precision highp float; uniform mat4 projectionMatrix, modelViewMatrix; in vec3 position; out vec2 vQ; void main(){ vQ=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z-=.0012*gl_Position.w; }","precision highp float; in vec2 vQ; uniform float uA; out vec4 o; void main(){ float r=length(vQ); o=vec4(.24,.16,.33,smoothstep(1.,.62,r)*uA); }",{transparent:!0,depthWrite:!1,uni:{uA:{value:.5}}}));return d.visible=!1,d.frustumCulled=!1,d.renderOrder=4,this.sc.add(d),d})}}still(t,e,i,s){return{x:t,y:e,z:i,yaw:s,nx:0,ny:1,nz:0,speed:0,steer:0,drift:0,lat:0,acc:0,vy:0,air:!1,boost:!1}}title(){this.mode="title",this.tt=0,this.cup=null,this.newRace(),this.race.grid();let t=this.track.ds,e=this.trk.title,i=this.W<this.H?[[0,0],[-4.6,1.35],[-6.6,-1.45],[-9.4,1.4],[-11.8,-1.35],[-14.6,.15]].map(([s,n])=>[(this.trk.tup||e[0][0])+s,e[0][1]*.25+n]):e;this.tUp=this.W<this.H,i.forEach((s,n)=>{let r=this.race.karts[n];r.reset(s[0]*t,s[1]),r.h+=[-.1,.16,-.12,.05,.2,-.1][n]}),this.world.setLamps(-1),this.btn={},this.c.snap=!0}newRace(){let t=[this.pick,...$e.filter(i=>i!==this.pick)],e=Xp(this.trk,this.book,{laps:this.laps,rank:this.cup?.rank,kind:this.mode==="title"||this.cup?"race":this.kind||"race",id:this.tid});if(this.stg=e.stage,this.race=new Lr(this.track,t,e),this.cup){let i=this.cup;if(i.rank=this.race.rank.slice(),i.i===1&&!i.sw){i.sw=!0;let s=pu(ft()*4),n=i.rank,r=n.indexOf(s),o=n.indexOf(s+1);n[r]=s+1,n[o]=s,this.race=new Lr(this.track,t,{...e,rank:n})}}this.la&&(this.race.lem.forEach((i,s)=>this.la.array.set([i.x,i.y,i.z,1],s*4)),this.la.array.fill(0,this.race.lem.length*4))}dress(){for(let t of $e)this.rv[t].paint(t===this.pick?this.book.paint:"own")}choose(){this.mode="pick",this.tt=0,this.btn={},this.spin=-.9,this.world.setLamps(-1)}tracks(){this.mode="tracks",this.tt=0,this.btn={}}setPick(t){t!==this.pick&&(this.pick=this.book.key=t,this.dress(),this.pop=1,this.sound("hop"),this.keep?.())}setPaint(t){!ps(this.book,t)||this.book.paint===t||(this.book.paint=t,this.dress(),this.pop=1,this.sound("tier",0),this.keep?.())}table(){let t=[],e=[],i=[],s=[],n=[],o=(y,v,g,b,M)=>{let S=t.length/3;for(let E=0;E<96;E++){let _=E>>1,w=(_+(E&1))/48*2*Ai;t.push(bt(w)*y,v,jt(w)*y),e.push(bt(w)*b*127,M*127,jt(w)*b*127,0);let T=typeof g=="function"?g(_):g;i.push(...T,255),s.push(0,0,0,235)}return S},l=(y,v)=>{for(let g=0;g<96;g+=2)n.push(y+g,y+g+1,v+g+1,y+g,v+g+1,v+g)},h=[255,246,226],c=[240,72,78],u=[24,178,174],d=y=>pu(y/4)%2?h:c;l(o(1.95,0,d,1,0),o(1.95,.26,d,1,0)),l(o(1.95,.26,h,0,1),o(1.68,.3,h,0,1)),l(o(1.68,.3,u,0,1),o(1.56,.3,u,0,1));let p=o(1.56,.3,h,0,1),m=t.length/3;t.push(0,.3,0),e.push(0,127,0,0),i.push(...h,255),s.push(0,0,0,235);for(let y=0;y<96;y+=2)n.push(p+y,p+y+1,m);let x=di({p:new Float32Array(t),n:new Int8Array(e),c:new Uint8Array(i),m:new Uint8Array(s),h:new Int8Array(e),i:new Uint16Array(n)});this.tab=[this.cm.mat(fe,Ve),this.cm.mat(fe,ds,{defs:{HULL:1},side:he})].map((y,v)=>{let g=new At(x,y);return g.visible=!1,g.renderOrder=v,this.sc.add(g),g});let f=new At(x,this.cm.mat(en,sn,{side:ne,colorWrite:!1}));f.visible=!1,this.dynSh.add(f),this.tab.push(f)}danger(){let t=this.race,e=t.player,i=this.time;if(!e||e.done||e.lemons<=5||e.ram>0||e.air||e.fallT>0||e.wave||e.wind||e.knockCd>t.t)return this.dodge=null,null;if(this.dodge&&i-this.dodge.t<.7)return this.dodge;this.dodge=null;let s=1.7;for(let n of t.karts){if(n===e||n.out||n.done||n.air||n.fallT>0)continue;let r=n.dist-e.dist,o=(r<0?1:-1)*(n.spd-e.spd),l=e.r.d-n.r.d;if(zi(r)>24||zi(l)>2.3||o<2)continue;let h=_e(0,zi(r)-1.6)/o;if(h<s){s=h;let c=this.warn,u=e.r.d>3?-1:e.r.d<-3?1:c&&c.k===n&&i-c.t<2?c.r:l>=0?1:-1;this.warn={k:n,r:u,t:i},this.dodge={t:i,s:(this.names[n.key]||"A kart")+(r<0?" behind: ":" ahead: ")+(u>0?"dodge left":"dodge right"),bad:1}}}return this.dodge}meter(t){let e=this.race,i=e.player;if(this.mode!=="race"||e.state!=="run"||i.done||!(t>0)){this.pm=null;return}let s=(i.dist-(this.pd??i.dist))/t;this.pd=i.dist,i.boost<=0&&!i.air&&e.t>4&&s>5&&s<60&&(this.vr=this.vr?this.vr+(s-this.vr)*ii(1,t/3):s);let n=this.pm;n&&(n.t+=t,(i.boost<=0&&n.t>.4||n.t>n.T*1.4)&&this.tally(i))}tally(t){let e=this.pm;if(e){let i=this.vr?(t.dist-e.d)/this.vr-e.t:0;this.pm=null,i>=.3&&!e.w&&(this.say={t:this.time,s:(e.n>1?"Ten":"Five")+(e.cut?" at the short cut won ":e.g?" in the wind won ":" lemons won ")+i.toFixed(1)+" s"})}}begin(){this.mode="race",this.tt=0,this.btn={},this.cup&&(this.kind="race"),this.newRace(),this.koMsg=null,this.koTick=9,this.won=null,this.dinged=0,this.cupWon=!1,this.dayWon=!1,this.bends=0,this.say=this.pm=null,this.vr=0,this.hintN={},this.rs={got:0,sparks:0,lem:0,sling:0,cut:0},this.ghost.begin(),this.race.grid(this.W<this.H?1.5:2.6),this.race.start(),this.hint=9,this.conf2=!1,this.c.snap=!0,this.intro=0,this.lastN=9,this.newBest=!1,this.fx.sa.fill(0),this.fx.skd=!0,this.sound("count0")}event(t,e){let i=this.race.player,s=t===i,n=this.rv[t.key],r=this.fx,o=s||Ua(t.x-this.cam.position.x,t.z-this.cam.position.z)<38,[l,h,c]=e;if(this.rules.event(t,e,s,o),l==="go"&&s&&(this.hud.toast("go",1.55,.6),this.world.setLamps(9),this.sound("go")),l==="hop"&&(n.s.y.kick(1.1),s&&this.sound("hop")),l==="tier"&&s){h===2&&this.rs.sparks++,this.sound("tier",h),this.buzz(12);let u=n.wp[t.dDir>0?3:2];for(let d of[2,3])r.burst(n.wp[d].x,n.wp[d].y+.15,n.wp[d].z,9,On[h],5,.26)}if(l==="boost"&&s&&c==="fizz"&&(this.tally(i),this.pm={d:i.dist,t:0,n:e[3],T:i.boost,w:!!i.wave,g:e[4]&&this.trk.rule.kind==="wind"}),l==="boost"&&o){for(let u of n.pipe)r.burst(u.x,u.y,u.z,5,On[h+1]||On[2],4,.17,t.vx*.8,t.vz*.8);if(s){if(this.c.k=_e(this.c.k,[.6,.85,1.15][h]),this.lines=1,this.sound("boost",h),this.buzz(30),c==="drift"&&((h>0||(this.paid|0)<3)&&this.hud.toast("t"+(h+1),1,.7),this.paid=(this.paid|0)+1,this.drifted=!0),c==="fizz"){let u=e[3]||1;this.hud.toast(u>=2?"mega":e[4]?"fizzg":"fizz",u>1||e[4]?1.15:1.05,u>1||e[4]?.9:.6),u>1&&(this.megaSeen=(this.megaSeen|0)+1),u>1&&(this.c.k=1.5,this.buzz(60),this.saved=(this.saved|0)+1),this.fizzed=(this.fizzed|0)+1}c==="start"&&this.hud.toast("rocket",1,.9),c==="sling"&&(this.hud.toast("sling",.9,.8),this.rs.sling++)}}if(l==="land"&&o&&(n.land(h),h>2.2)){s&&r.ring(t.x,t.y+.35,t.z,.9,.24,[1,1,.95],t.vx,t.vz);let u=s?13:6;for(let d=0;d<u;d++){let p=d/u*6.28;r.puff(t.x+jt(p)*.8,t.y+.15,t.z+bt(p)*.8,jt(p)*4.2+t.vx*.8,.5,bt(p)*4.2+t.vz*.8,.2,.36,mu[this.sf(t)])}s&&(this.c.sh=_e(this.c.sh,.38),this.c.dip=.34,this.sound("land",h),this.buzz(20))}if(l==="drop"&&s&&h>=3&&!i.done&&this.race.state==="run"&&(this.say={t:this.time,s:(e[2]==="wall"?"The wall took ":e[2]==="juice"?"Spilled juice took ":e[2]==="fall"?"The fall took ":(this.names[e[2]]||"A knock")+" took ")+h+" lemons",bad:1}),l==="jump"&&s&&this.sound("jump"),l==="hit"&&o){let u=ii(14,h*1.6),d=t.x+this.cl(t).x*c*.85,p=t.z+this.cl(t).z*c*.85;r.burst(d,t.y+.45,p,u,[1,.86,.35],6,.2),n.bump(c*h*.16),s&&(this.c.sh=_e(this.c.sh,ii(.48,h*.05)),this.sound("hit",h),this.buzz(h>7?40:15),h>16&&(this.slow=.12))}if(l==="scrape"&&o&&ft()<.35&&(r.star(t.x+this.cl(t).x*c*.85,t.y+.3,t.z+this.cl(t).z*c*.85,-this.cl(t).x*c*2,2.5,-this.cl(t).z*c*2,.14,.3,[1,.86,.35]),s&&this.sound("scrape")),l==="bump"&&o&&(n.bump(-c*ii(3,h)*.5),s&&(this.c.sh=_e(this.c.sh,ii(.22,.04+h*.06)),this.sound("bump"),this.buzz(12)),h>1.5&&r.burst((t.x+e[3].x)/2,t.y+.6,(t.z+e[3].z)/2,5,[1,1,.9],4,.2)),l==="lift"&&o&&(r.ring(t.x,t.y+.4,t.z,1.1,.3,[1,.95,.7],0,0),s&&this.sound("hop")),l==="back"&&s&&this.sound("land",3),l==="cut"&&s&&(this.pm&&(this.pm.cut=1,this.pm.T=this.pm.t+i.boost),this.hud.toast("cut",1.1,1),this.sound("up"),this.buzz(20),this.rs.cut=(this.rs.cut|0)+1),l==="mud"&&o){let u=h==="puddle",d=u?[.72,.95,1]:h==="pool"?[.45,.95,.9]:h==="sand"?[1,.88,.62]:[.62,.42,.3];for(let p=0;p<(s?12:5);p++){let m=ft()*6.28;r.add({x:t.x,y:t.y+.1,z:t.z,vx:jt(m)*2.5*ft()+t.vx*.4,vy:3+ft()*4,vz:bt(m)*2.5*ft()+t.vz*.4,g:16,s:.22,s1:.08,l:.6,c:d,sh:0})}s&&(this.sound(u||h==="pool"?"splash":"bump"),this.c.dip=.12,e[2]&&!i.done&&this.softSaid!==this.race&&(this.softSaid=this.race,this.say={t:this.time,s:"Too soft: bring ten lemons",bad:1}))}if(l==="drop"){if(o)for(let u=0;u<h*3;u++){let d=ft()*6.28;r.add({x:t.x,y:t.y+.5,z:t.z,vx:jt(d)*4*ft()+t.vx*.5,vy:5+ft()*4,vz:bt(d)*4*ft()+t.vz*.5,g:18,s:.34,s1:.12,l:.8,c:[1,.85,.15],sh:0})}s&&(this.dropAt=this.time,this.dropN=h,this.sound("bump",4))}if(l==="lemon"&&(o&&r.burst(h.x,h.y+.2,h.z,s?8:4,[1,.85,.15],3.6,.2),s&&(this.lemPop=1,this.rs.lem++,this.sound("lemon",t.lemons%5))),l==="big"&&(o&&r.burst(h.x,h.y,h.z,s?22:8,[1,.85,.15],6,.3),s&&(this.lemPop=1.6,this.hud.toast("bigl",1,1.1),this.sound("tier",2),this.sound("lemon",4),this.buzz(20))),(l==="spill"||l==="slip")&&o){let u=l==="slip"?t:h;for(let d=0;d<(s||l==="slip"?16:9);d++){let p=ft()*6.28;r.add({x:u.x,y:u.y+.15,z:u.z,vx:jt(p)*3.4*ft()+t.vx*.3,vy:3+ft()*4.5,vz:bt(p)*3.4*ft()+t.vz*.3,g:16,s:.24,s1:.08,l:.65,c:[1,.84,.15],sh:0})}l==="spill"&&s&&(this.sound("splash"),this.spilt=(this.spilt|0)+1)}if(l==="soak"&&s&&!i.done&&(this.rs.got++,this.hud.toast("soak",.8,1.1,h)),l==="ram"&&s&&!i.done&&(this.rs.got++,this.hud.toast("gotcha",1,.9),this.sound("up"),this.buzz(15)),l==="slip"&&(s?(this.hud.toast("slip",1,.9),this.c.sh=_e(this.c.sh,.42),this.sound("splash"),this.buzz(30)):h.by===i&&!i.done&&(this.rs.got++,this.hud.toast("gotcha",1,.9),this.sound("up"),this.buzz(15))),l==="splash"){for(let u=0;u<26;u++){let d=ft()*6.28;r.add({x:t.x,y:(this.trk.wy||0)+.2,z:t.z,vx:jt(d)*3*ft(),vy:7+ft()*7,vz:bt(d)*3*ft(),g:16,s:.35,s1:.12,l:.9,c:[.85,.98,1],sh:0})}s&&!t.out&&(this.sound("splash"),this.hud.toast("splash",1.1,1.1))}if(l==="lap"&&s&&h===this.race.laps&&(this.hud.toast("final",1.25,1.6),this.sound("final")),l==="out"){if(o||s){r.ring(t.x,t.y+.5,t.z,1.6,.4,[1,.5,.45],0,0);for(let u=0;u<18;u++){let d=ft()*6.28;r.puff(t.x+jt(d)*.6,t.y+.4,t.z+bt(d)*.6,jt(d)*3,1+ft()*2,bt(d)*3,.26,.5,[.97,.95,.97])}}this.koMsg={key:t.key,t:this.time,n:h-1},s?(this.hud.toast("out",1.3,1.6),this.sound("down"),this.sound("hit",6),this.buzz(60),this.endT=0,this.won=eu(this.book,this.tid,h),this.newBest=!1,this.keep?.()):(this.sound("up"),this.buzz(15))}if(l==="finish"&&s&&this.race.ko)this.hud.toast("fin",1.7,1.9),this.sound("finish",t.place),r.confetti(t.x+t.vx*.4,t.y+2,t.z+t.vz*.4,70),this.endT=0,this.won=eu(this.book,this.tid,t.place),this.newBest=!1,this.keep?.();else if(l==="finish"&&s){this.hud.toast("fin",1.7,1.9),this.sound("finish",t.place),r.confetti(t.x+t.vx*.4,t.y+2,t.z+t.vz*.4,70),this.endT=0,this.won=$p(this.book,this.tid,t.place,t.finT);{let u=this.race.finish[t.place-2];u&&u!==t&&u.finT>0&&(this.won.gap=[this.names[u.key],_e(.1,t.finT-u.finT)]),this.won.gap&&t.lemons>=5&&this.stg>=1&&(this.won.left=t.lemons)}{let u=kn(this.dn);u&&this.book.dn!==this.dn&&Zp(u,this.tid,this.pick,t.place,this.rs)&&(Jp(this.book,this.dn),this.dayWon=!0)}this.best=Zi(this.book)[this.tid],this.newBest=this.won.best,this.won.best&&this.ghost.keep(t.finT),this.onBest?.(this.tid,this.best),this.keep?.()}}lobby(){return this.mode==="pick"||this.mode==="tracks"||this.mode==="cup"}live(){return this.mode==="race"||this.mode==="results"||this.mode==="pause"}results(){this.mode="results",this.tt=0,this.btn={},this.sound("results");{let t=this.race,e=t.laps*t.T.L,i=0;for(let s of t.order){if(s.out)continue;if(s.done){i=s.finT;continue}let n=_e(10,(s.dist+20)/_e(1,t.t));s.estT=i=_e(i+.3,t.t+_e(0,e-s.dist)/n)}}if(this.cup){let t=this.race,e=[...t.finish,...t.order.filter(i=>!i.done)].map(i=>i.key);this.cupOrd=e,this.cupT=ef(this.cup,e),this.cup.i>=xe.length&&this.cupT[0]===this.pick&&(this.cupWon=!this.book.cups,this.book.cups++,this.book.cw[Me(this.book).id]++,this.keep?.())}}cl(t){return{x:jt(t.h),z:-bt(t.h)}}sf(t){return t.lift>.15?5:pu(this.track.g(t.r.i,8)+.5)}step(t){if(this.time+=t,this.tt+=t,this.mode==="pause")return;let e=this.race,i=e.player,s=this.world,n=t;if(this.slow<1&&(n=t*this.slow,this.slow=ii(1,this.slow+t*6)),this.live()){let r=_e(1,Math.ceil(n/.0085)),o=i.place;for(let l=0;l<r;l++)e.step(n/r,s.pads,this.auto);if(e.state==="count"){let l=Math.ceil(-e.t);l<=3&&l!==this.lastN&&(this.lastN=l,s.setLamps(4-l),this.sound("count"))}if(e.ko&&e.koLeft!=null&&e.state==="run"){let l=Math.ceil(e.koLeft);l<=3&&l>=1&&l!==this.koTick&&this.sound("count"),this.koTick=l}for(let l of e.karts){for(let h of l.ev)this.event(l,h);l.ev.length=0}if(i.place!==o&&(this.placePop=1,e.state==="run"&&e.t>1&&this.sound(i.place<o?"up":"down")),this.hint>0&&e.state==="run"&&(this.hint-=t*(i.dDir?3:1)),i.done||(this.vspin=0),i.done){this.endT+=t;{let l=at((this.endT-.7)/1.05),h=l*l*(3-2*l),c=zs(this.c.yaw+Ai-.55-i.h),u=this.spinS=l<=0?c>0?1:-1:this.spinS||1;if(this.vspin=(c+(c*u<0?u*2*Ai:0))*h,l>0&&l<1&&this.lastQ===0&&this.sound("skid"),this.lastQ=l>0&&l<1?1:0,this.lastQ)for(let d of[2,3]){let p=this.rv[i.key].wp[d];this.fx.puff(p.x,p.y+.12,p.z,(ft()-.5)*2,.6+ft(),(ft()-.5)*2,.18+ft()*.1,.45,[.97,.95,.97])}}if(this.endT>1.75&&!this.conf2&&i.place<=3&&!i.out){this.conf2=!0;for(let l of[-1,1])this.fx.confetti(i.x+l*1.6,i.y+1.2,i.z,60);this.sound("boost",2)}this.endT>3&&this.mode==="race"&&this.results()}}this.meter(n),this.mode==="race"&&this.race.state==="run"?this.danger():this.dodge=null,this.hud.tick(t),this.pose(n),this.rules.update(n),this.camera(t),this.ghost.step(n),this.effects(n),this.fx.step(n),s.update(t,this.time,this.cam),this.race.lem.forEach((r,o)=>{let l=this.la.array,h=r.t>0?0:1;l[o*4+3]+=(h-l[o*4+3])*ii(1,t*(h?5:26))});{let r=this.la.array,o=this.race.lem.length*4,l=this.live()&&!i.done?e.bigFor(i):null;if(l&&(r[o]=l.x,r[o+1]=l.y+.45,r[o+2]=l.z,ft()<t*7)){let h=ft()*6.28;this.fx.star(l.x+jt(h)*1.5,l.y+.3+ft()*1.2,l.z+bt(h)*1.5,jt(h)*.6,1.2,bt(h)*.6,.13,.5,[1,.97,.7],1)}r[o+3]+=((l?3.1:0)-r[o+3])*ii(1,t*(l?4:22)),l&&(this.bp=(this.bp||0)+t)>.75&&Ua(l.x-this.cam.position.x,l.z-this.cam.position.z)<95&&(this.bp=0,this.fx.ring(l.x,l.y-.2,l.z,2.1,.6,[1,.93,.45]))}this.la.needsUpdate=!0,this.jm.forEach((r,o)=>{let l=e.slicks[o];if(r.visible=!!l&&this.live(),r.visible){let h=ii(1,(l.T-l.t)*5);r.position.set(l.x,l.y+.02,l.z),r.quaternion.setFromUnitVectors(this.up,this.jn.set(l.nx,l.ny,l.nz)),r.rotateY(l.id*1.7),r.scale.setScalar(1.3*(h+.35*bt(h*Ai))*at(l.t/.4)*(1+.03*bt(this.time*5+l.id)))}})}pose(t){for(let e of this.lmesh)e.visible=!this.lobby();if(this.lobby()){this.spin+=t*(this.drag?0:.55),this.pop=_e(0,(this.pop||0)-t*2.6);let e=this.stage();for(let i of $e){let s=this.rv[i],n=this.mode!=="tracks"&&i===(this.mode==="cup"?this.cupT[0]:this.pick);if(s.show(n),n){s.flash.w=0;let r=this.still(e.x,e.y+.3+zi(bt(this.pop*Ai))*.35,e.z,e.h+this.spin);r.cheer=this.pop>.1||this.mode==="cup",r.look=bt(this.time*.9)*.3,s.pose(r,t),s.lod(!0)}}for(let i of this.tab)i.visible=this.mode!=="tracks",i.position.set(e.x,e.y,e.z),i.rotation.y=e.h+this.spin;return}for(let e of this.tab)e.visible=!1;for(let e of this.race.karts){let i=this.rv[e.key];if(e.out&&e!==this.race.player){i.show(!1);continue}let s=e.hop>0?bt(at(e.hop/.16)*Ai)*.16:0;i.pose({x:e.x,y:e.y+s,z:e.z,yaw:e.h+(e===this.race.player&&e.done&&this.vspin||0)+(e.slip>0?bt(e.slip*24)*.34*at(e.slip*1.6):0),nx:e.nx,ny:e.ny,nz:e.nz,speed:this.mode==="title"||this.race.state==="count"?0:e.spd,steer:e.steer,drift:e.dr*(1+.42*e.steer*Mf(e.dr)),lat:e.lat,acc:e.acc,vy:e.vy,air:e.air,boost:e.boost>0,charge:e.dDir?e.tier+1:0,cheer:e.done&&!e.out&&e.place<=3&&(e!==this.race.player||this.endT>1.65),fly:e===this.race.player&&e.airT>.12&&e.airT<.62,rev:this.race.state==="count"&&this.mode==="race"?1:0,squat:this.race.state==="run"&&this.race.t<.75?1-this.race.t/.75:0,look:this.mode==="title"?bt(this.time*.9+e.idx*2)*.35:0},t);{let n=this.cam.position,r=this.race.player,o=_e(1,(r.x-n.x)*bt(this.c.yaw)+(r.z-n.z)*jt(this.c.yaw)),l=(e.x-n.x)*bt(this.c.yaw)+(e.z-n.z)*jt(this.c.yaw),h=zi((e.x-n.x)*jt(this.c.yaw)-(e.z-n.z)*bt(this.c.yaw)),c=zi((r.x-n.x)*jt(this.c.yaw)-(r.z-n.z)*bt(this.c.yaw)),u=(i.hid?.28:0)+(r.air?.5:0)+(this.W<this.H?.15:0),d=this.mode!=="title"&&this.race.state!=="count"&&e!==r&&!r.done&&!((this.c.gq||0)>.5)&&l>-1.4-u&&l<o-1.05+u&&h-1-u<(c+.95)*_e(l,.9)/o;i.hid=d,i.fade(at(i.flash.w+(d?t*7:-t*5))),i.cast.visible=!0}i.lod(e===this.race.player||Ua(e.x-this.cam.position.x,e.z-this.cam.position.z)<(this.W<this.H?15:24))}}stage(){let t=this.trk.title[0],e=this.world.tr(Math.round((this.tUp&&this.trk.tup||t[0])/this.track.ds)),i=0;return{x:e.x+e.tz*i,y:e.y+.02,z:e.z-e.tx*i,h:fu(e.tx,e.tz)}}effects(t){let e=this.fx,i=this.cam.position,s=this.live(),r=(this.acc=(this.acc||0)+t)>1/60;if(r&&(this.acc=0),this.race.karts.forEach((o,l)=>{let h=this.ash[l];if(!h)return;let c=o.r,u=!this.lobby()&&o.air&&c&&c.y!=null&&!o.out&&!(o.fallT>0)&&(c.gap||o.y-c.y>.12);if(h.visible=!!u,u){let d=o.x,p=o.z,m=c.y;if(c.gap){let y=c.i0;for(let g=0;g<70&&this.world.tr(y).gap;g++)y++;let v=this.world.tr(y+2);d=v.x+v.tz*c.d,p=v.z-v.tx*c.d,m=v.y-c.d*Math.tan(v.bank)}let x=_e(0,o.y-m),f=1.05+ii(x,5)*.09;h.position.set(d,m+.06,p),h.scale.set(f*1.15,1,f*1.15),h.rotation.y=o.h,h.material.uniforms.uA.value=.62*at(1.15-x/6,.35,1)}}),this.race.karts.forEach((o,l)=>{let h=this.bl[l];if(!h)return;let c=o.r,u=!this.lobby()&&o.boost>0&&!o.air&&!o.out&&!o.fallT&&c&&c.y!=null;if(h.visible=!!u,u){let d=On[(o.bT??0)+1],p=ii(1,o.boost*4)*(.85+.15*bt(this.time*38+l));h.position.set(o.x-bt(o.h)*1,o.y+.05,o.z-jt(o.h)*1),h.rotation.y=o.h,h.scale.set(1.02,1,.95*(.9+.1*bt(this.time*31+l))),h.material.uniforms.uC.value.set(d[0]*.5+.5,d[1]*.5+.5,d[2]*.5+.45,.62*p)}}),this.lobby()||this.race.karts.forEach((o,l)=>{if(o.out&&o!==this.race.player)return;let h=this.rv[o.key],c=Ua(o.x-i.x,o.z-i.z);if(c>70)return;let u=[bt(o.h),jt(o.h)],d=this.cl(o),p=this.sf(o),m=!o.air&&o.spd>8&&zi(o.dr)>.52&&zi(o.r.d)<o.r.hw-.1;for(let x=0;x<2;x++){let f=h.wp[2+x];e.skid(l*2+x,f.x,o.air?o.y:f.y,f.z,d.x,d.z,m&&!o.air,this.W<this.H?.08:.125,(o===this.race.player?1:.5)*(p===3?.5:1)*(this.W<this.H?.55:1))}if(o.boost>0&&!o.fallT){let x=o.bT??0,f=1+.25*bt(this.time*84+l),y=(.7+ft()*.22)*f*(1+x*.16)*ii(1,o.boost*4)*(o===this.race.player?1+this.c.k*.42:1),v=h.base.elements;if(h.hid)return;for(let g=0;g<2;g++){let b=h.pipe[g],M=g?-1:1,S=-v[8]*.86+v[0]*M*.42,E=-v[9]*.86+.3,_=-v[10]*.86+v[2]*M*.34,w=On[x+1],T=[1,ii(1,w[1]*.5+.5),w[2]*.35+.12];e.flame(b.x,b.y,b.z,S,E,_,1.05+x*.12,y*1.12,w),g===0&&r&&e.glow(o.x-u[0]*.9,o.y+.18,o.z-u[1]*.9,1.15,.1,w,.42,o.vx,o.vz),r&&e.star(b.x+S*y,b.y+E*y,b.z+_*y,o.vx*.4+S*5+(ft()-.5)*3,1+ft()*2,o.vz*.4+_*5+(ft()-.5)*3,.1+ft()*.08,.28,w,2)}}if(!(!s||!r)){if(zi(o.dr)>.4&&!o.air&&o.dDir){let x=o.tint,f=On[x],y=o===this.race.player||c<30;for(let v of[2,3]){let g=h.wp[v],b=(v===2?1:-1)*o.dDir<0;ft()<(b?.8:.16)&&e.puff(g.x-u[0]*.35+(ft()-.5)*.2,g.y+.12,g.z-u[1]*.35+(ft()-.5)*.2,o.vx*.25+d.x*o.dDir*-1.6+(ft()-.5),.7+ft()*.8,o.vz*.25+d.z*o.dDir*-1.6+(ft()-.5),.17+ft()*.1+(b?.05:0),.4+ft()*.16,mu[p]),!x&&y&&ft()<.5&&e.star(g.x-u[0]*.3,g.y+.1,g.z-u[1]*.3,o.vx*.45-u[0]*2+(ft()-.5)*3-d.x*o.dDir*2,1.6+ft()*2,o.vz*.45-u[1]*2+(ft()-.5)*3-d.z*o.dDir*2,.09+ft()*.05,.22,[1,.9,.55]),x&&y&&(e.flame(g.x-u[0]*.3,g.y+.1,g.z-u[1]*.3,-u[0]*.75-d.x*o.dDir*.55,.55,-u[1]*.75-d.z*o.dDir*.55,.9+.25*x,(.34+ft()*.38)*(1+.34*x),f),ft()<.4+.2*x&&e.star(g.x-u[0]*.35,g.y+.12,g.z-u[1]*.35,o.vx*.45-u[0]*3+(ft()-.5)*4-d.x*o.dDir*3,2.4+ft()*3,o.vz*.45-u[1]*3+(ft()-.5)*4-d.z*o.dDir*3,.11+.03*x+ft()*.1,.3+ft()*.25,f))}}else if(this.race.state==="run"&&this.race.t<.55||this.race.state==="count"&&this.race.t>-2.8&&ft()<.1)for(let x of[2,3]){let f=h.wp[x];ft()<.7&&e.puff(f.x-u[0]*.35,f.y+.12,f.z-u[1]*.35,-u[0]*(1.5+ft()*2)+(ft()-.5)*1.5,.6+ft()*.8,-u[1]*(1.5+ft()*2)+(ft()-.5)*1.5,.18+ft()*.12,.5+ft()*.2,[.97,.95,.97])}else if(!o.air&&o.spd>14&&ft()<(p===3?.5:.16)){let x=h.wp[2+(ft()<.5?0:1)];e.puff(x.x,x.y+.1,x.z,o.vx*.12,.6+ft()*.5,o.vz*.12,.12+ft()*.08,.42,mu[p])}if(o.wall>1.2&&ft()<.6&&o.r.d){let x=o.r.d>0?1:-1;e.star(o.x+d.x*x*.85,o.y+.35,o.z+d.z*x*.85,o.vx*.5-d.x*x*3,2+ft()*2,o.vz*.5-d.z*x*3,.13,.3,[1,.86,.35])}}}),r&&ft()<.1){let o=ft()*6.28,l=5+ft()*16;e.add({x:i.x+bt(this.c.yaw)*10+jt(o)*l,y:i.y+1+ft()*4,z:i.z+jt(this.c.yaw)*10+bt(o)*l,vx:1.4,vy:-.5,vz:.6,s:.07,s1:.07,l:3,c:ft()<.6?[1,.36,.62]:[1,.86,.3],sh:4,r:ft()*6,vr:3})}this.lines=_e(0,this.race.player.boost>0?_e(this.lines-t*1.2,.45):this.lines-t*3,s&&this.race.player.draft>.6?.3:0)}camera(t){let e=this.race.player,i=this.c,s=this.cam,n=this.W>=this.H,r=this.cm.U;if(i.fell&&!(e.fallT>0)&&(i.snap=!0),i.fell=e.fallT>0,this.lobby()){let o=this.stage(),l=o.h-.1+(this.trk.pickA||0),h=n?6.3:8.6;s.position.set(o.x+bt(l)*h,o.y+1.55,o.z+jt(l)*h),s.up.set(0,1,0),s.lookAt(o.x,o.y+(n?1.12:1),o.z),s.fov=n?40:48,i.snap=!0,n?s.setViewOffset(this.W,this.H,this.W*.215,this.H*.05,this.W,this.H):s.setViewOffset(this.W,this.H,0,this.H*.135,this.W,this.H),e={x:o.x,y:o.y,z:o.z}}else if(this.mode==="title"){let o=this.tt;this.tUp!==!n&&this.title();let l=e.h-(n?.1:.03)+bt(o*.16)*(n?.3:.09),h=n?5.6:7.4,c=n?1.25+bt(o*.21)*.2:3.05+bt(o*.21)*.12;s.position.set(e.x+bt(l)*h,e.y+c,e.z+jt(l)*h),s.up.set(0,1,0);let u=n?1.2:3.4;s.lookAt(e.x-bt(e.h)*u,e.y+(n?1.55:1.05),e.z-jt(e.h)*u),s.fov=n?42:50,i.snap=!0,n?s.setViewOffset(this.W,this.H,-this.W*.2,this.H*.02,this.W,this.H):s.setViewOffset(this.W,this.H,0,this.H*.035,this.W,this.H)}else{s.view&&s.clearViewOffset();let o=this.race.state==="count"?at(1+(this.race.t+.9)/2.7):1,l=fu(e.vx,e.vz),h=e.spd>4?l+zs(e.h-l)*.42:e.h,c=fu(.64,-.5),u=e.done?c+(this.sunSide??(this.sunSide=zs(e.h-c)>0?.35:-.35)):e.fallT>0&&!i.snap?i.yt:h;e.done||(this.sunSide=void 0);let d=e.done?2.6:7.5;if(i.snap&&(i.yaw=i.yt=u,i.yv=0),e.done)i.yaw=zs(i.yaw+zs(u-i.yaw)*(1-si(-t*d))),i.yv=0,i.yt=i.yaw;else{i.yt=zs(i.yt+zs(u-i.yt)*(1-si(-t*20)));let dt=15,I=si(-dt*t),L=zs(i.yaw-i.yt),X=((i.yv||0)+dt*L)*t;i.yv=((i.yv||0)-dt*X)*I,i.yaw=zs(i.yt+(L+X)*I)}i.k=_e(0,i.k-t*1.5),i.dip=(i.dip||0)*si(-t*9);{let dt=1-si(-t*24),I=1-si(-t*34);i.snap&&(i.k1=i.k2=i.k,i.d1=i.d2=0),i.k1=(i.k1||0)+(i.k-(i.k1||0))*dt,i.k2=(i.k2||0)+(i.k1-(i.k2||0))*dt,i.d1=(i.d1||0)+(i.dip-(i.d1||0))*I,i.d2=(i.d2||0)+(i.d1-(i.d2||0))*I}let p=at((e.spd-ti.top*.62)/(ti.top*.6)),m=(n?4.25:Ze.D)+i.k2*(n?.75:.55)+p*.35,x=(n?1.8:Ze.H)-i.k2*.24;if(m+=(i.air||0)*.55,i.sa=(i.sa||0)+((e.sail>0&&!e.done?1:0)-(i.sa||0))*(1-si(-t*3)),m+=i.sa*(n?.5:1.3),x+=i.sa*(n?.1:.35),e.done){let dt=at((this.endT-1.6)/2.2);m=(n?4.9:6.6)-dt*(2-dt)*.75,x=1.5-dt*.15}let f=1-Math.pow(1-o,3),y=(1-f)*(n||this.tid!=="reef"?2.6:.9);m+=(1-f)*4,x+=(1-f)*(n||this.tid!=="reef"?2.6:-.5);let v=this.race.state==="count"||this.race.state==="grid"?1:0,g=i.gq=i.snap?v:(i.gq||0)+(v-(i.gq||0))*(1-si(-t*2.2));m+=g*(n?1.1:Ze.gD),x+=g*(n?.6:Ze.gH);let b=-(e.r.d||0)*(n?.5:.62)*g,M=(e.r.tz||0)*b,S=-(e.r.tx||0)*b;x-=i.d2*1.5-(i.air||0)*.3;let E=e.y;i.gy=i.snap?E:i.gy+(E-i.gy)*(1-si(-t*(e.air?6.5:11))),i.gy=at(i.gy,E-.55,E+.42),i.air=(i.air||0)+((e.air&&e.airT>.08?1:0)-(i.air||0))*(1-si(-t*5));let _=e.air?0:-(e.nx*bt(i.yaw)+e.nz*jt(i.yaw))/_e(.3,e.ny);i.sl=i.snap?_:xt(i.sl||0,_,1-si(-t*5));let w=i.yaw+y,T=e.x-bt(w)*m+M,A=e.z-jt(w)*m+S,R=i.gy+x-i.sl*m*.8,N=this.world.h(T,A)+.7;R<N&&(R=N),e.fallT>0&&R<this.track.wy+1.5&&(R=this.track.wy+1.5);let P=1-si(-t*22);i.snap&&(i.x=T,i.y=R,i.z=A),i.x=T,i.z=A,i.y+=(R-i.y)*P;let D=e.done?0:n?4.2:Ze.la;i.off=(i.off||0)+(e.dr*(.6+.3*e.steer*Mf(e.dr))-(i.off||0))*(1-si(-t*3.5));let U=e.x+bt(w)*D+jt(w)*i.off+M,V=e.z+jt(w)*D-bt(w)*i.off+S,Y=i.gy+(e.done?.95:n?1.22:Ze.ly)+i.sl*D*.85;i.ly=i.snap?Y:i.ly+(Y-i.ly)*(1-si(-t*12)),i.sh=_e(0,i.sh-t*1.7);let it=i.sh*i.sh,O=this.time,K=(bt(O*61)+bt(O*37+1))*.5*it*.28,J=(bt(O*53+2)+bt(O*29))*.5*it*.28,Z=e.boost>0?.012:0;s.position.set(i.x+jt(w)*K,i.y+J+bt(O*71)*Z,i.z-bt(w)*K);let W=at(e.dr*.035+(e.yr||0)*.012*at(e.spd/25),-.06,.06);s.up.set(jt(w)*W,1,-bt(w)*W),s.lookAt(U+jt(w)*K*.4,i.ly+J*.4,V-bt(w)*K*.4);let rt=(e.done?n?44:58:n?58:Ze.fov)+p*(n?8:Ze.fs)+i.k2*(n?16:Ze.fk)+i.air*4;if(e.done&&this.mode==="results"){let dt=ii(1,this.tt*1.6),I=dt*dt*(3-2*dt);n?s.setViewOffset(this.W,this.H,this.W*.085*I,-this.H*.03*I,this.W,this.H):s.setViewOffset(this.W,this.H,0,-this.H*.215*I,this.W,this.H)}i.fov=i.snap?rt:i.fov+(rt-i.fov)*(1-si(-t*9)),s.fov=i.fov,i.snap=!1}s.aspect=this.W/this.H,s.updateProjectionMatrix(),s.updateMatrixWorld(),r.uCam.value.copy(s.position),r.uKart.value.set(e.x,e.y,e.z)}lighten(){let t=this.q;this.world.thin=(this.world.thin||1)*.75,t.grass=Math.max(26,t.grass*.75),t.ink=Math.max(34,t.ink*.75),t.lod=Math.max(26,t.lod*.75),t.detail*=.7,this.cm.U.uQ.value.x=1,this.cm.U.uQ.value.y=t.grass}dispose(){let t=new Set;for(let e of[this.sc,this.dynSh,this.world.shadowScene])e.traverse(i=>{for(let s of[i.geometry,i.material])if(s&&!t.has(s)){if(t.add(s),s.uniforms)for(let n in s.uniforms){let r=s.uniforms[n].value;r&&r.isTexture&&!t.has(r)&&(t.add(r),r.dispose())}s.dispose()}});this.cm.rt0.dispose(),this.cm.rt1.dispose()}resize(t,e,i){this.W=t,this.H=e,this.pr=i,this.r.setPixelRatio(i),this.r.setSize(t,e,!1)}render(t=0){let e=this.r,i=this.cm.U,s=this.cam;i.uTime.value=this.time;{let f=this.W<this.H;i.uUp.value=f?1:0,this.world.upr&&this.world.up!==f&&(this.world.setUp(f),this.world.staticShadow(e),this.world.update(0,this.time,s))}let n=this.sc1,r=this.c,o=this.lobby()?this.stage():this.race.player,l=!this.live(),h=l?o.h:r.yaw,c=o.x+bt(h)*(l?0:9),u=o.z+jt(h)*(l?0:9),d=34/this.q.dyn,p=this._v||(this._v=new k);p.set(c,o.y,u),n.position.copy(p).addScaledVector(this.cm.sun,45),n.lookAt(p),n.updateMatrixWorld(),p.applyMatrix4(n.matrixWorldInverse);let m=p.x-Math.round(p.x/d)*d,x=p.y-Math.round(p.y/d)*d;n.left=-17+m,n.right=17+m,n.top=17+x,n.bottom=-17+x,n.updateProjectionMatrix(),i.uShM1.value.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),e.setRenderTarget(this.cm.rt1),e.clear(),e.render(this.dynSh,n),e.setRenderTarget(null),i.uRes.value.set(this.W*this.pr,this.H*this.pr),e.info.autoReset=!1,e.info.reset(),e.clear(),e.render(this.sc,s),this.stat={calls:e.info.render.calls,tris:e.info.render.triangles},this.hud.begin(this.W,this.H),this.hud.draw(this,t),this.hud.end(e)}};var Jl=class{constructor(){this.on=!0,this.ready=!1}async load(t){let e=globalThis.AudioContext||globalThis.webkitAudioContext;if(!e)return;let i=this.c=new e({latencyHint:"interactive"}),[s,n,r]=await Promise.all([t("assets/sfx.wav"),t("assets/music.mp3"),t("assets/sfx.json","json")]);this.j=r,this.sfx=await i.decodeAudioData(s),this.mus=await i.decodeAudioData(n);let o=this.master=i.createGain();o.gain.value=this.on?.9:0;let l=i.createDynamicsCompressor();l.threshold.value=-14,l.ratio.value=5,l.attack.value=.004,l.release.value=.16,o.connect(l).connect(i.destination);let h=(u,d=o)=>{let p=i.createGain();return p.gain.value=u,p.connect(d),p};this.gs=h(.85),this.gm=h(0),this.loops={};let c=(u,d)=>{let[p,m]=r.sfx[u],x=i.createBufferSource(),f=i.createBuffer(1,Math.floor(m*this.sfx.sampleRate),this.sfx.sampleRate);f.getChannelData(0).set(this.sfx.getChannelData(0).subarray(Math.floor(p*this.sfx.sampleRate),Math.floor(p*this.sfx.sampleRate)+f.length)),x.buffer=f,x.loop=!0;let y=i.createBiquadFilter();y.type="lowpass",y.frequency.value=d||2e4;let v=h(0,this.gs),g=i.createStereoPanner?i.createStereoPanner():null;return x.connect(y),g?(y.connect(g),g.connect(v)):y.connect(v),x.start(),{s:x,f:y,G:v,P:g,b:f}};for(let u of["engine","skid","wind","sea","crowd"])this.loops[u]=c(u);this.riv=[c("engine",900),c("engine",900)],this.ready=!0}async night(t){if(!(this.nl||!this.c)){this.nl=!0;try{let e=this.c,i=this.nb=await e.decodeAudioData(await t("assets/night.wav")),s=e.createBufferSource();s.buffer=i,s.loop=!0,s.loopStart=0,s.loopEnd=4;let n=this.nG=e.createGain();n.gain.value=0,s.connect(n).connect(this.gs),s.start()}catch{this.nl=!1}}}bird(t,e,i){if(!this.nb||!this.on||this.c.state!=="running")return;let s=this.c.createBufferSource();s.buffer=this.nb,s.playbackRate.value=i;let n=this.c.createGain();n.gain.value=e,s.connect(n).connect(this.gs),s.start(this.c.currentTime,t?5.4:4,t?1.2:1.4)}resume(){this.c&&this.c.state!=="running"&&this.c.resume().catch(()=>{})}set(t){this.on=t,this.master&&this.master.gain.setTargetAtTime(t?.9:0,this.c.currentTime,.03)}hush(t){this.c&&(t?this.c.suspend().catch(()=>{}):this.c.resume().catch(()=>{}))}play(t,e=1,i=1,s=0){if(!this.ready||!this.on||this.c.state!=="running")return;let n=this.j.sfx[t];if(!n)return;let r=this.c.createBufferSource();r.buffer=this.sfx,r.playbackRate.value=i;let o=this.c.createGain();o.gain.value=e,r.connect(o).connect(this.gs),r.start(this.c.currentTime+s,n[0],n[1])}music(t,e=1){if(!this.ready)return;let i=this.c.currentTime;if(t&&!this.ms){let s=this.ms=this.c.createBufferSource();s.buffer=this.mus,s.loop=!0;let n=this.j.music.pre;s.loopStart=n,s.loopEnd=n+this.j.music.len,s.connect(this.gm),s.start(i+.02,n),this.gm.gain.cancelScheduledValues(i),this.gm.gain.setValueAtTime(.42,i)}if(!t&&this.ms){let s=this.ms;this.ms=null,this.gm.gain.setTargetAtTime(0,i,.25),s.stop(i+1.2)}t&&this.ms&&this.ms.playbackRate.setTargetAtTime(e,i,.05)}duck(t){if(!this.ready||!this.ms)return;let e=this.c.currentTime,i=this.gm.gain;i.cancelScheduledValues(e),i.setTargetAtTime(.42*t,e,.02),i.setTargetAtTime(.42,e+.35,.25)}event(t,e){let i=(n,r,o,l)=>this.play(n,r,o,l),s=1+(Math.random()-.5)*.08;switch(t){case"count0":this.music(!1);break;case"count":i("count",.8);break;case"go":i("go",.9),this.music(!0,1);break;case"hop":i("hop",.55,s);break;case"tier":i("tier"+e,.75);break;case"boost":i("boost"+e,.95,s),this.duck(.55);break;case"land":i("land",at(.35+e*.07,.3,1),s);break;case"jump":i("jump",.7);break;case"hit":i("hit",at(.3+e*.06,.3,1),s);break;case"scrape":i("scrape",.5,s);break;case"bump":i("bump",.7,s);break;case"lemon":i("lemon"+e,.62);break;case"splash":i("splash",.9);break;case"up":i("up",.6);break;case"down":i("down",.75);break;case"final":i("final",.8),this.music(!0,1.055);break;case"finish":this.music(!1),i("finish",.95);break;case"results":i("results",.6);break;case"tap":i("tap",1.25);break}}frame(t,e){if(!this.ready)return;let i=this.c.currentTime,s=t.race,n=s.player,r=this.loops,o=(E,_,w=.05)=>E.setTargetAtTime(_,i,w),l=t.mode==="race"||t.mode==="results",h=t.mode==="pause"?0:1,c=at(n.spd/25,0,1.4),u=[0,.26,.5,.76,1.5],d=this.gear||1;c>u[d]&&d<4?(d++,this.sh=.12):d>1&&c<u[d-1]-.05&&d--,this.gear=d,this.sh=Math.max(0,(this.sh||0)-e);let p=u[d-1],m=d===4?1.32:u[d],x=at((c-p)/(m-p)),f=l?xt(d===1?.72:1.02,d===4?1.95:1.72,x)+(n.boost>0?.16:0)+(n.air?.18:0):.7+.04*Math.sin(t.time*3);o(r.engine.s.playbackRate,f*(this.sh>0?.92:1),.035),o(r.engine.f.frequency,1100+c*1900+(n.boost>0?2200:0)),o(r.engine.G.gain,h*(t.mode==="title"?.05:n.done?.1:.17+.05*c)),o(r.skid.G.gain,h*(l&&n.dDir&&!n.air?.2+.05*n.tier:0),.04),o(r.skid.s.playbackRate,.9+.12*n.tier+.1*Math.abs(n.steer)),o(r.wind.G.gain,h*(l?at(c-.55)*.38:0));let y=t.trk.look==="evening",v=t.mode!=="race"&&t.mode!=="results";o(r.sea.G.gain,y?0:h*(v?.5:.16),.3),this.nG&&o(this.nG.gain,y?h*(v?.34:.13):0,.3);let g=n.r.i,b=s.T.N,M=Math.max(1-Math.abs((g+b/2)%b-b/2)/60,...t.trk.cheer.map(E=>1-Math.abs(g-E)/40),n.done?1:0);o(r.crowd.G.gain,h*(l?at(M)*.42:0),.2);let S=s.karts.filter(E=>E!==n).map(E=>({k:E,d:Math.hypot(E.x-n.x,E.z-n.z)})).sort((E,_)=>E.d-_.d);this.riv.forEach((E,_)=>{let w=S[_],T=w.d<26&&l?Math.pow(1-w.d/26,1.6)*.16:0;if(o(E.G.gain,h*T),o(E.s.playbackRate,(.95+w.k.spd/25*.75)*(1.06+_*.09)),E.P){let A=t.c.yaw,R=-((w.k.x-n.x)*Math.cos(A)-(w.k.z-n.z)*Math.sin(A));o(E.P.pan,at(R/7,-1,1))}}),h&&Math.random()<e*.07&&(y?this.bird(Math.random()<.5,.4,.94+Math.random()*.14):this.play("gull",.35,.9+Math.random()*.25))}};var za=[1,.86,.74,.62,.52],Ql=class{constructor(t=0){this.lv=Math.max(0,Math.min(za.length-1,t|0)),this.f=[],this.skip=30,this.bad=0,this.want=null,this.before=0,this.stuck=!1,this.med=0}rest(t=30){this.skip=t,this.f.length=0,this.bad=0}frame(t,e){if(t>250||t<=0)return this.rest(20),null;if(this.skip>0)return this.skip--,null;if(this.f.push(t),this.f.length>=48){let i=[...this.f].sort((r,o)=>r-o);this.f.length=0;let s=this.med=i[24],n=i[38];if(this.first&&this.probe)this.probe=!1,s>this.first*.92&&(this.stuck=!0,this.want=0);else if(this.before){let r=this.before-s;s>20.5&&r<this.before*.06?(this.fails=(this.fails||0)+1,this.fails>=2&&this.lv<za.length-1&&(this.want=za.length-1,this.probe=!0)):this.fails=0,this.before=0}!this.stuck&&this.want===null&&(this.bad=s>20.5||n>26?this.bad+1:0,this.bad>=2&&this.lv<za.length-1&&(this.bad=0,this.want=this.lv+1,this.hard=s>27,this.was=s,this.first=this.first||s))}return this.want!==null&&(e||(this.hard||this.probe)&&!this.stuck)?(this.lv=this.want,this.want=null,this.hard=!1,!this.stuck&&!this.probe&&(this.before=this.was),this.rest(16),this.lv):null}get level(){return this.lv}get scale(){return za[this.lv]}};var ts=a=>document.getElementById(a),$i=ts("c"),$l=ts("bar"),ms=ts("load"),Ef=Pe,Ng=12914308,Dg=Ie,vu=0,Af=Ng,Ug=a=>{vu+=a,$l.style.transform=`scaleX(${Math.min(1,vu/Af)})`};async function qn(a,t){let e=await fetch(a+"?v="+Ef[a]);if(!e.ok)throw new Error(a+" "+e.status);if(t==="json")return e.json();if(!e.body){let l=await e.arrayBuffer();return t==="big"?Zh(JSON.parse(new TextDecoder().decode(l))):l}let i=e.body.getReader(),s=[],n=0;for(;;){let{done:l,value:h}=await i.read();if(l)break;s.push(h),n+=h.length,Ug(h.length)}let r=new Uint8Array(n),o=0;for(let l of s)r.set(l,o),o+=l.length;return t==="big"?Zh(JSON.parse(new TextDecoder().decode(r))):r.buffer}var Tf=ts("foot"),zg=(a,t)=>{let e=document.createElement("canvas");return e.width=a,e.height=t,e},ki={get(a){try{return localStorage.getItem("lemon-"+a)}catch{return null}},set(a,t){try{localStorage.setItem("lemon-"+a,t)}catch{}}},gu=a=>{ms.hidden=!1,ts("msg").textContent=a,ts("track").hidden=!0};(async()=>{let a=new Jl,t=a.load(qn).catch(O=>console.warn("sound",O)),[e,i,s]=await Promise.all([qn("assets/world.json","big"),qn(Qe.coast.up,"big"),qn("assets/racers.json","big"),document.fonts.load('96px "Lilita One"').catch(()=>{})]);$l.style.transform="scaleX(1)",ts("msg").textContent="Waxing the karts",await new Promise(O=>requestAnimationFrame(()=>setTimeout(O,30)));let n;try{n=new Al({canvas:$i,antialias:!0,alpha:!1,powerPreference:"high-performance",stencil:!1})}catch{return gu("This browser can't draw 3D here. Try opening the page in Chrome.")}let r=matchMedia("(pointer:coarse)").matches,o=r&&((navigator.deviceMemory||8)<6||(navigator.hardwareConcurrency||8)<6),l=Kp(ki.get("book"),+ki.get("best")||0),h=()=>ki.set("book",JSON.stringify(l)),c=new Ql(Math.min(4,Math.max(0,+ki.get("lvl")||0))),u=()=>Math.min(devicePixelRatio||1,r?o?1.35:1.75:2),d=matchMedia("(prefers-reduced-motion:reduce)").matches,p=null,m=0,x=!0;e.up=i;let f={coast:e},y=(O,K)=>{let J=new Zl({renderer:n,mk:zg,track:O,book:l,hud:K,assets:{world:f[O],racers:s},quality:o?"low":"high"});J.touch=p?p.touch:r,J.snd=ki.get("snd")!=="0",J.showFps=ki.get("fps")==="1",J.calm=d,J.canFull=r&&!!document.fullscreenEnabled,J.fps=0,J.sound=(Z,W)=>a.event(Z,W),J.buzz=Z=>{let W=performance.now();if(r&&W-m>80&&navigator.vibrate){m=W;try{navigator.vibrate(Z)}catch{}}},J.keep=h,J.dn=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5),J.onBest=(Z,W)=>{Z==="coast"&&ki.set("best",W)},J.best=l.best[O],J.onGhost=(Z,W)=>ki.set("ghost-"+Z,JSON.stringify(W));try{J.ghost.set(JSON.parse(ki.get("ghost-"+O)||"null"))}catch{}return J.onTrack=(Z,W)=>b(Z,W),c.level>=2&&J.lighten?.(),globalThis.game=J,J};p=y("coast"),a.on=p.snd,a.set(p.snd);let v=()=>{let O=$i.parentElement.getBoundingClientRect(),K=Math.max(200,Math.round(O.width)),J=Math.max(200,Math.round(O.height));p.quality=u()*c.scale;let Z=getComputedStyle(ts("safe"));p.ins={l:parseFloat(Z.paddingLeft)||0,r:parseFloat(Z.paddingRight)||0,t:parseFloat(Z.paddingTop)||0,b:parseFloat(Z.paddingBottom)||0},p.resize(K,J,p.quality),x=!1};v(),new ResizeObserver(()=>{x=!0,c.rest()}).observe($i.parentElement);let g=!1,b=async(O,K)=>{if(g)return;g=!0;let J=p.cup,Z=p.kind;ms.hidden=!1,ms.classList.remove("off"),ts("name").innerHTML=Qe[O].name.replace(" ","<br>"),ms.className=O,ts("track").hidden=!1,ts("msg").textContent=f[O]?"Off we go":"Fetching the track",$l.style.transform="scaleX(.06)",E.clear();try{if(!f[O]){Af=Dg[O]||1e6,vu=0;let[G,rt]=await Promise.all([qn(Qe[O].file,"big"),qn(Qe[O].up,"big")]);G.up=rt,f[O]=G}$l.style.transform="scaleX(1)",await new Promise(G=>requestAnimationFrame(()=>setTimeout(G,40)));let W=p.hud;p.dispose();for(let G in f)G!==O&&G!=="coast"&&delete f[G];p=y(O,W),p.cup=J,p.kind=Z,x=!0,O==="garden"&&t.then(()=>a.night(qn)),c.rest(40),K?K():p.begin(),p.step(1/60),ms.classList.add("off"),setTimeout(()=>{g||(ms.hidden=!0)},450)}catch(W){console.error(W),ms.classList.add("off"),ms.hidden=!0,p.cup=null,p.tell="",p.tracks(),p.note="That track didn't load. Check the connection.",p.noteT=4}g=!1},M={},S=()=>p.race.player.in,E=new Map,_=()=>{let O=0;M.l&&(O+=1),M.r&&(O-=1),p.stick.on&&(O=-p.stick.v),S().steer=O},w=O=>{let K=p.race.player;O&&!K.in.drift&&p.race.state==="count"&&p.race.t>-.5&&(K.in.pre=2),K.in.drift=O},T=(O,K,J,Z=0)=>O&&Math.abs(K-O.x)<O.w/2+Z&&Math.abs(J-O.y)<O.h/2+Z,A=O=>{p.sound("tap"),O==="quit"?(R(!1),p.cup=null,p.tracks(),a.music?.(!0,1)):yf(p,O)?(S().pre=0,S().drift=!1):O==="pause"?R(!0):O==="resume"?R(!1):O==="snd"?(p.snd=!p.snd,a.set(p.snd),ki.set("snd",p.snd?"1":"0")):O==="fps"?(p.showFps=!p.showFps,ki.set("fps",p.showFps?"1":"0")):O==="full"&&(document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.({navigationUI:"hide"}).catch(()=>{}))},R=O=>{O&&p.mode==="race"&&!p.race.player.done?(p.mode="pause",p.btn={},a.hush(!1),a.ms&&a.gm.gain.setTargetAtTime(.1,a.c.currentTime,.05)):!O&&p.mode==="pause"&&(p.mode="race",p.btn={},a.ms&&a.gm.gain.setTargetAtTime(.42,a.c.currentTime,.1))},N=O=>{let K=$i.getBoundingClientRect();return[O.clientX-K.left,O.clientY-K.top]};$i.addEventListener("pointerdown",O=>{O.preventDefault(),a.resume();let[K,J]=N(O);try{$i.setPointerCapture(O.pointerId)}catch{}if(p.touch=O.pointerType!=="mouse"||p.touch&&r,g)return;for(let G in p.btn)if(T(p.btn[G],K,J,G.includes("_")?0:6)){E.set(O.pointerId,{k:"ui",n:G});return}if(p.mode==="pick"){E.set(O.pointerId,{k:"turn",x:K}),p.drag=!0;return}if(p.mode!=="race"||O.pointerType==="mouse"&&!p.touch)return;let Z=p.L,W=(G,rt)=>Math.hypot(K-G.x,J-G.y)<G.r*rt;if(p.race.player.lemons>=5&&W(Z.fizz,1.25)&&!W(Z.drift,1)){S().fizz=!0,E.set(O.pointerId,{k:"fizz"});return}if(K<p.W*(Z.land?.46:.52)&&!p.stick.on){let G=p.stick;G.on=!0,G.x0=K,G.y0=J,G.dx=0,G.v=0,E.set(O.pointerId,{k:"stick"}),_();return}K>=p.W*.46&&(E.set(O.pointerId,{k:"drift"}),w(!0))}),$i.addEventListener("pointermove",O=>{let K=E.get(O.pointerId);if(!K)return;let[J]=N(O);if(K.k==="turn"){p.spin+=(J-K.x)*.012,K.x=J;return}if(K.k!=="stick")return;let Z=p.stick,W=62*(p.L?.u||1),G=(J-Z.x0)/W;Math.abs(G)>1&&(Z.x0=J-Math.sign(G)*W,G=Math.sign(G)),Z.dx=G;let rt=Math.abs(G);Z.v=G*(.6+.4*rt),_()});let P=O=>{let K=E.get(O.pointerId);if(!K)return;E.delete(O.pointerId),p.drag=!1;let[J,Z]=N(O);K.k==="ui"?O.type==="pointerup"&&T(p.btn[K.n],J,Z,16)&&A(K.n):K.k==="stick"?(p.stick.on=!1,p.stick.dx=p.stick.v=0,_()):K.k==="drift"&&![...E.values()].some(W=>W.k==="drift")&&w(!1)};$i.addEventListener("pointerup",P),$i.addEventListener("pointercancel",P),$i.addEventListener("contextmenu",O=>O.preventDefault());let D={ArrowLeft:"l",KeyA:"l",ArrowRight:"r",KeyD:"r",Space:"d",ShiftLeft:"d",ShiftRight:"d"};addEventListener("keydown",O=>{if(O.repeat){D[O.code]&&O.preventDefault();return}a.resume();let K=D[O.code];if((O.code==="Enter"||O.code==="Space")&&(p.mode==="title"||p.mode==="pick"||p.mode==="tracks"||p.mode==="results"&&p.tt>1.4||p.mode==="cup"&&p.tt>1.6)){O.preventDefault(),p.touch=!1,A({title:"race",pick:"go",tracks:"card_"+p.tid,cup:"next",results:p.cup?p.cup.i>=xe.length?"ctab":"cnext":"again"}[p.mode]);return}if(K&&(O.preventDefault(),p.touch=!1,M[K]=!0,K==="d"?w(!0):_()),(O.code==="KeyF"||O.code==="KeyE")&&(S().fizz=!0),(p.mode==="pick"||p.mode==="tracks")&&(O.code==="Escape"||O.code==="Backspace")){A("back");return}if(p.mode==="pick"&&(K==="l"||K==="r")&&!O.repeat){let J=["maple","penguin","frog","hippo","cheetah","rabbit"];p.setPick(J[(J.indexOf(p.pick)+(K==="r"?1:5))%6])}(O.code==="Escape"||O.code==="KeyP")&&R(p.mode!=="pause")}),addEventListener("keyup",O=>{let K=D[O.code];K&&(M[K]=!1,K==="d"?w(M.d):_()),(O.code==="KeyF"||O.code==="KeyE")&&(S().fizz=!1)}),addEventListener("blur",()=>{M.l=M.r=M.d=!1,_(),w(!1)}),document.addEventListener("visibilitychange",()=>{document.hidden?(R(!0),a.hush(!0)):a.hush(!1)}),$i.addEventListener("webglcontextlost",O=>{O.preventDefault(),gu("The phone took the graphics back. Reload the page to race again.")}),p.step(1/60),p.render(0),ms.classList.add("off"),setTimeout(()=>ms.hidden=!0,500),t.then(()=>{navigator.userActivation?.hasBeenActive&&a.resume()}),setTimeout(()=>Promise.all(xe.map(O=>new Promise(K=>{let J=new Image;J.onload=()=>K(J),J.onerror=()=>K(null),J.src=`assets/card-${O}.jpg?v=`+Ef[`assets/card-${O}.jpg`]}))).then(O=>df(p.hud,O)),700);let U=performance.now(),V=0,Y=0,it=O=>{requestAnimationFrame(it);let K=O-U,J=K/1e3;if(U=O,J<=0||g)return;if(V+=J,Y++,V>=.75&&(p.fps=Y/V,V=0,Y=0),!document.hidden){let W=c.frame(K,p.mode!=="race"||p.race.state!=="run");W!==null&&(ki.set("lvl",W),W>=2&&p.lighten?.(),x=!0)}J=Math.min(J,.05),!p.auto&&p.race.player.in.fizz&&p.race.player.lemons<5&&(p.race.player.in.fizz=!1),x&&v(),p.step(J),p.render(J),a.frame(p,J);let Z=p.mode==="title";Tf.hidden===Z&&(Tf.hidden=!Z)};requestAnimationFrame(it)})().catch(a=>{console.error(a),gu("Something didn't load. Check the connection and reload the page.")});})();
