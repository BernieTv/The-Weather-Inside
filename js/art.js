/* The Weather Inside — the painted world: ground, props, figures */
(()=>{const G=window.G,TAU=Math.PI*2,INK='#12141a';
let ctx=null;G.setCtx=c=>{ctx=c};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const rnd=(a,b)=>a+Math.random()*(b-a),pick=G.pick;
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hashI(x,y){let h=(Math.imul(x,374761393)+Math.imul(y,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return(h^(h>>>16))>>>0}

/* ── drawing primitives ── */
function E(x,y,rx,ry,fill,rot=0){ctx.fillStyle=fill;ctx.beginPath();ctx.ellipse(x,y,Math.abs(rx),Math.abs(ry),rot,0,TAU);ctx.fill()}
function C(x,y,r,fill,stroke,lw=1.6){ctx.beginPath();ctx.arc(x,y,Math.abs(r),0,TAU);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
function P(pts,fill,stroke,lw=1.6){ctx.beginPath();ctx.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.lineJoin='round';ctx.stroke()}}
function S(pts,fill,stroke,lw=1.6){const n=pts.length/2;ctx.beginPath();
  let lx=pts[(n-1)*2],ly=pts[(n-1)*2+1];ctx.moveTo((lx+pts[0])/2,(ly+pts[1])/2);
  for(let i=0;i<n;i++){const x=pts[i*2],y=pts[i*2+1],nx=pts[((i+1)%n)*2],ny=pts[((i+1)%n)*2+1];ctx.quadraticCurveTo(x,y,(x+nx)/2,(y+ny)/2)}
  ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
function L(x1,y1,x2,y2,w,c,ink=true){ctx.lineCap='round';if(ink){ctx.strokeStyle=INK;ctx.lineWidth=w+2.6;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
  ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
function R(x,y,w,h,fill,stroke,lw=1.6){if(fill){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.lineJoin='round';ctx.strokeRect(x,y,w,h)}}
G.prim={E,C,P,S,L,R};

/* ── ground textures ── */
function speckle(g,w,h,n,cols,a0,a1){for(let i=0;i<n;i++){g.globalAlpha=rnd(a0,a1);g.fillStyle=pick(cols);const x=rnd(0,w),y=rnd(0,h);g.save();g.translate(x,y);g.rotate(rnd(0,TAU));g.fillRect(-rnd(2,10),-1,rnd(4,20),rnd(1,3));g.restore()}g.globalAlpha=1}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.lineTo(x+w-r,y);g.quadraticCurveTo(x+w,y,x+w,y+r);g.lineTo(x+w,y+h-r);g.quadraticCurveTo(x+w,y+h,x+w-r,y+h);g.lineTo(x+r,y+h);g.quadraticCurveTo(x,y+h,x,y+h-r);g.lineTo(x,y+r);g.quadraticCurveTo(x,y,x+r,y);g.closePath()}
const cobble=mk(512,512),flag=mk(512,512),asphalt=mk(256,256);
(function(){
  let g=cobble.getContext('2d');g.fillStyle='#22262c';g.fillRect(0,0,512,512);
  const cols=['#5a626c','#4f5761','#646b73','#59616f','#4a5360','#65686a','#5d6770','#52606a','#566068','#6a6259','#48525c','#5b6570','#505a66'];
  for(let r=0;r<32;r++)for(let c=-1;c<16;c++){
    const x=c*32+(r%2)*16+rnd(-1,1),y=r*16;
    for(const ox of [0,512]){if(x+ox>514||x+ox+32<-2)continue;
      g.fillStyle=pick(cols);g.globalAlpha=rnd(.82,1);rr(g,x+ox+1.5,y+1.5,29,13,4.5);g.fill();
      g.globalAlpha=.16;g.fillStyle='#cfe0ee';rr(g,x+ox+3,y+2.5,22,3.4,1.6);g.fill();
      g.globalAlpha=.22;g.fillStyle='#0c0e12';rr(g,x+ox+4,y+10.5,24,3,1.5);g.fill()}
    g.globalAlpha=1}
  speckle(g,512,512,900,['#2b3038','#727a84','#3a3f38','#6a5a44'],.1,.3);
  g=flag.getContext('2d');g.fillStyle='#1f2328';g.fillRect(0,0,512,512);
  const fc=['#636a6a','#5a6266','#6c7070','#586060','#707468','#5f6870'];
  for(let r=0;r<8;r++)for(let c=-1;c<4;c++){const x=c*128+(r%2)*64,y=r*64;
    for(const ox of [0,512]){g.fillStyle=pick(fc);rr(g,x+ox+2,y+2,124,60,3);g.fill();
      g.globalAlpha=.12;g.fillStyle='#dfe8ee';g.fillRect(x+ox+5,y+4,110,3);g.globalAlpha=1}}
  speckle(g,512,512,700,['#2b3038','#80868a','#4a5148'],.1,.28);
  g.strokeStyle='rgba(15,17,20,.6)';g.lineWidth=1.3;for(let i=0;i<14;i++){let x=rnd(0,512),y=rnd(0,512);g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++){x+=rnd(-22,22);y+=rnd(-14,14);g.lineTo(x,y)}g.stroke()}
  g=asphalt.getContext('2d');g.fillStyle='#24272d';g.fillRect(0,0,256,256);speckle(g,256,256,900,['#30343b','#1a1c21','#3b4048','#2a2f36'],.3,.7);
})();
let pats=null;
function patterns(){if(!pats){pats={cobble:ctx.createPattern(cobble,'repeat'),flag:ctx.createPattern(flag,'repeat'),asphalt:ctx.createPattern(asphalt,'repeat')};
  try{pats.cobble.setTransform(new DOMMatrix().scale(.62,.62));pats.flag.setTransform(new DOMMatrix().scale(.7,.7))}catch(e){}}return pats}

/* ── the world, generated per cell ── */
const CS=G.CS=520,ROADP=G.ROADP=2080,ROADO=1040,ROADW=118;
G.roadY=y=>Math.round((y-ROADO)/ROADP)*ROADP+ROADO;
const inRoad=y=>Math.abs(y-G.roadY(y))<ROADW+40;
const cells=new Map();
const LEAF=['#c2562a','#d88a2c','#99331f','#e3ad45','#7a3c26','#b8742a'];
const CARC=['#b88a2c','#2f6f70','#7a2632','#51607a','#8a8f96'];
const SLOGANS=['BREATHE','CALL HER','NOT TODAY','YOU ARE HERE','STAY','EAT SOMETHING','IT PASSES'];
G.cell=(cx,cy)=>{
  const key=cx*65537+cy;let c=cells.get(key);if(c)return c;
  if(cells.size>900)cells.clear();
  const r=rng(hashI(cx,cy)),x0=cx*CS,y0=cy*CS;
  c={cx,cy,x0,y0,items:[],deco:[],cols:[],lights:[],canopy:[]};
  const pos=()=>[x0+70+r()*(CS-140),y0+70+r()*(CS-140)];
  const add=(k,x,y,rad,extra)=>{const it=Object.assign({k,x,y,r:rad,s:r()},extra||{});c.items.push(it);if(rad)c.cols.push(it);return it};
  const lamp=(x,y)=>{add('lamp',x,y,6,{f:r()<.5?1:-1});c.lights.push({x:x,y:y+8,r:330,c:[255,190,110],a:.95,fl:r()*10})};
  const tree=(x,y)=>{const bl=[];const bare=r()<.2,n=bare?3:9+(r()*5|0);for(let i=0;i<n;i++){const a=r()*TAU,d=r()*46;bl.push({dx:Math.cos(a)*d,dy:Math.sin(a)*d*.55-r()*18,r:18+r()*20,c:LEAF[(r()*LEAF.length)|0]})}
    add('tree',x,y,10,{bl});c.canopy.push({x,y,bl});
    for(let i=0;i<16;i++)c.deco.push({k:'leaf',x:x+(r()-.5)*190,y:y+(r()-.5)*110+10,a:r()*TAU,c:LEAF[(r()*LEAF.length)|0]})};
  let [x,y]=pos();const t=r(),road=inRoad(y),home=cx===0&&cy===0;
  if(home){x=x0+260;y=y0+190;add('fountain',x,y,62);c.lights.push({x,y,r:300,c:[120,220,225],a:.5,fl:0});lamp(x0+90,y0+330);lamp(x0+440,y0+90)}
  else if(road){/* nothing stands on the rails */}
  else if(t<.2)lamp(x,y);
  else if(t<.37){tree(x,y);if(r()<.5){const [a,b]=pos();if(!inRoad(b)&&Math.hypot(a-x,b-y)>120)tree(a,b)}}
  else if(t<.45){add('bench',x,y,0,{f:r()<.5?1:-1});lamp(x+60,y-22)}
  else if(t<.52)add('kiosk',x,y,40,{c:r()<.5?'#2f5560':'#5a3f55'});
  else if(t<.6){const f=r()<.5?1:-1;const it=add('car',x,y,0,{f,c:CARC[(r()*CARC.length)|0]});c.cols.push({x:x-30,y:y-6,r:25},{x:x+30,y:y-6,r:25})}
  else if(t<.65)add('statue',x,y,24);
  else if(t<.675){add('fountain',x,y,62);c.lights.push({x,y,r:300,c:[120,220,225],a:.5,fl:0})}
  else if(t<.76){add('barrel',x,y,11);c.lights.push({x,y:y-6,r:270,c:[255,140,60],a:1,fl:r()*10,fire:true})}
  else if(t<.82)c.deco.push({k:'manhole',x,y,s:r()});
  // ground dressing
  if(r()<.14&&!home)c.deco.unshift({k:'plaza',x:x0+60+r()*80,y:y0+60+r()*80,w:260+r()*120,h:200+r()*120});
  if(r()<.1)c.deco.push({k:'medal',x:x0+CS/2,y:y0+CS/2,s:r()});
  c.deco.push({k:'tint',x:x0+r()*CS,y:y0+r()*CS,rx:160+r()*200,ry:90+r()*120,c:['#1c3a4a','#4a3520','#2c3a2a','#3a2c44'][(r()*4)|0],a:r()*TAU});
  const np=(r()*4)|0;for(let i=0;i<np;i++){const [a,b]=pos();c.deco.push({k:'puddle',x:a,y:b,rx:34+r()*70,ry:16+r()*26,a:(r()-.5)*.6,s:r()})}
  const nn=(r()*3)|0;for(let i=0;i<nn;i++){const [a,b]=pos();c.deco.push({k:'paper',x:a,y:b,a:r()*TAU})}
  const nt=(r()*5)|0;for(let i=0;i<nt;i++){const [a,b]=pos();c.deco.push({k:'tuft',x:a,y:b,s:r()})}
  if(r()<.07){const [a,b]=pos();if(!inRoad(b))c.deco.push({k:'slogan',x:a,y:b,t:SLOGANS[(r()*SLOGANS.length)|0],a:(r()-.5)*.5})}
  if(r()<.05){const [a,b]=pos();if(!inRoad(b))c.deco.push({k:'chalk',x:a,y:b,a:(r()-.5)*.8})}
  cells.set(key,c);return c;
};

/* ── ground pass ── */
G.drawGround=(x0,y0,x1,y1,T)=>{
  const pt=patterns();
  ctx.fillStyle=pt.cobble;ctx.fillRect(x0-4,y0-4,x1-x0+8,y1-y0+8);
  const cx0=Math.floor(x0/CS)-1,cx1=Math.floor(x1/CS)+1,cy0=Math.floor(y0/CS)-1,cy1=Math.floor(y1/CS)+1;
  const vis=[];for(let cx=cx0;cx<=cx1;cx++)for(let cy=cy0;cy<=cy1;cy++)vis.push(G.cell(cx,cy));
  for(const c of vis)for(const d of c.deco){
    if(d.k==='plaza'){ctx.fillStyle=pt.flag;ctx.fillRect(d.x,d.y,d.w,d.h);ctx.strokeStyle='#8a8f96';ctx.lineWidth=7;ctx.strokeRect(d.x,d.y,d.w,d.h);ctx.strokeStyle='#16181c';ctx.lineWidth=1.5;ctx.strokeRect(d.x-4,d.y-4,d.w+8,d.h+8)}
    else if(d.k==='medal'){for(let i=4;i>0;i--){ctx.strokeStyle=i%2?'#7d858e':'#3d444c';ctx.lineWidth=11;ctx.beginPath();ctx.ellipse(d.x,d.y,i*34,i*21,0,0,TAU);ctx.stroke()}E(d.x,d.y,20,12,'#8a6a3c')}
    else if(d.k==='tint'){ctx.globalAlpha=.16;E(d.x,d.y,d.rx,d.ry,d.c,d.a);E(d.x+20,d.y+10,d.rx*.7,d.ry*.7,d.c,d.a);E(d.x-10,d.y,d.rx*.4,d.ry*.4,d.c,d.a);ctx.globalAlpha=1}
  }
  // tram roads
  for(let ry=G.roadY(y0-200);ry<=y1+200;ry+=ROADP){
    ctx.fillStyle=pt.asphalt;ctx.fillRect(x0-4,ry-ROADW,x1-x0+8,ROADW*2);
    ctx.fillStyle='#868c94';ctx.fillRect(x0-4,ry-ROADW-7,x1-x0+8,7);ctx.fillRect(x0-4,ry+ROADW,x1-x0+8,9);
    ctx.fillStyle='#3a3e45';ctx.fillRect(x0-4,ry+ROADW+9,x1-x0+8,3);
    // sleepers and rails
    ctx.fillStyle='rgba(60,52,44,.7)';for(let sx=Math.floor(x0/46)*46;sx<x1;sx+=46)ctx.fillRect(sx,ry-34,13,68);
    for(const o of[-24,24]){ctx.fillStyle='#0f1114';ctx.fillRect(x0-4,ry+o-5,x1-x0+8,10);ctx.fillStyle='#8f9aa6';ctx.fillRect(x0-4,ry+o-2.5,x1-x0+8,3.4);ctx.fillStyle='#d6e2ee';ctx.fillRect(x0-4,ry+o-2.5,x1-x0+8,1)}
    // crossings
    for(let zx=Math.floor(x0/1040)*1040;zx<x1+200;zx+=1040){ctx.fillStyle='rgba(222,216,200,.42)';for(let i=0;i<7;i++)ctx.fillRect(zx+i*30,ry-ROADW+10,17,ROADW*2-20)}
  }
  for(const c of vis)for(const d of c.deco){
    if(d.x<x0-260||d.x>x1+260||d.y<y0-200||d.y>y1+200)continue;
    switch(d.k){
      case 'puddle':ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.a);E(0,0,d.rx,d.ry,'rgba(16,26,40,.72)');E(-d.rx*.1,-d.ry*.15,d.rx*.78,d.ry*.62,'rgba(40,66,92,.55)');E(-d.rx*.25,-d.ry*.3,d.rx*.4,d.ry*.25,'rgba(120,160,190,.22)');
        {const ph=(T*.8+d.s*7)%1;ctx.strokeStyle=`rgba(190,215,235,${.4*(1-ph)})`;ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(d.rx*(d.s-.5),0,d.rx*.45*ph+1,d.ry*.45*ph+1,0,0,TAU);ctx.stroke();
         const p2=(T*.6+d.s*3)%1;ctx.strokeStyle=`rgba(190,215,235,${.3*(1-p2)})`;ctx.beginPath();ctx.ellipse(-d.rx*.3,d.ry*.2,d.rx*.3*p2+1,d.ry*.3*p2+1,0,0,TAU);ctx.stroke()}
        ctx.restore();break;
      case 'paper':ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.a);R(-9,-6,18,12,'#d8d0bb',INK,1);ctx.fillStyle='#77735f';ctx.fillRect(-7,-4,14,1.4);ctx.fillRect(-7,-1,10,1.2);ctx.fillRect(-7,2,12,1.2);ctx.restore();break;
      case 'tuft':ctx.strokeStyle='#4f6a3c';ctx.lineWidth=1.8;ctx.lineCap='round';for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(d.x+i*2,d.y);ctx.lineTo(d.x+i*4+Math.sin(T*2+d.s*9+i)*1.5,d.y-7-d.s*5);ctx.stroke()}break;
      case 'leaf':E(d.x,d.y,5,2.6,d.c,d.a);break;
      case 'manhole':E(d.x,d.y,25,15,'#0d0f12');E(d.x,d.y,22,13,'#33383f');ctx.strokeStyle='#15171b';ctx.lineWidth=2;for(let i=-2;i<=2;i++){ctx.beginPath();ctx.moveTo(d.x-18,d.y+i*4.4);ctx.lineTo(d.x+18,d.y+i*4.4);ctx.stroke()}break;
      case 'slogan':ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.a);ctx.scale(1,.62);ctx.font="600 46px Oswald,'Arial Narrow',sans-serif";ctx.textAlign='center';ctx.fillStyle='rgba(226,220,204,.3)';ctx.fillText(d.t,0,0);ctx.restore();break;
      case 'chalk':ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.a);ctx.scale(1,.62);ctx.strokeStyle='rgba(236,226,236,.4)';ctx.lineWidth=2.4;for(let i=0;i<5;i++)ctx.strokeRect(i*26-65,-13,26,26);ctx.strokeRect(65,-26,26,26);ctx.strokeRect(65,0,26,26);ctx.restore();break;
    }}
  return vis;
};

/* ── standing props (y-sorted) ── */
G.drawItem=(it,T,ring)=>{
  const x=it.x,y=it.y;
  switch(it.k){
    case 'lamp':{const f=it.f;E(x+5,y+4,16,6,'rgba(0,0,0,.4)');L(x,y,x,y-108,4.2,'#22272e');E(x,y,7,3.4,'#22272e');R(x-4,y-14,8,12,'#2b3139',INK,1.2);
      ctx.strokeStyle=INK;ctx.lineWidth=6.4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y-106);ctx.quadraticCurveTo(x,y-126,x+16*f,y-122);ctx.stroke();
      ctx.strokeStyle='#22272e';ctx.lineWidth=3.6;ctx.stroke();
      P([x+16*f-8,y-122,x+16*f+8,y-122,x+16*f+5,y-106,x+16*f-5,y-106],'#ffdf9a',INK,1.6);P([x+16*f-10,y-122,x+16*f+10,y-122,x+16*f,y-130],'#22272e',INK,1.2);break}
    case 'tree':{E(x+10,y+6,70,26,'rgba(0,0,0,.3)');L(x,y,x-3,y-64,10,'#2b201b');L(x-3,y-56,x-26,y-88,5,'#2b201b');L(x-2,y-60,x+22,y-94,5,'#2b201b');L(x-3,y-64,x-2,y-104,5,'#2b201b');
      ctx.strokeStyle='#4a3a30';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x-2,y-8);ctx.lineTo(x-4,y-50);ctx.stroke();break}
    case 'bench':{E(x,y+2,40,8,'rgba(0,0,0,.35)');L(x-26,y,x-26,y-14,3,'#1c2026');L(x+26,y,x+26,y-14,3,'#1c2026');
      R(x-32,y-36,64,6,'#7e5a38',INK,1.3);R(x-32,y-28,64,6,'#6f4e30',INK,1.3);P([x-32,y-18,x+32,y-18,x+35,y-9,x-35,y-9],'#8a6540',INK,1.4);break}
    case 'kiosk':{E(x+6,y+4,58,16,'rgba(0,0,0,.4)');R(x-44,y-96,88,96,it.c,INK,2);ctx.fillStyle='rgba(0,0,0,.22)';for(let i=0;i<6;i++)ctx.fillRect(x-36,y-62+i*9,72,3);
      R(x-36,y-66,72,56,null,INK,1.4);R(x-44,y-112,88,16,'#e2d8bf',INK,1.6);ctx.font="600 12px Oswald,sans-serif";ctx.textAlign='center';ctx.fillStyle='#2a2420';ctx.fillText('NEWS · TOBACCO',x,y-100);
      for(let i=0;i<8;i++)P([x-52+i*13,y-96,x-39+i*13,y-96,x-41+i*13,y-78,x-56+i*13,y-78],i%2?'#e2d8bf':'#b3443a',INK,1.1);
      R(x+14,y-58,20,28,'#d8cfb6',INK,1);C(x+24,y-46,6,'#b3443a');break}
    case 'car':{ctx.save();ctx.translate(x,y);ctx.scale(it.f,1);E(0,2,72,13,'rgba(0,0,0,.45)');
      S([-66,-8,-68,-30,-44,-36,-30,-56,24,-56,42,-36,64,-32,68,-8],it.c,INK,2);
      P([-26,-51,-2,-51,-2,-37,-38,-37],'#16222f',INK,1.2);P([3,-51,21,-51,34,-37,3,-37],'#16222f',INK,1.2);
      ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-24,-55);ctx.lineTo(20,-55);ctx.stroke();ctx.beginPath();ctx.moveTo(-22,-48);ctx.lineTo(-10,-40);ctx.stroke();
      ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(-66,-16,132,8);R(-70,-13,6,6,'#9aa0a6',INK,1);R(64,-13,6,6,'#9aa0a6',INK,1);
      C(-40,-7,11,'#111317',INK);C(-40,-7,4.5,'#7c8288');C(40,-7,11,'#111317',INK);C(40,-7,4.5,'#7c8288');C(63,-25,3.2,'#f6e2a0',INK,1);ctx.restore();break}
    case 'statue':{E(x+6,y+4,34,11,'rgba(0,0,0,.4)');R(x-20,y-44,40,44,'#727780',INK,1.8);R(x-24,y-52,48,9,'#8a9098',INK,1.6);R(x-13,y-34,26,10,'#5a5f68');
      const b='#4f7f6e';L(x-5,y-52,x-5,y-76,6,b);L(x+5,y-52,x+5,y-76,6,b);S([x-11,y-106,x+11,y-106,x+12,y-74,x-12,y-74],b,INK);L(x+9,y-102,x+24,y-128,5,b);L(x-9,y-102,x-14,y-80,5,b);
      C(x,y-113,7.5,b,INK);ctx.strokeStyle='rgba(200,235,220,.45)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x-4,y-104);ctx.lineTo(x-5,y-80);ctx.stroke();
      E(x+2,y-122,4.5,3,'#8a8f98');C(x+6,y-124,2,'#8a8f98');break}
    case 'fountain':{E(x,y+14,104,62,'rgba(0,0,0,.42)');E(x,y+9,98,60,'#4a4f58');ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y+9,98,60,0,0,TAU);ctx.stroke();
      E(x,y,98,60,'#8d939c');ctx.beginPath();ctx.ellipse(x,y,98,60,0,0,TAU);ctx.stroke();E(x,y,84,49,'#1d5560');E(x-10,y-8,60,30,'#2a7482');
      for(let i=0;i<3;i++){const ph=(T*.5+i/3)%1;ctx.strokeStyle=`rgba(190,235,238,${.5*(1-ph)})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,14+ph*66,8+ph*38,0,0,TAU);ctx.stroke()}
      R(x-8,y-74,16,72,'#8d939c',INK,1.8);E(x,y-74,30,10,'#a0a6ae');ctx.strokeStyle=INK;ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(x,y-74,30,10,0,0,TAU);ctx.stroke();E(x,y-76,22,6,'#2a7482');
      R(x-4,y-96,8,22,'#8d939c',INK,1.4);
      ctx.lineCap='round';for(let i=0;i<6;i++){const a=i/6*TAU+.3,ex=x+Math.cos(a)*52,ey=y+Math.sin(a)*26-4;ctx.strokeStyle='rgba(205,240,242,.65)';ctx.lineWidth=2.6;ctx.setLineDash([7,6]);ctx.lineDashOffset=-T*50;
        ctx.beginPath();ctx.moveTo(x,y-94);ctx.quadraticCurveTo((x+ex)/2,y-128,ex,ey);ctx.stroke()}ctx.setLineDash([]);break}
    case 'barrel':{E(x+3,y+3,18,7,'rgba(0,0,0,.45)');R(x-12,y-32,24,32,'#4b3b31',INK,1.8);ctx.fillStyle='#2a2320';ctx.fillRect(x-12,y-26,24,3);ctx.fillRect(x-12,y-10,24,3);E(x,y-32,12,4.5,'#160e0a');
      for(let i=0;i<4;i++){const w=Math.sin(T*9+i*2.1+it.s*9),h=20+w*7+i%2*8,fx=x-7+i*4.6;P([fx-5,y-31,fx+5,y-31,fx+w*3,y-31-h],i%2?'#ffd35a':'#ff8a2a')}
      break}
    case 'booth':{E(x+4,y+4,28,9,'rgba(0,0,0,.45)');R(x-18,y-88,36,88,'#a43a2c',INK,2);const lit=ring?(.55+.45*Math.sin(T*18)):0;
      R(x-12,y-78,24,48,lit?`rgb(${150+lit*90|0},${225},${215})`:'#1b2a38',INK,1.4);ctx.fillStyle=INK;ctx.fillRect(x-1,y-78,2,48);ctx.fillRect(x-12,y-56,24,2);
      R(x-21,y-96,42,9,'#7c2118',INK,1.6);R(x-12,y-24,24,16,'#8a2e22',INK,1.2);
      ctx.font="600 7px Oswald,sans-serif";ctx.textAlign='center';ctx.fillStyle='#f0e6cc';ctx.fillText('TELEPHONE',x,y-89);break}
  }
};
G.drawCanopy=(cp,px,py)=>{
  const near=Math.abs(px-cp.x)<80&&py<cp.y+20&&py>cp.y-170;
  ctx.globalAlpha=near?.42:.96;
  for(const b of cp.bl){E(cp.x+b.dx+2,cp.y-112+b.dy+3,b.r,b.r*.8,'rgba(10,8,8,.5)')}
  for(const b of cp.bl){E(cp.x+b.dx,cp.y-112+b.dy,b.r,b.r*.8,b.c);E(cp.x+b.dx-b.r*.25,cp.y-112+b.dy-b.r*.25,b.r*.5,b.r*.36,'rgba(255,220,150,.16)')}
  ctx.globalAlpha=1;
};

/* ── the tram ── */
G.drawTram=(t,T)=>{
  const x=t.x,y=t.y,d=t.dir;ctx.save();ctx.translate(x,y);ctx.scale(d,1);
  E(0,30,170,18,'rgba(0,0,0,.5)');
  S([-158,26,-160,-70,-150,-84,150,-84,164,-64,166,26],'#c79a2e',INK,2.4);
  R(-156,-80,314,36,'#ece2c8',INK,1.4);R(-158,-92,312,10,'#3a3026',INK,1.6);
  for(let i=0;i<7;i++)R(-146+i*42,-74,34,26,'#ffd98a',INK,1.3);
  ctx.fillStyle='rgba(20,16,12,.6)';for(let i=0;i<7;i+=2){ctx.beginPath();ctx.arc(-129+i*42,-54,6,Math.PI,0);ctx.fill();ctx.fillRect(-135+i*42,-54,12,6)}
  R(-158,-10,322,7,'#7a2a22');ctx.font="600 13px Oswald,sans-serif";ctx.textAlign='center';ctx.fillStyle='#3a3026';ctx.save();if(d<0){ctx.scale(-1,1)}ctx.fillText('4 · LAST STOP',0,-22);ctx.restore();
  for(const wx of[-110,-80,80,110]){C(wx,22,10,'#15171b',INK);C(wx,22,4,'#6a7078')}
  C(162,-6,6,'#fff2c0',INK);L(0,-92,-24,-122,2.4,'#22272e');L(-24,-122,26,-124,2.4,'#22272e');
  ctx.restore();
};

/* ── figures ── */
function legs(ph,mv,spread,len,w,col,boot,stride=7){
  const sx=Math.sin(ph)*stride*mv;
  for(const s of[-1,1]){const fx=s*spread+s*sx,lift=Math.max(0,Math.cos(ph)*s)*4*mv;L(s*spread*.8,-len,fx,-lift-2,w,col);E(fx+1.5,-lift-1,w*.85,w*.5,boot)}
}
G.drawPlayer=(p,T,wi)=>{
  const f=Math.cos(p.ang)>=0?1:-1,mv=p.moving?1:0,ph=p.walk,bob=mv*Math.abs(Math.sin(ph))*2.2;
  ctx.save();ctx.translate(p.x,p.y);
  E(2,2,17,7,'rgba(0,0,0,.5)');
  if(p.blink)ctx.globalAlpha=.55;
  legs(ph,mv,4,21,5.6,'#262a33','#121318');
  ctx.translate(0,-bob);
  const ax=Math.cos(p.ang),ay=Math.sin(p.ang)*.8,rc=p.recoil*4,sx=4*f,sy=-35,hx=sx+ax*(14-rc),hy=sy+ay*(14-rc);
  const arm=()=>{L(sx,sy,hx,hy,5.2,'#356b66');ctx.save();ctx.translate(hx,hy);ctx.rotate(Math.atan2(ay,ax));if(ax<0)ctx.scale(1,-1);
    if(wi===0){R(-2,-2.6,14,5,'#2b2d33',INK,1.2);R(-3,0,5,7,'#6b4a2f',INK,1);R(9,-2,4,4,'#9aa0a6')}
    else if(wi===1){R(-8,-3,14,6,'#6b4a2f',INK,1.2);R(4,-3.2,24,3,'#3a3d44',INK,1);R(4,.2,24,3,'#3a3d44',INK,1)}
    else if(wi===2){R(-8,-6,16,12,'#3a3d44',INK,1.4);R(8,-4.5,20,9,'#55595f',INK,1.2);ctx.fillStyle=INK;const o=(T*40)%3;for(let i=0;i<3;i++)ctx.fillRect(8,-4.5+((i*3+o)%9),20,1);R(-4,6,5,7,'#2b2d33',INK,1)}
    else{R(-8,-8,30,16,'#2e3238',INK,1.8);R(18,-9.5,6,19,'#4a4f57',INK,1.4);R(-10,-6,5,12,'#4a4f57',INK,1.2);E(24,0,2.4,6,'#08090b')}
    ctx.restore();C(hx,hy,2.8,'#d2a57f',INK,1)};
  if(ay<-.25)arm();
  const sw=Math.sin(ph)*2.2*mv;
  S([-10,-42,10,-42,13,-27,14+sw,-12,5,-9,0,-13,-5,-9,-14+sw,-12,-13,-27],'#2f605b',INK,1.8);
  S([f*2,-41,f*10,-41,f*13,-27,f*13+sw,-13,f*5,-11],'#3f7f76');
  P([-3*f,-41,4*f,-41,1*f,-28],'#1d3a38');L(-11,-25,11,-25,2.4,'#172826',false);C(1*f,-21,1.2,'#d9b25a');C(1*f,-17,1.2,'#d9b25a');
  L(-5*f,-36,-8*f,-22+sw,4.6,'#2a5651');
  E(0,-42,8.5,4.2,'#de4a2c');ctx.strokeStyle=INK;ctx.lineWidth=1.3;ctx.beginPath();ctx.ellipse(0,-42,8.5,4.2,0,0,TAU);ctx.stroke();
  C(1.5*f,-50,7.2,'#d6a983',INK,1.6);
  S([-7*f,-50,-6*f,-58,2*f,-60,8*f,-56,6*f,-52,0,-54,-4*f,-46],'#101014',INK,1.2);
  L(4*f,-47.5,7*f,-47,1.8,'#101014',false);C(5*f,-51,1,'#14161c');
  if(ay>=-.25)arm();
  if(p.recoil>.55){ctx.globalCompositeOperation='lighter';const mx=hx+ax*(wi===3?30:22),my=hy+ay*(wi===3?30:22),k=wi===1||wi===3?1.9:1;E(mx,my,13*k,8*k,'rgba(255,215,130,.95)',Math.atan2(ay,ax));E(mx,my,26*k,15*k,'rgba(255,150,60,.4)',Math.atan2(ay,ax));ctx.globalCompositeOperation='source-over'}
  ctx.restore();
};
G.drawScarf=(sc)=>{ctx.lineCap='round';ctx.lineJoin='round';
  for(let pass=0;pass<2;pass++){ctx.strokeStyle=pass?'#e8502f':INK;ctx.lineWidth=pass?4.6:7.4;ctx.beginPath();ctx.moveTo(sc[0].x,sc[0].y);for(let i=1;i<sc.length;i++)ctx.lineTo(sc[i].x,sc[i].y);ctx.stroke()}
  const e=sc[sc.length-1];C(e.x,e.y,3,'#f5b83a',INK,1)};

const FIG={
  regret(e,T){const ph=T*5+e.seed,sh=Math.sin(ph);
    E(-5+sh*2,-1,4.4,2.4,INK);E(5-sh*2,-1,4.4,2.4,INK);
    R(-19,-15+sh,10,9,'#6e4c30',INK,1.3);ctx.fillStyle='#3a281a';ctx.fillRect(-16,-17+sh,4,2);
    S([-11,-27,-3,-39,9,-35,13,-22,12,-4,-12,-4,-14,-15],'#4d667b',INK,1.8);S([1,-35,9,-33,12,-22,11,-6,3,-6],'#6a8ba6');
    ctx.strokeStyle='#33485a';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-4,-30);ctx.lineTo(-6,-6);ctx.stroke();
    L(7,-29,13+sh*2,-9,4.6,'#4d667b');C(13+sh*2,-7,2.8,'#cfd8d2',INK,1);
    C(11,-38+sh*.6,6.8,'#d3dcd6',INK,1.6);S([3,-41,6,-47,15,-47,19,-42,11,-43],'#27313c',INK,1.1);
    E(13.4,-38.5,1.5,2.4,'#0b0d10');E(9.4,-38.5,1.3,2.1,'#0b0d10');ctx.strokeStyle='#0b0d10';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(11.5,-33.2,2.3,Math.PI*1.15,Math.PI*1.85);ctx.stroke();
    ctx.strokeStyle='#9fd6e6';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(13.6,-35.6);ctx.lineTo(13.6,-31-((T*8+e.seed)%4));ctx.stroke()},
  small(e,T){const ph=T*15+e.seed,sh=Math.sin(ph),b=Math.abs(sh)*2;
    L(-3,-9,-3+sh*4,-1,1.9,INK,false);L(3,-9,3-sh*4,-1,1.9,INK,false);
    ctx.beginPath();const x=-12,y=-28-b,w=24,h=18,r=7;ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w,y,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    ctx.lineTo(x+16,y+h);ctx.lineTo(x+17,y+h+6);ctx.lineTo(x+10,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x,y+h,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.closePath();
    ctx.fillStyle='#edcb58';ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=1.6;ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(-8,-26-b,12,2.4);
    for(let i=-1;i<=1;i++)C(i*5.5,-19-b+Math.sin(ph+i)*1.2,1.9,'#2a2410')},
  panic(e,T){const ph=T*19+e.seed,sh=Math.sin(ph);ctx.rotate(.16);
    legs(ph,1,3,17,4.2,'#7d2413','#2a0c06',10);
    S([-7,-35,7,-35,8,-16,-8,-16],'#de4a2b',INK,1.7);S([1,-34,7,-34,7,-18,2,-18],'#f07a4a');
    L(-6,-32,-12+sh*4,-50,3.6,'#de4a2b');L(6,-32,12-sh*4,-51,3.6,'#de4a2b');C(-12+sh*4,-51,2.4,'#f3c0a2',INK,1);C(12-sh*4,-52,2.4,'#f3c0a2',INK,1);
    for(let i=0;i<4;i++){const w=Math.sin(T*22+i*1.9+e.seed),fx=-5+i*4;P([fx-4,-46,fx+4,-46,fx-3+w*3,-60-(i%2)*6-w*3],i%2?'#ffd35a':'#ff8f2e')}
    C(2,-42,7.4,'#f3c0a2',INK,1.6);E(4,-40,3.4,4.6+sh,'#1a0806');C(1,-45,2,'#fff',INK,.8);C(6.5,-45,2,'#fff',INK,.8);C(1.5,-45,.8,'#000');C(7,-45,.8,'#000')},
  notice(e,T){const ph=T*6+e.seed,sh=Math.sin(ph),up=e.st.shoot<.6;
    legs(ph,1,3,24,3.4,'#3a3e49','#15161a',4);
    if(!up){L(-6,-46,-9,-28,3.4,'#727987');R(-14,-28,10,9,'#3a2c22',INK,1.2)}
    S([-7,-52,7,-52,8,-22,-8,-22],'#727987',INK,1.7);S([1,-51,7,-51,7,-24,2,-24],'#8b93a1');L(0,-50,0,-36,2.6,'#b3372b',false);
    if(up){L(6,-48,14,-62,3.4,'#727987');R(10,-70,10,7,'#efe6cf',INK,1)}else L(6,-46,9,-30+sh,3.4,'#727987');
    R(-10,-67,20,14,'#efe6cf',INK,1.6);ctx.strokeStyle='#8d8672';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-10,-67);ctx.lineTo(0,-58);ctx.lineTo(10,-67);ctx.stroke();C(0,-58.5,2.6,'#b3372b',INK,.8)},
  deadline(e,T){const ch=e.st.mode==='charge',ph=T*(ch?16:4.5)+e.seed,sh=Math.sin(ph);if(ch)ctx.rotate(.14);
    legs(ph,1,10,24,9.5,'#3d0f18','#14060a',6);
    L(-22,-52,-31,-27+sh*3,9.5,'#8a2536');C(-31,-24+sh*3,6.6,'#6d1a28',INK);
    S([-23,-62,23,-62,28,-32,21,-15,-21,-15,-28,-32],'#8a2536',INK,2.2);S([4,-60,22,-60,26,-32,20,-17,8,-17],'#ab3b4e');
    L(22,-52,31,-27-sh*3,9.5,'#8a2536');C(31,-24-sh*3,6.6,'#6d1a28',INK);
    C(0,-40,15,'#efe6cf',INK,2.2);ctx.fillStyle=INK;for(let i=0;i<12;i++){const a=i/12*TAU;ctx.fillRect(Math.cos(a)*11.5-.8,-40+Math.sin(a)*11.5-.8,1.8,1.8)}
    const sp=ch?30:6;L(0,-40,Math.cos(T*sp)*11,-40+Math.sin(T*sp)*11,2,INK,false);L(0,-40,Math.cos(T*sp/9)*7,-40+Math.sin(T*sp/9)*7,2.6,'#b3372b',false);
    C(-10,-66,5.6,'#caa13e',INK,1.4);C(10,-66,5.6,'#caa13e',INK,1.4);L(0,-72,(e.st.mode==='warn'?Math.sin(T*60)*9:0),-64,2,INK,false)},
  doubt(e,T){const h=Math.sin(T*3+e.seed)*3,w=i=>Math.sin(T*5+i*2+e.seed)*3;E(0,0,11,4,'rgba(0,0,0,.35)');ctx.translate(0,-7+h);
    S([0,-46,12,-36,15,-15,9,-2+w(0),3,-9,-2,-1+w(1),-8,-8,-14,-2+w(2),-15,-18,-11,-37],'#6c4d9e',INK,1.8);S([2,-42,11,-34,13,-16,8,-6,4,-12],'#8a69c0');
    E(1,-32,7.6,8.6,'#170e26');ctx.font="italic 600 15px 'Cormorant Garamond',Georgia,serif";ctx.textAlign='center';ctx.fillStyle='#eadcff';ctx.save();ctx.scale(e.f,1);ctx.fillText('?',1.5*e.f,-27);ctx.restore()},
  eye(e,T){const h=Math.sin(T*2.4+e.seed)*4,warn=e.st.mode==='warn'||e.st.mode==='fire';E(0,0,13,4.5,'rgba(0,0,0,.3)');ctx.translate(0,-50+h);
    for(let i=0;i<5;i++){const a=Math.PI*.15+i*.18*Math.PI;L(Math.cos(a)*13,Math.sin(a)*13,Math.cos(a)*(22+Math.sin(T*3+i)*3),Math.sin(a)*22+8,1.6,'#3b2a55',false)}
    C(0,0,16,'#efe9da',INK,2);ctx.strokeStyle='#c8483a';ctx.lineWidth=1;for(let i=0;i<6;i++){const a=i/6*TAU+e.seed;ctx.beginPath();ctx.moveTo(Math.cos(a)*15,Math.sin(a)*15);ctx.quadraticCurveTo(Math.cos(a+.3)*10,Math.sin(a+.3)*10,Math.cos(a)*7,Math.sin(a)*7);ctx.stroke()}
    const dx=Math.cos(e.ang)*5.5*e.f,dy=Math.sin(e.ang)*4.5;C(dx,dy,7.6,warn?'#e8402a':'#3f9f98',INK,1.3);C(dx,dy,3.6,'#07090b');C(dx-2.4,dy-2.4,1.5,'#fff');
    const lid=.3+Math.max(0,Math.sin(T*.7+e.seed)*8-7)*.7;ctx.beginPath();ctx.arc(0,0,16.6,Math.PI,0);ctx.quadraticCurveTo(0,-16+32*lid,-16.6,0);ctx.closePath();ctx.fillStyle='#3b2a55';ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=1.6;ctx.stroke()},
  spiral(e,T){const h=Math.sin(T*4+e.seed)*3;E(0,0,11,4,'rgba(0,0,0,.35)');ctx.translate(0,-26+h);ctx.lineCap='round';
    for(let k=0;k<3;k++){const a0=T*9+k*TAU/3+e.seed;for(let pass=0;pass<2;pass++){ctx.strokeStyle=pass?['#58b3ab','#9a70e0','#f2ecdc'][k]:INK;ctx.lineWidth=pass?4.4:7.4;ctx.beginPath();
      for(let i=0;i<=10;i++){const t=i/10,a=a0+t*3.6,rr=3+t*17;const x=Math.cos(a)*rr,y=Math.sin(a)*rr*.8;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke()}}
    C(0,0,6.4,'#f2ecdc',INK,1.6);C(Math.cos(e.ang)*2.2*e.f,Math.sin(e.ang)*2,3,'#0b0d10');C(-1.6,-1.8,1.1,'#fff')},
  shame(e,T){const ph=T*6+e.seed,sh=Math.sin(ph),st=e.st;ctx.globalAlpha=st.a===undefined?1:Math.max(.05,st.a);const ln=st.mode==='lunge';if(ln)ctx.rotate(.2);
    E(-5+sh*2,-1,4,2.2,INK);E(5-sh*2,-1,4,2.2,INK);
    S([-12,-34,-4,-46,8,-44,13,-30,15,-4+sh,5,-9,0,-3,-6,-9,-15,-4-sh,-14,-18],'#b8345c',INK,1.8);S([2,-43,8,-42,12,-30,13,-8,6,-11],'#e0527a');
    C(4,-44,7.6,'#f3c8c0',INK,1.6);S([-5,-46,0,-54,10,-53,13,-46,6,-50],'#7a1f3c',INK,1.1);
    if(ln){L(6,-36,18,-40,3.8,'#b8345c');L(4,-32,17,-30,3.8,'#b8345c');E(7,-44,1.6,2.4,'#12060a');E(2.6,-44,1.4,2.2,'#12060a');E(5,-39.5,2.4,3,'#12060a')}
    else{L(-3,-34,2,-43,3.8,'#b8345c');L(9,-34,6,-43,3.8,'#b8345c');E(2,-44,3.6,4.4,'#f3c8c0');E(6.6,-44,3.6,4.4,'#f3c8c0');ctx.strokeStyle=INK;ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(2,-44,3.6,4.4,0,0,TAU);ctx.stroke();ctx.beginPath();ctx.ellipse(6.6,-44,3.6,4.4,0,0,TAU);ctx.stroke()}},
  burnout(e,T){const ph=T*3.4+e.seed,sh=Math.sin(ph),hot=e.st.mode==='warn'?1:.55+.25*Math.sin(T*5+e.seed);
    legs(ph,1,11,24,11,'#231d1c','#0d0a0a',6);
    L(-25,-58,-36,-30+sh*3,11,'#2e2726');C(-36,-26+sh*3,7.6,'#231d1c',INK);
    S([-26,-70,26,-70,31,-36,24,-16,-24,-16,-31,-36],'#2e2726',INK,2.4);S([5,-68,24,-68,29,-36,22,-18,9,-18],'#3d3432');
    L(25,-58,36,-30-sh*3,11,'#2e2726');C(36,-26-sh*3,7.6,'#231d1c',INK);
    ctx.lineCap='round';ctx.strokeStyle=`rgba(255,${140+hot*90|0},50,${.6+hot*.4})`;ctx.lineWidth=2.6;
    for(const c of [[-14,-62,-6,-46,-12,-30],[4,-64,10,-48,2,-34,8,-22],[16,-56,20,-40],[-20,-44,-16,-26]]){ctx.beginPath();ctx.moveTo(c[0],c[1]);for(let i=2;i<c.length;i+=2)ctx.lineTo(c[i],c[i+1]);ctx.stroke()}
    C(0,-80,12,'#2e2726',INK,2);E(-4.5,-81,2.6,3.2,`rgba(255,${170+hot*70|0},70,1)`);E(4.5,-81,2.6,3.2,`rgba(255,${170+hot*70|0},70,1)`);ctx.strokeStyle='#ff8a2a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-5,-74);ctx.lineTo(5,-74);ctx.stroke();
    for(let i=0;i<5;i++){const w=Math.sin(T*13+i*2.3+e.seed),fx=-9+i*4.5;P([fx-4.5,-89,fx+4.5,-89,fx+w*3,-104-(i%2)*8-w*4-hot*6],i%2?'#ffd35a':'#ff8a2a')}},
  bossA(e,T){const s=Math.sin(T*1.6),w=i=>Math.sin(T*2.4+i*1.7)*6;
    S([-40,-152,40,-152,60,-92,70,-8+w(0),34,2,0,-12+w(1),-34,2,-70,-8+w(2),-60,-92],'#211830',INK,3);
    ctx.strokeStyle='#3d2c5c';ctx.lineWidth=3;for(const fx of[-34,-12,12,34]){ctx.beginPath();ctx.moveTo(fx*.6,-140);ctx.quadraticCurveTo(fx+s*4,-70,fx*1.3,-10);ctx.stroke()}
    S([10,-148,40,-148,58,-92,64,-14,40,-8,30,-90],'#33254c');
    C(-52,-72+s*4,10,'#dcd5c7',INK,2);C(52,-72-s*4,10,'#dcd5c7',INK,2);
    C(0,-164+s*2,27,'#dcd5c7',INK,2.6);E(-10,-170+s*2,6,8,'#0d0a12');E(10,-170+s*2,6,8,'#0d0a12');C(-10,-169+s*2,2,'#e8402a');C(10,-169+s*2,2,'#e8402a');
    L(-13,-151+s*2,13,-151+s*2,2.6,INK,false);for(let i=-2;i<=2;i++)L(i*5.5,-155+s*2,i*5.5,-147+s*2,1.7,INK,false);
    for(let i=0;i<9;i++){const a=T*1.3+i/9*TAU,nx=Math.cos(a)*86,ny=-84+Math.sin(a)*30+Math.sin(T*3+i)*8;ctx.save();ctx.translate(nx,ny);ctx.rotate(a*2);R(-6,-4,12,8,'#efe6cf',INK,1);ctx.restore()}},
  bossB(e,T){const ch=e.st.mode==='charge',ph=T*(ch?13:3.6),sh=Math.sin(ph);if(ch)ctx.rotate(.1);
    legs(ph,1,18,44,15,'#262c38','#0e1014',10);
    L(-40,-104,-56,-58+sh*5,14,'#3d4657');C(-56,-52+sh*5,10,'#d6a983',INK,2);
    S([-40,-116,40,-116,48,-42,-48,-42],'#3d4657',INK,3);S([8,-114,38,-114,46,-44,14,-44],'#515c72');P([-9,-114,9,-114,0,-98],'#efe6cf',INK,1.4);P([-4,-100,4,-100,6,-62,0,-54,-6,-62],'#b3372b',INK,1.4);
    L(40,-104,56,-58-sh*5,14,'#3d4657');C(56,-52-sh*5,10,'#d6a983',INK,2);
    R(-32,-176,64,58,'#efe6cf',INK,3);R(-32,-176,64,16,'#b3372b',INK,2);for(const rx of[-18,18]){R(rx-3,-184,6,12,'#8a9098',INK,1.2)}
    ctx.save();ctx.scale(e.f,1);ctx.font="600 26px Oswald,'Arial Narrow',sans-serif";ctx.textAlign='center';ctx.fillStyle=INK;ctx.fillText('MON',0,-130);ctx.font="600 9px Oswald,sans-serif";ctx.fillStyle='#efe6cf';ctx.fillText('AGAIN',0,-164);ctx.restore()}
};
G.drawEnemy=(e,T,px)=>{
  ctx.save();ctx.translate(e.x,e.y);
  const big=e.d.boss;E(big?6:2,big?6:2,e.r*1.1,e.r*.42,'rgba(0,0,0,.45)');
  if(e.elite){ctx.globalCompositeOperation='lighter';E(0,-e.r,e.r*1.9,e.r*1.9,'rgba(255,200,80,.16)');ctx.globalCompositeOperation='source-over'}
  const f=px>=e.x?1:-1;e.f=f;ctx.scale(f*e.sc,e.sc);
  FIG[e.type](e,T);
  ctx.restore();
  if(e.flash>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.75;const h=big?170:e.type==='deadline'?70:e.type==='eye'?64:48;E(e.x,e.y-h*.5*e.sc,e.r*1.25*e.sc,h*.56*e.sc,'#fff1cf');ctx.restore()}
};
G.figHeight=e=>(e.d.boss?170:e.type==='burnout'?104:e.type==='deadline'?74:e.type==='eye'?68:e.type==='notice'?68:e.type==='small'?30:52)*e.sc;
})();
