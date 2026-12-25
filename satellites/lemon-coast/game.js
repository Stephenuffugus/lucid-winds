/* Lemon Coast. Holds three.js, Copyright 2010-2025 Three.js Authors, MIT licence: see licences.txt */
(()=>{var Ye={"assets/world.json":"87fa9fc20c","assets/racers.json":"d750069378","assets/sfx.wav":"336d3c2fce","assets/sfx.json":"da0b0b031a","assets/music.mp3":"306ac228e9"};var Lh=0,Ll=1,Dh=2;var Dl=1,Uh=2,yi=3,gs=0,de=1,oe=2,ln=0,mr=1,Ul=2,Nl=3,Fl=4,Za=5,vs=100,Nh=101,Fh=102,Oh=103,Bh=104,zh=200,Ja=201,kh=202,Hh=203,Vh=204,Ka=205,Gh=206,Wh=207,Xh=208,qh=209,jh=210,Yh=211,Zh=212,Jh=213,Kh=214,$a=0,Qa=1,to=2,gr=3,eo=4,io=5,no=6,so=7,$h=0,Qh=1,tu=2,Wi=0,eu=1,iu=2,nu=3,su=4,ru=5,au=6,ou=7;var Ol=300,_s=301,Fn=302,ro=303,ao=304,vr=306,os=1e3,ls=1001,aa=1002,Ve=1003,lu=1004;var _r=1005;var we=1006,oo=1007;var Qe=1008;var Xi=1009,Bl=1010,zl=1011,xs=1012,lo=1013,qi=1014,Mi=1015,cn=1016,co=1017,ho=1018,ys=1020,kl=35902,Hl=35899,cu=1021,hu=1022,We=1023,xr=1026,yr=1027,Ms=1028,uo=1029,uu=1030,Vl=1031;var Gl=1033,po=33776,fo=33777,mo=33778,go=33779,Wl=35840,Xl=35841,ql=35842,jl=35843,Yl=36196,Zl=37492,Jl=37496,Kl=37808,$l=37809,Ql=37810,tc=37811,ec=37812,ic=37813,nc=37814,sc=37815,rc=37816,ac=37817,oc=37818,lc=37819,cc=37820,hc=37821,uc=36492,dc=36494,pc=36495,fc=36283,mc=36284,gc=36285,vc=36286;var Xs=2300,oa=2301,sa=2302,Tl=2400,wl=2401,El=2402;var du=3201;var pu=0,fu=1,On="",ke="srgb",ki="srgb-linear",qs="linear",$t="srgb";var En=7680;var mu=512,gu=513,vu=514,Mr=515,_u=516,xu=517,yu=518,Mu=519,Al=35044,hn=35048;var Bn="300 es",Hi=2e3,js=2001;var Vi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i!==void 0&&i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let n=i[t];if(n!==void 0){let s=n.indexOf(e);s!==-1&&n.splice(s,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let n=i.slice(0);for(let s=0,a=n.length;s<a;s++)n[s].call(this,t);t.target=null}}},Ce=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var ra=Math.PI/180,la=180/Math.PI;function Ss(){let r=4294967295*Math.random()|0,t=4294967295*Math.random()|0,e=4294967295*Math.random()|0,i=4294967295*Math.random()|0;return(Ce[255&r]+Ce[r>>8&255]+Ce[r>>16&255]+Ce[r>>24&255]+"-"+Ce[255&t]+Ce[t>>8&255]+"-"+Ce[t>>16&15|64]+Ce[t>>24&255]+"-"+Ce[63&e|128]+Ce[e>>8&255]+"-"+Ce[e>>16&255]+Ce[e>>24&255]+Ce[255&i]+Ce[i>>8&255]+Ce[i>>16&255]+Ce[i>>24&255]).toLowerCase()}function Nt(r,t,e){return Math.max(t,Math.min(e,r))}function Gd(r,t){return(r%t+t)%t}function Ko(r,t,e){return(1-e)*r+e*t}function Os(r,t){switch(t.constructor){case Float32Array:return r;case Uint32Array:return r/4294967295;case Uint16Array:return r/65535;case Uint8Array:return r/255;case Int32Array:return Math.max(r/2147483647,-1);case Int16Array:return Math.max(r/32767,-1);case Int8Array:return Math.max(r/127,-1);default:throw new Error("Invalid component type.")}}function De(r,t){switch(t.constructor){case Float32Array:return r;case Uint32Array:return Math.round(4294967295*r);case Uint16Array:return Math.round(65535*r);case Uint8Array:return Math.round(255*r);case Int32Array:return Math.round(2147483647*r);case Int16Array:return Math.round(32767*r);case Int8Array:return Math.round(127*r);default:throw new Error("Invalid component type.")}}var st=class r{constructor(t=0,e=0){r.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6],this.y=n[1]*e+n[4]*i+n[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Nt(this.x,t.x,e.x),this.y=Nt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Nt(this.x,t,e),this.y=Nt(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Nt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(Nt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),n=Math.sin(e),s=this.x-t.x,a=this.y-t.y;return this.x=s*i-a*n+t.x,this.y=s*n+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},li=class{constructor(t=0,e=0,i=0,n=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=n}static slerpFlat(t,e,i,n,s,a,o){let l=i[n+0],c=i[n+1],h=i[n+2],d=i[n+3],u=s[a+0],p=s[a+1],m=s[a+2],g=s[a+3];if(o===0)return t[e+0]=l,t[e+1]=c,t[e+2]=h,void(t[e+3]=d);if(o===1)return t[e+0]=u,t[e+1]=p,t[e+2]=m,void(t[e+3]=g);if(d!==g||l!==u||c!==p||h!==m){let f=1-o,_=l*u+c*p+h*m+d*g,v=_>=0?1:-1,x=1-_*_;if(x>Number.EPSILON){let S=Math.sqrt(x),b=Math.atan2(S,_*v);f=Math.sin(f*b)/S,o=Math.sin(o*b)/S}let M=o*v;if(l=l*f+u*M,c=c*f+p*M,h=h*f+m*M,d=d*f+g*M,f===1-o){let S=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=S,c*=S,h*=S,d*=S}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,i,n,s,a){let o=i[n],l=i[n+1],c=i[n+2],h=i[n+3],d=s[a],u=s[a+1],p=s[a+2],m=s[a+3];return t[e]=o*m+h*d+l*p-c*u,t[e+1]=l*m+h*u+c*d-o*p,t[e+2]=c*m+h*p+o*u-l*d,t[e+3]=h*m-o*d-l*u-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,n){return this._x=t,this._y=e,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,n=t._y,s=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(n/2),d=o(s/2),u=l(i/2),p=l(n/2),m=l(s/2);switch(a){case"XYZ":this._x=u*h*d+c*p*m,this._y=c*p*d-u*h*m,this._z=c*h*m+u*p*d,this._w=c*h*d-u*p*m;break;case"YXZ":this._x=u*h*d+c*p*m,this._y=c*p*d-u*h*m,this._z=c*h*m-u*p*d,this._w=c*h*d+u*p*m;break;case"ZXY":this._x=u*h*d-c*p*m,this._y=c*p*d+u*h*m,this._z=c*h*m+u*p*d,this._w=c*h*d-u*p*m;break;case"ZYX":this._x=u*h*d-c*p*m,this._y=c*p*d+u*h*m,this._z=c*h*m-u*p*d,this._w=c*h*d+u*p*m;break;case"YZX":this._x=u*h*d+c*p*m,this._y=c*p*d+u*h*m,this._z=c*h*m-u*p*d,this._w=c*h*d-u*p*m;break;case"XZY":this._x=u*h*d-c*p*m,this._y=c*p*d-u*h*m,this._z=c*h*m+u*p*d,this._w=c*h*d+u*p*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,n=Math.sin(i);return this._x=t.x*n,this._y=t.y*n,this._z=t.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],n=e[4],s=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],d=e[10],u=i+o+d;if(u>0){let p=.5/Math.sqrt(u+1);this._w=.25/p,this._x=(h-l)*p,this._y=(s-c)*p,this._z=(a-n)*p}else if(i>o&&i>d){let p=2*Math.sqrt(1+i-o-d);this._w=(h-l)/p,this._x=.25*p,this._y=(n+a)/p,this._z=(s+c)/p}else if(o>d){let p=2*Math.sqrt(1+o-i-d);this._w=(s-c)/p,this._x=(n+a)/p,this._y=.25*p,this._z=(l+h)/p}else{let p=2*Math.sqrt(1+d-i-o);this._w=(a-n)/p,this._x=(s+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Nt(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let n=Math.min(1,e/i);return this.slerp(t,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,n=t._y,s=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+a*o+n*c-s*l,this._y=n*h+a*l+s*o-i*c,this._z=s*h+a*c+i*l-n*o,this._w=a*h-i*o-n*l-s*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let i=this._x,n=this._y,s=this._z,a=this._w,o=a*t._w+i*t._x+n*t._y+s*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=i,this._y=n,this._z=s,this;let l=1-o*o;if(l<=Number.EPSILON){let p=1-e;return this._w=p*a+e*this._w,this._x=p*i+e*this._x,this._y=p*n+e*this._y,this._z=p*s+e*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),d=Math.sin((1-e)*h)/c,u=Math.sin(e*h)/c;return this._w=a*d+this._w*u,this._x=i*d+this._x*u,this._y=n*d+this._y*u,this._z=s*d+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(n*Math.sin(t),n*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},D=class r{constructor(t=0,e=0,i=0){r.prototype.isVector3=!0,this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(ch.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(ch.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,n=this.z,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6]*n,this.y=s[1]*e+s[4]*i+s[7]*n,this.z=s[2]*e+s[5]*i+s[8]*n,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,s=t.elements,a=1/(s[3]*e+s[7]*i+s[11]*n+s[15]);return this.x=(s[0]*e+s[4]*i+s[8]*n+s[12])*a,this.y=(s[1]*e+s[5]*i+s[9]*n+s[13])*a,this.z=(s[2]*e+s[6]*i+s[10]*n+s[14])*a,this}applyQuaternion(t){let e=this.x,i=this.y,n=this.z,s=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*n-o*i),h=2*(o*e-s*n),d=2*(s*i-a*e);return this.x=e+l*c+a*d-o*h,this.y=i+l*h+o*c-s*d,this.z=n+l*d+s*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,n=this.z,s=t.elements;return this.x=s[0]*e+s[4]*i+s[8]*n,this.y=s[1]*e+s[5]*i+s[9]*n,this.z=s[2]*e+s[6]*i+s[10]*n,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Nt(this.x,t.x,e.x),this.y=Nt(this.y,t.y,e.y),this.z=Nt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Nt(this.x,t,e),this.y=Nt(this.y,t,e),this.z=Nt(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Nt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,n=t.y,s=t.z,a=e.x,o=e.y,l=e.z;return this.x=n*l-s*o,this.y=s*a-i*l,this.z=i*o-n*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return $o.copy(this).projectOnVector(t),this.sub($o)}reflect(t){return this.sub($o.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(Nt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,n=this.z-t.z;return e*e+i*i+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let n=Math.sin(e)*t;return this.x=n*Math.sin(i),this.y=Math.cos(e)*t,this.z=n*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),n=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=n,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,4*e)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,3*e)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=2*Math.random()-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},$o=new D,ch=new li,It=class r{constructor(t,e,i,n,s,a,o,l,c){r.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,n,s,a,o,l,c)}set(t,e,i,n,s,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=n,h[2]=o,h[3]=e,h[4]=s,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,s=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],d=i[7],u=i[2],p=i[5],m=i[8],g=n[0],f=n[3],_=n[6],v=n[1],x=n[4],M=n[7],S=n[2],b=n[5],y=n[8];return s[0]=a*g+o*v+l*S,s[3]=a*f+o*x+l*b,s[6]=a*_+o*M+l*y,s[1]=c*g+h*v+d*S,s[4]=c*f+h*x+d*b,s[7]=c*_+h*M+d*y,s[2]=u*g+p*v+m*S,s[5]=u*f+p*x+m*b,s[8]=u*_+p*M+m*y,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],n=t[2],s=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-i*s*h+i*o*l+n*s*c-n*a*l}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],s=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],d=h*a-o*c,u=o*l-h*s,p=c*s-a*l,m=e*d+i*u+n*p;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/m;return t[0]=d*g,t[1]=(n*c-h*i)*g,t[2]=(o*i-n*a)*g,t[3]=u*g,t[4]=(h*e-n*l)*g,t[5]=(n*s-o*e)*g,t[6]=p*g,t[7]=(i*l-c*e)*g,t[8]=(a*e-i*s)*g,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,n,s,a,o){let l=Math.cos(s),c=Math.sin(s);return this.set(i*l,i*c,-i*(l*a+c*o)+a+t,-n*c,n*l,-n*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Qo.makeScale(t,e)),this}rotate(t){return this.premultiply(Qo.makeRotation(-t)),this}translate(t,e){return this.premultiply(Qo.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<9;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Qo=new It;function _c(r){for(let t=r.length-1;t>=0;--t)if(r[t]>=65535)return!0;return!1}function Ys(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}function Su(){let r=Ys("canvas");return r.style.display="block",r}var hh={};function cs(r){r in hh||(hh[r]=!0,console.warn(r))}function bu(r,t,e){return new Promise(function(i,n){setTimeout(function s(){switch(r.clientWaitSync(t,r.SYNC_FLUSH_COMMANDS_BIT,0)){case r.WAIT_FAILED:n();break;case r.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:i()}},e)})}var uh=new It().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),dh=new It().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Wd(){let r={enabled:!0,workingColorSpace:ki,spaces:{},convert:function(n,s,a){return this.enabled!==!1&&s!==a&&s&&a&&(this.spaces[s].transfer===$t&&(n.r=zi(n.r),n.g=zi(n.g),n.b=zi(n.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(n.applyMatrix3(this.spaces[s].toXYZ),n.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===$t&&(n.r=as(n.r),n.g=as(n.g),n.b=as(n.b))),n},workingToColorSpace:function(n,s){return this.convert(n,this.workingColorSpace,s)},colorSpaceToWorking:function(n,s){return this.convert(n,s,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===""?qs:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,s=this.workingColorSpace){return n.fromArray(this.spaces[s].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,s,a){return n.copy(this.spaces[s].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(n,s){return cs("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),r.workingToColorSpace(n,s)},toWorkingColorSpace:function(n,s){return cs("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),r.colorSpaceToWorking(n,s)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return r.define({[ki]:{primaries:t,whitePoint:i,transfer:qs,toXYZ:uh,fromXYZ:dh,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:ke},outputColorSpaceConfig:{drawingBufferColorSpace:ke}},[ke]:{primaries:t,whitePoint:i,transfer:$t,toXYZ:uh,fromXYZ:dh,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:ke}}}),r}var Wt=Wd();function zi(r){return r<.04045?.0773993808*r:Math.pow(.9478672986*r+.0521327014,2.4)}function as(r){return r<.0031308?12.92*r:1.055*Math.pow(r,.41666)-.055}var Zn,ca=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Zn===void 0&&(Zn=Ys("canvas")),Zn.width=t.width,Zn.height=t.height;let n=Zn.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),i=Zn}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Ys("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let n=i.getImageData(0,0,t.width,t.height),s=n.data;for(let a=0;a<s.length;a++)s[a]=255*zi(s[a]/255);return i.putImageData(n,0,0),e}if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(255*zi(e[i]/255)):e[i]=zi(e[i]);return{data:e,width:t.width,height:t.height}}return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Xd=0,hs=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Xd++}),this.uuid=Ss(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):e instanceof VideoFrame?t.set(e.displayHeight,e.displayWidth,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let s;if(Array.isArray(n)){s=[];for(let a=0,o=n.length;a<o;a++)n[a].isDataTexture?s.push(tl(n[a].image)):s.push(tl(n[a]))}else s=tl(n);i.url=s}return e||(t.images[this.uuid]=i),i}};function tl(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?ca.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var qd=0,el=new D,Ue=class r extends Vi{constructor(t=r.DEFAULT_IMAGE,e=r.DEFAULT_MAPPING,i=1001,n=1001,s=1006,a=1008,o=1023,l=1009,c=r.DEFAULT_ANISOTROPY,h=""){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:qd++}),this.uuid=Ss(),this.name="",this.source=new hs(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=s,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new st(0,0),this.repeat=new st(1,1),this.center=new st(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new It,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(el).x}get height(){return this.source.getSize(el).y}get depth(){return this.source.getSize(el).z}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){console.warn(`THREE.Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let n=this[e];n!==void 0?n&&i&&n.isVector2&&i.isVector2||n&&i&&n.isVector3&&i.isVector3||n&&i&&n.isMatrix3&&i.isMatrix3?n.copy(i):this[e]=i:console.warn(`THREE.Texture.setValues(): property '${e}' does not exist.`)}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Ol)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case os:t.x=t.x-Math.floor(t.x);break;case ls:t.x=t.x<0?0:1;break;case aa:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x)}if(t.y<0||t.y>1)switch(this.wrapT){case os:t.y=t.y-Math.floor(t.y);break;case ls:t.y=t.y<0?0:1;break;case aa:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y)}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Ue.DEFAULT_IMAGE=null,Ue.DEFAULT_MAPPING=Ol,Ue.DEFAULT_ANISOTROPY=1;var Jt=class r{constructor(t=0,e=0,i=0,n=1){r.prototype.isVector4=!0,this.x=t,this.y=e,this.z=i,this.w=n}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,n){return this.x=t,this.y=e,this.z=i,this.w=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,s=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*n+a[12]*s,this.y=a[1]*e+a[5]*i+a[9]*n+a[13]*s,this.z=a[2]*e+a[6]*i+a[10]*n+a[14]*s,this.w=a[3]*e+a[7]*i+a[11]*n+a[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,i,n,s,l=t.elements,c=l[0],h=l[4],d=l[8],u=l[1],p=l[5],m=l[9],g=l[2],f=l[6],_=l[10];if(Math.abs(h-u)<.01&&Math.abs(d-g)<.01&&Math.abs(m-f)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+g)<.1&&Math.abs(m+f)<.1&&Math.abs(c+p+_-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let x=(c+1)/2,M=(p+1)/2,S=(_+1)/2,b=(h+u)/4,y=(d+g)/4,E=(m+f)/4;return x>M&&x>S?x<.01?(i=0,n=.707106781,s=.707106781):(i=Math.sqrt(x),n=b/i,s=y/i):M>S?M<.01?(i=.707106781,n=0,s=.707106781):(n=Math.sqrt(M),i=b/n,s=E/n):S<.01?(i=.707106781,n=.707106781,s=0):(s=Math.sqrt(S),i=y/s,n=E/s),this.set(i,n,s,e),this}let v=Math.sqrt((f-m)*(f-m)+(d-g)*(d-g)+(u-h)*(u-h));return Math.abs(v)<.001&&(v=1),this.x=(f-m)/v,this.y=(d-g)/v,this.z=(u-h)/v,this.w=Math.acos((c+p+_-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Nt(this.x,t.x,e.x),this.y=Nt(this.y,t.y,e.y),this.z=Nt(this.z,t.z,e.z),this.w=Nt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Nt(this.x,t,e),this.y=Nt(this.y,t,e),this.z=Nt(this.z,t,e),this.w=Nt(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Nt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ha=class extends Vi{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:we,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new Jt(0,0,t,e),this.scissorTest=!1,this.viewport=new Jt(0,0,t,e);let n={width:t,height:e,depth:i.depth},s=new Ue(n);this.textures=[];let a=i.count;for(let o=0;o<a;o++)this.textures[o]=s.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview}_setTextureOptions(t={}){let e={minFilter:we,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let n=0,s=this.textures.length;n<s;n++)this.textures[n].image.width=t,this.textures[n].image.height=e,this.textures[n].image.depth=i,this.textures[n].isArrayTexture=this.textures[n].image.depth>1;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let n=Object.assign({},t.textures[e].image);this.textures[e].source=new hs(n)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ne=class extends ha{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},Zs=class extends Ue{constructor(t=null,e=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=Ve,this.minFilter=Ve,this.wrapR=ls,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var ua=class extends Ue{constructor(t=null,e=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=Ve,this.minFilter=Ve,this.wrapR=ls,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ci=class{constructor(t=new D(1/0,1/0,1/0),e=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(ri.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(ri.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=ri.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let s=i.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,ri):ri.fromBufferAttribute(s,a),ri.applyMatrix4(t.matrixWorld),this.expandByPoint(ri);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ur.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Ur.copy(i.boundingBox)),Ur.applyMatrix4(t.matrixWorld),this.union(Ur)}let n=t.children;for(let s=0,a=n.length;s<a;s++)this.expandByObject(n[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,ri),ri.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Bs),Nr.subVectors(this.max,Bs),Jn.subVectors(t.a,Bs),Kn.subVectors(t.b,Bs),$n.subVectors(t.c,Bs),Ji.subVectors(Kn,Jn),Ki.subVectors($n,Kn),Sn.subVectors(Jn,$n);let e=[0,-Ji.z,Ji.y,0,-Ki.z,Ki.y,0,-Sn.z,Sn.y,Ji.z,0,-Ji.x,Ki.z,0,-Ki.x,Sn.z,0,-Sn.x,-Ji.y,Ji.x,0,-Ki.y,Ki.x,0,-Sn.y,Sn.x,0];return!!il(e,Jn,Kn,$n,Nr)&&(e=[1,0,0,0,1,0,0,0,1],!!il(e,Jn,Kn,$n,Nr)&&(Fr.crossVectors(Ji,Ki),e=[Fr.x,Fr.y,Fr.z],il(e,Jn,Kn,$n,Nr)))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,ri).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=.5*this.getSize(ri).length()),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()||(Li[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Li[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Li[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Li[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Li[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Li[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Li[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Li[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Li)),this}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Li=[new D,new D,new D,new D,new D,new D,new D,new D],ri=new D,Ur=new ci,Jn=new D,Kn=new D,$n=new D,Ji=new D,Ki=new D,Sn=new D,Bs=new D,Nr=new D,Fr=new D,bn=new D;function il(r,t,e,i,n){for(let s=0,a=r.length-3;s<=a;s+=3){bn.fromArray(r,s);let o=n.x*Math.abs(bn.x)+n.y*Math.abs(bn.y)+n.z*Math.abs(bn.z),l=t.dot(bn),c=e.dot(bn),h=i.dot(bn);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var jd=new ci,zs=new D,nl=new D,Fe=class{constructor(t=new D,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):jd.setFromPoints(t).getCenter(i);let n=0;for(let s=0,a=t.length;s<a;s++)n=Math.max(n,i.distanceToSquared(t[s]));return this.radius=Math.sqrt(n),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;zs.subVectors(t,this.center);let e=zs.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),n=.5*(i-this.radius);this.center.addScaledVector(zs,n/i),this.radius+=n}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(nl.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(zs.copy(t.center).add(nl)),this.expandByPoint(zs.copy(t.center).sub(nl))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Di=new D,sl=new D,Or=new D,$i=new D,rl=new D,Br=new D,al=new D,Rn=class{constructor(t=new D,e=new D(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Di)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Di.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Di.copy(this.origin).addScaledVector(this.direction,e),Di.distanceToSquared(t))}distanceSqToSegment(t,e,i,n){sl.copy(t).add(e).multiplyScalar(.5),Or.copy(e).sub(t).normalize(),$i.copy(this.origin).sub(sl);let s=.5*t.distanceTo(e),a=-this.direction.dot(Or),o=$i.dot(this.direction),l=-$i.dot(Or),c=$i.lengthSq(),h=Math.abs(1-a*a),d,u,p,m;if(h>0)if(d=a*l-o,u=a*o-l,m=s*h,d>=0)if(u>=-m)if(u<=m){let g=1/h;d*=g,u*=g,p=d*(d+a*u+2*o)+u*(a*d+u+2*l)+c}else u=s,d=Math.max(0,-(a*u+o)),p=-d*d+u*(u+2*l)+c;else u=-s,d=Math.max(0,-(a*u+o)),p=-d*d+u*(u+2*l)+c;else u<=-m?(d=Math.max(0,-(-a*s+o)),u=d>0?-s:Math.min(Math.max(-s,-l),s),p=-d*d+u*(u+2*l)+c):u<=m?(d=0,u=Math.min(Math.max(-s,-l),s),p=u*(u+2*l)+c):(d=Math.max(0,-(a*s+o)),u=d>0?s:Math.min(Math.max(-s,-l),s),p=-d*d+u*(u+2*l)+c);else u=a>0?-s:s,d=Math.max(0,-(a*u+o)),p=-d*d+u*(u+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,d),n&&n.copy(sl).addScaledVector(Or,u),p}intersectSphere(t,e){Di.subVectors(t.center,this.origin);let i=Di.dot(this.direction),n=Di.dot(Di)-i*i,s=t.radius*t.radius;if(n>s)return null;let a=Math.sqrt(s-n),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return!(t.radius<0)&&this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0?!0:t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,n,s,a,o,l,c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return c>=0?(i=(t.min.x-u.x)*c,n=(t.max.x-u.x)*c):(i=(t.max.x-u.x)*c,n=(t.min.x-u.x)*c),h>=0?(s=(t.min.y-u.y)*h,a=(t.max.y-u.y)*h):(s=(t.max.y-u.y)*h,a=(t.min.y-u.y)*h),i>a||s>n?null:((s>i||isNaN(i))&&(i=s),(a<n||isNaN(n))&&(n=a),d>=0?(o=(t.min.z-u.z)*d,l=(t.max.z-u.z)*d):(o=(t.max.z-u.z)*d,l=(t.min.z-u.z)*d),i>l||o>n?null:((o>i||i!=i)&&(i=o),(l<n||n!=n)&&(n=l),n<0?null:this.at(i>=0?i:n,e)))}intersectsBox(t){return this.intersectBox(t,Di)!==null}intersectTriangle(t,e,i,n,s){rl.subVectors(e,t),Br.subVectors(i,t),al.crossVectors(rl,Br);let a,o=this.direction.dot(al);if(o>0){if(n)return null;a=1}else{if(!(o<0))return null;a=-1,o=-o}$i.subVectors(this.origin,t);let l=a*this.direction.dot(Br.crossVectors($i,Br));if(l<0)return null;let c=a*this.direction.dot(rl.cross($i));if(c<0||l+c>o)return null;let h=-a*$i.dot(al);return h<0?null:this.at(h/o,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Rt=class r{constructor(t,e,i,n,s,a,o,l,c,h,d,u,p,m,g,f){r.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,n,s,a,o,l,c,h,d,u,p,m,g,f)}set(t,e,i,n,s,a,o,l,c,h,d,u,p,m,g,f){let _=this.elements;return _[0]=t,_[4]=e,_[8]=i,_[12]=n,_[1]=s,_[5]=a,_[9]=o,_[13]=l,_[2]=c,_[6]=h,_[10]=d,_[14]=u,_[3]=p,_[7]=m,_[11]=g,_[15]=f,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new r().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,i=t.elements,n=1/Qn.setFromMatrixColumn(t,0).length(),s=1/Qn.setFromMatrixColumn(t,1).length(),a=1/Qn.setFromMatrixColumn(t,2).length();return e[0]=i[0]*n,e[1]=i[1]*n,e[2]=i[2]*n,e[3]=0,e[4]=i[4]*s,e[5]=i[5]*s,e[6]=i[6]*s,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,n=t.y,s=t.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(n),c=Math.sin(n),h=Math.cos(s),d=Math.sin(s);if(t.order==="XYZ"){let u=a*h,p=a*d,m=o*h,g=o*d;e[0]=l*h,e[4]=-l*d,e[8]=c,e[1]=p+m*c,e[5]=u-g*c,e[9]=-o*l,e[2]=g-u*c,e[6]=m+p*c,e[10]=a*l}else if(t.order==="YXZ"){let u=l*h,p=l*d,m=c*h,g=c*d;e[0]=u+g*o,e[4]=m*o-p,e[8]=a*c,e[1]=a*d,e[5]=a*h,e[9]=-o,e[2]=p*o-m,e[6]=g+u*o,e[10]=a*l}else if(t.order==="ZXY"){let u=l*h,p=l*d,m=c*h,g=c*d;e[0]=u-g*o,e[4]=-a*d,e[8]=m+p*o,e[1]=p+m*o,e[5]=a*h,e[9]=g-u*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let u=a*h,p=a*d,m=o*h,g=o*d;e[0]=l*h,e[4]=m*c-p,e[8]=u*c+g,e[1]=l*d,e[5]=g*c+u,e[9]=p*c-m,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let u=a*l,p=a*c,m=o*l,g=o*c;e[0]=l*h,e[4]=g-u*d,e[8]=m*d+p,e[1]=d,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=p*d+m,e[10]=u-g*d}else if(t.order==="XZY"){let u=a*l,p=a*c,m=o*l,g=o*c;e[0]=l*h,e[4]=-d,e[8]=c*h,e[1]=u*d+g,e[5]=a*h,e[9]=p*d-m,e[2]=m*d-p,e[6]=o*h,e[10]=g*d+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Yd,t,Zd)}lookAt(t,e,i){let n=this.elements;return Be.subVectors(t,e),Be.lengthSq()===0&&(Be.z=1),Be.normalize(),Qi.crossVectors(i,Be),Qi.lengthSq()===0&&(Math.abs(i.z)===1?Be.x+=1e-4:Be.z+=1e-4,Be.normalize(),Qi.crossVectors(i,Be)),Qi.normalize(),zr.crossVectors(Be,Qi),n[0]=Qi.x,n[4]=zr.x,n[8]=Be.x,n[1]=Qi.y,n[5]=zr.y,n[9]=Be.y,n[2]=Qi.z,n[6]=zr.z,n[10]=Be.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,s=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],d=i[5],u=i[9],p=i[13],m=i[2],g=i[6],f=i[10],_=i[14],v=i[3],x=i[7],M=i[11],S=i[15],b=n[0],y=n[4],E=n[8],A=n[12],R=n[1],I=n[5],T=n[9],U=n[13],F=n[2],O=n[6],V=n[10],X=n[14],q=n[3],Q=n[7],lt=n[11],ct=n[15];return s[0]=a*b+o*R+l*F+c*q,s[4]=a*y+o*I+l*O+c*Q,s[8]=a*E+o*T+l*V+c*lt,s[12]=a*A+o*U+l*X+c*ct,s[1]=h*b+d*R+u*F+p*q,s[5]=h*y+d*I+u*O+p*Q,s[9]=h*E+d*T+u*V+p*lt,s[13]=h*A+d*U+u*X+p*ct,s[2]=m*b+g*R+f*F+_*q,s[6]=m*y+g*I+f*O+_*Q,s[10]=m*E+g*T+f*V+_*lt,s[14]=m*A+g*U+f*X+_*ct,s[3]=v*b+x*R+M*F+S*q,s[7]=v*y+x*I+M*O+S*Q,s[11]=v*E+x*T+M*V+S*lt,s[15]=v*A+x*U+M*X+S*ct,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],n=t[8],s=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],d=t[6],u=t[10],p=t[14];return t[3]*(+s*l*d-n*c*d-s*o*u+i*c*u+n*o*p-i*l*p)+t[7]*(+e*l*p-e*c*u+s*a*u-n*a*p+n*c*h-s*l*h)+t[11]*(+e*c*d-e*o*p-s*a*d+i*a*p+s*o*h-i*c*h)+t[15]*(-n*o*h-e*l*d+e*o*u+n*a*d-i*a*u+i*l*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let n=this.elements;return t.isVector3?(n[12]=t.x,n[13]=t.y,n[14]=t.z):(n[12]=t,n[13]=e,n[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],s=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],d=t[9],u=t[10],p=t[11],m=t[12],g=t[13],f=t[14],_=t[15],v=d*f*c-g*u*c+g*l*p-o*f*p-d*l*_+o*u*_,x=m*u*c-h*f*c-m*l*p+a*f*p+h*l*_-a*u*_,M=h*g*c-m*d*c+m*o*p-a*g*p-h*o*_+a*d*_,S=m*d*l-h*g*l-m*o*u+a*g*u+h*o*f-a*d*f,b=e*v+i*x+n*M+s*S;if(b===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let y=1/b;return t[0]=v*y,t[1]=(g*u*s-d*f*s-g*n*p+i*f*p+d*n*_-i*u*_)*y,t[2]=(o*f*s-g*l*s+g*n*c-i*f*c-o*n*_+i*l*_)*y,t[3]=(d*l*s-o*u*s-d*n*c+i*u*c+o*n*p-i*l*p)*y,t[4]=x*y,t[5]=(h*f*s-m*u*s+m*n*p-e*f*p-h*n*_+e*u*_)*y,t[6]=(m*l*s-a*f*s-m*n*c+e*f*c+a*n*_-e*l*_)*y,t[7]=(a*u*s-h*l*s+h*n*c-e*u*c-a*n*p+e*l*p)*y,t[8]=M*y,t[9]=(m*d*s-h*g*s-m*i*p+e*g*p+h*i*_-e*d*_)*y,t[10]=(a*g*s-m*o*s+m*i*c-e*g*c-a*i*_+e*o*_)*y,t[11]=(h*o*s-a*d*s-h*i*c+e*d*c+a*i*p-e*o*p)*y,t[12]=S*y,t[13]=(h*g*n-m*d*n+m*i*u-e*g*u-h*i*f+e*d*f)*y,t[14]=(m*o*n-a*g*n-m*i*l+e*g*l+a*i*f-e*o*f)*y,t[15]=(a*d*n-h*o*n+h*i*l-e*d*l-a*i*u+e*o*u)*y,this}scale(t){let e=this.elements,i=t.x,n=t.y,s=t.z;return e[0]*=i,e[4]*=n,e[8]*=s,e[1]*=i,e[5]*=n,e[9]*=s,e[2]*=i,e[6]*=n,e[10]*=s,e[3]*=i,e[7]*=n,e[11]*=s,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],n=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,n))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),n=Math.sin(e),s=1-i,a=t.x,o=t.y,l=t.z,c=s*a,h=s*o;return this.set(c*a+i,c*o-n*l,c*l+n*o,0,c*o+n*l,h*o+i,h*l-n*a,0,c*l-n*o,h*l+n*a,s*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,n,s,a){return this.set(1,i,s,0,t,1,a,0,e,n,1,0,0,0,0,1),this}compose(t,e,i){let n=this.elements,s=e._x,a=e._y,o=e._z,l=e._w,c=s+s,h=a+a,d=o+o,u=s*c,p=s*h,m=s*d,g=a*h,f=a*d,_=o*d,v=l*c,x=l*h,M=l*d,S=i.x,b=i.y,y=i.z;return n[0]=(1-(g+_))*S,n[1]=(p+M)*S,n[2]=(m-x)*S,n[3]=0,n[4]=(p-M)*b,n[5]=(1-(u+_))*b,n[6]=(f+v)*b,n[7]=0,n[8]=(m+x)*y,n[9]=(f-v)*y,n[10]=(1-(u+g))*y,n[11]=0,n[12]=t.x,n[13]=t.y,n[14]=t.z,n[15]=1,this}decompose(t,e,i){let n=this.elements,s=Qn.set(n[0],n[1],n[2]).length(),a=Qn.set(n[4],n[5],n[6]).length(),o=Qn.set(n[8],n[9],n[10]).length();this.determinant()<0&&(s=-s),t.x=n[12],t.y=n[13],t.z=n[14],ai.copy(this);let l=1/s,c=1/a,h=1/o;return ai.elements[0]*=l,ai.elements[1]*=l,ai.elements[2]*=l,ai.elements[4]*=c,ai.elements[5]*=c,ai.elements[6]*=c,ai.elements[8]*=h,ai.elements[9]*=h,ai.elements[10]*=h,e.setFromRotationMatrix(ai),i.x=s,i.y=a,i.z=o,this}makePerspective(t,e,i,n,s,a,o=2e3,l=!1){let c=this.elements,h=2*s/(e-t),d=2*s/(i-n),u=(e+t)/(e-t),p=(i+n)/(i-n),m,g;if(l)m=s/(a-s),g=a*s/(a-s);else if(o===Hi)m=-(a+s)/(a-s),g=-2*a*s/(a-s);else{if(o!==js)throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);m=-a/(a-s),g=-a*s/(a-s)}return c[0]=h,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=d,c[9]=p,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,n,s,a,o=2e3,l=!1){let c=this.elements,h=2/(e-t),d=2/(i-n),u=-(e+t)/(e-t),p=-(i+n)/(i-n),m,g;if(l)m=1/(a-s),g=a/(a-s);else if(o===Hi)m=-2/(a-s),g=-(a+s)/(a-s);else{if(o!==js)throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);m=-1/(a-s),g=-s/(a-s)}return c[0]=h,c[4]=0,c[8]=0,c[12]=u,c[1]=0,c[5]=d,c[9]=0,c[13]=p,c[2]=0,c[6]=0,c[10]=m,c[14]=g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<16;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},Qn=new D,ai=new Rt,Yd=new D(0,0,0),Zd=new D(1,1,1),Qi=new D,zr=new D,Be=new D,ph=new Rt,fh=new li,Ke=class r{constructor(t=0,e=0,i=0,n=r.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=n}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,n=this._order){return this._x=t,this._y=e,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let n=t.elements,s=n[0],a=n[4],o=n[8],l=n[1],c=n[5],h=n[9],d=n[2],u=n[6],p=n[10];switch(e){case"XYZ":this._y=Math.asin(Nt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Nt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,s),this._z=0);break;case"ZXY":this._x=Math.asin(Nt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-Nt(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,p),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Nt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,s)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-Nt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return ph.makeRotationFromQuaternion(t),this.setFromRotationMatrix(ph,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return fh.setFromEuler(this),this.setFromQuaternion(fh,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ke.DEFAULT_ORDER="XYZ";var Js=class{constructor(){this.mask=1}set(t){this.mask=1<<t>>>0}enable(t){this.mask|=1<<t}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t}disable(t){this.mask&=~(1<<t)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return!!(this.mask&1<<t)}},Jd=0,mh=new D,ts=new li,Ui=new Rt,kr=new D,ks=new D,Kd=new D,$d=new li,gh=new D(1,0,0),vh=new D(0,1,0),_h=new D(0,0,1),xh={type:"added"},Qd={type:"removed"},es={type:"childadded",child:null},ol={type:"childremoved",child:null},Je=class r extends Vi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Jd++}),this.uuid=Ss(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=r.DEFAULT_UP.clone();let t=new D,e=new Ke,i=new li,n=new D(1,1,1);e._onChange(function(){i.setFromEuler(e,!1)}),i._onChange(function(){e.setFromQuaternion(i,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new Rt},normalMatrix:{value:new It}}),this.matrix=new Rt,this.matrixWorld=new Rt,this.matrixAutoUpdate=r.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=r.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Js,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ts.setFromAxisAngle(t,e),this.quaternion.multiply(ts),this}rotateOnWorldAxis(t,e){return ts.setFromAxisAngle(t,e),this.quaternion.premultiply(ts),this}rotateX(t){return this.rotateOnAxis(gh,t)}rotateY(t){return this.rotateOnAxis(vh,t)}rotateZ(t){return this.rotateOnAxis(_h,t)}translateOnAxis(t,e){return mh.copy(t).applyQuaternion(this.quaternion),this.position.add(mh.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(gh,t)}translateY(t){return this.translateOnAxis(vh,t)}translateZ(t){return this.translateOnAxis(_h,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Ui.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?kr.copy(t):kr.set(t,e,i);let n=this.parent;this.updateWorldMatrix(!0,!1),ks.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ui.lookAt(ks,kr,this.up):Ui.lookAt(kr,ks,this.up),this.quaternion.setFromRotationMatrix(Ui),n&&(Ui.extractRotation(n.matrixWorld),ts.setFromRotationMatrix(Ui),this.quaternion.premultiply(ts.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(xh),es.child=t,this.dispatchEvent(es),es.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Qd),ol.child=t,this.dispatchEvent(ol),ol.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Ui.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Ui.multiply(t.parent.matrixWorld)),t.applyMatrix4(Ui),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(xh),es.child=t,this.dispatchEvent(es),es.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,n=this.children.length;i<n;i++){let s=this.children[i].getObjectByProperty(t,e);if(s!==void 0)return s}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let n=this.children;for(let s=0,a=n.length;s<a;s++)n[s].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ks,t,Kd),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ks,$d,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let n=this.children;for(let s=0,a=n.length;s<a;s++)n[s].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let n={};function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.castShadow===!0&&(n.castShadow=!0),this.receiveShadow===!0&&(n.receiveShadow=!0),this.visible===!1&&(n.visible=!1),this.frustumCulled===!1&&(n.frustumCulled=!1),this.renderOrder!==0&&(n.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(n.matrixAutoUpdate=!1),this.isInstancedMesh&&(n.type="InstancedMesh",n.count=this.count,n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(o=>({...o})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(t),n.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON())),this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=s(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let d=l[c];s(t.shapes,d)}else s(t.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(t.materials,this.material[l]));n.material=o}else n.material=s(t.materials,this.material);if(this.children.length>0){n.children=[];for(let o=0;o<this.children.length;o++)n.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){n.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];n.animations.push(s(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),d=a(t.shapes),u=a(t.skeletons),p=a(t.animations),m=a(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),d.length>0&&(i.shapes=d),u.length>0&&(i.skeletons=u),p.length>0&&(i.animations=p),m.length>0&&(i.nodes=m)}return i.object=n,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let n=t.children[i];this.add(n.clone())}return this}};Je.DEFAULT_UP=new D(0,1,0),Je.DEFAULT_MATRIX_AUTO_UPDATE=!0,Je.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var oi=new D,Ni=new D,ll=new D,Fi=new D,is=new D,ns=new D,yh=new D,cl=new D,hl=new D,ul=new D,dl=new Jt,pl=new Jt,fl=new Jt,Oi=class r{constructor(t=new D,e=new D,i=new D){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,n){n.subVectors(i,e),oi.subVectors(t,e),n.cross(oi);let s=n.lengthSq();return s>0?n.multiplyScalar(1/Math.sqrt(s)):n.set(0,0,0)}static getBarycoord(t,e,i,n,s){oi.subVectors(n,e),Ni.subVectors(i,e),ll.subVectors(t,e);let a=oi.dot(oi),o=oi.dot(Ni),l=oi.dot(ll),c=Ni.dot(Ni),h=Ni.dot(ll),d=a*c-o*o;if(d===0)return s.set(0,0,0),null;let u=1/d,p=(c*l-o*h)*u,m=(a*h-o*l)*u;return s.set(1-p-m,m,p)}static containsPoint(t,e,i,n){return this.getBarycoord(t,e,i,n,Fi)!==null&&Fi.x>=0&&Fi.y>=0&&Fi.x+Fi.y<=1}static getInterpolation(t,e,i,n,s,a,o,l){return this.getBarycoord(t,e,i,n,Fi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Fi.x),l.addScaledVector(a,Fi.y),l.addScaledVector(o,Fi.z),l)}static getInterpolatedAttribute(t,e,i,n,s,a){return dl.setScalar(0),pl.setScalar(0),fl.setScalar(0),dl.fromBufferAttribute(t,e),pl.fromBufferAttribute(t,i),fl.fromBufferAttribute(t,n),a.setScalar(0),a.addScaledVector(dl,s.x),a.addScaledVector(pl,s.y),a.addScaledVector(fl,s.z),a}static isFrontFacing(t,e,i,n){return oi.subVectors(i,e),Ni.subVectors(t,e),oi.cross(Ni).dot(n)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,n){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[n]),this}setFromAttributeAndIndices(t,e,i,n){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return oi.subVectors(this.c,this.b),Ni.subVectors(this.a,this.b),.5*oi.cross(Ni).length()}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return r.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return r.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,n,s){return r.getInterpolation(t,this.a,this.b,this.c,e,i,n,s)}containsPoint(t){return r.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return r.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,n=this.b,s=this.c,a,o;is.subVectors(n,i),ns.subVectors(s,i),cl.subVectors(t,i);let l=is.dot(cl),c=ns.dot(cl);if(l<=0&&c<=0)return e.copy(i);hl.subVectors(t,n);let h=is.dot(hl),d=ns.dot(hl);if(h>=0&&d<=h)return e.copy(n);let u=l*d-h*c;if(u<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(i).addScaledVector(is,a);ul.subVectors(t,s);let p=is.dot(ul),m=ns.dot(ul);if(m>=0&&p<=m)return e.copy(s);let g=p*c-l*m;if(g<=0&&c>=0&&m<=0)return o=c/(c-m),e.copy(i).addScaledVector(ns,o);let f=h*m-p*d;if(f<=0&&d-h>=0&&p-m>=0)return yh.subVectors(s,n),o=(d-h)/(d-h+(p-m)),e.copy(n).addScaledVector(yh,o);let _=1/(f+g+u);return a=g*_,o=u*_,e.copy(i).addScaledVector(is,a).addScaledVector(ns,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Tu={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},tn={h:0,s:0,l:0},Hr={h:0,s:0,l:0};function ml(r,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?r+6*(t-r)*e:e<.5?t:e<2/3?r+6*(t-r)*(2/3-e):r}var Ft=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let n=t;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=ke){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(255&t)/255,Wt.colorSpaceToWorking(this,e),this}setRGB(t,e,i,n=Wt.workingColorSpace){return this.r=t,this.g=e,this.b=i,Wt.colorSpaceToWorking(this,n),this}setHSL(t,e,i,n=Wt.workingColorSpace){if(t=Gd(t,1),e=Nt(e,0,1),i=Nt(i,0,1),e===0)this.r=this.g=this.b=i;else{let s=i<=.5?i*(1+e):i+e-i*e,a=2*i-s;this.r=ml(a,s,t+1/3),this.g=ml(a,s,t),this.b=ml(a,s,t-1/3)}return Wt.colorSpaceToWorking(this,n),this}setStyle(t,e=ke){function i(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(t)){let s,a=n[1],o=n[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,e);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(t)){let s=n[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(s,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=ke){let i=Tu[t.toLowerCase()];return i!==void 0?this.setHex(i,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=zi(t.r),this.g=zi(t.g),this.b=zi(t.b),this}copyLinearToSRGB(t){return this.r=as(t.r),this.g=as(t.g),this.b=as(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=ke){return Wt.workingToColorSpace(Pe.copy(this),t),65536*Math.round(Nt(255*Pe.r,0,255))+256*Math.round(Nt(255*Pe.g,0,255))+Math.round(Nt(255*Pe.b,0,255))}getHexString(t=ke){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Wt.workingColorSpace){Wt.workingToColorSpace(Pe.copy(this),e);let i=Pe.r,n=Pe.g,s=Pe.b,a=Math.max(i,n,s),o=Math.min(i,n,s),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let d=a-o;switch(c=h<=.5?d/(a+o):d/(2-a-o),a){case i:l=(n-s)/d+(n<s?6:0);break;case n:l=(s-i)/d+2;break;case s:l=(i-n)/d+4}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Wt.workingColorSpace){return Wt.workingToColorSpace(Pe.copy(this),e),t.r=Pe.r,t.g=Pe.g,t.b=Pe.b,t}getStyle(t=ke){Wt.workingToColorSpace(Pe.copy(this),t);let e=Pe.r,i=Pe.g,n=Pe.b;return t!==ke?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(255*e)},${Math.round(255*i)},${Math.round(255*n)})`}offsetHSL(t,e,i){return this.getHSL(tn),this.setHSL(tn.h+t,tn.s+e,tn.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(tn),t.getHSL(Hr);let i=Ko(tn.h,Hr.h,e),n=Ko(tn.s,Hr.s,e),s=Ko(tn.l,Hr.l,e);return this.setHSL(i,n,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,n=this.b,s=t.elements;return this.r=s[0]*e+s[3]*i+s[6]*n,this.g=s[1]*e+s[4]*i+s[7]*n,this.b=s[2]*e+s[5]*i+s[8]*n,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Pe=new Ft;Ft.NAMES=Tu;var tp=0,Cn=class extends Vi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:tp++}),this.uuid=Ss(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ft(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=En,this.stencilZFail=En,this.stencilZPass=En,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let n=this[e];n!==void 0?n&&n.isColor?n.set(i):n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[e]=i:console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`)}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};function n(s){let a=[];for(let o in s){let l=s[o];delete l.metadata,a.push(l)}return a}if(i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(i.blending=this.blending),this.side!==0&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==204&&(i.blendSrc=this.blendSrc),this.blendDst!==205&&(i.blendDst=this.blendDst),this.blendEquation!==100&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==En&&(i.stencilFail=this.stencilFail),this.stencilZFail!==En&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==En&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData),e){let s=n(t.textures),a=n(t.images);s.length>0&&(i.textures=s),a.length>0&&(i.images=a)}return i}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let n=e.length;i=new Array(n);for(let s=0;s!==n;++s)i[s]=e[s].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Ks=class extends Cn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ft(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ke,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Bi=ep();function ep(){let r=new ArrayBuffer(4),t=new Float32Array(r),e=new Uint32Array(r),i=new Uint32Array(512),n=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(i[l]=0,i[256|l]=32768,n[l]=24,n[256|l]=24):c<-14?(i[l]=1024>>-c-14,i[256|l]=1024>>-c-14|32768,n[l]=-c-1,n[256|l]=-c-1):c<=15?(i[l]=c+15<<10,i[256|l]=c+15<<10|32768,n[l]=13,n[256|l]=13):c<128?(i[l]=31744,i[256|l]=64512,n[l]=24,n[256|l]=24):(i[l]=31744,i[256|l]=64512,n[l]=13,n[256|l]=13)}let s=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;!(8388608&c);)c<<=1,h-=8388608;c&=-8388609,h+=947912704,s[l]=c|h}for(let l=1024;l<2048;++l)s[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:t,uint32View:e,baseTable:i,shiftTable:n,mantissaTable:s,exponentTable:a,offsetTable:o}}function ip(r){Math.abs(r)>65504&&console.warn("THREE.DataUtils.toHalfFloat(): Value out of range."),r=Nt(r,-65504,65504),Bi.floatView[0]=r;let t=Bi.uint32View[0],e=t>>23&511;return Bi.baseTable[e]+((8388607&t)>>Bi.shiftTable[e])}function np(r){let t=r>>10;return Bi.uint32View[0]=Bi.mantissaTable[Bi.offsetTable[t]+(1023&r)]+Bi.exponentTable[t],Bi.floatView[0]}var $s=class{static toHalfFloat(t){return ip(t)}static fromHalfFloat(t){return np(t)}},ve=new D,Vr=new st,sp=0,te=class{constructor(t,e,i=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:sp++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Al,this.updateRanges=[],this.gpuType=Mi,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let n=0,s=this.itemSize;n<s;n++)this.array[t+n]=e.array[i+n];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Vr.fromBufferAttribute(this,e),Vr.applyMatrix3(t),this.setXY(e,Vr.x,Vr.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)ve.fromBufferAttribute(this,e),ve.applyMatrix3(t),this.setXYZ(e,ve.x,ve.y,ve.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)ve.fromBufferAttribute(this,e),ve.applyMatrix4(t),this.setXYZ(e,ve.x,ve.y,ve.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)ve.fromBufferAttribute(this,e),ve.applyNormalMatrix(t),this.setXYZ(e,ve.x,ve.y,ve.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)ve.fromBufferAttribute(this,e),ve.transformDirection(t),this.setXYZ(e,ve.x,ve.y,ve.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=Os(i,this.array)),i}setComponent(t,e,i){return this.normalized&&(i=De(i,this.array)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Os(e,this.array)),e}setX(t,e){return this.normalized&&(e=De(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Os(e,this.array)),e}setY(t,e){return this.normalized&&(e=De(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Os(e,this.array)),e}setZ(t,e){return this.normalized&&(e=De(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Os(e,this.array)),e}setW(t,e){return this.normalized&&(e=De(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=De(e,this.array),i=De(i,this.array)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,n){return t*=this.itemSize,this.normalized&&(e=De(e,this.array),i=De(i,this.array),n=De(n,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this}setXYZW(t,e,i,n,s){return t*=this.itemSize,this.normalized&&(e=De(e,this.array),i=De(i,this.array),n=De(n,this.array),s=De(s,this.array)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Al&&(t.usage=this.usage),t}};var Qs=class extends te{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var tr=class extends te{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var wt=class extends te{constructor(t,e,i){super(new Float32Array(t),e,i)}},rp=0,Ze=new Rt,gl=new Je,ss=new D,ze=new ci,Hs=new ci,Se=new D,Ot=class r extends Vi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:rp++}),this.uuid=Ss(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(_c(t)?tr:Qs)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let s=new It().getNormalMatrix(t);i.applyNormalMatrix(s),i.needsUpdate=!0}let n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Ze.makeRotationFromQuaternion(t),this.applyMatrix4(Ze),this}rotateX(t){return Ze.makeRotationX(t),this.applyMatrix4(Ze),this}rotateY(t){return Ze.makeRotationY(t),this.applyMatrix4(Ze),this}rotateZ(t){return Ze.makeRotationZ(t),this.applyMatrix4(Ze),this}translate(t,e,i){return Ze.makeTranslation(t,e,i),this.applyMatrix4(Ze),this}scale(t,e,i){return Ze.makeScale(t,e,i),this.applyMatrix4(Ze),this}lookAt(t){return gl.lookAt(t),gl.updateMatrix(),this.applyMatrix4(gl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ss).negate(),this.translate(ss.x,ss.y,ss.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let n=0,s=t.length;n<s;n++){let a=t[n];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new wt(i,3))}else{let i=Math.min(t.length,e.count);for(let n=0;n<i;n++){let s=t[n];e.setXYZ(n,s.x,s.y,s.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ci);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute)return console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),void this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,n=e.length;i<n;i++){let s=e[i];ze.setFromBufferAttribute(s),this.morphTargetsRelative?(Se.addVectors(this.boundingBox.min,ze.min),this.boundingBox.expandByPoint(Se),Se.addVectors(this.boundingBox.max,ze.max),this.boundingBox.expandByPoint(Se)):(this.boundingBox.expandByPoint(ze.min),this.boundingBox.expandByPoint(ze.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Fe);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute)return console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),void this.boundingSphere.set(new D,1/0);if(t){let i=this.boundingSphere.center;if(ze.setFromBufferAttribute(t),e)for(let s=0,a=e.length;s<a;s++){let o=e[s];Hs.setFromBufferAttribute(o),this.morphTargetsRelative?(Se.addVectors(ze.min,Hs.min),ze.expandByPoint(Se),Se.addVectors(ze.max,Hs.max),ze.expandByPoint(Se)):(ze.expandByPoint(Hs.min),ze.expandByPoint(Hs.max))}ze.getCenter(i);let n=0;for(let s=0,a=t.count;s<a;s++)Se.fromBufferAttribute(t,s),n=Math.max(n,i.distanceToSquared(Se));if(e)for(let s=0,a=e.length;s<a;s++){let o=e[s],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Se.fromBufferAttribute(o,c),l&&(ss.fromBufferAttribute(t,c),Se.add(ss)),n=Math.max(n,i.distanceToSquared(Se))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0)return void console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");let i=e.position,n=e.normal,s=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new te(new Float32Array(4*i.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let E=0;E<i.count;E++)o[E]=new D,l[E]=new D;let c=new D,h=new D,d=new D,u=new st,p=new st,m=new st,g=new D,f=new D;function _(E,A,R){c.fromBufferAttribute(i,E),h.fromBufferAttribute(i,A),d.fromBufferAttribute(i,R),u.fromBufferAttribute(s,E),p.fromBufferAttribute(s,A),m.fromBufferAttribute(s,R),h.sub(c),d.sub(c),p.sub(u),m.sub(u);let I=1/(p.x*m.y-m.x*p.y);isFinite(I)&&(g.copy(h).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(I),f.copy(d).multiplyScalar(p.x).addScaledVector(h,-m.x).multiplyScalar(I),o[E].add(g),o[A].add(g),o[R].add(g),l[E].add(f),l[A].add(f),l[R].add(f))}let v=this.groups;v.length===0&&(v=[{start:0,count:t.count}]);for(let E=0,A=v.length;E<A;++E){let R=v[E],I=R.start;for(let T=I,U=I+R.count;T<U;T+=3)_(t.getX(T+0),t.getX(T+1),t.getX(T+2))}let x=new D,M=new D,S=new D,b=new D;function y(E){S.fromBufferAttribute(n,E),b.copy(S);let A=o[E];x.copy(A),x.sub(S.multiplyScalar(S.dot(A))).normalize(),M.crossVectors(b,A);let R=M.dot(l[E])<0?-1:1;a.setXYZW(E,x.x,x.y,x.z,R)}for(let E=0,A=v.length;E<A;++E){let R=v[E],I=R.start;for(let T=I,U=I+R.count;T<U;T+=3)y(t.getX(T+0)),y(t.getX(T+1)),y(t.getX(T+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0)i=new te(new Float32Array(3*e.count),3),this.setAttribute("normal",i);else for(let u=0,p=i.count;u<p;u++)i.setXYZ(u,0,0,0);let n=new D,s=new D,a=new D,o=new D,l=new D,c=new D,h=new D,d=new D;if(t)for(let u=0,p=t.count;u<p;u+=3){let m=t.getX(u+0),g=t.getX(u+1),f=t.getX(u+2);n.fromBufferAttribute(e,m),s.fromBufferAttribute(e,g),a.fromBufferAttribute(e,f),h.subVectors(a,s),d.subVectors(n,s),h.cross(d),o.fromBufferAttribute(i,m),l.fromBufferAttribute(i,g),c.fromBufferAttribute(i,f),o.add(h),l.add(h),c.add(h),i.setXYZ(m,o.x,o.y,o.z),i.setXYZ(g,l.x,l.y,l.z),i.setXYZ(f,c.x,c.y,c.z)}else for(let u=0,p=e.count;u<p;u+=3)n.fromBufferAttribute(e,u+0),s.fromBufferAttribute(e,u+1),a.fromBufferAttribute(e,u+2),h.subVectors(a,s),d.subVectors(n,s),h.cross(d),i.setXYZ(u+0,h.x,h.y,h.z),i.setXYZ(u+1,h.x,h.y,h.z),i.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Se.fromBufferAttribute(t,e),Se.normalize(),t.setXYZ(e,Se.x,Se.y,Se.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,d=o.normalized,u=new c.constructor(l.length*h),p=0,m=0;for(let g=0,f=l.length;g<f;g++){p=o.isInterleavedBufferAttribute?l[g]*o.data.stride+o.offset:l[g]*h;for(let _=0;_<h;_++)u[m++]=c[p++]}return new te(u,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new r,i=this.index.array,n=this.attributes;for(let o in n){let l=t(n[o],i);e.setAttribute(o,l)}let s=this.morphAttributes;for(let o in s){let l=[],c=s[o];for(let h=0,d=c.length;h<d;h++){let u=t(c[h],i);l.push(u)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let n={},s=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let d=0,u=c.length;d<u;d++){let p=c[d];h.push(p.toJSON(t.data))}h.length>0&&(n[l]=h,s=!0)}s&&(t.data.morphAttributes=n,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let n=t.attributes;for(let c in n){let h=n[c];this.setAttribute(c,h.clone(e))}let s=t.morphAttributes;for(let c in s){let h=[],d=s[c];for(let u=0,p=d.length;u<p;u++)h.push(d[u].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Mh=new Rt,Tn=new Rn,Gr=new Fe,Sh=new D,Wr=new D,Xr=new D,qr=new D,vl=new D,jr=new D,bh=new D,Yr=new D,zt=class extends Je{constructor(t=new Ot,e=new Ks){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,e=Object.keys(t);if(e.length>0){let i=t[e[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let n=0,s=i.length;n<s;n++){let a=i[n].name||String(n);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=n}}}}getVertexPosition(t,e){let i=this.geometry,n=i.attributes.position,s=i.morphAttributes.position,a=i.morphTargetsRelative;e.fromBufferAttribute(n,t);let o=this.morphTargetInfluences;if(s&&o){jr.set(0,0,0);for(let l=0,c=s.length;l<c;l++){let h=o[l],d=s[l];h!==0&&(vl.fromBufferAttribute(d,t),a?jr.addScaledVector(vl,h):jr.addScaledVector(vl.sub(e),h))}e.add(jr)}return e}raycast(t,e){let i=this.geometry,n=this.material,s=this.matrixWorld;if(n!==void 0){if(i.boundingSphere===null&&i.computeBoundingSphere(),Gr.copy(i.boundingSphere),Gr.applyMatrix4(s),Tn.copy(t.ray).recast(t.near),Gr.containsPoint(Tn.origin)===!1&&(Tn.intersectSphere(Gr,Sh)===null||Tn.origin.distanceToSquared(Sh)>(t.far-t.near)**2))return;Mh.copy(s).invert(),Tn.copy(t.ray).applyMatrix4(Mh),i.boundingBox!==null&&Tn.intersectsBox(i.boundingBox)===!1||this._computeIntersections(t,e,Tn)}}_computeIntersections(t,e,i){let n,s=this.geometry,a=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,h=s.attributes.uv1,d=s.attributes.normal,u=s.groups,p=s.drawRange;if(o!==null)if(Array.isArray(a))for(let m=0,g=u.length;m<g;m++){let f=u[m],_=a[f.materialIndex];for(let v=Math.max(f.start,p.start),x=Math.min(o.count,Math.min(f.start+f.count,p.start+p.count));v<x;v+=3)n=Zr(this,_,t,i,c,h,d,o.getX(v),o.getX(v+1),o.getX(v+2)),n&&(n.faceIndex=Math.floor(v/3),n.face.materialIndex=f.materialIndex,e.push(n))}else for(let m=Math.max(0,p.start),g=Math.min(o.count,p.start+p.count);m<g;m+=3)n=Zr(this,a,t,i,c,h,d,o.getX(m),o.getX(m+1),o.getX(m+2)),n&&(n.faceIndex=Math.floor(m/3),e.push(n));else if(l!==void 0)if(Array.isArray(a))for(let m=0,g=u.length;m<g;m++){let f=u[m],_=a[f.materialIndex];for(let v=Math.max(f.start,p.start),x=Math.min(l.count,Math.min(f.start+f.count,p.start+p.count));v<x;v+=3)n=Zr(this,_,t,i,c,h,d,v,v+1,v+2),n&&(n.faceIndex=Math.floor(v/3),n.face.materialIndex=f.materialIndex,e.push(n))}else for(let m=Math.max(0,p.start),g=Math.min(l.count,p.start+p.count);m<g;m+=3)n=Zr(this,a,t,i,c,h,d,m,m+1,m+2),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}};function Zr(r,t,e,i,n,s,a,o,l,c){r.getVertexPosition(o,Wr),r.getVertexPosition(l,Xr),r.getVertexPosition(c,qr);let h=(function(d,u,p,m,g,f,_,v){let x;if(x=u.side===1?m.intersectTriangle(_,f,g,!0,v):m.intersectTriangle(g,f,_,u.side===0,v),x===null)return null;Yr.copy(v),Yr.applyMatrix4(d.matrixWorld);let M=p.ray.origin.distanceTo(Yr);return M<p.near||M>p.far?null:{distance:M,point:Yr.clone(),object:d}})(r,t,e,i,Wr,Xr,qr,bh);if(h){let d=new D;Oi.getBarycoord(bh,Wr,Xr,qr,d),n&&(h.uv=Oi.getInterpolatedAttribute(n,o,l,c,d,new st)),s&&(h.uv1=Oi.getInterpolatedAttribute(s,o,l,c,d,new st)),a&&(h.normal=Oi.getInterpolatedAttribute(a,o,l,c,d,new D),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:l,c,normal:new D,materialIndex:0};Oi.getNormal(Wr,Xr,qr,u.normal),h.face=u,h.barycoord=d}return h}var Pn=class r extends Ot{constructor(t=1,e=1,i=1,n=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:n,heightSegments:s,depthSegments:a};let o=this;n=Math.floor(n),s=Math.floor(s),a=Math.floor(a);let l=[],c=[],h=[],d=[],u=0,p=0;function m(g,f,_,v,x,M,S,b,y,E,A){let R=M/y,I=S/E,T=M/2,U=S/2,F=b/2,O=y+1,V=E+1,X=0,q=0,Q=new D;for(let lt=0;lt<V;lt++){let ct=lt*I-U;for(let ot=0;ot<O;ot++){let $=ot*R-T;Q[g]=$*v,Q[f]=ct*x,Q[_]=F,c.push(Q.x,Q.y,Q.z),Q[g]=0,Q[f]=0,Q[_]=b>0?1:-1,h.push(Q.x,Q.y,Q.z),d.push(ot/y),d.push(1-lt/E),X+=1}}for(let lt=0;lt<E;lt++)for(let ct=0;ct<y;ct++){let ot=u+ct+O*lt,$=u+ct+O*(lt+1),tt=u+(ct+1)+O*(lt+1),et=u+(ct+1)+O*lt;l.push(ot,$,et),l.push($,tt,et),q+=6}o.addGroup(p,q,A),p+=q,u+=X}m("z","y","x",-1,-1,i,e,t,a,s,0),m("z","y","x",1,-1,i,e,-t,a,s,1),m("x","z","y",1,1,t,i,e,n,a,2),m("x","z","y",1,-1,t,i,-e,n,a,3),m("x","y","z",1,-1,t,e,i,n,s,4),m("x","y","z",-1,-1,t,e,-i,n,s,5),this.setIndex(l),this.setAttribute("position",new wt(c,3)),this.setAttribute("normal",new wt(h,3)),this.setAttribute("uv",new wt(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function zn(r){let t={};for(let e in r){t[e]={};for(let i in r[e]){let n=r[e][i];n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)?n.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=n.clone():Array.isArray(n)?t[e][i]=n.slice():t[e][i]=n}}return t}function Ie(r){let t={};for(let e=0;e<r.length;e++){let i=zn(r[e]);for(let n in i)t[n]=i[n]}return t}function xc(r){let t=r.getRenderTarget();return t===null?r.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Wt.workingColorSpace}var wu={clone:zn,merge:Ie},$e=class extends Cn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,this.fragmentShader=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=zn(t.uniforms),this.uniformsGroups=(function(e){let i=[];for(let n=0;n<e.length;n++)i.push(e[n].clone());return i})(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let n in this.uniforms){let s=this.uniforms[n].value;s&&s.isTexture?e.uniforms[n]={type:"t",value:s.toJSON(t).uuid}:s&&s.isColor?e.uniforms[n]={type:"c",value:s.getHex()}:s&&s.isVector2?e.uniforms[n]={type:"v2",value:s.toArray()}:s&&s.isVector3?e.uniforms[n]={type:"v3",value:s.toArray()}:s&&s.isVector4?e.uniforms[n]={type:"v4",value:s.toArray()}:s&&s.isMatrix3?e.uniforms[n]={type:"m3",value:s.toArray()}:s&&s.isMatrix4?e.uniforms[n]={type:"m4",value:s.toArray()}:e.uniforms[n]={value:s}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}},rn=class extends Je{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Rt,this.projectionMatrix=new Rt,this.projectionMatrixInverse=new Rt,this.coordinateSystem=Hi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},en=new D,Th=new st,wh=new st,Te=class extends rn{constructor(t=50,e=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=2*la*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(.5*ra*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return 2*la*Math.atan(Math.tan(.5*ra*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){en.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(en.x,en.y).multiplyScalar(-t/en.z),en.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(en.x,en.y).multiplyScalar(-t/en.z)}getViewSize(t,e){return this.getViewBounds(t,Th,wh),e.subVectors(wh,Th)}setViewOffset(t,e,i,n,s,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(.5*ra*this.fov)/this.zoom,i=2*e,n=this.aspect*i,s=-.5*n,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;s+=a.offsetX*n/l,e-=a.offsetY*i/c,n*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(s+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+n,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},rs=-90,da=class extends Je{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let n=new Te(rs,1,t,e);n.layers=this.layers,this.add(n);let s=new Te(rs,1,t,e);s.layers=this.layers,this.add(s);let a=new Te(rs,1,t,e);a.layers=this.layers,this.add(a);let o=new Te(rs,1,t,e);o.layers=this.layers,this.add(o);let l=new Te(rs,1,t,e);l.layers=this.layers,this.add(l);let c=new Te(rs,1,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,n,s,a,o,l]=e;for(let c of e)this.remove(c);if(t===Hi)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else{if(t!==js)throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1)}for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[s,a,o,l,c,h]=this.children,d=t.getRenderTarget(),u=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let g=i.texture.generateMipmaps;i.texture.generateMipmaps=!1,t.setRenderTarget(i,0,n),t.render(e,s),t.setRenderTarget(i,1,n),t.render(e,a),t.setRenderTarget(i,2,n),t.render(e,o),t.setRenderTarget(i,3,n),t.render(e,l),t.setRenderTarget(i,4,n),t.render(e,c),i.texture.generateMipmaps=g,t.setRenderTarget(i,5,n),t.render(e,h),t.setRenderTarget(d,u,p),t.xr.enabled=m,i.texture.needsPMREMUpdate=!0}},er=class extends Ue{constructor(t=[],e=301,i,n,s,a,o,l,c,h){super(t,e,i,n,s,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},pa=class extends Ne{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},n=[i,i,i,i,i,i];this.texture=new er(n),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},n=new Pn(5,5,5),s=new $e({name:"CubemapFromEquirect",uniforms:zn(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:1,blending:0});s.uniforms.tEquirect.value=e;let a=new zt(n,s),o=e.minFilter;return e.minFilter===Qe&&(e.minFilter=we),new da(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,i=!0,n=!0){let s=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,n);t.setRenderTarget(s)}},An=class extends Je{constructor(){super(),this.isGroup=!0,this.type="Group"}},ap={type:"move"},us=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new An,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new An,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new An,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let n=null,s=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let g of t.hand.values()){let f=e.getJointPose(g,i),_=this._getHandJoint(c,g);f!==null&&(_.matrix.fromArray(f.transform.matrix),_.matrix.decompose(_.position,_.rotation,_.scale),_.matrixWorldNeedsUpdate=!0,_.jointRadius=f.radius),_.visible=f!==null}let h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],u=h.position.distanceTo(d.position),p=.02,m=.005;c.inputState.pinching&&u>p+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&u<=p-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,i),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(n=e.getPose(t.targetRaySpace,i),n===null&&s!==null&&(n=s),n!==null&&(o.matrix.fromArray(n.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,n.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(n.linearVelocity)):o.hasLinearVelocity=!1,n.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(n.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(ap)))}return o!==null&&(o.visible=n!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new An;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}};var xi=class extends Je{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ke,this.environmentIntensity=1,this.environmentRotation=new Ke,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var Tm=new D;var wm=new D,Em=new D,Am=new D,Rm=new st,Cm=new st,Pm=new Rt,Im=new D,Lm=new D,Dm=new D,Um=new st,Nm=new st,Fm=new st;var Om=new D,Bm=new D;var zm=new D,km=new Jt,Hm=new Jt,Vm=new D,Gm=new Rt,Wm=new D,Xm=new Fe,qm=new Rt,jm=new Rn;var Gi=class extends Ue{constructor(t=null,e=1,i=1,n,s,a,o,l,c=1003,h=1003,d,u){super(null,a,o,l,c,h,n,s,d,u),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Ym=new Rt,Zm=new Rt;var Oe=class extends te{constructor(t,e,i,n=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=n}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Jm=new Rt,Km=new Rt;var $m=new ci,Qm=new Rt,tg=new zt,eg=new Fe;var _l=new D,op=new D,lp=new It,vi=class{constructor(t=new D(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,n){return this.normal.set(t,e,i),this.constant=n,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let n=_l.subVectors(i,e).cross(op.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let i=t.delta(_l),n=this.normal.dot(i);if(n===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let s=-(t.start.dot(this.normal)+this.constant)/n;return s<0||s>1?null:e.copy(t.start).addScaledVector(i,s)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||lp.getNormalMatrix(t),n=this.coplanarPoint(_l).applyMatrix4(t),s=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},wn=new Fe,cp=new st(.5,.5),Jr=new D,In=class{constructor(t=new vi,e=new vi,i=new vi,n=new vi,s=new vi,a=new vi){this.planes=[t,e,i,n,s,a]}set(t,e,i,n,s,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(n),o[4].copy(s),o[5].copy(a),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=2e3,i=!1){let n=this.planes,s=t.elements,a=s[0],o=s[1],l=s[2],c=s[3],h=s[4],d=s[5],u=s[6],p=s[7],m=s[8],g=s[9],f=s[10],_=s[11],v=s[12],x=s[13],M=s[14],S=s[15];if(n[0].setComponents(c-a,p-h,_-m,S-v).normalize(),n[1].setComponents(c+a,p+h,_+m,S+v).normalize(),n[2].setComponents(c+o,p+d,_+g,S+x).normalize(),n[3].setComponents(c-o,p-d,_-g,S-x).normalize(),i)n[4].setComponents(l,u,f,M).normalize(),n[5].setComponents(c-l,p-u,_-f,S-M).normalize();else if(n[4].setComponents(c-l,p-u,_-f,S-M).normalize(),e===Hi)n[5].setComponents(c+l,p+u,_+f,S+M).normalize();else{if(e!==js)throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);n[5].setComponents(l,u,f,M).normalize()}return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),wn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),wn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(wn)}intersectsSprite(t){wn.center.set(0,0,0);let e=cp.distanceTo(t.center);return wn.radius=.7071067811865476+e,wn.applyMatrix4(t.matrixWorld),this.intersectsSphere(wn)}intersectsSphere(t){let e=this.planes,i=t.center,n=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(i)<n)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let n=e[i];if(Jr.x=n.normal.x>0?t.max.x:t.min.x,Jr.y=n.normal.y>0?t.max.y:t.min.y,Jr.z=n.normal.z>0?t.max.z:t.min.z,n.distanceToPoint(Jr)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},mi=new Rt,gi=new In,fa=class r{constructor(){this.coordinateSystem=Hi}intersectsObject(t,e){if(!e.isArrayCamera||e.cameras.length===0)return!1;for(let i=0;i<e.cameras.length;i++){let n=e.cameras[i];if(mi.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),gi.setFromProjectionMatrix(mi,n.coordinateSystem,n.reversedDepth),gi.intersectsObject(t))return!0}return!1}intersectsSprite(t,e){if(!e||!e.cameras||e.cameras.length===0)return!1;for(let i=0;i<e.cameras.length;i++){let n=e.cameras[i];if(mi.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),gi.setFromProjectionMatrix(mi,n.coordinateSystem,n.reversedDepth),gi.intersectsSprite(t))return!0}return!1}intersectsSphere(t,e){if(!e||!e.cameras||e.cameras.length===0)return!1;for(let i=0;i<e.cameras.length;i++){let n=e.cameras[i];if(mi.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),gi.setFromProjectionMatrix(mi,n.coordinateSystem,n.reversedDepth),gi.intersectsSphere(t))return!0}return!1}intersectsBox(t,e){if(!e||!e.cameras||e.cameras.length===0)return!1;for(let i=0;i<e.cameras.length;i++){let n=e.cameras[i];if(mi.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),gi.setFromProjectionMatrix(mi,n.coordinateSystem,n.reversedDepth),gi.intersectsBox(t))return!0}return!1}containsPoint(t,e){if(!e||!e.cameras||e.cameras.length===0)return!1;for(let i=0;i<e.cameras.length;i++){let n=e.cameras[i];if(mi.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),gi.setFromProjectionMatrix(mi,n.coordinateSystem,n.reversedDepth),gi.containsPoint(t))return!0}return!1}clone(){return new r}};var Rl=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(t,e,i,n){let s=this.pool,a=this.list;this.index>=s.length&&s.push({start:-1,count:-1,z:-1,index:-1});let o=s[this.index];a.push(o),this.index++,o.start=t,o.count=e,o.z=i,o.index=n}reset(){this.list.length=0,this.index=0}},ig=new Rt,ng=new Ft(1,1,1),sg=new In,rg=new fa,ag=new ci,og=new Fe,lg=new D,cg=new D,hg=new D,ug=new Rl,dg=new zt;var pg=new D,fg=new D,mg=new Rt,gg=new Rn,vg=new Fe,_g=new D,xg=new D;var yg=new D,Mg=new D;var Sg=new Rt,bg=new Rn,Tg=new Fe,wg=new D;var Ln=class extends Ue{constructor(t,e,i=1014,n,s,a,o=1003,l=1003,c,h=1026,d=1){if(h!==xr&&h!==1027)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");super({width:t,height:e,depth:d},n,s,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new hs(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},ir=class extends Ue{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},ma=class r extends Ot{constructor(t=1,e=1,i=4,n=8,s=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:i,radialSegments:n,heightSegments:s},e=Math.max(0,e),i=Math.max(1,Math.floor(i)),n=Math.max(3,Math.floor(n)),s=Math.max(1,Math.floor(s));let a=[],o=[],l=[],c=[],h=e/2,d=Math.PI/2*t,u=e,p=2*d+u,m=2*i+s,g=n+1,f=new D,_=new D;for(let v=0;v<=m;v++){let x=0,M=0,S=0,b=0;if(v<=i){let A=v/i,R=A*Math.PI/2;M=-h-t*Math.cos(R),S=t*Math.sin(R),b=-t*Math.cos(R),x=A*d}else if(v<=i+s){let A=(v-i)/s;M=A*e-h,S=t,b=0,x=d+A*u}else{let A=(v-i-s)/i,R=A*Math.PI/2;M=h+t*Math.sin(R),S=t*Math.cos(R),b=t*Math.sin(R),x=d+u+A*d}let y=Math.max(0,Math.min(1,x/p)),E=0;v===0?E=.5/n:v===m&&(E=-.5/n);for(let A=0;A<=n;A++){let R=A/n,I=R*Math.PI*2,T=Math.sin(I),U=Math.cos(I);_.x=-S*U,_.y=M,_.z=S*T,o.push(_.x,_.y,_.z),f.set(-S*U,b,S*T),f.normalize(),l.push(f.x,f.y,f.z),c.push(R+E,y)}if(v>0){let A=(v-1)*g;for(let R=0;R<n;R++){let I=A+R,T=A+R+1,U=v*g+R,F=v*g+R+1;a.push(I,T,U),a.push(T,F,U)}}}this.setIndex(a),this.setAttribute("position",new wt(o,3)),this.setAttribute("normal",new wt(l,3)),this.setAttribute("uv",new wt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},ga=class r extends Ot{constructor(t=1,e=32,i=0,n=2*Math.PI){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:n},e=Math.max(3,e);let s=[],a=[],o=[],l=[],c=new D,h=new st;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let d=0,u=3;d<=e;d++,u+=3){let p=i+d/e*n;c.x=t*Math.cos(p),c.y=t*Math.sin(p),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[u]/t+1)/2,h.y=(a[u+1]/t+1)/2,l.push(h.x,h.y)}for(let d=1;d<=e;d++)s.push(d,d+1,0);this.setIndex(s),this.setAttribute("position",new wt(a,3)),this.setAttribute("normal",new wt(o,3)),this.setAttribute("uv",new wt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radius,t.segments,t.thetaStart,t.thetaLength)}},nr=class r extends Ot{constructor(t=1,e=1,i=1,n=32,s=1,a=!1,o=0,l=2*Math.PI){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:n,heightSegments:s,openEnded:a,thetaStart:o,thetaLength:l};let c=this;n=Math.floor(n),s=Math.floor(s);let h=[],d=[],u=[],p=[],m=0,g=[],f=i/2,_=0;function v(x){let M=m,S=new st,b=new D,y=0,E=x===!0?t:e,A=x===!0?1:-1;for(let I=1;I<=n;I++)d.push(0,f*A,0),u.push(0,A,0),p.push(.5,.5),m++;let R=m;for(let I=0;I<=n;I++){let T=I/n*l+o,U=Math.cos(T),F=Math.sin(T);b.x=E*F,b.y=f*A,b.z=E*U,d.push(b.x,b.y,b.z),u.push(0,A,0),S.x=.5*U+.5,S.y=.5*F*A+.5,p.push(S.x,S.y),m++}for(let I=0;I<n;I++){let T=M+I,U=R+I;x===!0?h.push(U,U+1,T):h.push(U+1,U,T),y+=3}c.addGroup(_,y,x===!0?1:2),_+=y}(function(){let x=new D,M=new D,S=0,b=(e-t)/i;for(let y=0;y<=s;y++){let E=[],A=y/s,R=A*(e-t)+t;for(let I=0;I<=n;I++){let T=I/n,U=T*l+o,F=Math.sin(U),O=Math.cos(U);M.x=R*F,M.y=-A*i+f,M.z=R*O,d.push(M.x,M.y,M.z),x.set(F,b,O).normalize(),u.push(x.x,x.y,x.z),p.push(T,1-A),E.push(m++)}g.push(E)}for(let y=0;y<n;y++)for(let E=0;E<s;E++){let A=g[E][y],R=g[E+1][y],I=g[E+1][y+1],T=g[E][y+1];(t>0||E!==0)&&(h.push(A,R,T),S+=3),(e>0||E!==s-1)&&(h.push(R,I,T),S+=3)}c.addGroup(_,S,0),_+=S})(),a===!1&&(t>0&&v(!0),e>0&&v(!1)),this.setIndex(h),this.setAttribute("position",new wt(d,3)),this.setAttribute("normal",new wt(u,3)),this.setAttribute("uv",new wt(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},va=class r extends nr{constructor(t=1,e=1,i=32,n=1,s=!1,a=0,o=2*Math.PI){super(0,t,e,i,n,s,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:n,openEnded:s,thetaStart:a,thetaLength:o}}static fromJSON(t){return new r(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},an=class r extends Ot{constructor(t=[],e=[],i=1,n=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:n};let s=[],a=[];function o(p,m,g,f){let _=f+1,v=[];for(let x=0;x<=_;x++){v[x]=[];let M=p.clone().lerp(g,x/_),S=m.clone().lerp(g,x/_),b=_-x;for(let y=0;y<=b;y++)v[x][y]=y===0&&x===_?M:M.clone().lerp(S,y/b)}for(let x=0;x<_;x++)for(let M=0;M<2*(_-x)-1;M++){let S=Math.floor(M/2);M%2==0?(l(v[x][S+1]),l(v[x+1][S]),l(v[x][S])):(l(v[x][S+1]),l(v[x+1][S+1]),l(v[x+1][S]))}}function l(p){s.push(p.x,p.y,p.z)}function c(p,m){let g=3*p;m.x=t[g+0],m.y=t[g+1],m.z=t[g+2]}function h(p,m,g,f){f<0&&p.x===1&&(a[m]=p.x-1),g.x===0&&g.z===0&&(a[m]=f/2/Math.PI+.5)}function d(p){return Math.atan2(p.z,-p.x)}function u(p){return Math.atan2(-p.y,Math.sqrt(p.x*p.x+p.z*p.z))}(function(p){let m=new D,g=new D,f=new D;for(let _=0;_<e.length;_+=3)c(e[_+0],m),c(e[_+1],g),c(e[_+2],f),o(m,g,f,p)})(n),(function(p){let m=new D;for(let g=0;g<s.length;g+=3)m.x=s[g+0],m.y=s[g+1],m.z=s[g+2],m.normalize().multiplyScalar(p),s[g+0]=m.x,s[g+1]=m.y,s[g+2]=m.z})(i),(function(){let p=new D;for(let m=0;m<s.length;m+=3){p.x=s[m+0],p.y=s[m+1],p.z=s[m+2];let g=d(p)/2/Math.PI+.5,f=u(p)/Math.PI+.5;a.push(g,1-f)}(function(){let m=new D,g=new D,f=new D,_=new D,v=new st,x=new st,M=new st;for(let S=0,b=0;S<s.length;S+=9,b+=6){m.set(s[S+0],s[S+1],s[S+2]),g.set(s[S+3],s[S+4],s[S+5]),f.set(s[S+6],s[S+7],s[S+8]),v.set(a[b+0],a[b+1]),x.set(a[b+2],a[b+3]),M.set(a[b+4],a[b+5]),_.copy(m).add(g).add(f).divideScalar(3);let y=d(_);h(v,b+0,m,y),h(x,b+2,g,y),h(M,b+4,f,y)}})(),(function(){for(let m=0;m<a.length;m+=6){let g=a[m+0],f=a[m+2],_=a[m+4],v=Math.max(g,f,_),x=Math.min(g,f,_);v>.9&&x<.1&&(g<.2&&(a[m+0]+=1),f<.2&&(a[m+2]+=1),_<.2&&(a[m+4]+=1))}})()})(),this.setAttribute("position",new wt(s,3)),this.setAttribute("normal",new wt(s.slice(),3)),this.setAttribute("uv",new wt(a,2)),n===0?this.computeVertexNormals():this.normalizeNormals()}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.vertices,t.indices,t.radius,t.details)}},_a=class r extends an{constructor(t=1,e=0){let i=(1+Math.sqrt(5))/2,n=1/i;super([-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-n,-i,0,-n,i,0,n,-i,0,n,i,-n,-i,0,-n,i,0,n,-i,0,n,i,0,-i,0,-n,i,0,-n,-i,0,n,i,0,n],[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9],t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new r(t.radius,t.detail)}},Kr=new D,$r=new D,xl=new D,Qr=new Oi,xa=class extends Ot{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){let n=Math.pow(10,4),s=Math.cos(ra*e),a=t.getIndex(),o=t.getAttribute("position"),l=a?a.count:o.count,c=[0,0,0],h=["a","b","c"],d=new Array(3),u={},p=[];for(let m=0;m<l;m+=3){a?(c[0]=a.getX(m),c[1]=a.getX(m+1),c[2]=a.getX(m+2)):(c[0]=m,c[1]=m+1,c[2]=m+2);let{a:g,b:f,c:_}=Qr;if(g.fromBufferAttribute(o,c[0]),f.fromBufferAttribute(o,c[1]),_.fromBufferAttribute(o,c[2]),Qr.getNormal(xl),d[0]=`${Math.round(g.x*n)},${Math.round(g.y*n)},${Math.round(g.z*n)}`,d[1]=`${Math.round(f.x*n)},${Math.round(f.y*n)},${Math.round(f.z*n)}`,d[2]=`${Math.round(_.x*n)},${Math.round(_.y*n)},${Math.round(_.z*n)}`,d[0]!==d[1]&&d[1]!==d[2]&&d[2]!==d[0])for(let v=0;v<3;v++){let x=(v+1)%3,M=d[v],S=d[x],b=Qr[h[v]],y=Qr[h[x]],E=`${M}_${S}`,A=`${S}_${M}`;A in u&&u[A]?(xl.dot(u[A].normal)<=s&&(p.push(b.x,b.y,b.z),p.push(y.x,y.y,y.z)),u[A]=null):E in u||(u[E]={index0:c[v],index1:c[x],normal:xl.clone()})}}for(let m in u)if(u[m]){let{index0:g,index1:f}=u[m];Kr.fromBufferAttribute(o,g),$r.fromBufferAttribute(o,f),p.push(Kr.x,Kr.y,Kr.z),p.push($r.x,$r.y,$r.z)}this.setAttribute("position",new wt(p,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}},Ge=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,n=this.getPoint(0),s=0;e.push(0);for(let a=1;a<=t;a++)i=this.getPoint(a/t),s+=i.distanceTo(n),e.push(s),n=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let i=this.getLengths(),n=0,s=i.length,a;a=e||t*i[s-1];let o,l=0,c=s-1;for(;l<=c;)if(n=Math.floor(l+(c-l)/2),o=i[n]-a,o<0)l=n+1;else{if(!(o>0)){c=n;break}c=n-1}if(n=c,i[n]===a)return n/(s-1);let h=i[n];return(n+(a-h)/(i[n+1]-h))/(s-1)}getTangent(t,e){let n=t-1e-4,s=t+1e-4;n<0&&(n=0),s>1&&(s=1);let a=this.getPoint(n),o=this.getPoint(s),l=e||(a.isVector2?new st:new D);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){let i=new D,n=[],s=[],a=[],o=new D,l=new Rt;for(let p=0;p<=t;p++){let m=p/t;n[p]=this.getTangentAt(m,new D)}s[0]=new D,a[0]=new D;let c=Number.MAX_VALUE,h=Math.abs(n[0].x),d=Math.abs(n[0].y),u=Math.abs(n[0].z);h<=c&&(c=h,i.set(1,0,0)),d<=c&&(c=d,i.set(0,1,0)),u<=c&&i.set(0,0,1),o.crossVectors(n[0],i).normalize(),s[0].crossVectors(n[0],o),a[0].crossVectors(n[0],s[0]);for(let p=1;p<=t;p++){if(s[p]=s[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(n[p-1],n[p]),o.length()>Number.EPSILON){o.normalize();let m=Math.acos(Nt(n[p-1].dot(n[p]),-1,1));s[p].applyMatrix4(l.makeRotationAxis(o,m))}a[p].crossVectors(n[p],s[p])}if(e===!0){let p=Math.acos(Nt(s[0].dot(s[t]),-1,1));p/=t,n[0].dot(o.crossVectors(s[0],s[t]))>0&&(p=-p);for(let m=1;m<=t;m++)s[m].applyMatrix4(l.makeRotationAxis(n[m],p*m)),a[m].crossVectors(n[m],s[m])}return{tangents:n,normals:s,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},ds=class extends Ge{constructor(t=0,e=0,i=1,n=1,s=0,a=2*Math.PI,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=n,this.aStartAngle=s,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new st){let i=e,n=2*Math.PI,s=this.aEndAngle-this.aStartAngle,a=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=n;for(;s>n;)s-=n;s<Number.EPSILON&&(s=a?0:n),this.aClockwise!==!0||a||(s===n?s=-n:s-=n);let o=this.aStartAngle+t*s,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),u=l-this.aX,p=c-this.aY;l=u*h-p*d+this.aX,c=u*d+p*h+this.aY}return i.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},ya=class extends ds{constructor(t,e,i,n,s,a){super(t,e,i,i,n,s,a),this.isArcCurve=!0,this.type="ArcCurve"}};function yc(){let r=0,t=0,e=0,i=0;function n(s,a,o,l){r=s,t=o,e=-3*s+3*a-2*o-l,i=2*s-2*a+o+l}return{initCatmullRom:function(s,a,o,l,c){n(a,o,c*(o-s),c*(l-a))},initNonuniformCatmullRom:function(s,a,o,l,c,h,d){let u=(a-s)/c-(o-s)/(c+h)+(o-a)/h,p=(o-a)/h-(l-a)/(h+d)+(l-o)/d;u*=h,p*=h,n(a,o,u,p)},calc:function(s){let a=s*s;return r+t*s+e*a+i*(a*s)}}}var ta=new D,yl=new yc,Ml=new yc,Sl=new yc,Ma=class extends Ge{constructor(t=[],e=!1,i="centripetal",n=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=n}getPoint(t,e=new D){let i=e,n=this.points,s=n.length,a=(s-(this.closed?0:1))*t,o,l,c=Math.floor(a),h=a-c;this.closed?c+=c>0?0:(Math.floor(Math.abs(c)/s)+1)*s:h===0&&c===s-1&&(c=s-2,h=1),this.closed||c>0?o=n[(c-1)%s]:(ta.subVectors(n[0],n[1]).add(n[0]),o=ta);let d=n[c%s],u=n[(c+1)%s];if(this.closed||c+2<s?l=n[(c+2)%s]:(ta.subVectors(n[s-1],n[s-2]).add(n[s-1]),l=ta),this.curveType==="centripetal"||this.curveType==="chordal"){let p=this.curveType==="chordal"?.5:.25,m=Math.pow(o.distanceToSquared(d),p),g=Math.pow(d.distanceToSquared(u),p),f=Math.pow(u.distanceToSquared(l),p);g<1e-4&&(g=1),m<1e-4&&(m=g),f<1e-4&&(f=g),yl.initNonuniformCatmullRom(o.x,d.x,u.x,l.x,m,g,f),Ml.initNonuniformCatmullRom(o.y,d.y,u.y,l.y,m,g,f),Sl.initNonuniformCatmullRom(o.z,d.z,u.z,l.z,m,g,f)}else this.curveType==="catmullrom"&&(yl.initCatmullRom(o.x,d.x,u.x,l.x,this.tension),Ml.initCatmullRom(o.y,d.y,u.y,l.y,this.tension),Sl.initCatmullRom(o.z,d.z,u.z,l.z,this.tension));return i.set(yl.calc(h),Ml.calc(h),Sl.calc(h)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(n.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let n=this.points[e];t.points.push(n.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(new D().fromArray(n))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Eh(r,t,e,i,n){let s=.5*(i-t),a=.5*(n-e),o=r*r;return(2*e-2*i+s+a)*(r*o)+(-3*e+3*i-2*s-a)*o+s*r+e}function Gs(r,t,e,i){return(function(n,s){let a=1-n;return a*a*s})(r,t)+(function(n,s){return 2*(1-n)*n*s})(r,e)+(function(n,s){return n*n*s})(r,i)}function Ws(r,t,e,i,n){return(function(s,a){let o=1-s;return o*o*o*a})(r,t)+(function(s,a){let o=1-s;return 3*o*o*s*a})(r,e)+(function(s,a){return 3*(1-s)*s*s*a})(r,i)+(function(s,a){return s*s*s*a})(r,n)}var sr=class extends Ge{constructor(t=new st,e=new st,i=new st,n=new st){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new st){let i=e,n=this.v0,s=this.v1,a=this.v2,o=this.v3;return i.set(Ws(t,n.x,s.x,a.x,o.x),Ws(t,n.y,s.y,a.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Sa=class extends Ge{constructor(t=new D,e=new D,i=new D,n=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new D){let i=e,n=this.v0,s=this.v1,a=this.v2,o=this.v3;return i.set(Ws(t,n.x,s.x,a.x,o.x),Ws(t,n.y,s.y,a.y,o.y),Ws(t,n.z,s.z,a.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},rr=class extends Ge{constructor(t=new st,e=new st){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new st){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new st){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ba=class extends Ge{constructor(t=new D,e=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new D){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new D){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ar=class extends Ge{constructor(t=new st,e=new st,i=new st){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new st){let i=e,n=this.v0,s=this.v1,a=this.v2;return i.set(Gs(t,n.x,s.x,a.x),Gs(t,n.y,s.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},or=class extends Ge{constructor(t=new D,e=new D,i=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new D){let i=e,n=this.v0,s=this.v1,a=this.v2;return i.set(Gs(t,n.x,s.x,a.x),Gs(t,n.y,s.y,a.y),Gs(t,n.z,s.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},lr=class extends Ge{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new st){let i=e,n=this.points,s=(n.length-1)*t,a=Math.floor(s),o=s-a,l=n[a===0?a:a-1],c=n[a],h=n[a>n.length-2?n.length-1:a+1],d=n[a>n.length-3?n.length-1:a+2];return i.set(Eh(o,l.x,c.x,h.x,d.x),Eh(o,l.y,c.y,h.y,d.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(n.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let n=this.points[e];t.points.push(n.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(new st().fromArray(n))}return this}},Ta=Object.freeze({__proto__:null,ArcCurve:ya,CatmullRomCurve3:Ma,CubicBezierCurve:sr,CubicBezierCurve3:Sa,EllipseCurve:ds,LineCurve:rr,LineCurve3:ba,QuadraticBezierCurve:ar,QuadraticBezierCurve3:or,SplineCurve:lr}),wa=class extends Ge{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Ta[i](e,t))}return this}getPoint(t,e){let i=t*this.getLength(),n=this.getCurveLengths(),s=0;for(;s<n.length;){if(n[s]>=i){let a=n[s]-i,o=this.curves[s],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}s++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let i=0,n=this.curves.length;i<n;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],i;for(let n=0,s=this.curves;n<s.length;n++){let a=s[n],o=a.isEllipseCurve?2*t:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];i&&i.equals(h)||(e.push(h),i=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let n=t.curves[e];this.curves.push(n.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){let n=this.curves[e];t.curves.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let n=t.curves[e];this.curves.push(new Ta[n.type]().fromJSON(n))}return this}},cr=class extends wa{constructor(t){super(),this.type="Path",this.currentPoint=new st,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let i=new rr(this.currentPoint.clone(),new st(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,n){let s=new ar(this.currentPoint.clone(),new st(t,e),new st(i,n));return this.curves.push(s),this.currentPoint.set(i,n),this}bezierCurveTo(t,e,i,n,s,a){let o=new sr(this.currentPoint.clone(),new st(t,e),new st(i,n),new st(s,a));return this.curves.push(o),this.currentPoint.set(s,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),i=new lr(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,n,s,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,i,n,s,a),this}absarc(t,e,i,n,s,a){return this.absellipse(t,e,i,i,n,s,a),this}ellipse(t,e,i,n,s,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,i,n,s,a,o,l),this}absellipse(t,e,i,n,s,a,o,l){let c=new ds(t,e,i,n,s,a,o,l);if(this.curves.length>0){let d=c.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},hr=class extends cr{constructor(t){super(t),this.uuid=Ss(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let i=0,n=this.holes.length;i<n;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let n=t.holes[e];this.holes.push(n.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){let n=this.holes[e];t.holes.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let n=t.holes[e];this.holes.push(new cr().fromJSON(n))}return this}};function hp(r,t,e=2){let i=t&&t.length,n=i?t[0]*e:r.length,s=Ah(r,0,n,e,!0),a=[];if(!s||s.next===s.prev)return a;let o,l,c;if(i&&(s=(function(h,d,u,p){let m=[];for(let g=0,f=d.length;g<f;g++){let _=Ah(h,d[g]*p,g<f-1?d[g+1]*p:h.length,p,!1);_===_.next&&(_.steiner=!0),m.push(_p(_))}m.sort(mp);for(let g=0;g<m.length;g++)u=gp(m[g],u);return u})(r,t,s,e)),r.length>80*e){o=1/0,l=1/0;let h=-1/0,d=-1/0;for(let u=e;u<n;u+=e){let p=r[u],m=r[u+1];p<o&&(o=p),m<l&&(l=m),p>h&&(h=p),m>d&&(d=m)}c=Math.max(h-o,d-l),c=c!==0?32767/c:0}return ur(s,a,e,o,l,c,0),a}function Ah(r,t,e,i,n){let s;if(n===(function(a,o,l,c){let h=0;for(let d=o,u=l-c;d<l;d+=c)h+=(a[u]-a[d])*(a[d+1]+a[u+1]),u=d;return h})(r,t,e,i)>0)for(let a=t;a<e;a+=i)s=Rh(a/i|0,r[a],r[a+1],s);else for(let a=e-i;a>=t;a-=i)s=Rh(a/i|0,r[a],r[a+1],s);return s&&ps(s,s.next)&&(pr(s),s=s.next),s}function Dn(r,t){if(!r)return r;t||(t=r);let e,i=r;do if(e=!1,i.steiner||!ps(i,i.next)&&ae(i.prev,i,i.next)!==0)i=i.next;else{if(pr(i),i=t=i.prev,i===i.next)break;e=!0}while(e||i!==t);return t}function ur(r,t,e,i,n,s,a){if(!r)return;!a&&s&&(function(l,c,h,d){let u=l;do u.z===0&&(u.z=Cl(u.x,u.y,c,h,d)),u.prevZ=u.prev,u.nextZ=u.next,u=u.next;while(u!==l);u.prevZ.nextZ=null,u.prevZ=null,(function(p){let m,g=1;do{let f,_=p;p=null;let v=null;for(m=0;_;){m++;let x=_,M=0;for(let b=0;b<g&&(M++,x=x.nextZ,x);b++);let S=g;for(;M>0||S>0&&x;)M!==0&&(S===0||!x||_.z<=x.z)?(f=_,_=_.nextZ,M--):(f=x,x=x.nextZ,S--),v?v.nextZ=f:p=f,f.prevZ=v,v=f;_=x}v.nextZ=null,g*=2}while(m>1)})(u)})(r,i,n,s);let o=r;for(;r.prev!==r.next;){let l=r.prev,c=r.next;if(s?dp(r,i,n,s):up(r))t.push(l.i,r.i,c.i),pr(r),r=c.next,o=c.next;else if((r=c)===o){a?a===1?ur(r=pp(Dn(r),t),t,e,i,n,s,2):a===2&&fp(r,t,e,i,n,s):ur(Dn(r),t,e,i,n,s,1);break}}}function up(r){let t=r.prev,e=r,i=r.next;if(ae(t,e,i)>=0)return!1;let n=t.x,s=e.x,a=i.x,o=t.y,l=e.y,c=i.y,h=Math.min(n,s,a),d=Math.min(o,l,c),u=Math.max(n,s,a),p=Math.max(o,l,c),m=i.next;for(;m!==t;){if(m.x>=h&&m.x<=u&&m.y>=d&&m.y<=p&&Vs(n,o,s,l,a,c,m.x,m.y)&&ae(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function dp(r,t,e,i){let n=r.prev,s=r,a=r.next;if(ae(n,s,a)>=0)return!1;let o=n.x,l=s.x,c=a.x,h=n.y,d=s.y,u=a.y,p=Math.min(o,l,c),m=Math.min(h,d,u),g=Math.max(o,l,c),f=Math.max(h,d,u),_=Cl(p,m,t,e,i),v=Cl(g,f,t,e,i),x=r.prevZ,M=r.nextZ;for(;x&&x.z>=_&&M&&M.z<=v;){if(x.x>=p&&x.x<=g&&x.y>=m&&x.y<=f&&x!==n&&x!==a&&Vs(o,h,l,d,c,u,x.x,x.y)&&ae(x.prev,x,x.next)>=0||(x=x.prevZ,M.x>=p&&M.x<=g&&M.y>=m&&M.y<=f&&M!==n&&M!==a&&Vs(o,h,l,d,c,u,M.x,M.y)&&ae(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;x&&x.z>=_;){if(x.x>=p&&x.x<=g&&x.y>=m&&x.y<=f&&x!==n&&x!==a&&Vs(o,h,l,d,c,u,x.x,x.y)&&ae(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;M&&M.z<=v;){if(M.x>=p&&M.x<=g&&M.y>=m&&M.y<=f&&M!==n&&M!==a&&Vs(o,h,l,d,c,u,M.x,M.y)&&ae(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function pp(r,t){let e=r;do{let i=e.prev,n=e.next.next;!ps(i,n)&&Au(i,e,e.next,n)&&dr(i,n)&&dr(n,i)&&(t.push(i.i,e.i,n.i),pr(e),pr(e.next),e=r=n),e=e.next}while(e!==r);return Dn(e)}function fp(r,t,e,i,n,s){let a=r;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&xp(a,o)){let l=Ru(a,o);return a=Dn(a,a.next),l=Dn(l,l.next),ur(a,t,e,i,n,s,0),void ur(l,t,e,i,n,s,0)}o=o.next}a=a.next}while(a!==r)}function mp(r,t){let e=r.x-t.x;return e===0&&(e=r.y-t.y,e===0)&&(e=(r.next.y-r.y)/(r.next.x-r.x)-(t.next.y-t.y)/(t.next.x-t.x)),e}function gp(r,t){let e=(function(n,s){let a=s,o=n.x,l=n.y,c,h=-1/0;if(ps(n,a))return a;do{if(ps(n,a.next))return a.next;if(l<=a.y&&l>=a.next.y&&a.next.y!==a.y){let g=a.x+(l-a.y)*(a.next.x-a.x)/(a.next.y-a.y);if(g<=o&&g>h&&(h=g,c=a.x<a.next.x?a:a.next,g===o))return c}a=a.next}while(a!==s);if(!c)return null;let d=c,u=c.x,p=c.y,m=1/0;a=c;do{if(o>=a.x&&a.x>=u&&o!==a.x&&Eu(l<p?o:h,l,u,p,l<p?h:o,l,a.x,a.y)){let g=Math.abs(l-a.y)/(o-a.x);dr(a,n)&&(g<m||g===m&&(a.x>c.x||a.x===c.x&&vp(c,a)))&&(c=a,m=g)}a=a.next}while(a!==d);return c})(r,t);if(!e)return t;let i=Ru(e,r);return Dn(i,i.next),Dn(e,e.next)}function vp(r,t){return ae(r.prev,r,t.prev)<0&&ae(t.next,r,r.next)<0}function Cl(r,t,e,i,n){return(r=1431655765&((r=858993459&((r=252645135&((r=16711935&((r=(r-e)*n|0)|r<<8))|r<<4))|r<<2))|r<<1))|(t=1431655765&((t=858993459&((t=252645135&((t=16711935&((t=(t-i)*n|0)|t<<8))|t<<4))|t<<2))|t<<1))<<1}function _p(r){let t=r,e=r;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==r);return e}function Eu(r,t,e,i,n,s,a,o){return(n-a)*(t-o)>=(r-a)*(s-o)&&(r-a)*(i-o)>=(e-a)*(t-o)&&(e-a)*(s-o)>=(n-a)*(i-o)}function Vs(r,t,e,i,n,s,a,o){return!(r===a&&t===o)&&Eu(r,t,e,i,n,s,a,o)}function xp(r,t){return r.next.i!==t.i&&r.prev.i!==t.i&&!(function(e,i){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==i.i&&n.next.i!==i.i&&Au(n,n.next,e,i))return!0;n=n.next}while(n!==e);return!1})(r,t)&&(dr(r,t)&&dr(t,r)&&(function(e,i){let n=e,s=!1,a=(e.x+i.x)/2,o=(e.y+i.y)/2;do n.y>o!=n.next.y>o&&n.next.y!==n.y&&a<(n.next.x-n.x)*(o-n.y)/(n.next.y-n.y)+n.x&&(s=!s),n=n.next;while(n!==e);return s})(r,t)&&(ae(r.prev,r,t.prev)||ae(r,t.prev,t))||ps(r,t)&&ae(r.prev,r,r.next)>0&&ae(t.prev,t,t.next)>0)}function ae(r,t,e){return(t.y-r.y)*(e.x-t.x)-(t.x-r.x)*(e.y-t.y)}function ps(r,t){return r.x===t.x&&r.y===t.y}function Au(r,t,e,i){let n=ia(ae(r,t,e)),s=ia(ae(r,t,i)),a=ia(ae(e,i,r)),o=ia(ae(e,i,t));return n!==s&&a!==o||!(n!==0||!ea(r,e,t))||!(s!==0||!ea(r,i,t))||!(a!==0||!ea(e,r,i))||!(o!==0||!ea(e,t,i))}function ea(r,t,e){return t.x<=Math.max(r.x,e.x)&&t.x>=Math.min(r.x,e.x)&&t.y<=Math.max(r.y,e.y)&&t.y>=Math.min(r.y,e.y)}function ia(r){return r>0?1:r<0?-1:0}function dr(r,t){return ae(r.prev,r,r.next)<0?ae(r,t,r.next)>=0&&ae(r,r.prev,t)>=0:ae(r,t,r.prev)<0||ae(r,r.next,t)<0}function Ru(r,t){let e=Pl(r.i,r.x,r.y),i=Pl(t.i,t.x,t.y),n=r.next,s=t.prev;return r.next=t,t.prev=r,e.next=n,n.prev=e,i.next=e,e.prev=i,s.next=i,i.prev=s,i}function Rh(r,t,e,i){let n=Pl(r,t,e);return i?(n.next=i.next,n.prev=i,i.next.prev=n,i.next=n):(n.prev=n,n.next=n),n}function pr(r){r.next.prev=r.prev,r.prev.next=r.next,r.prevZ&&(r.prevZ.nextZ=r.nextZ),r.nextZ&&(r.nextZ.prevZ=r.prevZ)}function Pl(r,t,e){return{i:r,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}var Il=class{static triangulate(t,e,i=2){return hp(t,e,i)}},_i=class r{static area(t){let e=t.length,i=0;for(let n=e-1,s=0;s<e;n=s++)i+=t[n].x*t[s].y-t[s].x*t[n].y;return .5*i}static isClockWise(t){return r.area(t)<0}static triangulateShape(t,e){let i=[],n=[],s=[];Ch(t),Ph(i,t);let a=t.length;e.forEach(Ch);for(let l=0;l<e.length;l++)n.push(a),a+=e[l].length,Ph(i,e[l]);let o=Il.triangulate(i,n);for(let l=0;l<o.length;l+=3)s.push(o.slice(l,l+3));return s}};function Ch(r){let t=r.length;t>2&&r[t-1].equals(r[0])&&r.pop()}function Ph(r,t){for(let e=0;e<t.length;e++)r.push(t[e].x),r.push(t[e].y)}var Ea=class r extends Ot{constructor(t=new hr([new st(.5,.5),new st(-.5,.5),new st(-.5,-.5),new st(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let i=this,n=[],s=[];for(let o=0,l=t.length;o<l;o++)a(t[o]);function a(o){let l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,d=e.depth!==void 0?e.depth:1,u=e.bevelEnabled===void 0||e.bevelEnabled,p=e.bevelThickness!==void 0?e.bevelThickness:.2,m=e.bevelSize!==void 0?e.bevelSize:p-.1,g=e.bevelOffset!==void 0?e.bevelOffset:0,f=e.bevelSegments!==void 0?e.bevelSegments:3,_=e.extrudePath,v=e.UVGenerator!==void 0?e.UVGenerator:yp,x,M,S,b,y,E=!1;_&&(x=_.getSpacedPoints(h),E=!0,u=!1,M=_.computeFrenetFrames(h,!1),S=new D,b=new D,y=new D),u||(f=0,p=0,m=0,g=0);let A=o.extractPoints(c),R=A.shape,I=A.holes;if(!_i.isClockWise(R)){R=R.reverse();for(let z=0,w=I.length;z<w;z++){let N=I[z];_i.isClockWise(N)&&(I[z]=N.reverse())}}function T(z){let w=10000000000000001e-36,N=z[0];for(let H=1;H<=z.length;H++){let B=H%z.length,J=z[B],W=J.x-N.x,j=J.y-N.y,rt=W*W+j*j,dt=Math.max(Math.abs(J.x),Math.abs(J.y),Math.abs(N.x),Math.abs(N.y));rt<=w*dt*dt?(z.splice(B,1),H--):N=J}}T(R),I.forEach(T);let U=I.length,F=R;for(let z=0;z<U;z++){let w=I[z];R=R.concat(w)}function O(z,w,N){return w||console.error("THREE.ExtrudeGeometry: vec does not exist"),z.clone().addScaledVector(w,N)}let V=R.length;function X(z,w,N){let H,B,J,W=z.x-w.x,j=z.y-w.y,rt=N.x-z.x,dt=N.y-z.y,at=W*W+j*j,gt=W*dt-j*rt;if(Math.abs(gt)>Number.EPSILON){let yt=Math.sqrt(at),bt=Math.sqrt(rt*rt+dt*dt),kt=w.x-j/yt,qt=w.y+W/yt,jt=((N.x-dt/bt-kt)*dt-(N.y+rt/bt-qt)*rt)/(W*dt-j*rt);H=kt+W*jt-z.x,B=qt+j*jt-z.y;let pt=H*H+B*B;if(pt<=2)return new st(H,B);J=Math.sqrt(pt/2)}else{let yt=!1;W>Number.EPSILON?rt>Number.EPSILON&&(yt=!0):W<-Number.EPSILON?rt<-Number.EPSILON&&(yt=!0):Math.sign(j)===Math.sign(dt)&&(yt=!0),yt?(H=-j,B=W,J=Math.sqrt(at)):(H=W,B=j,J=Math.sqrt(at/2))}return new st(H/J,B/J)}let q=[];for(let z=0,w=F.length,N=w-1,H=z+1;z<w;z++,N++,H++)N===w&&(N=0),H===w&&(H=0),q[z]=X(F[z],F[N],F[H]);let Q=[],lt,ct,ot=q.concat();for(let z=0,w=U;z<w;z++){let N=I[z];lt=[];for(let H=0,B=N.length,J=B-1,W=H+1;H<B;H++,J++,W++)J===B&&(J=0),W===B&&(W=0),lt[H]=X(N[H],N[J],N[W]);Q.push(lt),ot=ot.concat(lt)}if(f===0)ct=_i.triangulateShape(F,I);else{let z=[],w=[];for(let N=0;N<f;N++){let H=N/f,B=p*Math.cos(H*Math.PI/2),J=m*Math.sin(H*Math.PI/2)+g;for(let W=0,j=F.length;W<j;W++){let rt=O(F[W],q[W],J);ht(rt.x,rt.y,-B),H===0&&z.push(rt)}for(let W=0,j=U;W<j;W++){let rt=I[W];lt=Q[W];let dt=[];for(let at=0,gt=rt.length;at<gt;at++){let yt=O(rt[at],lt[at],J);ht(yt.x,yt.y,-B),H===0&&dt.push(yt)}H===0&&w.push(dt)}}ct=_i.triangulateShape(z,w)}let $=ct.length,tt=m+g;for(let z=0;z<V;z++){let w=u?O(R[z],ot[z],tt):R[z];E?(b.copy(M.normals[0]).multiplyScalar(w.x),S.copy(M.binormals[0]).multiplyScalar(w.y),y.copy(x[0]).add(b).add(S),ht(y.x,y.y,y.z)):ht(w.x,w.y,0)}for(let z=1;z<=h;z++)for(let w=0;w<V;w++){let N=u?O(R[w],ot[w],tt):R[w];E?(b.copy(M.normals[z]).multiplyScalar(N.x),S.copy(M.binormals[z]).multiplyScalar(N.y),y.copy(x[z]).add(b).add(S),ht(y.x,y.y,y.z)):ht(N.x,N.y,d/h*z)}for(let z=f-1;z>=0;z--){let w=z/f,N=p*Math.cos(w*Math.PI/2),H=m*Math.sin(w*Math.PI/2)+g;for(let B=0,J=F.length;B<J;B++){let W=O(F[B],q[B],H);ht(W.x,W.y,d+N)}for(let B=0,J=I.length;B<J;B++){let W=I[B];lt=Q[B];for(let j=0,rt=W.length;j<rt;j++){let dt=O(W[j],lt[j],H);E?ht(dt.x,dt.y+x[h-1].y,x[h-1].x+N):ht(dt.x,dt.y,d+N)}}}function et(z,w){let N=z.length;for(;--N>=0;){let H=N,B=N-1;B<0&&(B=z.length-1);for(let J=0,W=h+2*f;J<W;J++){let j=V*J,rt=V*(J+1);C(w+H+j,w+B+j,w+B+rt,w+H+rt)}}}function ht(z,w,N){l.push(z),l.push(w),l.push(N)}function vt(z,w,N){P(z),P(w),P(N);let H=n.length/3,B=v.generateTopUV(i,n,H-3,H-2,H-1);G(B[0]),G(B[1]),G(B[2])}function C(z,w,N,H){P(z),P(w),P(H),P(w),P(N),P(H);let B=n.length/3,J=v.generateSideWallUV(i,n,B-6,B-3,B-2,B-1);G(J[0]),G(J[1]),G(J[3]),G(J[1]),G(J[2]),G(J[3])}function P(z){n.push(l[3*z+0]),n.push(l[3*z+1]),n.push(l[3*z+2])}function G(z){s.push(z.x),s.push(z.y)}(function(){let z=n.length/3;if(u){let w=0,N=V*w;for(let H=0;H<$;H++){let B=ct[H];vt(B[2]+N,B[1]+N,B[0]+N)}w=h+2*f,N=V*w;for(let H=0;H<$;H++){let B=ct[H];vt(B[0]+N,B[1]+N,B[2]+N)}}else{for(let w=0;w<$;w++){let N=ct[w];vt(N[2],N[1],N[0])}for(let w=0;w<$;w++){let N=ct[w];vt(N[0]+V*h,N[1]+V*h,N[2]+V*h)}}i.addGroup(z,n.length/3-z,0)})(),(function(){let z=n.length/3,w=0;et(F,w),w+=F.length;for(let N=0,H=I.length;N<H;N++){let B=I[N];et(B,w),w+=B.length}i.addGroup(z,n.length/3-z,1)})()}this.setAttribute("position",new wt(n,3)),this.setAttribute("uv",new wt(s,2)),this.computeVertexNormals()}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return(function(e,i,n){if(n.shapes=[],Array.isArray(e))for(let s=0,a=e.length;s<a;s++){let o=e[s];n.shapes.push(o.uuid)}else n.shapes.push(e.uuid);return n.options=Object.assign({},i),i.extrudePath!==void 0&&(n.options.extrudePath=i.extrudePath.toJSON()),n})(this.parameters.shapes,this.parameters.options,t)}static fromJSON(t,e){let i=[];for(let s=0,a=t.shapes.length;s<a;s++){let o=e[t.shapes[s]];i.push(o)}let n=t.options.extrudePath;return n!==void 0&&(t.options.extrudePath=new Ta[n.type]().fromJSON(n)),new r(i,t.options)}},yp={generateTopUV:function(r,t,e,i,n){let s=t[3*e],a=t[3*e+1],o=t[3*i],l=t[3*i+1],c=t[3*n],h=t[3*n+1];return[new st(s,a),new st(o,l),new st(c,h)]},generateSideWallUV:function(r,t,e,i,n,s){let a=t[3*e],o=t[3*e+1],l=t[3*e+2],c=t[3*i],h=t[3*i+1],d=t[3*i+2],u=t[3*n],p=t[3*n+1],m=t[3*n+2],g=t[3*s],f=t[3*s+1],_=t[3*s+2];return Math.abs(o-h)<Math.abs(a-c)?[new st(a,1-l),new st(c,1-d),new st(u,1-m),new st(g,1-_)]:[new st(o,1-l),new st(h,1-d),new st(p,1-m),new st(f,1-_)]}},Aa=class r extends an{constructor(t=1,e=0){let i=(1+Math.sqrt(5))/2;super([-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new r(t.radius,t.detail)}},Ra=class r extends Ot{constructor(t=[new st(0,-.5),new st(.5,0),new st(0,.5)],e=12,i=0,n=2*Math.PI){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:i,phiLength:n},e=Math.floor(e),n=Nt(n,0,2*Math.PI);let s=[],a=[],o=[],l=[],c=[],h=1/e,d=new D,u=new st,p=new D,m=new D,g=new D,f=0,_=0;for(let v=0;v<=t.length-1;v++)switch(v){case 0:f=t[v+1].x-t[v].x,_=t[v+1].y-t[v].y,p.x=1*_,p.y=-f,p.z=0*_,g.copy(p),p.normalize(),l.push(p.x,p.y,p.z);break;case t.length-1:l.push(g.x,g.y,g.z);break;default:f=t[v+1].x-t[v].x,_=t[v+1].y-t[v].y,p.x=1*_,p.y=-f,p.z=0*_,m.copy(p),p.x+=g.x,p.y+=g.y,p.z+=g.z,p.normalize(),l.push(p.x,p.y,p.z),g.copy(m)}for(let v=0;v<=e;v++){let x=i+v*h*n,M=Math.sin(x),S=Math.cos(x);for(let b=0;b<=t.length-1;b++){d.x=t[b].x*M,d.y=t[b].y,d.z=t[b].x*S,a.push(d.x,d.y,d.z),u.x=v/e,u.y=b/(t.length-1),o.push(u.x,u.y);let y=l[3*b+0]*M,E=l[3*b+1],A=l[3*b+0]*S;c.push(y,E,A)}}for(let v=0;v<e;v++)for(let x=0;x<t.length-1;x++){let M=x+v*t.length,S=M,b=M+t.length,y=M+t.length+1,E=M+1;s.push(S,b,E),s.push(y,E,b)}this.setIndex(s),this.setAttribute("position",new wt(a,3)),this.setAttribute("uv",new wt(o,2)),this.setAttribute("normal",new wt(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.points,t.segments,t.phiStart,t.phiLength)}},Ca=class r extends an{constructor(t=1,e=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new r(t.radius,t.detail)}},fs=class r extends Ot{constructor(t=1,e=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:n};let s=t/2,a=e/2,o=Math.floor(i),l=Math.floor(n),c=o+1,h=l+1,d=t/o,u=e/l,p=[],m=[],g=[],f=[];for(let _=0;_<h;_++){let v=_*u-a;for(let x=0;x<c;x++){let M=x*d-s;m.push(M,-v,0),g.push(0,0,1),f.push(x/o),f.push(1-_/l)}}for(let _=0;_<l;_++)for(let v=0;v<o;v++){let x=v+c*_,M=v+c*(_+1),S=v+1+c*(_+1),b=v+1+c*_;p.push(x,M,b),p.push(M,S,b)}this.setIndex(p),this.setAttribute("position",new wt(m,3)),this.setAttribute("normal",new wt(g,3)),this.setAttribute("uv",new wt(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.width,t.height,t.widthSegments,t.heightSegments)}},Pa=class r extends Ot{constructor(t=.5,e=1,i=32,n=1,s=0,a=2*Math.PI){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:i,phiSegments:n,thetaStart:s,thetaLength:a},i=Math.max(3,i);let o=[],l=[],c=[],h=[],d=t,u=(e-t)/(n=Math.max(1,n)),p=new D,m=new st;for(let g=0;g<=n;g++){for(let f=0;f<=i;f++){let _=s+f/i*a;p.x=d*Math.cos(_),p.y=d*Math.sin(_),l.push(p.x,p.y,p.z),c.push(0,0,1),m.x=(p.x/e+1)/2,m.y=(p.y/e+1)/2,h.push(m.x,m.y)}d+=u}for(let g=0;g<n;g++){let f=g*(i+1);for(let _=0;_<i;_++){let v=_+f,x=v,M=v+i+1,S=v+i+2,b=v+1;o.push(x,M,b),o.push(M,S,b)}}this.setIndex(o),this.setAttribute("position",new wt(l,3)),this.setAttribute("normal",new wt(c,3)),this.setAttribute("uv",new wt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},Ia=class r extends Ot{constructor(t=new hr([new st(0,.5),new st(-.5,-.5),new st(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let i=[],n=[],s=[],a=[],o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;function c(h){let d=n.length/3,u=h.extractPoints(e),p=u.shape,m=u.holes;_i.isClockWise(p)===!1&&(p=p.reverse());for(let f=0,_=m.length;f<_;f++){let v=m[f];_i.isClockWise(v)===!0&&(m[f]=v.reverse())}let g=_i.triangulateShape(p,m);for(let f=0,_=m.length;f<_;f++){let v=m[f];p=p.concat(v)}for(let f=0,_=p.length;f<_;f++){let v=p[f];n.push(v.x,v.y,0),s.push(0,0,1),a.push(v.x,v.y)}for(let f=0,_=g.length;f<_;f++){let v=g[f],x=v[0]+d,M=v[1]+d,S=v[2]+d;i.push(x,M,S),l+=3}}this.setIndex(i),this.setAttribute("position",new wt(n,3)),this.setAttribute("normal",new wt(s,3)),this.setAttribute("uv",new wt(a,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return(function(e,i){if(i.shapes=[],Array.isArray(e))for(let n=0,s=e.length;n<s;n++){let a=e[n];i.shapes.push(a.uuid)}else i.shapes.push(e.uuid);return i})(this.parameters.shapes,t)}static fromJSON(t,e){let i=[];for(let n=0,s=t.shapes.length;n<s;n++){let a=e[t.shapes[n]];i.push(a)}return new r(i,t.curveSegments)}},ms=class r extends Ot{constructor(t=1,e=32,i=16,n=0,s=2*Math.PI,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:n,phiLength:s,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],d=new D,u=new D,p=[],m=[],g=[],f=[];for(let _=0;_<=i;_++){let v=[],x=_/i,M=0;_===0&&a===0?M=.5/e:_===i&&l===Math.PI&&(M=-.5/e);for(let S=0;S<=e;S++){let b=S/e;d.x=-t*Math.cos(n+b*s)*Math.sin(a+x*o),d.y=t*Math.cos(a+x*o),d.z=t*Math.sin(n+b*s)*Math.sin(a+x*o),m.push(d.x,d.y,d.z),u.copy(d).normalize(),g.push(u.x,u.y,u.z),f.push(b+M,1-x),v.push(c++)}h.push(v)}for(let _=0;_<i;_++)for(let v=0;v<e;v++){let x=h[_][v+1],M=h[_][v],S=h[_+1][v],b=h[_+1][v+1];(_!==0||a>0)&&p.push(x,M,b),(_!==i-1||l<Math.PI)&&p.push(M,S,b)}this.setIndex(p),this.setAttribute("position",new wt(m,3)),this.setAttribute("normal",new wt(g,3)),this.setAttribute("uv",new wt(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},La=class r extends an{constructor(t=1,e=0){super([1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],[2,1,0,0,3,2,1,3,0,2,3,1],t,e),this.type="TetrahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new r(t.radius,t.detail)}},Da=class r extends Ot{constructor(t=1,e=.4,i=12,n=48,s=2*Math.PI){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:n,arc:s},i=Math.floor(i),n=Math.floor(n);let a=[],o=[],l=[],c=[],h=new D,d=new D,u=new D;for(let p=0;p<=i;p++)for(let m=0;m<=n;m++){let g=m/n*s,f=p/i*Math.PI*2;d.x=(t+e*Math.cos(f))*Math.cos(g),d.y=(t+e*Math.cos(f))*Math.sin(g),d.z=e*Math.sin(f),o.push(d.x,d.y,d.z),h.x=t*Math.cos(g),h.y=t*Math.sin(g),u.subVectors(d,h).normalize(),l.push(u.x,u.y,u.z),c.push(m/n),c.push(p/i)}for(let p=1;p<=i;p++)for(let m=1;m<=n;m++){let g=(n+1)*p+m-1,f=(n+1)*(p-1)+m-1,_=(n+1)*(p-1)+m,v=(n+1)*p+m;a.push(g,f,v),a.push(f,_,v)}this.setIndex(a),this.setAttribute("position",new wt(o,3)),this.setAttribute("normal",new wt(l,3)),this.setAttribute("uv",new wt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}},Ua=class r extends Ot{constructor(t=1,e=.4,i=64,n=8,s=2,a=3){super(),this.type="TorusKnotGeometry",this.parameters={radius:t,tube:e,tubularSegments:i,radialSegments:n,p:s,q:a},i=Math.floor(i),n=Math.floor(n);let o=[],l=[],c=[],h=[],d=new D,u=new D,p=new D,m=new D,g=new D,f=new D,_=new D;for(let x=0;x<=i;++x){let M=x/i*s*Math.PI*2;v(M,s,a,t,p),v(M+.01,s,a,t,m),f.subVectors(m,p),_.addVectors(m,p),g.crossVectors(f,_),_.crossVectors(g,f),g.normalize(),_.normalize();for(let S=0;S<=n;++S){let b=S/n*Math.PI*2,y=-e*Math.cos(b),E=e*Math.sin(b);d.x=p.x+(y*_.x+E*g.x),d.y=p.y+(y*_.y+E*g.y),d.z=p.z+(y*_.z+E*g.z),l.push(d.x,d.y,d.z),u.subVectors(d,p).normalize(),c.push(u.x,u.y,u.z),h.push(x/i),h.push(S/n)}}for(let x=1;x<=i;x++)for(let M=1;M<=n;M++){let S=(n+1)*(x-1)+(M-1),b=(n+1)*x+(M-1),y=(n+1)*x+M,E=(n+1)*(x-1)+M;o.push(S,b,E),o.push(b,y,E)}function v(x,M,S,b,y){let E=Math.cos(x),A=Math.sin(x),R=S/M*x,I=Math.cos(R);y.x=b*(2+I)*.5*E,y.y=b*(2+I)*A*.5,y.z=b*Math.sin(R)*.5}this.setIndex(o),this.setAttribute("position",new wt(l,3)),this.setAttribute("normal",new wt(c,3)),this.setAttribute("uv",new wt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radius,t.tube,t.tubularSegments,t.radialSegments,t.p,t.q)}},Na=class r extends Ot{constructor(t=new or(new D(-1,-1,0),new D(-1,1,0),new D(1,1,0)),e=64,i=1,n=8,s=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:i,radialSegments:n,closed:s};let a=t.computeFrenetFrames(e,s);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new D,l=new D,c=new st,h=new D,d=[],u=[],p=[],m=[];function g(f){h=t.getPointAt(f/e,h);let _=a.normals[f],v=a.binormals[f];for(let x=0;x<=n;x++){let M=x/n*Math.PI*2,S=Math.sin(M),b=-Math.cos(M);l.x=b*_.x+S*v.x,l.y=b*_.y+S*v.y,l.z=b*_.z+S*v.z,l.normalize(),u.push(l.x,l.y,l.z),o.x=h.x+i*l.x,o.y=h.y+i*l.y,o.z=h.z+i*l.z,d.push(o.x,o.y,o.z)}}(function(){for(let f=0;f<e;f++)g(f);g(s===!1?e:0),(function(){for(let f=0;f<=e;f++)for(let _=0;_<=n;_++)c.x=f/e,c.y=_/n,p.push(c.x,c.y)})(),(function(){for(let f=1;f<=e;f++)for(let _=1;_<=n;_++){let v=(n+1)*(f-1)+(_-1),x=(n+1)*f+(_-1),M=(n+1)*f+_,S=(n+1)*(f-1)+_;m.push(v,x,S),m.push(x,M,S)}})()})(),this.setIndex(m),this.setAttribute("position",new wt(d,3)),this.setAttribute("normal",new wt(u,3)),this.setAttribute("uv",new wt(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new r(new Ta[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}},Fa=class extends Ot{constructor(t=null){if(super(),this.type="WireframeGeometry",this.parameters={geometry:t},t!==null){let e=[],i=new Set,n=new D,s=new D;if(t.index!==null){let a=t.attributes.position,o=t.index,l=t.groups;l.length===0&&(l=[{start:0,count:o.count,materialIndex:0}]);for(let c=0,h=l.length;c<h;++c){let d=l[c],u=d.start;for(let p=u,m=u+d.count;p<m;p+=3)for(let g=0;g<3;g++){let f=o.getX(p+g),_=o.getX(p+(g+1)%3);n.fromBufferAttribute(a,f),s.fromBufferAttribute(a,_),Ih(n,s,i)===!0&&(e.push(n.x,n.y,n.z),e.push(s.x,s.y,s.z))}}}else{let a=t.attributes.position;for(let o=0,l=a.count/3;o<l;o++)for(let c=0;c<3;c++){let h=3*o+c,d=3*o+(c+1)%3;n.fromBufferAttribute(a,h),s.fromBufferAttribute(a,d),Ih(n,s,i)===!0&&(e.push(n.x,n.y,n.z),e.push(s.x,s.y,s.z))}}this.setAttribute("position",new wt(e,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}};function Ih(r,t,e){let i=`${r.x},${r.y},${r.z}-${t.x},${t.y},${t.z}`,n=`${t.x},${t.y},${t.z}-${r.x},${r.y},${r.z}`;return e.has(i)!==!0&&e.has(n)!==!0&&(e.add(i),e.add(n),!0)}var Eg=Object.freeze({__proto__:null,BoxGeometry:Pn,CapsuleGeometry:ma,CircleGeometry:ga,ConeGeometry:va,CylinderGeometry:nr,DodecahedronGeometry:_a,EdgesGeometry:xa,ExtrudeGeometry:Ea,IcosahedronGeometry:Aa,LatheGeometry:Ra,OctahedronGeometry:Ca,PlaneGeometry:fs,PolyhedronGeometry:an,RingGeometry:Pa,ShapeGeometry:Ia,SphereGeometry:ms,TetrahedronGeometry:La,TorusGeometry:Da,TorusKnotGeometry:Ua,TubeGeometry:Na,WireframeGeometry:Fa});var Un=class extends $e{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Oa=class extends Cn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Ba=class extends Cn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function na(r,t){return r&&r.constructor!==t?typeof t.BYTES_PER_ELEMENT=="number"?new t(r):Array.prototype.slice.call(r):r}function Mp(r){return ArrayBuffer.isView(r)&&!(r instanceof DataView)}var Nn=class{constructor(t,e,i,n){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=n!==void 0?n:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,n=e[i],s=e[i-1];i:{t:{let a;e:{n:if(!(t<n)){for(let o=i+2;;){if(n===void 0){if(t<s)break n;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(s=n,n=e[++i],t<n)break t}a=e.length;break e}if(!(t>=s)){let o=e[1];t<o&&(i=2,s=o);for(let l=i-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(n=s,s=e[--i-1],t>=s)break t}a=i,i=0;break e}break i}for(;i<a;){let o=i+a>>>1;t<e[o]?a=o:i=o+1}if(n=e[i],s=e[i-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,s,n)}return this.interpolate_(i,s,t,n)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,n=this.valueSize,s=t*n;for(let a=0;a!==n;++a)e[a]=i[s+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},za=class extends Nn{constructor(t,e,i,n){super(t,e,i,n),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Tl,endingEnd:Tl}}intervalChanged_(t,e,i){let n=this.parameterPositions,s=t-2,a=t+1,o=n[s],l=n[a];if(o===void 0)switch(this.getSettings_().endingStart){case wl:s=t,o=2*e-i;break;case El:s=n.length-2,o=e+n[s]-n[s+1];break;default:s=t,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case wl:a=t,l=2*i-e;break;case El:a=1,l=i+n[1]-n[0];break;default:a=t-1,l=e}let c=.5*(i-e),h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-i),this._offsetPrev=s*h,this._offsetNext=a*h}interpolate_(t,e,i,n){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,d=this._offsetNext,u=this._weightPrev,p=this._weightNext,m=(i-e)/(n-e),g=m*m,f=g*m,_=-u*f+2*u*g-u*m,v=(1+u)*f+(-1.5-2*u)*g+(-.5+u)*m+1,x=(-1-p)*f+(1.5+p)*g+.5*m,M=p*f-p*g;for(let S=0;S!==o;++S)s[S]=_*a[h+S]+v*a[c+S]+x*a[l+S]+M*a[d+S];return s}},ka=class extends Nn{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(i-e)/(n-e),d=1-h;for(let u=0;u!==o;++u)s[u]=a[c+u]*d+a[l+u]*h;return s}},Ha=class extends Nn{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t){return this.copySampleValue_(t-1)}},He=class{constructor(t,e,i,n){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=na(e,this.TimeBufferType),this.values=na(i,this.ValueBufferType),this.setInterpolation(n||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:na(t.times,Array),values:na(t.values,Array)};let n=t.getInterpolation();n!==t.DefaultInterpolation&&(i.interpolation=n)}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Ha(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new ka(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new za(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Xs:e=this.InterpolantFactoryMethodDiscrete;break;case oa:e=this.InterpolantFactoryMethodLinear;break;case sa:e=this.InterpolantFactoryMethodSmooth}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0){if(t===this.DefaultInterpolation)throw new Error(i);this.setInterpolation(this.DefaultInterpolation)}return console.warn("THREE.KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Xs;case this.InterpolantFactoryMethodLinear:return oa;case this.InterpolantFactoryMethodSmooth:return sa}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]*=t}return this}trim(t,e){let i=this.times,n=i.length,s=0,a=n-1;for(;s!==n&&i[s]<t;)++s;for(;a!==-1&&i[a]>e;)--a;if(++a,s!==0||a!==n){s>=a&&(a=Math.max(a,1),s=a-1);let o=this.getValueSize();this.times=i.slice(s,a),this.values=this.values.slice(s*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,n=this.values,s=i.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==s;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(n!==void 0&&Mp(n))for(let o=0,l=n.length;o!==l;++o){let c=n[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),n=this.getInterpolation()===sa,s=t.length-1,a=1;for(let o=1;o<s;++o){let l=!1,c=t[o];if(c!==t[o+1]&&(o!==1||c!==t[0]))if(n)l=!0;else{let h=o*i,d=h-i,u=h+i;for(let p=0;p!==i;++p){let m=e[h+p];if(m!==e[d+p]||m!==e[u+p]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let h=o*i,d=a*i;for(let u=0;u!==i;++u)e[d+u]=e[h+u]}++a}}if(s>0){t[a]=t[s];for(let o=s*i,l=a*i,c=0;c!==i;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=new this.constructor(this.name,t,e);return i.createInterpolant=this.createInterpolant,i}};He.prototype.ValueTypeName="",He.prototype.TimeBufferType=Float32Array,He.prototype.ValueBufferType=Float32Array,He.prototype.DefaultInterpolation=oa;var nn=class extends He{constructor(t,e,i){super(t,e,i)}};nn.prototype.ValueTypeName="bool",nn.prototype.ValueBufferType=Array,nn.prototype.DefaultInterpolation=Xs,nn.prototype.InterpolantFactoryMethodLinear=void 0,nn.prototype.InterpolantFactoryMethodSmooth=void 0;var Va=class extends He{constructor(t,e,i,n){super(t,e,i,n)}};Va.prototype.ValueTypeName="color";var Ga=class extends He{constructor(t,e,i,n){super(t,e,i,n)}};Ga.prototype.ValueTypeName="number";var Wa=class extends Nn{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-e)/(n-e),c=t*o;for(let h=c+o;c!==h;c+=4)li.slerpFlat(s,0,a,c-o,a,c,l);return s}},fr=class extends He{constructor(t,e,i,n){super(t,e,i,n)}InterpolantFactoryMethodLinear(t){return new Wa(this.times,this.values,this.getValueSize(),t)}};fr.prototype.ValueTypeName="quaternion",fr.prototype.InterpolantFactoryMethodSmooth=void 0;var sn=class extends He{constructor(t,e,i){super(t,e,i)}};sn.prototype.ValueTypeName="string",sn.prototype.ValueBufferType=Array,sn.prototype.DefaultInterpolation=Xs,sn.prototype.InterpolantFactoryMethodLinear=void 0,sn.prototype.InterpolantFactoryMethodSmooth=void 0;var Xa=class extends He{constructor(t,e,i,n){super(t,e,i,n)}};Xa.prototype.ValueTypeName="vector";var qa=class{constructor(t,e,i){let n=this,s,a=!1,o=0,l=0,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this.abortController=new AbortController,this.itemStart=function(h){l++,a===!1&&n.onStart!==void 0&&n.onStart(h,o,l),a=!0},this.itemEnd=function(h){o++,n.onProgress!==void 0&&n.onProgress(h,o,l),o===l&&(a=!1,n.onLoad!==void 0&&n.onLoad())},this.itemError=function(h){n.onError!==void 0&&n.onError(h)},this.resolveURL=function(h){return s?s(h):h},this.setURLModifier=function(h){return s=h,this},this.addHandler=function(h,d){return c.push(h,d),this},this.removeHandler=function(h){let d=c.indexOf(h);return d!==-1&&c.splice(d,2),this},this.getHandler=function(h){for(let d=0,u=c.length;d<u;d+=2){let p=c[d],m=c[d+1];if(p.global&&(p.lastIndex=0),p.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},Cu=new qa,ja=class{constructor(t){this.manager=t!==void 0?t:Cu,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let i=this;return new Promise(function(n,s){i.load(t,n,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};ja.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ag=new Rt,Rg=new D,Cg=new D;var Pg=new Rt,Ig=new D,Lg=new D;var on=class extends rn{constructor(t=-1,e=1,i=1,n=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=n,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,n,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2,s=i-t,a=i+t,o=n+e,l=n-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,a=s+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var hi=class extends Ot{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var Dg=new Rt,Ug=new Rt,Ng=new Rt;var Ya=class extends Te{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var Fg=new D,Og=new li,Bg=new D,zg=new D,kg=new D;var Hg=new D,Vg=new li,Gg=new D,Wg=new D;var Mc="\\[\\]\\.:\\/",Sp=new RegExp("["+Mc+"]","g"),bl="[^"+Mc+"]",bp="[^"+Mc.replace("\\.","")+"]",Tp=new RegExp("^"+/((?:WC+[\/:])*)/.source.replace("WC",bl)+/(WCOD+)?/.source.replace("WCOD",bp)+/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",bl)+/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",bl)+"$"),wp=["material","materials","bones","map"],Qt=class r{constructor(t,e,i){this.path=e,this.parsedPath=i||r.parseTrackName(e),this.node=r.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new r.Composite(t,e,i):new r(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Sp,"")}static parseTrackName(t){let e=Tp.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},n=i.nodeName&&i.nodeName.lastIndexOf(".");if(n!==void 0&&n!==-1){let s=i.nodeName.substring(n+1);wp.indexOf(s)!==-1&&(i.nodeName=i.nodeName.substring(0,n),i.objectName=s)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(s){for(let a=0;a<s.length;a++){let o=s[a];if(o.name===e||o.uuid===e)return o;let l=i(o.children);if(l)return l}return null},n=i(t.children);if(n)return n}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)t[e++]=i[n]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)i[n]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)i[n]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)i[n]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,n=e.propertyName,s=e.propertyIndex;if(t||(t=r.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t)return void console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material)return void console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);if(!t.material.materials)return void console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);t=t.material.materials;break;case"bones":if(!t.skeleton)return void console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material)return void console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);if(!t.material.map)return void console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);t=t.material.map;break;default:if(t[i]===void 0)return void console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);t=t[i]}if(c!==void 0){if(t[c]===void 0)return void console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);t=t[c]}}let a=t[n];if(a===void 0){let c=e.nodeName;return void console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+n+" but it wasn't found.",t)}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(n==="morphTargetInfluences"){if(!t.geometry)return void console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);if(!t.geometry.morphAttributes)return void console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);t.morphTargetDictionary[s]!==void 0&&(s=t.morphTargetDictionary[s])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=s}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=n;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Qt.Composite=class{constructor(r,t,e){let i=e||Qt.parseTrackName(t);this._targetGroup=r,this._bindings=r.subscribe_(t,i)}getValue(r,t){this.bind();let e=this._targetGroup.nCachedObjects_,i=this._bindings[e];i!==void 0&&i.getValue(r,t)}setValue(r,t){let e=this._bindings;for(let i=this._targetGroup.nCachedObjects_,n=e.length;i!==n;++i)e[i].setValue(r,t)}bind(){let r=this._bindings;for(let t=this._targetGroup.nCachedObjects_,e=r.length;t!==e;++t)r[t].bind()}unbind(){let r=this._bindings;for(let t=this._targetGroup.nCachedObjects_,e=r.length;t!==e;++t)r[t].unbind()}},Qt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},Qt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},Qt.prototype.GetterByBindingType=[Qt.prototype._getValue_direct,Qt.prototype._getValue_array,Qt.prototype._getValue_arrayElement,Qt.prototype._getValue_toArray],Qt.prototype.SetterByBindingTypeAndVersioning=[[Qt.prototype._setValue_direct,Qt.prototype._setValue_direct_setNeedsUpdate,Qt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Qt.prototype._setValue_array,Qt.prototype._setValue_array_setNeedsUpdate,Qt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Qt.prototype._setValue_arrayElement,Qt.prototype._setValue_arrayElement_setNeedsUpdate,Qt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Qt.prototype._setValue_fromArray,Qt.prototype._setValue_fromArray_setNeedsUpdate,Qt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Xg=new Float32Array(1);var qg=new Rt;var jg=new st;var Yg=new D,Zg=new D,Jg=new D,Kg=new D,$g=new D,Qg=new D,t0=new D;var e0=new D;var i0=new D,n0=new Rt,s0=new Rt;var r0=new D,a0=new Ft,o0=new Ft;var l0=new D,c0=new D,h0=new D;var u0=new D,d0=new rn;var p0=new ci;var f0=new D;function Sc(r,t,e,i){let n=(function(s){switch(s){case Xi:case Bl:return{byteLength:1,components:1};case xs:case zl:case cn:return{byteLength:2,components:1};case co:case ho:return{byteLength:2,components:4};case qi:case lo:case Mi:return{byteLength:4,components:1};case kl:case Hl:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)})(i);switch(e){case 1021:return r*t;case Ms:case uo:return r*t/n.components*n.byteLength;case 1030:case 1031:return r*t*2/n.components*n.byteLength;case 1022:return r*t*3/n.components*n.byteLength;case We:case 1033:return r*t*4/n.components*n.byteLength;case 33776:case 33777:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*8;case 33778:case 33779:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*16;case 35841:case 35843:return Math.max(r,16)*Math.max(t,8)/4;case 35840:case 35842:return Math.max(r,8)*Math.max(t,8)/2;case 36196:case 37492:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*8;case 37496:case 37808:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*16;case 37809:return Math.floor((r+4)/5)*Math.floor((t+3)/4)*16;case 37810:return Math.floor((r+4)/5)*Math.floor((t+4)/5)*16;case 37811:return Math.floor((r+5)/6)*Math.floor((t+4)/5)*16;case 37812:return Math.floor((r+5)/6)*Math.floor((t+5)/6)*16;case 37813:return Math.floor((r+7)/8)*Math.floor((t+4)/5)*16;case 37814:return Math.floor((r+7)/8)*Math.floor((t+5)/6)*16;case 37815:return Math.floor((r+7)/8)*Math.floor((t+7)/8)*16;case 37816:return Math.floor((r+9)/10)*Math.floor((t+4)/5)*16;case 37817:return Math.floor((r+9)/10)*Math.floor((t+5)/6)*16;case 37818:return Math.floor((r+9)/10)*Math.floor((t+7)/8)*16;case 37819:return Math.floor((r+9)/10)*Math.floor((t+9)/10)*16;case 37820:return Math.floor((r+11)/12)*Math.floor((t+9)/10)*16;case 37821:return Math.floor((r+11)/12)*Math.floor((t+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(r/4)*Math.ceil(t/4)*16;case 36283:case 36284:return Math.ceil(r/4)*Math.ceil(t/4)*8;case 36285:case 36286:return Math.ceil(r/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}})),typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function Qu(){let r=null,t=!1,e=null,i=null;function n(s,a){e(s,a),i=r.requestAnimationFrame(n)}return{start:function(){t!==!0&&e!==null&&(i=r.requestAnimationFrame(n),t=!0)},stop:function(){r.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){r=s}}}function Ap(r){let t=new WeakMap;return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(e){e.isInterleavedBufferAttribute&&(e=e.data);let i=t.get(e);i&&(r.deleteBuffer(i.buffer),t.delete(e))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let s=t.get(e);return void((!s||s.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version}))}let n=t.get(e);if(n===void 0)t.set(e,(function(s,a){let o=s.array,l=s.usage,c=o.byteLength,h=r.createBuffer(),d;if(r.bindBuffer(a,h),r.bufferData(a,o,l),s.onUploadCallback(),o instanceof Float32Array)d=r.FLOAT;else if(typeof Float16Array<"u"&&o instanceof Float16Array)d=r.HALF_FLOAT;else if(o instanceof Uint16Array)d=s.isFloat16BufferAttribute?r.HALF_FLOAT:r.UNSIGNED_SHORT;else if(o instanceof Int16Array)d=r.SHORT;else if(o instanceof Uint32Array)d=r.UNSIGNED_INT;else if(o instanceof Int32Array)d=r.INT;else if(o instanceof Int8Array)d=r.BYTE;else if(o instanceof Uint8Array)d=r.UNSIGNED_BYTE;else{if(!(o instanceof Uint8ClampedArray))throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+o);d=r.UNSIGNED_BYTE}return{buffer:h,type:d,bytesPerElement:o.BYTES_PER_ELEMENT,version:s.version,size:c}})(e,i));else if(n.version<e.version){if(n.size!==e.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");(function(s,a,o){let l=a.array,c=a.updateRanges;if(r.bindBuffer(o,s),c.length===0)r.bufferSubData(o,0,l);else{c.sort((d,u)=>d.start-u.start);let h=0;for(let d=1;d<c.length;d++){let u=c[h],p=c[d];p.start<=u.start+u.count+1?u.count=Math.max(u.count,p.start+p.count-u.start):(++h,c[h]=p)}c.length=h+1;for(let d=0,u=c.length;d<u;d++){let p=c[d];r.bufferSubData(o,p.start*l.BYTES_PER_ELEMENT,l,p.start,p.count)}a.clearUpdateRanges()}a.onUploadCallback()})(n.buffer,e,i),n.version=e.version}}}}var Lt={alphahash_fragment:`#ifdef USE_ALPHAHASH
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
}`},ut={common:{diffuse:{value:new Ft(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new It},alphaMap:{value:null},alphaMapTransform:{value:new It},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new It}},envmap:{envMap:{value:null},envMapRotation:{value:new It},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new It}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new It}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new It},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new It},normalScale:{value:new st(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new It},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new It}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new It}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new It}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ft(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ft(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new It},alphaTest:{value:0},uvTransform:{value:new It}},sprite:{diffuse:{value:new Ft(16777215)},opacity:{value:1},center:{value:new st(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new It},alphaMap:{value:null},alphaMapTransform:{value:new It},alphaTest:{value:0}}},Si={basic:{uniforms:Ie([ut.common,ut.specularmap,ut.envmap,ut.aomap,ut.lightmap,ut.fog]),vertexShader:Lt.meshbasic_vert,fragmentShader:Lt.meshbasic_frag},lambert:{uniforms:Ie([ut.common,ut.specularmap,ut.envmap,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.fog,ut.lights,{emissive:{value:new Ft(0)}}]),vertexShader:Lt.meshlambert_vert,fragmentShader:Lt.meshlambert_frag},phong:{uniforms:Ie([ut.common,ut.specularmap,ut.envmap,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.fog,ut.lights,{emissive:{value:new Ft(0)},specular:{value:new Ft(1118481)},shininess:{value:30}}]),vertexShader:Lt.meshphong_vert,fragmentShader:Lt.meshphong_frag},standard:{uniforms:Ie([ut.common,ut.envmap,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.roughnessmap,ut.metalnessmap,ut.fog,ut.lights,{emissive:{value:new Ft(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Lt.meshphysical_vert,fragmentShader:Lt.meshphysical_frag},toon:{uniforms:Ie([ut.common,ut.aomap,ut.lightmap,ut.emissivemap,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.gradientmap,ut.fog,ut.lights,{emissive:{value:new Ft(0)}}]),vertexShader:Lt.meshtoon_vert,fragmentShader:Lt.meshtoon_frag},matcap:{uniforms:Ie([ut.common,ut.bumpmap,ut.normalmap,ut.displacementmap,ut.fog,{matcap:{value:null}}]),vertexShader:Lt.meshmatcap_vert,fragmentShader:Lt.meshmatcap_frag},points:{uniforms:Ie([ut.points,ut.fog]),vertexShader:Lt.points_vert,fragmentShader:Lt.points_frag},dashed:{uniforms:Ie([ut.common,ut.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Lt.linedashed_vert,fragmentShader:Lt.linedashed_frag},depth:{uniforms:Ie([ut.common,ut.displacementmap]),vertexShader:Lt.depth_vert,fragmentShader:Lt.depth_frag},normal:{uniforms:Ie([ut.common,ut.bumpmap,ut.normalmap,ut.displacementmap,{opacity:{value:1}}]),vertexShader:Lt.meshnormal_vert,fragmentShader:Lt.meshnormal_frag},sprite:{uniforms:Ie([ut.sprite,ut.fog]),vertexShader:Lt.sprite_vert,fragmentShader:Lt.sprite_frag},background:{uniforms:{uvTransform:{value:new It},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Lt.background_vert,fragmentShader:Lt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new It}},vertexShader:Lt.backgroundCube_vert,fragmentShader:Lt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Lt.cube_vert,fragmentShader:Lt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Lt.equirect_vert,fragmentShader:Lt.equirect_frag},distanceRGBA:{uniforms:Ie([ut.common,ut.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Lt.distanceRGBA_vert,fragmentShader:Lt.distanceRGBA_frag},shadow:{uniforms:Ie([ut.lights,ut.fog,{color:{value:new Ft(0)},opacity:{value:1}}]),vertexShader:Lt.shadow_vert,fragmentShader:Lt.shadow_frag}};Si.physical={uniforms:Ie([Si.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new It},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new It},clearcoatNormalScale:{value:new st(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new It},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new It},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new It},sheen:{value:0},sheenColor:{value:new Ft(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new It},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new It},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new It},transmissionSamplerSize:{value:new st},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new It},attenuationDistance:{value:0},attenuationColor:{value:new Ft(0)},specularColor:{value:new Ft(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new It},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new It},anisotropyVector:{value:new st},anisotropyMap:{value:null},anisotropyMapTransform:{value:new It}}]),vertexShader:Lt.meshphysical_vert,fragmentShader:Lt.meshphysical_frag};var vo={r:0,b:0,g:0},kn=new Ke,Rp=new Rt;function Cp(r,t,e,i,n,s,a){let o=new Ft(0),l,c,h=s===!0?0:1,d=null,u=0,p=null;function m(f){let _=f.isScene===!0?f.background:null;return _&&_.isTexture&&(_=(f.backgroundBlurriness>0?e:t).get(_)),_}function g(f,_){f.getRGB(vo,xc(r)),i.buffers.color.setClear(vo.r,vo.g,vo.b,_,a)}return{getClearColor:function(){return o},setClearColor:function(f,_=1){o.set(f),h=_,g(o,h)},getClearAlpha:function(){return h},setClearAlpha:function(f){h=f,g(o,h)},render:function(f){let _=!1,v=m(f);v===null?g(o,h):v&&v.isColor&&(g(v,1),_=!0);let x=r.xr.getEnvironmentBlendMode();x==="additive"?i.buffers.color.setClear(0,0,0,1,a):x==="alpha-blend"&&i.buffers.color.setClear(0,0,0,0,a),(r.autoClear||_)&&(i.buffers.depth.setTest(!0),i.buffers.depth.setMask(!0),i.buffers.color.setMask(!0),r.clear(r.autoClearColor,r.autoClearDepth,r.autoClearStencil))},addToRenderList:function(f,_){let v=m(_);v&&(v.isCubeTexture||v.mapping===vr)?(c===void 0&&(c=new zt(new Pn(1,1,1),new $e({name:"BackgroundCubeMaterial",uniforms:zn(Si.backgroundCube.uniforms),vertexShader:Si.backgroundCube.vertexShader,fragmentShader:Si.backgroundCube.fragmentShader,side:de,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(x,M,S){this.matrixWorld.copyPosition(S.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),kn.copy(_.backgroundRotation),kn.x*=-1,kn.y*=-1,kn.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(kn.y*=-1,kn.z*=-1),c.material.uniforms.envMap.value=v,c.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,c.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Rp.makeRotationFromEuler(kn)),c.material.toneMapped=Wt.getTransfer(v.colorSpace)!==$t,d===v&&u===v.version&&p===r.toneMapping||(c.material.needsUpdate=!0,d=v,u=v.version,p=r.toneMapping),c.layers.enableAll(),f.unshift(c,c.geometry,c.material,0,0,null)):v&&v.isTexture&&(l===void 0&&(l=new zt(new fs(2,2),new $e({name:"BackgroundMaterial",uniforms:zn(Si.background.uniforms),vertexShader:Si.background.vertexShader,fragmentShader:Si.background.fragmentShader,side:gs,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=v,l.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,l.material.toneMapped=Wt.getTransfer(v.colorSpace)!==$t,v.matrixAutoUpdate===!0&&v.updateMatrix(),l.material.uniforms.uvTransform.value.copy(v.matrix),d===v&&u===v.version&&p===r.toneMapping||(l.material.needsUpdate=!0,d=v,u=v.version,p=r.toneMapping),l.layers.enableAll(),f.unshift(l,l.geometry,l.material,0,0,null))},dispose:function(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}}}function Pp(r,t){let e=r.getParameter(r.MAX_VERTEX_ATTRIBS),i={},n=c(null),s=n,a=!1;function o(_){return r.bindVertexArray(_)}function l(_){return r.deleteVertexArray(_)}function c(_){let v=[],x=[],M=[];for(let S=0;S<e;S++)v[S]=0,x[S]=0,M[S]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:v,enabledAttributes:x,attributeDivisors:M,object:_,attributes:{},index:null}}function h(){let _=s.newAttributes;for(let v=0,x=_.length;v<x;v++)_[v]=0}function d(_){u(_,0)}function u(_,v){let x=s.newAttributes,M=s.enabledAttributes,S=s.attributeDivisors;x[_]=1,M[_]===0&&(r.enableVertexAttribArray(_),M[_]=1),S[_]!==v&&(r.vertexAttribDivisor(_,v),S[_]=v)}function p(){let _=s.newAttributes,v=s.enabledAttributes;for(let x=0,M=v.length;x<M;x++)v[x]!==_[x]&&(r.disableVertexAttribArray(x),v[x]=0)}function m(_,v,x,M,S,b,y){y===!0?r.vertexAttribIPointer(_,v,x,S,b):r.vertexAttribPointer(_,v,x,M,S,b)}function g(){f(),a=!0,s!==n&&(s=n,o(s.object))}function f(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:function(_,v,x,M,S){let b=!1,y=(function(E,A,R){let I=R.wireframe===!0,T=i[E.id];T===void 0&&(T={},i[E.id]=T);let U=T[A.id];U===void 0&&(U={},T[A.id]=U);let F=U[I];return F===void 0&&(F=c(r.createVertexArray()),U[I]=F),F})(M,x,v);s!==y&&(s=y,o(s.object)),b=(function(E,A,R,I){let T=s.attributes,U=A.attributes,F=0,O=R.getAttributes();for(let V in O)if(O[V].location>=0){let X=T[V],q=U[V];if(q===void 0&&(V==="instanceMatrix"&&E.instanceMatrix&&(q=E.instanceMatrix),V==="instanceColor"&&E.instanceColor&&(q=E.instanceColor)),X===void 0||X.attribute!==q||q&&X.data!==q.data)return!0;F++}return s.attributesNum!==F||s.index!==I})(_,M,x,S),b&&(function(E,A,R,I){let T={},U=A.attributes,F=0,O=R.getAttributes();for(let V in O)if(O[V].location>=0){let X=U[V];X===void 0&&(V==="instanceMatrix"&&E.instanceMatrix&&(X=E.instanceMatrix),V==="instanceColor"&&E.instanceColor&&(X=E.instanceColor));let q={};q.attribute=X,X&&X.data&&(q.data=X.data),T[V]=q,F++}s.attributes=T,s.attributesNum=F,s.index=I})(_,M,x,S),S!==null&&t.update(S,r.ELEMENT_ARRAY_BUFFER),(b||a)&&(a=!1,(function(E,A,R,I){h();let T=I.attributes,U=R.getAttributes(),F=A.defaultAttributeValues;for(let O in U){let V=U[O];if(V.location>=0){let X=T[O];if(X===void 0&&(O==="instanceMatrix"&&E.instanceMatrix&&(X=E.instanceMatrix),O==="instanceColor"&&E.instanceColor&&(X=E.instanceColor)),X!==void 0){let q=X.normalized,Q=X.itemSize,lt=t.get(X);if(lt===void 0)continue;let ct=lt.buffer,ot=lt.type,$=lt.bytesPerElement,tt=ot===r.INT||ot===r.UNSIGNED_INT||X.gpuType===lo;if(X.isInterleavedBufferAttribute){let et=X.data,ht=et.stride,vt=X.offset;if(et.isInstancedInterleavedBuffer){for(let C=0;C<V.locationSize;C++)u(V.location+C,et.meshPerAttribute);E.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=et.meshPerAttribute*et.count)}else for(let C=0;C<V.locationSize;C++)d(V.location+C);r.bindBuffer(r.ARRAY_BUFFER,ct);for(let C=0;C<V.locationSize;C++)m(V.location+C,Q/V.locationSize,ot,q,ht*$,(vt+Q/V.locationSize*C)*$,tt)}else{if(X.isInstancedBufferAttribute){for(let et=0;et<V.locationSize;et++)u(V.location+et,X.meshPerAttribute);E.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=X.meshPerAttribute*X.count)}else for(let et=0;et<V.locationSize;et++)d(V.location+et);r.bindBuffer(r.ARRAY_BUFFER,ct);for(let et=0;et<V.locationSize;et++)m(V.location+et,Q/V.locationSize,ot,q,Q*$,Q/V.locationSize*et*$,tt)}}else if(F!==void 0){let q=F[O];if(q!==void 0)switch(q.length){case 2:r.vertexAttrib2fv(V.location,q);break;case 3:r.vertexAttrib3fv(V.location,q);break;case 4:r.vertexAttrib4fv(V.location,q);break;default:r.vertexAttrib1fv(V.location,q)}}}}p()})(_,v,x,M),S!==null&&r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,t.get(S).buffer))},reset:g,resetDefaultState:f,dispose:function(){g();for(let _ in i){let v=i[_];for(let x in v){let M=v[x];for(let S in M)l(M[S].object),delete M[S];delete v[x]}delete i[_]}},releaseStatesOfGeometry:function(_){if(i[_.id]===void 0)return;let v=i[_.id];for(let x in v){let M=v[x];for(let S in M)l(M[S].object),delete M[S];delete v[x]}delete i[_.id]},releaseStatesOfProgram:function(_){for(let v in i){let x=i[v];if(x[_.id]===void 0)continue;let M=x[_.id];for(let S in M)l(M[S].object),delete M[S];delete x[_.id]}},initAttributes:h,enableAttribute:d,disableUnusedAttributes:p}}function Ip(r,t,e){let i;function n(s,a,o){o!==0&&(r.drawArraysInstanced(i,s,a,o),e.update(a,i,o))}this.setMode=function(s){i=s},this.render=function(s,a){r.drawArrays(i,s,a),e.update(a,i,1)},this.renderInstances=n,this.renderMultiDraw=function(s,a,o){if(o===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,s,0,a,0,o);let l=0;for(let c=0;c<o;c++)l+=a[c];e.update(l,i,1)},this.renderMultiDrawInstances=function(s,a,o,l){if(o===0)return;let c=t.get("WEBGL_multi_draw");if(c===null)for(let h=0;h<s.length;h++)n(s[h],a[h],l[h]);else{c.multiDrawArraysInstancedWEBGL(i,s,0,a,0,l,0,o);let h=0;for(let d=0;d<o;d++)h+=a[d]*l[d];e.update(h,i,1)}}}function Lp(r,t,e,i){let n;function s(u){if(u==="highp"){if(r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.HIGH_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.HIGH_FLOAT).precision>0)return"highp";u="mediump"}return u==="mediump"&&r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.MEDIUM_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let a=e.precision!==void 0?e.precision:"highp",o=s(a);o!==a&&(console.warn("THREE.WebGLRenderer:",a,"not supported, using",o,"instead."),a=o);let l=e.logarithmicDepthBuffer===!0,c=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),h=r.getParameter(r.MAX_TEXTURE_IMAGE_UNITS),d=r.getParameter(r.MAX_VERTEX_TEXTURE_IMAGE_UNITS);return{isWebGL2:!0,getMaxAnisotropy:function(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){let u=t.get("EXT_texture_filter_anisotropic");n=r.getParameter(u.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n},getMaxPrecision:s,textureFormatReadable:function(u){return u===We||i.convert(u)===r.getParameter(r.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(u){let p=u===cn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(u!==Xi&&i.convert(u)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_TYPE)&&u!==Mi&&!p)},precision:a,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:h,maxVertexTextures:d,maxTextureSize:r.getParameter(r.MAX_TEXTURE_SIZE),maxCubemapSize:r.getParameter(r.MAX_CUBE_MAP_TEXTURE_SIZE),maxAttributes:r.getParameter(r.MAX_VERTEX_ATTRIBS),maxVertexUniforms:r.getParameter(r.MAX_VERTEX_UNIFORM_VECTORS),maxVaryings:r.getParameter(r.MAX_VARYING_VECTORS),maxFragmentUniforms:r.getParameter(r.MAX_FRAGMENT_UNIFORM_VECTORS),vertexTextures:d>0,maxSamples:r.getParameter(r.MAX_SAMPLES)}}function Dp(r){let t=this,e=null,i=0,n=!1,s=!1,a=new vi,o=new It,l={value:null,needsUpdate:!1};function c(h,d,u,p){let m=h!==null?h.length:0,g=null;if(m!==0){if(g=l.value,p!==!0||g===null){let f=u+4*m,_=d.matrixWorldInverse;o.getNormalMatrix(_),(g===null||g.length<f)&&(g=new Float32Array(f));for(let v=0,x=u;v!==m;++v,x+=4)a.copy(h[v]).applyMatrix4(_,o),a.normal.toArray(g,x),g[x+3]=a.constant}l.value=g,l.needsUpdate=!0}return t.numPlanes=m,t.numIntersection=0,g}this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,d){let u=h.length!==0||d||i!==0||n;return n=d,i=h.length,u},this.beginShadows=function(){s=!0,c(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(h,d){e=c(h,d,0)},this.setState=function(h,d,u){let p=h.clippingPlanes,m=h.clipIntersection,g=h.clipShadows,f=r.get(h);if(!n||p===null||p.length===0||s&&!g)s?c(null):(function(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0})();else{let _=s?0:i,v=4*_,x=f.clippingState||null;l.value=x,x=c(p,d,v,u);for(let M=0;M!==v;++M)x[M]=e[M];f.clippingState=x,this.numIntersection=m?this.numPlanes:0,this.numPlanes+=_}}}function Up(r){let t=new WeakMap;function e(n,s){return s===ro?n.mapping=_s:s===ao&&(n.mapping=Fn),n}function i(n){let s=n.target;s.removeEventListener("dispose",i);let a=t.get(s);a!==void 0&&(t.delete(s),a.dispose())}return{get:function(n){if(n&&n.isTexture){let s=n.mapping;if(s===ro||s===ao){if(t.has(n))return e(t.get(n).texture,n.mapping);{let a=n.image;if(a&&a.height>0){let o=new pa(a.height);return o.fromEquirectangularTexture(r,n),t.set(n,o),n.addEventListener("dispose",i),e(o.texture,n.mapping)}return null}}}return n},dispose:function(){t=new WeakMap}}}var Pu=[.125,.215,.35,.446,.526,.582],Sr=20,bc=new on,Iu=new Ft,Tc=null,wc=0,Ec=0,Ac=!1,Vn=(1+Math.sqrt(5))/2,bs=1/Vn,Lu=[new D(-Vn,bs,0),new D(Vn,bs,0),new D(-bs,0,Vn),new D(bs,0,Vn),new D(0,Vn,-bs),new D(0,Vn,bs),new D(-1,1,-1),new D(1,1,-1),new D(-1,1,1),new D(1,1,1)],Np=new D,yo=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,i=.1,n=100,s={}){let{size:a=256,position:o=Np}=s;Tc=this._renderer.getRenderTarget(),wc=this._renderer.getActiveCubeFace(),Ec=this._renderer.getActiveMipmapLevel(),Ac=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,i,n,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Nu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Uu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Tc,wc,Ec),this._renderer.xr.enabled=Ac,t.scissorTest=!1,_o(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===_s||t.mapping===Fn?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Tc=this._renderer.getRenderTarget(),wc=this._renderer.getActiveCubeFace(),Ec=this._renderer.getActiveMipmapLevel(),Ac=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=e||this._allocateTargets();return this._textureToCubeUV(t,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,i={magFilter:we,minFilter:we,generateMipmaps:!1,type:cn,format:We,colorSpace:ki,depthBuffer:!1},n=Du(t,e,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Du(t,e,i);let{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=(function(a){let o=[],l=[],c=[],h=a,d=a-4+1+Pu.length;for(let u=0;u<d;u++){let p=Math.pow(2,h);l.push(p);let m=1/p;u>a-4?m=Pu[u-a+4-1]:u===0&&(m=0),c.push(m);let g=1/(p-2),f=-g,_=1+g,v=[f,f,_,f,_,_,f,f,_,_,f,_],x=6,M=6,S=3,b=2,y=1,E=new Float32Array(S*M*x),A=new Float32Array(b*M*x),R=new Float32Array(y*M*x);for(let T=0;T<x;T++){let U=T%3*2/3-1,F=T>2?0:-1,O=[U,F,0,U+2/3,F,0,U+2/3,F+1,0,U,F,0,U+2/3,F+1,0,U,F+1,0];E.set(O,S*M*T),A.set(v,b*M*T);let V=[T,T,T,T,T,T];R.set(V,y*M*T)}let I=new Ot;I.setAttribute("position",new te(E,S)),I.setAttribute("uv",new te(A,b)),I.setAttribute("faceIndex",new te(R,y)),o.push(I),h>4&&h--}return{lodPlanes:o,sizeLods:l,sigmas:c}})(s)),this._blurMaterial=(function(a,o,l){let c=new Float32Array(Sr),h=new D(0,1,0);return new $e({name:"SphericalGaussianBlur",defines:{n:Sr,CUBEUV_TEXEL_WIDTH:1/o,CUBEUV_TEXEL_HEIGHT:1/l,CUBEUV_MAX_MIP:`${a}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:c},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:h}},vertexShader:Oc(),fragmentShader:`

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
		`,blending:ln,depthTest:!1,depthWrite:!1})})(s,t,e)}return n}_compileMaterial(t){let e=new zt(this._lodPlanes[0],t);this._renderer.compile(e,bc)}_sceneToCubeUV(t,e,i,n,s){let a=new Te(90,1,e,i),o=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],c=this._renderer,h=c.autoClear,d=c.toneMapping;c.getClearColor(Iu),c.toneMapping=Wi,c.autoClear=!1,c.state.buffers.depth.getReversed()&&(c.setRenderTarget(n),c.clearDepth(),c.setRenderTarget(null));let u=new Ks({name:"PMREM.Background",side:de,depthWrite:!1,depthTest:!1}),p=new zt(new Pn,u),m=!1,g=t.background;g?g.isColor&&(u.color.copy(g),t.background=null,m=!0):(u.color.copy(Iu),m=!0);for(let f=0;f<6;f++){let _=f%3;_===0?(a.up.set(0,o[f],0),a.position.set(s.x,s.y,s.z),a.lookAt(s.x+l[f],s.y,s.z)):_===1?(a.up.set(0,0,o[f]),a.position.set(s.x,s.y,s.z),a.lookAt(s.x,s.y+l[f],s.z)):(a.up.set(0,o[f],0),a.position.set(s.x,s.y,s.z),a.lookAt(s.x,s.y,s.z+l[f]));let v=this._cubeSize;_o(n,_*v,f>2?v:0,v,v),c.setRenderTarget(n),m&&c.render(p,a),c.render(t,a)}p.geometry.dispose(),p.material.dispose(),c.toneMapping=d,c.autoClear=h,t.background=g}_textureToCubeUV(t,e){let i=this._renderer,n=t.mapping===_s||t.mapping===Fn;n?(this._cubemapMaterial===null&&(this._cubemapMaterial=Nu()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Uu());let s=n?this._cubemapMaterial:this._equirectMaterial,a=new zt(this._lodPlanes[0],s);s.uniforms.envMap.value=t;let o=this._cubeSize;_o(e,0,0,3*o,2*o),i.setRenderTarget(e),i.render(a,bc)}_applyPMREM(t){let e=this._renderer,i=e.autoClear;e.autoClear=!1;let n=this._lodPlanes.length;for(let s=1;s<n;s++){let a=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=Lu[(n-s-1)%Lu.length];this._blur(t,s-1,s,a,o)}e.autoClear=i}_blur(t,e,i,n,s){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,i,n,"latitudinal",s),this._halfBlur(a,t,i,i,n,"longitudinal",s)}_halfBlur(t,e,i,n,s,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=new zt(this._lodPlanes[n],c),d=c.uniforms,u=this._sizeLods[i]-1,p=isFinite(s)?Math.PI/(2*u):2*Math.PI/39,m=s/p,g=isFinite(s)?1+Math.floor(3*m):Sr;g>Sr&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${g} samples when the maximum is set to 20`);let f=[],_=0;for(let M=0;M<Sr;++M){let S=M/m,b=Math.exp(-S*S/2);f.push(b),M===0?_+=b:M<g&&(_+=2*b)}for(let M=0;M<f.length;M++)f[M]=f[M]/_;d.envMap.value=t.texture,d.samples.value=g,d.weights.value=f,d.latitudinal.value=a==="latitudinal",o&&(d.poleAxis.value=o);let{_lodMax:v}=this;d.dTheta.value=p,d.mipInt.value=v-i;let x=this._sizeLods[n];_o(e,3*x*(n>v-4?n-v+4:0),4*(this._cubeSize-x),3*x,2*x),l.setRenderTarget(e),l.render(h,bc)}};function Du(r,t,e){let i=new Ne(r,t,e);return i.texture.mapping=vr,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function _o(r,t,e,i,n){r.viewport.set(t,e,i,n),r.scissor.set(t,e,i,n)}function Uu(){return new $e({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Oc(),fragmentShader:`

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
		`,blending:ln,depthTest:!1,depthWrite:!1})}function Nu(){return new $e({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Oc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ln,depthTest:!1,depthWrite:!1})}function Oc(){return`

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
	`}function Fp(r){let t=new WeakMap,e=null;function i(n){let s=n.target;s.removeEventListener("dispose",i);let a=t.get(s);a!==void 0&&(t.delete(s),a.dispose())}return{get:function(n){if(n&&n.isTexture){let s=n.mapping,a=s===ro||s===ao,o=s===_s||s===Fn;if(a||o){let l=t.get(n),c=l!==void 0?l.texture.pmremVersion:0;if(n.isRenderTargetTexture&&n.pmremVersion!==c)return e===null&&(e=new yo(r)),l=a?e.fromEquirectangular(n,l):e.fromCubemap(n,l),l.texture.pmremVersion=n.pmremVersion,t.set(n,l),l.texture;if(l!==void 0)return l.texture;{let h=n.image;return a&&h&&h.height>0||o&&h&&(function(d){let u=0,p=6;for(let m=0;m<p;m++)d[m]!==void 0&&u++;return u===p})(h)?(e===null&&(e=new yo(r)),l=a?e.fromEquirectangular(n):e.fromCubemap(n),l.texture.pmremVersion=n.pmremVersion,t.set(n,l),n.addEventListener("dispose",i),l.texture):null}}}return n},dispose:function(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}}}function Op(r){let t={};function e(i){if(t[i]!==void 0)return t[i];let n;switch(i){case"WEBGL_depth_texture":n=r.getExtension("WEBGL_depth_texture")||r.getExtension("MOZ_WEBGL_depth_texture")||r.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":n=r.getExtension("EXT_texture_filter_anisotropic")||r.getExtension("MOZ_EXT_texture_filter_anisotropic")||r.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":n=r.getExtension("WEBGL_compressed_texture_s3tc")||r.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":n=r.getExtension("WEBGL_compressed_texture_pvrtc")||r.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:n=r.getExtension(i)}return t[i]=n,n}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let n=e(i);return n===null&&cs("THREE.WebGLRenderer: "+i+" extension not supported."),n}}}function Bp(r,t,e,i){let n={},s=new WeakMap;function a(l){let c=l.target;c.index!==null&&t.remove(c.index);for(let d in c.attributes)t.remove(c.attributes[d]);c.removeEventListener("dispose",a),delete n[c.id];let h=s.get(c);h&&(t.remove(h),s.delete(c)),i.releaseStatesOfGeometry(c),c.isInstancedBufferGeometry===!0&&delete c._maxInstanceCount,e.memory.geometries--}function o(l){let c=[],h=l.index,d=l.attributes.position,u=0;if(h!==null){let g=h.array;u=h.version;for(let f=0,_=g.length;f<_;f+=3){let v=g[f+0],x=g[f+1],M=g[f+2];c.push(v,x,x,M,M,v)}}else{if(d===void 0)return;{let g=d.array;u=d.version;for(let f=0,_=g.length/3-1;f<_;f+=3){let v=f+0,x=f+1,M=f+2;c.push(v,x,x,M,M,v)}}}let p=new(_c(c)?tr:Qs)(c,1);p.version=u;let m=s.get(l);m&&t.remove(m),s.set(l,p)}return{get:function(l,c){return n[c.id]===!0||(c.addEventListener("dispose",a),n[c.id]=!0,e.memory.geometries++),c},update:function(l){let c=l.attributes;for(let h in c)t.update(c[h],r.ARRAY_BUFFER)},getWireframeAttribute:function(l){let c=s.get(l);if(c){let h=l.index;h!==null&&c.version<h.version&&o(l)}else o(l);return s.get(l)}}}function zp(r,t,e){let i,n,s;function a(o,l,c){c!==0&&(r.drawElementsInstanced(i,l,n,o*s,c),e.update(l,i,c))}this.setMode=function(o){i=o},this.setIndex=function(o){n=o.type,s=o.bytesPerElement},this.render=function(o,l){r.drawElements(i,l,n,o*s),e.update(l,i,1)},this.renderInstances=a,this.renderMultiDraw=function(o,l,c){if(c===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,l,0,n,o,0,c);let h=0;for(let d=0;d<c;d++)h+=l[d];e.update(h,i,1)},this.renderMultiDrawInstances=function(o,l,c,h){if(c===0)return;let d=t.get("WEBGL_multi_draw");if(d===null)for(let u=0;u<o.length;u++)a(o[u]/s,l[u],h[u]);else{d.multiDrawElementsInstancedWEBGL(i,l,0,n,o,0,h,0,c);let u=0;for(let p=0;p<c;p++)u+=l[p]*h[p];e.update(u,i,1)}}}function kp(r){let t={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:{geometries:0,textures:0},render:t,programs:null,autoReset:!0,reset:function(){t.calls=0,t.triangles=0,t.points=0,t.lines=0},update:function(e,i,n){switch(t.calls++,i){case r.TRIANGLES:t.triangles+=n*(e/3);break;case r.LINES:t.lines+=n*(e/2);break;case r.LINE_STRIP:t.lines+=n*(e-1);break;case r.LINE_LOOP:t.lines+=n*e;break;case r.POINTS:t.points+=n*e;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",i)}}}}function Hp(r,t,e){let i=new WeakMap,n=new Jt;return{update:function(s,a,o){let l=s.morphTargetInfluences,c=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=c!==void 0?c.length:0,d=i.get(a);if(d===void 0||d.count!==h){let E=function(){b.dispose(),i.delete(a),a.removeEventListener("dispose",E)};d!==void 0&&d.texture.dispose();let u=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,m=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],f=a.morphAttributes.normal||[],_=a.morphAttributes.color||[],v=0;u===!0&&(v=1),p===!0&&(v=2),m===!0&&(v=3);let x=a.attributes.position.count*v,M=1;x>t.maxTextureSize&&(M=Math.ceil(x/t.maxTextureSize),x=t.maxTextureSize);let S=new Float32Array(x*M*4*h),b=new Zs(S,x,M,h);b.type=Mi,b.needsUpdate=!0;let y=4*v;for(let A=0;A<h;A++){let R=g[A],I=f[A],T=_[A],U=x*M*4*A;for(let F=0;F<R.count;F++){let O=F*y;u===!0&&(n.fromBufferAttribute(R,F),S[U+O+0]=n.x,S[U+O+1]=n.y,S[U+O+2]=n.z,S[U+O+3]=0),p===!0&&(n.fromBufferAttribute(I,F),S[U+O+4]=n.x,S[U+O+5]=n.y,S[U+O+6]=n.z,S[U+O+7]=0),m===!0&&(n.fromBufferAttribute(T,F),S[U+O+8]=n.x,S[U+O+9]=n.y,S[U+O+10]=n.z,S[U+O+11]=T.itemSize===4?n.w:1)}}d={count:h,texture:b,size:new st(x,M)},i.set(a,d),a.addEventListener("dispose",E)}if(s.isInstancedMesh===!0&&s.morphTexture!==null)o.getUniforms().setValue(r,"morphTexture",s.morphTexture,e);else{let u=0;for(let m=0;m<l.length;m++)u+=l[m];let p=a.morphTargetsRelative?1:1-u;o.getUniforms().setValue(r,"morphTargetBaseInfluence",p),o.getUniforms().setValue(r,"morphTargetInfluences",l)}o.getUniforms().setValue(r,"morphTargetsTexture",d.texture,e),o.getUniforms().setValue(r,"morphTargetsTextureSize",d.size)}}}function Vp(r,t,e,i){let n=new WeakMap;function s(a){let o=a.target;o.removeEventListener("dispose",s),e.remove(o.instanceMatrix),o.instanceColor!==null&&e.remove(o.instanceColor)}return{update:function(a){let o=i.render.frame,l=a.geometry,c=t.get(a,l);if(n.get(c)!==o&&(t.update(c),n.set(c,o)),a.isInstancedMesh&&(a.hasEventListener("dispose",s)===!1&&a.addEventListener("dispose",s),n.get(a)!==o&&(e.update(a.instanceMatrix,r.ARRAY_BUFFER),a.instanceColor!==null&&e.update(a.instanceColor,r.ARRAY_BUFFER),n.set(a,o))),a.isSkinnedMesh){let h=a.skeleton;n.get(h)!==o&&(h.update(),n.set(h,o))}return c},dispose:function(){n=new WeakMap}}}var td=new Ue,Fu=new Ln(1,1),ed=new Zs,id=new ua,nd=new er,Ou=[],Bu=[],zu=new Float32Array(16),ku=new Float32Array(9),Hu=new Float32Array(4);function ws(r,t,e){let i=r[0];if(i<=0||i>0)return r;let n=t*e,s=Ou[n];if(s===void 0&&(s=new Float32Array(n),Ou[n]=s),t!==0){i.toArray(s,0);for(let a=1,o=0;a!==t;++a)o+=e,r[a].toArray(s,o)}return s}function _e(r,t){if(r.length!==t.length)return!1;for(let e=0,i=r.length;e<i;e++)if(r[e]!==t[e])return!1;return!0}function xe(r,t){for(let e=0,i=t.length;e<i;e++)r[e]=t[e]}function So(r,t){let e=Bu[t];e===void 0&&(e=new Int32Array(t),Bu[t]=e);for(let i=0;i!==t;++i)e[i]=r.allocateTextureUnit();return e}function Gp(r,t){let e=this.cache;e[0]!==t&&(r.uniform1f(this.addr,t),e[0]=t)}function Wp(r,t){let e=this.cache;if(t.x!==void 0)e[0]===t.x&&e[1]===t.y||(r.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(_e(e,t))return;r.uniform2fv(this.addr,t),xe(e,t)}}function Xp(r,t){let e=this.cache;if(t.x!==void 0)e[0]===t.x&&e[1]===t.y&&e[2]===t.z||(r.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)e[0]===t.r&&e[1]===t.g&&e[2]===t.b||(r.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(_e(e,t))return;r.uniform3fv(this.addr,t),xe(e,t)}}function qp(r,t){let e=this.cache;if(t.x!==void 0)e[0]===t.x&&e[1]===t.y&&e[2]===t.z&&e[3]===t.w||(r.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(_e(e,t))return;r.uniform4fv(this.addr,t),xe(e,t)}}function jp(r,t){let e=this.cache,i=t.elements;if(i===void 0){if(_e(e,t))return;r.uniformMatrix2fv(this.addr,!1,t),xe(e,t)}else{if(_e(e,i))return;Hu.set(i),r.uniformMatrix2fv(this.addr,!1,Hu),xe(e,i)}}function Yp(r,t){let e=this.cache,i=t.elements;if(i===void 0){if(_e(e,t))return;r.uniformMatrix3fv(this.addr,!1,t),xe(e,t)}else{if(_e(e,i))return;ku.set(i),r.uniformMatrix3fv(this.addr,!1,ku),xe(e,i)}}function Zp(r,t){let e=this.cache,i=t.elements;if(i===void 0){if(_e(e,t))return;r.uniformMatrix4fv(this.addr,!1,t),xe(e,t)}else{if(_e(e,i))return;zu.set(i),r.uniformMatrix4fv(this.addr,!1,zu),xe(e,i)}}function Jp(r,t){let e=this.cache;e[0]!==t&&(r.uniform1i(this.addr,t),e[0]=t)}function Kp(r,t){let e=this.cache;if(t.x!==void 0)e[0]===t.x&&e[1]===t.y||(r.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(_e(e,t))return;r.uniform2iv(this.addr,t),xe(e,t)}}function $p(r,t){let e=this.cache;if(t.x!==void 0)e[0]===t.x&&e[1]===t.y&&e[2]===t.z||(r.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(_e(e,t))return;r.uniform3iv(this.addr,t),xe(e,t)}}function Qp(r,t){let e=this.cache;if(t.x!==void 0)e[0]===t.x&&e[1]===t.y&&e[2]===t.z&&e[3]===t.w||(r.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(_e(e,t))return;r.uniform4iv(this.addr,t),xe(e,t)}}function tf(r,t){let e=this.cache;e[0]!==t&&(r.uniform1ui(this.addr,t),e[0]=t)}function ef(r,t){let e=this.cache;if(t.x!==void 0)e[0]===t.x&&e[1]===t.y||(r.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(_e(e,t))return;r.uniform2uiv(this.addr,t),xe(e,t)}}function nf(r,t){let e=this.cache;if(t.x!==void 0)e[0]===t.x&&e[1]===t.y&&e[2]===t.z||(r.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(_e(e,t))return;r.uniform3uiv(this.addr,t),xe(e,t)}}function sf(r,t){let e=this.cache;if(t.x!==void 0)e[0]===t.x&&e[1]===t.y&&e[2]===t.z&&e[3]===t.w||(r.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(_e(e,t))return;r.uniform4uiv(this.addr,t),xe(e,t)}}function rf(r,t,e){let i=this.cache,n=e.allocateTextureUnit(),s;i[0]!==n&&(r.uniform1i(this.addr,n),i[0]=n),this.type===r.SAMPLER_2D_SHADOW?(Fu.compareFunction=Mr,s=Fu):s=td,e.setTexture2D(t||s,n)}function af(r,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(r.uniform1i(this.addr,n),i[0]=n),e.setTexture3D(t||id,n)}function of(r,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(r.uniform1i(this.addr,n),i[0]=n),e.setTextureCube(t||nd,n)}function lf(r,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(r.uniform1i(this.addr,n),i[0]=n),e.setTexture2DArray(t||ed,n)}function cf(r,t){r.uniform1fv(this.addr,t)}function hf(r,t){let e=ws(t,this.size,2);r.uniform2fv(this.addr,e)}function uf(r,t){let e=ws(t,this.size,3);r.uniform3fv(this.addr,e)}function df(r,t){let e=ws(t,this.size,4);r.uniform4fv(this.addr,e)}function pf(r,t){let e=ws(t,this.size,4);r.uniformMatrix2fv(this.addr,!1,e)}function ff(r,t){let e=ws(t,this.size,9);r.uniformMatrix3fv(this.addr,!1,e)}function mf(r,t){let e=ws(t,this.size,16);r.uniformMatrix4fv(this.addr,!1,e)}function gf(r,t){r.uniform1iv(this.addr,t)}function vf(r,t){r.uniform2iv(this.addr,t)}function _f(r,t){r.uniform3iv(this.addr,t)}function xf(r,t){r.uniform4iv(this.addr,t)}function yf(r,t){r.uniform1uiv(this.addr,t)}function Mf(r,t){r.uniform2uiv(this.addr,t)}function Sf(r,t){r.uniform3uiv(this.addr,t)}function bf(r,t){r.uniform4uiv(this.addr,t)}function Tf(r,t,e){let i=this.cache,n=t.length,s=So(e,n);_e(i,s)||(r.uniform1iv(this.addr,s),xe(i,s));for(let a=0;a!==n;++a)e.setTexture2D(t[a]||td,s[a])}function wf(r,t,e){let i=this.cache,n=t.length,s=So(e,n);_e(i,s)||(r.uniform1iv(this.addr,s),xe(i,s));for(let a=0;a!==n;++a)e.setTexture3D(t[a]||id,s[a])}function Ef(r,t,e){let i=this.cache,n=t.length,s=So(e,n);_e(i,s)||(r.uniform1iv(this.addr,s),xe(i,s));for(let a=0;a!==n;++a)e.setTextureCube(t[a]||nd,s[a])}function Af(r,t,e){let i=this.cache,n=t.length,s=So(e,n);_e(i,s)||(r.uniform1iv(this.addr,s),xe(i,s));for(let a=0;a!==n;++a)e.setTexture2DArray(t[a]||ed,s[a])}var Cc=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=(function(n){switch(n){case 5126:return Gp;case 35664:return Wp;case 35665:return Xp;case 35666:return qp;case 35674:return jp;case 35675:return Yp;case 35676:return Zp;case 5124:case 35670:return Jp;case 35667:case 35671:return Kp;case 35668:case 35672:return $p;case 35669:case 35673:return Qp;case 5125:return tf;case 36294:return ef;case 36295:return nf;case 36296:return sf;case 35678:case 36198:case 36298:case 36306:case 35682:return rf;case 35679:case 36299:case 36307:return af;case 35680:case 36300:case 36308:case 36293:return of;case 36289:case 36303:case 36311:case 36292:return lf}})(e.type)}},Pc=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=(function(n){switch(n){case 5126:return cf;case 35664:return hf;case 35665:return uf;case 35666:return df;case 35674:return pf;case 35675:return ff;case 35676:return mf;case 5124:case 35670:return gf;case 35667:case 35671:return vf;case 35668:case 35672:return _f;case 35669:case 35673:return xf;case 5125:return yf;case 36294:return Mf;case 36295:return Sf;case 36296:return bf;case 35678:case 36198:case 36298:case 36306:case 35682:return Tf;case 35679:case 36299:case 36307:return wf;case 35680:case 36300:case 36308:case 36293:return Ef;case 36289:case 36303:case 36311:case 36292:return Af}})(e.type)}},Ic=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let n=this.seq;for(let s=0,a=n.length;s!==a;++s){let o=n[s];o.setValue(t,e[o.id],i)}}},Rc=/(\w+)(\])?(\[|\.)?/g;function Vu(r,t){r.seq.push(t),r.map[t.id]=t}function Rf(r,t,e){let i=r.name,n=i.length;for(Rc.lastIndex=0;;){let s=Rc.exec(i),a=Rc.lastIndex,o=s[1],l=s[2]==="]",c=s[3];if(l&&(o|=0),c===void 0||c==="["&&a+2===n){Vu(e,c===void 0?new Cc(o,r,t):new Pc(o,r,t));break}{let h=e.map[o];h===void 0&&(h=new Ic(o),Vu(e,h)),e=h}}}var Ts=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let n=0;n<i;++n){let s=t.getActiveUniform(e,n);Rf(s,t.getUniformLocation(e,s.name),this)}}setValue(t,e,i,n){let s=this.map[e];s!==void 0&&s.setValue(t,i,n)}setOptional(t,e,i){let n=e[i];n!==void 0&&this.setValue(t,i,n)}static upload(t,e,i,n){for(let s=0,a=e.length;s!==a;++s){let o=e[s],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,n)}}static seqWithValue(t,e){let i=[];for(let n=0,s=t.length;n!==s;++n){let a=t[n];a.id in e&&i.push(a)}return i}};function Gu(r,t,e){let i=r.createShader(t);return r.shaderSource(i,e),r.compileShader(i),i}var Cf=0,Wu=new It;function Xu(r,t,e){let i=r.getShaderParameter(t,r.COMPILE_STATUS),n=(r.getShaderInfoLog(t)||"").trim();if(i&&n==="")return"";let s=/ERROR: 0:(\d+)/.exec(n);if(s){let a=parseInt(s[1]);return e.toUpperCase()+`

`+n+`

`+(function(o,l){let c=o.split(`
`),h=[],d=Math.max(l-6,0),u=Math.min(l+6,c.length);for(let p=d;p<u;p++){let m=p+1;h.push(`${m===l?">":" "} ${m}: ${c[p]}`)}return h.join(`
`)})(r.getShaderSource(t),a)}return n}function Pf(r,t){let e=(function(i){Wt._getMatrix(Wu,Wt.workingColorSpace,i);let n=`mat3( ${Wu.elements.map(s=>s.toFixed(4))} )`;switch(Wt.getTransfer(i)){case qs:return[n,"LinearTransferOETF"];case $t:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[n,"LinearTransferOETF"]}})(t);return[`vec4 ${r}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function If(r,t){let e;switch(t){case eu:e="Linear";break;case iu:e="Reinhard";break;case nu:e="Cineon";break;case su:e="ACESFilmic";break;case au:e="AgX";break;case ou:e="Neutral";break;case ru:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+r+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var xo=new D;function Lf(){return Wt.getLuminanceCoefficients(xo),["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${xo.x.toFixed(4)}, ${xo.y.toFixed(4)}, ${xo.z.toFixed(4)} );`,"	return dot( weights, rgb );","}"].join(`
`)}function br(r){return r!==""}function qu(r,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return r.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function ju(r,t){return r.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Df=/^[ \t]*#include +<([\w\d./]+)>/gm;function Lc(r){return r.replace(Df,Nf)}var Uf=new Map;function Nf(r,t){let e=Lt[t];if(e===void 0){let i=Uf.get(t);if(i===void 0)throw new Error("Can not resolve #include <"+t+">");e=Lt[i],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,i)}return Lc(e)}var Ff=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Yu(r){return r.replace(Ff,Of)}function Of(r,t,e,i){let n="";for(let s=parseInt(t);s<parseInt(e);s++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return n}function Zu(r){let t=`precision ${r.precision} float;
	precision ${r.precision} int;
	precision ${r.precision} sampler2D;
	precision ${r.precision} samplerCube;
	precision ${r.precision} sampler3D;
	precision ${r.precision} sampler2DArray;
	precision ${r.precision} sampler2DShadow;
	precision ${r.precision} samplerCubeShadow;
	precision ${r.precision} sampler2DArrayShadow;
	precision ${r.precision} isampler2D;
	precision ${r.precision} isampler3D;
	precision ${r.precision} isamplerCube;
	precision ${r.precision} isampler2DArray;
	precision ${r.precision} usampler2D;
	precision ${r.precision} usampler3D;
	precision ${r.precision} usamplerCube;
	precision ${r.precision} usampler2DArray;
	`;return r.precision==="highp"?t+=`
#define HIGH_PRECISION`:r.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:r.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Bf(r,t,e,i){let n=r.getContext(),s=e.defines,a=e.vertexShader,o=e.fragmentShader,l=(function(I){let T="SHADOWMAP_TYPE_BASIC";return I.shadowMapType===Dl?T="SHADOWMAP_TYPE_PCF":I.shadowMapType===Uh?T="SHADOWMAP_TYPE_PCF_SOFT":I.shadowMapType===yi&&(T="SHADOWMAP_TYPE_VSM"),T})(e),c=(function(I){let T="ENVMAP_TYPE_CUBE";if(I.envMap)switch(I.envMapMode){case _s:case Fn:T="ENVMAP_TYPE_CUBE";break;case vr:T="ENVMAP_TYPE_CUBE_UV"}return T})(e),h=(function(I){let T="ENVMAP_MODE_REFLECTION";return I.envMap&&I.envMapMode===Fn&&(T="ENVMAP_MODE_REFRACTION"),T})(e),d=(function(I){let T="ENVMAP_BLENDING_NONE";if(I.envMap)switch(I.combine){case $h:T="ENVMAP_BLENDING_MULTIPLY";break;case Qh:T="ENVMAP_BLENDING_MIX";break;case tu:T="ENVMAP_BLENDING_ADD"}return T})(e),u=(function(I){let T=I.envMapCubeUVHeight;if(T===null)return null;let U=Math.log2(T)-2,F=1/T;return{texelWidth:1/(3*Math.max(Math.pow(2,U),112)),texelHeight:F,maxMip:U}})(e),p=(function(I){return[I.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",I.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(br).join(`
`)})(e),m=(function(I){let T=[];for(let U in I){let F=I[U];F!==!1&&T.push("#define "+U+" "+F)}return T.join(`
`)})(s),g=n.createProgram(),f,_,v=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(br).join(`
`),f.length>0&&(f+=`
`),_=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(br).join(`
`),_.length>0&&(_+=`
`)):(f=[Zu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(br).join(`
`),_=[Zu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Wi?"#define TONE_MAPPING":"",e.toneMapping!==Wi?Lt.tonemapping_pars_fragment:"",e.toneMapping!==Wi?If("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Lt.colorspace_pars_fragment,Pf("linearToOutputTexel",e.outputColorSpace),Lf(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(br).join(`
`)),a=Lc(a),a=qu(a,e),a=ju(a,e),o=Lc(o),o=qu(o,e),o=ju(o,e),a=Yu(a),o=Yu(o),e.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,f=[p,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+f,_=["#define varying in",e.glslVersion===Bn?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Bn?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+_);let x=v+f+a,M=v+_+o,S=Gu(n,n.VERTEX_SHADER,x),b=Gu(n,n.FRAGMENT_SHADER,M);function y(I){if(r.debug.checkShaderErrors){let T=n.getProgramInfoLog(g)||"",U=n.getShaderInfoLog(S)||"",F=n.getShaderInfoLog(b)||"",O=T.trim(),V=U.trim(),X=F.trim(),q=!0,Q=!0;if(n.getProgramParameter(g,n.LINK_STATUS)===!1)if(q=!1,typeof r.debug.onShaderError=="function")r.debug.onShaderError(n,g,S,b);else{let lt=Xu(n,S,"vertex"),ct=Xu(n,b,"fragment");console.error("THREE.WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(g,n.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+O+`
`+lt+`
`+ct)}else O!==""?console.warn("THREE.WebGLProgram: Program Info Log:",O):V!==""&&X!==""||(Q=!1);Q&&(I.diagnostics={runnable:q,programLog:O,vertexShader:{log:V,prefix:f},fragmentShader:{log:X,prefix:_}})}n.deleteShader(S),n.deleteShader(b),E=new Ts(n,g),A=(function(T,U){let F={},O=T.getProgramParameter(U,T.ACTIVE_ATTRIBUTES);for(let V=0;V<O;V++){let X=T.getActiveAttrib(U,V),q=X.name,Q=1;X.type===T.FLOAT_MAT2&&(Q=2),X.type===T.FLOAT_MAT3&&(Q=3),X.type===T.FLOAT_MAT4&&(Q=4),F[q]={type:X.type,location:T.getAttribLocation(U,q),locationSize:Q}}return F})(n,g)}let E,A;n.attachShader(g,S),n.attachShader(g,b),e.index0AttributeName!==void 0?n.bindAttribLocation(g,0,e.index0AttributeName):e.morphTargets===!0&&n.bindAttribLocation(g,0,"position"),n.linkProgram(g),this.getUniforms=function(){return E===void 0&&y(this),E},this.getAttributes=function(){return A===void 0&&y(this),A};let R=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return R===!1&&(R=n.getProgramParameter(g,37297)),R},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(g),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Cf++,this.cacheKey=t,this.usedTimes=1,this.program=g,this.vertexShader=S,this.fragmentShader=b,this}var zf=0,Dc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,i=t.fragmentShader,n=this._getShaderStage(e),s=this._getShaderStage(i),a=this._getShaderCacheForMaterial(t);return a.has(n)===!1&&(a.add(n),n.usedTimes++),a.has(s)===!1&&(a.add(s),s.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new Uc(t),e.set(t,i)),i}},Uc=class{constructor(t){this.id=zf++,this.code=t,this.usedTimes=0}};function kf(r,t,e,i,n,s,a){let o=new Js,l=new Dc,c=new Set,h=[],d=n.logarithmicDepthBuffer,u=n.vertexTextures,p=n.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(f){return c.add(f),f===0?"uv":`uv${f}`}return{getParameters:function(f,_,v,x,M){let S=x.fog,b=M.geometry,y=f.isMeshStandardMaterial?x.environment:null,E=(f.isMeshStandardMaterial?e:t).get(f.envMap||y),A=E&&E.mapping===vr?E.image.height:null,R=m[f.type];f.precision!==null&&(p=n.getMaxPrecision(f.precision),p!==f.precision&&console.warn("THREE.WebGLProgram.getParameters:",f.precision,"not supported, using",p,"instead."));let I=b.morphAttributes.position||b.morphAttributes.normal||b.morphAttributes.color,T=I!==void 0?I.length:0,U,F,O,V,X=0;if(b.morphAttributes.position!==void 0&&(X=1),b.morphAttributes.normal!==void 0&&(X=2),b.morphAttributes.color!==void 0&&(X=3),R){let Re=Si[R];U=Re.vertexShader,F=Re.fragmentShader}else U=f.vertexShader,F=f.fragmentShader,l.update(f),O=l.getVertexShaderID(f),V=l.getFragmentShaderID(f);let q=r.getRenderTarget(),Q=r.state.buffers.depth.getReversed(),lt=M.isInstancedMesh===!0,ct=M.isBatchedMesh===!0,ot=!!f.map,$=!!f.matcap,tt=!!E,et=!!f.aoMap,ht=!!f.lightMap,vt=!!f.bumpMap,C=!!f.normalMap,P=!!f.displacementMap,G=!!f.emissiveMap,z=!!f.metalnessMap,w=!!f.roughnessMap,N=f.anisotropy>0,H=f.clearcoat>0,B=f.dispersion>0,J=f.iridescence>0,W=f.sheen>0,j=f.transmission>0,rt=N&&!!f.anisotropyMap,dt=H&&!!f.clearcoatMap,at=H&&!!f.clearcoatNormalMap,gt=H&&!!f.clearcoatRoughnessMap,yt=J&&!!f.iridescenceMap,bt=J&&!!f.iridescenceThicknessMap,kt=W&&!!f.sheenColorMap,qt=W&&!!f.sheenRoughnessMap,jt=!!f.specularMap,pt=!!f.specularColorMap,Tt=!!f.specularIntensityMap,Bt=j&&!!f.transmissionMap,Ae=j&&!!f.thicknessMap,xt=!!f.gradientMap,Zt=!!f.alphaMap,Ht=f.alphaTest>0,ei=!!f.alphaHash,Pi=!!f.extensions,k=Wi;f.toneMapped&&(q!==null&&q.isXRRenderTarget!==!0||(k=r.toneMapping));let Me={shaderID:R,shaderType:f.type,shaderName:f.name,vertexShader:U,fragmentShader:F,defines:f.defines,customVertexShaderID:O,customFragmentShaderID:V,isRawShaderMaterial:f.isRawShaderMaterial===!0,glslVersion:f.glslVersion,precision:p,batching:ct,batchingColor:ct&&M._colorsTexture!==null,instancing:lt,instancingColor:lt&&M.instanceColor!==null,instancingMorph:lt&&M.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:q===null?r.outputColorSpace:q.isXRRenderTarget===!0?q.texture.colorSpace:ki,alphaToCoverage:!!f.alphaToCoverage,map:ot,matcap:$,envMap:tt,envMapMode:tt&&E.mapping,envMapCubeUVHeight:A,aoMap:et,lightMap:ht,bumpMap:vt,normalMap:C,displacementMap:u&&P,emissiveMap:G,normalMapObjectSpace:C&&f.normalMapType===fu,normalMapTangentSpace:C&&f.normalMapType===pu,metalnessMap:z,roughnessMap:w,anisotropy:N,anisotropyMap:rt,clearcoat:H,clearcoatMap:dt,clearcoatNormalMap:at,clearcoatRoughnessMap:gt,dispersion:B,iridescence:J,iridescenceMap:yt,iridescenceThicknessMap:bt,sheen:W,sheenColorMap:kt,sheenRoughnessMap:qt,specularMap:jt,specularColorMap:pt,specularIntensityMap:Tt,transmission:j,transmissionMap:Bt,thicknessMap:Ae,gradientMap:xt,opaque:f.transparent===!1&&f.blending===mr&&f.alphaToCoverage===!1,alphaMap:Zt,alphaTest:Ht,alphaHash:ei,combine:f.combine,mapUv:ot&&g(f.map.channel),aoMapUv:et&&g(f.aoMap.channel),lightMapUv:ht&&g(f.lightMap.channel),bumpMapUv:vt&&g(f.bumpMap.channel),normalMapUv:C&&g(f.normalMap.channel),displacementMapUv:P&&g(f.displacementMap.channel),emissiveMapUv:G&&g(f.emissiveMap.channel),metalnessMapUv:z&&g(f.metalnessMap.channel),roughnessMapUv:w&&g(f.roughnessMap.channel),anisotropyMapUv:rt&&g(f.anisotropyMap.channel),clearcoatMapUv:dt&&g(f.clearcoatMap.channel),clearcoatNormalMapUv:at&&g(f.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:gt&&g(f.clearcoatRoughnessMap.channel),iridescenceMapUv:yt&&g(f.iridescenceMap.channel),iridescenceThicknessMapUv:bt&&g(f.iridescenceThicknessMap.channel),sheenColorMapUv:kt&&g(f.sheenColorMap.channel),sheenRoughnessMapUv:qt&&g(f.sheenRoughnessMap.channel),specularMapUv:jt&&g(f.specularMap.channel),specularColorMapUv:pt&&g(f.specularColorMap.channel),specularIntensityMapUv:Tt&&g(f.specularIntensityMap.channel),transmissionMapUv:Bt&&g(f.transmissionMap.channel),thicknessMapUv:Ae&&g(f.thicknessMap.channel),alphaMapUv:Zt&&g(f.alphaMap.channel),vertexTangents:!!b.attributes.tangent&&(C||N),vertexColors:f.vertexColors,vertexAlphas:f.vertexColors===!0&&!!b.attributes.color&&b.attributes.color.itemSize===4,pointsUvs:M.isPoints===!0&&!!b.attributes.uv&&(ot||Zt),fog:!!S,useFog:f.fog===!0,fogExp2:!!S&&S.isFogExp2,flatShading:f.flatShading===!0&&f.wireframe===!1,sizeAttenuation:f.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:Q,skinning:M.isSkinnedMesh===!0,morphTargets:b.morphAttributes.position!==void 0,morphNormals:b.morphAttributes.normal!==void 0,morphColors:b.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:X,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbes:_.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:f.dithering,shadowMapEnabled:r.shadowMap.enabled&&v.length>0,shadowMapType:r.shadowMap.type,toneMapping:k,decodeVideoTexture:ot&&f.map.isVideoTexture===!0&&Wt.getTransfer(f.map.colorSpace)===$t,decodeVideoTextureEmissive:G&&f.emissiveMap.isVideoTexture===!0&&Wt.getTransfer(f.emissiveMap.colorSpace)===$t,premultipliedAlpha:f.premultipliedAlpha,doubleSided:f.side===oe,flipSided:f.side===de,useDepthPacking:f.depthPacking>=0,depthPacking:f.depthPacking||0,index0AttributeName:f.index0AttributeName,extensionClipCullDistance:Pi&&f.extensions.clipCullDistance===!0&&i.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Pi&&f.extensions.multiDraw===!0||ct)&&i.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:i.has("KHR_parallel_shader_compile"),customProgramCacheKey:f.customProgramCacheKey()};return Me.vertexUv1s=c.has(1),Me.vertexUv2s=c.has(2),Me.vertexUv3s=c.has(3),c.clear(),Me},getProgramCacheKey:function(f){let _=[];if(f.shaderID?_.push(f.shaderID):(_.push(f.customVertexShaderID),_.push(f.customFragmentShaderID)),f.defines!==void 0)for(let v in f.defines)_.push(v),_.push(f.defines[v]);return f.isRawShaderMaterial===!1&&((function(v,x){v.push(x.precision),v.push(x.outputColorSpace),v.push(x.envMapMode),v.push(x.envMapCubeUVHeight),v.push(x.mapUv),v.push(x.alphaMapUv),v.push(x.lightMapUv),v.push(x.aoMapUv),v.push(x.bumpMapUv),v.push(x.normalMapUv),v.push(x.displacementMapUv),v.push(x.emissiveMapUv),v.push(x.metalnessMapUv),v.push(x.roughnessMapUv),v.push(x.anisotropyMapUv),v.push(x.clearcoatMapUv),v.push(x.clearcoatNormalMapUv),v.push(x.clearcoatRoughnessMapUv),v.push(x.iridescenceMapUv),v.push(x.iridescenceThicknessMapUv),v.push(x.sheenColorMapUv),v.push(x.sheenRoughnessMapUv),v.push(x.specularMapUv),v.push(x.specularColorMapUv),v.push(x.specularIntensityMapUv),v.push(x.transmissionMapUv),v.push(x.thicknessMapUv),v.push(x.combine),v.push(x.fogExp2),v.push(x.sizeAttenuation),v.push(x.morphTargetsCount),v.push(x.morphAttributeCount),v.push(x.numDirLights),v.push(x.numPointLights),v.push(x.numSpotLights),v.push(x.numSpotLightMaps),v.push(x.numHemiLights),v.push(x.numRectAreaLights),v.push(x.numDirLightShadows),v.push(x.numPointLightShadows),v.push(x.numSpotLightShadows),v.push(x.numSpotLightShadowsWithMaps),v.push(x.numLightProbes),v.push(x.shadowMapType),v.push(x.toneMapping),v.push(x.numClippingPlanes),v.push(x.numClipIntersection),v.push(x.depthPacking)})(_,f),(function(v,x){o.disableAll(),x.supportsVertexTextures&&o.enable(0),x.instancing&&o.enable(1),x.instancingColor&&o.enable(2),x.instancingMorph&&o.enable(3),x.matcap&&o.enable(4),x.envMap&&o.enable(5),x.normalMapObjectSpace&&o.enable(6),x.normalMapTangentSpace&&o.enable(7),x.clearcoat&&o.enable(8),x.iridescence&&o.enable(9),x.alphaTest&&o.enable(10),x.vertexColors&&o.enable(11),x.vertexAlphas&&o.enable(12),x.vertexUv1s&&o.enable(13),x.vertexUv2s&&o.enable(14),x.vertexUv3s&&o.enable(15),x.vertexTangents&&o.enable(16),x.anisotropy&&o.enable(17),x.alphaHash&&o.enable(18),x.batching&&o.enable(19),x.dispersion&&o.enable(20),x.batchingColor&&o.enable(21),x.gradientMap&&o.enable(22),v.push(o.mask),o.disableAll(),x.fog&&o.enable(0),x.useFog&&o.enable(1),x.flatShading&&o.enable(2),x.logarithmicDepthBuffer&&o.enable(3),x.reversedDepthBuffer&&o.enable(4),x.skinning&&o.enable(5),x.morphTargets&&o.enable(6),x.morphNormals&&o.enable(7),x.morphColors&&o.enable(8),x.premultipliedAlpha&&o.enable(9),x.shadowMapEnabled&&o.enable(10),x.doubleSided&&o.enable(11),x.flipSided&&o.enable(12),x.useDepthPacking&&o.enable(13),x.dithering&&o.enable(14),x.transmission&&o.enable(15),x.sheen&&o.enable(16),x.opaque&&o.enable(17),x.pointsUvs&&o.enable(18),x.decodeVideoTexture&&o.enable(19),x.decodeVideoTextureEmissive&&o.enable(20),x.alphaToCoverage&&o.enable(21),v.push(o.mask)})(_,f),_.push(r.outputColorSpace)),_.push(f.customProgramCacheKey),_.join()},getUniforms:function(f){let _=m[f.type],v;if(_){let x=Si[_];v=wu.clone(x.uniforms)}else v=f.uniforms;return v},acquireProgram:function(f,_){let v;for(let x=0,M=h.length;x<M;x++){let S=h[x];if(S.cacheKey===_){v=S,++v.usedTimes;break}}return v===void 0&&(v=new Bf(r,_,f,s),h.push(v)),v},releaseProgram:function(f){if(--f.usedTimes===0){let _=h.indexOf(f);h[_]=h[h.length-1],h.pop(),f.destroy()}},releaseShaderCache:function(f){l.remove(f)},programs:h,dispose:function(){l.dispose()}}}function Hf(){let r=new WeakMap;return{has:function(t){return r.has(t)},get:function(t){let e=r.get(t);return e===void 0&&(e={},r.set(t,e)),e},remove:function(t){r.delete(t)},update:function(t,e,i){r.get(t)[e]=i},dispose:function(){r=new WeakMap}}}function Vf(r,t){return r.groupOrder!==t.groupOrder?r.groupOrder-t.groupOrder:r.renderOrder!==t.renderOrder?r.renderOrder-t.renderOrder:r.material.id!==t.material.id?r.material.id-t.material.id:r.z!==t.z?r.z-t.z:r.id-t.id}function Ju(r,t){return r.groupOrder!==t.groupOrder?r.groupOrder-t.groupOrder:r.renderOrder!==t.renderOrder?r.renderOrder-t.renderOrder:r.z!==t.z?t.z-r.z:r.id-t.id}function Ku(){let r=[],t=0,e=[],i=[],n=[];function s(a,o,l,c,h,d){let u=r[t];return u===void 0?(u={id:a.id,object:a,geometry:o,material:l,groupOrder:c,renderOrder:a.renderOrder,z:h,group:d},r[t]=u):(u.id=a.id,u.object=a,u.geometry=o,u.material=l,u.groupOrder=c,u.renderOrder=a.renderOrder,u.z=h,u.group=d),t++,u}return{opaque:e,transmissive:i,transparent:n,init:function(){t=0,e.length=0,i.length=0,n.length=0},push:function(a,o,l,c,h,d){let u=s(a,o,l,c,h,d);l.transmission>0?i.push(u):l.transparent===!0?n.push(u):e.push(u)},unshift:function(a,o,l,c,h,d){let u=s(a,o,l,c,h,d);l.transmission>0?i.unshift(u):l.transparent===!0?n.unshift(u):e.unshift(u)},finish:function(){for(let a=t,o=r.length;a<o;a++){let l=r[a];if(l.id===null)break;l.id=null,l.object=null,l.geometry=null,l.material=null,l.group=null}},sort:function(a,o){e.length>1&&e.sort(a||Vf),i.length>1&&i.sort(o||Ju),n.length>1&&n.sort(o||Ju)}}}function Gf(){let r=new WeakMap;return{get:function(t,e){let i=r.get(t),n;return i===void 0?(n=new Ku,r.set(t,[n])):e>=i.length?(n=new Ku,i.push(n)):n=i[e],n},dispose:function(){r=new WeakMap}}}function Wf(){let r={};return{get:function(t){if(r[t.id]!==void 0)return r[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new D,color:new Ft};break;case"SpotLight":e={position:new D,direction:new D,color:new Ft,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new D,color:new Ft,distance:0,decay:0};break;case"HemisphereLight":e={direction:new D,skyColor:new Ft,groundColor:new Ft};break;case"RectAreaLight":e={color:new Ft,position:new D,halfWidth:new D,halfHeight:new D}}return r[t.id]=e,e}}}var Xf=0;function qf(r,t){return(t.castShadow?2:0)-(r.castShadow?2:0)+(t.map?1:0)-(r.map?1:0)}function jf(r){let t=new Wf,e=(function(){let o={};return{get:function(l){if(o[l.id]!==void 0)return o[l.id];let c;switch(l.type){case"DirectionalLight":case"SpotLight":c={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new st};break;case"PointLight":c={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new st,shadowCameraNear:1,shadowCameraFar:1e3}}return o[l.id]=c,c}}})(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let o=0;o<9;o++)i.probe.push(new D);let n=new D,s=new Rt,a=new Rt;return{setup:function(o){let l=0,c=0,h=0;for(let y=0;y<9;y++)i.probe[y].set(0,0,0);let d=0,u=0,p=0,m=0,g=0,f=0,_=0,v=0,x=0,M=0,S=0;o.sort(qf);for(let y=0,E=o.length;y<E;y++){let A=o[y],R=A.color,I=A.intensity,T=A.distance,U=A.shadow&&A.shadow.map?A.shadow.map.texture:null;if(A.isAmbientLight)l+=R.r*I,c+=R.g*I,h+=R.b*I;else if(A.isLightProbe){for(let F=0;F<9;F++)i.probe[F].addScaledVector(A.sh.coefficients[F],I);S++}else if(A.isDirectionalLight){let F=t.get(A);if(F.color.copy(A.color).multiplyScalar(A.intensity),A.castShadow){let O=A.shadow,V=e.get(A);V.shadowIntensity=O.intensity,V.shadowBias=O.bias,V.shadowNormalBias=O.normalBias,V.shadowRadius=O.radius,V.shadowMapSize=O.mapSize,i.directionalShadow[d]=V,i.directionalShadowMap[d]=U,i.directionalShadowMatrix[d]=A.shadow.matrix,f++}i.directional[d]=F,d++}else if(A.isSpotLight){let F=t.get(A);F.position.setFromMatrixPosition(A.matrixWorld),F.color.copy(R).multiplyScalar(I),F.distance=T,F.coneCos=Math.cos(A.angle),F.penumbraCos=Math.cos(A.angle*(1-A.penumbra)),F.decay=A.decay,i.spot[p]=F;let O=A.shadow;if(A.map&&(i.spotLightMap[x]=A.map,x++,O.updateMatrices(A),A.castShadow&&M++),i.spotLightMatrix[p]=O.matrix,A.castShadow){let V=e.get(A);V.shadowIntensity=O.intensity,V.shadowBias=O.bias,V.shadowNormalBias=O.normalBias,V.shadowRadius=O.radius,V.shadowMapSize=O.mapSize,i.spotShadow[p]=V,i.spotShadowMap[p]=U,v++}p++}else if(A.isRectAreaLight){let F=t.get(A);F.color.copy(R).multiplyScalar(I),F.halfWidth.set(.5*A.width,0,0),F.halfHeight.set(0,.5*A.height,0),i.rectArea[m]=F,m++}else if(A.isPointLight){let F=t.get(A);if(F.color.copy(A.color).multiplyScalar(A.intensity),F.distance=A.distance,F.decay=A.decay,A.castShadow){let O=A.shadow,V=e.get(A);V.shadowIntensity=O.intensity,V.shadowBias=O.bias,V.shadowNormalBias=O.normalBias,V.shadowRadius=O.radius,V.shadowMapSize=O.mapSize,V.shadowCameraNear=O.camera.near,V.shadowCameraFar=O.camera.far,i.pointShadow[u]=V,i.pointShadowMap[u]=U,i.pointShadowMatrix[u]=A.shadow.matrix,_++}i.point[u]=F,u++}else if(A.isHemisphereLight){let F=t.get(A);F.skyColor.copy(A.color).multiplyScalar(I),F.groundColor.copy(A.groundColor).multiplyScalar(I),i.hemi[g]=F,g++}}m>0&&(r.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=ut.LTC_FLOAT_1,i.rectAreaLTC2=ut.LTC_FLOAT_2):(i.rectAreaLTC1=ut.LTC_HALF_1,i.rectAreaLTC2=ut.LTC_HALF_2)),i.ambient[0]=l,i.ambient[1]=c,i.ambient[2]=h;let b=i.hash;b.directionalLength===d&&b.pointLength===u&&b.spotLength===p&&b.rectAreaLength===m&&b.hemiLength===g&&b.numDirectionalShadows===f&&b.numPointShadows===_&&b.numSpotShadows===v&&b.numSpotMaps===x&&b.numLightProbes===S||(i.directional.length=d,i.spot.length=p,i.rectArea.length=m,i.point.length=u,i.hemi.length=g,i.directionalShadow.length=f,i.directionalShadowMap.length=f,i.pointShadow.length=_,i.pointShadowMap.length=_,i.spotShadow.length=v,i.spotShadowMap.length=v,i.directionalShadowMatrix.length=f,i.pointShadowMatrix.length=_,i.spotLightMatrix.length=v+x-M,i.spotLightMap.length=x,i.numSpotLightShadowsWithMaps=M,i.numLightProbes=S,b.directionalLength=d,b.pointLength=u,b.spotLength=p,b.rectAreaLength=m,b.hemiLength=g,b.numDirectionalShadows=f,b.numPointShadows=_,b.numSpotShadows=v,b.numSpotMaps=x,b.numLightProbes=S,i.version=Xf++)},setupView:function(o,l){let c=0,h=0,d=0,u=0,p=0,m=l.matrixWorldInverse;for(let g=0,f=o.length;g<f;g++){let _=o[g];if(_.isDirectionalLight){let v=i.directional[c];v.direction.setFromMatrixPosition(_.matrixWorld),n.setFromMatrixPosition(_.target.matrixWorld),v.direction.sub(n),v.direction.transformDirection(m),c++}else if(_.isSpotLight){let v=i.spot[d];v.position.setFromMatrixPosition(_.matrixWorld),v.position.applyMatrix4(m),v.direction.setFromMatrixPosition(_.matrixWorld),n.setFromMatrixPosition(_.target.matrixWorld),v.direction.sub(n),v.direction.transformDirection(m),d++}else if(_.isRectAreaLight){let v=i.rectArea[u];v.position.setFromMatrixPosition(_.matrixWorld),v.position.applyMatrix4(m),a.identity(),s.copy(_.matrixWorld),s.premultiply(m),a.extractRotation(s),v.halfWidth.set(.5*_.width,0,0),v.halfHeight.set(0,.5*_.height,0),v.halfWidth.applyMatrix4(a),v.halfHeight.applyMatrix4(a),u++}else if(_.isPointLight){let v=i.point[h];v.position.setFromMatrixPosition(_.matrixWorld),v.position.applyMatrix4(m),h++}else if(_.isHemisphereLight){let v=i.hemi[p];v.direction.setFromMatrixPosition(_.matrixWorld),v.direction.transformDirection(m),p++}}},state:i}}function $u(r){let t=new jf(r),e=[],i=[],n={lightsArray:e,shadowsArray:i,camera:null,lights:t,transmissionRenderTarget:{}};return{init:function(s){n.camera=s,e.length=0,i.length=0},state:n,setupLights:function(){t.setup(e)},setupLightsView:function(s){t.setupView(e,s)},pushLight:function(s){e.push(s)},pushShadow:function(s){i.push(s)}}}function Yf(r){let t=new WeakMap;return{get:function(e,i=0){let n=t.get(e),s;return n===void 0?(s=new $u(r),t.set(e,[s])):i>=n.length?(s=new $u(r),n.push(s)):s=n[i],s},dispose:function(){t=new WeakMap}}}function Zf(r,t,e){let i=new In,n=new st,s=new st,a=new Jt,o=new Oa({depthPacking:du}),l=new Ba,c={},h=e.maxTextureSize,d={[gs]:de,[de]:gs,[oe]:oe},u=new $e({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new st},radius:{value:4}},vertexShader:`void main() {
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
}`}),p=u.clone();p.defines.HORIZONTAL_PASS=1;let m=new Ot;m.setAttribute("position",new te(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new zt(m,u),f=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Dl;let _=this.type;function v(b,y){let E=t.update(g);u.defines.VSM_SAMPLES!==b.blurSamples&&(u.defines.VSM_SAMPLES=b.blurSamples,p.defines.VSM_SAMPLES=b.blurSamples,u.needsUpdate=!0,p.needsUpdate=!0),b.mapPass===null&&(b.mapPass=new Ne(n.x,n.y)),u.uniforms.shadow_pass.value=b.map.texture,u.uniforms.resolution.value=b.mapSize,u.uniforms.radius.value=b.radius,r.setRenderTarget(b.mapPass),r.clear(),r.renderBufferDirect(y,null,E,u,g,null),p.uniforms.shadow_pass.value=b.mapPass.texture,p.uniforms.resolution.value=b.mapSize,p.uniforms.radius.value=b.radius,r.setRenderTarget(b.map),r.clear(),r.renderBufferDirect(y,null,E,p,g,null)}function x(b,y,E,A){let R=null,I=E.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(I!==void 0)R=I;else if(R=E.isPointLight===!0?l:o,r.localClippingEnabled&&y.clipShadows===!0&&Array.isArray(y.clippingPlanes)&&y.clippingPlanes.length!==0||y.displacementMap&&y.displacementScale!==0||y.alphaMap&&y.alphaTest>0||y.map&&y.alphaTest>0||y.alphaToCoverage===!0){let T=R.uuid,U=y.uuid,F=c[T];F===void 0&&(F={},c[T]=F);let O=F[U];O===void 0&&(O=R.clone(),F[U]=O,y.addEventListener("dispose",S)),R=O}return R.visible=y.visible,R.wireframe=y.wireframe,R.side=A===yi?y.shadowSide!==null?y.shadowSide:y.side:y.shadowSide!==null?y.shadowSide:d[y.side],R.alphaMap=y.alphaMap,R.alphaTest=y.alphaToCoverage===!0?.5:y.alphaTest,R.map=y.map,R.clipShadows=y.clipShadows,R.clippingPlanes=y.clippingPlanes,R.clipIntersection=y.clipIntersection,R.displacementMap=y.displacementMap,R.displacementScale=y.displacementScale,R.displacementBias=y.displacementBias,R.wireframeLinewidth=y.wireframeLinewidth,R.linewidth=y.linewidth,E.isPointLight===!0&&R.isMeshDistanceMaterial===!0&&(r.properties.get(R).light=E),R}function M(b,y,E,A,R){if(b.visible===!1)return;if(b.layers.test(y.layers)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&R===yi)&&(!b.frustumCulled||i.intersectsObject(b))){b.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,b.matrixWorld);let T=t.update(b),U=b.material;if(Array.isArray(U)){let F=T.groups;for(let O=0,V=F.length;O<V;O++){let X=F[O],q=U[X.materialIndex];if(q&&q.visible){let Q=x(b,q,A,R);b.onBeforeShadow(r,b,y,E,T,Q,X),r.renderBufferDirect(E,null,T,Q,b,X),b.onAfterShadow(r,b,y,E,T,Q,X)}}}else if(U.visible){let F=x(b,U,A,R);b.onBeforeShadow(r,b,y,E,T,F,null),r.renderBufferDirect(E,null,T,F,b,null),b.onAfterShadow(r,b,y,E,T,F,null)}}let I=b.children;for(let T=0,U=I.length;T<U;T++)M(I[T],y,E,A,R)}function S(b){b.target.removeEventListener("dispose",S);for(let y in c){let E=c[y],A=b.target.uuid;A in E&&(E[A].dispose(),delete E[A])}}this.render=function(b,y,E){if(f.enabled===!1||f.autoUpdate===!1&&f.needsUpdate===!1||b.length===0)return;let A=r.getRenderTarget(),R=r.getActiveCubeFace(),I=r.getActiveMipmapLevel(),T=r.state;T.setBlending(ln),T.buffers.depth.getReversed()===!0?T.buffers.color.setClear(0,0,0,0):T.buffers.color.setClear(1,1,1,1),T.buffers.depth.setTest(!0),T.setScissorTest(!1);let U=_!==yi&&this.type===yi,F=_===yi&&this.type!==yi;for(let O=0,V=b.length;O<V;O++){let X=b[O],q=X.shadow;if(q===void 0){console.warn("THREE.WebGLShadowMap:",X,"has no shadow.");continue}if(q.autoUpdate===!1&&q.needsUpdate===!1)continue;n.copy(q.mapSize);let Q=q.getFrameExtents();if(n.multiply(Q),s.copy(q.mapSize),(n.x>h||n.y>h)&&(n.x>h&&(s.x=Math.floor(h/Q.x),n.x=s.x*Q.x,q.mapSize.x=s.x),n.y>h&&(s.y=Math.floor(h/Q.y),n.y=s.y*Q.y,q.mapSize.y=s.y)),q.map===null||U===!0||F===!0){let ct=this.type!==yi?{minFilter:Ve,magFilter:Ve}:{};q.map!==null&&q.map.dispose(),q.map=new Ne(n.x,n.y,ct),q.map.texture.name=X.name+".shadowMap",q.camera.updateProjectionMatrix()}r.setRenderTarget(q.map),r.clear();let lt=q.getViewportCount();for(let ct=0;ct<lt;ct++){let ot=q.getViewport(ct);a.set(s.x*ot.x,s.y*ot.y,s.x*ot.z,s.y*ot.w),T.viewport(a),q.updateMatrices(X,ct),i=q.getFrustum(),M(y,E,q.camera,X,this.type)}q.isPointLightShadow!==!0&&this.type===yi&&v(q,E),q.needsUpdate=!1}_=this.type,f.needsUpdate=!1,r.setRenderTarget(A,R,I)}}var Jf={[$a]:Qa,[to]:no,[eo]:so,[gr]:io,[Qa]:$a,[no]:to,[so]:eo,[io]:gr};function Kf(r,t){let e=new function(){let w=!1,N=new Jt,H=null,B=new Jt(0,0,0,0);return{setMask:function(J){H===J||w||(r.colorMask(J,J,J,J),H=J)},setLocked:function(J){w=J},setClear:function(J,W,j,rt,dt){dt===!0&&(J*=rt,W*=rt,j*=rt),N.set(J,W,j,rt),B.equals(N)===!1&&(r.clearColor(J,W,j,rt),B.copy(N))},reset:function(){w=!1,H=null,B.set(-1,0,0,0)}}},i=new function(){let w=!1,N=!1,H=null,B=null,J=null;return{setReversed:function(W){if(N!==W){let j=t.get("EXT_clip_control");W?j.clipControlEXT(j.LOWER_LEFT_EXT,j.ZERO_TO_ONE_EXT):j.clipControlEXT(j.LOWER_LEFT_EXT,j.NEGATIVE_ONE_TO_ONE_EXT),N=W;let rt=J;J=null,this.setClear(rt)}},getReversed:function(){return N},setTest:function(W){W?tt(r.DEPTH_TEST):et(r.DEPTH_TEST)},setMask:function(W){H===W||w||(r.depthMask(W),H=W)},setFunc:function(W){if(N&&(W=Jf[W]),B!==W){switch(W){case $a:r.depthFunc(r.NEVER);break;case Qa:r.depthFunc(r.ALWAYS);break;case to:r.depthFunc(r.LESS);break;case gr:r.depthFunc(r.LEQUAL);break;case eo:r.depthFunc(r.EQUAL);break;case io:r.depthFunc(r.GEQUAL);break;case no:r.depthFunc(r.GREATER);break;case so:r.depthFunc(r.NOTEQUAL);break;default:r.depthFunc(r.LEQUAL)}B=W}},setLocked:function(W){w=W},setClear:function(W){J!==W&&(N&&(W=1-W),r.clearDepth(W),J=W)},reset:function(){w=!1,H=null,B=null,J=null,N=!1}}},n=new function(){let w=!1,N=null,H=null,B=null,J=null,W=null,j=null,rt=null,dt=null;return{setTest:function(at){w||(at?tt(r.STENCIL_TEST):et(r.STENCIL_TEST))},setMask:function(at){N===at||w||(r.stencilMask(at),N=at)},setFunc:function(at,gt,yt){H===at&&B===gt&&J===yt||(r.stencilFunc(at,gt,yt),H=at,B=gt,J=yt)},setOp:function(at,gt,yt){W===at&&j===gt&&rt===yt||(r.stencilOp(at,gt,yt),W=at,j=gt,rt=yt)},setLocked:function(at){w=at},setClear:function(at){dt!==at&&(r.clearStencil(at),dt=at)},reset:function(){w=!1,N=null,H=null,B=null,J=null,W=null,j=null,rt=null,dt=null}}},s=new WeakMap,a=new WeakMap,o={},l={},c=new WeakMap,h=[],d=null,u=!1,p=null,m=null,g=null,f=null,_=null,v=null,x=null,M=new Ft(0,0,0),S=0,b=!1,y=null,E=null,A=null,R=null,I=null,T=r.getParameter(r.MAX_COMBINED_TEXTURE_IMAGE_UNITS),U=!1,F=0,O=r.getParameter(r.VERSION);O.indexOf("WebGL")!==-1?(F=parseFloat(/^WebGL (\d)/.exec(O)[1]),U=F>=1):O.indexOf("OpenGL ES")!==-1&&(F=parseFloat(/^OpenGL ES (\d)/.exec(O)[1]),U=F>=2);let V=null,X={},q=r.getParameter(r.SCISSOR_BOX),Q=r.getParameter(r.VIEWPORT),lt=new Jt().fromArray(q),ct=new Jt().fromArray(Q);function ot(w,N,H,B){let J=new Uint8Array(4),W=r.createTexture();r.bindTexture(w,W),r.texParameteri(w,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(w,r.TEXTURE_MAG_FILTER,r.NEAREST);for(let j=0;j<H;j++)w===r.TEXTURE_3D||w===r.TEXTURE_2D_ARRAY?r.texImage3D(N,0,r.RGBA,1,1,B,0,r.RGBA,r.UNSIGNED_BYTE,J):r.texImage2D(N+j,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,J);return W}let $={};function tt(w){o[w]!==!0&&(r.enable(w),o[w]=!0)}function et(w){o[w]!==!1&&(r.disable(w),o[w]=!1)}$[r.TEXTURE_2D]=ot(r.TEXTURE_2D,r.TEXTURE_2D,1),$[r.TEXTURE_CUBE_MAP]=ot(r.TEXTURE_CUBE_MAP,r.TEXTURE_CUBE_MAP_POSITIVE_X,6),$[r.TEXTURE_2D_ARRAY]=ot(r.TEXTURE_2D_ARRAY,r.TEXTURE_2D_ARRAY,1,1),$[r.TEXTURE_3D]=ot(r.TEXTURE_3D,r.TEXTURE_3D,1,1),e.setClear(0,0,0,1),i.setClear(1),n.setClear(0),tt(r.DEPTH_TEST),i.setFunc(gr),P(!1),G(Ll),tt(r.CULL_FACE),C(ln);let ht={[vs]:r.FUNC_ADD,[Nh]:r.FUNC_SUBTRACT,[Fh]:r.FUNC_REVERSE_SUBTRACT};ht[Oh]=r.MIN,ht[Bh]=r.MAX;let vt={[zh]:r.ZERO,[Ja]:r.ONE,[kh]:r.SRC_COLOR,[Vh]:r.SRC_ALPHA,[jh]:r.SRC_ALPHA_SATURATE,[Xh]:r.DST_COLOR,[Gh]:r.DST_ALPHA,[Hh]:r.ONE_MINUS_SRC_COLOR,[Ka]:r.ONE_MINUS_SRC_ALPHA,[qh]:r.ONE_MINUS_DST_COLOR,[Wh]:r.ONE_MINUS_DST_ALPHA,[Yh]:r.CONSTANT_COLOR,[Zh]:r.ONE_MINUS_CONSTANT_COLOR,[Jh]:r.CONSTANT_ALPHA,[Kh]:r.ONE_MINUS_CONSTANT_ALPHA};function C(w,N,H,B,J,W,j,rt,dt,at){if(w!==ln){if(u===!1&&(tt(r.BLEND),u=!0),w===Za)J=J||N,W=W||H,j=j||B,N===m&&J===_||(r.blendEquationSeparate(ht[N],ht[J]),m=N,_=J),H===g&&B===f&&W===v&&j===x||(r.blendFuncSeparate(vt[H],vt[B],vt[W],vt[j]),g=H,f=B,v=W,x=j),rt.equals(M)!==!1&&dt===S||(r.blendColor(rt.r,rt.g,rt.b,dt),M.copy(rt),S=dt),p=w,b=!1;else if(w!==p||at!==b){if(m===vs&&_===vs||(r.blendEquation(r.FUNC_ADD),m=vs,_=vs),at)switch(w){case mr:r.blendFuncSeparate(r.ONE,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case Ul:r.blendFunc(r.ONE,r.ONE);break;case Nl:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case Fl:r.blendFuncSeparate(r.DST_COLOR,r.ONE_MINUS_SRC_ALPHA,r.ZERO,r.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",w)}else switch(w){case mr:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case Ul:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE,r.ONE,r.ONE);break;case Nl:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Fl:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",w)}g=null,f=null,v=null,x=null,M.set(0,0,0),S=0,p=w,b=at}}else u===!0&&(et(r.BLEND),u=!1)}function P(w){y!==w&&(w?r.frontFace(r.CW):r.frontFace(r.CCW),y=w)}function G(w){w!==Lh?(tt(r.CULL_FACE),w!==E&&(w===Ll?r.cullFace(r.BACK):w===Dh?r.cullFace(r.FRONT):r.cullFace(r.FRONT_AND_BACK))):et(r.CULL_FACE),E=w}function z(w,N,H){w?(tt(r.POLYGON_OFFSET_FILL),R===N&&I===H||(r.polygonOffset(N,H),R=N,I=H)):et(r.POLYGON_OFFSET_FILL)}return{buffers:{color:e,depth:i,stencil:n},enable:tt,disable:et,bindFramebuffer:function(w,N){return l[w]!==N&&(r.bindFramebuffer(w,N),l[w]=N,w===r.DRAW_FRAMEBUFFER&&(l[r.FRAMEBUFFER]=N),w===r.FRAMEBUFFER&&(l[r.DRAW_FRAMEBUFFER]=N),!0)},drawBuffers:function(w,N){let H=h,B=!1;if(w){H=c.get(N),H===void 0&&(H=[],c.set(N,H));let J=w.textures;if(H.length!==J.length||H[0]!==r.COLOR_ATTACHMENT0){for(let W=0,j=J.length;W<j;W++)H[W]=r.COLOR_ATTACHMENT0+W;H.length=J.length,B=!0}}else H[0]!==r.BACK&&(H[0]=r.BACK,B=!0);B&&r.drawBuffers(H)},useProgram:function(w){return d!==w&&(r.useProgram(w),d=w,!0)},setBlending:C,setMaterial:function(w,N){w.side===oe?et(r.CULL_FACE):tt(r.CULL_FACE);let H=w.side===de;N&&(H=!H),P(H),w.blending===mr&&w.transparent===!1?C(ln):C(w.blending,w.blendEquation,w.blendSrc,w.blendDst,w.blendEquationAlpha,w.blendSrcAlpha,w.blendDstAlpha,w.blendColor,w.blendAlpha,w.premultipliedAlpha),i.setFunc(w.depthFunc),i.setTest(w.depthTest),i.setMask(w.depthWrite),e.setMask(w.colorWrite);let B=w.stencilWrite;n.setTest(B),B&&(n.setMask(w.stencilWriteMask),n.setFunc(w.stencilFunc,w.stencilRef,w.stencilFuncMask),n.setOp(w.stencilFail,w.stencilZFail,w.stencilZPass)),z(w.polygonOffset,w.polygonOffsetFactor,w.polygonOffsetUnits),w.alphaToCoverage===!0?tt(r.SAMPLE_ALPHA_TO_COVERAGE):et(r.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:P,setCullFace:G,setLineWidth:function(w){w!==A&&(U&&r.lineWidth(w),A=w)},setPolygonOffset:z,setScissorTest:function(w){w?tt(r.SCISSOR_TEST):et(r.SCISSOR_TEST)},activeTexture:function(w){w===void 0&&(w=r.TEXTURE0+T-1),V!==w&&(r.activeTexture(w),V=w)},bindTexture:function(w,N,H){H===void 0&&(H=V===null?r.TEXTURE0+T-1:V);let B=X[H];B===void 0&&(B={type:void 0,texture:void 0},X[H]=B),B.type===w&&B.texture===N||(V!==H&&(r.activeTexture(H),V=H),r.bindTexture(w,N||$[w]),B.type=w,B.texture=N)},unbindTexture:function(){let w=X[V];w!==void 0&&w.type!==void 0&&(r.bindTexture(w.type,null),w.type=void 0,w.texture=void 0)},compressedTexImage2D:function(){try{r.compressedTexImage2D(...arguments)}catch(w){console.error("THREE.WebGLState:",w)}},compressedTexImage3D:function(){try{r.compressedTexImage3D(...arguments)}catch(w){console.error("THREE.WebGLState:",w)}},texImage2D:function(){try{r.texImage2D(...arguments)}catch(w){console.error("THREE.WebGLState:",w)}},texImage3D:function(){try{r.texImage3D(...arguments)}catch(w){console.error("THREE.WebGLState:",w)}},updateUBOMapping:function(w,N){let H=a.get(N);H===void 0&&(H=new WeakMap,a.set(N,H));let B=H.get(w);B===void 0&&(B=r.getUniformBlockIndex(N,w.name),H.set(w,B))},uniformBlockBinding:function(w,N){let H=a.get(N).get(w);s.get(N)!==H&&(r.uniformBlockBinding(N,H,w.__bindingPointIndex),s.set(N,H))},texStorage2D:function(){try{r.texStorage2D(...arguments)}catch(w){console.error("THREE.WebGLState:",w)}},texStorage3D:function(){try{r.texStorage3D(...arguments)}catch(w){console.error("THREE.WebGLState:",w)}},texSubImage2D:function(){try{r.texSubImage2D(...arguments)}catch(w){console.error("THREE.WebGLState:",w)}},texSubImage3D:function(){try{r.texSubImage3D(...arguments)}catch(w){console.error("THREE.WebGLState:",w)}},compressedTexSubImage2D:function(){try{r.compressedTexSubImage2D(...arguments)}catch(w){console.error("THREE.WebGLState:",w)}},compressedTexSubImage3D:function(){try{r.compressedTexSubImage3D(...arguments)}catch(w){console.error("THREE.WebGLState:",w)}},scissor:function(w){lt.equals(w)===!1&&(r.scissor(w.x,w.y,w.z,w.w),lt.copy(w))},viewport:function(w){ct.equals(w)===!1&&(r.viewport(w.x,w.y,w.z,w.w),ct.copy(w))},reset:function(){r.disable(r.BLEND),r.disable(r.CULL_FACE),r.disable(r.DEPTH_TEST),r.disable(r.POLYGON_OFFSET_FILL),r.disable(r.SCISSOR_TEST),r.disable(r.STENCIL_TEST),r.disable(r.SAMPLE_ALPHA_TO_COVERAGE),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ZERO),r.blendFuncSeparate(r.ONE,r.ZERO,r.ONE,r.ZERO),r.blendColor(0,0,0,0),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.depthMask(!0),r.depthFunc(r.LESS),i.setReversed(!1),r.clearDepth(1),r.stencilMask(4294967295),r.stencilFunc(r.ALWAYS,0,4294967295),r.stencilOp(r.KEEP,r.KEEP,r.KEEP),r.clearStencil(0),r.cullFace(r.BACK),r.frontFace(r.CCW),r.polygonOffset(0,0),r.activeTexture(r.TEXTURE0),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),r.bindFramebuffer(r.READ_FRAMEBUFFER,null),r.useProgram(null),r.lineWidth(1),r.scissor(0,0,r.canvas.width,r.canvas.height),r.viewport(0,0,r.canvas.width,r.canvas.height),o={},V=null,X={},l={},c=new WeakMap,h=[],d=null,u=!1,p=null,m=null,g=null,f=null,_=null,v=null,x=null,M=new Ft(0,0,0),S=0,b=!1,y=null,E=null,A=null,R=null,I=null,lt.set(0,0,r.canvas.width,r.canvas.height),ct.set(0,0,r.canvas.width,r.canvas.height),e.reset(),i.reset(),n.reset()}}}function $f(r,t,e,i,n,s,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator<"u"&&/OculusBrowser/g.test(navigator.userAgent),c=new st,h=new WeakMap,d,u=new WeakMap,p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(C,P){return p?new OffscreenCanvas(C,P):Ys("canvas")}function g(C,P,G){let z=1,w=vt(C);if((w.width>G||w.height>G)&&(z=G/Math.max(w.width,w.height)),z<1){if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let N=Math.floor(z*w.width),H=Math.floor(z*w.height);d===void 0&&(d=m(N,H));let B=P?m(N,H):d;return B.width=N,B.height=H,B.getContext("2d").drawImage(C,0,0,N,H),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+w.width+"x"+w.height+") to ("+N+"x"+H+")."),B}return"data"in C&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+w.width+"x"+w.height+")."),C}return C}function f(C){return C.generateMipmaps}function _(C){r.generateMipmap(C)}function v(C){return C.isWebGLCubeRenderTarget?r.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?r.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?r.TEXTURE_2D_ARRAY:r.TEXTURE_2D}function x(C,P,G,z,w=!1){if(C!==null){if(r[C]!==void 0)return r[C];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let N=P;if(P===r.RED&&(G===r.FLOAT&&(N=r.R32F),G===r.HALF_FLOAT&&(N=r.R16F),G===r.UNSIGNED_BYTE&&(N=r.R8)),P===r.RED_INTEGER&&(G===r.UNSIGNED_BYTE&&(N=r.R8UI),G===r.UNSIGNED_SHORT&&(N=r.R16UI),G===r.UNSIGNED_INT&&(N=r.R32UI),G===r.BYTE&&(N=r.R8I),G===r.SHORT&&(N=r.R16I),G===r.INT&&(N=r.R32I)),P===r.RG&&(G===r.FLOAT&&(N=r.RG32F),G===r.HALF_FLOAT&&(N=r.RG16F),G===r.UNSIGNED_BYTE&&(N=r.RG8)),P===r.RG_INTEGER&&(G===r.UNSIGNED_BYTE&&(N=r.RG8UI),G===r.UNSIGNED_SHORT&&(N=r.RG16UI),G===r.UNSIGNED_INT&&(N=r.RG32UI),G===r.BYTE&&(N=r.RG8I),G===r.SHORT&&(N=r.RG16I),G===r.INT&&(N=r.RG32I)),P===r.RGB_INTEGER&&(G===r.UNSIGNED_BYTE&&(N=r.RGB8UI),G===r.UNSIGNED_SHORT&&(N=r.RGB16UI),G===r.UNSIGNED_INT&&(N=r.RGB32UI),G===r.BYTE&&(N=r.RGB8I),G===r.SHORT&&(N=r.RGB16I),G===r.INT&&(N=r.RGB32I)),P===r.RGBA_INTEGER&&(G===r.UNSIGNED_BYTE&&(N=r.RGBA8UI),G===r.UNSIGNED_SHORT&&(N=r.RGBA16UI),G===r.UNSIGNED_INT&&(N=r.RGBA32UI),G===r.BYTE&&(N=r.RGBA8I),G===r.SHORT&&(N=r.RGBA16I),G===r.INT&&(N=r.RGBA32I)),P===r.RGB&&(G===r.UNSIGNED_INT_5_9_9_9_REV&&(N=r.RGB9_E5),G===r.UNSIGNED_INT_10F_11F_11F_REV&&(N=r.R11F_G11F_B10F)),P===r.RGBA){let H=w?qs:Wt.getTransfer(z);G===r.FLOAT&&(N=r.RGBA32F),G===r.HALF_FLOAT&&(N=r.RGBA16F),G===r.UNSIGNED_BYTE&&(N=H===$t?r.SRGB8_ALPHA8:r.RGBA8),G===r.UNSIGNED_SHORT_4_4_4_4&&(N=r.RGBA4),G===r.UNSIGNED_SHORT_5_5_5_1&&(N=r.RGB5_A1)}return N!==r.R16F&&N!==r.R32F&&N!==r.RG16F&&N!==r.RG32F&&N!==r.RGBA16F&&N!==r.RGBA32F||t.get("EXT_color_buffer_float"),N}function M(C,P){let G;return C?P===null||P===qi||P===ys?G=r.DEPTH24_STENCIL8:P===Mi?G=r.DEPTH32F_STENCIL8:P===xs&&(G=r.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):P===null||P===qi||P===ys?G=r.DEPTH_COMPONENT24:P===Mi?G=r.DEPTH_COMPONENT32F:P===xs&&(G=r.DEPTH_COMPONENT16),G}function S(C,P){return f(C)===!0||C.isFramebufferTexture&&C.minFilter!==Ve&&C.minFilter!==we?Math.log2(Math.max(P.width,P.height))+1:C.mipmaps!==void 0&&C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?P.mipmaps.length:1}function b(C){let P=C.target;P.removeEventListener("dispose",b),(function(G){let z=i.get(G);if(z.__webglInit===void 0)return;let w=G.source,N=u.get(w);if(N){let H=N[z.__cacheKey];H.usedTimes--,H.usedTimes===0&&E(G),Object.keys(N).length===0&&u.delete(w)}i.remove(G)})(P),P.isVideoTexture&&h.delete(P)}function y(C){let P=C.target;P.removeEventListener("dispose",y),(function(G){let z=i.get(G);if(G.depthTexture&&(G.depthTexture.dispose(),i.remove(G.depthTexture)),G.isWebGLCubeRenderTarget)for(let N=0;N<6;N++){if(Array.isArray(z.__webglFramebuffer[N]))for(let H=0;H<z.__webglFramebuffer[N].length;H++)r.deleteFramebuffer(z.__webglFramebuffer[N][H]);else r.deleteFramebuffer(z.__webglFramebuffer[N]);z.__webglDepthbuffer&&r.deleteRenderbuffer(z.__webglDepthbuffer[N])}else{if(Array.isArray(z.__webglFramebuffer))for(let N=0;N<z.__webglFramebuffer.length;N++)r.deleteFramebuffer(z.__webglFramebuffer[N]);else r.deleteFramebuffer(z.__webglFramebuffer);if(z.__webglDepthbuffer&&r.deleteRenderbuffer(z.__webglDepthbuffer),z.__webglMultisampledFramebuffer&&r.deleteFramebuffer(z.__webglMultisampledFramebuffer),z.__webglColorRenderbuffer)for(let N=0;N<z.__webglColorRenderbuffer.length;N++)z.__webglColorRenderbuffer[N]&&r.deleteRenderbuffer(z.__webglColorRenderbuffer[N]);z.__webglDepthRenderbuffer&&r.deleteRenderbuffer(z.__webglDepthRenderbuffer)}let w=G.textures;for(let N=0,H=w.length;N<H;N++){let B=i.get(w[N]);B.__webglTexture&&(r.deleteTexture(B.__webglTexture),a.memory.textures--),i.remove(w[N])}i.remove(G)})(P)}function E(C){let P=i.get(C);r.deleteTexture(P.__webglTexture);let G=C.source;delete u.get(G)[P.__cacheKey],a.memory.textures--}let A=0;function R(C,P){let G=i.get(C);if(C.isVideoTexture&&(function(z){let w=a.render.frame;h.get(z)!==w&&(h.set(z,w),z.update())})(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&G.__version!==C.version){let z=C.image;if(z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else{if(z.complete!==!1)return void X(G,C,P);console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete")}}else C.isExternalTexture&&(G.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(r.TEXTURE_2D,G.__webglTexture,r.TEXTURE0+P)}let I={[os]:r.REPEAT,[ls]:r.CLAMP_TO_EDGE,[aa]:r.MIRRORED_REPEAT},T={[Ve]:r.NEAREST,[lu]:r.NEAREST_MIPMAP_NEAREST,[_r]:r.NEAREST_MIPMAP_LINEAR,[we]:r.LINEAR,[oo]:r.LINEAR_MIPMAP_NEAREST,[Qe]:r.LINEAR_MIPMAP_LINEAR},U={[mu]:r.NEVER,[Mu]:r.ALWAYS,[gu]:r.LESS,[Mr]:r.LEQUAL,[vu]:r.EQUAL,[yu]:r.GEQUAL,[_u]:r.GREATER,[xu]:r.NOTEQUAL};function F(C,P){if(P.type!==Mi||t.has("OES_texture_float_linear")!==!1||P.magFilter!==we&&P.magFilter!==oo&&P.magFilter!==_r&&P.magFilter!==Qe&&P.minFilter!==we&&P.minFilter!==oo&&P.minFilter!==_r&&P.minFilter!==Qe||console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),r.texParameteri(C,r.TEXTURE_WRAP_S,I[P.wrapS]),r.texParameteri(C,r.TEXTURE_WRAP_T,I[P.wrapT]),C!==r.TEXTURE_3D&&C!==r.TEXTURE_2D_ARRAY||r.texParameteri(C,r.TEXTURE_WRAP_R,I[P.wrapR]),r.texParameteri(C,r.TEXTURE_MAG_FILTER,T[P.magFilter]),r.texParameteri(C,r.TEXTURE_MIN_FILTER,T[P.minFilter]),P.compareFunction&&(r.texParameteri(C,r.TEXTURE_COMPARE_MODE,r.COMPARE_REF_TO_TEXTURE),r.texParameteri(C,r.TEXTURE_COMPARE_FUNC,U[P.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(P.magFilter===Ve||P.minFilter!==_r&&P.minFilter!==Qe||P.type===Mi&&t.has("OES_texture_float_linear")===!1)return;if(P.anisotropy>1||i.get(P).__currentAnisotropy){let G=t.get("EXT_texture_filter_anisotropic");r.texParameterf(C,G.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(P.anisotropy,n.getMaxAnisotropy())),i.get(P).__currentAnisotropy=P.anisotropy}}}function O(C,P){let G=!1;C.__webglInit===void 0&&(C.__webglInit=!0,P.addEventListener("dispose",b));let z=P.source,w=u.get(z);w===void 0&&(w={},u.set(z,w));let N=(function(H){let B=[];return B.push(H.wrapS),B.push(H.wrapT),B.push(H.wrapR||0),B.push(H.magFilter),B.push(H.minFilter),B.push(H.anisotropy),B.push(H.internalFormat),B.push(H.format),B.push(H.type),B.push(H.generateMipmaps),B.push(H.premultiplyAlpha),B.push(H.flipY),B.push(H.unpackAlignment),B.push(H.colorSpace),B.join()})(P);if(N!==C.__cacheKey){w[N]===void 0&&(w[N]={texture:r.createTexture(),usedTimes:0},a.memory.textures++,G=!0),w[N].usedTimes++;let H=w[C.__cacheKey];H!==void 0&&(w[C.__cacheKey].usedTimes--,H.usedTimes===0&&E(P)),C.__cacheKey=N,C.__webglTexture=w[N].texture}return G}function V(C,P,G){return Math.floor(Math.floor(C/G)/P)}function X(C,P,G){let z=r.TEXTURE_2D;(P.isDataArrayTexture||P.isCompressedArrayTexture)&&(z=r.TEXTURE_2D_ARRAY),P.isData3DTexture&&(z=r.TEXTURE_3D);let w=O(C,P),N=P.source;e.bindTexture(z,C.__webglTexture,r.TEXTURE0+G);let H=i.get(N);if(N.version!==H.__version||w===!0){e.activeTexture(r.TEXTURE0+G);let B=Wt.getPrimaries(Wt.workingColorSpace),J=P.colorSpace===On?null:Wt.getPrimaries(P.colorSpace),W=P.colorSpace===On||B===J?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,P.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,P.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,P.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,W);let j=g(P.image,!1,n.maxTextureSize);j=ht(P,j);let rt=s.convert(P.format,P.colorSpace),dt=s.convert(P.type),at,gt=x(P.internalFormat,rt,dt,P.colorSpace,P.isVideoTexture);F(z,P);let yt=P.mipmaps,bt=P.isVideoTexture!==!0,kt=H.__version===void 0||w===!0,qt=N.dataReady,jt=S(P,j);if(P.isDepthTexture)gt=M(P.format===yr,P.type),kt&&(bt?e.texStorage2D(r.TEXTURE_2D,1,gt,j.width,j.height):e.texImage2D(r.TEXTURE_2D,0,gt,j.width,j.height,0,rt,dt,null));else if(P.isDataTexture)if(yt.length>0){bt&&kt&&e.texStorage2D(r.TEXTURE_2D,jt,gt,yt[0].width,yt[0].height);for(let pt=0,Tt=yt.length;pt<Tt;pt++)at=yt[pt],bt?qt&&e.texSubImage2D(r.TEXTURE_2D,pt,0,0,at.width,at.height,rt,dt,at.data):e.texImage2D(r.TEXTURE_2D,pt,gt,at.width,at.height,0,rt,dt,at.data);P.generateMipmaps=!1}else bt?(kt&&e.texStorage2D(r.TEXTURE_2D,jt,gt,j.width,j.height),qt&&(function(pt,Tt,Bt,Ae){let xt=pt.updateRanges;if(xt.length===0)e.texSubImage2D(r.TEXTURE_2D,0,0,0,Tt.width,Tt.height,Bt,Ae,Tt.data);else{xt.sort((k,Me)=>k.start-Me.start);let Zt=0;for(let k=1;k<xt.length;k++){let Me=xt[Zt],Re=xt[k],se=Me.start+Me.count,_n=V(Re.start,Tt.width,4),xn=V(Me.start,Tt.width,4);Re.start<=se+1&&_n===xn&&V(Re.start+Re.count-1,Tt.width,4)===_n?Me.count=Math.max(Me.count,Re.start+Re.count-Me.start):(++Zt,xt[Zt]=Re)}xt.length=Zt+1;let Ht=r.getParameter(r.UNPACK_ROW_LENGTH),ei=r.getParameter(r.UNPACK_SKIP_PIXELS),Pi=r.getParameter(r.UNPACK_SKIP_ROWS);r.pixelStorei(r.UNPACK_ROW_LENGTH,Tt.width);for(let k=0,Me=xt.length;k<Me;k++){let Re=xt[k],se=Math.floor(Re.start/4),_n=Math.ceil(Re.count/4),xn=se%Tt.width,Ns=Math.floor(se/Tt.width),Pr=_n;r.pixelStorei(r.UNPACK_SKIP_PIXELS,xn),r.pixelStorei(r.UNPACK_SKIP_ROWS,Ns),e.texSubImage2D(r.TEXTURE_2D,0,xn,Ns,Pr,1,Bt,Ae,Tt.data)}pt.clearUpdateRanges(),r.pixelStorei(r.UNPACK_ROW_LENGTH,Ht),r.pixelStorei(r.UNPACK_SKIP_PIXELS,ei),r.pixelStorei(r.UNPACK_SKIP_ROWS,Pi)}})(P,j,rt,dt)):e.texImage2D(r.TEXTURE_2D,0,gt,j.width,j.height,0,rt,dt,j.data);else if(P.isCompressedTexture)if(P.isCompressedArrayTexture){bt&&kt&&e.texStorage3D(r.TEXTURE_2D_ARRAY,jt,gt,yt[0].width,yt[0].height,j.depth);for(let pt=0,Tt=yt.length;pt<Tt;pt++)if(at=yt[pt],P.format!==We)if(rt!==null)if(bt){if(qt)if(P.layerUpdates.size>0){let Bt=Sc(at.width,at.height,P.format,P.type);for(let Ae of P.layerUpdates){let xt=at.data.subarray(Ae*Bt/at.data.BYTES_PER_ELEMENT,(Ae+1)*Bt/at.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,pt,0,0,Ae,at.width,at.height,1,rt,xt)}P.clearLayerUpdates()}else e.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,pt,0,0,0,at.width,at.height,j.depth,rt,at.data)}else e.compressedTexImage3D(r.TEXTURE_2D_ARRAY,pt,gt,at.width,at.height,j.depth,0,at.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else bt?qt&&e.texSubImage3D(r.TEXTURE_2D_ARRAY,pt,0,0,0,at.width,at.height,j.depth,rt,dt,at.data):e.texImage3D(r.TEXTURE_2D_ARRAY,pt,gt,at.width,at.height,j.depth,0,rt,dt,at.data)}else{bt&&kt&&e.texStorage2D(r.TEXTURE_2D,jt,gt,yt[0].width,yt[0].height);for(let pt=0,Tt=yt.length;pt<Tt;pt++)at=yt[pt],P.format!==We?rt!==null?bt?qt&&e.compressedTexSubImage2D(r.TEXTURE_2D,pt,0,0,at.width,at.height,rt,at.data):e.compressedTexImage2D(r.TEXTURE_2D,pt,gt,at.width,at.height,0,at.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):bt?qt&&e.texSubImage2D(r.TEXTURE_2D,pt,0,0,at.width,at.height,rt,dt,at.data):e.texImage2D(r.TEXTURE_2D,pt,gt,at.width,at.height,0,rt,dt,at.data)}else if(P.isDataArrayTexture)if(bt){if(kt&&e.texStorage3D(r.TEXTURE_2D_ARRAY,jt,gt,j.width,j.height,j.depth),qt)if(P.layerUpdates.size>0){let pt=Sc(j.width,j.height,P.format,P.type);for(let Tt of P.layerUpdates){let Bt=j.data.subarray(Tt*pt/j.data.BYTES_PER_ELEMENT,(Tt+1)*pt/j.data.BYTES_PER_ELEMENT);e.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,Tt,j.width,j.height,1,rt,dt,Bt)}P.clearLayerUpdates()}else e.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,rt,dt,j.data)}else e.texImage3D(r.TEXTURE_2D_ARRAY,0,gt,j.width,j.height,j.depth,0,rt,dt,j.data);else if(P.isData3DTexture)bt?(kt&&e.texStorage3D(r.TEXTURE_3D,jt,gt,j.width,j.height,j.depth),qt&&e.texSubImage3D(r.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,rt,dt,j.data)):e.texImage3D(r.TEXTURE_3D,0,gt,j.width,j.height,j.depth,0,rt,dt,j.data);else if(P.isFramebufferTexture){if(kt)if(bt)e.texStorage2D(r.TEXTURE_2D,jt,gt,j.width,j.height);else{let pt=j.width,Tt=j.height;for(let Bt=0;Bt<jt;Bt++)e.texImage2D(r.TEXTURE_2D,Bt,gt,pt,Tt,0,rt,dt,null),pt>>=1,Tt>>=1}}else if(yt.length>0){if(bt&&kt){let pt=vt(yt[0]);e.texStorage2D(r.TEXTURE_2D,jt,gt,pt.width,pt.height)}for(let pt=0,Tt=yt.length;pt<Tt;pt++)at=yt[pt],bt?qt&&e.texSubImage2D(r.TEXTURE_2D,pt,0,0,rt,dt,at):e.texImage2D(r.TEXTURE_2D,pt,gt,rt,dt,at);P.generateMipmaps=!1}else if(bt){if(kt){let pt=vt(j);e.texStorage2D(r.TEXTURE_2D,jt,gt,pt.width,pt.height)}qt&&e.texSubImage2D(r.TEXTURE_2D,0,0,0,rt,dt,j)}else e.texImage2D(r.TEXTURE_2D,0,gt,rt,dt,j);f(P)&&_(z),H.__version=N.version,P.onUpdate&&P.onUpdate(P)}C.__version=P.version}function q(C,P,G,z,w,N){let H=s.convert(G.format,G.colorSpace),B=s.convert(G.type),J=x(G.internalFormat,H,B,G.colorSpace),W=i.get(P),j=i.get(G);if(j.__renderTarget=P,!W.__hasExternalTextures){let rt=Math.max(1,P.width>>N),dt=Math.max(1,P.height>>N);w===r.TEXTURE_3D||w===r.TEXTURE_2D_ARRAY?e.texImage3D(w,N,J,rt,dt,P.depth,0,H,B,null):e.texImage2D(w,N,J,rt,dt,0,H,B,null)}e.bindFramebuffer(r.FRAMEBUFFER,C),et(P)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,z,w,j.__webglTexture,0,tt(P)):(w===r.TEXTURE_2D||w>=r.TEXTURE_CUBE_MAP_POSITIVE_X&&w<=r.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&r.framebufferTexture2D(r.FRAMEBUFFER,z,w,j.__webglTexture,N),e.bindFramebuffer(r.FRAMEBUFFER,null)}function Q(C,P,G){if(r.bindRenderbuffer(r.RENDERBUFFER,C),P.depthBuffer){let z=P.depthTexture,w=z&&z.isDepthTexture?z.type:null,N=M(P.stencilBuffer,w),H=P.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,B=tt(P);et(P)?o.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,B,N,P.width,P.height):G?r.renderbufferStorageMultisample(r.RENDERBUFFER,B,N,P.width,P.height):r.renderbufferStorage(r.RENDERBUFFER,N,P.width,P.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,H,r.RENDERBUFFER,C)}else{let z=P.textures;for(let w=0;w<z.length;w++){let N=z[w],H=s.convert(N.format,N.colorSpace),B=s.convert(N.type),J=x(N.internalFormat,H,B,N.colorSpace),W=tt(P);G&&et(P)===!1?r.renderbufferStorageMultisample(r.RENDERBUFFER,W,J,P.width,P.height):et(P)?o.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,W,J,P.width,P.height):r.renderbufferStorage(r.RENDERBUFFER,J,P.width,P.height)}}r.bindRenderbuffer(r.RENDERBUFFER,null)}function lt(C,P){if(P&&P.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(r.FRAMEBUFFER,C),!P.depthTexture||!P.depthTexture.isDepthTexture)throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let G=i.get(P.depthTexture);G.__renderTarget=P,G.__webglTexture&&P.depthTexture.image.width===P.width&&P.depthTexture.image.height===P.height||(P.depthTexture.image.width=P.width,P.depthTexture.image.height=P.height,P.depthTexture.needsUpdate=!0),R(P.depthTexture,0);let z=G.__webglTexture,w=tt(P);if(P.depthTexture.format===xr)et(P)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,z,0,w):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.TEXTURE_2D,z,0);else{if(P.depthTexture.format!==yr)throw new Error("Unknown depthTexture format");et(P)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,z,0,w):r.framebufferTexture2D(r.FRAMEBUFFER,r.DEPTH_STENCIL_ATTACHMENT,r.TEXTURE_2D,z,0)}}function ct(C){let P=i.get(C),G=C.isWebGLCubeRenderTarget===!0;if(P.__boundDepthTexture!==C.depthTexture){let z=C.depthTexture;if(P.__depthDisposeCallback&&P.__depthDisposeCallback(),z){let w=()=>{delete P.__boundDepthTexture,delete P.__depthDisposeCallback,z.removeEventListener("dispose",w)};z.addEventListener("dispose",w),P.__depthDisposeCallback=w}P.__boundDepthTexture=z}if(C.depthTexture&&!P.__autoAllocateDepthBuffer){if(G)throw new Error("target.depthTexture not supported in Cube render targets");let z=C.texture.mipmaps;z&&z.length>0?lt(P.__webglFramebuffer[0],C):lt(P.__webglFramebuffer,C)}else if(G){P.__webglDepthbuffer=[];for(let z=0;z<6;z++)if(e.bindFramebuffer(r.FRAMEBUFFER,P.__webglFramebuffer[z]),P.__webglDepthbuffer[z]===void 0)P.__webglDepthbuffer[z]=r.createRenderbuffer(),Q(P.__webglDepthbuffer[z],C,!1);else{let w=C.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,N=P.__webglDepthbuffer[z];r.bindRenderbuffer(r.RENDERBUFFER,N),r.framebufferRenderbuffer(r.FRAMEBUFFER,w,r.RENDERBUFFER,N)}}else{let z=C.texture.mipmaps;if(z&&z.length>0?e.bindFramebuffer(r.FRAMEBUFFER,P.__webglFramebuffer[0]):e.bindFramebuffer(r.FRAMEBUFFER,P.__webglFramebuffer),P.__webglDepthbuffer===void 0)P.__webglDepthbuffer=r.createRenderbuffer(),Q(P.__webglDepthbuffer,C,!1);else{let w=C.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,N=P.__webglDepthbuffer;r.bindRenderbuffer(r.RENDERBUFFER,N),r.framebufferRenderbuffer(r.FRAMEBUFFER,w,r.RENDERBUFFER,N)}}e.bindFramebuffer(r.FRAMEBUFFER,null)}let ot=[],$=[];function tt(C){return Math.min(n.maxSamples,C.samples)}function et(C){let P=i.get(C);return C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&P.__useRenderToTexture!==!1}function ht(C,P){let G=C.colorSpace,z=C.format,w=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||G!==ki&&G!==On&&(Wt.getTransfer(G)===$t?z===We&&w===Xi||console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",G)),P}function vt(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(c.width=C.naturalWidth||C.width,c.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(c.width=C.displayWidth,c.height=C.displayHeight):(c.width=C.width,c.height=C.height),c}this.allocateTextureUnit=function(){let C=A;return C>=n.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+C+" texture units while this GPU supports only "+n.maxTextures),A+=1,C},this.resetTextureUnits=function(){A=0},this.setTexture2D=R,this.setTexture2DArray=function(C,P){let G=i.get(C);C.isRenderTargetTexture===!1&&C.version>0&&G.__version!==C.version?X(G,C,P):e.bindTexture(r.TEXTURE_2D_ARRAY,G.__webglTexture,r.TEXTURE0+P)},this.setTexture3D=function(C,P){let G=i.get(C);C.isRenderTargetTexture===!1&&C.version>0&&G.__version!==C.version?X(G,C,P):e.bindTexture(r.TEXTURE_3D,G.__webglTexture,r.TEXTURE0+P)},this.setTextureCube=function(C,P){let G=i.get(C);C.version>0&&G.__version!==C.version?(function(z,w,N){if(w.image.length!==6)return;let H=O(z,w),B=w.source;e.bindTexture(r.TEXTURE_CUBE_MAP,z.__webglTexture,r.TEXTURE0+N);let J=i.get(B);if(B.version!==J.__version||H===!0){e.activeTexture(r.TEXTURE0+N);let W=Wt.getPrimaries(Wt.workingColorSpace),j=w.colorSpace===On?null:Wt.getPrimaries(w.colorSpace),rt=w.colorSpace===On||W===j?r.NONE:r.BROWSER_DEFAULT_WEBGL;r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,w.flipY),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),r.pixelStorei(r.UNPACK_ALIGNMENT,w.unpackAlignment),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,rt);let dt=w.isCompressedTexture||w.image[0].isCompressedTexture,at=w.image[0]&&w.image[0].isDataTexture,gt=[];for(let xt=0;xt<6;xt++)gt[xt]=dt||at?at?w.image[xt].image:w.image[xt]:g(w.image[xt],!0,n.maxCubemapSize),gt[xt]=ht(w,gt[xt]);let yt=gt[0],bt=s.convert(w.format,w.colorSpace),kt=s.convert(w.type),qt=x(w.internalFormat,bt,kt,w.colorSpace),jt=w.isVideoTexture!==!0,pt=J.__version===void 0||H===!0,Tt=B.dataReady,Bt,Ae=S(w,yt);if(F(r.TEXTURE_CUBE_MAP,w),dt){jt&&pt&&e.texStorage2D(r.TEXTURE_CUBE_MAP,Ae,qt,yt.width,yt.height);for(let xt=0;xt<6;xt++){Bt=gt[xt].mipmaps;for(let Zt=0;Zt<Bt.length;Zt++){let Ht=Bt[Zt];w.format!==We?bt!==null?jt?Tt&&e.compressedTexSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Zt,0,0,Ht.width,Ht.height,bt,Ht.data):e.compressedTexImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Zt,qt,Ht.width,Ht.height,0,Ht.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):jt?Tt&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Zt,0,0,Ht.width,Ht.height,bt,kt,Ht.data):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Zt,qt,Ht.width,Ht.height,0,bt,kt,Ht.data)}}}else{if(Bt=w.mipmaps,jt&&pt){Bt.length>0&&Ae++;let xt=vt(gt[0]);e.texStorage2D(r.TEXTURE_CUBE_MAP,Ae,qt,xt.width,xt.height)}for(let xt=0;xt<6;xt++)if(at){jt?Tt&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+xt,0,0,0,gt[xt].width,gt[xt].height,bt,kt,gt[xt].data):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+xt,0,qt,gt[xt].width,gt[xt].height,0,bt,kt,gt[xt].data);for(let Zt=0;Zt<Bt.length;Zt++){let Ht=Bt[Zt].image[xt].image;jt?Tt&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Zt+1,0,0,Ht.width,Ht.height,bt,kt,Ht.data):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Zt+1,qt,Ht.width,Ht.height,0,bt,kt,Ht.data)}}else{jt?Tt&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+xt,0,0,0,bt,kt,gt[xt]):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+xt,0,qt,bt,kt,gt[xt]);for(let Zt=0;Zt<Bt.length;Zt++){let Ht=Bt[Zt];jt?Tt&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Zt+1,0,0,bt,kt,Ht.image[xt]):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Zt+1,qt,bt,kt,Ht.image[xt])}}}f(w)&&_(r.TEXTURE_CUBE_MAP),J.__version=B.version,w.onUpdate&&w.onUpdate(w)}z.__version=w.version})(G,C,P):e.bindTexture(r.TEXTURE_CUBE_MAP,G.__webglTexture,r.TEXTURE0+P)},this.rebindTextures=function(C,P,G){let z=i.get(C);P!==void 0&&q(z.__webglFramebuffer,C,C.texture,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,0),G!==void 0&&ct(C)},this.setupRenderTarget=function(C){let P=C.texture,G=i.get(C),z=i.get(P);C.addEventListener("dispose",y);let w=C.textures,N=C.isWebGLCubeRenderTarget===!0,H=w.length>1;if(H||(z.__webglTexture===void 0&&(z.__webglTexture=r.createTexture()),z.__version=P.version,a.memory.textures++),N){G.__webglFramebuffer=[];for(let B=0;B<6;B++)if(P.mipmaps&&P.mipmaps.length>0){G.__webglFramebuffer[B]=[];for(let J=0;J<P.mipmaps.length;J++)G.__webglFramebuffer[B][J]=r.createFramebuffer()}else G.__webglFramebuffer[B]=r.createFramebuffer()}else{if(P.mipmaps&&P.mipmaps.length>0){G.__webglFramebuffer=[];for(let B=0;B<P.mipmaps.length;B++)G.__webglFramebuffer[B]=r.createFramebuffer()}else G.__webglFramebuffer=r.createFramebuffer();if(H)for(let B=0,J=w.length;B<J;B++){let W=i.get(w[B]);W.__webglTexture===void 0&&(W.__webglTexture=r.createTexture(),a.memory.textures++)}if(C.samples>0&&et(C)===!1){G.__webglMultisampledFramebuffer=r.createFramebuffer(),G.__webglColorRenderbuffer=[],e.bindFramebuffer(r.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let B=0;B<w.length;B++){let J=w[B];G.__webglColorRenderbuffer[B]=r.createRenderbuffer(),r.bindRenderbuffer(r.RENDERBUFFER,G.__webglColorRenderbuffer[B]);let W=s.convert(J.format,J.colorSpace),j=s.convert(J.type),rt=x(J.internalFormat,W,j,J.colorSpace,C.isXRRenderTarget===!0),dt=tt(C);r.renderbufferStorageMultisample(r.RENDERBUFFER,dt,rt,C.width,C.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+B,r.RENDERBUFFER,G.__webglColorRenderbuffer[B])}r.bindRenderbuffer(r.RENDERBUFFER,null),C.depthBuffer&&(G.__webglDepthRenderbuffer=r.createRenderbuffer(),Q(G.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(r.FRAMEBUFFER,null)}}if(N){e.bindTexture(r.TEXTURE_CUBE_MAP,z.__webglTexture),F(r.TEXTURE_CUBE_MAP,P);for(let B=0;B<6;B++)if(P.mipmaps&&P.mipmaps.length>0)for(let J=0;J<P.mipmaps.length;J++)q(G.__webglFramebuffer[B][J],C,P,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+B,J);else q(G.__webglFramebuffer[B],C,P,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+B,0);f(P)&&_(r.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(H){for(let B=0,J=w.length;B<J;B++){let W=w[B],j=i.get(W),rt=r.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(rt=C.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),e.bindTexture(rt,j.__webglTexture),F(rt,W),q(G.__webglFramebuffer,C,W,r.COLOR_ATTACHMENT0+B,rt,0),f(W)&&_(rt)}e.unbindTexture()}else{let B=r.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(B=C.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),e.bindTexture(B,z.__webglTexture),F(B,P),P.mipmaps&&P.mipmaps.length>0)for(let J=0;J<P.mipmaps.length;J++)q(G.__webglFramebuffer[J],C,P,r.COLOR_ATTACHMENT0,B,J);else q(G.__webglFramebuffer,C,P,r.COLOR_ATTACHMENT0,B,0);f(P)&&_(B),e.unbindTexture()}C.depthBuffer&&ct(C)},this.updateRenderTargetMipmap=function(C){let P=C.textures;for(let G=0,z=P.length;G<z;G++){let w=P[G];if(f(w)){let N=v(C),H=i.get(w).__webglTexture;e.bindTexture(N,H),_(N),e.unbindTexture()}}},this.updateMultisampleRenderTarget=function(C){if(C.samples>0){if(et(C)===!1){let P=C.textures,G=C.width,z=C.height,w=r.COLOR_BUFFER_BIT,N=C.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,H=i.get(C),B=P.length>1;if(B)for(let W=0;W<P.length;W++)e.bindFramebuffer(r.FRAMEBUFFER,H.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+W,r.RENDERBUFFER,null),e.bindFramebuffer(r.FRAMEBUFFER,H.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+W,r.TEXTURE_2D,null,0);e.bindFramebuffer(r.READ_FRAMEBUFFER,H.__webglMultisampledFramebuffer);let J=C.texture.mipmaps;J&&J.length>0?e.bindFramebuffer(r.DRAW_FRAMEBUFFER,H.__webglFramebuffer[0]):e.bindFramebuffer(r.DRAW_FRAMEBUFFER,H.__webglFramebuffer);for(let W=0;W<P.length;W++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(w|=r.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(w|=r.STENCIL_BUFFER_BIT)),B){r.framebufferRenderbuffer(r.READ_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.RENDERBUFFER,H.__webglColorRenderbuffer[W]);let j=i.get(P[W]).__webglTexture;r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,j,0)}r.blitFramebuffer(0,0,G,z,0,0,G,z,w,r.NEAREST),l===!0&&(ot.length=0,$.length=0,ot.push(r.COLOR_ATTACHMENT0+W),C.depthBuffer&&C.resolveDepthBuffer===!1&&(ot.push(N),$.push(N),r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,$)),r.invalidateFramebuffer(r.READ_FRAMEBUFFER,ot))}if(e.bindFramebuffer(r.READ_FRAMEBUFFER,null),e.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),B)for(let W=0;W<P.length;W++){e.bindFramebuffer(r.FRAMEBUFFER,H.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+W,r.RENDERBUFFER,H.__webglColorRenderbuffer[W]);let j=i.get(P[W]).__webglTexture;e.bindFramebuffer(r.FRAMEBUFFER,H.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+W,r.TEXTURE_2D,j,0)}e.bindFramebuffer(r.DRAW_FRAMEBUFFER,H.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.resolveDepthBuffer===!1&&l){let P=C.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,[P])}}},this.setupDepthRenderbuffer=ct,this.setupFrameBufferTexture=q,this.useMultisampledRTT=et}function Qf(r,t){return{convert:function(e,i=On){let n,s=Wt.getTransfer(i);if(e===Xi)return r.UNSIGNED_BYTE;if(e===co)return r.UNSIGNED_SHORT_4_4_4_4;if(e===ho)return r.UNSIGNED_SHORT_5_5_5_1;if(e===kl)return r.UNSIGNED_INT_5_9_9_9_REV;if(e===Hl)return r.UNSIGNED_INT_10F_11F_11F_REV;if(e===Bl)return r.BYTE;if(e===zl)return r.SHORT;if(e===xs)return r.UNSIGNED_SHORT;if(e===lo)return r.INT;if(e===qi)return r.UNSIGNED_INT;if(e===Mi)return r.FLOAT;if(e===cn)return r.HALF_FLOAT;if(e===cu)return r.ALPHA;if(e===hu)return r.RGB;if(e===We)return r.RGBA;if(e===xr)return r.DEPTH_COMPONENT;if(e===yr)return r.DEPTH_STENCIL;if(e===Ms)return r.RED;if(e===uo)return r.RED_INTEGER;if(e===uu)return r.RG;if(e===Vl)return r.RG_INTEGER;if(e===Gl)return r.RGBA_INTEGER;if(e===po||e===fo||e===mo||e===go)if(s===$t){if(n=t.get("WEBGL_compressed_texture_s3tc_srgb"),n===null)return null;if(e===po)return n.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(e===fo)return n.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(e===mo)return n.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(e===go)return n.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else{if(n=t.get("WEBGL_compressed_texture_s3tc"),n===null)return null;if(e===po)return n.COMPRESSED_RGB_S3TC_DXT1_EXT;if(e===fo)return n.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(e===mo)return n.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(e===go)return n.COMPRESSED_RGBA_S3TC_DXT5_EXT}if(e===Wl||e===Xl||e===ql||e===jl){if(n=t.get("WEBGL_compressed_texture_pvrtc"),n===null)return null;if(e===Wl)return n.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(e===Xl)return n.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(e===ql)return n.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(e===jl)return n.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}if(e===Yl||e===Zl||e===Jl){if(n=t.get("WEBGL_compressed_texture_etc"),n===null)return null;if(e===Yl||e===Zl)return s===$t?n.COMPRESSED_SRGB8_ETC2:n.COMPRESSED_RGB8_ETC2;if(e===Jl)return s===$t?n.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:n.COMPRESSED_RGBA8_ETC2_EAC}if(e===Kl||e===$l||e===Ql||e===tc||e===ec||e===ic||e===nc||e===sc||e===rc||e===ac||e===oc||e===lc||e===cc||e===hc){if(n=t.get("WEBGL_compressed_texture_astc"),n===null)return null;if(e===Kl)return s===$t?n.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:n.COMPRESSED_RGBA_ASTC_4x4_KHR;if(e===$l)return s===$t?n.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:n.COMPRESSED_RGBA_ASTC_5x4_KHR;if(e===Ql)return s===$t?n.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:n.COMPRESSED_RGBA_ASTC_5x5_KHR;if(e===tc)return s===$t?n.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:n.COMPRESSED_RGBA_ASTC_6x5_KHR;if(e===ec)return s===$t?n.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:n.COMPRESSED_RGBA_ASTC_6x6_KHR;if(e===ic)return s===$t?n.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:n.COMPRESSED_RGBA_ASTC_8x5_KHR;if(e===nc)return s===$t?n.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:n.COMPRESSED_RGBA_ASTC_8x6_KHR;if(e===sc)return s===$t?n.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:n.COMPRESSED_RGBA_ASTC_8x8_KHR;if(e===rc)return s===$t?n.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:n.COMPRESSED_RGBA_ASTC_10x5_KHR;if(e===ac)return s===$t?n.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:n.COMPRESSED_RGBA_ASTC_10x6_KHR;if(e===oc)return s===$t?n.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:n.COMPRESSED_RGBA_ASTC_10x8_KHR;if(e===lc)return s===$t?n.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:n.COMPRESSED_RGBA_ASTC_10x10_KHR;if(e===cc)return s===$t?n.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:n.COMPRESSED_RGBA_ASTC_12x10_KHR;if(e===hc)return s===$t?n.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:n.COMPRESSED_RGBA_ASTC_12x12_KHR}if(e===uc||e===dc||e===pc){if(n=t.get("EXT_texture_compression_bptc"),n===null)return null;if(e===uc)return s===$t?n.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:n.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(e===dc)return n.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(e===pc)return n.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}if(e===fc||e===mc||e===gc||e===vc){if(n=t.get("EXT_texture_compression_rgtc"),n===null)return null;if(e===fc)return n.COMPRESSED_RED_RGTC1_EXT;if(e===mc)return n.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(e===gc)return n.COMPRESSED_RED_GREEN_RGTC2_EXT;if(e===vc)return n.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}return e===ys?r.UNSIGNED_INT_24_8:r[e]!==void 0?r[e]:null}}}var Nc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new ir(t.texture);t.depthNear===e.depthNear&&t.depthFar===e.depthFar||(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new $e({vertexShader:`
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

}`,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new zt(new fs(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Fc=class extends Vi{constructor(t,e){super();let i=this,n=null,s=1,a=null,o="local-floor",l=1,c=null,h=null,d=null,u=null,p=null,m=null,g=typeof XRWebGLBinding<"u",f=new Nc,_={},v=e.getContextAttributes(),x=null,M=null,S=[],b=[],y=new st,E=null,A=new Te;A.viewport=new Jt;let R=new Te;R.viewport=new Jt;let I=[A,R],T=new Ya,U=null,F=null;function O($){let tt=b.indexOf($.inputSource);if(tt===-1)return;let et=S[tt];et!==void 0&&(et.update($.inputSource,$.frame,c||a),et.dispatchEvent({type:$.type,data:$.inputSource}))}function V(){n.removeEventListener("select",O),n.removeEventListener("selectstart",O),n.removeEventListener("selectend",O),n.removeEventListener("squeeze",O),n.removeEventListener("squeezestart",O),n.removeEventListener("squeezeend",O),n.removeEventListener("end",V),n.removeEventListener("inputsourceschange",X);for(let $=0;$<S.length;$++){let tt=b[$];tt!==null&&(b[$]=null,S[$].disconnect(tt))}U=null,F=null,f.reset();for(let $ in _)delete _[$];t.setRenderTarget(x),p=null,u=null,d=null,n=null,M=null,ot.stop(),i.isPresenting=!1,t.setPixelRatio(E),t.setSize(y.width,y.height,!1),i.dispatchEvent({type:"sessionend"})}function X($){for(let tt=0;tt<$.removed.length;tt++){let et=$.removed[tt],ht=b.indexOf(et);ht>=0&&(b[ht]=null,S[ht].disconnect(et))}for(let tt=0;tt<$.added.length;tt++){let et=$.added[tt],ht=b.indexOf(et);if(ht===-1){for(let C=0;C<S.length;C++){if(C>=b.length){b.push(et),ht=C;break}if(b[C]===null){b[C]=et,ht=C;break}}if(ht===-1)break}let vt=S[ht];vt&&vt.connect(et)}}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function($){let tt=S[$];return tt===void 0&&(tt=new us,S[$]=tt),tt.getTargetRaySpace()},this.getControllerGrip=function($){let tt=S[$];return tt===void 0&&(tt=new us,S[$]=tt),tt.getGripSpace()},this.getHand=function($){let tt=S[$];return tt===void 0&&(tt=new us,S[$]=tt),tt.getHandSpace()},this.setFramebufferScaleFactor=function($){s=$,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function($){o=$,i.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function($){c=$},this.getBaseLayer=function(){return u!==null?u:p},this.getBinding=function(){return d===null&&g&&(d=new XRWebGLBinding(n,e)),d},this.getFrame=function(){return m},this.getSession=function(){return n},this.setSession=async function($){if(n=$,n!==null){if(x=t.getRenderTarget(),n.addEventListener("select",O),n.addEventListener("selectstart",O),n.addEventListener("selectend",O),n.addEventListener("squeeze",O),n.addEventListener("squeezestart",O),n.addEventListener("squeezeend",O),n.addEventListener("end",V),n.addEventListener("inputsourceschange",X),v.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(y),g&&"createProjectionLayer"in XRWebGLBinding.prototype){let tt=null,et=null,ht=null;v.depth&&(ht=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,tt=v.stencil?yr:xr,et=v.stencil?ys:qi);let vt={colorFormat:e.RGBA8,depthFormat:ht,scaleFactor:s};d=this.getBinding(),u=d.createProjectionLayer(vt),n.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),M=new Ne(u.textureWidth,u.textureHeight,{format:We,type:Xi,depthTexture:new Ln(u.textureWidth,u.textureHeight,et,void 0,void 0,void 0,void 0,void 0,void 0,tt),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1})}else{let tt={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:s};p=new XRWebGLLayer(n,e,tt),n.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),M=new Ne(p.framebufferWidth,p.framebufferHeight,{format:We,type:Xi,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await n.requestReferenceSpace(o),ot.setContext(n),ot.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return f.getDepthTexture()};let q=new D,Q=new D;function lt($,tt){tt===null?$.matrixWorld.copy($.matrix):$.matrixWorld.multiplyMatrices(tt.matrixWorld,$.matrix),$.matrixWorldInverse.copy($.matrixWorld).invert()}this.updateCamera=function($){if(n===null)return;let tt=$.near,et=$.far;f.texture!==null&&(f.depthNear>0&&(tt=f.depthNear),f.depthFar>0&&(et=f.depthFar)),T.near=R.near=A.near=tt,T.far=R.far=A.far=et,U===T.near&&F===T.far||(n.updateRenderState({depthNear:T.near,depthFar:T.far}),U=T.near,F=T.far),T.layers.mask=6|$.layers.mask,A.layers.mask=3&T.layers.mask,R.layers.mask=5&T.layers.mask;let ht=$.parent,vt=T.cameras;lt(T,ht);for(let C=0;C<vt.length;C++)lt(vt[C],ht);vt.length===2?(function(C,P,G){q.setFromMatrixPosition(P.matrixWorld),Q.setFromMatrixPosition(G.matrixWorld);let z=q.distanceTo(Q),w=P.projectionMatrix.elements,N=G.projectionMatrix.elements,H=w[14]/(w[10]-1),B=w[14]/(w[10]+1),J=(w[9]+1)/w[5],W=(w[9]-1)/w[5],j=(w[8]-1)/w[0],rt=(N[8]+1)/N[0],dt=H*j,at=H*rt,gt=z/(-j+rt),yt=gt*-j;if(P.matrixWorld.decompose(C.position,C.quaternion,C.scale),C.translateX(yt),C.translateZ(gt),C.matrixWorld.compose(C.position,C.quaternion,C.scale),C.matrixWorldInverse.copy(C.matrixWorld).invert(),w[10]===-1)C.projectionMatrix.copy(P.projectionMatrix),C.projectionMatrixInverse.copy(P.projectionMatrixInverse);else{let bt=H+gt,kt=B+gt,qt=dt-yt,jt=at+(z-yt),pt=J*B/kt*bt,Tt=W*B/kt*bt;C.projectionMatrix.makePerspective(qt,jt,pt,Tt,bt,kt),C.projectionMatrixInverse.copy(C.projectionMatrix).invert()}})(T,A,R):T.projectionMatrix.copy(A.projectionMatrix),(function(C,P,G){G===null?C.matrix.copy(P.matrixWorld):(C.matrix.copy(G.matrixWorld),C.matrix.invert(),C.matrix.multiply(P.matrixWorld)),C.matrix.decompose(C.position,C.quaternion,C.scale),C.updateMatrixWorld(!0),C.projectionMatrix.copy(P.projectionMatrix),C.projectionMatrixInverse.copy(P.projectionMatrixInverse),C.isPerspectiveCamera&&(C.fov=2*la*Math.atan(1/C.projectionMatrix.elements[5]),C.zoom=1)})($,T,ht)},this.getCamera=function(){return T},this.getFoveation=function(){if(u!==null||p!==null)return l},this.setFoveation=function($){l=$,u!==null&&(u.fixedFoveation=$),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=$)},this.hasDepthSensing=function(){return f.texture!==null},this.getDepthSensingMesh=function(){return f.getMesh(T)},this.getCameraTexture=function($){return _[$]};let ct=null,ot=new Qu;ot.setAnimationLoop(function($,tt){if(h=tt.getViewerPose(c||a),m=tt,h!==null){let et=h.views;p!==null&&(t.setRenderTargetFramebuffer(M,p.framebuffer),t.setRenderTarget(M));let ht=!1;et.length!==T.cameras.length&&(T.cameras.length=0,ht=!0);for(let C=0;C<et.length;C++){let P=et[C],G=null;if(p!==null)G=p.getViewport(P);else{let w=d.getViewSubImage(u,P);G=w.viewport,C===0&&(t.setRenderTargetTextures(M,w.colorTexture,w.depthStencilTexture),t.setRenderTarget(M))}let z=I[C];z===void 0&&(z=new Te,z.layers.enable(C),z.viewport=new Jt,I[C]=z),z.matrix.fromArray(P.transform.matrix),z.matrix.decompose(z.position,z.quaternion,z.scale),z.projectionMatrix.fromArray(P.projectionMatrix),z.projectionMatrixInverse.copy(z.projectionMatrix).invert(),z.viewport.set(G.x,G.y,G.width,G.height),C===0&&(T.matrix.copy(z.matrix),T.matrix.decompose(T.position,T.quaternion,T.scale)),ht===!0&&T.cameras.push(z)}let vt=n.enabledFeatures;if(vt&&vt.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&g){d=i.getBinding();let C=d.getDepthInformation(et[0]);C&&C.isValid&&C.texture&&f.init(C,n.renderState)}if(vt&&vt.includes("camera-access")&&g){t.state.unbindTexture(),d=i.getBinding();for(let C=0;C<et.length;C++){let P=et[C].camera;if(P){let G=_[P];G||(G=new ir,_[P]=G);let z=d.getCameraImage(P);G.sourceTexture=z}}}}for(let et=0;et<S.length;et++){let ht=b[et],vt=S[et];ht!==null&&vt!==void 0&&vt.update(ht,tt,c||a)}ct&&ct($,tt),tt.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:tt}),m=null}),this.setAnimationLoop=function($){ct=$},this.dispose=function(){}}},Hn=new Ke,tm=new Rt;function em(r,t){function e(n,s){n.matrixAutoUpdate===!0&&n.updateMatrix(),s.value.copy(n.matrix)}function i(n,s){n.opacity.value=s.opacity,s.color&&n.diffuse.value.copy(s.color),s.emissive&&n.emissive.value.copy(s.emissive).multiplyScalar(s.emissiveIntensity),s.map&&(n.map.value=s.map,e(s.map,n.mapTransform)),s.alphaMap&&(n.alphaMap.value=s.alphaMap,e(s.alphaMap,n.alphaMapTransform)),s.bumpMap&&(n.bumpMap.value=s.bumpMap,e(s.bumpMap,n.bumpMapTransform),n.bumpScale.value=s.bumpScale,s.side===de&&(n.bumpScale.value*=-1)),s.normalMap&&(n.normalMap.value=s.normalMap,e(s.normalMap,n.normalMapTransform),n.normalScale.value.copy(s.normalScale),s.side===de&&n.normalScale.value.negate()),s.displacementMap&&(n.displacementMap.value=s.displacementMap,e(s.displacementMap,n.displacementMapTransform),n.displacementScale.value=s.displacementScale,n.displacementBias.value=s.displacementBias),s.emissiveMap&&(n.emissiveMap.value=s.emissiveMap,e(s.emissiveMap,n.emissiveMapTransform)),s.specularMap&&(n.specularMap.value=s.specularMap,e(s.specularMap,n.specularMapTransform)),s.alphaTest>0&&(n.alphaTest.value=s.alphaTest);let a=t.get(s),o=a.envMap,l=a.envMapRotation;o&&(n.envMap.value=o,Hn.copy(l),Hn.x*=-1,Hn.y*=-1,Hn.z*=-1,o.isCubeTexture&&o.isRenderTargetTexture===!1&&(Hn.y*=-1,Hn.z*=-1),n.envMapRotation.value.setFromMatrix4(tm.makeRotationFromEuler(Hn)),n.flipEnvMap.value=o.isCubeTexture&&o.isRenderTargetTexture===!1?-1:1,n.reflectivity.value=s.reflectivity,n.ior.value=s.ior,n.refractionRatio.value=s.refractionRatio),s.lightMap&&(n.lightMap.value=s.lightMap,n.lightMapIntensity.value=s.lightMapIntensity,e(s.lightMap,n.lightMapTransform)),s.aoMap&&(n.aoMap.value=s.aoMap,n.aoMapIntensity.value=s.aoMapIntensity,e(s.aoMap,n.aoMapTransform))}return{refreshFogUniforms:function(n,s){s.color.getRGB(n.fogColor.value,xc(r)),s.isFog?(n.fogNear.value=s.near,n.fogFar.value=s.far):s.isFogExp2&&(n.fogDensity.value=s.density)},refreshMaterialUniforms:function(n,s,a,o,l){s.isMeshBasicMaterial||s.isMeshLambertMaterial?i(n,s):s.isMeshToonMaterial?(i(n,s),(function(c,h){h.gradientMap&&(c.gradientMap.value=h.gradientMap)})(n,s)):s.isMeshPhongMaterial?(i(n,s),(function(c,h){c.specular.value.copy(h.specular),c.shininess.value=Math.max(h.shininess,1e-4)})(n,s)):s.isMeshStandardMaterial?(i(n,s),(function(c,h){c.metalness.value=h.metalness,h.metalnessMap&&(c.metalnessMap.value=h.metalnessMap,e(h.metalnessMap,c.metalnessMapTransform)),c.roughness.value=h.roughness,h.roughnessMap&&(c.roughnessMap.value=h.roughnessMap,e(h.roughnessMap,c.roughnessMapTransform)),h.envMap&&(c.envMapIntensity.value=h.envMapIntensity)})(n,s),s.isMeshPhysicalMaterial&&(function(c,h,d){c.ior.value=h.ior,h.sheen>0&&(c.sheenColor.value.copy(h.sheenColor).multiplyScalar(h.sheen),c.sheenRoughness.value=h.sheenRoughness,h.sheenColorMap&&(c.sheenColorMap.value=h.sheenColorMap,e(h.sheenColorMap,c.sheenColorMapTransform)),h.sheenRoughnessMap&&(c.sheenRoughnessMap.value=h.sheenRoughnessMap,e(h.sheenRoughnessMap,c.sheenRoughnessMapTransform))),h.clearcoat>0&&(c.clearcoat.value=h.clearcoat,c.clearcoatRoughness.value=h.clearcoatRoughness,h.clearcoatMap&&(c.clearcoatMap.value=h.clearcoatMap,e(h.clearcoatMap,c.clearcoatMapTransform)),h.clearcoatRoughnessMap&&(c.clearcoatRoughnessMap.value=h.clearcoatRoughnessMap,e(h.clearcoatRoughnessMap,c.clearcoatRoughnessMapTransform)),h.clearcoatNormalMap&&(c.clearcoatNormalMap.value=h.clearcoatNormalMap,e(h.clearcoatNormalMap,c.clearcoatNormalMapTransform),c.clearcoatNormalScale.value.copy(h.clearcoatNormalScale),h.side===de&&c.clearcoatNormalScale.value.negate())),h.dispersion>0&&(c.dispersion.value=h.dispersion),h.iridescence>0&&(c.iridescence.value=h.iridescence,c.iridescenceIOR.value=h.iridescenceIOR,c.iridescenceThicknessMinimum.value=h.iridescenceThicknessRange[0],c.iridescenceThicknessMaximum.value=h.iridescenceThicknessRange[1],h.iridescenceMap&&(c.iridescenceMap.value=h.iridescenceMap,e(h.iridescenceMap,c.iridescenceMapTransform)),h.iridescenceThicknessMap&&(c.iridescenceThicknessMap.value=h.iridescenceThicknessMap,e(h.iridescenceThicknessMap,c.iridescenceThicknessMapTransform))),h.transmission>0&&(c.transmission.value=h.transmission,c.transmissionSamplerMap.value=d.texture,c.transmissionSamplerSize.value.set(d.width,d.height),h.transmissionMap&&(c.transmissionMap.value=h.transmissionMap,e(h.transmissionMap,c.transmissionMapTransform)),c.thickness.value=h.thickness,h.thicknessMap&&(c.thicknessMap.value=h.thicknessMap,e(h.thicknessMap,c.thicknessMapTransform)),c.attenuationDistance.value=h.attenuationDistance,c.attenuationColor.value.copy(h.attenuationColor)),h.anisotropy>0&&(c.anisotropyVector.value.set(h.anisotropy*Math.cos(h.anisotropyRotation),h.anisotropy*Math.sin(h.anisotropyRotation)),h.anisotropyMap&&(c.anisotropyMap.value=h.anisotropyMap,e(h.anisotropyMap,c.anisotropyMapTransform))),c.specularIntensity.value=h.specularIntensity,c.specularColor.value.copy(h.specularColor),h.specularColorMap&&(c.specularColorMap.value=h.specularColorMap,e(h.specularColorMap,c.specularColorMapTransform)),h.specularIntensityMap&&(c.specularIntensityMap.value=h.specularIntensityMap,e(h.specularIntensityMap,c.specularIntensityMapTransform))})(n,s,l)):s.isMeshMatcapMaterial?(i(n,s),(function(c,h){h.matcap&&(c.matcap.value=h.matcap)})(n,s)):s.isMeshDepthMaterial?i(n,s):s.isMeshDistanceMaterial?(i(n,s),(function(c,h){let d=t.get(h).light;c.referencePosition.value.setFromMatrixPosition(d.matrixWorld),c.nearDistance.value=d.shadow.camera.near,c.farDistance.value=d.shadow.camera.far})(n,s)):s.isMeshNormalMaterial?i(n,s):s.isLineBasicMaterial?((function(c,h){c.diffuse.value.copy(h.color),c.opacity.value=h.opacity,h.map&&(c.map.value=h.map,e(h.map,c.mapTransform))})(n,s),s.isLineDashedMaterial&&(function(c,h){c.dashSize.value=h.dashSize,c.totalSize.value=h.dashSize+h.gapSize,c.scale.value=h.scale})(n,s)):s.isPointsMaterial?(function(c,h,d,u){c.diffuse.value.copy(h.color),c.opacity.value=h.opacity,c.size.value=h.size*d,c.scale.value=.5*u,h.map&&(c.map.value=h.map,e(h.map,c.uvTransform)),h.alphaMap&&(c.alphaMap.value=h.alphaMap,e(h.alphaMap,c.alphaMapTransform)),h.alphaTest>0&&(c.alphaTest.value=h.alphaTest)})(n,s,a,o):s.isSpriteMaterial?(function(c,h){c.diffuse.value.copy(h.color),c.opacity.value=h.opacity,c.rotation.value=h.rotation,h.map&&(c.map.value=h.map,e(h.map,c.mapTransform)),h.alphaMap&&(c.alphaMap.value=h.alphaMap,e(h.alphaMap,c.alphaMapTransform)),h.alphaTest>0&&(c.alphaTest.value=h.alphaTest)})(n,s):s.isShadowMaterial?(n.color.value.copy(s.color),n.opacity.value=s.opacity):s.isShaderMaterial&&(s.uniformsNeedUpdate=!1)}}}function im(r,t,e,i){let n={},s={},a=[],o=r.getParameter(r.MAX_UNIFORM_BUFFER_BINDINGS);function l(d,u,p,m){let g=d.value,f=u+"_"+p;if(m[f]===void 0)return m[f]=typeof g=="number"||typeof g=="boolean"?g:g.clone(),!0;{let _=m[f];if(typeof g=="number"||typeof g=="boolean"){if(_!==g)return m[f]=g,!0}else if(_.equals(g)===!1)return _.copy(g),!0}return!1}function c(d){let u={boundary:0,storage:0};return typeof d=="number"||typeof d=="boolean"?(u.boundary=4,u.storage=4):d.isVector2?(u.boundary=8,u.storage=8):d.isVector3||d.isColor?(u.boundary=16,u.storage=12):d.isVector4?(u.boundary=16,u.storage=16):d.isMatrix3?(u.boundary=48,u.storage=48):d.isMatrix4?(u.boundary=64,u.storage=64):d.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",d),u}function h(d){let u=d.target;u.removeEventListener("dispose",h);let p=a.indexOf(u.__bindingPointIndex);a.splice(p,1),r.deleteBuffer(n[u.id]),delete n[u.id],delete s[u.id]}return{bind:function(d,u){let p=u.program;i.uniformBlockBinding(d,p)},update:function(d,u){let p=n[d.id];p===void 0&&((function(f){let _=f.uniforms,v=0,x=16;for(let S=0,b=_.length;S<b;S++){let y=Array.isArray(_[S])?_[S]:[_[S]];for(let E=0,A=y.length;E<A;E++){let R=y[E],I=Array.isArray(R.value)?R.value:[R.value];for(let T=0,U=I.length;T<U;T++){let F=c(I[T]),O=v%x,V=O%F.boundary,X=O+V;v+=V,X!==0&&x-X<F.storage&&(v+=x-X),R.__data=new Float32Array(F.storage/Float32Array.BYTES_PER_ELEMENT),R.__offset=v,v+=F.storage}}}let M=v%x;M>0&&(v+=x-M),f.__size=v,f.__cache={}})(d),p=(function(f){let _=(function(){for(let S=0;S<o;S++)if(a.indexOf(S)===-1)return a.push(S),S;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0})();f.__bindingPointIndex=_;let v=r.createBuffer(),x=f.__size,M=f.usage;return r.bindBuffer(r.UNIFORM_BUFFER,v),r.bufferData(r.UNIFORM_BUFFER,x,M),r.bindBuffer(r.UNIFORM_BUFFER,null),r.bindBufferBase(r.UNIFORM_BUFFER,_,v),v})(d),n[d.id]=p,d.addEventListener("dispose",h));let m=u.program;i.updateUBOMapping(d,m);let g=t.render.frame;s[d.id]!==g&&((function(f){let _=n[f.id],v=f.uniforms,x=f.__cache;r.bindBuffer(r.UNIFORM_BUFFER,_);for(let M=0,S=v.length;M<S;M++){let b=Array.isArray(v[M])?v[M]:[v[M]];for(let y=0,E=b.length;y<E;y++){let A=b[y];if(l(A,M,y,x)===!0){let R=A.__offset,I=Array.isArray(A.value)?A.value:[A.value],T=0;for(let U=0;U<I.length;U++){let F=I[U],O=c(F);typeof F=="number"||typeof F=="boolean"?(A.__data[0]=F,r.bufferSubData(r.UNIFORM_BUFFER,R+T,A.__data)):F.isMatrix3?(A.__data[0]=F.elements[0],A.__data[1]=F.elements[1],A.__data[2]=F.elements[2],A.__data[3]=0,A.__data[4]=F.elements[3],A.__data[5]=F.elements[4],A.__data[6]=F.elements[5],A.__data[7]=0,A.__data[8]=F.elements[6],A.__data[9]=F.elements[7],A.__data[10]=F.elements[8],A.__data[11]=0):(F.toArray(A.__data,T),T+=O.storage/Float32Array.BYTES_PER_ELEMENT)}r.bufferSubData(r.UNIFORM_BUFFER,R,A.__data)}}}r.bindBuffer(r.UNIFORM_BUFFER,null)})(d),s[d.id]=g)},dispose:function(){for(let d in n)r.deleteBuffer(n[d]);a=[],n={},s={}}}}var Mo=class{constructor(t={}){let{canvas:e=Su(),context:i=null,depth:n=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:u=!1}=t,p;if(this.isWebGLRenderer=!0,i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=a;let m=new Uint32Array(4),g=new Int32Array(4),f=null,_=null,v=[],x=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Wi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let M=this,S=!1;this._outputColorSpace=ke;let b=0,y=0,E=null,A=-1,R=null,I=new Jt,T=new Jt,U=null,F=new Ft(0),O=0,V=e.width,X=e.height,q=1,Q=null,lt=null,ct=new Jt(0,0,V,X),ot=new Jt(0,0,V,X),$=!1,tt=new In,et=!1,ht=!1,vt=new Rt,C=new D,P=new Jt,G={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},z=!1;function w(){return E===null?q:1}let N,H,B,J,W,j,rt,dt,at,gt,yt,bt,kt,qt,jt,pt,Tt,Bt,Ae,xt,Zt,Ht,ei,Pi,k=i;function Me(L,Y){return e.getContext(L,Y)}try{let L={alpha:!0,depth:n,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"180"}`),e.addEventListener("webglcontextlost",_n,!1),e.addEventListener("webglcontextrestored",xn,!1),e.addEventListener("webglcontextcreationerror",Ns,!1),k===null){let Y="webgl2";if(k=Me(Y,L),k===null)throw Me(Y)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(L){throw console.error("THREE.WebGLRenderer: "+L.message),L}function Re(){N=new Op(k),N.init(),Ht=new Qf(k,N),H=new Lp(k,N,t,Ht),B=new Kf(k,N),H.reversedDepthBuffer&&u&&B.buffers.depth.setReversed(!0),J=new kp(k),W=new Hf,j=new $f(k,N,B,W,H,Ht,J),rt=new Up(M),dt=new Fp(M),at=new Ap(k),ei=new Pp(k,at),gt=new Bp(k,at,J,ei),yt=new Vp(k,gt,at,J),Ae=new Hp(k,H,j),pt=new Dp(W),bt=new kf(M,rt,dt,N,H,ei,pt),kt=new em(M,W),qt=new Gf,jt=new Yf(N),Bt=new Cp(M,rt,dt,B,yt,p,l),Tt=new Zf(M,yt,H),Pi=new im(k,J,H,B),xt=new Ip(k,N,J),Zt=new zp(k,N,J),J.programs=bt.programs,M.capabilities=H,M.extensions=N,M.properties=W,M.renderLists=qt,M.shadowMap=Tt,M.state=B,M.info=J}Re();let se=new Fc(M,k);function _n(L){L.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),S=!0}function xn(){console.log("THREE.WebGLRenderer: Context Restored."),S=!1;let L=J.autoReset,Y=Tt.enabled,K=Tt.autoUpdate,it=Tt.needsUpdate,Z=Tt.type;Re(),J.autoReset=L,Tt.enabled=Y,Tt.autoUpdate=K,Tt.needsUpdate=it,Tt.type=Z}function Ns(L){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",L.statusMessage)}function Pr(L){let Y=L.target;Y.removeEventListener("dispose",Pr),(function(K){(function(it){let Z=W.get(it).programs;Z!==void 0&&(Z.forEach(function(nt){bt.releaseProgram(nt)}),it.isShaderMaterial&&bt.releaseShaderCache(it))})(K),W.remove(K)})(Y)}function Go(L,Y,K){L.transparent===!0&&L.side===oe&&L.forceSinglePass===!1?(L.side=de,L.needsUpdate=!0,Lr(L,Y,K),L.side=gs,L.needsUpdate=!0,Lr(L,Y,K),L.side=oe):Lr(L,Y,K)}this.xr=se,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){let L=N.get("WEBGL_lose_context");L&&L.loseContext()},this.forceContextRestore=function(){let L=N.get("WEBGL_lose_context");L&&L.restoreContext()},this.getPixelRatio=function(){return q},this.setPixelRatio=function(L){L!==void 0&&(q=L,this.setSize(V,X,!1))},this.getSize=function(L){return L.set(V,X)},this.setSize=function(L,Y,K=!0){se.isPresenting?console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting."):(V=L,X=Y,e.width=Math.floor(L*q),e.height=Math.floor(Y*q),K===!0&&(e.style.width=L+"px",e.style.height=Y+"px"),this.setViewport(0,0,L,Y))},this.getDrawingBufferSize=function(L){return L.set(V*q,X*q).floor()},this.setDrawingBufferSize=function(L,Y,K){V=L,X=Y,q=K,e.width=Math.floor(L*K),e.height=Math.floor(Y*K),this.setViewport(0,0,L,Y)},this.getCurrentViewport=function(L){return L.copy(I)},this.getViewport=function(L){return L.copy(ct)},this.setViewport=function(L,Y,K,it){L.isVector4?ct.set(L.x,L.y,L.z,L.w):ct.set(L,Y,K,it),B.viewport(I.copy(ct).multiplyScalar(q).round())},this.getScissor=function(L){return L.copy(ot)},this.setScissor=function(L,Y,K,it){L.isVector4?ot.set(L.x,L.y,L.z,L.w):ot.set(L,Y,K,it),B.scissor(T.copy(ot).multiplyScalar(q).round())},this.getScissorTest=function(){return $},this.setScissorTest=function(L){B.setScissorTest($=L)},this.setOpaqueSort=function(L){Q=L},this.setTransparentSort=function(L){lt=L},this.getClearColor=function(L){return L.copy(Bt.getClearColor())},this.setClearColor=function(){Bt.setClearColor(...arguments)},this.getClearAlpha=function(){return Bt.getClearAlpha()},this.setClearAlpha=function(){Bt.setClearAlpha(...arguments)},this.clear=function(L=!0,Y=!0,K=!0){let it=0;if(L){let Z=!1;if(E!==null){let nt=E.texture.format;Z=nt===Gl||nt===Vl||nt===uo}if(Z){let nt=E.texture.type,ft=nt===Xi||nt===qi||nt===xs||nt===ys||nt===co||nt===ho,_t=Bt.getClearColor(),St=Bt.getClearAlpha(),Et=_t.r,Ct=_t.g,At=_t.b;ft?(m[0]=Et,m[1]=Ct,m[2]=At,m[3]=St,k.clearBufferuiv(k.COLOR,0,m)):(g[0]=Et,g[1]=Ct,g[2]=At,g[3]=St,k.clearBufferiv(k.COLOR,0,g))}else it|=k.COLOR_BUFFER_BIT}Y&&(it|=k.DEPTH_BUFFER_BIT),K&&(it|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k.clear(it)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",_n,!1),e.removeEventListener("webglcontextrestored",xn,!1),e.removeEventListener("webglcontextcreationerror",Ns,!1),Bt.dispose(),qt.dispose(),jt.dispose(),W.dispose(),rt.dispose(),dt.dispose(),yt.dispose(),ei.dispose(),Pi.dispose(),bt.dispose(),se.dispose(),se.removeEventListener("sessionstart",$c),se.removeEventListener("sessionend",Qc),yn.stop()},this.renderBufferDirect=function(L,Y,K,it,Z,nt){Y===null&&(Y=G);let ft=Z.isMesh&&Z.matrixWorld.determinant()<0,_t=(function(Vt,re,be,Ut,Pt){re.isScene!==!0&&(re=G),j.resetTextureUnits();let ii=re.fog,qo=Ut.isMeshStandardMaterial?re.environment:null,Dr=E===null?M.outputColorSpace:E.isXRRenderTarget===!0?E.texture.colorSpace:ki,Yi=(Ut.isMeshStandardMaterial?dt:rt).get(Ut.envMap||qo),pi=Ut.vertexColors===!0&&!!be.attributes.color&&be.attributes.color.itemSize===4,jn=!!be.attributes.tangent&&(!!Ut.normalMap||Ut.anisotropy>0),Ii=!!be.morphAttributes.position,jo=!!be.morphAttributes.normal,Yn=!!be.morphAttributes.color,rh=Wi;Ut.toneMapped&&(E!==null&&E.isXRRenderTarget!==!0||(rh=M.toneMapping));let ah=be.morphAttributes.position||be.morphAttributes.normal||be.morphAttributes.color,zd=ah!==void 0?ah.length:0,Gt=W.get(Ut),kd=_.state.lights;if(et===!0&&(ht===!0||Vt!==R)){let je=Vt===R&&Ut.id===A;pt.setState(Ut,Vt,je)}let ni=!1;Ut.version===Gt.__version?Gt.needsLights&&Gt.lightsStateVersion!==kd.state.version||Gt.outputColorSpace!==Dr||Pt.isBatchedMesh&&Gt.batching===!1?ni=!0:Pt.isBatchedMesh||Gt.batching!==!0?Pt.isBatchedMesh&&Gt.batchingColor===!0&&Pt.colorTexture===null||Pt.isBatchedMesh&&Gt.batchingColor===!1&&Pt.colorTexture!==null||Pt.isInstancedMesh&&Gt.instancing===!1?ni=!0:Pt.isInstancedMesh||Gt.instancing!==!0?Pt.isSkinnedMesh&&Gt.skinning===!1?ni=!0:Pt.isSkinnedMesh||Gt.skinning!==!0?Pt.isInstancedMesh&&Gt.instancingColor===!0&&Pt.instanceColor===null||Pt.isInstancedMesh&&Gt.instancingColor===!1&&Pt.instanceColor!==null||Pt.isInstancedMesh&&Gt.instancingMorph===!0&&Pt.morphTexture===null||Pt.isInstancedMesh&&Gt.instancingMorph===!1&&Pt.morphTexture!==null||Gt.envMap!==Yi||Ut.fog===!0&&Gt.fog!==ii?ni=!0:Gt.numClippingPlanes===void 0||Gt.numClippingPlanes===pt.numPlanes&&Gt.numIntersection===pt.numIntersection?(Gt.vertexAlphas!==pi||Gt.vertexTangents!==jn||Gt.morphTargets!==Ii||Gt.morphNormals!==jo||Gt.morphColors!==Yn||Gt.toneMapping!==rh||Gt.morphTargetsCount!==zd)&&(ni=!0):ni=!0:ni=!0:ni=!0:ni=!0:(ni=!0,Gt.__version=Ut.version);let Mn=Gt.currentProgram;ni===!0&&(Mn=Lr(Ut,re,Pt));let oh=!1,Fs=!1,Yo=!1,ge=Mn.getUniforms(),Zi=Gt.uniforms;if(B.useProgram(Mn.program)&&(oh=!0,Fs=!0,Yo=!0),Ut.id!==A&&(A=Ut.id,Fs=!0),oh||R!==Vt){B.buffers.depth.getReversed()&&Vt.reversedDepth!==!0&&(Vt._reversedDepth=!0,Vt.updateProjectionMatrix()),ge.setValue(k,"projectionMatrix",Vt.projectionMatrix),ge.setValue(k,"viewMatrix",Vt.matrixWorldInverse);let je=ge.map.cameraPosition;je!==void 0&&je.setValue(k,C.setFromMatrixPosition(Vt.matrixWorld)),H.logarithmicDepthBuffer&&ge.setValue(k,"logDepthBufFC",2/(Math.log(Vt.far+1)/Math.LN2)),(Ut.isMeshPhongMaterial||Ut.isMeshToonMaterial||Ut.isMeshLambertMaterial||Ut.isMeshBasicMaterial||Ut.isMeshStandardMaterial||Ut.isShaderMaterial)&&ge.setValue(k,"isOrthographic",Vt.isOrthographicCamera===!0),R!==Vt&&(R=Vt,Fs=!0,Yo=!0)}if(Pt.isSkinnedMesh){ge.setOptional(k,Pt,"bindMatrix"),ge.setOptional(k,Pt,"bindMatrixInverse");let je=Pt.skeleton;je&&(je.boneTexture===null&&je.computeBoneTexture(),ge.setValue(k,"boneTexture",je.boneTexture,j))}Pt.isBatchedMesh&&(ge.setOptional(k,Pt,"batchingTexture"),ge.setValue(k,"batchingTexture",Pt._matricesTexture,j),ge.setOptional(k,Pt,"batchingIdTexture"),ge.setValue(k,"batchingIdTexture",Pt._indirectTexture,j),ge.setOptional(k,Pt,"batchingColorTexture"),Pt._colorsTexture!==null&&ge.setValue(k,"batchingColorTexture",Pt._colorsTexture,j));let Zo=be.morphAttributes;Zo.position===void 0&&Zo.normal===void 0&&Zo.color===void 0||Ae.update(Pt,be,Mn),(Fs||Gt.receiveShadow!==Pt.receiveShadow)&&(Gt.receiveShadow=Pt.receiveShadow,ge.setValue(k,"receiveShadow",Pt.receiveShadow)),Ut.isMeshGouraudMaterial&&Ut.envMap!==null&&(Zi.envMap.value=Yi,Zi.flipEnvMap.value=Yi.isCubeTexture&&Yi.isRenderTargetTexture===!1?-1:1),Ut.isMeshStandardMaterial&&Ut.envMap===null&&re.environment!==null&&(Zi.envMapIntensity.value=re.environmentIntensity),Fs&&(ge.setValue(k,"toneMappingExposure",M.toneMappingExposure),Gt.needsLights&&(si=Yo,(fi=Zi).ambientLightColor.needsUpdate=si,fi.lightProbe.needsUpdate=si,fi.directionalLights.needsUpdate=si,fi.directionalLightShadows.needsUpdate=si,fi.pointLights.needsUpdate=si,fi.pointLightShadows.needsUpdate=si,fi.spotLights.needsUpdate=si,fi.spotLightShadows.needsUpdate=si,fi.rectAreaLights.needsUpdate=si,fi.hemisphereLights.needsUpdate=si),ii&&Ut.fog===!0&&kt.refreshFogUniforms(Zi,ii),kt.refreshMaterialUniforms(Zi,Ut,q,X,_.state.transmissionRenderTarget[Vt.id]),Ts.upload(k,nh(Gt),Zi,j));var fi,si;if(Ut.isShaderMaterial&&Ut.uniformsNeedUpdate===!0&&(Ts.upload(k,nh(Gt),Zi,j),Ut.uniformsNeedUpdate=!1),Ut.isSpriteMaterial&&ge.setValue(k,"center",Pt.center),ge.setValue(k,"modelViewMatrix",Pt.modelViewMatrix),ge.setValue(k,"normalMatrix",Pt.normalMatrix),ge.setValue(k,"modelMatrix",Pt.matrixWorld),Ut.isShaderMaterial||Ut.isRawShaderMaterial){let je=Ut.uniformsGroups;for(let Jo=0,Hd=je.length;Jo<Hd;Jo++){let lh=je[Jo];Pi.update(lh,Mn),Pi.bind(lh,Mn)}}return Mn})(L,Y,K,it,Z);B.setMaterial(it,ft);let St=K.index,Et=1;if(it.wireframe===!0){if(St=gt.getWireframeAttribute(K),St===void 0)return;Et=2}let Ct=K.drawRange,At=K.attributes.position,Dt=Ct.start*Et,ee=(Ct.start+Ct.count)*Et;nt!==null&&(Dt=Math.max(Dt,nt.start*Et),ee=Math.min(ee,(nt.start+nt.count)*Et)),St!==null?(Dt=Math.max(Dt,0),ee=Math.min(ee,St.count)):At!=null&&(Dt=Math.max(Dt,0),ee=Math.min(ee,At.count));let ce=ee-Dt;if(ce<0||ce===1/0)return;let me;ei.setup(Z,it,_t,K,St);let ie=xt;if(St!==null&&(me=at.get(St),ie=Zt,ie.setIndex(me)),Z.isMesh)it.wireframe===!0?(B.setLineWidth(it.wireframeLinewidth*w()),ie.setMode(k.LINES)):ie.setMode(k.TRIANGLES);else if(Z.isLine){let Vt=it.linewidth;Vt===void 0&&(Vt=1),B.setLineWidth(Vt*w()),Z.isLineSegments?ie.setMode(k.LINES):Z.isLineLoop?ie.setMode(k.LINE_LOOP):ie.setMode(k.LINE_STRIP)}else Z.isPoints?ie.setMode(k.POINTS):Z.isSprite&&ie.setMode(k.TRIANGLES);if(Z.isBatchedMesh)if(Z._multiDrawInstances!==null)cs("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ie.renderMultiDrawInstances(Z._multiDrawStarts,Z._multiDrawCounts,Z._multiDrawCount,Z._multiDrawInstances);else if(N.get("WEBGL_multi_draw"))ie.renderMultiDraw(Z._multiDrawStarts,Z._multiDrawCounts,Z._multiDrawCount);else{let Vt=Z._multiDrawStarts,re=Z._multiDrawCounts,be=Z._multiDrawCount,Ut=St?at.get(St).bytesPerElement:1,Pt=W.get(it).currentProgram.getUniforms();for(let ii=0;ii<be;ii++)Pt.setValue(k,"_gl_DrawID",ii),ie.render(Vt[ii]/Ut,re[ii])}else if(Z.isInstancedMesh)ie.renderInstances(Dt,ce,Z.count);else if(K.isInstancedBufferGeometry){let Vt=K._maxInstanceCount!==void 0?K._maxInstanceCount:1/0,re=Math.min(K.instanceCount,Vt);ie.renderInstances(Dt,ce,re)}else ie.render(Dt,ce)},this.compile=function(L,Y,K=null){K===null&&(K=L),_=jt.get(K),_.init(Y),x.push(_),K.traverseVisible(function(Z){Z.isLight&&Z.layers.test(Y.layers)&&(_.pushLight(Z),Z.castShadow&&_.pushShadow(Z))}),L!==K&&L.traverseVisible(function(Z){Z.isLight&&Z.layers.test(Y.layers)&&(_.pushLight(Z),Z.castShadow&&_.pushShadow(Z))}),_.setupLights();let it=new Set;return L.traverse(function(Z){if(!(Z.isMesh||Z.isPoints||Z.isLine||Z.isSprite))return;let nt=Z.material;if(nt)if(Array.isArray(nt))for(let ft=0;ft<nt.length;ft++){let _t=nt[ft];Go(_t,K,Z),it.add(_t)}else Go(nt,K,Z),it.add(nt)}),_=x.pop(),it},this.compileAsync=function(L,Y,K=null){let it=this.compile(L,Y,K);return new Promise(Z=>{function nt(){it.forEach(function(ft){W.get(ft).currentProgram.isReady()&&it.delete(ft)}),it.size!==0?setTimeout(nt,10):Z(L)}N.get("KHR_parallel_shader_compile")!==null?nt():setTimeout(nt,10)})};let Wo=null;function $c(){yn.stop()}function Qc(){yn.start()}let yn=new Qu;function Xo(L,Y,K,it){if(L.visible===!1)return;if(L.layers.test(Y.layers)){if(L.isGroup)K=L.renderOrder;else if(L.isLOD)L.autoUpdate===!0&&L.update(Y);else if(L.isLight)_.pushLight(L),L.castShadow&&_.pushShadow(L);else if(L.isSprite){if(!L.frustumCulled||tt.intersectsSprite(L)){it&&P.setFromMatrixPosition(L.matrixWorld).applyMatrix4(vt);let nt=yt.update(L),ft=L.material;ft.visible&&f.push(L,nt,ft,K,P.z,null)}}else if((L.isMesh||L.isLine||L.isPoints)&&(!L.frustumCulled||tt.intersectsObject(L))){let nt=yt.update(L),ft=L.material;if(it&&(L.boundingSphere!==void 0?(L.boundingSphere===null&&L.computeBoundingSphere(),P.copy(L.boundingSphere.center)):(nt.boundingSphere===null&&nt.computeBoundingSphere(),P.copy(nt.boundingSphere.center)),P.applyMatrix4(L.matrixWorld).applyMatrix4(vt)),Array.isArray(ft)){let _t=nt.groups;for(let St=0,Et=_t.length;St<Et;St++){let Ct=_t[St],At=ft[Ct.materialIndex];At&&At.visible&&f.push(L,nt,At,K,P.z,Ct)}}else ft.visible&&f.push(L,nt,ft,K,P.z,null)}}let Z=L.children;for(let nt=0,ft=Z.length;nt<ft;nt++)Xo(Z[nt],Y,K,it)}function th(L,Y,K,it){let Z=L.opaque,nt=L.transmissive,ft=L.transparent;_.setupLightsView(K),et===!0&&pt.setGlobalState(M.clippingPlanes,K),it&&B.viewport(I.copy(it)),Z.length>0&&Ir(Z,Y,K),nt.length>0&&Ir(nt,Y,K),ft.length>0&&Ir(ft,Y,K),B.buffers.depth.setTest(!0),B.buffers.depth.setMask(!0),B.buffers.color.setMask(!0),B.setPolygonOffset(!1)}function eh(L,Y,K,it){if((K.isScene===!0?K.overrideMaterial:null)!==null)return;_.state.transmissionRenderTarget[it.id]===void 0&&(_.state.transmissionRenderTarget[it.id]=new Ne(1,1,{generateMipmaps:!0,type:N.has("EXT_color_buffer_half_float")||N.has("EXT_color_buffer_float")?cn:Xi,minFilter:Qe,samples:4,stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Wt.workingColorSpace}));let Z=_.state.transmissionRenderTarget[it.id],nt=it.viewport||I;Z.setSize(nt.z*M.transmissionResolutionScale,nt.w*M.transmissionResolutionScale);let ft=M.getRenderTarget(),_t=M.getActiveCubeFace(),St=M.getActiveMipmapLevel();M.setRenderTarget(Z),M.getClearColor(F),O=M.getClearAlpha(),O<1&&M.setClearColor(16777215,.5),M.clear(),z&&Bt.render(K);let Et=M.toneMapping;M.toneMapping=Wi;let Ct=it.viewport;if(it.viewport!==void 0&&(it.viewport=void 0),_.setupLightsView(it),et===!0&&pt.setGlobalState(M.clippingPlanes,it),Ir(L,K,it),j.updateMultisampleRenderTarget(Z),j.updateRenderTargetMipmap(Z),N.has("WEBGL_multisampled_render_to_texture")===!1){let At=!1;for(let Dt=0,ee=Y.length;Dt<ee;Dt++){let ce=Y[Dt],me=ce.object,ie=ce.geometry,Vt=ce.material,re=ce.group;if(Vt.side===oe&&me.layers.test(it.layers)){let be=Vt.side;Vt.side=de,Vt.needsUpdate=!0,ih(me,K,it,ie,Vt,re),Vt.side=be,Vt.needsUpdate=!0,At=!0}}At===!0&&(j.updateMultisampleRenderTarget(Z),j.updateRenderTargetMipmap(Z))}M.setRenderTarget(ft,_t,St),M.setClearColor(F,O),Ct!==void 0&&(it.viewport=Ct),M.toneMapping=Et}function Ir(L,Y,K){let it=Y.isScene===!0?Y.overrideMaterial:null;for(let Z=0,nt=L.length;Z<nt;Z++){let ft=L[Z],_t=ft.object,St=ft.geometry,Et=ft.group,Ct=ft.material;Ct.allowOverride===!0&&it!==null&&(Ct=it),_t.layers.test(K.layers)&&ih(_t,Y,K,St,Ct,Et)}}function ih(L,Y,K,it,Z,nt){L.onBeforeRender(M,Y,K,it,Z,nt),L.modelViewMatrix.multiplyMatrices(K.matrixWorldInverse,L.matrixWorld),L.normalMatrix.getNormalMatrix(L.modelViewMatrix),Z.onBeforeRender(M,Y,K,it,L,nt),Z.transparent===!0&&Z.side===oe&&Z.forceSinglePass===!1?(Z.side=de,Z.needsUpdate=!0,M.renderBufferDirect(K,Y,it,Z,L,nt),Z.side=gs,Z.needsUpdate=!0,M.renderBufferDirect(K,Y,it,Z,L,nt),Z.side=oe):M.renderBufferDirect(K,Y,it,Z,L,nt),L.onAfterRender(M,Y,K,it,Z,nt)}function Lr(L,Y,K){Y.isScene!==!0&&(Y=G);let it=W.get(L),Z=_.state.lights,nt=_.state.shadowsArray,ft=Z.state.version,_t=bt.getParameters(L,Z.state,nt,Y,K),St=bt.getProgramCacheKey(_t),Et=it.programs;it.environment=L.isMeshStandardMaterial?Y.environment:null,it.fog=Y.fog,it.envMap=(L.isMeshStandardMaterial?dt:rt).get(L.envMap||it.environment),it.envMapRotation=it.environment!==null&&L.envMap===null?Y.environmentRotation:L.envMapRotation,Et===void 0&&(L.addEventListener("dispose",Pr),Et=new Map,it.programs=Et);let Ct=Et.get(St);if(Ct!==void 0){if(it.currentProgram===Ct&&it.lightsStateVersion===ft)return sh(L,_t),Ct}else _t.uniforms=bt.getUniforms(L),L.onBeforeCompile(_t,M),Ct=bt.acquireProgram(_t,St),Et.set(St,Ct),it.uniforms=_t.uniforms;let At=it.uniforms;return(L.isShaderMaterial||L.isRawShaderMaterial)&&L.clipping!==!0||(At.clippingPlanes=pt.uniform),sh(L,_t),it.needsLights=(function(Dt){return Dt.isMeshLambertMaterial||Dt.isMeshToonMaterial||Dt.isMeshPhongMaterial||Dt.isMeshStandardMaterial||Dt.isShadowMaterial||Dt.isShaderMaterial&&Dt.lights===!0})(L),it.lightsStateVersion=ft,it.needsLights&&(At.ambientLightColor.value=Z.state.ambient,At.lightProbe.value=Z.state.probe,At.directionalLights.value=Z.state.directional,At.directionalLightShadows.value=Z.state.directionalShadow,At.spotLights.value=Z.state.spot,At.spotLightShadows.value=Z.state.spotShadow,At.rectAreaLights.value=Z.state.rectArea,At.ltc_1.value=Z.state.rectAreaLTC1,At.ltc_2.value=Z.state.rectAreaLTC2,At.pointLights.value=Z.state.point,At.pointLightShadows.value=Z.state.pointShadow,At.hemisphereLights.value=Z.state.hemi,At.directionalShadowMap.value=Z.state.directionalShadowMap,At.directionalShadowMatrix.value=Z.state.directionalShadowMatrix,At.spotShadowMap.value=Z.state.spotShadowMap,At.spotLightMatrix.value=Z.state.spotLightMatrix,At.spotLightMap.value=Z.state.spotLightMap,At.pointShadowMap.value=Z.state.pointShadowMap,At.pointShadowMatrix.value=Z.state.pointShadowMatrix),it.currentProgram=Ct,it.uniformsList=null,Ct}function nh(L){if(L.uniformsList===null){let Y=L.currentProgram.getUniforms();L.uniformsList=Ts.seqWithValue(Y.seq,L.uniforms)}return L.uniformsList}function sh(L,Y){let K=W.get(L);K.outputColorSpace=Y.outputColorSpace,K.batching=Y.batching,K.batchingColor=Y.batchingColor,K.instancing=Y.instancing,K.instancingColor=Y.instancingColor,K.instancingMorph=Y.instancingMorph,K.skinning=Y.skinning,K.morphTargets=Y.morphTargets,K.morphNormals=Y.morphNormals,K.morphColors=Y.morphColors,K.morphTargetsCount=Y.morphTargetsCount,K.numClippingPlanes=Y.numClippingPlanes,K.numIntersection=Y.numClipIntersection,K.vertexAlphas=Y.vertexAlphas,K.vertexTangents=Y.vertexTangents,K.toneMapping=Y.toneMapping}yn.setAnimationLoop(function(L){Wo&&Wo(L)}),typeof self<"u"&&yn.setContext(self),this.setAnimationLoop=function(L){Wo=L,se.setAnimationLoop(L),L===null?yn.stop():yn.start()},se.addEventListener("sessionstart",$c),se.addEventListener("sessionend",Qc),this.render=function(L,Y){if(Y!==void 0&&Y.isCamera!==!0)return void console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");if(S===!0)return;if(L.matrixWorldAutoUpdate===!0&&L.updateMatrixWorld(),Y.parent===null&&Y.matrixWorldAutoUpdate===!0&&Y.updateMatrixWorld(),se.enabled===!0&&se.isPresenting===!0&&(se.cameraAutoUpdate===!0&&se.updateCamera(Y),Y=se.getCamera()),L.isScene===!0&&L.onBeforeRender(M,L,Y,E),_=jt.get(L,x.length),_.init(Y),x.push(_),vt.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),tt.setFromProjectionMatrix(vt,Hi,Y.reversedDepth),ht=this.localClippingEnabled,et=pt.init(this.clippingPlanes,ht),f=qt.get(L,v.length),f.init(),v.push(f),se.enabled===!0&&se.isPresenting===!0){let nt=M.xr.getDepthSensingMesh();nt!==null&&Xo(nt,Y,-1/0,M.sortObjects)}Xo(L,Y,0,M.sortObjects),f.finish(),M.sortObjects===!0&&f.sort(Q,lt),z=se.enabled===!1||se.isPresenting===!1||se.hasDepthSensing()===!1,z&&Bt.addToRenderList(f,L),this.info.render.frame++,et===!0&&pt.beginShadows();let K=_.state.shadowsArray;Tt.render(K,L,Y),et===!0&&pt.endShadows(),this.info.autoReset===!0&&this.info.reset();let it=f.opaque,Z=f.transmissive;if(_.setupLights(),Y.isArrayCamera){let nt=Y.cameras;if(Z.length>0)for(let ft=0,_t=nt.length;ft<_t;ft++)eh(it,Z,L,nt[ft]);z&&Bt.render(L);for(let ft=0,_t=nt.length;ft<_t;ft++){let St=nt[ft];th(f,L,St,St.viewport)}}else Z.length>0&&eh(it,Z,L,Y),z&&Bt.render(L),th(f,L,Y);E!==null&&y===0&&(j.updateMultisampleRenderTarget(E),j.updateRenderTargetMipmap(E)),L.isScene===!0&&L.onAfterRender(M,L,Y),ei.resetDefaultState(),A=-1,R=null,x.pop(),x.length>0?(_=x[x.length-1],et===!0&&pt.setGlobalState(M.clippingPlanes,_.state.camera)):_=null,v.pop(),f=v.length>0?v[v.length-1]:null},this.getActiveCubeFace=function(){return b},this.getActiveMipmapLevel=function(){return y},this.getRenderTarget=function(){return E},this.setRenderTargetTextures=function(L,Y,K){let it=W.get(L);it.__autoAllocateDepthBuffer=L.resolveDepthBuffer===!1,it.__autoAllocateDepthBuffer===!1&&(it.__useRenderToTexture=!1),W.get(L.texture).__webglTexture=Y,W.get(L.depthTexture).__webglTexture=it.__autoAllocateDepthBuffer?void 0:K,it.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(L,Y){let K=W.get(L);K.__webglFramebuffer=Y,K.__useDefaultFramebuffer=Y===void 0};let Fd=k.createFramebuffer();this.setRenderTarget=function(L,Y=0,K=0){E=L,b=Y,y=K;let it=!0,Z=null,nt=!1,ft=!1;if(L){let _t=W.get(L);if(_t.__useDefaultFramebuffer!==void 0)B.bindFramebuffer(k.FRAMEBUFFER,null),it=!1;else if(_t.__webglFramebuffer===void 0)j.setupRenderTarget(L);else if(_t.__hasExternalTextures)j.rebindTextures(L,W.get(L.texture).__webglTexture,W.get(L.depthTexture).__webglTexture);else if(L.depthBuffer){let Ct=L.depthTexture;if(_t.__boundDepthTexture!==Ct){if(Ct!==null&&W.has(Ct)&&(L.width!==Ct.image.width||L.height!==Ct.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");j.setupDepthRenderbuffer(L)}}let St=L.texture;(St.isData3DTexture||St.isDataArrayTexture||St.isCompressedArrayTexture)&&(ft=!0);let Et=W.get(L).__webglFramebuffer;L.isWebGLCubeRenderTarget?(Z=Array.isArray(Et[Y])?Et[Y][K]:Et[Y],nt=!0):Z=L.samples>0&&j.useMultisampledRTT(L)===!1?W.get(L).__webglMultisampledFramebuffer:Array.isArray(Et)?Et[K]:Et,I.copy(L.viewport),T.copy(L.scissor),U=L.scissorTest}else I.copy(ct).multiplyScalar(q).floor(),T.copy(ot).multiplyScalar(q).floor(),U=$;if(K!==0&&(Z=Fd),B.bindFramebuffer(k.FRAMEBUFFER,Z)&&it&&B.drawBuffers(L,Z),B.viewport(I),B.scissor(T),B.setScissorTest(U),nt){let _t=W.get(L.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+Y,_t.__webglTexture,K)}else if(ft){let _t=Y;for(let St=0;St<L.textures.length;St++){let Et=W.get(L.textures[St]);k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0+St,Et.__webglTexture,K,_t)}}else if(L!==null&&K!==0){let _t=W.get(L.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,_t.__webglTexture,K)}A=-1},this.readRenderTargetPixels=function(L,Y,K,it,Z,nt,ft,_t=0){if(!L||!L.isWebGLRenderTarget)return void console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let St=W.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget&&ft!==void 0&&(St=St[ft]),St){B.bindFramebuffer(k.FRAMEBUFFER,St);try{let Et=L.textures[_t],Ct=Et.format,At=Et.type;if(!H.textureFormatReadable(Ct))return void console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");if(!H.textureTypeReadable(At))return void console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");Y>=0&&Y<=L.width-it&&K>=0&&K<=L.height-Z&&(L.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+_t),k.readPixels(Y,K,it,Z,Ht.convert(Ct),Ht.convert(At),nt))}finally{let Et=E!==null?W.get(E).__webglFramebuffer:null;B.bindFramebuffer(k.FRAMEBUFFER,Et)}}},this.readRenderTargetPixelsAsync=async function(L,Y,K,it,Z,nt,ft,_t=0){if(!L||!L.isWebGLRenderTarget)throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let St=W.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget&&ft!==void 0&&(St=St[ft]),St){if(Y>=0&&Y<=L.width-it&&K>=0&&K<=L.height-Z){B.bindFramebuffer(k.FRAMEBUFFER,St);let Et=L.textures[_t],Ct=Et.format,At=Et.type;if(!H.textureFormatReadable(Ct))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!H.textureTypeReadable(At))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Dt=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,Dt),k.bufferData(k.PIXEL_PACK_BUFFER,nt.byteLength,k.STREAM_READ),L.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+_t),k.readPixels(Y,K,it,Z,Ht.convert(Ct),Ht.convert(At),0);let ee=E!==null?W.get(E).__webglFramebuffer:null;B.bindFramebuffer(k.FRAMEBUFFER,ee);let ce=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await bu(k,ce,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,Dt),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,nt),k.deleteBuffer(Dt),k.deleteSync(ce),nt}throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(L,Y=null,K=0){let it=Math.pow(2,-K),Z=Math.floor(L.image.width*it),nt=Math.floor(L.image.height*it),ft=Y!==null?Y.x:0,_t=Y!==null?Y.y:0;j.setTexture2D(L,0),k.copyTexSubImage2D(k.TEXTURE_2D,K,0,0,ft,_t,Z,nt),B.unbindTexture()};let Od=k.createFramebuffer(),Bd=k.createFramebuffer();this.copyTextureToTexture=function(L,Y,K=null,it=null,Z=0,nt=null){let ft,_t,St,Et,Ct,At,Dt,ee,ce;nt===null&&(Z!==0?(cs("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),nt=Z,Z=0):nt=0);let me=L.isCompressedTexture?L.mipmaps[nt]:L.image;if(K!==null)ft=K.max.x-K.min.x,_t=K.max.y-K.min.y,St=K.isBox3?K.max.z-K.min.z:1,Et=K.min.x,Ct=K.min.y,At=K.isBox3?K.min.z:0;else{let pi=Math.pow(2,-Z);ft=Math.floor(me.width*pi),_t=Math.floor(me.height*pi),St=L.isDataArrayTexture?me.depth:L.isData3DTexture?Math.floor(me.depth*pi):1,Et=0,Ct=0,At=0}it!==null?(Dt=it.x,ee=it.y,ce=it.z):(Dt=0,ee=0,ce=0);let ie=Ht.convert(Y.format),Vt=Ht.convert(Y.type),re;Y.isData3DTexture?(j.setTexture3D(Y,0),re=k.TEXTURE_3D):Y.isDataArrayTexture||Y.isCompressedArrayTexture?(j.setTexture2DArray(Y,0),re=k.TEXTURE_2D_ARRAY):(j.setTexture2D(Y,0),re=k.TEXTURE_2D),k.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,Y.flipY),k.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,Y.premultiplyAlpha),k.pixelStorei(k.UNPACK_ALIGNMENT,Y.unpackAlignment);let be=k.getParameter(k.UNPACK_ROW_LENGTH),Ut=k.getParameter(k.UNPACK_IMAGE_HEIGHT),Pt=k.getParameter(k.UNPACK_SKIP_PIXELS),ii=k.getParameter(k.UNPACK_SKIP_ROWS),qo=k.getParameter(k.UNPACK_SKIP_IMAGES);k.pixelStorei(k.UNPACK_ROW_LENGTH,me.width),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,me.height),k.pixelStorei(k.UNPACK_SKIP_PIXELS,Et),k.pixelStorei(k.UNPACK_SKIP_ROWS,Ct),k.pixelStorei(k.UNPACK_SKIP_IMAGES,At);let Dr=L.isDataArrayTexture||L.isData3DTexture,Yi=Y.isDataArrayTexture||Y.isData3DTexture;if(L.isDepthTexture){let pi=W.get(L),jn=W.get(Y),Ii=W.get(pi.__renderTarget),jo=W.get(jn.__renderTarget);B.bindFramebuffer(k.READ_FRAMEBUFFER,Ii.__webglFramebuffer),B.bindFramebuffer(k.DRAW_FRAMEBUFFER,jo.__webglFramebuffer);for(let Yn=0;Yn<St;Yn++)Dr&&(k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,W.get(L).__webglTexture,Z,At+Yn),k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,W.get(Y).__webglTexture,nt,ce+Yn)),k.blitFramebuffer(Et,Ct,ft,_t,Dt,ee,ft,_t,k.DEPTH_BUFFER_BIT,k.NEAREST);B.bindFramebuffer(k.READ_FRAMEBUFFER,null),B.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else if(Z!==0||L.isRenderTargetTexture||W.has(L)){let pi=W.get(L),jn=W.get(Y);B.bindFramebuffer(k.READ_FRAMEBUFFER,Od),B.bindFramebuffer(k.DRAW_FRAMEBUFFER,Bd);for(let Ii=0;Ii<St;Ii++)Dr?k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,pi.__webglTexture,Z,At+Ii):k.framebufferTexture2D(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,pi.__webglTexture,Z),Yi?k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,jn.__webglTexture,nt,ce+Ii):k.framebufferTexture2D(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,jn.__webglTexture,nt),Z!==0?k.blitFramebuffer(Et,Ct,ft,_t,Dt,ee,ft,_t,k.COLOR_BUFFER_BIT,k.NEAREST):Yi?k.copyTexSubImage3D(re,nt,Dt,ee,ce+Ii,Et,Ct,ft,_t):k.copyTexSubImage2D(re,nt,Dt,ee,Et,Ct,ft,_t);B.bindFramebuffer(k.READ_FRAMEBUFFER,null),B.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else Yi?L.isDataTexture||L.isData3DTexture?k.texSubImage3D(re,nt,Dt,ee,ce,ft,_t,St,ie,Vt,me.data):Y.isCompressedArrayTexture?k.compressedTexSubImage3D(re,nt,Dt,ee,ce,ft,_t,St,ie,me.data):k.texSubImage3D(re,nt,Dt,ee,ce,ft,_t,St,ie,Vt,me):L.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,nt,Dt,ee,ft,_t,ie,Vt,me.data):L.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,nt,Dt,ee,me.width,me.height,ie,me.data):k.texSubImage2D(k.TEXTURE_2D,nt,Dt,ee,ft,_t,ie,Vt,me);k.pixelStorei(k.UNPACK_ROW_LENGTH,be),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,Ut),k.pixelStorei(k.UNPACK_SKIP_PIXELS,Pt),k.pixelStorei(k.UNPACK_SKIP_ROWS,ii),k.pixelStorei(k.UNPACK_SKIP_IMAGES,qo),nt===0&&Y.generateMipmaps&&k.generateMipmap(re),B.unbindTexture()},this.initRenderTarget=function(L){W.get(L).__webglFramebuffer===void 0&&j.setupRenderTarget(L)},this.initTexture=function(L){L.isCubeTexture?j.setTextureCube(L,0):L.isData3DTexture?j.setTexture3D(L,0):L.isDataArrayTexture||L.isCompressedArrayTexture?j.setTexture2DArray(L,0):j.setTexture2D(L,0),B.unbindTexture()},this.resetState=function(){b=0,y=0,E=null,B.reset(),ei.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Hi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Wt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Wt._getUnpackColorSpace()}};var sd=`
precision highp float; precision highp int; precision highp sampler2DShadow;
uniform vec3 uSun; uniform vec3 uCam; uniform float uTime; uniform vec4 uQ; // uQ.x shadow taps, y grass fade, z unused
uniform sampler2DShadow uSh0; uniform sampler2DShadow uSh1; uniform mat4 uShM0; uniform mat4 uShM1; uniform sampler2D uNoise;
const vec3 LITE = vec3(1.075,1.01,0.90);
vec3 skyCol(vec3 d){ float h=clamp(d.y,-.1,1.); vec3 c=mix(vec3(.985,.90,.76),vec3(.56,.86,.95),smoothstep(-.02,.20,h)); c=mix(c,vec3(.20,.56,.90),smoothstep(.12,.62,h)); return c; }
vec3 fogIt(vec3 c, vec3 p){ vec3 v=p-uCam; float d=length(v); float f=1.-exp(-pow(d*.0030,1.35)); vec3 fc=mix(vec3(.62,.80,.95),vec3(.98,.88,.78),pow(max(dot(v/d,normalize(vec3(uSun.x,.05,uSun.z))),0.),4.)*.75); return mix(c,fc,f*.80); }
float tap(sampler2DShadow s, vec3 c){ return texture(s,c); }
float sunVis(vec3 p, vec3 n){
  vec4 a=uShM0*vec4(p+n*.14,1.); vec3 c=a.xyz*.5+.5; float v=1.;
  if(c.x>.001&&c.x<.999&&c.y>.001&&c.y<.999&&c.z<1.){ c.z-=.0006; vec2 t=.75/vec2(textureSize(uSh0,0));
    if(uQ.x>2.) v=(tap(uSh0,c+vec3(t.x,t.y,0.))+tap(uSh0,c+vec3(-t.x,t.y,0.))+tap(uSh0,c+vec3(t.x,-t.y,0.))+tap(uSh0,c+vec3(-t.x,-t.y,0.)))*.25; else v=tap(uSh0,c); }
  a=uShM1*vec4(p+n*.03,1.); c=a.xyz*.5+.5;
  if(c.x>.01&&c.x<.99&&c.y>.01&&c.y<.99&&c.z<1.){ c.z-=.0025; if(uQ.x>2.){ vec2 t=vec2(.6/float(textureSize(uSh1,0).x)); v=min(v,(tap(uSh1,c+vec3(t.x,t.y,0.))+tap(uSh1,c+vec3(-t.x,t.y,0.))+tap(uSh1,c+vec3(t.x,-t.y,0.))+tap(uSh1,c+vec3(-t.x,-t.y,0.)))*.25); } else v=min(v,tap(uSh1,c)); }
  return smoothstep(.30,.70,v);
}
vec3 shadeTint(vec3 n){ return mix(vec3(.50,.41,.64),vec3(.55,.56,.86),n.y*.5+.5); }
`,bi=sd+`
vec3 toon(vec3 alb, vec3 n, vec3 p, float ao, float vis){
  float nl=dot(n,uSun); float w=max(fwidth(nl),.012);
  float b=smoothstep(-w,w,nl-.06)*vis;
  vec3 sh=alb*shadeTint(n); sh+=max(min(alb.r,alb.g)-alb.b,0.)*vec3(.17,.02,-.03); sh=mix(sh,sh*vec3(.72,.62,.80),smoothstep(.75,.25,ao));
  vec3 li=alb*LITE*mix(.86,1.,smoothstep(.25,.7,ao));
  li*=1.+.085*smoothstep(-w,w,nl-.80);            // third tone where the sun hits square on
  return mix(sh,li,b);
}
`;var ui=`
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
}`,Gn=bi+`
in vec3 vP; in vec3 vN; in vec4 vC; in vec4 vM; out vec4 o; uniform vec4 uFlash; uniform float uRim;
void main(){
#ifdef SKINNED
  { ivec2 q=ivec2(gl_FragCoord.xy)&3; float b=float((q.x^q.y)*4+((q.x*2)^q.y))/16.; if(uFlash.w>fract(b)+.01) discard; }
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
  c=mix(c,alb*1.04,vM.z);
  o=vec4(fogIt(c,vP),1.);
}`,Wn=bi+`
in vec3 vP; in vec3 vN; in vec4 vC; in vec4 vM; out vec4 o; uniform vec4 uFlash;
void main(){ if(vM.w<.02) discard;
#ifdef SKINNED
  { ivec2 q=ivec2(gl_FragCoord.xy)&3; float b=float((q.x^q.y)*4+((q.x*2)^q.y))/16.; if(uFlash.w>fract(b)+.01) discard; }
#endif
  vec3 c=mix(vec3(.165,.085,.17),vC.rgb*vec3(.42,.30,.44),.38); o=vec4(fogIt(c,vP),1.); }`,bo=`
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
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,To="precision mediump float; out vec4 o; void main(){ o=vec4(1.); }",rd=`
vec3 grassCol(vec2 p, float dry){ vec4 a=texture(uNoise,p*.0105), b=texture(uNoise,p*.043+.3); float k=a.r*.65+b.g*.35;
  vec3 c=vec3(.475,.745,.225); c=mix(c,vec3(.60,.83,.26),smoothstep(.50,.515,k)); c=mix(c,vec3(.735,.885,.32),smoothstep(.61,.622,k)); c=mix(c,vec3(.36,.655,.235),smoothstep(.385,.372,k));
  return mix(c,vec3(.89,.83,.38),smoothstep(.60,.62,dry+(b.r-.5)*.35)*.55); }
`,ad="precision highp float; uniform mat4 projectionMatrix, viewMatrix; in vec3 position; in vec3 nrm; in vec4 msk; out vec3 vP; out vec3 vN; out vec4 vK; void main(){ vP=position; vN=nrm; vK=msk; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }",od=bi+rd+`
in vec3 vP; in vec3 vN; in vec4 vK; out vec4 o;
void main(){
  vec3 n=normalize(vN); vec4 a=texture(uNoise,vP.xz*.021), b=texture(uNoise,vP.xz*.11); float edge=vK.x*40.; float dist=length(vP-uCam);
  float steep=1.-n.y; vec3 g=grassCol(vP.xz,vK.w*.6+.12);
  // pale worn verge beside the road
  float v=edge-1.9-(a.g-.5)*2.4-(b.r-.5)*1.0; g=mix(vec3(.93,.80,.55),g,smoothstep(-.03,.03,v)); g=mix(g,g*vec3(.80,.86,.78),smoothstep(-.02,.02,v)*smoothstep(.20,.16,v));
  // village paving: big irregular slabs with a thin joint
  vec2 q=vP.xz*.62; q.x+=floor(q.y)*.5; vec2 f=fract(q); float jw=.045+fwidth(q.x)*.8; float joint=min(min(f.x,1.-f.x),min(f.y,1.-f.y)); float id=fract(sin(dot(floor(q),vec2(12.9,78.2)))*43758.5);
  vec3 pv=mix(vec3(.945,.845,.690),vec3(.985,.905,.765),step(.5,id)); pv=mix(pv,vec3(.90,.775,.625),step(.86,id)); pv=mix(vec3(.80,.665,.545),pv,mix(1.,smoothstep(jw*.5,jw,joint),smoothstep(75.,25.,dist)));
  float pm=smoothstep(.49,.51,vK.y+(a.r-.5)*.25); vec3 c=mix(g,pv,pm);
  // sand, wet sand
  float sy=vP.y+(a.r-.5)*.9; float sand=max(smoothstep(.49,.51,vK.z-(1.-smoothstep(3.6,2.6,sy))*.0-smoothstep(2.6,3.4,sy)*.7), smoothstep(1.15,1.1,sy)*(1.-smoothstep(.25,.3,steep)));
  vec3 sd=mix(vec3(.985,.865,.625),vec3(1.,.915,.70),step(.52,b.g)); sd=mix(sd,vec3(.86,.70,.50),smoothstep(.62,.55,vP.y+(a.g-.5)*.35)); c=mix(c,sd,sand);
  // rock: strata bands, facets from the real triangles
  float rk=smoothstep(.30,.32,steep+(b.g-.5)*.10);
  if(rk>0.){ vec3 fn=normalize(cross(dFdx(vP),dFdy(vP))); n=normalize(mix(n,fn,.75*rk)); float s=vP.y+(a.r-.5)*3.2+(b.r-.5)*.7; float bd=abs(fract(s/3.1)-.5); vec3 r=mix(vec3(.90,.60,.44),vec3(.965,.735,.545),smoothstep(.17,.19,bd)); r=mix(r,vec3(.80,.475,.375),smoothstep(.075,.06,abs(fract(s/3.1+.13)-.5)));
    r=mix(r,vec3(.60,.42,.40),smoothstep(.9,.7,vP.y+(b.r-.5))); c=mix(c,r,rk); }
  // hand-inked lip where grass meets rock
  c=mix(c,c*vec3(.62,.55,.62),smoothstep(.025,.0,abs(steep+(b.g-.5)*.10-.305))*(1.-pm)*(1.-sand));
  float vis=sunVis(vP,n); o=vec4(fogIt(toon(c,n,vP,1.,vis),vP),1.);
}`,ld=sd+rd+`
uniform mat4 projectionMatrix, viewMatrix; in vec3 position; in vec4 i0; in vec4 i1; out vec3 vP; out vec3 vCol; out float vT; uniform vec3 uKart;
void main(){ float cc=cos(i1.x),ss=sin(i1.x); vec3 p=position; float t=p.y; float d=distance(i0.xz,uCam.xz); float k=smoothstep(uQ.y,uQ.y*.62,d); p*=i0.w*k; p=vec3(p.x*cc+p.z*ss,p.y,-p.x*ss+p.z*cc);
  float g=texture(uNoise,i0.xz*.012+vec2(uTime*.035,uTime*.02)).b; float w=(g-.40)*1.5+sin(uTime*3.+i0.x*1.3+i0.z)*.10; p.x+=w*t*t*.32; p.z+=w*t*t*.2;
  vec2 pk=i0.xz-uKart.xz; float pd=length(pk); p.xz+=normalize(pk+.001)*smoothstep(2.4,.6,pd)*t*.5;
  vP=p+i0.xyz; vT=t; vec3 base=grassCol(i0.xz,i1.y); 
  vCol=i1.z>.5?(t>.62?(i1.z>2.5?vec3(1.,.42,.62):i1.z>1.5?vec3(1.,.98,.92):vec3(1.,.83,.13)):base*vec3(.86,.93,.8)):mix(base*vec3(.86,.92,.82),base*vec3(1.13,1.10,1.02),t)+smoothstep(.56,.72,g)*t*vec3(.13,.13,.05);
  float vis=sunVis(i0.xyz+vec3(0.,.15,0.),vec3(0.,1.,0.)); vCol*=mix(shadeTint(vec3(0.,1.,0.)),LITE,vis);
  gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,cd=bi+"in vec3 vP; in vec3 vCol; in float vT; out vec4 o; void main(){ o=vec4(fogIt(vCol,vP),1.); }",wo="precision highp float; uniform mat4 projectionMatrix, viewMatrix; in vec3 position; in vec3 nrm; in vec4 ruv; in vec2 rx; out vec3 vP; out vec3 vN; out vec4 vR; out vec2 vX; void main(){ vP=position; vN=nrm; vR=ruv; vX=rx; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }",hd=bi+`
in vec3 vP; in vec3 vN; in vec4 vR; in vec2 vX; out vec4 o; // vR: lateral m, along m, half width, curvature | vX: surface, unused
float ln(float d,float w){ float a=fwidth(d)*.7+.0005; return smoothstep(w+a,w-a,abs(d)); }
void main(){
  vec3 n=normalize(vN); float u=vR.x,s=vR.y,hw=vR.z; float au=abs(u); float dist=length(vP-uCam); float near=smoothstep(90.,30.,dist);
  vec4 a=texture(uNoise,vP.xz*.030), b=texture(uNoise,vP.xz*.17); float sf=vX.x; vec3 c;
  // asphalt: calm warm mauve with crisp patches
  vec3 as=vec3(.655,.612,.668); as=mix(as,vec3(.678,.636,.688),smoothstep(.55,.56,a.r+(b.r-.5)*.10)); { float seam=abs(fract(s/14.+.25)-.5)*14.; as=mix(as,as*.90,smoothstep(.07,.04,abs(seam-3.5))*near); float dash=0.; as=mix(as,as*vec3(1.045,1.03,1.02),step(abs(u)-hw*.30,0.)*step(-abs(u)+hw*.30,hw*.30)); }
  // quay slabs
  vec2 q=vec2(u/1.30,s/.92); q.x+=.5*mod(floor(q.y),2.); vec2 f=fract(q); float id=fract(sin(dot(floor(q),vec2(41.3,17.7)))*4375.85); float j=min(min(f.x,1.-f.x)*1.30,min(f.y,1.-f.y)*.92); float aa=fwidth(s)*.8;
  vec3 qs=mix(vec3(.895,.800,.700),vec3(.930,.845,.745),step(.45,id)); qs=mix(qs,vec3(.845,.730,.640),step(.80,id)); qs=mix(qs,vec3(.955,.880,.785),step(.93,id)); qs=mix(qs,qs*vec3(.93,.90,.92),smoothstep(.60,.61,a.g+(b.r-.5)*.15)); qs=mix(vec3(.735,.625,.575),qs,mix(1.,smoothstep(.025,.045+aa,j),near));
  // village cobble: rows of small stones, warm
  vec2 cq=vec2(u/.62,s/.46); cq.x+=.5*mod(floor(cq.y),2.); vec2 cf=fract(cq)-.5; float ci=fract(sin(dot(floor(cq),vec2(27.1,61.7)))*9631.3); float cd=length(max(abs(cf)-vec2(.26,.20),0.))/.24; 
  vec3 cb=mix(vec3(.840,.680,.575),vec3(.885,.735,.620),step(.5,ci)); cb=mix(cb,vec3(.790,.620,.545),step(.85,ci)); vec3 cflat=vec3(.845,.690,.585); cb=mix(cb,vec3(.655,.500,.480),smoothstep(.75-aa,.95+aa,cd)); cb=mix(cflat,cb,smoothstep(48.,14.,dist)); cb=mix(cb,cb*vec3(1.05,1.05,1.04),smoothstep(.5,.51,a.r));
  // boardwalk
  float pl=s/.78; float pf=fract(pl); float pi=fract(sin(floor(pl)*91.7)*4731.3); vec3 bw=mix(vec3(.800,.560,.385),vec3(.860,.625,.430),step(.4,pi)); bw=mix(bw,vec3(.745,.505,.355),step(.82,pi)); { float gr=abs(fract(u*1.1+pi*7.+(texture(uNoise,vec2(u*.02,s*.13)).r-.5)*1.6)-.5); bw=mix(bw,bw*.90,smoothstep(.05,.02,gr)*near); } bw=mix(vec3(.500,.320,.290),bw,mix(.85,smoothstep(.02,.05+aa,min(pf,1.-pf)),smoothstep(70.,22.,dist)));
  bw=mix(bw,vec3(.985,.875,.64),smoothstep(.0,.02,au-hw+1.1-(a.g-.35)*4.5-(b.r-.5)*.6)); // sand drifting in
  c=sf<.5?qs:sf<1.5?cb:sf<2.5?as:bw;
  // tyre-dark racing line, soft edges but two flat steps
  float ty=ln(au-1.15-(a.b-.5)*1.4,.34); c=mix(c,c*vec3(.90,.875,.915),ty*(sf<2.5?1.:.4));
  // worn, sandy edges and painted arrows that warn of the bend
  { float g=smoothstep(.0,.02,au-hw+.75-(b.g-.45)*1.5-(a.r-.4)*1.2); c=mix(c,mix(c,vec3(.93,.83,.66),.60),g*(sf<2.5?1.:0.)); }
  if(abs(vX.y)>.5){ float d=vX.y; float q0=(s-0.*u)/7.; float cell=fract(q0)*7.; float yy=cell-1.2-abs(u)*.0; float x=u*d; float sh=abs(cell-3.0)-(x+2.2)*.0; float ch=abs(abs(cell-3.)*1.15+x*1.0-.2); float m1=step(ch,.42)*step(abs(cell-3.),1.45); c=mix(c,vec3(1.,.96,.84),m1*.92*smoothstep(80.,40.,dist)); }
  // edge line + kerb
  float ed=ln(au-hw+.42,.11); c=mix(c,vec3(1.,.975,.90),ed*step(sf,2.5));
  float kb=step(hw,au); float str=step(.5,fract(s/2.6)); float bend=smoothstep(.016,.020,abs(vR.w)); float ka=fwidth(s/2.6); float st2=smoothstep(.5-ka,.5+ka,abs(fract(s/2.6)-.5)*2.);
  vec3 kc=mix(vec3(.99,.96,.89),mix(vec3(.93,.29,.27),vec3(1.,.97,.90),st2),bend); c=mix(c,kc,kb); c=mix(c,vec3(.30,.19,.28),ln(au-hw,.035)*smoothstep(110.,30.,dist)); 
  // centre dashes on asphalt
  c=mix(c,vec3(1.,.93,.70),ln(u,.09)*step(fract(s/6.),.45)*step(1.5,sf)*step(sf,2.5)*.9);
  // start line
  { float z=s; if(z>0.&&z<2.4&&au<hw){ float k=mod(floor(z/.8)+floor((u+40.)/.8),2.); c=mix(vec3(.20,.13,.22),vec3(1.,.98,.93),k); } if(au<hw&&(abs(z-2.55)<.12||abs(z+.15)<.12)) c=vec3(.93,.29,.27); }
  float lip=smoothstep(.0,.03,au-hw-.925); c=mix(c,mix(vec3(.30,.19,.28),vec3(.93,.80,.62),smoothstep(.05,.08,au-hw-.925)),lip); n=normalize(mix(n,vec3(0.,1.,0.),lip));
  float vis=max(sunVis(vP,n),lip*.75); o=vec4(fogIt(toon(c,n,vP,1.,vis),vP),1.);
}`,ud=bi+`in vec3 vP; in vec3 vN; in vec4 vR; in vec2 vX; out vec4 o;
void main(){ float u=vR.x, v=vR.y; float e=max(abs(u)*1.0,abs(v-.5)*2.); float k=fract(v*3.-uTime*2.6+abs(u)*.75); float w=fwidth(v*3.)+.02; float ch=smoothstep(.0,w,k)*smoothstep(.5+w,.5,k); vec3 c=mix(vec3(1.,.42,.16),vec3(1.,.90,.22),ch); c=mix(c,vec3(1.,1.,.85),ch*smoothstep(.35,.25,k)*smoothstep(.05,.15,k)*.0); c=mix(c,vec3(1.,.98,.92),step(.86,abs(u))); c=mix(c,vec3(.32,.12,.22),max(step(.965,abs(u)),step(.972,abs(v-.5)*2.))); float vis=sunVis(vP,vec3(0.,1.,0.)); o=vec4(fogIt(c*mix(vec3(.80,.74,.92),vec3(1.05,1.,.95),vis),vP),1.); }`,dd="precision highp float; uniform mat4 projectionMatrix, viewMatrix; uniform vec3 uCam; in vec3 position; out vec3 vP; void main(){ vec3 p=position; vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }",pd=bi+`in vec3 vP; out vec4 o; uniform sampler2D uH; uniform vec4 uHG;
float web(vec2 p){ return texture(uNoise,p).a; }
void main(){
  vec2 uv=(vP.xz-uHG.xy)*uHG.zw; float h=-6.; if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.) h=mix(-6.,texture(uH,uv).r,smoothstep(0.,.04,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y))));
  vec3 V=uCam-vP; float d=length(V); V/=d; float near=smoothstep(260.,40.,d); float t=uTime;
  vec4 a=texture(uNoise,vP.xz*.013+vec2(t*.004,-t*.003)); vec2 wob=(texture(uNoise,vP.xz*.035+vec2(t*.013,t*.010)).rg-.5);
  float dep=-h+(a.r-.5)*2.2;
  vec3 c=vec3(.055,.42,.74); c=mix(c,vec3(.05,.55,.80),smoothstep(5.6,5.5,dep)); c=mix(c,vec3(.10,.69,.82),smoothstep(4.1,4.0,dep)); c=mix(c,vec3(.27,.82,.83),smoothstep(2.5,2.42,dep)); c=mix(c,vec3(.58,.92,.84),smoothstep(1.15,1.08,dep));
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
  float fr=pow(1.-max(V.y,0.),5.); c=mix(c,vec3(.55,.86,.94),fr*.42);
  o=vec4(fogIt(c,vP),1.);
}`,fd="precision highp float; uniform mat4 projectionMatrix, viewMatrix; in vec3 position; out vec3 vD; void main(){ vD=position; vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*position,1.); gl_Position=q.xyww; }",md=bi+`in vec3 vD; out vec4 o;
void main(){ vec3 d=normalize(vD); vec3 c=skyCol(d); float s=dot(d,uSun); c+=vec3(.20,.13,.02)*pow(max(s,0.),12.); c=mix(c,vec3(1.,.985,.88),smoothstep(.9972,.9978,s)); c=mix(c,vec3(1.,.95,.74),smoothstep(.9925,.9930,s)*.30); c=mix(c,vec3(1.,.93,.70),smoothstep(.982,.983,s)*.14);
  o=vec4(c,1.); }`,gd=`precision highp float; uniform mat4 projectionMatrix, viewMatrix; in vec3 position; in vec4 i0; in vec4 i1; in vec4 i2; out vec2 vQ; out vec4 vC; flat out float vS; out vec3 vP;
void main(){ vQ=position.xy; vC=i1; vS=i2.x; float r=i2.y; vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),up=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); vec2 q=position.xy*smoothstep(1.2,4.2,-(viewMatrix*vec4(i0.xyz,1.)).z); float st=i2.z; q.y*=1.+st; float c=cos(r),s=sin(r); q=vec2(q.x*c-q.y*s,q.x*s+q.y*c)*i0.w; vP=i0.xyz+rt*q.x+up*q.y; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); { vec4 nq=projectionMatrix*(viewMatrix*vec4(vP,1.)+vec4(0.,0.,min(.55,i0.w*1.3),0.)); gl_Position.z=nq.z/nq.w*gl_Position.w; } }`,vd=bi+`in vec2 vQ; in vec4 vC; flat in float vS; in vec3 vP; out vec4 o;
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
  if(a<.02) discard; o=vec4(c,a); }`,_d="precision highp float; uniform mat4 projectionMatrix, viewMatrix; in vec3 position; in float al; out float vA; out vec3 vP; void main(){ vA=al; vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); gl_Position.z-=.0008*gl_Position.w; }",xd="precision highp float; in float vA; out vec4 o; void main(){ o=vec4(.25,.17,.27,vA*.55); }",yd=bi+"in vec3 vP; in vec3 vN; in vec4 vR; in vec2 vX; out vec4 o; uniform sampler2D uTex; void main(){ vec4 t=texture(uTex,vR.xy); if(t.a<.5) discard; vec3 n=normalize(vN); o=vec4(fogIt(t.rgb/max(t.a,.01)*1.02,vP),1.); }",Md="precision highp float; uniform vec2 uRes; in vec3 position; in vec2 uv; in vec4 col; out vec2 vU; out vec4 vC; void main(){ vU=uv; vC=col; gl_Position=vec4(position.x/uRes.x*2.-1.,1.-position.y/uRes.y*2.,0.,1.); }",Sd="precision highp float; in vec2 vU; in vec4 vC; out vec4 o; uniform sampler2D uTex; void main(){ vec4 t=texture(uTex,vU); o=t*vec4(vC.rgb*vC.a,vC.a); }";var{sin:Ee,cos:Xe,floor:ye,min:wr,max:un,abs:dn,hypot:As,PI:Bc,sqrt:mx}=Math,mt=(r,t=0,e=1)=>r<t?t:r>e?e:r,Xt=(r,t,e)=>r+(t-r)*e,nm=(r,t,e)=>(e=mt((e-r)/(t-r)),e*e*(3-2*e)),Xn=r=>()=>(r=Math.imul(r,1103515245)+12345&2147483647)/2147483647;function sm(){let t=new Uint8Array(262144),e=Xn(99);for(let o=0;o<3;o++){let l=new Float32Array(65536),c=1;for(let f of[4,8,16,32,64]){let _=new Float32Array(f*f);for(let v=0;v<f*f;v++)_[v]=e();for(let v=0;v<256;v++){let x=v/256*f,M=ye(x),S=x-M;S=S*S*(3-2*S);let b=M*f,y=(M+1)%f*f;for(let E=0;E<256;E++){let A=E/256*f,R=ye(A),I=A-R;I=I*I*(3-2*I);let T=(R+1)%f;l[v*256+E]+=c*Xt(Xt(_[b+R],_[b+T],I),Xt(_[y+R],_[y+T],I),S)}}c*=.5}let h=new Uint32Array(256*256);for(let f=0;f<h.length;f++)h[f]=f;let d=new Uint32Array(4097),u=1e9,p=-1e9;for(let f of l)f<u&&(u=f),f>p&&(p=f);for(let f of l)d[ye((f-u)/(p-u)*4095)]++;let m=0,g=new Float32Array(4096);for(let f=0;f<4096;f++)m+=d[f],g[f]=m/(256*256);for(let f=0;f<l.length;f++)t[f*4+o]=g[ye((l[f]-u)/(p-u)*4095)]*255}let i=12,n=[],s=[];for(let o=0;o<i*i;o++)n.push(.15+e()*.7),s.push(.15+e()*.7);for(let o=0;o<256;o++)for(let l=0;l<256;l++){let c=l/256*i,h=o/256*i,d=ye(c),u=ye(h),p=9,m=9;for(let g=-1;g<=1;g++)for(let f=-1;f<=1;f++){let _=(u+g+i)%i*i+(d+f+i)%i,v=As(d+f+n[_]-c,u+g+s[_]-h);v<p?(m=p,p=v):v<m&&(m=v)}t[(o*256+l)*4+3]=255*(1-mt((m-p)*1.25))}let a=new Gi(t,256,256,We);return a.wrapS=a.wrapT=os,a.magFilter=we,a.minFilter=Qe,a.generateMipmaps=!0,a.anisotropy=4,a.needsUpdate=!0,a}function bd(r){let t=(o,l)=>{let c=new Ne(o,l,{depthBuffer:!0,stencilBuffer:!1,generateMipmaps:!1,minFilter:Ve,magFilter:Ve,format:Ms}),h=new Ln(o,l,qi);return h.compareFunction=Mr,h.magFilter=h.minFilter=we,c.depthTexture=h,c},e=new D(-.64,.5,.5).normalize(),i=t(r.shadow,Math.round(r.shadow*.72)),n=t(r.dyn,r.dyn),s={uSun:{value:e},uCam:{value:new D},uTime:{value:0},uQ:{value:new Jt(r.taps,r.grass,0,0)},uSh0:{value:i.depthTexture},uSh1:{value:n.depthTexture},uShM0:{value:new Rt},uShM1:{value:new Rt},uNoise:{value:sm()},uRes:{value:new st(1,1)},uInk:{value:1},uKart:{value:new D},uRim:{value:1},uFlash:{value:new Jt(1,1,1,0)}};return{U:s,mat:(o,l,c={})=>{let{defs:h={},uni:d={},...u}=c;return new Un({glslVersion:Bn,vertexShader:o,fragmentShader:l,defines:h,uniforms:{...s,...d},...u})},rt0:i,rt1:n,sun:e}}var zc=r=>{let t=atob(r.data),e=t.length,i=new Uint8Array(e);for(let n=0;n<e;n++)i[n]=t.charCodeAt(n);return{bin:i.buffer,meta:r.meta}},Kt=(r,t,e=!1)=>new te(r,t,e);function ji(r){let t=new Ot;return t.setAttribute("position",Kt(r.p,3)),t.setAttribute("nrm",Kt(r.n,4,!0)),t.setAttribute("col",Kt(r.c,4,!0)),t.setAttribute("prm",Kt(r.m,4,!0)),r.h&&t.setAttribute("hull",Kt(r.h,4,!0)),r.b&&t.setAttribute("bone",Kt(r.b,4)),t.setIndex(Kt(r.i,1)),t}function Ao(r,t,e){let i=t.n,n=new DataView(r,t.vo,i*24),s=new Float32Array(i*3),a=new Int8Array(i*4),o=new Uint8Array(i*4),l=new Uint8Array(i*4),c=new Int8Array(i*4),h=e?new Float32Array(i*4):new Uint8Array(i);for(let u=0;u<i;u++){let p=u*24;for(let m=0;m<3;m++)s[u*3+m]=n.getInt16(p+m*2,!0)/t.Q,a[u*4+m]=n.getInt8(p+6+m),c[u*4+m]=n.getInt8(p+9+m);for(let m=0;m<4;m++)o[u*4+m]=n.getUint8(p+12+m),l[u*4+m]=n.getUint8(p+16+m);e?(h[u*4]=n.getUint8(p+20),h[u*4+1]=n.getUint8(p+21),h[u*4+2]=n.getUint8(p+22)/255):h[u]=n.getUint8(p+20)}let d=t.big?new Uint32Array(r.slice(t.io,t.io+t.ni*4)):new Uint16Array(r.slice(t.io,t.io+t.ni*2));return{p:s,n:a,c:o,m:l,h:c,b:h,i:d}}var Eo=class{constructor(t,e,i,n,s){this.cm=t,this.meta=i,this.q=s;let a=this.scene=new xi;a.matrixWorldAutoUpdate=!0,this.lib={};for(let c in i.lib)this.lib[c]=this.split(Ao(e,i.lib[c],!1),/house|shop|far|crates|stall|tower|statue|fishboat|lamp|barrel/.test(c));let o=i.track;this.track={N:o.N,ds:o.ds,L:o.L,g0:o.g0,g1:o.g1,tag:o.tag,a:new Float32Array(e.slice(o.o,o.o+o.N*40))};let l=i.grid;this.H=new Int16Array(e.slice(l.h,l.h+l.NX*l.NZ*2)),this.M=new Uint8Array(e.slice(l.m,l.m+l.NX*l.NZ*4)),this.G=l,this.mToon=t.mat(ui,Gn),this.mHull=t.mat(ui,Wn,{defs:{HULL:1},side:de}),this.mDepth=t.mat(bo,To,{side:oe,colorWrite:!1}),this.shadowScene=new xi,this.hulls=[],this.sky(),this.terrain(),this.sea(),this.road(),this.tiles(),this.grass(),this.dyn(),this.crowd(),this.signs(n),this.bakeShadow=!0}split(t,e){let i=[],n=[],s=[],a=[],o=t.p,l=t.i,c=(h,d)=>As(o[h*3]-o[d*3],o[h*3+1]-o[d*3+1],o[h*3+2]-o[d*3+2]);for(let h=0;h<l.length;h+=3){let d=l[h],u=l[h+1],p=l[h+2],m=e&&un(c(d,u),c(u,p),c(p,d))<.62;(m?n:i).push(d,u,p),un(t.m[d*4+3],t.m[u*4+3],t.m[p*4+3])>16&&(m?a:s).push(d,u,p)}return t.big=i,t.small=n,t.hb=s,t.hs=a,t}h(t,e){let i=this.G,n=mt((t-i.X0)/i.CS,0,i.NX-1.01),s=mt((e-i.Z0)/i.CS,0,i.NZ-1.01),a=ye(n),o=ye(s),l=n-a,c=s-o,h=this.H,d=o*i.NX+a;return Xt(Xt(h[d],h[d+1],l),Xt(h[d+i.NX],h[d+i.NX+1],l),c)/200}add(t,e,i=0,n=!0){let s=new zt(t,e);if(s.renderOrder=i,s.matrixAutoUpdate=!1,this.scene.add(s),n){let a=new zt(t,this.mDepth);a.matrixAutoUpdate=!1,this.shadowScene.add(a)}return s}sky(){let t=this.cm,e=new ms(500,32,20),i=new zt(e,t.mat(fd,md,{side:de,depthWrite:!1}));i.renderOrder=-10,i.frustumCulled=!1,this.scene.add(i);let n=Xn(31),s=[],a=[],o=[],l=Math.atan2(t.sun.x,t.sun.z),c=.3,h=(y,E,A,R,I,T,U=22)=>{let F=s.length/3,O=(V,X)=>{X=un(X,T-c*.035*dn(Ee(V*7/c+T*90)));let q=900;s.push(Ee(V)*Xe(X)*q,Ee(X)*q,Xe(V)*Xe(X)*q);let Q=nm(.17,0,X);a.push(Xt(I[0],.93,Q*.62),Xt(I[1],.91,Q*.62),Xt(I[2],.9,Q*.62))};O(y,E);for(let V=0;V<=U;V++){let X=V/U*2*Bc;O(y+Xe(X)*A/Xe(E),E+Ee(X)*R)}for(let V=1;V<=U;V++)o.push(F,F+V+1,F+V)},d=[.7,.74,.92],u=[.885,.895,.975],p=[1,.985,.945],m=[1,1,.99],g=(y,E,A,R,I,T=1)=>{c=A;let U=Ee(l-y)>0?1:-1;Xe(l-y)>.93&&(U*=.4),R*=.68;let F=[];for(let O=0;O<I;O++){let V=(O+.5)/I*2-1,X=Math.pow(un(0,1-dn(V)**1.8),.7),q=1+ye(X*3.2*T);for(let Q=0;Q<q;Q++){let lt=A*(.105+.095*X+.045*n())*(1-.12*Q);F.push([y+V*A*(1-.24*Q)+(n()-.5)*A*.08,E+Q*R*.27*(1-.1*Q)+lt*.3+n()*R*.08,lt])}}F.sort((O,V)=>V[1]-O[1]);for(let O of F)h(O[0],O[1],O[2],O[2],d,E);for(let O of F)h(O[0]+U*O[2]*.13,O[1]+O[2]*.17,O[2]*.89,O[2]*.87,u,E+R*.05);for(let O of F)h(O[0]+U*O[2]*.27,O[1]+O[2]*.32,O[2]*.7,O[2]*.68,p,E+R*.16);for(let O of F)n()<.6&&h(O[0]+U*O[2]*.4,O[1]+O[2]*.46,O[2]*.4,O[2]*.4,m,E+R*.25)};for(let y=0;y<26;y++)g(y/26*2*Bc+n()*.12,.012+n()*.012,.1+n()*.1,.05+n()*.03,6,.6);for(let[y,E,A,R,I,T]of[[1.45,.045,.42,.26,9,1.5],[2.35,.06,.3,.17,8,1.1],[3.05,.04,.46,.3,10,1.6],[3.95,.07,.28,.15,7,1],[4.55,.045,.4,.24,9,1.4],[5.5,.09,.26,.13,7,.9],[.15,.05,.38,.2,9,1.2],[.85,.1,.24,.11,6,.8]])g(y,E,A,R,I,T);for(let y=0;y<9;y++)g(y*.7+.3,.42+n()*.25,.1+n()*.08,.04,5,.5);let f=new Ot;f.setAttribute("position",Kt(new Float32Array(s),3)),f.setAttribute("color",Kt(new Float32Array(a),3)),f.setIndex(o),this.clouds=new zt(f,t.mat("precision highp float; uniform mat4 projectionMatrix, viewMatrix, modelMatrix; in vec3 position; in vec3 color; out vec3 vC; void main(){ vC=color; vec4 q=projectionMatrix*vec4(mat3(viewMatrix)*mat3(modelMatrix)*position,1.); gl_Position=q.xyww; }","precision highp float; in vec3 vC; out vec4 o; void main(){ o=vec4(vC,1.); }",{depthWrite:!1,depthTest:!0,side:oe})),this.clouds.renderOrder=-9,this.clouds.frustumCulled=!1,this.scene.add(this.clouds);let _=[],v=[],x=[],M=(y,E,A,R,I)=>{let T=Xn(I),U=26,F=[];for(let O=0;O<=U;O++){let V=O/U;F.push(R*(Math.pow(Ee(Bc*V),.8)*(.55+.45*Ee(V*7+I)*.5+.25*T())))}for(let[O,V,X]of[[1,[.5,.66,.86],0],[.62,[.58,.73,.9],-.4]]){let q=_.length/3;for(let Q=0;Q<=U;Q++){let lt=y+(Q/U-.5)*A,ct=E-(1-O)*20;for(let ot of[-3,un(-2,F[Q]*O+X)])_.push(Ee(lt)*ct-30,ot,Xe(lt)*ct),v.push(...V);if(Q<U){let ot=q+Q*2;x.push(ot,ot+1,ot+2,ot+2,ot+1,ot+3)}}}};M(1.75,820,.3,78,1),M(2.75,860,.22,56,2),M(4.2,840,.34,92,3),M(5.75,850,.2,50,4),M(.55,860,.26,64,5);let S=new Ot;S.setAttribute("position",Kt(new Float32Array(_),3)),S.setAttribute("color",Kt(new Float32Array(v),3)),S.setIndex(x);let b=new zt(S,t.mat("precision highp float; uniform mat4 projectionMatrix, viewMatrix; in vec3 position; in vec3 color; out vec3 vC; out float vy; void main(){ vC=color; vy=position.y; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }","precision highp float; in vec3 vC; in float vy; out vec4 o; void main(){ o=vec4(mix(vec3(.80,.88,.93),vC,smoothstep(-2.,26.,vy)),1.); }",{side:oe}));b.frustumCulled=!1,b.renderOrder=-8,this.scene.add(b)}terrain(){let t=this.G,{NX:e,NZ:i,CS:n,X0:s,Z0:a}=t,o=this.H,l=this.cm.mat(ad,od),c=24,h=(d,u)=>o[mt(u,0,i-1)*e+mt(d,0,e-1)]/200;for(let d=0;d<i-1;d+=c)for(let u=0;u<e-1;u+=c){let p=wr(c,e-1-u),m=wr(c,i-1-d),g=!1,f=new Float32Array((p+1)*(m+1)*3),_=new Int8Array((p+1)*(m+1)*4),v=new Uint8Array((p+1)*(m+1)*4),x=0;for(let b=0;b<=m;b++)for(let y=0;y<=p;y++){let E=u+y,A=d+b,R=h(E,A);R>-2.5&&(g=!0),f[x*3]=s+E*n,f[x*3+1]=R,f[x*3+2]=a+A*n;let I=h(E-1,A)-h(E+1,A),T=h(E,A-1)-h(E,A+1),U=n*2,F=As(I,U,T);_[x*4]=I/F*127,_[x*4+1]=U/F*127,_[x*4+2]=T/F*127;let O=(A*e+E)*4;for(let V=0;V<4;V++)v[x*4+V]=this.M[O+V];x++}if(!g)continue;let M=[];for(let b=0;b<m;b++)for(let y=0;y<p;y++){let E=b*(p+1)+y,A=E+1,R=E+p+1,I=R+1,T=U=>f[U*3+1];un(T(E),T(A),T(R),T(I))<-3||(dn(T(E)-T(I))<dn(T(A)-T(R))?M.push(E,R,I,E,I,A):M.push(E,R,A,A,R,I))}let S=new Ot;S.setAttribute("position",Kt(f,3)),S.setAttribute("nrm",Kt(_,4,!0)),S.setAttribute("msk",Kt(v,4,!0)),S.setIndex(M),this.add(S,l,2)}}sea(){let t=this.G,e=new Float32Array(t.NX*t.NZ);for(let c=0;c<e.length;c++)e[c]=mt(this.H[c]/200,-6,2);let i=new Uint16Array(e.length);for(let c=0;c<e.length;c++)i[c]=$s.toHalfFloat(e[c]);let n=new Gi(i,t.NX,t.NZ,Ms,cn);n.magFilter=n.minFilter=we,n.needsUpdate=!0;let s=this.cm.mat(dd,pd,{uni:{uH:{value:n},uHG:{value:new Jt(t.X0-t.CS/2,t.Z0-t.CS/2,1/(t.NX*t.CS),1/(t.NZ*t.CS))}}}),a=1400,o=new Ot;o.setAttribute("position",Kt(new Float32Array([-a,0,-a,a,0,-a,a,0,a,-a,0,a]),3)),o.setIndex([0,2,1,0,3,2]);let l=this.add(o,s,3,!1);l.frustumCulled=!1}tr(t){let e=this.track.a,i=(t%this.track.N+this.track.N)%this.track.N*10;return{x:e[i],y:e[i+1],z:e[i+2],tx:e[i+3],tz:e[i+4],hw:e[i+5],k:e[i+6],bank:e[i+7],surf:e[i+8],gap:e[i+9]}}road(){let t=this.track.N,e=this.cm.mat(wo,hd),i=54;for(let d=0;d<t;d+=i){let u=[],p=[],m=[],g=[],f=[],_=wr(i,t-d),v=[-1,-.5,0,.5,1],x=(S,b)=>b;for(let S=0;S<=_;S++){let b=this.tr(d+S),y=b.hw,E=0,A=Math.round((ye((d+S)*this.track.ds/7)+.5)*7/this.track.ds),R=this.tr(A);for(let q=6;q<34;q+=4){let Q=this.tr(A+q).k;dn(Q)>dn(E)&&(E=Q)}let I=dn(R.k)<.022&&dn(E)>.036&&!b.gap?E>0?1:-1:0,T=[-y-2.1,-y-.95,-y-.9,-y,-y*.5,0,y*.5,y,y+.9,y+.95,y+2.1],U=[-.6,-.1,.09,.05,0,0,0,.05,.09,-.1,-.6],F=Math.tan(b.bank),O=1/As(1,F),V=(this.tr(d+S+2).y-this.tr(d+S-2).y)/(4*this.track.ds);T.forEach((q,Q)=>{u.push(b.x+b.tz*q,b.y-q*F+U[Q],b.z-b.tx*q);let lt=[b.tz*F-b.tx*V,1,-b.tx*F-b.tz*V],ct=As(...lt);p.push(lt[0]/ct,lt[1]/ct,lt[2]/ct),m.push(q,(d+S)*this.track.ds,y,b.k),g.push(b.surf,I)});let X=b.gap&&this.tr(d+S+1).gap;if(S<_&&!X&&!(b.gap||this.tr(d+S+1).gap&&!1))for(let q=0;q<10;q++){let Q=S*11+q,lt=Q+1,ct=Q+11,ot=ct+1;f.push(Q,ot,lt,Q,ct,ot)}}if(!f.length)continue;let M=new Ot;M.setAttribute("position",Kt(new Float32Array(u),3)),M.setAttribute("nrm",Kt(new Float32Array(p),3)),M.setAttribute("ruv",Kt(new Float32Array(m),4)),M.setAttribute("rx",Kt(new Float32Array(g),2)),M.setIndex(f),this.add(M,e,1)}let n=this.pads=[{s:128,d:-2.4},{s:213,d:1.8},{s:446,d:2.6},{s:540,d:0,w:3.2},{s:556,d:0,w:3.2},{s:689,d:-2.2},{s:812,d:2.4}],s=[],a=[],o=[],l=[],c=[];for(let d of n){d.w=d.w||1.7,d.len=5.5;let u=s.length/3;for(let p=0;p<=6;p++){let m=d.s+p/6*d.len,g=ye(m),f=m-g,_=this.tr(g),v=this.tr(g+1);for(let x of[-1,1]){let M=d.d+x*d.w,S=Xt(_.y,v.y,f)-M*Math.tan(Xt(_.bank,v.bank,f))+.045;s.push(Xt(_.x,v.x,f)+_.tz*M,S,Xt(_.z,v.z,f)-_.tx*M),a.push(0,1,0),o.push(x,p/6,0,0),l.push(0,0)}if(p<6){let x=u+p*2;c.push(x,x+1,x+3,x,x+3,x+2)}}}let h=new Ot;h.setAttribute("position",Kt(new Float32Array(s),3)),h.setAttribute("nrm",Kt(new Float32Array(a),3)),h.setAttribute("ruv",Kt(new Float32Array(o),4)),h.setAttribute("rx",Kt(new Float32Array(l),2)),h.setIndex(c),this.add(h,this.cm.mat(wo,ud,{side:oe,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),2,!1).frustumCulled=!1}tiles(){let e=new Map,i=(l,c)=>ye(l/44)+","+ye(c/44),n=(l,c)=>{let h=i(l,c);return e.has(h)||e.set(h,{p:[],i:0,v:0,parts:[]}),e.get(h)};for(let l of this.meta.place){let c=this.lib[l[0]],h=n(l[1],l[3]);h.parts.push([c,l]),h.v+=c.p.length/3,h.i+=c.i.length}let s=this.lib.still,a=new Map;for(let l=0;l<s.i.length;l+=3){let c=s.i[l],h=s.i[l+1],d=s.i[l+2],u=(s.p[c*3]+s.p[h*3]+s.p[d*3])/3,p=(s.p[c*3+2]+s.p[h*3+2]+s.p[d*3+2])/3,m=i(u,p);n(u,p),a.has(m)||a.set(m,{m:new Map,i:[],v:[]});let g=a.get(m);for(let f of[c,h,d]){let _=g.m.get(f);_===void 0&&(_=g.v.length,g.m.set(f,_),g.v.push(f)),g.i.push(_)}}let o=0;this.tl=[];for(let[l,c]of e){let h=a.get(l),d=c.v+(h?h.v.length:0),u={p:new Float32Array(d*3),n:new Int8Array(d*4),c:new Uint8Array(d*4),m:new Uint8Array(d*4),h:new Int8Array(d*4)},p=0,m={big:[],small:[],hb:[],hs:[]};for(let[I,T]of c.parts){let U=I.p.length/3,F=Xe(T[4]),O=Ee(T[4]),V=T[5];for(let X=0;X<U;X++){let q=I.p[X*3]*V,Q=I.p[X*3+1]*V,lt=I.p[X*3+2]*V,ct=p+X;u.p[ct*3]=q*F+lt*O+T[1],u.p[ct*3+1]=Q+T[2],u.p[ct*3+2]=-q*O+lt*F+T[3];for(let $ of["n","h"]){let tt=I[$][X*4],et=I[$][X*4+2];u[$][ct*4]=tt*F+et*O,u[$][ct*4+1]=I[$][X*4+1],u[$][ct*4+2]=-tt*O+et*F}let ot=I.b[X];for(let $=0;$<3;$++)u.c[ct*4+$]=ot?I.c[X*4+$]*T[6+$]/255:I.c[X*4+$];u.c[ct*4+3]=I.c[X*4+3];for(let $=0;$<4;$++)u.m[ct*4+$]=I.m[X*4+$]}for(let X in m)for(let q of I[X])m[X].push(q+p);p+=U}if(h){h.v.forEach((I,T)=>{let U=p+T;for(let F=0;F<3;F++)u.p[U*3+F]=s.p[I*3+F];for(let F=0;F<4;F++)u.n[U*4+F]=s.n[I*4+F],u.c[U*4+F]=s.c[I*4+F],u.m[U*4+F]=s.m[I*4+F],u.h[U*4+F]=s.h[I*4+F]});for(let I=0;I<h.i.length;I+=3){let T=h.i[I],U=h.i[I+1],F=h.i[I+2];m.big.push(T+p,U+p,F+p),u.m[(T+p)*4+3]>16&&m.hb.push(T+p,U+p,F+p)}}let g=d>65535?Uint32Array:Uint16Array;u.i=new g([...m.big,...m.small]);let f=ji(u);f.computeBoundingSphere();let _=new Ot;for(let I of["position","nrm","col","prm","hull"])_.setAttribute(I,f.attributes[I]);_.setIndex(Kt(new g([...m.hb,...m.hs]),1)),_.boundingSphere=f.boundingSphere;let v=0,x=0;for(let[I,T]of c.parts){let U=this.lib[T[0]+"_lo"]||I;v+=U.p.length/3,x+=U.i.length}let M={p:new Float32Array(v*3),n:new Int8Array(v*4),c:new Uint8Array(v*4),m:new Uint8Array(v*4),i:v>65535?new Uint32Array(x):new Uint16Array(x)},S=0,b=0;for(let[I,T]of c.parts){let U=this.lib[T[0]+"_lo"]||I,F=U.p.length/3,O=Xe(T[4]),V=Ee(T[4]),X=T[5];for(let q=0;q<F;q++){let Q=U.p[q*3]*X,lt=U.p[q*3+1]*X,ct=U.p[q*3+2]*X,ot=S+q;M.p[ot*3]=Q*O+ct*V+T[1],M.p[ot*3+1]=lt+T[2],M.p[ot*3+2]=-Q*V+ct*O+T[3];let $=U.n[q*4],tt=U.n[q*4+2];M.n[ot*4]=$*O+tt*V,M.n[ot*4+1]=U.n[q*4+1],M.n[ot*4+2]=-$*V+tt*O;let et=U.b[q];for(let ht=0;ht<3;ht++)M.c[ot*4+ht]=et?U.c[q*4+ht]*T[6+ht]/255:U.c[q*4+ht];M.c[ot*4+3]=U.c[q*4+3];for(let ht=0;ht<4;ht++)M.m[ot*4+ht]=U.m[q*4+ht]}for(let q=0;q<U.i.length;q++)M.i[b+q]=U.i[q]+S;S+=F,b+=U.i.length}let y=this.add(f,this.mToon,0),E=null;if(x){let I=ji(M);I.computeBoundingSphere(),E=new zt(I,this.mToon),E.matrixAutoUpdate=!1,this.scene.add(E)}let A=null;if(h){let I=new Ot;for(let U of["position","nrm","col","prm"])I.setAttribute(U,f.attributes[U]);let T=d-h.v.length;I.setIndex(Kt(new g(h.i.map(U=>U+T)),1)),I.boundingSphere=f.boundingSphere,A=new zt(I,this.mToon),A.matrixAutoUpdate=!1,this.scene.add(A)}let R=new zt(_,this.mHull);R.matrixAutoUpdate=!1,R.renderOrder=1,this.scene.add(R),this.tl.push({me:y,lo:E,so:A,hu:R,g:f,hg:_,nb:m.big.length,na:u.i.length,hb:m.hb.length,ha:m.hb.length+m.hs.length}),o+=u.i.length/3}this.stat={tiles:e.size,tris:o}}grass(){let t=Xn(7),e=new Map,i=this.track,n=20,s=(p,m,g,f)=>{let _=ye(p/n)+","+ye(m/n);e.has(_)||e.set(_,[]),e.get(_).push([p,this.h(p,m)-.03,m,g,t()*6.28,f])},a=(p,m,g)=>{let f=this.G,_=mt(Math.round((p-f.X0)/f.CS),0,f.NX-1),v=mt(Math.round((m-f.Z0)/f.CS),0,f.NZ-1);return this.M[(v*f.NX+_)*4+g]/255};for(let p=280;p<i.N;p+=1){let m=p>700&&p<826,g=this.tr(p);if(!g.gap)for(let f=0;f<this.q.tufts;f++){let _=t()<.5?1:-1,v=2.5+Math.pow(t(),1.5)*15,x=_*(g.hw+v),M=g.x+g.tz*x+(t()-.5),S=g.z-g.tx*x+(t()-.5),b=this.h(M,S);if(b<(m?3.35:2.6)||As(this.h(M+1.5,S)-b,this.h(M,S+1.5)-b)/1.5>.55||a(M,S,1)>.35||a(M,S,2)>.4&&!m||a(M,S,0)*40<v*.55)continue;let E=Ee(M*.35)*Ee(S*.31),A=t()<(E>.25?.42:.05)?1+ye(t()*3):0;s(M,S,(.42+t()*.42)*(A?.95:1),A)}}let o=[],l=[],c=Xn(3);for(let p=0;p<6;p++){let m=p/6*6.28+c()*.6,g=.1+c()*.16,f=.085+c()*.03,_=.75+c()*.45,v=.22+c()*.2,x=Xe(m),M=Ee(m),S=o.length/3;o.push(x*g-M*f,0,M*g+x*f,x*g+M*f,0,M*g-x*f,x*(g+v*.4)+M*f*.8,_*.6,M*(g+v*.4)-x*f*.8,x*(g+v*.4)-M*f*.8,_*.6,M*(g+v*.4)+x*f*.8,x*(g+v),_,M*(g+v)),l.push(S,S+1,S+2,S,S+2,S+3,S+3,S+2,S+4)}let h=this.cm.mat(ld,cd,{side:oe});this.tufts=[];let d=0,u=Kt(new Float32Array(o),3);for(let[p,m]of e){let g=new hi;g.setAttribute("position",u),g.setIndex(l);let f=new Float32Array(m.length*4),_=new Float32Array(m.length*4),v=0,x=0,M=0;m.forEach((b,y)=>{f.set(b.slice(0,4),y*4),_.set([b[4],a(b[0],b[2],3)*.6+.12,b[5],0],y*4),v+=b[0],x+=b[1],M+=b[2]}),g.setAttribute("i0",new Oe(f,4)),g.setAttribute("i1",new Oe(_,4)),g.instanceCount=m.length,g.boundingSphere=new Fe(new D(v/m.length,x/m.length,M/m.length),18);let S=this.add(g,h,1,!1);this.tufts.push(S),d+=m.length}this.stat.tufts=d}dyn(){this.movers=[];for(let t of this.meta.dyn){let e=this.lib[t.k],i=e.geo||(e.geo=ji({...e,b:null})),s=t.lamp!==void 0?this.cm.mat(ui,"precision highp float; in vec3 vP; in vec3 vN; in vec4 vC; in vec4 vM; out vec4 o; uniform vec3 uC; void main(){ o=vec4(uC*(vN.y>.45?1.12:1.),1.); }",{uni:{uC:{value:new D(.36,.25,.36)}}}):this.mToon,a=new zt(i,s),o=new zt(i,this.mHull);for(let l of[a,o])l.position.set(t.x,t.y,t.z),l.rotation.order="YXZ",l.rotation.y=t.yaw,l.scale.setScalar(t.s||1),this.scene.add(l);o.renderOrder=1,this.movers.push({e:t,o:a,h:o,ph:t.x*.7+t.z})}}crowd(){let t=this.cm.mat(ui,Gn,{defs:{INST:1}}),e=this.cm.mat(ui,Wn,{defs:{INST:1,HULL:1},side:de});this.fans=[];let i={};for(let n of this.meta.crowd){let s=n[0]+(ye((n[1]+400)/70)+"_"+ye((n[3]+400)/70));(i[s]=i[s]||[]).push(n)}for(let n in i){let s=i[n],a=this.lib[s[0][0]],o=ji({...a,b:null}),l=new hi;for(let g of["position","nrm","prm","hull"])l.setAttribute(g,o.getAttribute(g));let c=new Float32Array(s.length*4),h=new Float32Array(s.length*4),d=new D;s.forEach((g,f)=>{c.set([g[1],g[2],g[3],g[5]],f*4),h.set([g[4],0,0,g[9]],f*4),d.add(new D(g[1],g[2],g[3]))}),l.setAttribute("col",o.getAttribute("col")),l.setIndex(o.getIndex()),l.setAttribute("i0",new Oe(c,4)),l.setAttribute("i1",new Oe(h,4));let u=new Float32Array(s.length*3);s.forEach((g,f)=>u.set([g[6]/255,g[7]/255,g[8]/255],f*3)),l.setAttribute("tint",new Oe(u,3)),l.instanceCount=s.length,l.boundingSphere=new Fe(d.multiplyScalar(1/s.length),45);let p=this.add(l,t,0,!1),m=this.add(l,e,1,!1);this.fans.push(p,m)}}signs(t){let e=this.meta.signs,i=t(1024,256),n=i.getContext("2d");this.signCanvas=i,n.clearRect(0,0,1024,256),n.fillStyle="#fff6e8",n.fillRect(0,0,1024,128),n.fillStyle="#ffd21f",n.fillRect(0,128,1024,128);let s=(m,g,f,_,v)=>{for(let x=0;x<_/v;x++)for(let M=0;M<f/v;M++)n.fillStyle=(M+x)%2?"#2a1626":"#fff6e8",n.fillRect(m+M*v,g+x*v,v,v)};s(0,0,128,128,32),s(896,0,128,128,32),n.textAlign="center",n.textBaseline="middle",n.font='92px "Lilita One"',n.lineJoin="round",n.fillStyle="#e8354a",n.fillText("LEMON COAST",512,68),n.fillStyle="#e8354a",n.font='88px "Lilita One"',n.fillText("MIND THE GAP",512,196);for(let m of[70,954])n.beginPath(),n.moveTo(m-34,222),n.lineTo(m+34,222),n.lineTo(m,160),n.closePath(),n.fillStyle="#2a1626",n.fill();let a=n.getImageData(0,0,1024,256).data,o=new Gi(new Uint8Array(a.buffer.slice(0)),1024,256);o.flipY=!1,o.generateMipmaps=!0,o.minFilter=Qe,o.magFilter=we,o.anisotropy=4,o.needsUpdate=!0;let l=[],c=[],h=[],d=[],u=[];for(let m of e){let g=[Xe(m.yaw),0,-Ee(m.yaw)],f=[Ee(m.yaw),0,Xe(m.yaw)],_=l.length/3;for(let[v,x]of[[-1,-1],[1,-1],[1,1],[-1,1]])l.push(m.x+g[0]*v*m.w/2+f[0]*.02,m.y+x*m.h/2,m.z+g[2]*v*m.w/2+f[2]*.02),c.push(...f),h.push((v+1)/2,(m.id+(1-x)/2)*.5,0,0),d.push(0,0);u.push(_,_+1,_+2,_,_+2,_+3)}let p=new Ot;p.setAttribute("position",Kt(new Float32Array(l),3)),p.setAttribute("nrm",Kt(new Float32Array(c),3)),p.setAttribute("ruv",Kt(new Float32Array(h),4)),p.setAttribute("rx",Kt(new Float32Array(d),2)),p.setIndex(u),this.add(p,this.cm.mat(wo,yd,{uni:{uTex:{value:o}}}),0,!1).frustumCulled=!1}setLamps(t){for(let e of this.movers)if(e.e.lamp!==void 0){let i=t>=0&&e.e.lamp<t,n=e.o.material.uniforms.uC.value;t===9?n.set(.35,.9,.35):i?n.set(1,.35,.28):n.set(.36,.25,.36)}}staticShadow(t){let e=this.cm,i=this.sc0=new on,n=e.sun,s=new D(-34,6,0);i.position.copy(s).addScaledVector(n,260),i.up.set(0,1,0),i.lookAt(s),i.updateMatrixWorld(),i.left=-176,i.right=176,i.top=127,i.bottom=-127,i.near=60,i.far=470;let a=new D,o=1e9,l=-1e9,c=1e9,h=-1e9;for(let d=0;d<this.H.length;d+=3){let u=this.H[d]/200;u<-.5||(a.set(this.G.X0+d%this.G.NX*this.G.CS,u,this.G.Z0+ye(d/this.G.NX)*this.G.CS).applyMatrix4(i.matrixWorldInverse),o=wr(o,a.x),l=un(l,a.x),c=wr(c,a.y),h=un(h,a.y))}i.left=o-3,i.right=l+3,i.bottom=c-3,i.top=h+12,i.updateProjectionMatrix();for(let d of this.tl)d.g.setDrawRange(0,d.nb);t.setRenderTarget(e.rt0),t.clear(),t.render(this.shadowScene,i),t.setRenderTarget(null),e.U.uShM0.value.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse)}update(t,e,i){for(let s of this.movers){let a=s.e;if(a.spin)s.o.rotation.z=s.h.rotation.z=e*a.spin;else if(a.bob){let o=a.bob===2?1.3:.16,l=a.bob===2?.35:1.1,c=a.y+Ee(e*l+s.ph)*o;s.o.position.y=s.h.position.y=c;let h=Ee(e*l*.8+s.ph*2)*(a.bob===2?.02:.06),d=Xe(e*l*.7+s.ph)*(a.bob===2?.015:.045);s.o.rotation.z=s.h.rotation.z=h,s.o.rotation.x=s.h.rotation.x=d}}this.clouds.rotation.y=e*.0022;let n=this.q.ink;for(let s of this.tl){let a=s.g.boundingSphere,o=a.center.distanceTo(i.position)-a.radius;s.hu.visible=o<n;let l=o<this.q.lod;s.me.visible=l,s.lo&&(s.lo.visible=!l),s.so&&(s.so.visible=!l);let c=o<this.q.detail;s.g.setDrawRange(0,c?s.na:s.nb),s.hg.setDrawRange(0,c?s.ha:s.hb)}for(let s of this.tufts){let a=s.geometry.boundingSphere;s.visible=a.center.distanceTo(i.position)-a.radius<this.q.grass}}};var{sin:pe,cos:rm,abs:Ro,exp:am,PI:om,min:yx,max:Mx}=Math,Po=()=>new Rt,Co=Po(),Sx=Po(),Td=new Ke(0,0,0,"YXZ"),lm=new D,pn={chassis:0,torso:1,head:2,earL:3,earR:4,tail:5,wh:10,steer:14,sc0:15,sc1:16,eyes:17,hands:18},qe=(r,t,e,i,n,s,a=1,o=1,l=1,c=0,h=0,d=0)=>{Td.set(i,n,s),Co.makeRotationFromEuler(Td),(a!==1||o!==1||l!==1)&&Co.scale(lm.set(a,o,l));let u=Co.elements;return u[12]=e[0]+c-(u[0]*e[0]+u[4]*e[1]+u[8]*e[2]),u[13]=e[1]+h-(u[1]*e[0]+u[5]*e[1]+u[9]*e[2]),u[14]=e[2]+d-(u[2]*e[0]+u[6]*e[1]+u[10]*e[2]),r.multiplyMatrices(t,Co)},kc=class{constructor(t,e,i=0){this.k=t,this.d=e,this.x=i,this.v=0}step(t,e){let i=e>.02?2:1;e/=i;for(let n=0;n<i;n++)this.v+=((t-this.x)*this.k-this.v*this.d)*e,this.x+=this.v*e;return this.x}kick(t){this.v+=t}},qn=["maple","penguin","frog","hippo","cheetah","rabbit"],wd={maple:"#12b3b0",penguin:"#e5383f",frog:"#ff5fa2",hippo:"#7a4fe0",cheetah:"#2f6bff",rabbit:"#ffc21f"},Io=class{constructor(t,e,i,n,s,a){this.key=n;let o=i.racers[n];this.name=o.name,this.piv=o.piv,this.W=i.wheels;let l=this.gh=ji(Ao(e,o,!0));this.gl=ji(Ao(e,o.lo,!0)),this.b=Array.from({length:20},Po),this.flash=new Jt(1,1,1,0);let c={uB:{value:this.b},uFlash:{value:this.flash}};this.mesh=new zt(l,t.mat(ui,Gn,{defs:{SKINNED:1},uni:c})),this.hull=new zt(l,t.mat(ui,Wn,{defs:{SKINNED:1,HULL:1},uni:c,side:de})),this.cast=new zt(this.gl,t.mat(bo,To,{defs:{SKINNED:1},uni:c,side:oe,colorWrite:!1}));for(let d of[this.mesh,this.hull,this.cast])d.frustumCulled=!1,d.matrixAutoUpdate=!1;this.hull.renderOrder=1,s.add(this.mesh,this.hull),a.add(this.cast);let h=(d,u)=>new kc(d,u);this.s={dy:h(130,9),y:h(210,15),pitch:h(150,13),roll:h(150,10),tq:h(120,13),hy:h(70,12),hz:h(90,12),ear:h(150,9),earz:h(150,9),sq:h(420,22),jump:h(160,12)},this.tl=Array.from({length:5},(d,u)=>({y:h(95-u*13,8.5-u*.9),p:h(95-u*13,8.5-u*.9)})),this.sc=[h(110,8),h(70,6)],this.spin=0,this.blink=2,this.t=Math.random()*9,this.base=Po(),this.wp=Array.from({length:4},()=>new D),this.pipe=[new D,new D],this.up=new D(0,1,0)}pose(t,e){let i=this.s,n=this.piv;this.t+=e;let s=this.t,a=t.speed,o=mt(a/25),l=t.yaw+i.dy.step(t.drift*.26,e),c=[pe(l),0,rm(l)],h=[t.nx,t.ny,t.nz],d=c[0]*h[0]+c[1]*h[1]+c[2]*h[2],u=[c[0]-h[0]*d,c[1]-h[1]*d,c[2]-h[2]*d],p=Math.hypot(...u);u=u.map(tt=>tt/p);let m=[h[1]*u[2]-h[2]*u[1],h[2]*u[0]-h[0]*u[2],h[0]*u[1]-h[1]*u[0]],g=this.base;g.set(m[0],h[0],u[0],t.x,m[1],h[1],u[1],t.y,m[2],h[2],u[2],t.z,0,0,0,1);let f=(o*(pe(s*47)*.006+pe(s*31+1)*.005)+(t.rev||0)*pe(s*71)*.016+(t.charge||0)*pe(s*83)*.007)*(t.air?0:1),_=i.y.step(t.air?.06:0,e),v=i.sq.step(0,e),x=i.pitch.step(mt(-t.acc*.0052,-.1,.09)+(t.boost?-.055:0)+(t.air?mt(-t.vy*.052-.05,-.27,.22):0)-(t.squat||0)*.2,e),M=i.roll.step(mt(t.lat*.0058,-.14,.14)+t.drift*.135,e),S=qe(this.b[0],g,[0,.25,0],x,0,M+pe(s*23)*.004*o,1-v*.5,1+v,1-v*.4,0,_+f,0);this.spin+=a*e;let b=this.W,y=mt(t.steer*.42-t.drift*.62,-.62,.62);for(let tt=0;tt<4;tt++){let et=tt<2,ht=tt%2?-1:1,vt=et?b.FR:b.RR,C=[ht*(et?b.FX:b.RX),vt,et?b.FZ:b.RZ],P=t.air?-.09:-ht*M*.12+_*.35,G=!et&&t.drift*ht>0?.05*Ro(t.drift):0;qe(this.b[pn.wh+tt],g,C,this.spin/vt%(2*om),et?y:0,0,1,1,1,0,P+G,0)}let E=i.hy.step(t.steer*.4+t.drift*.62+(t.look||0),e),A=i.tq.step(t.steer*.22+t.drift*.36,e),R=i.hz.step(-t.steer*.16-t.drift*.2,e),I=(1-o)*pe(s*3.1)*.03,T=i.jump.step(t.air?.1:0,e)+(t.cheer?Ro(pe(s*7))*.13:0),U=qe(this.b[1],S,n.torso,-x*.8+(t.air?-.12:0)+I*.4+(t.boost?-.09:0),A*.55,-A*1.15,1,1+v*.6+I*.6,1,0,T,0),F=qe(this.b[2],U,n.head,(t.boost?.1:.02)-(t.squat||0)*.34-(t.cheer?.16+Ro(pe(s*7))*.1:0)+pe(s*2.2)*.02,E,R-A*.3+(t.cheer?pe(s*7)*.14:0),1+v*-.3,1+v*.5,1-v*.3,0,f*1.6,0);this.blink-=e,this.blink<-.13&&(this.blink=1.6+Math.random()*3.2),qe(this.b[pn.eyes],F,n.eyes,0,0,0,1,this.blink<0?.12:1,1);let O=i.ear.step(-o*.4-(t.boost?.28:0)-i.y.v*.22-(t.air?.12:0)+pe(s*13)*.03*o,e),V=i.earz.step(t.lat*.004-E*.1,e);qe(this.b[3],F,n.ears[0],O,0,V-.02+(pe(s*1.7)>.985?.2:0)),qe(this.b[4],F,n.ears[1],O,0,V+.02),qe(this.b[pn.steer],S,n.steer,0,0,t.steer*.9-t.drift*.7);{let tt=this.hand=(this.hand||0)+((t.cheer||t.fly&&t.air?1:0)-(this.hand||0))*(1-am(-e*9)),et=this.b[pn.hands];if(tt<.01)et.copy(this.b[pn.steer]),this.b[19].copy(et);else{let ht=t.cheer?pe(s*14)*.16:0,vt=tt*tt*(3-2*tt);qe(et,U,[.15,n.steer[1],.28],-.7*vt,0,-.35*vt+ht,1,1,1,.5*vt,(.6+ht*.4)*vt,-.26*vt),qe(this.b[19],U,[-.15,n.steer[1],.28],-.7*vt,0,.35*vt+ht,1,1,1,-.5*vt,(.6-ht*.4)*vt,-.26*vt)}}let X=S;for(let tt=0;tt<5;tt++){let et=pe(s*((t.cheer?11:4.2)+o*5)-tt*.95)*(t.cheer?.16:.05+.05*o)*(tt+1)*.5,ht=this.tl[tt].y.step(mt(-t.lat*.0066-t.drift*.24,-.46,.46)+et*1.5,e),vt=this.tl[tt].p.step(mt(-i.y.v*.16-t.vy*.026,-.42,.42)-o*.07-(t.boost?.07:0)+et*.8,e);X=qe(this.b[pn.tail+tt],X,n.tail[tt],vt,ht,0)}let q=this.sc[0].step(-t.lat*.01-t.drift*.2,e),Q=this.sc[1].step(-t.lat*.012-t.drift*.2,e),lt=qe(this.b[pn.sc0],U,n.scarf,(1-o)*-.95+pe(s*11)*.12*o+.02+(t.boost?.16:0)+mt(-t.vy*.05,-.2,.35)*(t.air?1:0),q+pe(s*8.3)*.12*o,pe(s*9)*.2*o);qe(this.b[pn.sc1],lt,n.scarf2,(1-o)*-.25+pe(s*11-1.4)*.3*o,Q+pe(s*8.3-1.2)*.22*o,pe(s*9-1)*.2*o);let ct=g.elements,ot=(tt,et,ht,vt,C=ct)=>tt.set(C[0]*et+C[4]*ht+C[8]*vt+C[12],C[1]*et+C[5]*ht+C[9]*vt+C[13],C[2]*et+C[6]*ht+C[10]*vt+C[14]);ot(this.wp[0],b.FX,0,b.FZ),ot(this.wp[1],-b.FX,0,b.FZ),ot(this.wp[2],b.RX,0,b.RZ),ot(this.wp[3],-b.RX,0,b.RZ);let $=S.elements;ot(this.pipe[0],.27,.8,-1.14,$),ot(this.pipe[1],-.27,.8,-1.14,$)}lod(t){let e=t?this.gh:this.gl;this.mesh.geometry!==e&&(this.mesh.geometry=this.hull.geometry=e)}land(t){this.s.sq.x=-.09,this.s.y.kick(-mt(t*.2,.3,2.4)),this.s.sq.kick(-mt(t*.95,1.2,8.2)),this.s.pitch.kick(mt(t*.1,0,1.1))}bump(t){this.s.roll.kick(t),this.s.sq.kick(-Ro(t)*.5)}};var{sin:Do,cos:Hc,abs:fe,min:Le,max:fn,hypot:Ed,exp:Vc,floor:Gc,sign:Rs,atan2:Cs,PI:Lo,sqrt:cm,tan:Ad}=Math,Xc=r=>{for(;r>Lo;)r-=2*Lo;for(;r<-Lo;)r+=2*Lo;return r},Ti={top:25,boost:[1.25,1.3,1.35],time:[1,1.55,2.1],tier:[.48,1.05,1.75],grav:21,kr:.82},Uo=class{constructor(t){Object.assign(this,t);let e=this.N;this.line=new Float32Array(e);let i=this.line,n=o=>this.a[o*10+5]-2,s=o=>(o=(o+e)%e,this.a[o*10]+this.a[o*10+4]*i[o]),a=o=>(o=(o+e)%e,this.a[o*10+2]-this.a[o*10+3]*i[o]);for(let o of[24,12,6,3])for(let l=0;l<160;l++)for(let c=0;c<e;c++){let h=(s(c-o)+s(c+o))/2-s(c),d=(a(c-o)+a(c+o))/2-a(c),u=h*this.a[c*10+4]-d*this.a[c*10+3];i[c]=mt(i[c]+u*.5,-n(c),n(c))}this.vmax=new Float32Array(e);for(let o=0;o<e;o++){let l=[s(o-5),a(o-5)],c=[s(o),a(o)],h=[s(o+5),a(o+5)],d=Xc(Cs(h[0]-c[0],h[1]-c[1])-Cs(c[0]-l[0],c[1]-l[1]));this.vmax[o]=Le(60,1.75/(fe(d)/(5*this.ds)+.001))}}g(t,e){return this.a[(t%this.N+this.N)%this.N*10+e]}find(t,e,i,n){let s=1e9,a=i;for(let x=-7;x<=9;x++){let M=((i+x)%this.N+this.N)%this.N,S=this.a[M*10]-t,b=this.a[M*10+2]-e,y=S*S+b*b;y<s&&(s=y,a=M)}let o=a*10,l=this.a,c=(t-l[o])*l[o+3]+(e-l[o+2])*l[o+4],h=a;c<0&&(h=(a-1+this.N)%this.N,c+=this.ds);let d=mt(c/this.ds),u=x=>Xt(l[h*10+x],this.g(h+1,x),d);n.i=a,n.i0=h,n.f=d,n.s=(h+d)*this.ds;let p=u(0),m=u(2);n.tx=u(3),n.tz=u(4),n.d=(t-p)*n.tz-(e-m)*n.tx,n.bank=u(7);let g=Ad(n.bank);n.y=u(1)-n.d*g,n.hw=u(5),n.k=u(6),n.gap=l[h*10+9]&&this.g(h+1,9)?1:0;let f=(this.g(h+2,1)-this.g(h-1,1))/(3*this.ds),_=[n.tz*g-n.tx*f,1,-n.tx*g-n.tz*f],v=Ed(..._);return n.nx=_[0]/v,n.ny=1/v,n.nz=_[2]/v,n}},Wc=class{constructor(t,e,i){this.T=t,this.key=e,this.idx=i,this.r={},this.in={steer:0,drift:!1,fizz:!1,go:1},this.m={top:1,turn:1,acc:1,mass:1},this.ev=[],this.reset(0,0)}reset(t,e){let i=this.T,n=(Gc(t/i.ds)%i.N+i.N)%i.N,s=i.g(n,0)+i.g(n,4)*e,a=i.g(n,2)-i.g(n,3)*e;return this.x=s,this.z=a,i.find(s,a,n,this.r),this.y=this.r.y,this.h=Cs(this.r.tx,this.r.tz),this.vx=this.vz=this.vy=0,this.spd=0,this.steer=0,this.dr=0,this.dDir=0,this.ch=0,this.tier=0,this.hop=0,this.boost=0,this.bMul=1,this.air=!1,this.airT=0,this.lat=0,this.acc=0,this.lap=0,this.prevS=this.r.s,this.dist=t<0?t:t-i.L,this.lemons=0,this.fizz=0,this.done=!1,this.fallT=0,this.padCd=0,this.nx=this.r.nx,this.ny=this.r.ny,this.nz=this.r.nz,this.wall=0,this.finT=0,this.draft=0,this.stun=0,this}doBoost(t,e){this.boost=Le(2.6,fn(this.boost,0)*.6+Ti.time[t]),this.bMul=fn(this.boost>0?this.bMul:1,Ti.boost[t]),this.bT=t,this.ev.push(["boost",t,e])}step(t,e){let i=this.T,n=this.in,s=this.m,a=Do(this.h),o=Hc(this.h),l=this.vx*a+this.vz*o,c=this.vx*o-this.vz*a,h=l;this.steer+=mt(n.steer-this.steer,-t*8.5,t*8.5);let d=this.steer;if(this.fallT>0){if(this.fallT-=t,this.vy-=Ti.grav*t*.3,this.y=fn(this.y+this.vy*t,-2.2),this.fallT<=0){let M=(i.g1+7)*i.ds,S=this.lap,b=this.dist;this.reset(M,0),this.lap=S,this.dist=b+(M-(b%i.L+i.L)%i.L),this.vx=this.r.tx*17,this.vz=this.r.tz*17,this.y+=1.2,this.air=!0,this.stun=1,this.ev.push(["back"])}return}if(!e){if(n.drift&&!this.dDir&&!this.air&&l>11&&fe(d)>.22&&(this.dDir=Rs(d),this.ch=0,this.tier=0,this.hop=.16,this.ev.push(["hop"])),this.dDir){let F=d*this.dDir;this.air||(this.ch+=t*(F>.25?1.25:F>-.3?.85:.5));let O=0;for(let V=0;V<3;V++)this.ch>Ti.tier[V]&&(O=V+1);if(O>this.tier&&(this.tier=O,this.ev.push(["tier",O])),!n.drift||l<8){let V=this.tier;this.dDir=0,this.ch=0,this.tier=0,V&&l>=8&&this.doBoost(V-1,"drift")}}this.dr+=(this.dDir-this.dr)*(1-Vc(-t*(this.dDir?7:6))),n.fizz&&this.lemons>=5&&!this.air&&(this.lemons-=5,this.doBoost(2,"fizz"),n.fizz=!1);let M=Ti.top*s.top*(1+Le(10,this.lemons)*.003)*(this.draft>.6?1.035:1);this.boost>0?(this.boost-=t,M*=this.bMul,this.boost<=0&&(this.bMul=1)):this.bMul=1;let S=l/M,b=S<1?this.boost>0?34:s.acc*Xt(21,5.2,mt(Math.pow(S,1.4))):-7.5*(S-1)*8;n.go||(b=-Le(14,l*3+.5)),this.air&&(b*=.3),this.stun>0&&(this.stun-=t),l+=b*t,l>M&&S<1&&(l=M);let y=this.dDir?.25:d*d*7;l-=y*t*mt(l/25)*1.4;let E=mt(l/9),A;if(fe(this.dr)>.05&&this.dDir){let F=d*this.dDir;A=this.dDir*Xt(.42,1.72,F*.5+.5)}else A=d*Xt(2.5,1.24,mt(l/25))*s.turn;A*=E*(this.air?.35:1),this.yr=A,this.h+=A*t,a=Do(this.h),o=Hc(this.h);let R=this.air?.4:Xt(10.5,4.6,fe(this.dr)),I=(this.vx*o-this.vz*a)*Vc(-R*t),T=this.vx*a+this.vz*o,U=fe(c)>.1?cm(fn(0,T*T+(c*c-I*I)*.7))-T:0;l=l+(T-h)+fn(0,U)*.6,c=I,this.vx=a*l+o*c,this.vz=o*l-a*c}this.acc+=((l-h)/t-this.acc)*Le(1,t*10),this.lat+=(this.vx*0+(this.yr||0)*l-this.lat)*Le(1,t*9),this.x+=this.vx*t,this.z+=this.vz*t;let u=i.find(this.x,this.z,this.r.i,this.r),p=u.s-this.prevS;p<-i.L/2&&(p+=i.L),p>i.L/2&&(p-=i.L),this.prevS=u.s,this.dist+=p;let m=Gc(this.dist/i.L)+1;m>this.lap&&(this.lap=m,this.ev.push(["lap",m]));let g=u.gap,f=g?-9:u.y;if(this.air)if(this.airT+=t,this.vy-=Ti.grav*t,this.y+=this.vy*t,!g&&this.y<=f)if(this.y<f-1.6)this.fall();else{let M=-this.vy+(this.gy||0);this.air=!1,this.y=f,this.ev.push(["land",fn(0,M),this.airT]),this.airT>.55&&this.doBoost(0,"land"),this.airT=0,this.vy=0}else this.y<.1&&g&&this.fall();else{let M=(f-this.y)/t,S=this.y+(this.gy||0)*t;g||S-f>.16?(this.air=!0,this.airT=0,this.vy=mt(this.gy||0,-4,9),g&&(this.vy=fn(this.vy,3.4),this.ev.push(["jump"])),this.y+=this.vy*t):(this.gy=Xt(this.gy||0,mt(M,-12,12),Le(1,t*22)),this.y=f)}this.hop>0&&(this.hop-=t);let _=Le(1,t*(this.air?2.5:14)),v=this.air?[0,1,0]:[u.nx,u.ny,u.nz];this.nx=Xt(this.nx,v[0],_),this.ny=Xt(this.ny,v[1],_),this.nz=Xt(this.nz,v[2],_);let x=u.hw+1.75-Ti.kr;if(this.wall=0,fe(u.d)>x&&!g){let M=Rs(u.d),S=-M*u.tz,b=M*u.tx,y=this.vx*S+this.vz*b,E=fe(u.d)-x;if(this.x+=S*E,this.z+=b*E,y<0){let A=-y;this.vx-=S*y*1.28,this.vz-=b*y*1.28;let R=1-mt(A*.028,0,.42);this.vx*=R,this.vz*=R,this.wall=A;let I=Cs(u.tx,u.tz),T=Xc(I-this.h);this.h+=mt(T,-.5,.5)*Le(1,.1+A*.05),A>3.2?(this.ev.push(["hit",A,M]),A>7&&(this.dDir=0,this.ch=0,this.tier=0)):this.ev.push(["scrape",A,M])}}this.spd=l,this.padCd-=t}fall(){this.fallT=1,this.vx*=.2,this.vz*=.2,this.vy=Le(this.vy,-3),this.ev.push(["splash"])}},No=class{constructor(t,e,i){this.k=t,this.r=Xn(e*7919+13),this.o={skill:1,lane:0,wob:.5,drift:1,...i},this.t=this.r()*10,this.err=0,this.errT=4+this.r()*8,this.lane=this.o.lane,this.hold=0}step(t,e){let i=this.k,n=i.T,s=i.r,a=this.o;this.t+=t;let o=fn(6,i.spd);{let b=e.player,y=i.dist-b.dist;if(i!==b&&(y>1.5&&y<16||y<-1&&y>-9)&&!b.done){let E=s.d-b.r.d,A=y<0?3.3:2.6,R=fe(E)<A-.3?(E>=0?1:-1)*(A-fe(E)):0;this.shy=Xt(this.shy||0,R*1.3,Le(1,t*1.6))}else this.shy=Xt(this.shy||0,0,Le(1,t))}(this.errT-=t)<0&&(this.errT=9+this.r()*10,this.err=(this.r()-.5)*2.4),this.err*=Vc(-t*.8);let l=0;for(let b of e.karts){if(b===i)continue;let y=b.dist-i.dist;if(y>.3&&y<9){let E=b.r.d-s.d;fe(E)<2.1&&(l+=(E>0?-1:1)*(1-y/9)*2.6)}}this.av=Xt(this.av||0,l,Le(1,t*4));let c=4.5+o*.42,h=s.i+Math.round(c/n.ds),d=(h%n.N+n.N)%n.N,u=n.g(h,5)-1.5,p=mt(n.line[d]*.86+this.lane*(1-Le(1,fe(n.g(h,6))*14))+Do(this.t*.5+a.lane)*a.wob+this.err+this.av+(this.shy||0),-u,u);h>n.g0-26&&h<n.g1+6&&(p*=.35),this.want!==void 0&&(p=mt(this.want,-u,u));let m=n.g(h,0)+n.g(h,4)*p,g=n.g(h,2)-n.g(h,3)*p,f=Cs(i.vx,i.vz),_=i.dDir?Xt(i.h,f,.55):i.h,v=Xc(Cs(m-i.x,g-i.z)-_),x=mt(v*(i.dDir?3.4:3),-1,1),M=0;for(let b of[6,12,20])M+=n.g(s.i+b,6)/3;let S=n.g(s.i+4,6);if(!i.dDir)a.drift&&fe(M)>.03&&fe(S)>.018&&i.spd>16&&Rs(M)===Rs(v||M)&&!i.air?(i.in.drift=!0,fe(x)<.3&&(x=Rs(M)*.5)):i.in.drift=!1;else{let b=fe(n.g(s.i+9,6))<.016||Rs(M)!==i.dDir,y=s.d*i.dDir>s.hw-2.4||s.d*i.dDir<-(s.hw-1.6);b&&(i.tier>0||fe(M)<.012)||y||i.tier>=a.drift+1||i.tier>=a.drift&&b?i.in.drift=!1:i.in.drift=!0}i.in.steer=x,i.in.go=1,i.in.fizz=i.lemons>=5&&fe(M)<.012&&this.t%3<.1}},hm=-3.2,Fo=class{constructor(t,e,i={}){this.T=t,this.laps=i.laps||2,this.karts=e.map((l,c)=>new Wc(t,l,c)),this.player=this.karts[0];let n={maple:[1,1,1,1],penguin:[1.005,.98,.98,.95],frog:[.99,1.05,1.05,.9],hippo:[1,.95,.95,1.5],cheetah:[1.015,.95,1,1],rabbit:[.995,1.04,1.06,.85]};for(let l of this.karts){let c=n[l.key];l.m={top:c[0],turn:c[1],acc:c[2],mass:c[3]}}this.auto=new No(this.player,1,{lane:0,wob:.2,drift:2});let s=[2.4,-2.2,1.2,-3,.2],a=[.968,.938,.95,.91,.926];this.drv=this.karts.slice(1).map((l,c)=>new No(l,c+3,{lane:s[c],wob:.55,drift:c%2?1:2})),this.base=a,this.lem=[];let o=(l,c,h,d=0,u=3.4)=>{for(let p=0;p<h;p++)this.lem.push({s:l+p*u,d:c+d*p,t:0})};o(36,3,5),o(84,-3.4,5),o(150,2.4,6,.35),o(236,-2.4,5,.8),o(272,2.6,4),o(322,3,7,.15),o(392,3.4,5,-.3),o(470,-2,5,-.35),o(516,2.2,4),o(612,-2.6,5,.4),o(655,1.5,4),o(716,2.6,6,.35),o(764,3.4,4),o(800,-2.6,5);for(let l of this.lem){let c=Gc(l.s/t.ds),h=l.s/t.ds-c,d=u=>Xt(t.g(c,u),t.g(c+1,u),h);l.x=d(0)+d(4)*l.d,l.z=d(2)-d(3)*l.d,l.y=d(1)-l.d*Ad(d(7))+.75}this.grid()}grid(){let t=[3,0,1,2,4,5];this.karts.forEach((e,i)=>{let n=t[i],s=-5.5-n*3.1;e.reset(s,(n%2?-1:1)*2.6),e.dist=s,e.lap=0,e.prevS=(s%this.T.L+this.T.L)%this.T.L,e.done=!1,e.place=n+1,e.lemons=0}),this.t=-99,this.state="grid",this.over=0;for(let e of this.lem)e.t=0;this.finish=[]}start(){this.state="count",this.t=-3.6}step(t,e,i){this.t+=t;let n=this.state==="run"||this.state==="done";if(this.state==="count"&&this.t>=0){this.state="run";for(let o of this.karts)o.ev.push(["go"]),o!==this.player&&(o.boost=0);this.player.in.pre&&this.player.doBoost(this.player.in.pre>1?1:0,"start")}let s=this.player;for(let o=0;o<this.drv.length;o++){let l=this.karts[o+1];this.drv[o].step(t,this);let c=s.dist-l.dist,h=this.laps*this.T.L-s.dist,d=this.base[o],u=mt(1-this.t/9);d+=u*.035;let p=h<this.T.L*.35?.35:1;d+=mt(c*.0011,-.07,.055)*p,l.m.top=d,n||(l.in.drift=!1)}(i||s.done)&&this.auto.step(t,this),s.done?(this.auto.want=hm,this.t-s.finT>.35&&(s.in.go=0,s.in.drift=!1,s.boost=Le(s.boost,.01))):this.auto.want=void 0;for(let o of this.karts)o.step(t,!n),n||(o.spd=0);n&&this.contact(t);for(let o of this.karts)if(!(o.fallT>0)){if(o.padCd<=0&&!o.air)for(let l of e){let c=o.r.s/this.T.ds-l.s;if(c>-.6&&c<l.len/this.T.ds&&fe(o.r.d-l.d)<l.w+.4){o.padCd=.7,o.doBoost(1,"pad");break}}for(let l of this.lem){if(l.t>0)continue;let c=l.x-o.x,h=l.z-o.z;c*c+h*h<2.1&&fe(l.y-o.y-.6)<1.8&&(l.t=o===s?9:4,o.lemons<15&&o.lemons++,o.ev.push(["lemon",l]))}}for(let o of this.lem)o.t>0&&(o.t-=t);let a=[...this.karts].sort((o,l)=>(l.done?1e6-l.finT:l.dist)-(o.done?1e6-o.finT:o.dist));if(a.forEach((o,l)=>o.place=l+1),this.order=a,n)for(let o of this.karts)!o.done&&o.dist>=this.laps*this.T.L&&(o.done=!0,o.finT=this.t,this.finish.push(o),o.ev.push(["finish",this.finish.length]),o===s&&(this.state="done"))}contact(t){let e=this.karts;for(let i=0;i<e.length;i++)for(let n=i+1;n<e.length;n++){let s=e[i],a=e[n];if(s.fallT>0||a.fallT>0||fe(s.y-a.y)>1.4)continue;let o=a.x-s.x,l=a.z-s.z,c=Ed(o,l);if(c<1.62&&c>.001){let h=o/c,d=l/c,u=1.62-c,p=a.m.mass/(s.m.mass+a.m.mass),m=1-p;s.x-=h*u*p,s.z-=d*u*p,a.x+=h*u*m,a.z+=d*u*m;let g=(a.vx-s.vx)*h+(a.vz-s.vz)*d;if(g<0){let f=-g*1.35+1.2;s.vx-=h*f*p,s.vz-=d*f*p,a.vx+=h*f*m,a.vz+=d*f*m;let _=h*Hc(s.h)-d*Do(s.h);s.ev.push(["bump",-g,_,a]),a.ev.push(["bump",-g,-_,s])}}}for(let i of e){let n=0;for(let s of e){if(s===i)continue;let a=s.dist-i.dist;a>2&&a<10&&fe(s.r.d-i.r.d)<1.6&&(n=1)}i.draft=mt(i.draft+(n?t*1.1:-t*1.6),0,1)}}};var{sin:Oo,cos:Er,random:he,PI:um,max:Ix,min:dm,floor:pm,exp:fm,hypot:mm}=Math,Rd=r=>{let t=new Ft(r);return[t.r,t.g,t.b]},Ps=["#ffe9b8","#39b8ff","#ff9a1f","#ff4fa8"].map(Rd),Bo=class{constructor(t,e,i){this.n=i,this.p=Array.from({length:i},()=>({l:0})),this.i=0;let n=new hi;n.setAttribute("position",new te(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),n.setIndex([0,1,2,0,2,3]);let s=_=>{let v=new Oe(new Float32Array(i*4),4);return v.setUsage(hn),n.setAttribute(_,v),v};this.a=s("i0"),this.b=s("i1"),this.c=s("i2"),this.g=n,this.m=new zt(n,t.mat(gd,vd,{transparent:!0,depthWrite:!1})),this.m.frustumCulled=!1,this.m.renderOrder=20,e.add(this.m),this.SN=90,this.SK=12;let a=this.SN*this.SK;this.sp=new Float32Array(a*6),this.sa=new Float32Array(a*2);let o=[];for(let _=0;_<this.SK;_++)for(let v=0;v<this.SN;v++){let x=(_*this.SN+v)*2,M=(_*this.SN+(v+1)%this.SN)*2;o.push(x,x+1,M+1,x,M+1,M)}let l=new Ot;this.spa=new te(this.sp,3),this.saa=new te(this.sa,1),l.setAttribute("position",this.spa),l.setAttribute("al",this.saa),l.setIndex(o),this.sm=new zt(l,t.mat(_d,xd,{transparent:!0,depthWrite:!1,side:oe})),this.sm.frustumCulled=!1,this.sm.renderOrder=5,e.add(this.sm),this.sh=Array.from({length:this.SK},()=>({i:0,on:!1,x:0,z:0}));let c=[],h=[],d=[],u=10,p=[[0,.62],[.12,1],[.3,1.22],[.52,1.02],[.74,.58],[.9,.24]],m=(_,v,x,M)=>{let S=c.length/3,b=p.length;for(let[y,E]of p)for(let A=0;A<u;A++){let R=A/u*2*um;c.push(Er(R)*_*E,Oo(R)*_*E,M+v*y),h.push(...x)}c.push(0,0,M+v),h.push(...x);for(let y=0;y<b;y++)for(let E=0;E<u;E++){let A=S+y*u+E,R=S+y*u+(E+1)%u;y<b-1?d.push(A,R,R+u,A,R+u,A+u):d.push(A,R,S+b*u)}};m(.15,1.02,[3,3,3],-.04),m(.122,.95,[1,1,1],0),m(.088,.6,[2,2,2],-.02);let g=new hi;g.setAttribute("position",new te(new Float32Array(c),3)),g.setAttribute("color",new te(new Float32Array(h),3)),g.setIndex(d),this.FN=110;let f=_=>{let v=new Oe(new Float32Array(this.FN*4),4);return v.setUsage(hn),g.setAttribute(_,v),v};this.f0=f("i0"),this.f1=f("i1"),this.f2=f("i2"),this.fg=g,this.fc=0,this.fm=new zt(g,t.mat("precision highp float; uniform mat4 projectionMatrix, viewMatrix; in vec3 position; in vec3 color; in vec4 i0; in vec4 i1; in vec4 i2; out vec3 vC; void main(){ vec3 z=normalize(i1.xyz); { vec3 fw=-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]); float pr=dot(z,fw); z=normalize(z-fw*pr*.22+vec3(0.,.05*abs(pr),0.)); } vec3 x=normalize(cross(vec3(0.,1.,0.),z)), y=cross(z,x); vec3 p=i0.xyz+(x*position.x+y*position.y)*i0.w+z*position.z*i1.w; vC=color.r>2.5?i2.rgb*.30+vec3(.10,.02,.12):color.r>1.5?mix(i2.rgb,vec3(1.,1.,.92),.86):i2.rgb; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); if(color.r>2.5) gl_Position.z+=.004*gl_Position.w; else if(color.r>1.5) gl_Position.z-=.004*gl_Position.w; }","precision highp float; in vec3 vC; out vec4 o; void main(){ o=vec4(vC,1.); }",{side:oe})),this.fm.frustumCulled=!1,this.fm.renderOrder=6,e.add(this.fm)}add(t){let e=this.p[this.i];this.i=(this.i+1)%this.n,Object.assign(e,{x:0,y:0,z:0,vx:0,vy:0,vz:0,g:0,drag:0,s:.3,s1:0,l:1,L:1,c:[1,1,1],sh:0,r:0,vr:0,st:0,a:1},t),e.L=e.l}puff(t,e,i,n,s,a,o,l,c){this.add({x:t,y:e,z:i,vx:n,vy:s,vz:a,s:o,s1:o*1.9,l,c,sh:0,drag:2.4,r:(he()-.5)*1.2,vr:(he()-.5)*1.2})}star(t,e,i,n,s,a,o,l,c,h=9){this.add({x:t,y:e,z:i,vx:n,vy:s,vz:a,s:o,s1:0,l,c,sh:1,g:h,drag:.6,r:he()*6,vr:(he()-.5)*8})}glow(t,e,i,n,s,a,o,l=0,c=0){this.add({x:t,y:e,z:i,vx:l,vz:c,s:n,s1:n*1.1,l:s,c:a,a:o,sh:5})}ring(t,e,i,n,s,a,o=0,l=0){this.add({x:t,y:e,z:i,vx:o,vz:l,s:n,s1:n*1.5,l:s,c:a,sh:3})}burst(t,e,i,n,s,a=5,o=.22,l=0,c=0){for(let h=0;h<n;h++){let d=he()*6.28,u=he()*1.4;this.star(t,e,i,l+Er(d)*Er(u)*a*(.5+he()*.6),Oo(u)*a*.9+1,c+Oo(d)*Er(u)*a*(.5+he()*.6),o*(.6+he()*.8),.35+he()*.35,s)}}confetti(t,e,i,n){let s=["#ffd21f","#ff4fa8","#22b8b8","#ffffff","#ff7a2a","#6cc24a"].map(Rd);for(let a=0;a<n;a++){let o=he()*6.28;this.add({x:t+(he()-.5)*3,y:e+he(),z:i+(he()-.5)*3,vx:Er(o)*(1+he()*4),vy:5+he()*6,vz:Oo(o)*(1+he()*4),g:6,drag:1.6,s:.1+he()*.06,s1:.12,l:3.2+he()*2.2,c:s[pm(he()*6)],sh:4,r:he()*6,vr:(he()-.5)*14})}}flame(t,e,i,n,s,a,o,l,c){if(this.fc>=this.FN)return;let h=this.fc++*4;this.f0.array.set([t,e,i,o],h),this.f1.array.set([n,s,a,l],h),this.f2.array.set([...c,1],h)}skid(t,e,i,n,s,a,o,l=.17,c=1){let h=this.sh[t];if(!o){h.on&&(h.on=!1,this.put(t,h,e,i,n,s,a,l,0));return}h.on||(h.on=!0,this.put(t,h,e,i,n,s,a,l,0)),mm(e-h.x,n-h.z)>.42&&this.put(t,h,e,i,n,s,a,l,c)}put(t,e,i,n,s,a,o,l,c){let h=(t*this.SN+e.i)*2;this.sp.set([i+a*l,n+.03,s+o*l,i-a*l,n+.03,s-o*l],h*3),this.sa[h]=this.sa[h+1]=c;let d=(t*this.SN+(e.i+1)%this.SN)*2;this.sp.copyWithin(d*3,h*3,h*3+6),this.sa[d]=this.sa[d+1]=0;let u=(t*this.SN+(e.i+2)%this.SN)*2;this.sa[u]=this.sa[u+1]=0,e.i=(e.i+1)%this.SN,e.x=i,e.z=s,this.skd=!0}step(t){let e=0,i=this.a.array,n=this.b.array,s=this.c.array;for(let a of this.p){if(a.l<=0||(a.l-=t,a.l<=0))continue;let o=fm(-a.drag*t);a.vx*=o,a.vy=a.vy*o-a.g*t,a.vz*=o,a.x+=a.vx*t,a.y+=a.vy*t,a.z+=a.vz*t,a.r+=a.vr*t;let l=1-a.l/a.L,c=e*4;i[c]=a.x,i[c+1]=a.y,i[c+2]=a.z,i[c+3]=a.sh===0?Xt(a.s,a.s1,1-(1-l)*(1-l))*dm(1,l*9+.35)*(l>.55?1-Math.pow((l-.55)/.45,1.6):1):Xt(a.s,a.s1,l),n[c]=a.c[0],n[c+1]=a.c[1],n[c+2]=a.c[2],n[c+3]=(a.sh===4?1:1-l)*a.a,s[c]=a.sh,s[c+1]=a.r,s[c+2]=a.st,e++}this.g.instanceCount=e,this.a.needsUpdate=this.b.needsUpdate=this.c.needsUpdate=!0,this.fg.instanceCount=this.fc,this.f0.needsUpdate=this.f1.needsUpdate=this.f2.needsUpdate=!0,this.fm.visible=this.fc>0,this.fc=0,this.skd&&(this.spa.needsUpdate=this.saa.needsUpdate=!0,this.skd=!1)}};var{sin:wi,cos:Is,PI:Cd,min:Ei,max:mn,floor:Ls,round:gm,abs:Pd,exp:zo,hypot:vm}=Math,le="#2a1230",ne="#fff8ea",Ai="#ffd21f",qc="#f0414d",jc="#12b3b0",Ar=r=>`${r}px "Lilita One", "Arial Rounded MT Bold", sans-serif`,ko=class{constructor(t,e){this.S=2048;let i=this.cv=e(2048,3072),n=i.getContext("2d");this.sp={};let s=4,a=4,o=0,l=(y,E,A,R,I=.5,T=.5)=>{E=Math.ceil(E),A=Math.ceil(A),s+E+4>2048&&(s=4,a+=o+6,o=0),n.save(),n.translate(s,a),n.beginPath(),n.rect(0,0,E,A),n.clip(),n.lineJoin="round",n.lineCap="round",R(n,E,A),n.restore(),this.sp[y]={x:s,y:a,w:E,h:A,ax:I,ay:T},s+=E+6,o=mn(o,A)};this.cell=l;let c=(y,E,A,R,I,T,U=.17,F=le,O=.06)=>{y.font=Ar(I),y.textAlign="center",y.textBaseline="alphabetic",O&&(y.lineWidth=I*U*1.6,y.strokeStyle=F,y.strokeText(E,A,R+I*O),y.fillStyle=F,y.fillText(E,A,R+I*O)),y.lineWidth=I*U*1.6,y.strokeStyle=F,y.strokeText(E,A,R),y.fillStyle=T,y.fillText(E,A,R)},h=(y,E)=>(n.font=Ar(E),n.measureText(y).width);l("px",8,8,y=>{y.fillStyle="#fff",y.fillRect(0,0,8,8)}),l("plate",64,64,y=>{y.fillStyle="#2a1230",y.beginPath(),y.roundRect(0,0,64,64,20),y.fill()});let d=96;this.G=d,this.gl={};for(let y of"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789:.!/+x-&'?%"){let E=h(y,d);this.gl[y]=E,l("_"+y,E+36,d*1.42,(A,R)=>c(A,y,R/2,d*1.02,d,"#fff",.13,le,.05),.5,.72)}for(let y of"MapleSirWdsBubLyCovDh0123456789:.".split("").filter((E,A,R)=>R.indexOf(E)===A)){let A=h(y,56);l("~"+y,A+16,56*1.42,(R,I)=>{R.fillStyle=le,R.font=Ar(56),R.textAlign="center",R.fillText(y,I/2,56*1.02)},.5,.72)}let u=[Ai,"#e9eef7","#ff9d4d",ne,ne,ne];for(let y=1;y<=6;y++){let A=h(""+y,170);l("p"+y,A+70,170*1.18,(T,U)=>{T.save(),T.transform(1,0,-.12,1,14,0),c(T,""+y,U/2,170*.9,170,u[y-1],.15),T.restore()},.5,.5);let R=["st","nd","rd","th","th","th"][y-1],I=h(R,84);l("o"+y,I+44,84*1.35,(T,U)=>{T.save(),T.transform(1,0,-.12,1,6,0),c(T,R,U/2,84*.98,84,u[y-1],.17),T.restore()})}let p=(y,E,A,R,I)=>{let T=h(E,A);l(y,T+A*.9,A*1.75,(U,F,O)=>{if(I){U.beginPath();let V=22;for(let X=0;X<=V*2;X++){let q=X/(V*2)*2*Cd,Q=X%2?.8:1;U[X?"lineTo":"moveTo"](F/2+Is(q)*F*.485*Q,O/2+wi(q)*O*.48*Q)}U.closePath(),U.fillStyle=I,U.strokeStyle=le,U.lineWidth=A*.07,U.fill(),U.stroke()}U.save(),U.translate(F/2,O/2),U.rotate(-.06),c(U,E,0,A*.36,A,R,.16),U.restore()})};p("c3","3",180,ne),p("c2","2",180,ne),p("c1","1",180,Ai),p("go","GO",170,Ai,qc),p("t1","NICE",92,"#7fd6ff"),p("t2","SWEET",98,"#ffb03a"),p("t3","ZESTY",110,"#ff7cc0"),p("final","FINAL LAP",120,Ai),p("fin","FINISH",150,ne,jc),p("splash","SPLASH",110,"#8fe9f5"),p("air","BIG AIR",96,ne),p("fizz","FIZZ",110,Ai),p("rocket","ROCKET START",88,Ai);let m=(y,E,A,R)=>{y.save(),y.translate(E,A),y.rotate(-.5);let I=()=>{y.beginPath(),y.ellipse(0,0,R,R*.78,0,0,7),y.moveTo(R*.8,-R*.3),y.quadraticCurveTo(R*1.35,0,R*.8,R*.3),y.moveTo(-R*.8,-R*.3),y.quadraticCurveTo(-R*1.25,0,-R*.8,R*.3)};I(),y.strokeStyle=le,y.lineWidth=R*.36,y.stroke(),I(),y.fillStyle=Ai,y.fill(),y.save(),I(),y.clip(),y.fillStyle="#f0a81a",y.beginPath(),y.ellipse(0,0,R*2,R*2,0,0,7),y.ellipse(R*.12,-R*.22,R*1.12,R*.86,0,0,7,!0),y.fill("evenodd"),y.restore(),y.fillStyle="#fffbd8",y.beginPath(),y.ellipse(R*.28,-R*.38,R*.26,R*.13,.3,0,7),y.fill(),y.restore(),y.save(),y.translate(E+R*.62,A-R*.78),y.rotate(.5),y.beginPath(),y.ellipse(R*.25,0,R*.42,R*.2,0,0,7),y.strokeStyle=le,y.lineWidth=R*.2,y.stroke(),y.fillStyle="#58b83c",y.fill(),y.restore()};l("lemon",100,100,y=>m(y,48,54,30)),l("pip0",44,44,y=>{y.beginPath(),y.arc(22,22,13,0,7),y.fillStyle="rgba(42,18,48,.45)",y.fill(),y.lineWidth=5,y.strokeStyle=le,y.stroke()}),l("pip1",44,44,y=>{y.beginPath(),y.arc(22,22,13,0,7),y.fillStyle=Ai,y.fill(),y.lineWidth=5,y.strokeStyle=le,y.stroke(),y.beginPath(),y.arc(18,17,4,0,7),y.fillStyle="#fffbe0",y.fill()});let g=(y,E,A,R,I)=>l(y,E*2+16,E*2+20,(T,U)=>{let F=U/2;T.beginPath(),T.arc(F,F+5,E,0,7),T.fillStyle=le,T.fill(),T.beginPath(),T.arc(F,F,E-2,0,7),T.fillStyle=A,T.fill(),T.lineWidth=6,T.strokeStyle=le,T.stroke(),T.beginPath(),T.arc(F,F,E*.8,0,7),T.fillStyle=R,T.fill(),I(T,F,F,E)},.5,.48),f=(y,E,A,R)=>{y.strokeStyle=le;for(let[I,T]of[[R*.3,le],[R*.15,ne]]){y.lineWidth=I,y.strokeStyle=T;for(let U of[-.2,.2])y.beginPath(),y.moveTo(E+R*(U-.28),A+R*.44),y.bezierCurveTo(E+R*(U-.3),A,E+R*(U+.36),A+R*.06,E+R*(U+.24),A-R*.44),y.stroke()}};g("drift0",120,"#fff8ea","#3a2348",f),g("drift1",120,"#39b8ff","#155a9c",f),g("drift2",120,"#ff9a1f","#a8480c",f),g("drift3",120,"#ff4fa8","#9c1662",f),g("fizzb",96,Ai,"#e8354a",(y,E,A,R)=>{m(y,E-2,A+4,R*.42)}),g("pause",60,ne,"#3a2348",(y,E,A,R)=>{y.fillStyle=ne;for(let I of[-1,1])y.beginPath(),y.roundRect(E+I*R*.25-R*.13,A-R*.36,R*.26,R*.72,6),y.fill()});let _=y=>(E,A,R,I)=>{if(E.fillStyle=ne,E.beginPath(),E.moveTo(A-I*.48,R-I*.16),E.lineTo(A-I*.25,R-I*.16),E.lineTo(A+I*.02,R-I*.42),E.lineTo(A+I*.02,R+I*.42),E.lineTo(A-I*.25,R+I*.16),E.lineTo(A-I*.48,R+I*.16),E.closePath(),E.fill(),E.strokeStyle=ne,E.lineWidth=I*.12,y)for(let T of[.2,.4])E.beginPath(),E.arc(A+I*.08,R,I*T,-.8,.8),E.stroke();else E.beginPath(),E.moveTo(A+I*.2,R-I*.18),E.lineTo(A+I*.52,R+I*.18),E.moveTo(A+I*.52,R-I*.18),E.lineTo(A+I*.2,R+I*.18),E.stroke()};g("snd1",60,ne,"#3a2348",_(!0)),g("snd0",60,ne,"#8a5a78",_(!1)),g("full",60,ne,"#3a2348",(y,E,A,R)=>{y.strokeStyle=ne,y.lineWidth=R*.13;for(let[I,T]of[[1,1],[1,-1],[-1,1],[-1,-1]])y.beginPath(),y.moveTo(E+I*R*.4,A+T*R*.12),y.lineTo(E+I*R*.4,A+T*R*.4),y.lineTo(E+I*R*.12,A+T*R*.4),y.stroke()}),g("fps",60,ne,"#3a2348",(y,E,A,R)=>{y.fillStyle=ne,y.font=Ar(R*.62),y.textAlign="center",y.fillText("FPS",E,A+R*.22)}),l("base",240,240,y=>{y.beginPath(),y.arc(120,120,104,0,7),y.fillStyle="rgba(42,18,48,.28)",y.fill(),y.lineWidth=9,y.strokeStyle="rgba(255,248,234,.75)",y.stroke(),y.fillStyle="rgba(255,248,234,.85)";for(let E of[1,-1])y.beginPath(),y.moveTo(120+E*88,120),y.lineTo(120+E*66,102),y.lineTo(120+E*66,138),y.closePath(),y.fill()}),l("knob",130,136,y=>{y.beginPath(),y.arc(65,70,54,0,7),y.fillStyle=le,y.fill(),y.beginPath(),y.arc(65,65,53,0,7),y.fillStyle=ne,y.fill(),y.lineWidth=6,y.strokeStyle=le,y.stroke(),y.beginPath(),y.arc(65,65,34,0,7),y.fillStyle=jc,y.fill()});let v=(y,E,A,R,I,T,U,F)=>l(y,E+20,A+26,(O,V)=>{O.beginPath(),O.roundRect(10,14,E,A,A*.42),O.fillStyle=le,O.fill(),O.beginPath(),O.roundRect(10,6,E,A,A*.42),O.fillStyle=R,O.fill(),O.lineWidth=7,O.strokeStyle=I,O.stroke(),T&&c(O,T,V/2,6+A/2+U*.35,U,F||"#fff",.14)});v("race",560,150,qc,le,"RACE",96,ne),v("again",600,140,qc,le,"RACE AGAIN",84,ne),v("resume",560,140,jc,le,"KEEP RACING",78,ne),v("restart",560,140,"#ff9a1f",le,"START OVER",78,ne),v("row",690,92,ne,le),v("rowme",690,92,Ai,le),l("logo",1180,560,(y,E,A)=>{let R=(I,T,U,F,O)=>{y.font=Ar(U);let V=[...I].map(Q=>y.measureText(Q).width*1+U*.015),X=V.reduce((Q,lt)=>Q+lt,0),q=Q=>{let lt=E/2-X/2;[...I].forEach((ct,ot)=>{let $=lt+V[ot]/2,tt=($-E/2)/(X/2);y.save(),y.translate($,T+F*tt*tt),y.rotate(tt*F*.0032+(ot%2?.025:-.025)),Q(ct,U,ot),y.restore(),lt+=V[ot]})};y.textAlign="center",y.textBaseline="alphabetic",q((Q,lt)=>{y.strokeStyle=le,y.lineWidth=lt*.36,y.strokeText(Q,0,lt*.1),y.strokeText(Q,0,0)}),q((Q,lt)=>{y.strokeStyle="#fff8ea",y.lineWidth=lt*.17,y.strokeText(Q,0,0)}),q((Q,lt,ct)=>{if(Q==="O"&&I==="LEMON"){m(y,0,-lt*.34,lt*.34);return}y.fillStyle=O[1],y.fillText(Q,0,0),y.save(),y.beginPath(),y.rect(-lt,-lt*1.2,lt*2,lt*.86),y.clip(),y.fillStyle=O[0],y.fillText(Q,0,0),y.restore()})};R("LEMON",236,232,34,["#ffe14a","#ffb91a"]),R("COAST",470,232,-24,["#ff6a5e","#e8354a"])}),this.big=p,this.tex=null,this.x=n,this.upload();let x=700;this.N=x,this.P=new Float32Array(x*12),this.T=new Float32Array(x*8),this.C=new Float32Array(x*16);let M=new Uint16Array(x*6);for(let y=0;y<x;y++)M.set([y*4,y*4+1,y*4+2,y*4,y*4+2,y*4+3],y*6);let S=this.g=new Ot,b=(y,E)=>{let A=new te(y,E);return A.setUsage(hn),A};S.setAttribute("position",this.pa=b(this.P,3)),S.setAttribute("uv",this.ta=b(this.T,2)),S.setAttribute("col",this.ca=b(this.C,4)),S.setIndex(new te(M,1)),this.uRes={value:new st},this.mesh=new zt(S,new Un({glslVersion:Bn,vertexShader:Md,fragmentShader:Sd,uniforms:{uRes:this.uRes,uTex:{value:this.tex}},side:oe,transparent:!0,depthTest:!1,depthWrite:!1,blending:Za,blendSrc:Ja,blendDst:Ka})),this.mesh.frustumCulled=!1,this.scene=new xi,this.scene.add(this.mesh),this.cam=new rn,this.n=0,this.toasts=[]}upload(){let t=this.x.getImageData(0,0,2048,3072).data,e=new Uint8Array(t.length);for(let n=0;n<t.length;n+=4){let s=t[n+3]/255;e[n]=t[n]*s,e[n+1]=t[n+1]*s,e[n+2]=t[n+2]*s,e[n+3]=t[n+3]}let i=this.tex=new Gi(e,2048,3072);i.generateMipmaps=!0,i.minFilter=Qe,i.magFilter=we,i.needsUpdate=!0}faces(t){t.forEach((e,i)=>this.cell("f_"+qn[i],136,136,(n,s)=>{n.beginPath(),n.arc(68,68,58,0,7),n.fillStyle=wd[qn[i]],n.fill(),n.save(),n.beginPath(),n.arc(68,68,58,0,7),n.clip(),n.drawImage(e,8,8,120,120),n.restore(),n.lineWidth=7,n.strokeStyle=le,n.beginPath(),n.arc(68,68,58,0,7),n.stroke()})),this.upload(),this.mesh.material.uniforms.uTex.value=this.tex}quad(t,e,i,n,s,a,o){if(this.n>=this.N)return;let l=this.n++,c=this.P,h=this.T,d=this.C;for(let u=0;u<4;u++)c[l*12+u*3]=t[u*2],c[l*12+u*3+1]=t[u*2+1],d.set([a[0],a[1],a[2],o],l*16+u*4);h.set([e,i,n,i,n,s,e,s],l*8)}s(t,e,i,n,s={}){let a=this.sp[t];if(!a)return;let o=n/a.h,l=a.w*o*(s.sx||1),c=n*(s.sy||1),h=s.r||0,d=Is(h),u=wi(h),p=-l*a.ax,m=-c*a.ay,g=(v,x)=>[e+v*d-x*u,i+v*u+x*d],f=2048,_=3072;this.quad([...g(p,m),...g(p+l,m),...g(p+l,m+c),...g(p,m+c)],a.x/f,a.y/_,(a.x+a.w)/f,(a.y+a.h)/_,s.c||[1,1,1],s.a??1)}plate(t,e,i,n,s,a=[1,1,1]){let o=this.sp.plate,l=Math.min(i,n)*.5,c=2048,h=3072,d=[t,t+l,t+i-l,t+i],u=[e,e+l,e+n-l,e+n],p=[0,.5,.5,1].map(g=>(o.x+1+g*(o.w-2))/c),m=[0,.5,.5,1].map(g=>(o.y+1+g*(o.h-2))/h);for(let g=0;g<3;g++)for(let f=0;f<3;f++)d[f+1]-d[f]<.01||u[g+1]-u[g]<.01||this.quad([d[f],u[g],d[f+1],u[g],d[f+1],u[g+1],d[f],u[g+1]],p[f],m[g],p[f+1],m[g+1],a,s)}text(t,e,i,n,s={}){let a=n/this.G,o=0;for(let c of t)o+=c===" "?this.G*.26:s.mono&&c>="0"&&c<="9"?this.gl[0]:this.gl[c]||0;o*=a;let l=s.al==="l"?e:s.al==="r"?e-o:e-o/2;for(let c of t){if(c===" "){l+=this.G*.26*a;continue}let h=(s.mono&&c>="0"&&c<="9"?this.gl[0]:this.gl[c]||0)*a;this.s((s.ink?"~":"_")+c,l+h/2,i,this.G*1.42*a,{c:s.c,a:s.a}),l+=h}return o}rect(t,e,i,n,s,a){let o=this.sp.px;this.quad([t,e,t+i,e,t+i,e+n,t,e+n],(o.x+3)/2048,(o.y+3)/3072,(o.x+4)/2048,(o.y+4)/3072,s,a)}line(t,e,i,n,s,a,o,l=s){let c=this.sp.px,h=l/s,d=i-t,u=n-e,p=vm(d,u)||1,m=-u/p*s/2,g=d/p*s/2;this.quad([t+m*h,e+g*h,i+m,n+g,i-m,n-g,t-m*h,e-g*h],(c.x+3)/2048,(c.y+3)/3072,(c.x+4)/2048,(c.y+4)/3072,a,o)}toast(t,e=1,i=.95){this.toasts=this.toasts.filter(n=>n.t>.25),this.toasts.push({n:t,t:0,big:e,dur:i})}tick(t){for(let e of this.toasts)e.t+=t;this.toasts=this.toasts.filter(e=>e.t<e.dur)}begin(t,e){this.w=t,this.h=e,this.uRes.value.set(t,e),this.n=0}end(t){this.pa.needsUpdate=this.ta.needsUpdate=this.ca.needsUpdate=!0,this.g.setDrawRange(0,this.n*6),this.n&&t.render(this.scene,this.cam)}layout(t,e,i){let n=t>e,s=n?mt(e/412,.8,1.9):mt(t/412,.8,1.9),a=14*s,o={u:s,land:n,l:i.l+a,r:t-i.r-a,t:i.t+a*.8,b:e-i.b-a};return o.drift={x:o.r-(n?64:62)*s,y:o.b-(n?66:92)*s,r:52*s},o.fizz={x:o.r-(n?170:58)*s,y:o.b-(n?48:208)*s,r:40*s},o.pause={x:o.r-20*s,y:o.t+22*s,r:22*s},o.stick={x:o.l+(n?92:88)*s,y:o.b-(n?78:104)*s,r:46*s},o}fmt(t){t=mn(0,t);let e=Ls(t/60),i=Ls(t%60),n=Ls(t*100%100);return e+":"+(i<10?"0":"")+i+"."+(n<10?"0":"")+n}draw(t,e){let{w:i,h:n}=this,s=t.L=this.layout(i,n,t.ins),a=s.u,o=t.race,l=o.player,c=t.mode;if(c==="title"){let u=t.tt,p=s.land?Ei(i*.5/1180,n*.62/560):Ei(i*.92/1180,n*.34/560),m=1+.35*zo(-u*6)*Is(u*14),g=s.land?i*.29:i*.5,f=s.land?n*.4:n*.19;this.s("logo",g,f+wi(u*1.4)*3*a,560*p*m);let _=s.land?n*.82:n*.86,v=t.btn.race={x:g,y:_,w:196*a,h:58*a};this.s("race",v.x,v.y,66*a*(1+.03*wi(u*4))),this.s(t.snd?"snd1":"snd0",s.r-20*a,s.t+22*a,46*a),t.btn.snd={x:s.r-20*a,y:s.t+22*a,w:50*a,h:50*a},this.s("fps",s.r-74*a,s.t+22*a,46*a,{a:t.showFps?1:.6}),t.btn.fps={x:s.r-74*a,y:s.t+22*a,w:50*a,h:50*a},t.canFull&&(this.s("full",s.r-128*a,s.t+22*a,46*a),t.btn.full={x:s.r-128*a,y:s.t+22*a,w:50*a,h:50*a}),this.fps(t,s);return}let h=c==="race",d=o.state==="count"||o.state==="grid";if(t.lines>.02&&!t.calm)for(let p=0;p<26;p++){let m=p/26*2*Cd+Ls(t.time*15+p*3)*.7,g=.72+.22*Pd(wi(p*7.3+Ls(t.time*15))),f=.5,_=i/2,v=n*.46,x=i*.6,M=n*.68;this.line(_+Is(m)*x*g,v+wi(m)*M*g,_+Is(m)*x*(g+f),v+wi(m)*M*(g+f),(3+7*Pd(wi(p*3.1)))*a,[1,1,.94],t.lines*.85,.01)}if(c!=="results"){let u=t.placePop=mn(0,(t.placePop||0)-e*3),p=78*a*(1+u*.35);this.s("p"+l.place,s.l+36*a,s.t+40*a,p),this.s("o"+l.place,s.l+(l.place===1?70:80)*a,s.t+56*a,38*a);let m=s.land?i/2:i/2+14*a;l.done||this.text("LAP "+mt(l.lap,1,o.laps)+"/"+o.laps,m,s.t+16*a,20*a,{c:[1,.86,.2]}),this.text(this.fmt(o.state==="done"?l.finT:mn(0,o.t)),m,s.t+44*a,26*a,{mono:!0,a:l.done&&s.land?0:1}),l.done||this.map(t,s,a);let g=s.l+14*a,f=s.t+104*a,_=l.lemons>=5;if(!l.done){this.plate(s.l-4*a,f-15*a,(l.lemons>=5?146:114)*a,30*a,.8);let v=t.lemPop=mn(0,(t.lemPop||0)-e*4);this.s("lemon",g,f,34*a*(1+v*.4));for(let x=0;x<5;x++)this.s(l.lemons%5>x||l.lemons>=15?"pip1":"pip0",g+(26+x*15)*a,f,17*a);_&&this.text("x"+Ls(l.lemons/5),g+108*a,f,18*a,{al:"l",c:[1,.86,.2]})}if(h&&!d&&(this.s("pause",s.pause.x,s.pause.y,46*a),t.btn.pause={x:s.pause.x,y:s.pause.y,w:52*a,h:52*a}),t.touch&&h&&!l.done){l.tier>0&&(t.drifted=!0);let v=s.drift,x=l.in.drift&&!t.auto,M=l.dDir?l.tier:0;if(this.s("drift"+M,v.x,v.y+(x?3*a:0),v.r*2.1*(x?.94:1),{a:x||l.dDir?1:.86}),_){let E=s.fizz;this.s("fizzb",E.x,E.y,E.r*2.15*(1+.05*wi(t.time*8)))}let S=t.stick,b=S.on?S.x0:s.stick.x,y=S.on?S.y0:s.stick.y;this.s("base",b,y,s.stick.r*2.3,{a:S.on?.95:.6}),this.s("knob",b+mt(S.dx||0,-1,1)*s.stick.r*.72*(S.on?1:0),y,s.stick.r*1.12,{a:S.on?1:.8})}else!t.touch&&h&&!l.done&&(_&&this.text("F  FIZZ",i/2,s.b-14*a,20*a,{c:[1,.86,.2]}),t.hint>0&&this.text("Arrows steer   Space drifts",i/2,s.b-14*a-(_?26*a:0),18*a,{a:Ei(1,t.hint)}));if(t.touch&&h){let v=d||o.t<2.5?1:l.lap===1&&l.r.i>128&&l.r.i<215&&!t.drifted?2:0;if(v){let x=v===1?"Slide to steer":"Hold in the bend to drift",M=(v===1?112:186)*a,S=v===1?mn(s.l+M/2,s.stick.x):s.r-M/2,b=v===1?s.stick.y-s.stick.r*1.62:s.drift.y-s.drift.r*1.55;this.plate(S-M/2,b-15*a,M,26*a,.62),this.text(x,S,b-1*a,15*a)}}}if(o.state==="count"){let u=-o.t;if(u<3){let p=Math.ceil(u),m=p-u,g=1+.7*zo(-m*9);this.s("c"+p,i/2,n*(s.land?.27:.25),(s.land?112:160)*a*g,{a:Ei(1,(1-m)*5),r:(1-Ei(1,m*6))*.3})}}for(let u of this.toasts){let p=u.t/u.dur;if(p>=1)continue;let m=1+.55*zo(-u.t*13)*Is(u.t*22);this.s(u.n,i/2,n*(s.land?u.n==="fin"?.13:.31:u.n==="fin"?.2:.27)-p*10*a,(s.land?u.n==="fin"?44:66:80)*a*u.big*m,{a:Ei(1,(1-p)*5)})}if(c==="pause"){this.rect(0,0,i,n,[.12,.05,.16],.55);let u=n/2;this.text("PAUSED",i/2,u-92*a,46*a,{c:[1,.86,.2]}),this.s("resume",i/2,u-18*a,62*a),this.s("restart",i/2,u+52*a,62*a),t.btn.resume={x:i/2,y:u-18*a,w:230*a,h:62*a},t.btn.restart={x:i/2,y:u+52*a,w:230*a,h:62*a},this.s(t.snd?"snd1":"snd0",i/2-34*a,u+116*a,46*a),t.btn.snd={x:i/2-34*a,y:u+116*a,w:50*a,h:50*a},this.s("fps",i/2+34*a,u+116*a,46*a,{a:t.showFps?1:.55}),t.btn.fps={x:i/2+34*a,y:u+116*a,w:50*a,h:50*a}}if(c==="results"){let u=t.tt,p=(s.land?44:46)*a,m=s.land?i*.755:i/2,g=s.land?n/2-p*3.45:s.t+176*a;if(this.s("p"+l.place,s.land?i*.12:i*.22,s.land?n*.24:s.t+74*a,(s.land?130:120)*a*(1+.4*zo(-u*7))),this.s("o"+l.place,(s.land?i*.12:i*.22)+(l.place===1?54:70)*a,(s.land?n*.24:s.t+74*a)+30*a,52*a),this.text(this.fmt(l.finT),s.land?i*.15:i*.68,s.land?n*.24+84*a:s.t+62*a,(s.land?28:36)*a,{mono:!0}),t.best&&this.text(t.newBest?"New best":"Best "+this.fmt(t.best),s.land?i*.15:i*.68,s.land?n*.24+112*a:s.t+96*a,(s.land?19:22)*a,{c:[1,.86,.2]}),o.order.forEach((f,_)=>{let v=mt(u*3-_*.28-.3);if(v<=0)return;let x=1-Math.pow(1-v,3),M=g+_*p,S=m+(1-x)*160*a;this.s(f===l?"rowme":"row",S,M,p*1.1,{a:x}),this.text(""+(_+1),S-p*2.86,M+p*.05,p*.5,{a:x,ink:1}),this.s("f_"+f.key,S-p*2.22,M-p*.04,p*.92,{a:x}),this.text(t.names[f.key],S-p*1.66,M+p*.05,p*.46,{al:"l",a:x,ink:1}),this.text(f.done?this.fmt(f.finT):"...",S+p*2.92,M+p*.05,p*.4,{al:"r",mono:!0,a:x,ink:1})}),u>1.4){let f=s.land?m:i/2,_=s.land?Ei(n-Id(t,40*a),g+p*6.55):n-Id(t,78*a);this.s("again",f,_,64*a*(1+.03*wi(u*4))),t.btn.again={x:f,y:_,w:250*a,h:64*a}}}this.fps(t,s)}fps(t,e){t.showFps&&this.text(gm(t.fps)+" fps  q"+t.quality.toFixed(2),e.l,e.b+4*e.u,13*e.u,{al:"l"})}map(t,e,i){let n=t.race.T;if(!this.mp){let m=1e9,g=-1e9,f=1e9,_=-1e9;for(let v=0;v<n.N;v++)m=Ei(m,n.a[v*10]),g=mn(g,n.a[v*10]),f=Ei(f,n.a[v*10+2]),_=mn(_,n.a[v*10+2]);this.mp={x0:m,z0:f,w:g-m,h:_-f}}let s=this.mp,a=(e.land?112:92)*i,o=a/s.w,l=e.r-a-(e.land?54*i:4*i),c=e.t+(e.land?8*i:60*i);{let m=a+20*i,g=s.h*o+20*i;this.plate(l-10*i,c-10*i,m,g,.66)}let h=m=>l+(m-s.x0)*o,d=m=>c+(m-s.z0)*o,u=11;for(let[m,g,f]of[[8*i,[.165,.07,.19],.9],[4*i,[1,.97,.92],1]])for(let _=0;_<n.N;_+=u){let v=Ei(n.N,_+u)%n.N;n.a[_*10+9]&&m<6*i||this.line(h(n.a[_*10]),d(n.a[_*10+2]),h(n.a[v*10]),d(n.a[v*10+2]),m,g,f)}let p=[...t.race.karts].reverse();for(let m of p)m===t.race.player?this.s("f_"+m.key,h(m.x),d(m.z),23*i):this.s("f_"+m.key,h(m.x),d(m.z),14*i)}},Id=(r,t)=>r.ins.b+t*.7;var{sin:Yt,cos:ue,abs:Ds,min:Ri,max:ti,hypot:Rr,exp:Ci,floor:_m,PI:gn,atan2:Ld,random:Mt}=Math,Cr=r=>{for(;r>gn;)r-=2*gn;for(;r<-gn;)r+=2*gn;return r},Yc={0:[1,.95,.85],1:[1,.93,.82],2:[.98,.93,.92],3:[1,.91,.7]},Ho=class{constructor({renderer:t,assets:e,mk:i,quality:n="high",laps:s=2}){Wt.enabled=!1;let a=this.r=t;a.outputColorSpace=ki,a.autoClear=!1,a.shadowMap.enabled=!1;let o=this.q=n==="high"?{dyn:2048,shadow:4096,taps:4,grass:62,tufts:14,ink:64,detail:32,lod:50,fx:420}:{dyn:1024,shadow:2048,taps:1,grass:40,tufts:9,ink:45,detail:18,lod:34,fx:260},l=this.cm=bd(o);this.world=new Eo(l,e.world.bin,e.world.meta,i,o);let c=this.sc=this.world.scene;this.dynSh=new xi,this.track=new Uo(this.world.track),this.race=new Fo(this.track,qn,{laps:s}),this.names={},this.rv={};for(let h of qn)this.rv[h]=new Io(l,e.racers.bin,e.racers.meta,h,c,this.dynSh),this.names[h]=this.rv[h].name;this.fx=new Bo(l,c,o.fx),this.hud=new ko(l,i),this.cam=new Te(60,1,.12,1300),this.sc1=new on(-17,17,17,-17,1,90),this.lemons(),this.time=0,this.mode="title",this.tt=0,this.ins={l:0,r:0,t:0,b:0},this.btn={},this.stick={on:!1,dx:0},this.touch=!0,this.auto=!1,this.snd=!0,this.showFps=!1,this.fps=60,this.quality=1,this.hint=0,this.sound=()=>{},this.buzz=()=>{},this.c={air:0,dip:0,off:0,gy:0,sl:0,yaw:0,x:0,y:0,z:0,fov:60,sh:0,lx:0,ly:0,lz:0,vy:0,k:0},this.lines=0,this.slow=1,this.best=0,a.setRenderTarget(l.rt1),a.clear(),a.setRenderTarget(null),this.world.staticShadow(a),this.portraits(i),this.title()}lemons(){let t=this.world.lib,e=[],i=[],n=[],s=[],a=[],o=[],l=18,c=14,h=v=>{let x=-1+2*v,M=Math.sqrt(ti(0,1-Math.pow(Ri(1,Ds(x)/.86),2.3)));return[x,M*.8+.105*Ci(-Math.pow((Ds(x)-.9)/.1,2))*(Ds(x)>.99?0:1)]};for(let v=0;v<=c;v++){let x=v/c,[M,S]=h(x),[b,y]=h(Ri(1,x+.01)),[E,A]=h(ti(0,x-.01)),R=-(y-A),I=b-E,T=Rr(R,I)||1;R/=T,I/=T,(v===0||v===c)&&(R=v?1:-1,I=0);for(let U=0;U<l;U++){let F=U/l*2*gn;e.push(S*ue(F)*.4,M*.47,S*Yt(F)*.4);let O=[I*ue(F)*127,R*127,I*Yt(F)*127];i.push(...O,0),a.push(...O,0),n.push(255,M<-.9||M>.9?205:217,31,255),s.push(230,0,0,240)}}for(let v=0;v<c;v++)for(let x=0;x<l;x++){let M=v*l+x,S=v*l+(x+1)%l;o.push(M,M+l,S+l,M,S+l,S)}let d=v=>{let x=e.length/3,M=[ue(v),Yt(v)];for(let[S,b,y]of[[0,0,.46],[.15,.1,.56],[.15,-.1,.56],[.31,0,.5]])e.push(M[0]*S-M[1]*b,y,M[1]*S+M[0]*b),i.push(0,127,0,0),a.push(M[0]*90,60,M[1]*90,0),n.push(88,190,60,255),s.push(0,0,0,200);o.push(x,x+1,x+2,x+2,x+1,x+3,x,x+2,x+1,x+2,x+3,x+1)};d(.4),d(2.6);let u=ji({p:new Float32Array(e),n:new Int8Array(i),c:new Uint8Array(n),m:new Uint8Array(s),h:new Int8Array(a),i:new Uint16Array(o)}),p=new hi;for(let v in u.attributes)p.setAttribute(v,u.attributes[v]);p.setIndex(u.index);let m=this.race.lem;this.la=new Oe(new Float32Array(m.length*4),4),m.forEach((v,x)=>this.la.array.set([v.x,v.y,v.z,1],x*4)),this.la.setUsage(hn),p.setAttribute("i0",this.la);let g=ui.replace("in vec4 i0; in vec4 i1; in vec3 tint;","in vec4 i0;").replace(/if\(c\.r>\.99[\s\S]*?\+i0\.xyz;/,"float a=uTime*2.4+i0.x*.3; float cc=cos(a),ss=sin(a),tl=.35; p=vec3(p.x*cos(tl)-p.y*sin(tl),p.x*sin(tl)+p.y*cos(tl),p.z)*i0.w; n=vec3(n.x*cos(tl)-n.y*sin(tl),n.x*sin(tl)+n.y*cos(tl),n.z); h=vec3(h.x*cos(tl)-h.y*sin(tl),h.x*sin(tl)+h.y*cos(tl),h.z); p=vec3(p.x*cc+p.z*ss,p.y+sin(uTime*2.6+i0.x+i0.z)*.10,-p.x*ss+p.z*cc)+i0.xyz;").replace(/float hop=max[\s\S]*?;\s*/,"").replace(/float sw=sin[\s\S]*?cc=cos\(i1\.x\),ss=sin\(i1\.x\);/,""),f=this.cm.mat(g,Gn,{defs:{INST:1}}),_=this.cm.mat(g,Wn,{defs:{INST:1,HULL:1},side:de});for(let v of[f,_]){let x=new zt(p,v);x.frustumCulled=!1,x.renderOrder=v===_?1:0,this.sc.add(x)}}portraits(t){let e=this.r,i=128,n=new Ne(i,i,{samples:4}),s=new Te(26,1,.1,20),a=[],o=this.sc.children.map(d=>d.visible),l=new Ft(0,0,0),c=this.cm.U.uShM0.value.clone(),h=this.cm.U.uShM1.value.clone();this.cm.U.uShM0.value.makeTranslation(9,9,9),this.cm.U.uShM1.value.makeTranslation(9,9,9),this.cm.U.uRes.value.set(i,i),this.sc.children.forEach(d=>d.visible=!1);for(let d of qn){let u=this.rv[d];u.mesh.visible=u.hull.visible=!0,u.pose(this.still(0,0,0,-.35),.001);let p=d==="rabbit"?1.55:d==="penguin"?1.5:1.38,m=d==="rabbit"?3.4:3;s.position.set(-.55,p+.15,m),s.lookAt(0,p,0),s.updateMatrixWorld(),this.cm.U.uCam.value.copy(s.position),e.setRenderTarget(n),e.setClearColor(l,0),e.clear(),e.render(this.sc,s);let g=new Uint8Array(i*i*4);e.readRenderTargetPixels(n,0,0,i,i,g);let f=t(i,i),_=f.getContext("2d"),v=_.createImageData(i,i);for(let x=0;x<i;x++)v.data.set(g.subarray((i-1-x)*i*4,(i-x)*i*4),x*i*4);_.putImageData(v,0,0),a.push(f),u.mesh.visible=u.hull.visible=!1}this.sc.children.forEach((d,u)=>d.visible=o[u]),this.cm.U.uShM0.value.copy(c),this.cm.U.uShM1.value.copy(h),e.setRenderTarget(null),n.dispose(),this.hud.faces(a)}still(t,e,i,n){return{x:t,y:e,z:i,yaw:n,nx:0,ny:1,nz:0,speed:0,steer:0,drift:0,lat:0,acc:0,vy:0,air:!1,boost:!1}}title(){this.mode="title",this.tt=0,this.race.grid();let t=this.track.ds;[[522,-1.6],[517.6,1.5],[515.6,-3.6],[513.2,-.7],[512,3],[509.4,1]].forEach((e,i)=>{let n=this.race.karts[i];n.reset(e[0]*t,e[1]),n.h+=[-.1,.16,-.12,.05,.2,-.1][i]}),this.world.setLamps(-1),this.btn={}}begin(){this.mode="race",this.tt=0,this.btn={},this.race.grid(),this.race.start(),this.hint=9,this.conf2=!1,this.c.snap=!0,this.intro=0,this.lastN=9,this.newBest=!1,this.fx.sa.fill(0),this.fx.skd=!0,this.sound("count0")}event(t,e){let i=this.race.player,n=t===i,s=this.rv[t.key],a=this.fx,o=n||Rr(t.x-this.cam.position.x,t.z-this.cam.position.z)<38,[l,c,h]=e;if(l==="go"&&n&&(this.hud.toast("go",1.55,.6),this.world.setLamps(9),this.sound("go")),l==="hop"&&(s.s.y.kick(1.1),n&&this.sound("hop")),l==="tier"&&n){this.sound("tier",c),this.buzz(12);let d=s.wp[t.dDir>0?3:2];for(let u of[2,3])a.burst(s.wp[u].x,s.wp[u].y+.15,s.wp[u].z,9,Ps[c],5,.26)}if(l==="boost"&&o){for(let d of s.pipe)a.burst(d.x,d.y,d.z,5,Ps[c+1]||Ps[2],4,.17,t.vx*.8,t.vz*.8);n&&(this.c.k=ti(this.c.k,[.6,.85,1.15][c]),this.lines=1,this.sound("boost",c),this.buzz(30),h==="drift"&&this.hud.toast("t"+(c+1),1,.7),h==="fizz"&&this.hud.toast("fizz",1.05,.6),h==="start"&&this.hud.toast("rocket",1,.9))}if(l==="land"&&o&&(s.land(c),c>2.2)){n&&a.ring(t.x,t.y+.35,t.z,.9,.24,[1,1,.95],t.vx,t.vz);let d=n?13:6;for(let u=0;u<d;u++){let p=u/d*6.28;a.puff(t.x+ue(p)*.8,t.y+.15,t.z+Yt(p)*.8,ue(p)*4.2+t.vx*.8,.5,Yt(p)*4.2+t.vz*.8,.2,.36,Yc[this.sf(t)])}n&&(this.c.sh=ti(this.c.sh,.38),this.c.dip=.34,this.sound("land",c),this.buzz(20))}if(l==="jump"&&n&&this.sound("jump"),l==="hit"&&o){let d=Ri(14,c*1.6),u=t.x+this.cl(t).x*h*.85,p=t.z+this.cl(t).z*h*.85;a.burst(u,t.y+.45,p,d,[1,.86,.35],6,.2),s.bump(h*c*.16),n&&(this.c.sh=ti(this.c.sh,Ri(.75,c*.07)),this.sound("hit",c),this.buzz(c>7?40:15),c>9&&(this.slow=.25))}if(l==="scrape"&&o&&Mt()<.35&&(a.star(t.x+this.cl(t).x*h*.85,t.y+.3,t.z+this.cl(t).z*h*.85,-this.cl(t).x*h*2,2.5,-this.cl(t).z*h*2,.14,.3,[1,.86,.35]),n&&this.sound("scrape")),l==="bump"&&o&&(s.bump(-h*Ri(3,c)*.5),n&&(this.c.sh=ti(this.c.sh,.22),this.sound("bump"),this.buzz(12)),c>1.5&&a.burst((t.x+e[3].x)/2,t.y+.6,(t.z+e[3].z)/2,5,[1,1,.9],4,.2)),l==="lemon"&&(o&&a.burst(c.x,c.y+.2,c.z,n?8:4,[1,.85,.15],3.6,.2),n&&(this.lemPop=1,this.sound("lemon",t.lemons%5))),l==="splash"){for(let d=0;d<26;d++){let u=Mt()*6.28;a.add({x:t.x,y:.2,z:t.z,vx:ue(u)*3*Mt(),vy:7+Mt()*7,vz:Yt(u)*3*Mt(),g:16,s:.35,s1:.12,l:.9,c:[.85,.98,1],sh:0})}n&&(this.sound("splash"),this.hud.toast("splash",1.1,1.1))}l==="lap"&&n&&c===this.race.laps&&(this.hud.toast("final",1.25,1.6),this.sound("final")),l==="finish"&&n&&(this.hud.toast("fin",1.7,1.9),this.sound("finish",t.place),a.confetti(t.x+t.vx*.4,t.y+2,t.z+t.vz*.4,70),this.endT=0,(!this.best||t.finT<this.best)&&(this.best=t.finT,this.newBest=!0,this.onBest?.(t.finT)))}cl(t){return{x:ue(t.h),z:-Yt(t.h)}}sf(t){return _m(this.track.g(t.r.i,8)+.5)}step(t){if(this.time+=t,this.tt+=t,this.mode==="pause")return;let e=this.race,i=e.player,n=this.world,s=t;if(this.slow<1&&(s=t*this.slow,this.slow=Ri(1,this.slow+t*6)),this.mode!=="title"){let a=ti(1,Math.ceil(s/.0085)),o=i.place;for(let l=0;l<a;l++)e.step(s/a,n.pads,this.auto);if(e.state==="count"){let l=Math.ceil(-e.t);l<=3&&l!==this.lastN&&(this.lastN=l,n.setLamps(4-l),this.sound("count"))}for(let l of e.karts){for(let c of l.ev)this.event(l,c);l.ev.length=0}if(i.place!==o&&(this.placePop=1,e.state==="run"&&e.t>1&&this.sound(i.place<o?"up":"down")),this.hint>0&&e.state==="run"&&(this.hint-=t*(i.dDir?3:1)),i.done||(this.vspin=0),i.done){this.endT+=t;{let l=mt((this.endT-.7)/1.05),c=l*l*(3-2*l),h=Cr(this.c.yaw+gn-.55-i.h),d=this.spinS=l<=0?h>0?1:-1:this.spinS||1;if(this.vspin=(h+(h*d<0?d*2*gn:0))*c,l>0&&l<1&&this.lastQ===0&&this.sound("skid"),this.lastQ=l>0&&l<1?1:0,this.lastQ)for(let u of[2,3]){let p=this.rv[i.key].wp[u];this.fx.puff(p.x,p.y+.12,p.z,(Mt()-.5)*2,.6+Mt(),(Mt()-.5)*2,.18+Mt()*.1,.45,[.97,.95,.97])}}if(this.endT>1.75&&!this.conf2&&i.place<=3){this.conf2=!0;for(let l of[-1,1])this.fx.confetti(i.x+l*1.6,i.y+1.2,i.z,60);this.sound("boost",2)}this.endT>3&&this.mode==="race"&&(this.mode="results",this.tt=0,this.btn={},this.sound("results"))}}this.hud.tick(t),this.pose(s),this.camera(t),this.effects(s),this.fx.step(s),n.update(t,this.time,this.cam),this.race.lem.forEach((a,o)=>{let l=this.la.array,c=a.t>0?0:1;l[o*4+3]+=(c-l[o*4+3])*Ri(1,t*(c?5:26))}),this.la.needsUpdate=!0}pose(t){for(let e of this.race.karts){let i=this.rv[e.key],n=e.hop>0?Yt(mt(e.hop/.16)*gn)*.16:0;i.pose({x:e.x,y:e.y+n,z:e.z,yaw:e.h+(e===this.race.player&&e.done&&this.vspin||0),nx:e.nx,ny:e.ny,nz:e.nz,speed:this.mode==="title"||this.race.state==="count"?0:e.spd,steer:e.steer,drift:e.dr,lat:e.lat,acc:e.acc,vy:e.vy,air:e.air,boost:e.boost>0,charge:e.dDir?e.tier+1:0,cheer:e.done&&e.place<=3&&(e!==this.race.player||this.endT>1.65),fly:e===this.race.player&&e.airT>.12&&e.airT<.62,rev:this.race.state==="count"&&this.mode==="race"?1:0,squat:this.race.state==="run"&&this.race.t<.75?1-this.race.t/.75:0,look:this.mode==="title"?Yt(this.time*.9+e.idx*2)*.35:0},t);{let s=this.cam.position,a=this.race.player,o=Rr(e.x-s.x,e.z-s.z),l=this.mode!=="title"&&e!==a&&!a.done&&(o<(i.hid?5:4.5)||o<6&&(e.x-s.x)*Yt(this.c.yaw)+(e.z-s.z)*ue(this.c.yaw)<3.6&&Ds((e.x-s.x)*ue(this.c.yaw)-(e.z-s.z)*Yt(this.c.yaw))<1.7);i.hid=l,i.flash.w=mt(i.flash.w+(l?t*8:-t*8)),i.mesh.visible=i.hull.visible=i.flash.w<.99}i.lod(e===this.race.player||Rr(e.x-this.cam.position.x,e.z-this.cam.position.z)<24)}}effects(t){let e=this.fx,i=this.cam.position,n=this.mode!=="title",a=(this.acc=(this.acc||0)+t)>1/60;if(a&&(this.acc=0),this.race.karts.forEach((o,l)=>{let c=this.rv[o.key],h=Rr(o.x-i.x,o.z-i.z);if(h>70)return;let d=[Yt(o.h),ue(o.h)],u=this.cl(o),p=this.sf(o),m=!o.air&&o.spd>8&&Ds(o.dr)>.4;for(let g=0;g<2;g++){let f=c.wp[2+g];e.skid(l*2+g,f.x,o.air?o.y:f.y,f.z,u.x,u.z,m&&!o.air,.105,p===3?.5:1)}if(o.boost>0&&!o.fallT){let g=o.bT??0,f=1+.25*Yt(this.time*84+l),_=(.7+Mt()*.22)*f*(1+g*.16)*Ri(1,o.boost*4)*(o===this.race.player?1+this.c.k*.42:1),v=c.base.elements;if(c.hid)return;for(let x=0;x<2;x++){let M=c.pipe[x],S=x?-1:1,b=-v[8]*.86+v[0]*S*.42,y=-v[9]*.86+.3,E=-v[10]*.86+v[2]*S*.34,A=Ps[g+1],R=[1,Ri(1,A[1]*.5+.5),A[2]*.35+.12];e.flame(M.x,M.y,M.z,b,y,E,1.05+g*.12,_*1.12,A),x===0&&a&&e.glow(o.x-d[0]*.9,o.y+.18,o.z-d[1]*.9,1.15,.1,A,.42,o.vx,o.vz),a&&e.star(M.x+b*_,M.y+y*_,M.z+E*_,o.vx*.4+b*5+(Mt()-.5)*3,1+Mt()*2,o.vz*.4+E*5+(Mt()-.5)*3,.1+Mt()*.08,.28,A,2)}}if(!(!n||!a)){if(Ds(o.dr)>.4&&!o.air&&o.dDir){let g=Ps[o.tier],f=o===this.race.player||h<30;for(let _ of[2,3]){let v=c.wp[_],x=(_===2?1:-1)*o.dDir<0;Mt()<(x?.8:.16)&&e.puff(v.x-d[0]*.35+(Mt()-.5)*.2,v.y+.12,v.z-d[1]*.35+(Mt()-.5)*.2,o.vx*.25+u.x*o.dDir*-1.6+(Mt()-.5),.7+Mt()*.8,o.vz*.25+u.z*o.dDir*-1.6+(Mt()-.5),.17+Mt()*.1+(x?.05:0),.4+Mt()*.16,Yc[p]),!o.tier&&f&&Mt()<.5&&e.star(v.x-d[0]*.3,v.y+.1,v.z-d[1]*.3,o.vx*.45-d[0]*2+(Mt()-.5)*3-u.x*o.dDir*2,1.6+Mt()*2,o.vz*.45-d[1]*2+(Mt()-.5)*3-u.z*o.dDir*2,.09+Mt()*.05,.22,[1,.9,.55]),o.tier&&f&&(e.flame(v.x-d[0]*.3,v.y+.1,v.z-d[1]*.3,-d[0]*.75-u.x*o.dDir*.55,.55,-d[1]*.75-u.z*o.dDir*.55,.9+.25*o.tier,(.34+Mt()*.38)*(1+.34*o.tier),g),Mt()<.4+.2*o.tier&&e.star(v.x-d[0]*.35,v.y+.12,v.z-d[1]*.35,o.vx*.45-d[0]*3+(Mt()-.5)*4-u.x*o.dDir*3,2.4+Mt()*3,o.vz*.45-d[1]*3+(Mt()-.5)*4-u.z*o.dDir*3,.11+.03*o.tier+Mt()*.1,.3+Mt()*.25,g))}}else if(this.race.state==="run"&&this.race.t<.55||this.race.state==="count"&&this.race.t>-2.8&&Mt()<.1)for(let g of[2,3]){let f=c.wp[g];Mt()<.7&&e.puff(f.x-d[0]*.35,f.y+.12,f.z-d[1]*.35,-d[0]*(1.5+Mt()*2)+(Mt()-.5)*1.5,.6+Mt()*.8,-d[1]*(1.5+Mt()*2)+(Mt()-.5)*1.5,.18+Mt()*.12,.5+Mt()*.2,[.97,.95,.97])}else if(!o.air&&o.spd>14&&Mt()<(p===3?.5:.16)){let g=c.wp[2+(Mt()<.5?0:1)];e.puff(g.x,g.y+.1,g.z,o.vx*.12,.6+Mt()*.5,o.vz*.12,.12+Mt()*.08,.42,Yc[p])}if(o.wall>1.2&&Mt()<.6&&o.r.d){let g=o.r.d>0?1:-1;e.star(o.x+u.x*g*.85,o.y+.35,o.z+u.z*g*.85,o.vx*.5-u.x*g*3,2+Mt()*2,o.vz*.5-u.z*g*3,.13,.3,[1,.86,.35])}}}),a&&Mt()<.1){let o=Mt()*6.28,l=5+Mt()*16;e.add({x:i.x+Yt(this.c.yaw)*10+ue(o)*l,y:i.y+1+Mt()*4,z:i.z+ue(this.c.yaw)*10+Yt(o)*l,vx:1.4,vy:-.5,vz:.6,s:.07,s1:.07,l:3,c:Mt()<.6?[1,.36,.62]:[1,.86,.3],sh:4,r:Mt()*6,vr:3})}this.lines=ti(0,this.race.player.boost>0?ti(this.lines-t*1.2,.45):this.lines-t*3)}camera(t){let e=this.c,i=this.race.player,n=this.cam,s=this.W>=this.H,a=this.cm.U;if(this.mode==="title"){let o=this.tt,l=i.h-.1+Yt(o*.16)*.3,c=s?5.6:7.2,h=1.25+Yt(o*.21)*.2,d=0;n.position.set(i.x+Yt(l)*c,i.y+h,i.z+ue(l)*c),n.up.set(0,1,0),n.lookAt(i.x-Yt(i.h)*1.2,i.y+(s?1.55:1.9),i.z-ue(i.h)*1.2),n.fov=s?42:54,e.snap=!0,s?n.setViewOffset(this.W,this.H,-this.W*.2,this.H*.02,this.W,this.H):n.setViewOffset(this.W,this.H,0,-this.H*.06,this.W,this.H)}else{n.view&&n.clearViewOffset();let o=this.race.state==="count"?mt(1+(this.race.t+.9)/2.7):1,l=Ld(i.vx,i.vz),c=i.spd>4?l+Cr(i.h-l)*.42:i.h,h=Ld(.64,-.5),d=i.done?h+(this.sunSide??(this.sunSide=Cr(i.h-h)>0?.35:-.35)):c;i.done||(this.sunSide=void 0);let u=i.done?2.6:7.5;e.snap&&(e.yaw=d),e.yaw=Cr(e.yaw+Cr(d-e.yaw)*(1-Ci(-t*u))),e.k=ti(0,e.k-t*1.5);let p=mt((i.spd-Ti.top*.62)/(Ti.top*.6)),m=(s?4.75:5.9)+e.k*.75+p*.35,g=(s?1.92:2.55)-e.k*.3;if(m+=(e.air||0)*.55,i.done){let ot=mt((this.endT-1.6)/2.2);m=(s?4.9:6.6)-ot*(2-ot)*.75,g=1.5-ot*.15}let f=1-Math.pow(1-o,3),_=(1-f)*2.6;m+=(1-f)*4,g+=(1-f)*2.6,e.dip=(e.dip||0)*Ci(-t*9),g-=e.dip+(e.air||0)*.42;let v=i.y;e.gy=e.snap?v:e.gy+(v-e.gy)*(1-Ci(-t*(i.air?6.5:11))),e.gy=mt(e.gy,v-.55,v+.42),e.air=(e.air||0)+((i.air&&i.airT>.08?1:0)-(e.air||0))*(1-Ci(-t*5));let x=i.air?0:-(i.nx*Yt(e.yaw)+i.nz*ue(e.yaw))/ti(.3,i.ny);e.sl=e.snap?x:Xt(e.sl||0,x,1-Ci(-t*5));let M=e.yaw+_,S=i.x-Yt(M)*m,b=i.z-ue(M)*m,y=e.gy+g-e.sl*m*.8,E=this.world.h(S,b)+.7;y<E&&(y=E);let A=1-Ci(-t*22);e.snap&&(e.x=S,e.y=y,e.z=b),e.x=S,e.z=b,e.y+=(y-e.y)*A;let R=i.done?0:4.2;e.off=(e.off||0)+(i.dr*.62-(e.off||0))*(1-Ci(-t*3.5));let I=i.x+Yt(M)*R+ue(M)*e.off,T=i.z+ue(M)*R-Yt(M)*e.off,U=e.gy+(i.done?.95:s?1.18:1.05)+e.sl*R*.85;e.ly=e.snap?U:e.ly+(U-e.ly)*(1-Ci(-t*12)),e.sh=ti(0,e.sh-t*1.7);let F=e.sh*e.sh,O=this.time,V=(Yt(O*61)+Yt(O*37+1))*.5*F*.28,X=(Yt(O*53+2)+Yt(O*29))*.5*F*.28,q=i.boost>0?.012:0;n.position.set(e.x+ue(M)*V,e.y+X+Yt(O*71)*q,e.z-Yt(M)*V);let Q=mt(i.dr*.035+(i.yr||0)*.012*mt(i.spd/25),-.06,.06);n.up.set(ue(M)*Q,1,-Yt(M)*Q),n.lookAt(I+ue(M)*V*.4,e.ly+X*.4,T-Yt(M)*V*.4);let ct=(i.done?s?44:58:s?58:80)+p*(s?8:7)+e.k*(s?16:11)+e.air*4;if(i.done&&this.mode==="results"){let ot=Ri(1,this.tt*1.6),$=ot*ot*(3-2*ot);s?n.setViewOffset(this.W,this.H,this.W*.115*$,-this.H*.03*$,this.W,this.H):n.setViewOffset(this.W,this.H,0,-this.H*.215*$,this.W,this.H)}e.fov=e.snap?ct:e.fov+(ct-e.fov)*(1-Ci(-t*9)),n.fov=e.fov,e.snap=!1}n.aspect=this.W/this.H,n.updateProjectionMatrix(),n.updateMatrixWorld(),a.uCam.value.copy(n.position),a.uKart.value.set(i.x,i.y,i.z)}lighten(){let t=this.q;t.grass=Math.max(26,t.grass*.75),t.ink=Math.max(34,t.ink*.75),t.lod=Math.max(26,t.lod*.75),t.detail*=.7,this.cm.U.uQ.value.x=1,this.cm.U.uQ.value.y=t.grass}resize(t,e,i){this.W=t,this.H=e,this.pr=i,this.r.setPixelRatio(i),this.r.setSize(t,e,!1)}render(t=0){let e=this.r,i=this.cm.U,n=this.cam;i.uTime.value=this.time;let s=this.sc1,a=this.c,o=this.race.player,l=this.mode==="title"?o.h:a.yaw,c=o.x+Yt(l)*(this.mode==="title"?0:9),h=o.z+ue(l)*(this.mode==="title"?0:9),d=34/this.q.dyn,u=this.mode==="title",p=this._v||(this._v=new D);p.set(c,o.y,h),s.position.copy(p).addScaledVector(this.cm.sun,45),s.lookAt(p),s.updateMatrixWorld(),p.applyMatrix4(s.matrixWorldInverse);let m=p.x-Math.round(p.x/d)*d,g=p.y-Math.round(p.y/d)*d;s.left=-17+m,s.right=17+m,s.top=17+g,s.bottom=-17+g,s.updateProjectionMatrix(),i.uShM1.value.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),e.setRenderTarget(this.cm.rt1),e.clear(),e.render(this.dynSh,s),e.setRenderTarget(null),i.uRes.value.set(this.W*this.pr,this.H*this.pr),e.info.autoReset=!1,e.info.reset(),e.clear(),e.render(this.sc,n),this.stat={calls:e.info.render.calls,tris:e.info.render.triangles},this.hud.begin(this.W,this.H),this.hud.draw(this,t),this.hud.end(e)}};var Vo=class{constructor(){this.on=!0,this.ready=!1}async load(t){let e=globalThis.AudioContext||globalThis.webkitAudioContext;if(!e)return;let i=this.c=new e({latencyHint:"interactive"}),[n,s,a]=await Promise.all([t("assets/sfx.wav"),t("assets/music.mp3"),t("assets/sfx.json","json")]);this.j=a,this.sfx=await i.decodeAudioData(n),this.mus=await i.decodeAudioData(s);let o=this.master=i.createGain();o.gain.value=this.on?.9:0;let l=i.createDynamicsCompressor();l.threshold.value=-14,l.ratio.value=5,l.attack.value=.004,l.release.value=.16,o.connect(l).connect(i.destination);let c=(d,u=o)=>{let p=i.createGain();return p.gain.value=d,p.connect(u),p};this.gs=c(.85),this.gm=c(0),this.loops={};let h=(d,u)=>{let[p,m]=a.sfx[d],g=i.createBufferSource(),f=i.createBuffer(1,Math.floor(m*this.sfx.sampleRate),this.sfx.sampleRate);f.getChannelData(0).set(this.sfx.getChannelData(0).subarray(Math.floor(p*this.sfx.sampleRate),Math.floor(p*this.sfx.sampleRate)+f.length)),g.buffer=f,g.loop=!0;let _=i.createBiquadFilter();_.type="lowpass",_.frequency.value=u||2e4;let v=c(0,this.gs),x=i.createStereoPanner?i.createStereoPanner():null;return g.connect(_),x?(_.connect(x),x.connect(v)):_.connect(v),g.start(),{s:g,f:_,G:v,P:x,b:f}};for(let d of["engine","skid","wind","sea","crowd"])this.loops[d]=h(d);this.riv=[h("engine",900),h("engine",900)],this.ready=!0}resume(){this.c&&this.c.state!=="running"&&this.c.resume().catch(()=>{})}set(t){this.on=t,this.master&&this.master.gain.setTargetAtTime(t?.9:0,this.c.currentTime,.03)}hush(t){this.c&&(t?this.c.suspend().catch(()=>{}):this.c.resume().catch(()=>{}))}play(t,e=1,i=1,n=0){if(!this.ready||!this.on||this.c.state!=="running")return;let s=this.j.sfx[t];if(!s)return;let a=this.c.createBufferSource();a.buffer=this.sfx,a.playbackRate.value=i;let o=this.c.createGain();o.gain.value=e,a.connect(o).connect(this.gs),a.start(this.c.currentTime+n,s[0],s[1])}music(t,e=1){if(!this.ready)return;let i=this.c.currentTime;if(t&&!this.ms){let n=this.ms=this.c.createBufferSource();n.buffer=this.mus,n.loop=!0;let s=this.j.music.pre;n.loopStart=s,n.loopEnd=s+this.j.music.len,n.connect(this.gm),n.start(i+.02,s),this.gm.gain.cancelScheduledValues(i),this.gm.gain.setValueAtTime(.42,i)}if(!t&&this.ms){let n=this.ms;this.ms=null,this.gm.gain.setTargetAtTime(0,i,.25),n.stop(i+1.2)}t&&this.ms&&this.ms.playbackRate.setTargetAtTime(e,i,.05)}duck(t){if(!this.ready||!this.ms)return;let e=this.c.currentTime,i=this.gm.gain;i.cancelScheduledValues(e),i.setTargetAtTime(.42*t,e,.02),i.setTargetAtTime(.42,e+.35,.25)}event(t,e){let i=(s,a,o,l)=>this.play(s,a,o,l),n=1+(Math.random()-.5)*.08;switch(t){case"count0":this.music(!1);break;case"count":i("count",.8);break;case"go":i("go",.9),this.music(!0,1);break;case"hop":i("hop",.55,n);break;case"tier":i("tier"+e,.75);break;case"boost":i("boost"+e,.95,n),this.duck(.55);break;case"land":i("land",mt(.35+e*.07,.3,1),n);break;case"jump":i("jump",.7);break;case"hit":i("hit",mt(.3+e*.06,.3,1),n);break;case"scrape":i("scrape",.5,n);break;case"bump":i("bump",.7,n);break;case"lemon":i("lemon"+e,.62);break;case"splash":i("splash",.9);break;case"up":i("up",.6);break;case"down":i("down",.5);break;case"final":i("final",.8),this.music(!0,1.055);break;case"finish":this.music(!1),i("finish",.95);break;case"results":i("results",.6);break;case"tap":i("tap",.6);break}}frame(t,e){if(!this.ready)return;let i=this.c.currentTime,n=t.race,s=n.player,a=this.loops,o=(S,b,y=.05)=>S.setTargetAtTime(b,i,y),l=t.mode==="race"||t.mode==="results",c=t.mode==="pause"?0:1,h=mt(s.spd/25,0,1.4),d=[0,.26,.5,.76,1.5],u=this.gear||1;h>d[u]&&u<4?(u++,this.sh=.12):u>1&&h<d[u-1]-.05&&u--,this.gear=u,this.sh=Math.max(0,(this.sh||0)-e);let p=d[u-1],m=u===4?1.32:d[u],g=mt((h-p)/(m-p)),f=l?Xt(u===1?.72:1.02,u===4?1.95:1.72,g)+(s.boost>0?.16:0)+(s.air?.18:0):.7+.04*Math.sin(t.time*3);o(a.engine.s.playbackRate,f*(this.sh>0?.92:1),.035),o(a.engine.f.frequency,1100+h*1900+(s.boost>0?2200:0)),o(a.engine.G.gain,c*(t.mode==="title"?.05:s.done?.1:.17+.05*h)),o(a.skid.G.gain,c*(l&&s.dDir&&!s.air?.2+.05*s.tier:0),.04),o(a.skid.s.playbackRate,.9+.12*s.tier+.1*Math.abs(s.steer)),o(a.wind.G.gain,c*(l?mt(h-.55)*.38:0)),o(a.sea.G.gain,c*(t.mode==="title"?.5:.16),.3);let _=s.r.i,v=n.T.N,x=Math.max(1-Math.abs((_+v/2)%v-v/2)/60,1-Math.abs(_-350)/40,1-Math.abs(_-750)/40,s.done?1:0);o(a.crowd.G.gain,c*(l?mt(x)*.42:0),.2);let M=n.karts.filter(S=>S!==s).map(S=>({k:S,d:Math.hypot(S.x-s.x,S.z-s.z)})).sort((S,b)=>S.d-b.d);this.riv.forEach((S,b)=>{let y=M[b],E=y.d<26&&l?Math.pow(1-y.d/26,1.6)*.16:0;if(o(S.G.gain,c*E),o(S.s.playbackRate,(.95+y.k.spd/25*.75)*(1.06+b*.09)),S.P){let A=t.c.yaw,R=-((y.k.x-s.x)*Math.cos(A)-(y.k.z-s.z)*Math.sin(A));o(S.P.pan,mt(R/7,-1,1))}}),c&&Math.random()<e*.07&&this.play("gull",.35,.9+Math.random()*.25)}};var vn=r=>document.getElementById(r),di=vn("c"),Nd=vn("bar"),Kc=vn("load"),xm=Ye,ym=11484205,Dd=0,Mm=r=>{Dd+=r,Nd.style.transform=`scaleX(${Math.min(1,Dd/ym)})`};async function Zc(r,t){let e=await fetch(r+"?v="+xm[r]);if(!e.ok)throw new Error(r+" "+e.status);if(t==="json")return e.json();if(!e.body){let l=await e.arrayBuffer();return t==="big"?zc(JSON.parse(new TextDecoder().decode(l))):l}let i=e.body.getReader(),n=[],s=0;for(;;){let{done:l,value:c}=await i.read();if(l)break;n.push(c),s+=c.length,Mm(c.length)}let a=new Uint8Array(s),o=0;for(let l of n)a.set(l,o),o+=l.length;return t==="big"?zc(JSON.parse(new TextDecoder().decode(a))):a.buffer}var Ud=vn("foot"),Sm=(r,t)=>{let e=document.createElement("canvas");return e.width=r,e.height=t,e},Us={get(r){try{return localStorage.getItem("lemon-"+r)}catch{return null}},set(r,t){try{localStorage.setItem("lemon-"+r,t)}catch{}}},Jc=r=>{Kc.hidden=!1,vn("msg").textContent=r,vn("track").hidden=!0};(async()=>{let r=new Vo,t=r.load(Zc).catch(T=>console.warn("sound",T)),[e,i]=await Promise.all([Zc("assets/world.json","big"),Zc("assets/racers.json","big"),document.fonts.load('96px "Lilita One"').catch(()=>{})]);Nd.style.transform="scaleX(1)",vn("msg").textContent="Waxing the karts",await new Promise(T=>requestAnimationFrame(()=>setTimeout(T,30)));let n;try{n=new Mo({canvas:di,antialias:!0,alpha:!1,powerPreference:"high-performance",stencil:!1})}catch{return Jc("This browser can't draw 3D here. Try opening the page in Chrome.")}let s=matchMedia("(pointer:coarse)").matches,a=s&&((navigator.deviceMemory||8)<6||(navigator.hardwareConcurrency||8)<6),o=new Ho({renderer:n,mk:Sm,assets:{world:e,racers:i},quality:a?"low":"high"});globalThis.game=o,o.touch=s,o.best=+Us.get("best")||0,o.onBest=T=>Us.set("best",T),o.snd=Us.get("snd")!=="0",o.showFps=Us.get("fps")==="1",r.on=o.snd,r.set(o.snd),o.sound=(T,U)=>r.event(T,U);let l=0;o.buzz=T=>{let U=performance.now();if(s&&U-l>80&&navigator.vibrate){l=U;try{navigator.vibrate(T)}catch{}}},o.calm=matchMedia("(prefers-reduced-motion:reduce)").matches;let c=1,h=()=>Math.min(devicePixelRatio||1,s?a?1.35:1.75:2),d=()=>{let T=di.parentElement.getBoundingClientRect(),U=Math.max(200,Math.round(T.width)),F=Math.max(200,Math.round(T.height));o.quality=h()*c;let O=getComputedStyle(vn("safe"));o.ins={l:parseFloat(O.paddingLeft)||0,r:parseFloat(O.paddingRight)||0,t:parseFloat(O.paddingTop)||0,b:parseFloat(O.paddingBottom)||0},o.resize(U,F,o.quality)};d(),new ResizeObserver(d).observe(di.parentElement);let u={},p=()=>o.race.player.in,m=new Map,g=()=>{let T=0;u.l&&(T+=1),u.r&&(T-=1),o.stick.on&&(T=-o.stick.v),p().steer=T},f=T=>{let U=o.race.player;T&&!U.in.drift&&o.race.state==="count"&&o.race.t>-.5&&(U.in.pre=2),U.in.drift=T},_=(T,U,F,O=0)=>T&&Math.abs(U-T.x)<T.w/2+O&&Math.abs(F-T.y)<T.h/2+O,v=T=>{o.sound("tap"),T==="race"||T==="again"||T==="restart"?(p().pre=0,p().drift=!1,o.begin()):T==="pause"?x(!0):T==="resume"?x(!1):T==="snd"?(o.snd=!o.snd,r.set(o.snd),Us.set("snd",o.snd?"1":"0")):T==="fps"?(o.showFps=!o.showFps,Us.set("fps",o.showFps?"1":"0")):T==="full"&&(document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.({navigationUI:"hide"}).catch(()=>{}))},x=T=>{T&&o.mode==="race"&&!o.race.player.done?(o.mode="pause",o.btn={},r.hush(!1),r.ms&&r.gm.gain.setTargetAtTime(.1,r.c.currentTime,.05)):!T&&o.mode==="pause"&&(o.mode="race",o.btn={},r.ms&&r.gm.gain.setTargetAtTime(.42,r.c.currentTime,.1))};o.canFull=s&&!!document.fullscreenEnabled;let M=T=>{let U=di.getBoundingClientRect();return[T.clientX-U.left,T.clientY-U.top]};di.addEventListener("pointerdown",T=>{T.preventDefault(),r.resume();let[U,F]=M(T);try{di.setPointerCapture(T.pointerId)}catch{}o.touch=T.pointerType!=="mouse"||o.touch&&s;for(let X in o.btn)if(_(o.btn[X],U,F,6)){m.set(T.pointerId,{k:"ui",n:X});return}if(o.mode!=="race"||T.pointerType==="mouse"&&!o.touch)return;let O=o.L,V=(X,q)=>Math.hypot(U-X.x,F-X.y)<X.r*q;if(o.race.player.lemons>=5&&V(O.fizz,1.25)&&!V(O.drift,1)){p().fizz=!0,m.set(T.pointerId,{k:"fizz"});return}if(U<o.W*(O.land?.46:.52)&&!o.stick.on){let X=o.stick;X.on=!0,X.x0=U,X.y0=F,X.dx=0,X.v=0,m.set(T.pointerId,{k:"stick"}),g();return}U>=o.W*.46&&(m.set(T.pointerId,{k:"drift"}),f(!0))}),di.addEventListener("pointermove",T=>{let U=m.get(T.pointerId);if(!U||U.k!=="stick")return;let[F]=M(T),O=o.stick,V=62*(o.L?.u||1),X=(F-O.x0)/V;Math.abs(X)>1&&(O.x0=F-Math.sign(X)*V,X=Math.sign(X)),O.dx=X;let q=Math.abs(X);O.v=q<.07?0:Math.sign(X)*Math.pow((q-.07)/.93,1.15),g()});let S=T=>{let U=m.get(T.pointerId);if(!U)return;m.delete(T.pointerId);let[F,O]=M(T);U.k==="ui"?T.type==="pointerup"&&_(o.btn[U.n],F,O,16)&&v(U.n):U.k==="stick"?(o.stick.on=!1,o.stick.dx=o.stick.v=0,g()):U.k==="drift"&&![...m.values()].some(V=>V.k==="drift")&&f(!1)};di.addEventListener("pointerup",S),di.addEventListener("pointercancel",S),di.addEventListener("contextmenu",T=>T.preventDefault());let b={ArrowLeft:"l",KeyA:"l",ArrowRight:"r",KeyD:"r",Space:"d",ShiftLeft:"d",ShiftRight:"d"};addEventListener("keydown",T=>{if(T.repeat){b[T.code]&&T.preventDefault();return}r.resume();let U=b[T.code];if((T.code==="Enter"||T.code==="Space")&&(o.mode==="title"||o.mode==="results"&&o.tt>1.4)){T.preventDefault(),o.touch=!1,v(o.mode==="title"?"race":"again");return}U&&(T.preventDefault(),o.touch=!1,u[U]=!0,U==="d"?f(!0):g()),(T.code==="KeyF"||T.code==="KeyE")&&(p().fizz=!0),(T.code==="Escape"||T.code==="KeyP")&&x(o.mode!=="pause")}),addEventListener("keyup",T=>{let U=b[T.code];U&&(u[U]=!1,U==="d"?f(u.d):g()),(T.code==="KeyF"||T.code==="KeyE")&&(p().fizz=!1)}),addEventListener("blur",()=>{u.l=u.r=u.d=!1,g(),f(!1)}),document.addEventListener("visibilitychange",()=>{document.hidden?(x(!0),r.hush(!0)):r.hush(!1)}),di.addEventListener("webglcontextlost",T=>{T.preventDefault(),Jc("The phone took the graphics back. Reload the page to race again.")}),o.step(1/60),o.render(0),Kc.classList.add("off"),setTimeout(()=>Kc.hidden=!0,500),t.then(()=>{navigator.userActivation?.hasBeenActive&&r.resume()});let y=performance.now(),E=0,A=0,R=0,I=T=>{requestAnimationFrame(I);let U=(T-y)/1e3;if(y=T,U<=0)return;if(E+=U,A++,E>=.75){let O=A/E;o.fps=O,!document.hidden&&o.mode!=="pause"&&E<2&&(R=O<50?R+1:0,R>=2&&c>.5&&(R=0,c*=.84,c<.85&&o.lighten?.(),d())),E=0,A=0}U=Math.min(U,.05),!o.auto&&o.race.player.in.fizz&&o.race.player.lemons<5&&(o.race.player.in.fizz=!1),o.step(U),o.render(U),r.frame(o,U);let F=o.mode==="title";Ud.hidden===F&&(Ud.hidden=!F)};requestAnimationFrame(I)})().catch(r=>{console.error(r),Jc("Something didn't load. Check the connection and reload the page.")});})();
