// Gazla!: FİRİ GAMES araba yarışı motoru. Parti ekranı yalnızca bu oyun seçilince yükler.
// Her telefon kendi arabasını sürer; diğer arabalar gelen konumlardan çizilir. Bilgisayar arabalarını yönetici sürer.
(()=>{
const LAPS=3,HW=7.5,WALL=HW+7,COL=["#e8263c","#1f6fff","#ffc414","#21b04b","#ff7a1a","#8a3ffc","#13c4c9","#ff5fa8"];
// ---------- haritalar ----------
const MAPS=[
 {n:"Yeşil Vadi",e:"🌲",d:"Dengeli pist",c:["#6fbf4b","#4a4e5a"],sky:"#8fd3f4",fog:["#bfe6f7",150,520],hemi:["#ffffff","#7d9a62",.75],sun:["#fff3d6",.85],ground:"#6fbf4b",verge:"#8ccf5c",road:"#4a4e5a",curb:["#e8263c","#ffffff"],wall:["#1f4fd8","#f4f6fb"],hill:["#7fae8b","#93bfa0"],deco:"pine",grip:1,
  p:[[60,-4],[120,0],[165,30],[160,80],[115,95],[90,130],[120,170],[105,215],[50,225],[10,190],[15,140],[-20,105],[-70,120],[-110,90],[-100,40],[-50,8],[0,-4]]},
 {n:"Kızgın Çöl",e:"🌵",d:"Uzun, hızlı virajlar",c:["#e8b968","#5b4a45"],sky:"#ffd9a0",fog:["#ffdcae",150,520],hemi:["#fff4e0","#c99b5a",.8],sun:["#ffe0ad",.9],ground:"#e3b061",verge:"#efc681",road:"#5b4a45",curb:["#d9541e","#fff3dc"],wall:["#b5471d","#ffe3b8"],hill:["#c96f3b","#b85c30"],deco:"cactus",grip:1,
  p:[[40,-6],[100,-8],[155,5],[185,50],[165,100],[115,110],[70,98],[42,130],[62,175],[118,185],[140,222],[105,258],[40,255],[-20,232],[-52,185],[-50,125],[-72,80],[-70,30],[-20,0]]},
 {n:"Karlı Dağ",e:"❄️",d:"Yol kaygan, dikkat",c:["#f1f7ff","#5d6b80"],sky:"#cfe4f7",fog:["#e4f0fb",110,430],hemi:["#ffffff","#b9cbe0",.85],sun:["#ffffff",.6],ground:"#eef5fd",verge:"#ffffff",road:"#5d6b80",curb:["#1f6fff","#ffffff"],wall:["#e8263c","#ffffff"],hill:["#dbe7f5","#c7d8ec"],deco:"snow",grip:.55,
  p:[[40,0],[90,-6],[145,2],[172,42],[145,82],[92,85],[62,118],[88,155],[145,152],[185,185],[170,232],[115,245],[60,215],[8,225],[-42,248],[-88,215],[-80,160],[-40,125],[-58,80],[-70,35],[-25,4]]},
 {n:"Gece Şehri",e:"🌃",d:"Keskin köşeler",c:["#1b2145","#3a3f5c"],sky:"#0d1130",fog:["#151a42",90,400],hemi:["#b9c4ff","#3b3f70",.8],sun:["#cdd6ff",.45],ground:"#1a1f3d",verge:"#262c55",road:"#3a3f5c",curb:["#ff4fd8","#f3f0ff"],wall:["#22e6ff","#ff4fd8"],hill:["#1a2150","#151b44"],deco:"city",grip:1,
  p:[[45,0],[95,0],[124,20],[128,62],[152,92],[202,98],[224,126],[222,180],[196,206],[130,208],[98,186],[90,146],[60,124],[18,130],[4,162],[-6,206],[-38,226],[-92,220],[-116,192],[-116,130],[-112,60],[-94,14],[-48,0]]},
 {n:"Tropik Ada",e:"🏝️",d:"Deniz kenarı, akıcı",c:["#27b4dd","#6a5f58"],sky:"#7fdcff",fog:["#b5ecff",170,560],hemi:["#ffffff","#e4cf96",.8],sun:["#fff6d8",.9],ground:"#f3dc9c",verge:"#ffe9b5",road:"#5e5a66",curb:["#ff7a1a","#ffffff"],wall:["#13b5a6","#ffffff"],hill:["#4fae6a","#3d9a5c"],deco:"palm",sea:"#22aee0",grip:1,
  p:[[40,-8],[95,-14],[150,2],[188,45],[186,98],[146,132],[140,178],[100,212],[48,200],[18,160],[-28,150],[-66,182],[-112,166],[-128,115],[-100,72],[-92,28],[-50,2]]}];
const CSS="#gz-g{position:fixed;inset:0;z-index:40;background:#14161f;color:#fff;font-family:Rubik,system-ui,sans-serif;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overscroll-behavior:none;--sun:#ffd23f;--ink:#14161f;--l:max(12px,env(safe-area-inset-left));--r:max(12px,env(safe-area-inset-right));--b:max(14px,env(safe-area-inset-bottom));--t:max(10px,env(safe-area-inset-top))}\n#gz-g>canvas{position:absolute;inset:0;width:100%;height:100%;display:block}\n#gz-g .hud{position:absolute;top:var(--t);left:var(--l);right:var(--r);display:flex;justify-content:space-between;align-items:flex-start;pointer-events:none;text-shadow:0 2px 0 #0007,0 0 10px #0006;font-weight:900}\n#gz-pos{font-size:52px;line-height:.9;font-style:italic}#gz-pos small{font-size:22px;opacity:.9}\n#gz-lap{font-size:20px;margin-top:6px}#gz-tm{font-size:16px;font-weight:700}\n#gz-map{width:104px;height:104px;background:#14161f8c;border-radius:16px}\n#gz-msg{position:absolute;left:0;right:0;top:26%;text-align:center;font-weight:900;font-style:italic;font-size:clamp(40px,13vmin,96px);line-height:1;pointer-events:none;color:var(--sun);-webkit-text-stroke:2px #14161f;text-shadow:0 5px 0 #14161f}\n#gz-msg.s{font-size:clamp(26px,7vmin,46px)}\n#gz-g .pad{position:absolute;bottom:var(--b);display:flex;gap:10px;touch-action:none}\n#gz-pl{left:var(--l)}#gz-pr{right:var(--r)}\n#gz-g .pad div{width:clamp(74px,21vmin,112px);height:clamp(84px,24vmin,128px);border-radius:22px;background:#14161f80;border:2px solid #ffffff80;display:grid;place-items:center;font-weight:900;font-size:17px;pointer-events:none}\n#gz-g .pad svg{width:52%;fill:#fff}\n#gz-g .pad .on{background:#ffffffd9;color:var(--ink)}.pad .on svg{fill:var(--ink)}\n#gz-gas{background:#1fa04ab8}#gz-brk{background:#d42a3bb0;align-self:flex-end;height:clamp(70px,19vmin,104px)}\n#gz-gas.on{background:#5dff94}#gz-brk.on{background:#ff8d98}\n#gz-spd{position:absolute;bottom:calc(var(--b) + 4px);left:50%;transform:translateX(-50%);font-weight:900;font-style:italic;font-size:30px;line-height:1;text-align:center;pointer-events:none;text-shadow:0 2px 0 #0007}\n#gz-spd small{display:block;font-size:13px;font-style:normal}\n#gz-snd{position:absolute;top:calc(var(--t) + 112px);right:var(--r);min-height:44px;padding:0 12px;border-radius:14px;background:#14161f8c;font-weight:700;font-size:13px}\n@media (orientation:portrait){#gz-spd{bottom:calc(var(--b) + 150px)}}\n#gz-g[hidden]{display:none}\n#gz-back{position:absolute;top:calc(var(--t) + 104px);left:var(--l);min-height:44px;padding:0 14px;border:0;border-radius:14px;background:#14161f8c;color:#fff;font:700 13px Rubik,sans-serif}\n#gz-note{position:absolute;left:50%;top:var(--t);transform:translateX(-50%);font-weight:900;font-size:15px;background:#14161fb0;border-radius:12px;padding:6px 12px;white-space:nowrap}\n#gz-note:empty{display:none}\n#gz-end{position:absolute;left:50%;bottom:calc(var(--b) + 6px);transform:translateX(-50%);width:min(380px,calc(100% - 24px));background:#fff;color:var(--ink);border-radius:20px;padding:12px;box-shadow:0 6px 0 #e8263c;text-align:center}\n#gz-end[hidden]{display:none}#gz-end b{font-size:19px}\n#gz-end ol{list-style:none;margin:6px 0 0;padding:0;text-align:left;font-weight:700;font-size:14px}\n#gz-end li{display:grid;grid-template-columns:26px 14px minmax(0,1fr) auto;gap:8px;align-items:center;padding:3px 8px;border-radius:8px}\n#gz-end li span:nth-child(3){overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n#gz-end li.me{background:#ffe89a}#gz-end i{width:14px;height:14px;border-radius:4px}\n#gz-load{position:absolute;inset:0;display:grid;place-items:center;font-weight:900;font-size:20px;background:#14161f;text-align:center;padding:20px}\n#gz-load[hidden]{display:none}\n@media (orientation:landscape) and (max-height:430px){#gz-end{width:min(560px,calc(100% - 24px));padding:8px 12px}#gz-end ol{columns:2}#gz-end li{break-inside:avoid;padding:2px 8px}}\n@media (orientation:portrait){#gz-note{top:calc(var(--t) + 150px)}}\n#gz-egz{font-weight:900;font-size:16px;line-height:1.25;margin-bottom:6px;color:#5b2bd0}#gz-egz:empty{display:none}\n#gz-snd{border:0;color:#fff;font-family:Rubik,sans-serif}\n#gz-load .rv{animation:gzrv .45s cubic-bezier(.2,1.5,.4,1) both}#gz-load small{display:block;font-size:18px;color:#ffd23f;margin-bottom:12px}#gz-load svg{display:block;height:min(38vh,260px);width:auto;max-width:86vw;margin:0 auto;border-radius:22px;border:5px solid #ffd23f}\n#gz-load h1{margin:14px 0 2px;font-size:clamp(30px,9vmin,52px);line-height:1.05;font-weight:900;color:#fff}#gz-load p{margin:0;font-size:16px;font-weight:700;color:#cfd5f5}@keyframes gzrv{from{transform:scale(.7);opacity:0}}\n@media (prefers-reduced-motion:reduce){#gz-load .rv{animation:none}}\n";
const mod=(a,n)=>((a%n)+n)%n,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ang=a=>Math.atan2(Math.sin(a),Math.cos(a));
const el=i=>document.getElementById("gz-"+i),$=el,RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
const mm=s=>`${s/60|0}:${(s%60).toFixed(1).padStart(4,"0")}`;
// oylama kartı için pistin kuş bakışı çizimi
function svg(k){const m=MAPS[k],p=m.p,n=p.length,xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),x0=Math.min(...xs),z0=Math.min(...zs),w=Math.max(...xs)-x0,h=Math.max(...zs)-z0,s=84/Math.max(w,h),P=i=>{const q=p[mod(i,n)];return[60+(q[0]-x0-w/2)*s,50+(q[1]-z0-h/2)*s]},f=v=>v.toFixed(1);
  let d="M"+P(0).map(f);for(let i=0;i<n;i++){const a=P(i-1),b=P(i),c=P(i+1),e=P(i+2);d+=`C${[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6,...c].map(f)}`}
  return `<svg viewBox="0 0 120 100" style="background:${m.c[0]}" aria-hidden="true"><rect width="120" height="100" fill="${m.c[0]}"/><path d="${d}Z" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round"/><path d="${d}Z" fill="none" stroke="${m.c[1]}" stroke-width="7" stroke-linejoin="round"/></svg>`}
let lib=null;
function load(){if(window.THREE)return Promise.resolve();if(lib)return lib;const one=u=>new Promise((ok,no)=>{const s=document.createElement("script");s.src=u;s.onload=()=>window.THREE?ok():no();s.onerror=no;document.head.appendChild(s)});
  return lib=one("https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js").catch(()=>one("https://unpkg.com/three@0.149.0/build/three.min.js")).catch(e=>{lib=null;throw e})}

let T=null,R=null,SC=null,CAM=null,TR=[],N=1,LEN=0,PADS=[],GR=1,M=null,O=null,run=0;
let cars=[],me=null,view=null,clock=0,shake=0,lastN=99,wrong=0,camA=0,cp=null;
let G3=null;// arabaların paylaştığı parçalar
const inp={l:0,r:0,g:0,b:0};let c1=()=>{},c2=()=>{};
let seed=7;const sr=()=>(seed=(seed*16807)%2147483647)/2147483647;
const mat=(c,o)=>new T.MeshLambertMaterial({color:c,...o}),add=(g,m,x=0,y=0,z=0,p=SC)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
function tex(w,h,f){const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t}
function strip(f,y,m){const v=[],co=[],ix=[],c=new T.Color();for(let i=0;i<=N;i++){const q=TR[i%N],[a,b,k,ya=y,yb=y]=f(i%N);v.push(q.x+q.dz*a,ya,q.z-q.dx*a,q.x+q.dz*b,yb,q.z-q.dx*b);c.set(k);co.push(c.r,c.g,c.b,c.r,c.g,c.b);if(i<N){const n=i*2;ix.push(n,n+2,n+1,n+1,n+2,n+3)}}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.setAttribute("color",new T.Float32BufferAttribute(co,3));g.setIndex(ix);g.computeVertexNormals();return add(g,m||new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))}

function track(m){const CP=m.p.map(([x,z])=>new T.Vector3(x*1.15,0,z*1.15)),curve=new T.CatmullRomCurve3(CP,true,"centripetal");curve.arcLengthDivisions=1200;curve.updateArcLengths();LEN=curve.getLength();N=Math.round(LEN/2);
  TR=Array.from({length:N},(_,i)=>{const p=curve.getPointAt(i/N),d=curve.getTangentAt(i/N);return{x:p.x,z:p.z,a:Math.atan2(d.x,d.z),dx:d.x,dz:d.z,k:0}});
  TR.forEach((q,i)=>{q.k=ang(TR[mod(i+4,N)].a-TR[mod(i-4,N)].a)/16});
  PADS=[];for(let i=30;i<N-20;i++){let s=0;for(let j=0;j<22;j++)s=Math.max(s,Math.abs(TR[mod(i+j,N)].k));if(s<.013&&(!PADS.length||i-PADS[PADS.length-1].i>70)){PADS.push({i,o:PADS.length%2?3.4:-3.4});if(PADS.length>4)break}}}
function drop(){if(!SC)return;SC.traverse(o=>{if(o.geometry)o.geometry.dispose();for(const m of[].concat(o.material||[])){if(m.map)m.map.dispose();m.dispose()}if(o.isInstancedMesh)o.dispose()});SC=null;G3=null}
function world(m){drop();seed=7;GR=m.grip;track(m);SC=new T.Scene();SC.background=new T.Color(m.sky);SC.fog=new T.Fog(m.fog[0],m.fog[1],m.fog[2]);
  SC.add(new T.HemisphereLight(...m.hemi));{const s=new T.DirectionalLight(...m.sun);s.position.set(80,120,-60);SC.add(s)}
  const xs=TR.map(q=>q.x),zs=TR.map(q=>q.z),X0=Math.min(...xs),X1=Math.max(...xs),Z0=Math.min(...zs),Z1=Math.max(...zs),cx=(X0+X1)/2,cz=(Z0+Z1)/2,rad=Math.max(...TR.map(q=>Math.hypot(q.x-cx,q.z-cz)))+48;
  const flat=(g,c,y)=>{const o=add(g,mat(c),cx,y,cz);o.rotation.x=-Math.PI/2};
  if(m.sea){flat(new T.PlaneGeometry(1800,1800),m.sea,-1.2);flat(new T.CircleGeometry(rad+9,48),"#7fe0ea",-.7);flat(new T.CircleGeometry(rad,48),m.ground,-.06)}else flat(new T.PlaneGeometry(1800,1800),m.ground,-.06);
  strip(()=>[-WALL,WALL,m.verge],-.03);strip(()=>[-HW,HW,m.road],0);
  strip(i=>[-HW-1.1,-HW,m.curb[(i>>1)%2]],.03);strip(i=>[HW,HW+1.1,m.curb[(i>>1)%2]],.03);
  strip(i=>i%8<4?[-.16,.16,"#ffffff"]:[0,0,"#ffffff"],.02);
  for(const s of[-1,1])strip(i=>[s*(WALL+.6),s*(WALL+.6),m.wall[(i>>3)%2],0,1.1]);
  {const q=TR[0],t=tex(256,64,(c,w,h)=>{for(let i=0;i<16;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?"#fff":"#14161f";c.fillRect(i*16,j*16,16,16)}});
    const l=add(new T.PlaneGeometry(HW*2,3.4),new T.MeshBasicMaterial({map:t}),q.x,.035,q.z);l.rotation.set(-Math.PI/2,0,q.a);
    const G=new T.Group();G.position.set(q.x,0,q.z);G.rotation.y=q.a;SC.add(G);for(const s of[-1,1])add(new T.BoxGeometry(1,8,1),mat("#14161f"),s*(HW+2),4,0,G);
    const b=tex(1024,128,(c,w,h)=>{c.fillStyle="#e8263c";c.fillRect(0,0,w,h);c.fillStyle="#fff";c.font="italic 900 92px Rubik,Arial,sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText("FİRİ GAMES",w/2,h/2+6)}),bm=new T.MeshBasicMaterial({map:b}),r=mat("#e8263c");
    add(new T.BoxGeometry(HW*2+5,2.4,.8),[r,r,r,r,bm,bm],0,7.6,0,G)}
  const padT=tex(64,128,(c,w,h)=>{c.fillStyle="#ff9d1c";c.fillRect(0,0,w,h);c.fillStyle="#fff36b";for(let i=0;i<3;i++){const y=6+i*42;c.beginPath();c.moveTo(6,y+30);c.lineTo(32,y);c.lineTo(58,y+30);c.lineTo(58,y+40);c.lineTo(32,y+12);c.lineTo(6,y+40);c.fill()}});

  for(const p of PADS){const q=TR[p.i],o=add(new T.PlaneGeometry(4.4,8),new T.MeshBasicMaterial({map:padT}),q.x+q.dz*p.o,.04,q.z-q.dx*p.o);o.rotation.order="YXZ";o.rotation.set(-Math.PI/2,q.a+Math.PI,0)}
  // süsler: pistin duvarından uzakta, haritaya göre
  const city=m.deco==="city",gap=WALL+(city?13:5),want=city?120:m.deco==="cactus"?120:m.deco==="palm"?130:230,pts=[];
  for(let t=0;pts.length<want&&t<9000;t++){const x=X0-60+sr()*(X1-X0+120),z=Z0-60+sr()*(Z1-Z0+120);if(m.sea&&Math.hypot(x-cx,z-cz)>rad-6)continue;let d=1e9;for(let i=0;i<N;i+=4)d=Math.min(d,(TR[i].x-x)**2+(TR[i].z-z)**2);if(d>gap*gap&&(!city||!pts.some(p=>(p[0]-x)**2+(p[1]-z)**2<330)))pts.push([x,z,.8+sr()*.8,sr()])}
  const o=new T.Object3D(),mk=(g,mt,f,cf)=>{const I=new T.InstancedMesh(g,mt,pts.length);pts.forEach((p,i)=>{o.position.set(p[0],0,p[1]);o.rotation.set(0,0,0);o.scale.setScalar(p[2]);f(p,i);o.updateMatrix();I.setMatrixAt(i,o.matrix);if(cf)I.setColorAt(i,new T.Color(cf[i%cf.length]))});SC.add(I)},up=y=>p=>{o.position.y=y*p[2]};
  if(m.deco==="pine"||m.deco==="snow"){const s=m.deco==="snow",a=s?["#3f7f6a","#4b8f78","#35705d"]:["#2f8f3f","#3ca64d","#23722f"],b=s?["#ffffff","#f3f8ff","#e6f0fb"]:["#3ca64d","#4fbb5c","#2f8f3f"];mk(new T.CylinderGeometry(.45,.6,3,6),mat("#7a4a22"),up(1.5));mk(new T.ConeGeometry(2.9,5,7),mat("#fff"),up(5),a);mk(new T.ConeGeometry(2.1,4,7),mat("#fff"),up(7.6),b)}
  else if(m.deco==="cactus"){const g=mat("#3d8b4a");mk(new T.CylinderGeometry(.6,.7,5.4,8),g,up(2.7));for(const s of[-1,1]){mk(new T.BoxGeometry(1.9,.7,.7),g,p=>{o.position.set(p[0]+s*1.2*p[2],(s>0?2.5:3.2)*p[2],p[1])});mk(new T.CylinderGeometry(.38,.38,2.1,7),g,p=>{o.position.set(p[0]+s*2*p[2],(s>0?3.4:4.1)*p[2],p[1])})}
    mk(new T.DodecahedronGeometry(1.5),mat("#c98246"),p=>{o.position.set(p[0]+5,.4,p[1]+4);o.scale.set(p[2]*1.4,p[2]*.8,p[2])})}
  else if(m.deco==="palm"){mk(new T.CylinderGeometry(.3,.5,8,6),mat("#9a6a3a"),up(4));const f=new T.ConeGeometry(.95,5,4);f.rotateZ(Math.PI/2);f.translate(-2.3,0,0);f.scale(1,.22,1);for(let j=0;j<6;j++)mk(f,mat(j%2?"#2fa757":"#43bd62"),p=>{o.position.y=8*p[2];o.rotation.set(0,j*1.047+p[3]*6,.32,"YXZ")})}
  else{const wt=tex(64,128,(c,w,h)=>{c.fillStyle="#2a3064";c.fillRect(0,0,w,h);const L=["#ffe28a","#ffd05a","#8fe9ff","#39407c","#39407c","#343b75"];for(let y=0;y<10;y++)for(let x=0;x<4;x++){c.fillStyle=L[sr()*L.length|0];c.fillRect(6+x*14,6+y*12,9,7)}}),bw=new T.MeshBasicMaterial({map:wt});
    mk(new T.BoxGeometry(12,1,12),bw,p=>{const h=16+p[3]*p[3]*52;o.scale.set(p[2],h,p[2]);o.position.y=h/2},["#ffffff","#d5d8ff","#ffe0f7","#cfeeff"]);mk(new T.BoxGeometry(12.6,1,12.6),new T.MeshBasicMaterial({color:"#fff"}),p=>{const h=16+p[3]*p[3]*52;o.scale.set(p[2],1,p[2]);o.position.y=h},["#22e6ff","#ff4fd8","#8a7dff"]);
    const st=new T.BufferGeometry(),v=[];for(let i=0;i<260;i++){const a=sr()*6.28,e=.12+sr()*1.2;v.push(cx+Math.cos(a)*Math.cos(e)*600,Math.sin(e)*600,cz+Math.sin(a)*Math.cos(e)*600)}st.setAttribute("position",new T.Float32BufferAttribute(v,3));SC.add(new T.Points(st,new T.PointsMaterial({color:"#fff",size:2,sizeAttenuation:false,fog:false})));add(new T.CircleGeometry(34,28),new T.MeshBasicMaterial({color:"#fff6cf",fog:false}),cx+180,230,cz+560).lookAt(cx,0,cz)}
  if(!city)for(let i=0;i<16;i++){const a=i/16*6.28,h=40+sr()*55,far=m.sea?470:rad+230;if(m.sea&&i%3)continue;add(new T.ConeGeometry(55+sr()*40,h,m.deco==="cactus"?5:6),mat(m.hill[i%2]),cx+Math.cos(a)*far,h/2-6,cz+Math.sin(a)*far)}
  // tribün
  {const q=TR[mod(-12,N)],G=new T.Group();G.position.set(q.x+q.dz*(WALL+3),0,q.z-q.dx*(WALL+3));G.rotation.y=q.a;let ok=1;for(let i=0;i<N;i+=3){const d=Math.hypot(TR[i].x-q.x-q.dz*(WALL+10),TR[i].z-q.z+q.dx*(WALL+10));if(d<WALL+8)ok=0}
    if(ok){SC.add(G);o.rotation.set(0,0,0);const cr=new T.InstancedMesh(new T.BoxGeometry(.9,1.3,.8),mat("#fff"),150);for(let r=0;r<5;r++){add(new T.BoxGeometry(2.4,1.2*(r+1),46),mat(r%2?"#c9ced9":"#e6e9f0"),r*2.4,.6*(r+1),0,G);for(let i=0;i<30;i++){o.position.set(r*2.4,1.2*(r+1)+.6,-22+i*1.5);o.scale.setScalar(.8+sr()*.3);o.updateMatrix();cr.setMatrixAt(r*30+i,o.matrix);cr.setColorAt(r*30+i,new T.Color(COL[sr()*8|0]))}}G.add(cr)}}
  G3=carKit();mapInit()}
// ---------- araba ----------
function carKit(){
const shT=tex(64,64,(c)=>{const g=c.createRadialGradient(32,32,6,32,32,32);g.addColorStop(0,"#000a");g.addColorStop(1,"#0000");c.fillStyle=g;c.fillRect(0,0,64,64)});
const wG=new T.CylinderGeometry(.46,.46,.42,12);wG.rotateZ(Math.PI/2);
function shape(pts,w){const s=new T.Shape();pts.forEach(([z,y],i)=>i?s.lineTo(z,y):s.moveTo(z,y));const g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:true,bevelSize:.07,bevelThickness:.07,bevelSegments:1});g.translate(0,0,-w/2);g.rotateY(-Math.PI/2);return g}
const bG=shape([[-2.1,.42],[2.15,.42],[2.2,.72],[1.1,1],[-1.95,1.12],[-2.15,.9]],1.8),cG=shape([[-1.5,1.05],[.95,1.0],[.25,1.62],[-1.05,1.66]],1.4);
function makeCar(col,name){const G=new T.Group(),B=new T.Group();G.add(B);add(bG,mat(col),0,0,0,B);add(cG,mat("#1c2433"),0,0,0,B);add(new T.BoxGeometry(1.24,.09,1.15),mat(col),0,1.72,-.42,B);
  add(new T.BoxGeometry(2,.1,.5),mat("#14161f"),0,1.62,-2,B);for(const s of[-1,1]){add(new T.BoxGeometry(.1,.5,.35),mat("#14161f"),s*.7,1.36,-2,B);add(new T.BoxGeometry(.42,.2,.1),new T.MeshBasicMaterial({color:"#fffbe0"}),s*.62,.72,2.2,B)}
  add(new T.BoxGeometry(.34,.02,3.6),mat("#fff"),0,1.1,0,B).visible=false;const bl=[-1,1].map(s=>add(new T.BoxGeometry(.5,.2,.1),new T.MeshBasicMaterial({color:"#8c0f1c"}),s*.6,.86,-2.2,B));
  const wh=[[-1,1.35],[1,1.35],[-1,-1.35],[1,-1.35]].map(([s,z])=>{const p=new T.Group();p.position.set(s*1,.46,z);G.add(p);add(wG,mat("#16181f"),0,0,0,p);add(new T.BoxGeometry(.45,.5,.12),mat("#d9dde6"),0,0,0,p);return p});
  const sh=add(new T.PlaneGeometry(3.4,6),new T.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false}),0,.05,0,G);sh.rotation.x=-Math.PI/2;
  const fl=[-1,1].map(s=>{const f=add(new T.ConeGeometry(.24,1.7,6),new T.MeshBasicMaterial({color:"#ffb01c"}),s*.5,.6,-3,B);f.rotation.x=-Math.PI/2;f.visible=false;return f});
  if(name){const t=tex(256,64,(c,w)=>{c.font="900 38px Rubik,Arial,sans-serif";c.textAlign="center";c.lineWidth=9;c.lineJoin="round";c.strokeStyle="#14161f";c.strokeText(name,w/2,44);c.fillStyle="#fff";c.fillText(name,w/2,44)}),s=new T.Sprite(new T.SpriteMaterial({map:t,depthWrite:false}));s.scale.set(5.2,1.3,1);s.position.y=3.1;G.add(s)}
  SC.add(G);return{G,B,bl,wh,fl}}


return makeCar}

// ---------- yarış ----------
const SHOW=-3.9;// seçilen harita ekranı bu ana kadar durur, sonra başlangıç çizgisi ve 3-2-1
function setup(){cars=[];me=null;const n=O.cars.length;
  O.cars.forEach((s,i)=>{const g=mod(-6-Math.floor(i/2)*5-(i%2)*2,N),q=TR[g],o=i%2?3.2:-3.2,mine=s.id===O.me,own=mine||s.bot&&O.host;
    const c={id:s.id,name:s.name,bot:!!s.bot,mine,own,col:COL[s.col%8],x:q.x+q.dz*o,z:q.z-q.dx*o,a:q.a,va:q.a,v:0,st:0,i:g,lap:0,off:o,fr:0,turbo:0,bump:0,fin:0,lane:o,ln:o,skill:.86+((i*37)%11)/100,roll:0,pg:g-N,net:null,ex:0,ez:0,seen:0};
    c.m=G3(c.col,mine?"":c.name);cars.push(c);if(mine)me=c});
  // sayfa yenilendiyse kaldığı yerden devam
  for(const s of O.saved||[]){const c=cars.find(c=>c.id===s[0]);if(c&&c.own)adopt(c,s)}
  view=me||cars[0];camA=view.a;lastN=99;wrong=0;shake=0}
function adopt(c,s){c.x=s[2];c.z=s[3];c.a=s[4];c.v=0;c.va=s[4];c.fin=s[10]||0;const p=s[8];c.i=mod(Math.round(p),N);c.lap=Math.max(0,Math.floor(Math.round(p)/N));c.pass=p>=0?1:0}
const prog=c=>c.fin?1e9-c.fin:c.own?c.lap*N+(c.i>N/2&&c.lap<1&&!c.pass?c.i-N:c.i)+c.fr:c.pg;
const raw=c=>c.lap*N+(c.i>N/2&&c.lap<1&&!c.pass?c.i-N:c.i)+c.fr;
const order=()=>[...cars].sort((a,b)=>prog(b)-prog(a));
function near(c,w){let b=c.i,m=1e9;for(let j=-w;j<=w;j++){const i=mod(c.i+j,N),d=(TR[i].x-c.x)**2+(TR[i].z-c.z)**2;if(d<m){m=d;b=i}}return b}
function side(c){const q=TR[c.i],dx=c.x-q.x,dz=c.z-q.z;c.off=dx*q.dz-dz*q.dx;c.fr=cl((dx*q.dx+dz*q.dz)/2,-.5,.5)}
function locate(c){const b=near(c,7);
  if(c.i>N*.8&&b<N*.2){c.lap+=c.pass||c.lap?1:0;if(!c.pass)c.pass=1;c.i=b;side(c);lapDone(c)}else{if(c.i<N*.2&&b>N*.8){if(c.lap>0)c.lap--;else c.pass=0}c.i=b;side(c)}}
function lapDone(c){if(c.lap>=LAPS&&!c.fin){c.fin=Math.max(.1,clock);if(c.mine){const p=order().indexOf(c)+1;flash(p===1?"KAZANDIN!":p+". OLDUN!",3);p===1?S.win():S.lap();pBuz([80,50,160]);c1();c2()}O.send(states(),true)}
  else if(c.mine&&c.lap>0&&c.lap<LAPS){flash(c.lap===LAPS-1?"SON TUR!":`${c.lap+1}. TUR`,1.4);S.lap()}}
function drive(c,st,gas,brk,d){const off=Math.abs(c.off)>HW+1,top=(c.turbo>0?62:46)*(c.mul||1);
  c.turbo=Math.max(0,c.turbo-d);c.bump=Math.max(0,c.bump-d);
  let ac=0;if(gas)ac+=c.turbo>0?46:22*(1-Math.max(0,c.v)/top)+3;else if(c.turbo>0)ac+=20;if(brk)ac-=c.v>0?44:14;if(!gas&&!brk)ac-=Math.sign(c.v)*7;c.v+=ac*d;
  const lim=off?20:top;if(c.v>lim)c.v-=(c.v-lim)*Math.min(1,d*(off?3.4:1.8));c.v=Math.max(-9,c.v);if(!gas&&!brk&&Math.abs(c.v)<.3)c.v=0;
  c.st+=(st-c.st)*Math.min(1,d*9);const sp=Math.abs(c.v),yaw=c.st*Math.sign(c.v)*2.25*Math.min(1,sp/11)*(1-.32*Math.min(1,sp/60));c.a+=yaw*d;
  const slip=ang(c.a-c.va);c.va+=slip*Math.min(1,d*(off?4:brk&&sp>18?3.2:7)*GR);c.v-=Math.abs(slip)*sp*d*.5;c.slip=slip;
  c.x+=Math.sin(c.va)*c.v*d;c.z+=Math.cos(c.va)*c.v*d;locate(c);
  if(Math.abs(c.off)>WALL-1){const q=TR[c.i],s=Math.sign(c.off),e=Math.abs(c.off)-(WALL-1);c.x-=q.dz*s*e;c.z+=q.dx*s*e;const t=ang(c.va-q.a),dir=Math.cos(t)>=0?q.a:q.a+Math.PI,h=Math.abs(Math.sin(t));if(c.mine&&sp>9&&h>.15&&!c.bump){S.hit();shake=.3;pBuz(50);c.bump=.4}c.v*=1-h*.55*Math.min(1,d*30);c.va=dir;c.a+=ang(dir-c.a)*Math.min(1,d*6)}
  for(const p of PADS){let g=mod(c.i-p.i+N/2,N)-N/2;if(Math.abs(g)<=2&&Math.abs(c.off-p.o)<2.9&&c.turbo<.8){if(c.mine){S.turbo();pBuz(40);flash("TURBO!",.8)}c.turbo=1.3}}}

function bot(c,d){const sp=Math.max(6,c.v),L=Math.round(4+sp*.24);
  c.think=(c.think||0)-d;if(c.think<0){c.think=.5+Math.random()*.7;const k=TR[mod(c.i+12,N)].k;let ln=cl(-k*170,-4.6,4.6)*.8+(Math.random()-.5)*2.4;for(const p of PADS){const g=mod(p.i-c.i,N);if(g>3&&g<28&&Math.random()<.6)ln=p.o}
    for(const o of cars)if(o!==c){const g=mod(o.i-c.i,N);if(g>0&&g<9&&Math.abs(o.off-ln)<2.8&&o.v<c.v+4)ln=o.off>0?o.off-4.2:o.off+4.2}c.ln=cl(ln,-5.6,5.6)}
  c.lane+=cl(c.ln-c.lane,-d*5,d*5);const q=TR[mod(c.i+L,N)],tx=q.x+q.dz*c.lane,tz=q.z-q.dx*c.lane,e=ang(Math.atan2(tx-c.x,tz-c.z)-c.a);
  let k=0;for(let j=2;j<9+sp*.55;j+=2)k=Math.max(k,Math.abs(TR[mod(c.i+j,N)].k));const want=Math.min(60,Math.sqrt(62*(.45+.55*GR)/Math.max(.004,k)))*c.skill;
  // bilgisayar arabaları gerçek oyuncuların ortalamasına ayak uydurur
  let g=0;if(c.bot){const h=cars.filter(o=>!o.bot&&!o.fin&&!o.gone);if(h.length)g=h.reduce((s,o)=>s+prog(o),0)/h.length-raw(c)}c.mul=c.skill*(g>60?1.07:g>25?1.03:g<-90?.86:g<-40?.93:1);
  if(c.v<2&&clock>3){c.stk=(c.stk||0)+d}else c.stk=0;if(c.stk>1.5){const t=TR[c.i];c.x=t.x;c.z=t.z;c.a=c.va=t.a;c.stk=0}
  drive(c,cl(e*3.2,-1,1),c.v<want,c.v>want+6,d)}
// başka telefondan gelen araba: son konumdan ileri tahmin, fark yumuşakça kapanır
function ahead(c){const s=c.net,dt=cl(clock-s[1],0,.45),a=s[4]+c.w*dt,va=s[6]+c.w*dt/2;return[s[2]+Math.sin(va)*s[5]*dt,s[3]+Math.cos(va)*s[5]*dt,a,dt]}
function remote(c,d){if(!c.net)return;const p=ahead(c),k=Math.exp(-d*9);c.ex*=k;c.ez*=k;c.ea=(c.ea||0)*k;c.x=p[0]+c.ex;c.z=p[1]+c.ez;c.a=c.va=p[2]+c.ea;c.v=c.net[5];c.st+=(c.net[7]-c.st)*Math.min(1,d*10);c.turbo=c.net[9]?.2:0;c.pg=c.net[8]+c.v*p[3]/2;
  c.i=mod(Math.round(c.net[8]),N);c.i=near(c,8);side(c);c.gone=performance.now()-c.seen>4000}
function net(list){if(!SC)return;for(const s of list){const c=cars.find(c=>c.id===s[0]);if(!c||c.own||c.net&&s[1]<=c.net[1]&&!(s[10]&&!c.fin))continue;const o=c.net,ox=c.x,oz=c.z,oa=c.a;c.w=o&&s[1]-o[1]>.02&&s[1]-o[1]<.6?cl(ang(s[4]-o[4])/(s[1]-o[1]),-2.6,2.6):0;c.net=s;c.seen=performance.now();if(s[10]&&!c.fin)c.fin=s[10];
    const p=ahead(c);c.ex=ox-p[0];c.ez=oz-p[1];c.ea=ang(oa-p[2]);if(!o||Math.hypot(c.ex,c.ez)>14)c.ex=c.ez=c.ea=0}}
const r2=(v,n)=>Math.round(v*10**n)/10**n;
const states=()=>cars.filter(c=>c.own).map(c=>[c.id,r2(clock,3),r2(c.x,2),r2(c.z,2),r2(ang(c.a),3),r2(c.v,2),r2(ang(c.va),3),r2(c.st,2),r2(raw(c),2),c.turbo>0?1:0,r2(c.fin,2)]);
// çarpışma: herkes yalnızca kendi arabasını iter, karşı taraf da kendininkini
function collide(){for(let i=0;i<cars.length;i++)for(let j=i+1;j<cars.length;j++){const a=cars[i],b=cars[j];if(!a.own&&!b.own||a.gone||b.gone)continue;if(Math.abs(a.x-b.x)>6||Math.abs(a.z-b.z)>6)continue;let hit=0;
  for(const p of[1,-1])for(const q of[1,-1]){const dx=b.x+Math.sin(b.a)*q-a.x-Math.sin(a.a)*p,dz=b.z+Math.cos(b.a)*q-a.z-Math.cos(a.a)*p,D=Math.hypot(dx,dz)||.01;if(D<2.2){const e=(2.2-D)/2,nx=dx/D,nz=dz/D;if(a.own){a.x-=nx*e;a.z-=nz*e}if(b.own){b.x+=nx*e;b.z+=nz*e}hit=[nx,nz]}}
  if(hit){const f=hit[0]*Math.sin(a.a)+hit[1]*Math.cos(a.a),dv=a.v-b.v;if(Math.abs(f)>.6&&dv*f>0){if(a.own)a.v-=dv*.45;if(b.own)b.v+=dv*.45}if((a.mine||b.mine)&&!me.bump){S.hit(Math.min(1,.35+Math.abs(dv)/20));me.bump=.35;shake=.12;pBuz(25)}}}}
function step(d){if(clock<0)return;
  for(const c of cars)if(c.own)c.mine&&!c.fin?drive(c,cl(inp.l-inp.r,-1,1),inp.g,inp.b,d):bot(c,d);collide();
  if(me&&!me.fin){const q=TR[me.i],w=me.v>4&&Math.cos(me.a-q.a)<-.3;wrong=w?wrong+d:0;if(wrong>.8)flash("TERS YÖN!",.5)}}

// ---------- görüntü ----------
function place(d){for(const c of cars){const m=c.m;m.G.visible=!c.gone||c.own;m.G.position.set(c.x,0,c.z);m.G.rotation.y=c.a;if(!m.tag)m.tag=m.G.children.find(o=>o.isSprite)||{};m.tag.visible=(c.x-CAM.position.x)**2+(c.z-CAM.position.z)**2>110;c.roll+=(-(c.st||0)*Math.min(1,c.v/30)*.09-c.roll)*Math.min(1,d*8);m.B.rotation.z=c.roll;m.B.position.y=Math.abs(c.off)>HW+1&&c.v>5?Math.random()*.09:0;
    m.wh.forEach((w,i)=>{w.rotation.order="YXZ";if(i<2)w.rotation.y=(c.st||0)*.4;w.rotation.x+=c.v*d/.46});const br=c.mine?inp.b:0;m.bl.forEach(b=>b.material.color.set(br?"#ff3b3b":"#8c0f1c"));m.fl.forEach(f=>{f.visible=c.turbo>0;f.scale.y=.7+Math.random()*.6})}
  if(!me)view=order().find(c=>!c.fin)||view;// izleyici öndeki arabayı izler
  const v=view,por=innerHeight>innerWidth,sp=Math.min(1,Math.max(0,v.v)/60);
  camA+=ang((v.fin?v.a+.5:v.a)-camA)*Math.min(1,d*5.5);const back=por?10.5:8.6,up=por?6:4.3;
  CAM.position.set(v.x-Math.sin(camA)*back,up,v.z-Math.cos(camA)*back);if(shake>0&&!RM){CAM.position.x+=(Math.random()-.5)*shake*1.6;CAM.position.y+=(Math.random()-.5)*shake*1.6}shake=Math.max(0,shake-d);
  CAM.lookAt(v.x+Math.sin(camA)*9,por?.2:1.3,v.z+Math.cos(camA)*9);const f=(por?74:60)+sp*13+(v.turbo>0?6:0);CAM.fov+=(f-CAM.fov)*Math.min(1,d*4);CAM.updateProjectionMatrix()}
let mt=0;const flash=(s,t)=>{const m=$("msg");m.textContent=s;m.className=String(s).length>7?"s":"";mt=t};
let mc=null,MX,MZ,hudT=0;
function mapInit(){mc=$("map").getContext("2d");const xs=TR.map(q=>q.x),zs=TR.map(q=>q.z),x0=Math.min(...xs),z0=Math.min(...zs),w=Math.max(...xs)-x0,h=Math.max(...zs)-z0,ms=176/Math.max(w,h);MX=x=>104+(x-x0-w/2)*ms;MZ=z=>104+(z-z0-h/2)*ms}
function hud(d){mt-=d;if(mt<0&&$("msg").textContent)$("msg").textContent="";hudT-=d;if(hudT>0)return;hudT=.1;const o=order(),v=view;
  $("pos").innerHTML=me?`${o.indexOf(me)+1}.<small> / ${cars.length}</small>`:"<small>İzliyorsun</small>";$("lap").textContent=`Tur ${cl(Math.floor((v.own?raw(v):v.pg)/N)+1,1,LAPS)}/${LAPS}`;$("tm").textContent=mm(me&&me.fin||Math.max(0,clock));$("spd").innerHTML=`${Math.round(Math.abs(v.v)*3.9)}<small>km/s</small>`;
  mc.clearRect(0,0,208,208);mc.lineWidth=9;mc.lineJoin="round";mc.strokeStyle="#ffffffd0";mc.beginPath();TR.forEach((q,i)=>i?mc.lineTo(MX(q.x),MZ(q.z)):mc.moveTo(MX(q.x),MZ(q.z)));mc.closePath();mc.stroke();
  for(const c of[...cars.filter(c=>!c.mine&&!c.gone),...(me?[me]:[])]){mc.fillStyle=c.col;mc.strokeStyle=c.mine?"#fff":"#14161f";mc.lineWidth=c.mine?4:2;mc.beginPath();mc.arc(MX(c.x),MZ(c.z),c.mine?10:7,0,7);mc.fill();mc.stroke()}
  const left=O.left?O.left():null,fin=me&&me.fin&&clock>me.fin+1.8;$("note").textContent=left!==null&&left>=0&&!(me&&me.fin)?`Yarış ${Math.ceil(left)} sn sonra bitiyor`:"";
  $("end").hidden=!fin;$("pl").hidden=$("pr").hidden=!me||!!me.fin;$("pl").style.display=$("pr").style.display=!me||me.fin?"none":"";$("spd").style.display=fin?"none":"";
  if(fin){const mp=o.indexOf(me);$("egz").textContent=mp?"Pes etmek yok! 💪 "+O.gaz(mp+N):"";$("ett").textContent=left!==null&&left>=0?`Diğerleri bekleniyor (${Math.ceil(left)} sn)`:"Diğerleri bekleniyor";$("res").replaceChildren(...o.map((c,i)=>{const l=document.createElement("li");if(c.mine)l.className="me";l.append(...[`${i+1}.`,null,(c.bot?"🤖 ":"")+c.name,c.fin?mm(c.fin):c.gone?"ayrıldı":`${cl(Math.floor((c.own?raw(c):c.pg)/N)+1,1,LAPS)}. turda`].map((t,k)=>{const e=document.createElement(k===1?"i":"span");if(k===1)e.style.background=c.col;else e.textContent=t;return e}));return l}))}
  $("snd").textContent=O.snd()?"Ses açık":"Ses kapalı"}

// ---------- ses ----------
let ac=null,son=true,eng=null;const pBuz=p=>{if(O&&!O.vib())return;try{navigator.vibrate&&navigator.vibrate(p)}catch{}};
function init(){if(!O.snd())return;try{ac=ac||window.firiSnd&&firiSnd.ctx||new(window.AudioContext||webkitAudioContext)();if(ac.state==="suspended")ac.resume();if(!eng){const o=ac.createOscillator(),o2=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();o.type="sawtooth";o2.type="square";f.type="lowpass";f.frequency.value=500;g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g).connect(ac.destination);o.start();o2.start();eng={o,o2,f,g}}}catch{}}
function tone(f,d,ty,v,at=0,to){if(!ac||!son)return;const s=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+d)}
function noise(d,v,fr){if(!ac||!son)return;const n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),q=b.getChannelData(0);for(let i=0;i<n;i++)q[i]=(Math.random()*2-1)*(1-i/n);const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type="lowpass";f.frequency.value=fr;g.gain.value=v;s.connect(f).connect(g).connect(ac.destination);s.start()}

const S={beep:g=>tone(g?880:440,g?.6:.22,"square",.1),hit:(k=1)=>{noise(.18,.4*k,700);tone(110,.18,"sine",.3*k,0,45)},turbo:()=>{noise(.7,.2,2600);tone(220,.6,"sawtooth",.08,0,900)},lap:()=>[659,880].forEach((f,i)=>tone(f,.25,"triangle",.2,i*.12)),win:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,.35,"triangle",.2,i*.11))};

function engine(){if(!eng||!ac)return;const on=run&&son&&O&&!document.hidden&&!$("g").hidden&&me&&!me.fin&&clock>-3.2,v=on?Math.abs(me.v):0,gr=v<14?v/14:v<28?.45+(v-14)/26:.55+(v-28)/50,f=55+gr*120+(inp.g?8:0),t=ac.currentTime;eng.o.frequency.setTargetAtTime(f,t,.05);eng.o2.frequency.setTargetAtTime(f/2,t,.05);eng.f.frequency.setTargetAtTime(350+gr*900+(inp.g?300:0),t,.08);eng.g.gain.setTargetAtTime(on?(inp.g?.055:.03):0,t,.06)}
function quiet(){if(eng&&ac)eng.g.gain.setTargetAtTime(0,ac.currentTime,.03)}

// ---------- kumanda ----------
function pad(el,ids,keys){const P=new Map(),upd=()=>{ids.forEach((id,i)=>{const on=[...P.values()].includes(i);inp[keys[i]]=on?1:0;$(id).classList.toggle("on",on)})},side=e=>{const r=el.getBoundingClientRect();return e.clientX<r.left+r.width/2?0:1};
  el.addEventListener("pointerdown",e=>{e.preventDefault();init();try{el.setPointerCapture(e.pointerId)}catch{}P.set(e.pointerId,side(e));upd()});el.addEventListener("pointermove",e=>{if(P.has(e.pointerId)){P.set(e.pointerId,side(e));upd()}});
  for(const n of["pointerup","pointercancel","lostpointercapture"])el.addEventListener(n,e=>{P.delete(e.pointerId);upd()});return()=>{P.clear();upd()}}

const KEY={ArrowLeft:"l",KeyA:"l",ArrowRight:"r",KeyD:"r",ArrowUp:"g",KeyW:"g",ArrowDown:"b",KeyS:"b",Space:"b"};
function dom(){if($("g"))return;const st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);const g=document.createElement("div");g.id="gz-g";g.innerHTML=`<div class="hud"><div><div id="gz-pos"></div><div id="gz-lap"></div><div id="gz-tm"></div></div><canvas id="gz-map" width="208" height="208"></canvas></div><button id="gz-back">← Çık</button><button id="gz-snd">Ses açık</button><div id="gz-note"></div><div id="gz-msg"></div><div id="gz-spd"></div>
<div class="pad" id="gz-pl"><div id="gz-lt"><svg viewBox="0 0 24 24"><path d="M17 3v18L4 12z"/></svg></div><div id="gz-rt"><svg viewBox="0 0 24 24"><path d="M7 3v18l13-9z"/></svg></div></div><div class="pad" id="gz-pr"><div id="gz-brk">FREN</div><div id="gz-gas">GAZ</div></div><div id="gz-end" hidden><div id="gz-egz"></div><b id="gz-ett"></b><ol id="gz-res"></ol></div><div id="gz-load"></div>`;document.body.appendChild(g);
  c1=pad($("pl"),["lt","rt"],["l","r"]);c2=pad($("pr"),["brk","gas"],["b","g"]);$("back").onclick=()=>O&&O.exit();$("snd").onclick=()=>{O&&O.sndT();init()};
  for(const[n,v]of[["keydown",1],["keyup",0]])addEventListener(n,e=>{const k=KEY[e.code];if(k&&run&&!$("g").hidden){e.preventDefault();inp[k]=v;$({l:"lt",r:"rt",g:"gas",b:"brk"}[k]).classList.toggle("on",!!v)}});
  g.addEventListener("contextmenu",e=>e.preventDefault());g.addEventListener("touchmove",e=>e.preventDefault(),{passive:false});
  document.addEventListener("visibilitychange",()=>{if(document.hidden){c1();c2();quiet()}})}

// ---------- döngü ----------
let vw=0,vh=0,pr=Math.min(1.75,devicePixelRatio||1),last=0,acc=0,slow=0,sendT=0,saveT=0;
function size(){const w=innerWidth,h=innerHeight;if(w===vw&&h===vh)return;vw=w;vh=h;R.setPixelRatio(pr);R.setSize(w,h,false);CAM.aspect=w/h;CAM.updateProjectionMatrix()}
function loop(n,k){if(k!==run)return;requestAnimationFrame(t=>loop(t,k));const d=Math.min(.1,Math.max(0,(n-last)/1000)||0);last=n;frame(d,true)}
function frame(d,draw){son=O.snd();clock=O.clock();if(clock>=SHOW&&!$("load").hidden)$("load").hidden=true;acc+=d;for(const c of cars)if(!c.own)remote(c,d);while(acc>=1/60){step(1/60);acc-=1/60}
  if(clock<.6&&clock>-3.05){const n=Math.ceil(-clock);if(n!==lastN&&(n>0||lastN!==99)){lastN=n;if(n>0){flash(n,.9);S.beep(0)}else{flash("GAZLA!",1);S.beep(1);pBuz(90)}}}
  else if(clock<=-3.05){$("msg").textContent=M.e+" "+M.n;$("msg").className="s";mt=.2}
  sendT-=d;if(sendT<=0){sendT=.08;if(cars.some(c=>c.own))O.send(states())}saveT-=d;if(saveT<=0){saveT=1;if(clock>0)O.save(states())}
  if(!draw||$("g").hidden)return;size();place(d);hud(d);engine();R.render(SC,CAM);
  if(d>.028)slow+=d;else slow=Math.max(0,slow-d);if(slow>2.5&&pr>.9){pr=Math.max(.9,pr-.3);slow=0;vw=0}}
let want=null;
// o: {key,map,cars:[{id,name,col,bot}],me,host,saved,clock(),send(l,now),save(l),left(),snd(),vib(),sndT(),exit()}
function start(o){dom();const g=$("g");O=o;want=o.key;run=0;g.hidden=false;$("load").hidden=false;{const m=MAPS[o.map]||MAPS[0];$("load").innerHTML=`<div class="rv"><small>🗳️ Seçilen harita</small>${svg(MAPS.indexOf(m))}<h1>${m.e} ${m.n}</h1><p>${m.d}${o.votes?` · ${o.votes} oy`:""}</p></div>`}$("end").hidden=true;$("msg").textContent="";document.documentElement.style.overflow="hidden";
  load().then(()=>{if(want!==o.key)return;if(!R){T=window.THREE;T.ColorManagement.legacyMode=false;T.ColorManagement.enabled=true;R=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance"});R.outputEncoding=T.sRGBEncoding;CAM=new T.PerspectiveCamera(62,1,.3,900);g.prepend(R.domElement)}
    M=MAPS[o.map]||MAPS[0];world(M);setup();c1();c2();init();vw=0;acc=0;last=performance.now();run=Date.now();const k=run;requestAnimationFrame(t=>loop(t,k))})
  .catch(e=>{console.error(e);if(want===o.key){$("load").textContent="Pist yüklenemedi. İnternetini kontrol et, tekrar deneniyor…";setTimeout(()=>{if(want===o.key)start(o)},2500)}})}
function stop(){want=null;run=0;quiet();if($("g")){$("g").hidden=true;c1();c2()}cars=[];me=null;drop();document.documentElement.style.overflow=""}
function hide(h){if(!$("g")||!want)return;if($("g").hidden!==h){$("g").hidden=h;c1();c2();if(h)quiet();else last=performance.now();document.documentElement.style.overflow=h?"":"hidden"}}
window.GAZLA={MAPS,COL,LAPS,svg,load,start,stop,hide,net,mm,key:()=>want};
})();
