/* The Weather Inside — game logic, lighting, oil-paint renderer */
(()=>{'use strict';
const G=window.G,$=id=>document.getElementById(id),A=G.audio,V=G.V,ET=G.ET,WP=G.WEAPONS,pick=G.pick;
const {E,C,P,S,L,R}=G.prim;
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;

/* ───────── canvases + oil-paint post-process ───────── */
const view=$('view'),fx=$('fx'),fxc=fx.getContext('2d');
const scene=document.createElement('canvas'),ctx=scene.getContext('2d');G.setCtx(ctx);
const lm=document.createElement('canvas'),lc=lm.getContext('2d');
let gl=null,U={},v2d=null,paintOn=true,Q=1,W=0,H=0,DPR=1,SW=0,SH=0,SS=1,zoom=1,ZS=1;
const VS='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const FS=`precision mediump float;
uniform sampler2D t;uniform vec2 px;uniform float time,hurt,gold,low,paint,ab;varying vec2 v;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 kuw(vec2 uv){
  vec3 m0=vec3(0.),m1=vec3(0.),m2=vec3(0.),m3=vec3(0.),s0=vec3(0.),s1=vec3(0.),s2=vec3(0.),s3=vec3(0.),c;
  for(int j=0;j<=3;j++){for(int i=0;i<=3;i++){
    vec2 o=vec2(float(i),float(j))*px;
    c=texture2D(t,uv+vec2(-o.x,-o.y)).rgb;m0+=c;s0+=c*c;
    c=texture2D(t,uv+vec2(o.x,-o.y)).rgb;m1+=c;s1+=c*c;
    c=texture2D(t,uv+vec2(-o.x,o.y)).rgb;m2+=c;s2+=c*c;
    c=texture2D(t,uv+vec2(o.x,o.y)).rgb;m3+=c;s3+=c*c;}}
  m0/=16.;m1/=16.;m2/=16.;m3/=16.;
  s0=abs(s0/16.-m0*m0);s1=abs(s1/16.-m1*m1);s2=abs(s2/16.-m2*m2);s3=abs(s3/16.-m3*m3);
  float v0=s0.r+s0.g+s0.b,v1=s1.r+s1.g+s1.b,v2=s2.r+s2.g+s2.b,v3=s3.r+s3.g+s3.b;
  vec3 col=m0;float mv=v0;
  if(v1<mv){mv=v1;col=m1;} if(v2<mv){mv=v2;col=m2;} if(v3<mv){mv=v3;col=m3;}
  return col;}
void main(){
  vec2 uv=v;vec3 o=texture2D(t,uv).rgb;
  vec3 c=paint>.5?mix(kuw(uv),o,.2):o;
  float d=distance(uv,vec2(.5));
  if(ab>.001){c.r=mix(c.r,texture2D(t,uv+(uv-.5)*ab*.014).r,.7);c.b=mix(c.b,texture2D(t,uv-(uv-.5)*ab*.014).b,.7);}
  float l=dot(c,vec3(.299,.587,.114));
  c=mix(vec3(l),c,1.2-low*.75*smoothstep(.12,.7,d));
  c=c*vec3(1.04,1.,.98)+vec3(0.,.01,.025)*(1.-l);
  c=pow(max(c,0.),vec3(.93));
  vec2 g=gl_FragCoord.xy;
  c+=(sin(g.x*1.7)+sin(g.y*1.7))*.011+(hash(g+fract(time)*91.7)-.5)*.05;
  c*=1.-smoothstep(.36,.95,d)*.8;
  c+=vec3(.6,.05,.02)*hurt*smoothstep(.15,.8,d);
  c+=vec3(1.,.82,.5)*gold*.5;
  gl_FragColor=vec4(c,1.);}`;
function initGL(){
  try{gl=view.getContext('webgl',{antialias:false,alpha:false})||view.getContext('experimental-webgl')}catch(e){gl=null}
  if(!gl){v2d=view.getContext('2d');return}
  const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
  try{
    const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error('link');gl.useProgram(pr);
    const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    for(const [k,val] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,val);
    for(const n of['px','time','hurt','gold','low','paint','ab'])U[n]=gl.getUniformLocation(pr,n);
  }catch(e){console.warn('paint filter unavailable',e);gl=null;const nv=view.cloneNode();view.parentNode.replaceChild(nv,view);v2d=nv.getContext('2d');G._view=nv}
}
function theView(){return G._view||view}
function resize(){
  DPR=Math.min(window.devicePixelRatio||1,2);W=innerWidth;H=innerHeight;
  SS=Q*Math.min(1,1500/Math.max(W,H));SW=Math.round(W*SS);SH=Math.round(H*SS);
  scene.width=SW;scene.height=SH;theView().width=SW;theView().height=SH;lm.width=Math.ceil(SW/3);lm.height=Math.ceil(SH/3);
  fx.width=W*DPR;fx.height=H*DPR;zoom=clamp(Math.min(W,H)/610,.62,1.7);ZS=zoom*SS;
  if(gl)gl.viewport(0,0,SW,SH);
}
initGL();addEventListener('resize',resize);resize();

/* ───────── voices ───────── */
const logEl=$('log');let lastSay=0;
function say(who,text,force){
  const now=performance.now();if(!force&&now-lastSay<4200)return;lastSay=now;
  const d=document.createElement('div');d.className='line';
  const chk=Math.random()<.3?`<span class="chk">[${pick(['trivial','easy','medium','challenging','formidable'])} — ${Math.random()<.82?'passed':'failed, said anyway'}]</span>`:'';
  d.innerHTML=`<span class="who" style="color:${G.WHO[who]||'#fff'}">${who}</span>${chk}— `;d.appendChild(document.createTextNode(text));
  logEl.appendChild(d);requestAnimationFrame(()=>d.classList.add('on'));
  const ls=logEl.children;for(let i=0;i<ls.length-1;i++)ls[i].classList.add('old');while(ls.length>5)logEl.removeChild(ls[0]);
}
G.say=say;

/* ───────── state ───────── */
let state='title',p,enemies,bullets,ebullets,motes,pickups,parts,decals,floats,bolts,rings,beams,scarf,cols=[],vis=[];
let T=0,kills=0,level=1,xp=0,xpNeed=5,pending=0,spawnAcc=0,surgeAt=26,bossAt=95,bossN=0,boss=null,shake=0,hurtFlash=0,goldFlash=0,hitstop=0;
let cam={x:260,y:330},taken={},streakT=0,streakN=0,bestStreak=0,idleT=0,lowSaid=0,dawnIdx=0,dawnBonus=0,nextKillSay=25,best=0;
let tram=null,tramAt=38,phone=null,phoneAt=42,callOrder=[],callI=0,flash=0,flashAt=20,cathSaid=false,saidOnce={};
let ev=null,vibe=null,vibeArm=[1,1,1],bots=[],done={},holyL=0,darkL=0,dawnK=1,caption=null,pit=null,lastThud=0;
try{best=+localStorage.getItem('twi_best')||0}catch(e){}
const keys={},mouse={x:innerWidth/2+200,y:innerHeight/2,down:false},touch={move:null,aim:null};
const splashes=[];for(let i=0;i<70;i++)splashes.push({x:0,y:0,t:Math.random()});
const rain=[];for(let i=0;i<220;i++)rain.push({x:Math.random(),y:Math.random(),l:rnd(12,30),s:rnd(.8,1.3)});
const leaves=[];for(let i=0;i<16;i++)leaves.push({x:Math.random(),y:Math.random(),a:rnd(TAU),s:rnd(.6,1.4),c:pick(['#c2562a','#d88a2c','#e3ad45','#99331f'])});

function reset(){
  p={x:260,y:330,hp:100,maxhp:100,speed:236,fireRate:1,dmg:1,multi:1,pierce:0,bounce:0,explode:0,magnet:100,regen:0,crit:0,orbs:0,bolt:0,shout:0,
     dashCd:2.2,dashWave:0,leech:0,cd:0,dashT:0,dashLeft:0,dx:1,dy:0,ang:0,inv:0,boltT:1,shoutT:3,orbA:0,recoil:0,walk:0,moving:false,kx:0,ky:0,
     w:0,have:[true,false,false,false],spin:0,cath:0,cathNeed:55,cathT:0,cathGain:1,cathLen:6,lastHurt:-9,holy:0,weep:0,dive:0,diveCd:0,jx:1,jy:0,devil:false,pose:null,god:false};
  enemies=[];bullets=[];ebullets=[];motes=[];pickups=[];parts=[];decals=[];floats=[];bolts=[];rings=[];beams=[];scarf=[];
  T=0;kills=0;level=1;xp=0;xpNeed=5;pending=0;spawnAcc=0;surgeAt=26;bossAt=95;bossN=0;boss=null;shake=0;hurtFlash=0;goldFlash=0;hitstop=0;
  cam.x=p.x;cam.y=p.y;taken={};streakT=0;streakN=0;bestStreak=0;idleT=0;lowSaid=0;dawnIdx=0;dawnBonus=0;nextKillSay=25;
  tram=null;tramAt=38;phone=null;phoneAt=42;callI=0;callOrder=G.CALLS.map((_,i)=>i).sort(()=>Math.random()-.5);flashAt=18;cathSaid=false;saidOnce={};
  ev=null;vibe=null;vibeArm=[1,1,1];bots=[];done={};holyL=0;darkL=0;dawnK=1;caption=null;pit=null;if(A.duck)A.duck(1);if(A.devilRadio)A.devilRadio(false);
  logEl.innerHTML='';for(let i=0;i<13;i++)scarf.push({x:p.x,y:p.y-40});
  hudWeapons();
}

/* ───────── spawning ───────── */
const viewR=()=>Math.hypot(W,H)/2/zoom+80;
function spawn(type,x,y,o={}){
  const d=ET[type],tier=o.tier===undefined?2:o.tier;let sc=1,r=d.r,hpm=1,spm=1;
  if(type==='doubt'){sc=[.58,.78,1][tier];r=d.r*sc;hpm=[.25,.5,1][tier];spm=[1.6,1.25,1][tier]}
  const elite=!d.boss&&type!=='small'&&type!=='burnout'&&!o.plain&&T>70&&Math.random()<.025+Math.min(.045,T/5000);
  if(elite){sc*=1.4;r*=1.3;hpm*=5;if(!saidOnce.elite){saidOnce.elite=1;say('ARITHMETIC',pick(V.elite))}}
  const hm=(1+T/80)*(o.mul||1)*hpm;
  const e={type,d,x,y,r,sc,hp:d.hp*hm,mhp:d.hp*hm,sp:d.sp*rnd(.88,1.12)*spm*(1+Math.min(T/900,.3)),seed:rnd(1000),flash:0,kx:0,ky:0,hitCd:0,orbCd:0,ang:0,
    st:{cd:rnd(1.5,3.2),shoot:rnd(1.5,3),mode:'walk',t:0,sum:6},tier,elite,fly:type==='eye',f:1};
  enemies.push(e);return e;
}
function spawnAround(type,n=1,ang,o){const Rr=viewR();for(let i=0;i<n;i++){const a=ang===undefined?rnd(TAU):ang+rnd(-.35,.35),rr=Rr+rnd(0,120);spawn(type,p.x+Math.cos(a)*rr,p.y+Math.sin(a)*rr,o)}}
function ringSpawn(type,n){const Rr=viewR();for(let i=0;i<n;i++){const a=i/n*TAU;spawn(type,p.x+Math.cos(a)*Rr,p.y+Math.sin(a)*Rr,{plain:1})}}
const dirName=a=>['east','south-east','south','south-west','west','north-west','north','north-east'][Math.round(((a%TAU)+TAU)%TAU/(TAU/8))%8];
function spawner(dt){
  const cap=Math.min(380,46+T*2);spawnAcc+=dt*(1.05+T*.046);
  while(spawnAcc>=1){spawnAcc--;if(enemies.length>=cap)continue;const r=Math.random(),r2=Math.random();const first=(k,who)=>{if(!saidOnce[k]){saidOnce[k]=1;say(who,pick(V[k]),true)}};
    if(T>200&&r2<.024){spawnAround('burnout');first('burnout','VISCERA')}
    else if(T>160&&r2<.06){spawnAround('shame');first('shame','DREAD')}
    else if(T>110&&r2<.115){spawnAround('spiral',T>240?2:1);first('spiral','ARITHMETIC')}
    else if(T>140&&r<.05){spawnAround('eye');if(!saidOnce.eye){saidOnce.eye=1;say('DREAD',pick(V.eye),true)}}
    else if(T>100&&r<.12)spawnAround('doubt');
    else if(T>80&&r<.18)spawnAround('deadline');
    else if(T>55&&r<.27)spawnAround('notice');
    else if(T>32&&r<.39)spawnAround('panic');
    else if(T>12&&r<.56)spawnAround('small',4,rnd(TAU));
    else spawnAround('regret')}
  if(T>=surgeAt){surgeAt=T+rnd(22,30);const a=rnd(TAU),k=Math.random(),Rr=viewR();
    if(k<.38&&T>30){ringSpawn('panic',Math.min(40,10+T/10|0));say('DREAD',pick(V.ring),true)}
    else if(k<.72){spawnAround('small',Math.min(70,26+T/5|0),a);say('DREAD',pick(V.surge).replace('{d}',dirName(a)),true)}
    else{const n=Math.min(14,4+T/40|0);for(let i=0;i<n;i++)spawn(T>60?'deadline':'regret',p.x+Math.cos(a)*Rr+Math.cos(a+Math.PI/2)*(i-n/2)*70,p.y+Math.sin(a)*Rr+Math.sin(a+Math.PI/2)*(i-n/2)*70);
      say('DREAD',pick(V.surge).replace('{d}',dirName(a)),true)}
    A.blip(70,1.1,'sawtooth',.25,-30)}
  if(T>=bossAt&&!boss){bossAt=T+105;const a=rnd(TAU),Rr=viewR()+40,type=bossN%2?'bossB':'bossA';
    boss=spawn(type,p.x+Math.cos(a)*Rr,p.y+Math.sin(a)*Rr,{mul:1+bossN*.8});bossN++;
    say('DREAD',pick(type==='bossA'?V.bossA:V.bossB),true);A.blip(48,2,'sawtooth',.4,-18);shake=10;
    $('bossName').textContent=ET[type].name;$('bossBar').style.display='block'}
}

/* ───────── combat ───────── */
function paint(x,y,cols,n,force=1){for(let i=0;i<n;i++){const a=rnd(TAU),s=rnd(40,250)*force;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.7,life:rnd(.25,.6),c:pick(cols),r:rnd(2.5,7)*Math.sqrt(force),z:rnd(8,30)})}}
function decal(x,y,c,r){decals.push({x,y,c,r,a:rnd(-.5,.5),s:rnd(.4,.7),al:rnd(.6,.92)});if(decals.length>800)decals.shift()}
function floatText(x,y,t,c='#e6dcc6',size=17){floats.push({x,y,t,c,life:1.9,size});if(floats.length>26)floats.shift()}
function sparks(x,y,n,c){for(let i=0;i<n;i++){const a=rnd(TAU),s=rnd(60,260);parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:rnd(.1,.3),c,r:1.6,z:26,glow:1})}}
function hitEnemy(e,dmg,kx=0,ky=0){
  if(e.dead)return;
  if(p.crit&&Math.random()<p.crit){dmg*=3;floatText(e.x,e.y-G.figHeight(e),'ha!','#e3ad45',16)}
  e.hp-=dmg;e.flash=.08;const kb=e.d.boss?.05:e.type==='burnout'?.15:e.type==='deadline'?.3:e.elite?.4:1;e.kx+=kx*kb;e.ky+=ky*kb;
  if(e.hp<=0)killEnemy(e);
}
function gainXp(v){xp+=v*(1+Math.min(1,streakN/150));while(xp>=xpNeed){xp-=xpNeed;level++;xpNeed=Math.round(xpNeed*1.18+4);pending++}}
function killEnemy(e,byTram){
  if(e.dead)return;e.dead=true;kills++;const d=e.d,big=d.boss,mid=e.type==='deadline'||e.type==='burnout'||e.elite;
  const pc=p.devil?BLOOD:d.paint;if(p.devil)heal(.6);
  paint(e.x,e.y,pc,big?90:mid?20:8,big?2.4:mid?1.4:1);
  const nd=big?40:mid?8:3;for(let i=0;i<nd;i++)decal(e.x+rnd(-1,1)*e.r*(big?2.2:1.3),e.y+rnd(-1,1)*e.r*(big?1.3:.8),pick(pc),e.r*rnd(.45,1)*(big?.6:1));
  if(big||Math.random()<.085)floatText(e.x,e.y-G.figHeight(e)-6,pick(d.ep),big?'#f6e6b4':'#d8cfba',big?28:16);
  let v=d.xp*(e.elite?4:1)*(e.type==='doubt'?[.3,.5,1][e.tier]:1);
  if(motes.length>340)gainXp(v);else{const n=big?26:e.elite?5:1;for(let i=0;i<n;i++)motes.push({x:e.x+rnd(-1,1)*e.r,y:e.y+rnd(-1,1)*e.r*.6,v:v/n,vx:rnd(-80,80),vy:rnd(-80,80),t:rnd(TAU)})}
  if(e.type==='panic')explode(e.x,e.y,76,0,true);
  if(e.type==='doubt'&&e.tier>0&&!byTram){for(let i=0;i<2;i++){const c=spawn('doubt',e.x+rnd(-12,12),e.y+rnd(-12,12),{tier:e.tier-1,plain:1});c.kx=rnd(-260,260);c.ky=rnd(-260,260)}
    if(!saidOnce.split){saidOnce.split=1;say('ARITHMETIC',pick(V.split),true)}}
  if(p.leech&&Math.random()<p.leech)heal(3);
  if(p.cathT>0)heal(.4);else{p.cath=Math.min(p.cathNeed,p.cath+(big?30:e.elite?4:1)*p.cathGain);if(p.cath>=p.cathNeed&&!cathSaid){cathSaid=true;say('VISCERA',pick(V.cathReady),true);A.chime()}}
  const r=Math.random();
  if(big){boss=null;$('bossBar').style.display='none';pickups.push({x:e.x,y:e.y,k:'memory',t:0});say('TENDERNESS',pick(V.bossDead),true);shake=16;hitstop=.5;A.boom(1.4);A.swell();pending++}
  else if(e.elite||e.type==='burnout'||(r<.03&&pickups.length<7))pickups.push({x:e.x,y:e.y,k:'tea',t:0});
  else if(r<.0325&&!pickups.some(q=>q.k==='memory'))pickups.push({x:e.x,y:e.y,k:'memory',t:0});
  if(big||performance.now()-lastThud>35){lastThud=performance.now();A.thud(big?.9:mid?.5:.26,big?500:rnd(500,1200),big?.5:.08)}
  streakN++;streakT=2.4;if(streakN>bestStreak)bestStreak=streakN;
  if(streakN===45)say('OLD RADIO',pick(V.streak));
  if(kills>=nextKillSay){say('ARITHMETIC',pick(V.kills).replace('{n}',kills));nextKillSay=Math.round(nextKillSay*1.9+20)}
}
function explode(x,y,Rr,dmg,hurtsPlayer,col){
  rings.push({x,y,r:Rr*.3,R:Rr,life:.3,c:col||(hurtsPlayer?'#ff9a4a':'#ffe2a0')});
  if(dmg>0)for(const e of enemies){if(e.dead)continue;const dx=e.x-x,dy=e.y-y,dd=dx*dx+dy*dy,rr=Rr+e.r;if(dd<rr*rr){const d=Math.sqrt(dd)||1;hitEnemy(e,dmg,dx/d*190,dy/d*190)}}
  if(hurtsPlayer){const dx=p.x-x,dy=p.y-y;if(dx*dx+dy*dy<(Rr*.8)*(Rr*.8))hurt(ET.panic.dmg)}
}
function heal(n){p.hp=Math.min(p.maxhp,p.hp+n)}
function hurt(n){
  if(p.god||p.dive>0||p.inv>0||p.dashLeft>0||state!=='play')return;
  p.hp-=n;if(vibe&&vibe.k==='grief'&&p.hp<1)p.hp=1; // grief hurts; it does not get to kill you
  p.inv=.3;p.lastHurt=T;hurtFlash=.6;shake=Math.max(shake,8);A.blip(110,.25,'sawtooth',.5,-50);A.thud(.6,500,.15);
  if(Math.random()<.3)say('VISCERA',pick(V.hurt));
  if(p.hp<p.maxhp*.3&&T-lowSaid>25){lowSaid=T;say('TENDERNESS',pick(V.low),true)}
  if(p.hp<=0)die();
}

/* ───────── weapons ───────── */
function hudWeapons(){const el=$('weps');el.innerHTML='';WP.forEach((w,i)=>{const d=document.createElement('div');d.className='wep'+(p.have[i]?' have':'')+(p.w===i?' on':'');
  d.innerHTML=`<b>${i+1}</b>${p.have[i]?w.short:'· · ·'}`;d.onclick=()=>setWeapon(i);el.appendChild(d)})}
function setWeapon(i){if(!p.have[i]||p.w===i)return;p.w=i;p.cd=Math.max(p.cd,.12);hudWeapons();A.blip(520,.06,'square',.15);floatText(p.x,p.y-70,WP[i].name,'#e3ad45',18)}
function cycleWeapon(d){let i=p.w;for(let k=0;k<4;k++){i=(i+d+4)%4;if(p.have[i]){setWeapon(i);return}}}
function fire(){
  const w=WP[p.w],cath=p.cathT>0;let rate=w.rate*p.fireRate*(cath||isRage()?1.6:1)*(p.dive>0?1.7:1);
  if(w.id==='minigun'){rate*=.3+.7*p.spin}
  p.cd=1/rate;p.recoil=1;
  let n=w.id==='shotgun'?8+(p.multi-1)*3:p.multi;
  const gap=w.id==='cannon'?.22:.1;
  for(let i=0;i<n;i++){
    const a=p.ang+(w.id==='shotgun'?rnd(-w.spread,w.spread)/2:(i-(n-1)/2)*gap+rnd(-w.spread,w.spread)/2),sp=w.sp*(w.id==='shotgun'?rnd(.8,1.1):1);
    bullets.push({x:p.x+Math.cos(a)*24,y:p.y+Math.sin(a)*24,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:w.life*(w.id==='shotgun'?rnd(.8,1.15):1),
      pierce:w.id==='cannon'?999:p.pierce,bounce:w.id==='cannon'?0:p.bounce,hit:null,dmg:w.dmg*p.dmg,kb:w.kb,k:w.id,r:w.id==='cannon'?16:5,rot:0})}
  A.shot(p.w);shake=Math.max(shake,w.shake);
  if(w.id==='shotgun'||w.id==='cannon'){p.kx-=Math.cos(p.ang)*(w.id==='cannon'?260:150);p.ky-=Math.sin(p.ang)*(w.id==='cannon'?260:150)}
}
function catharsis(){
  if(state!=='play'||p.cath<p.cathNeed||p.cathT>0)return;
  p.cath=0;p.cathNeed=Math.min(170,p.cathNeed+20);p.cathT=p.cathLen;cathSaid=false;goldFlash=.9;shake=12;A.swell();
  rings.push({x:p.x,y:p.y,r:30,R:340,life:.6,c:'#ffe2a0'});say('STUBBORNNESS',pick(V.cath),true);
  for(const e of enemies){const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1;if(d<340)hitEnemy(e,p.dmg*3,dx/d*700,dy/d*700)}
}

/* ───────── the song's moment · the dive · the two visitors ───────── */
G.WHO['THE LIGHT']='#fff3c8';G.WHO['UNDER THE SQUARE']='#ff3b2f';
// TESTING VALUES: the real design is 300 (five minutes) and 600 (ten minutes)
const CHRIST_AT=120,DEVIL_AT=180;
const BLOOD=['#8f1a14','#c22a1a','#5a0c0c','#3a0606'];
const VB=[
  {k:'rage',len:13,t:'“YOU REALLY HURT ME”',who:'STUBBORNNESS',l:'There it is. That line. It goes through you like the tram — and you are STILL STANDING. Nothing can touch you while it plays. Run at them.',
    e:'The line passes. You are out of breath and, briefly, out of enemies.'},
  {k:'rage',len:13,t:'PA · PA · PA · PA',who:'OLD RADIO',l:'Pa, pa, pa, pa. No words left in the song, only the syllable. Your feet already know. Go through them like weather.',
    e:'The syllables run out. Your heart keeps the beat a few bars longer, out of loyalty.'},
  {k:'grief',len:10,t:'“HOW CLOSE AM I TO LOSING YOU”',who:'TENDERNESS',l:'Not this one. Not tonight. Your knees decide for you. Sit. Let it be exactly as heavy as it is — they will come, and it will hurt, and it will not kill you.',
    e:'It passed through. It always does. You are still here, which was the whole question. Everything in your chest is ready now. [F]'}];
const isRage=()=>!!vibe&&vibe.k==='rage';
function startVibe(i){
  const v=VB[i];vibe={k:v.k,t:v.len,len:v.len,i,tick:0};say(v.who,v.l,true);
  if(v.k==='rage'){goldFlash=.9;shake=12;A.swell();rings.push({x:p.x,y:p.y,r:30,R:300,life:.6,c:'#ffe2a0'});
    for(const e of enemies){const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1;if(d<300){e.kx+=dx/d*500;e.ky+=dy/d*500}}}
  else{A.blip(196,3.2,'sine',.4,-96);A.blip(233.08,3.2,'sine',.25,-110,.3);mouse.down=false}
}
function lightKill(e){sparks(e.x,e.y-24,5,'#fff6d8');for(let i=0;i<3;i++)parts.push({x:e.x+rnd(-8,8),y:e.y,vx:rnd(-30,30),vy:-rnd(200,520),life:rnd(.5,1.1),c:'#fff6d8',r:2.6,z:rnd(10,40),glow:1});e.hp=0;killEnemy(e,true)}
const C_LINES=[[5.4,'Do not be afraid.'],[7.9,'I have loved you with an everlasting love.'],[10.6,'You are mine, my child. I was beside you in every one of these nights.'],[13.2,'Rest your arms. Let the light carry it for a while.']];
const D_LINES=[[1.7,'TENDERNESS','Don’t look down.'],[3.4,'DREAD','The stones are warm. The stones have never once been warm.'],[6.4,'VISCERA','It was under you. The whole night. Every step you took, it took one too — upside down, sole to sole.'],[9.2,'ARITHMETIC','It is exactly as tall as you are tired.']];
function events(dt){
  let lock=false,freeze=false,scare=false;p.pose=null;p.god=false;
  const quiet=!ev&&!vibe&&!(p.holy>0)&&!(p.weep>0);
  // the radio reaches the part of the song he cannot stand outside of
  const rp=A.radioPos&&A.radioPos();
  if(rp&&rp.at>0){if(rp.t<rp.at-3)vibeArm[rp.i]=true;
    if(vibeArm[rp.i]&&rp.t>=rp.at&&rp.t<rp.at+5&&quiet&&T>4){vibeArm[rp.i]=false;startVibe(rp.i)}}
  if(vibe){vibe.t-=dt;vibe.tick-=dt;
    if(vibe.k==='rage'){p.god=true;
      for(const e of enemies){if(e.dead)continue;const dx=e.x-p.x,dy=e.y-p.y,rr=62+e.r;if(dx*dx+dy*dy<rr*rr){const d=Math.hypot(dx,dy)||1;
        if(e.d.boss)hitEnemy(e,e.mhp*.3*dt,dx/d*40,dy/d*40);else{e.hp=0;killEnemy(e,true);shake=Math.max(shake,4)}}}
      parts.push({x:p.x+rnd(-10,10),y:p.y,vx:0,vy:0,life:.35,c:'rgba(255,214,130,.7)',r:10,z:26,ghost:1});
      if(vibe.tick<=0){vibe.tick=.42;rings.push({x:p.x,y:p.y,r:16,R:110,life:.3,c:'#ffe2a0'})}}
    else{lock=true;p.pose='sit';if(Math.random()<dt*8)parts.push({x:p.x+rnd(-4,4),y:p.y,vx:rnd(-12,12),vy:0,life:.5,c:'#9fd4ff',r:1.5,z:20,ghost:1})}
    if(vibe.t<=0){const v=VB[vibe.i];say(v.who==='OLD RADIO'?'OLD RADIO':'TENDERNESS',v.e,true);
      if(vibe.k==='rage'){explode(p.x,p.y,260,p.dmg*8,false,'#ffe2a0');goldFlash=.5;A.boom(1.1);p.inv=1}
      else{p.cath=p.cathNeed;heal(p.maxhp*.25);breather();p.inv=1.5;A.chime()}
      vibe=null}}
  // five minutes: the one from above
  if(quiet&&!done.christ&&T>=CHRIST_AT){done.christ=1;ev={k:'christ',t:0,x:p.x+70,y:p.y-30,s:0,h:700,a:0};A.choir(23);
    say('THE SQUARE','The rain stops. It does not ease off — it stops, like a hand lifted from a piano.',true)}
  if(ev&&ev.k==='christ'){const t=(ev.t+=dt);lock=freeze=t<14.6;p.god=true;holyL=Math.min(1,holyL+dt*.45);
    ev.h=t<5?720*Math.pow(1-t/5,2):t>15.6?(t-15.6)*(t-15.6)*110:0;ev.a=clamp(t/2,0,1)*clamp((19.6-t)/1.6,0,1);
    ev.look=Math.atan2(ev.y-70-ev.h*.25-p.y,ev.x-p.x);
    if(t>3.2){const Rr=(t-3.2)*380,vr=viewR();for(const e of enemies){if(e.dead)continue;const d=Math.hypot(e.x-ev.x,e.y-ev.y);if(d<Rr&&d<vr)lightKill(e)}ebullets.length=0}
    while(ev.s<C_LINES.length&&t>=C_LINES[ev.s][0]){const l=C_LINES[ev.s++][1];caption={t:'“'+l+'”',life:2.5,c:'#fff3c8'};say('THE LIGHT','“'+l+'”',true);A.blip(587.33,2.4,'sine',.22);A.blip(880,2.4,'sine',.12,0,.12)}
    if(t>=14.6&&!ev.gave){ev.gave=1;p.holy=30;goldFlash=1;hitstop=.3;A.swell();A.chime();floatText(p.x,p.y-96,'the everlasting','#fff3c8',28);
      say('STUBBORNNESS','He put it in your hands as if it weighed nothing. It weighs nothing. Thirty seconds of not carrying it alone. Point it at everything.',true);
      ringSpawn('regret',26);spawnAround('deadline',6);spawnAround('small',40)}
    if(t>=19.6)ev=null}
  if(p.holy>0){p.holy-=dt;p.god=true;if(!ev)holyL=lerp(holyL,.5,Math.min(1,dt*2));
    const ux=Math.cos(p.ang),uy=Math.sin(p.ang),ox=p.x+ux*34,oy=p.y+uy*34;
    for(const e of enemies){if(e.dead)continue;const ex=e.x-ox,ey=e.y-oy,al=ex*ux+ey*uy;if(al<-12||al>1500)continue;if(Math.abs(ex*uy-ey*ux)<64+e.r){if(e.d.boss)hitEnemy(e,e.mhp*.7*dt,ux*50,uy*50);else lightKill(e)}}
    for(const b of ebullets){const ex=b.x-ox,ey=b.y-oy,al=ex*ux+ey*uy;if(al>0&&al<1500&&Math.abs(ex*uy-ey*ux)<70)b.dead=true}
    shake=Math.max(shake,2.2);p.recoil=.5;p.kx-=ux*50*dt;p.ky-=uy*50*dt;
    p.hum=(p.hum||0)-dt;if(p.hum<=0){p.hum=.11;A.blip(pick([587.33,739.99,880,1174.66]),.3,'sine',.07);A.thud(.12,5200,.1,'highpass')}
    if(p.holy<=0){p.weep=10;mouse.down=false;A.blip(392,2.4,'sine',.35,-140);
      say('TENDERNESS','The light goes home. Your hands are just your hands again. You sit down on the wet stones. Nobody ever told you that you were allowed.',true)}}
  if(p.weep>0){const w0=p.weep;p.weep-=dt;lock=true;p.god=true;p.pose='sit';holyL=lerp(holyL,.2,Math.min(1,dt));
    if(Math.random()<dt*10)parts.push({x:p.x+rnd(-4,4),y:p.y,vx:rnd(-14,14),vy:0,life:.5,c:'#9fd4ff',r:1.5,z:20,ghost:1});
    if(w0>6.4&&p.weep<=6.4)say('THE SQUARE','They have stopped at the edge of the lamplight. Look at them. Even they know not to interrupt this.',true);
    if(w0>2.6&&p.weep<=2.6)say('TENDERNESS','It was never weakness. It is the rain leaving by the only door it has.',true);
    if(p.weep<=0){heal(p.maxhp);dawnBonus+=30;breather();p.inv=2;A.chime();
      say('STUBBORNNESS','You wipe your face with a wet sleeve, which helps nothing. You stand up anyway. Lighter. Embarrassingly lighter.',true)}}
  else if(!(ev&&ev.k==='christ')&&!(p.holy>0))holyL=Math.max(0,holyL-dt*.3);
  // ten minutes: the one from under the square
  if(quiet&&!done.devil&&T>=DEVIL_AT){done.devil=1;ev={k:'devil',t:0,s:0};pit={x:p.x,y:p.y-84,o:0,r:0};A.duck(.2);A.dread(16);mouse.down=false;
    say('THE SQUARE','Every lamp on the square goes out. Not one after another. All of them, like a held breath.',true)}
  if(ev&&ev.k==='devil'){const t=(ev.t+=dt);lock=scare=true;p.god=true;darkL=Math.min(1,darkL+dt*.7);ev.look=-Math.PI/2+.01;
    if(t>3.4){if(!ev.crack){ev.crack=1;A.boom(1.5);A.thunder();shake=18}pit.o=Math.min(1,pit.o+dt*.45);shake=Math.max(shake,1.5+pit.o*2.5);
      if(Math.random()<dt*30)parts.push({x:pit.x+rnd(-130,130)*pit.o,y:pit.y+rnd(-50,50)*pit.o,vx:rnd(-20,20),vy:-rnd(80,300),life:rnd(.5,1.3),c:pick(['#ff5a2a','#ffb040','#c22a1a']),r:1.8,z:rnd(0,60),glow:1})}
    if(t>5.6)pit.r=Math.min(1,pit.r+dt/5);
    while(ev.s<D_LINES.length&&t>=D_LINES[ev.s][0]){const l=D_LINES[ev.s++];say(l[1],l[2],true)}
    if(t>=11.6)openPact()}
  else if(ev&&(ev.k==='turn'||ev.k==='leave')){const t=(ev.t+=dt);p.god=true;lock=t<2.4;scare=ev.k==='leave'||t<.7;
    if(ev.k==='turn'&&t>=.7&&!ev.did){ev.did=1;p.devil=true;p.dmg*=2;p.speed*=1.15;p.hp=p.maxhp;hurtFlash=1.4;shake=22;A.boom(1.6);A.laugh();A.duck(1);A.devilRadio(true);
      for(let i=0;i<3;i++)bots.push({x:pit.x+(i-1)*70,y:pit.y+20,a:0,cd:0,ph:i*2.1});
      paint(p.x,p.y,BLOOD,60,2);say('UNDER THE SQUARE','“Good. Doesn’t that feel like nothing? Nothing is what you asked for.”',true);
      setTimeout(()=>say('TENDERNESS','…',true),2600);setTimeout(()=>say('VISCERA','You are so thirsty. You have never been this thirsty. It is in the teeth. They are full of it — go and get it — GO —',true),5200)}
    if(t>1.2)pit.r=Math.max(0,pit.r-dt*.45);if(t>3.4)pit.o=Math.max(0,pit.o-dt*.6);
    if(t>5.4){ev=null;pit=null}}
  if(!(ev&&ev.k==='devil'))darkL+=((p.devil?.5:0)-darkL)*Math.min(1,dt*.9);
  dawnK+=((p.devil?.08:1)-dawnK)*Math.min(1,dt*.5);
  // his machines: they do not tire, they do not grieve
  if(bots.length){for(const e of enemies)e.tg=0;
    for(const b of bots){let bd=1e12,be=null;for(const e of enemies){if(e.dead)continue;const q=(e.x-b.x)**2+(e.y-b.y)**2+(e.tg?9e4:0);if(q<bd&&(e.x-p.x)**2+(e.y-p.y)**2<640*640){bd=q;be=e}}
      let tx,ty;if(be){be.tg=1;tx=be.x;ty=be.y}else{tx=p.x+Math.cos(T*1.4+b.ph)*96;ty=p.y+Math.sin(T*1.4+b.ph)*64}
      const dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy)||1,stop=be?be.r+16:3;b.a=Math.atan2(dy,dx);
      if(d>stop){const s=Math.min((d-stop)/Math.max(dt,.001),be?700:460);b.x+=dx/d*s*dt;b.y+=dy/d*s*dt}
      b.cd-=dt;if(be&&d<be.r+60&&b.cd<=0){b.cd=.06;hitEnemy(be,p.dmg*4+be.mhp*(be.d.boss?.012:.12),dx/d*180,dy/d*180);paint(be.x,be.y,BLOOD,2,.8);if(Math.random()<.3)A.thud(.16,4200,.05,'highpass')}}}
  if(p.devil&&!p.god){p.hp-=4*dt;if(p.hp<=0){say('UNDER THE SQUARE','“Dry already? Oh. Oh, you were never going to be enough for it.”',true);die()}}
  return{lock,freeze,scare};
}
function openPact(){
  state='call';mouse.down=false;
  $('cFrom').textContent='SOMETHING UNDER THE SQUARE';
  $('cText').innerHTML=[`“${kills} of them. I counted. I have been directly beneath you the whole night, walking where you walked.”`,
    '“He was kind to you. He gave you thirty seconds, and then he gave you back your own two shaking hands. I thought that was a little cruel.”',
    '“I have three machines. They do not tire. They do not grieve. Nothing out here can hurt them. And all I ask for is the part of you that <i>minds</i>.”',
    'The hand is held out, palm up. You look for the word “no” and find that it was the first thing he took.'].map(l=>`<p>${l}</p>`).join('');
  const box=$('cOpts');box.innerHTML='';box._c=null;box._close=false;
  [['VISCERA','Take the hand. (You were always going to.)',1]].forEach((o,i)=>{const b=document.createElement('button');b.className='opt';
    b.innerHTML=`<span class="k">${i+1}.</span> <span class="sk" style="color:${G.WHO[o[0]]}">[${o[0]}]</span> ${o[1]}`;b.onclick=()=>pact(o[2]);box.appendChild(b)});
  $('oCall').classList.add('show');A.blip(55,1.6,'sawtooth',.5,-20);
}
function pact(yes){
  $('oCall').classList.remove('show');$('cOpts').innerHTML='';state='play';last=performance.now();
  if(yes){ev={k:'turn',t:0};A.scream()}
  else{ev={k:'leave',t:0};A.laugh();A.duck(1);heal(p.maxhp);pending++;dawnBonus+=40;
    say('UNDER THE SQUARE','“Keep it, then. It is the heavy part. I can wait — I am always just under the floor.”',true);
    setTimeout(()=>say('TENDERNESS','You said no with your whole chest. The lamps come back on, one at a time, a little ashamed of themselves.',true),3200)}
}

/* ───────── level up ───────── */
function openLevel(){
  state='levelup';pending--;
  const pool=G.UP.filter(u=>(taken[u.id]||0)<u.max),ch=[];
  const wi=p.have.indexOf(false),need=[0,3,6,10][wi];
  if(wi>0&&level>=need){const w=WP[wi];ch.push({weapon:wi,who:w.who,t:w.name,f:w.f,fx:w.fx})}
  while(ch.length<3&&pool.length)ch.push(pool.splice((Math.random()*pool.length)|0,1)[0]);
  if(!ch.length){heal(25);state='play';return}
  const box=$('cards');box.innerHTML='';
  ch.forEach((u,i)=>{const c=document.createElement('div');c.className='card'+(u.weapon?' wcard':'');const lv=taken[u.id]||0;
    c.innerHTML=`<span class="n">${i+1}</span><div class="who" style="color:${G.WHO[u.who]}">${u.who} ${u.weapon?'hands you':'proposes'}</div><h3>${u.t}</h3><p>${u.f}</p><div class="fx">${u.fx}</div><div class="lv">${u.weapon?'a new way of speaking':lv?'held '+lv+'× already':'a new thought'}</div>`;
    c.onclick=()=>choose(u);box.appendChild(c)});
  box._ch=ch;$('lvHead').textContent=`Clarity ${level}. A thought arrives. Keep one.`;$('oLevel').classList.add('show');A.chime();
}
function choose(u){
  if(state!=='levelup')return;$('oLevel').classList.remove('show');
  if(u.weapon){p.have[u.weapon]=true;p.w=u.weapon;hudWeapons();say(u.who,'“'+u.t+'.” '+pick(V.weapon),true)}
  else{taken[u.id]=(taken[u.id]||0)+1;u.ap(p);say(u.who,'You keep the thought: “'+u.t+'.” '+pick(V.level),true)}
  heal(p.maxhp*.15);breather();if(pending>0)openLevel();else state='play';
}
function breather(){rings.push({x:p.x,y:p.y,r:20,R:240,life:.45,c:'#ffe2a0'});p.inv=1;mouse.down=false;
  for(const e of enemies){const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1;if(d<240){e.kx+=dx/d*560;e.ky+=dy/d*560}}}

/* ───────── the telephone ───────── */
const api={get p(){return p},heal,hurt:n=>{p.hp=Math.max(1,p.hp-n);hurtFlash=.5},level:()=>{pending++},ring:ringSpawn,fullCath:()=>{p.cath=p.cathNeed},dawn:s=>{dawnBonus+=s}};
function openCall(){
  state='call';phone.ring=false;const c=G.CALLS[callOrder[callI++%callOrder.length]];
  $('cFrom').textContent=c.from;$('cText').innerHTML=c.lines.map(l=>`<p>${l}</p>`).join('');
  const box=$('cOpts');box.innerHTML='';
  c.opts.forEach((o,i)=>{const b=document.createElement('button');b.className='opt';
    const pct=Math.round(clamp(o.ch+(o.ch<1?level*.004:0),0,.97)*100);
    b.innerHTML=`<span class="k">${i+1}.</span> <span class="sk" style="color:${G.WHO[o.who]}">[${o.who}${o.ch<1?' — '+pct+'%':''}]</span> ${o.l}`;
    b.onclick=()=>resolve(c,o,pct);box.appendChild(b)});
  box._c=c;$('oCall').classList.add('show');A.blip(440,.5,'sine',.3);
}
function resolve(c,o,pct){
  const ok=o.ch>=1||Math.random()*100<pct,res=ok?o.ok:o.no;
  $('cText').innerHTML=(o.ch<1?`<p class="roll ${ok?'ok':'no'}">${o.who} — ${ok?'success':'failure'}</p>`:'')+`<p>${res[0]}</p><p class="gain">${res[2]}</p>`;
  res[1](api);A[ok?'chime':'blip'](ok?0:150,.4,'sawtooth',.3,-60);
  const box=$('cOpts');box.innerHTML='';box._c=null;const b=document.createElement('button');b.className='opt';b.innerHTML='<span class="k">1.</span> Hang up. Step back out into the rain.';b.onclick=closeCall;box.appendChild(b);box._close=true;
}
function closeCall(){$('oCall').classList.remove('show');$('cOpts')._close=false;phoneAt=T+rnd(55,75);breather();last=performance.now();if(pending>0)openLevel();else state='play'}

/* ───────── death: the session report ───────── */
let breathIv=null;const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
function die(){
  state='dead';p.hp=0;if(A.duck)A.duck(1);if(A.devilRadio)A.devilRadio(false);paint(p.x,p.y,['#e8502f','#e3ad45','#58b3ab','#e6dcc6'],70,1.9);for(let i=0;i<14;i++)decal(p.x+rnd(-30,30),p.y+rnd(-18,18),pick(['#e8502f','#e3ad45','#58b3ab']),rnd(8,20));
  shake=16;A.blip(220,1.8,'triangle',.5,-120);$('cath').classList.remove('ready');
  const nb=T>best;if(nb){best=T;try{localStorage.setItem('twi_best',String(T))}catch(e){}}
  $('dLine').textContent=(p.devil?'You lasted {t}. The three machines are still out there, working. They did not notice you stop.':pick(G.ENDS)).replace('{t}',fmt(T)).replace('{k}',kills);
  $('stats').innerHTML=`<div><b>${fmt(T)}</b>in the weather</div><div><b>${kills}</b>thoughts faced</div><div><b>${bestStreak}</b>longest streak</div><div><b>${level}</b>clarity</div><div><b>${fmt(best)}</b>${nb?'new longest night':'longest night'}</div>`;
  const ks=G.UP.filter(u=>taken[u.id]).map(u=>u.t+(taken[u.id]>1?' ×'+taken[u.id]:''));
  $('kept').textContent=ks.length?'Thoughts you kept: '+ks.join(' · '):'You kept no thoughts this time. Travelling light is also a method.';
  $('dCarry').textContent=pick(G.CARRY);
  setTimeout(()=>{if(state==='dead'){$('oDead').classList.add('show');const el=$('breath');el.style.animation='none';void el.offsetWidth;el.style.animation='';
    const t0=performance.now();clearInterval(breathIv);breathIv=setInterval(()=>{const ph=((performance.now()-t0)/1000)%14;$('bText').textContent=ph<4?'breathe in':ph<8?'hold':'and out'},200)}},1600);
}

/* ───────── input ───────── */
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();keys[k]=true;if(k===' '||k.startsWith('arrow'))e.preventDefault();
  if('1234'.includes(k)&&k!==' '){
    if(state==='levelup'){const ch=$('cards')._ch;if(ch&&ch[+k-1])choose(ch[+k-1])}
    else if(state==='call'){const b=$('cOpts').children[+k-1];if(b)b.click()}
    else if(state==='play')setWeapon(+k-1)}
  if(k==='q'&&state==='play')cycleWeapon(1);
  if((k==='f'||k==='e')&&state==='play')catharsis();
  if(k==='p'||k==='escape'){if(state==='play')pause();else if(state==='pause')resume()}
  if(k==='m')A.toggleMute();
  if(k==='o'){paintOn=!paintOn;floatText(p.x,p.y-80,paintOn?'oil paint: on':'oil paint: off','#e3ad45',16)}
  if(k==='enter'){if(state==='title')begin();else if(state==='dead'&&$('oDead').classList.contains('show'))begin()}
});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
fx.addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY});
fx.addEventListener('mousedown',e=>{mouse.x=e.clientX;mouse.y=e.clientY;if(e.button===2){keys[' ']=true;setTimeout(()=>keys[' ']=false,60)}else mouse.down=true});
addEventListener('mouseup',()=>mouse.down=false);
fx.addEventListener('contextmenu',e=>e.preventDefault());
fx.addEventListener('wheel',e=>{if(state==='play')cycleWeapon(e.deltaY>0?1:-1)},{passive:true});
function tHandle(e){e.preventDefault();
  for(const t of e.changedTouches){
    if(e.type==='touchstart'){const side=t.clientX<W/2?'move':'aim';if(!touch[side])touch[side]={id:t.identifier,sx:t.clientX,sy:t.clientY,x:t.clientX,y:t.clientY,t0:performance.now()}}
    else for(const s of['move','aim']){const o=touch[s];if(o&&o.id===t.identifier){
      if(e.type==='touchmove'){o.x=t.clientX;o.y=t.clientY}
      else{if(s==='aim'&&performance.now()-o.t0<180&&Math.hypot(o.x-o.sx,o.y-o.sy)<12){keys[' ']=true;setTimeout(()=>keys[' ']=false,60)}touch[s]=null}}}}}
['touchstart','touchmove','touchend','touchcancel'].forEach(n=>fx.addEventListener(n,tHandle,{passive:false}));
addEventListener('blur',()=>{if(state==='play')pause()});
function pause(){state='pause';$('oPause').classList.add('show')}
function resume(){state='play';$('oPause').classList.remove('show');last=performance.now()}
$('bResume').onclick=resume;$('cath').onclick=catharsis;
function begin(){
  A.init();A.startRadio();reset();state='play';
  ['oTitle','oDead','oPause','oLevel','oCall'].forEach(i=>$(i).classList.remove('show'));
  document.body.classList.add('playing');
  V.start.forEach((l,i)=>setTimeout(()=>{if(state==='play')say(l[0],l[1],true)},700+i*3600));
  for(let i=0;i<7;i++)spawnAround('regret');
}
$('bStart').onclick=begin;$('bAgain').onclick=begin;

/* ───────── update ───────── */
const grid=new Map(),GC=72,gkey=(cx,cy)=>cx*100003+cy;
function pushOut(o,rad){for(const c of cols){const dx=o.x-c.x,dy=o.y-c.y,rr=c.r+rad,dd=dx*dx+dy*dy;if(dd<rr*rr&&dd>.001){const d=Math.sqrt(dd);o.x=c.x+dx/d*rr;o.y=c.y+dy/d*rr}}}
function blocked(x,y){for(const c of cols){if(c.r<10)continue;const dx=x-c.x,dy=y-c.y;if(dx*dx+dy*dy<c.r*c.r)return true}return false}
function update(rdt){
  if(hitstop>0){hitstop-=rdt;rdt*=.15}
  const dt=rdt,cath=p.cathT>0;T+=dt;
  const F=events(dt);if(state!=='play')return;
  const lock=F.lock,edt=F.freeze?0:dt*(cath?.4:1)*(p.dive>0?.3:1);
  // colliders near the action
  cols.length=0;{const m=viewR()+260,cx0=Math.floor((p.x-m)/G.CS),cx1=Math.floor((p.x+m)/G.CS),cy0=Math.floor((p.y-m)/G.CS),cy1=Math.floor((p.y+m)/G.CS);
    for(let cx=cx0;cx<=cx1;cx++)for(let cy=cy0;cy<=cy1;cy++){const c=G.cell(cx,cy);for(const k of c.cols)cols.push(k)}if(phone)cols.push(phone)}
  // movement
  let mx=0,my=0;
  if(keys.w||keys.arrowup)my--;if(keys.s||keys.arrowdown)my++;if(keys.a||keys.arrowleft)mx--;if(keys.d||keys.arrowright)mx++;
  if(touch.move){const dx=touch.move.x-touch.move.sx,dy=touch.move.y-touch.move.sy,d=Math.hypot(dx,dy);if(d>8){mx=dx/d;my=dy/d}}
  if(lock){mx=my=0;idleT=0}
  const ml=Math.hypot(mx,my);p.moving=ml>0;
  if(ml>0){mx/=ml;my/=ml;p.dx=mx;p.dy=my;idleT=0;p.walk+=dt*12}else{idleT+=dt;if(idleT>9){idleT=-30;say('THE SQUARE',pick(V.idle))}}
  p.dashT-=dt;
  // the dive: leave the ground sideways, firing, while the rain holds still to watch
  p.diveCd-=dt;
  if(keys.shift&&!lock&&p.diveCd<=0&&p.dive<=0&&p.dashLeft<=0){p.dive=.72;p.diveCd=3.2;if(ml>0){p.jx=mx;p.jy=my}else{p.jx=Math.cos(p.ang);p.jy=Math.sin(p.ang)}
    A.blip(180,.7,'sine',.3,-90);A.thud(.3,1600,.5,'highpass');if(!saidOnce.dive){saidOnce.dive=1;say('VISCERA','You leave the ground sideways, firing. For three quarters of a second the rain holds still to watch.',true)}}
  if(keys[' ']&&!lock&&p.dive<=0&&p.dashT<=0&&p.dashLeft<=0){p.dashLeft=.17;p.dashT=p.dashCd;A.blip(300,.18,'sine',.3,400);A.thud(.3,2000,.15,'highpass');if(Math.random()<.12)say('VISCERA',pick(V.dash))}
  let sp=p.speed*(cath?1.15:1)*(isRage()?1.45:1);
  if(p.dive>0){p.dive-=dt;mx=p.jx;my=p.jy;sp=p.speed*1.7;p.moving=true;if(p.dive<=0){p.inv=Math.max(p.inv,.25);A.thud(.4,500,.12)}}
  if(p.dashLeft>0){p.dashLeft-=dt;sp*=4.2;mx=p.dx;my=p.dy;p.moving=true;p.walk+=dt*20;
    parts.push({x:p.x,y:p.y,vx:0,vy:0,life:.28,c:'rgba(88,179,171,.6)',r:9,z:24,ghost:1});
    if(p.dashLeft<=0&&p.dashWave)explode(p.x,p.y,90+p.dashWave*28,p.dmg*(2+p.dashWave),false)}
  p.x+=(mx*sp+p.kx)*dt;p.y+=(my*sp+p.ky)*dt;p.kx*=Math.pow(.001,dt);p.ky*=Math.pow(.001,dt);pushOut(p,12);
  p.inv-=dt;p.blink=p.inv>0&&!p.god&&Math.sin(T*50)>0;if(!p.devil)heal((p.regen+(T-p.lastHurt>3.5?1.2+p.maxhp*.006:0))*dt); // catch your breath: morale returns when nothing has hit you for a moment
  // aim
  let firing=mouse.down;
  if(touch.aim){const dx=touch.aim.x-touch.aim.sx,dy=touch.aim.y-touch.aim.sy;if(Math.hypot(dx,dy)>10){p.ang=Math.atan2(dy,dx);firing=true}}
  else if(('ontouchstart' in window)&&touch.move&&!mouse.down){let bd=1e9,be=null;for(const e of enemies){const d=(e.x-p.x)**2+(e.y-p.y)**2;if(d<bd){bd=d;be=e}}
    if(be&&bd<560*560){p.ang=Math.atan2(be.y-p.y,be.x-p.x);firing=true}}
  else{const ax=cam.x+(mouse.x-W/2)/zoom,ay=cam.y+(mouse.y-H/2)/zoom+24;p.ang=Math.atan2(ay-p.y,ax-p.x)}
  if(lock){firing=false;if(ev&&ev.look!==undefined)p.ang=ev.look}
  p.cd-=dt;p.recoil=Math.max(0,p.recoil-dt*9);p.spin=clamp(p.spin+(firing&&p.w===2?dt*2.4:-dt*2),0,1);
  if(firing&&p.cd<=0&&!(p.holy>0))fire();
  // catharsis
  if(cath){p.cathT-=dt;if(p.cathT<=0){explode(p.x,p.y,280,p.dmg*10,false,'#ffe2a0');goldFlash=.5;shake=10;A.boom(1.2);say('TENDERNESS',pick(V.cathEnd),true)}}
  // scarf
  const f=Math.cos(p.ang)>=0?1:-1;scarf[0].x=p.x-f*5;scarf[0].y=p.y-(p.pose==='sit'?31:42)-(p.moving?Math.abs(Math.sin(p.walk))*2.2:0);
  for(let i=1;i<scarf.length;i++){const a=scarf[i-1],b=scarf[i];b.x-=38*dt;b.y+=(14+Math.sin(T*6+i)*8)*dt;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,LL=5;if(d>LL){b.x=a.x+dx/d*LL;b.y=a.y+dy/d*LL}}
  const look=touch.aim||('ontouchstart' in window)?0:46;
  cam.x=lerp(cam.x,p.x+Math.cos(p.ang)*look,Math.min(1,dt*5));cam.y=lerp(cam.y,p.y-20+Math.sin(p.ang)*look,Math.min(1,dt*5));

  if(!ev)spawner(dt);

  // tram
  if(!tram&&T>=tramAt){const ry=G.roadY(p.y);if(Math.abs(ry-p.y)<760){const dir=Math.random()<.5?1:-1;tram={y:ry,x:p.x-dir*2100,dir,warn:2.4,n:0,hitP:false};A.bell();say('DREAD',pick(V.tramWarn),true)}else tramAt=T+6}
  if(tram){if(tram.warn>0)tram.warn-=dt;else{tram.x+=tram.dir*1080*dt;
      for(const e of enemies){if(e.dead||e.fly)continue;if(Math.abs(e.y-tram.y)<50+e.r*.5&&Math.abs(e.x-tram.x)<170){if(e.d.boss){if(!(e.st.tramCd>T)){e.st.tramCd=T+3;hitEnemy(e,140,0,(e.y>tram.y?1:-1)*900);shake=12;A.boom()}}else{tram.n++;e.hp=0;e.kx=tram.dir*900;killEnemy(e,true)}}}
      if(!tram.hitP&&Math.abs(p.y-tram.y)<42&&Math.abs(p.x-tram.x)<170&&p.dashLeft<=0){tram.hitP=true;p.inv=0;hurt(38);p.ky+=(p.y>=tram.y?1:-1)*900;p.kx+=tram.dir*500;say('VISCERA',pick(V.tramHit),true);A.boom()}
      if(Math.random()<.5)sparks(tram.x-tram.dir*24,tram.y-124+98,1,'#bfe4ff');
      if((tram.x-p.x)*tram.dir>2200){if(tram.n>3)say('ARITHMETIC',pick(V.tramKill).replace('{n}',tram.n),true);tram=null;tramAt=T+rnd(40,58)}}}
  // telephone
  if(!phone&&T>=phoneAt&&state==='play'){for(let k=0;k<12;k++){const a=rnd(TAU),d=rnd(520,680),x=p.x+Math.cos(a)*d,y=p.y+Math.sin(a)*d;
      if(Math.abs(y-G.roadY(y))<190||blocked(x,y))continue;phone={k:'booth',x,y,r:19,ring:true,t:0,rt:0};say('OLD RADIO',pick(V.phone),true);break}if(!phone)phoneAt=T+3}
  if(phone){const d=Math.hypot(phone.x-p.x,phone.y-p.y);
    if(phone.ring){phone.t+=dt;phone.rt-=dt;if(phone.rt<=0){phone.rt=2.1;A.ring(clamp(1.3-d/800,.15,1))}
      if(d<52&&!lock&&!ev){openCall();return}
      if(phone.t>55){phone.ring=false;phoneAt=T+40;say('OLD RADIO',pick(V.phoneMiss))}}
    else if(d>1500)phone=null}
  // lightning in the sky
  flash=Math.max(0,flash-dt*3.2);if(T>=flashAt){flashAt=T+rnd(22,50);flash=1;setTimeout(()=>{flash=.8},130);A.thunder();if(Math.random()<.35)say('THE SQUARE',pick(V.thunder))}

  // grid
  grid.clear();for(const e of enemies){const k=gkey(Math.floor(e.x/GC),Math.floor(e.y/GC));let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(e)}
  const far=viewR()*2.2,hs=1+T/400;
  for(const e of enemies){
    if(e.dead)continue;
    let dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1;
    if(F.freeze){e.flash-=dt;continue}
    if(F.scare){e.x-=dx/d*190*dt;e.y-=dy/d*190*dt;e.ang=Math.atan2(-dy,-dx);e.flash-=dt;continue}
    if(d>far&&!e.d.boss){const a=rnd(TAU),Rr=viewR()+rnd(60);e.x=p.x+Math.cos(a)*Rr;e.y=p.y+Math.sin(a)*Rr;continue}
    let ux=dx/d,uy=dy/d,sp=e.sp;const st=e.st;const rot=w=>{const c=Math.cos(w),s=Math.sin(w);[ux,uy]=[ux*c-uy*s,ux*s+uy*c]};
    switch(e.type){
      case 'notice':if(d<250){ux=-ux;uy=-uy}else if(d<360){[ux,uy]=[-uy,ux];sp*=.7}
        st.shoot-=edt;if(st.shoot<=0&&d<540){st.shoot=rnd(2,3);const a=Math.atan2(dy,dx);ebullets.push({x:e.x,y:e.y,vx:Math.cos(a)*205,vy:Math.sin(a)*205,life:4,rot:rnd(TAU)})}break;
      case 'panic':rot(Math.sin(T*9+e.seed)*.5);break;
      case 'regret':rot(Math.sin(T*1.3+e.seed)*.35);break;
      case 'doubt':rot(Math.sin(T*2.2+e.seed)*.8);break;
      case 'deadline':case 'bossB':{const B=e.type==='bossB';st.cd-=edt;
        if(st.mode==='walk'){if(d<(B?460:340)&&st.cd<=0){st.mode='warn';st.t=B?.9:.7;st.dx=ux;st.dy=uy}}
        else if(st.mode==='warn'){st.t-=edt;sp=0;if(st.t>.25){st.dx=ux;st.dy=uy}if(st.t<=0){st.mode='charge';st.t=B?.8:.9;A.blip(90,.5,'sawtooth',.3,60)}}
        else if(st.mode==='charge'){st.t-=edt;ux=st.dx;uy=st.dy;sp=B?640:540;if(st.t<=0){st.mode='walk';st.cd=B?2.2:2.6}}
        if(B){st.sum-=edt;if(st.sum<=0&&st.mode==='walk'){st.sum=7;st.mode='slam';st.t=1.1;st.sx=e.x;st.sy=e.y}
          if(st.mode==='slam'){sp=0;st.t-=edt;if(st.t<=0){st.mode='walk';explode(e.x,e.y,230,0,false,'#ff5a4a');shake=14;A.boom(1.3);if(d<230)hurt(e.d.dmg*hs);for(let i=0;i<8;i++)spawn('small',e.x+rnd(-80,80),e.y+rnd(-60,60),{plain:1})}}}
        break}
      case 'eye':{if(d<300){ux=-ux;uy=-uy}else if(d<400){[ux,uy]=[-uy,ux];sp*=.6}
        st.cd-=edt;
        if(st.mode==='walk'&&st.cd<=0&&d<620){st.mode='warn';st.t=.95}
        else if(st.mode==='warn'){sp*=.2;st.t-=edt;if(st.t>.3){st.tx=ux;st.ty=uy}if(st.t<=0){st.mode='fire';st.t=.22;A.blip(900,.25,'sawtooth',.3,-600);
            // beam vs player
            const px=p.x-e.x,py=p.y-e.y,along=px*st.tx+py*st.ty,perp=Math.abs(px*st.ty-py*st.tx);if(along>0&&along<900&&perp<17)hurt(e.d.dmg*hs)}}
        else if(st.mode==='fire'){sp=0;st.t-=edt;if(st.t<=0){st.mode='walk';st.cd=rnd(3,4.5)}}
        break}
      case 'spiral':{const k=d>110?.42:-.2;[ux,uy]=[-uy*.9+ux*k,ux*.9+uy*k];st.shoot-=edt;if(st.shoot<=0&&d<430){st.shoot=rnd(1.8,2.6);const a=Math.atan2(dy,dx);ebullets.push({x:e.x,y:e.y,vx:Math.cos(a)*250,vy:Math.sin(a)*250,life:3,rot:0,orb:1})}break}
      case 'shame':{st.cd-=edt;if(st.a===undefined)st.a=1;
        if(st.mode==='walk'){st.a=Math.min(1,st.a+edt*3);if(st.cd<=0&&d<720){st.mode='fade';st.t=.45}}
        else if(st.mode==='fade'){sp=0;st.t-=edt;st.a=Math.max(0,st.t/.45);if(st.t<=0){const a=Math.atan2(-dy,-dx)+Math.PI+rnd(-.7,.7);e.x=p.x+Math.cos(a)*175;e.y=p.y+Math.sin(a)*175;st.mode='appear';st.t=.55;A.blip(520,.3,'sine',.2,-300)}}
        else if(st.mode==='appear'){sp=0;st.t-=edt;st.a=1-Math.max(0,st.t/.55)*.8;st.dx=ux;st.dy=uy;if(st.t<=0){st.mode='lunge';st.t=.42;st.a=1}}
        else if(st.mode==='lunge'){st.t-=edt;ux=st.dx;uy=st.dy;sp=500;if(st.t<=0){st.mode='walk';st.cd=rnd(3.6,5)}}
        break}
      case 'burnout':st.cd-=edt;
        if(st.mode==='walk'&&st.cd<=0&&d<620){st.mode='warn';st.t=.7}
        else if(st.mode==='warn'){sp=0;st.t-=edt;if(st.t<=0){st.mode='walk';st.cd=3.4;A.boom(.6);rings.push({x:e.x,y:e.y,r:20,R:90,life:.3,c:'#ff9a4a'});for(let i=0;i<12;i++){const a=i/12*TAU+rnd(.5);ebullets.push({x:e.x,y:e.y,vx:Math.cos(a)*200,vy:Math.sin(a)*200,life:3.2,rot:a,fire:1})}}}
        break;
      case 'bossA':st.cd-=edt;if(st.cd<=0){st.cd=3.1;for(let i=0;i<14;i++){const a=i/14*TAU+T;ebullets.push({x:e.x,y:e.y,vx:Math.cos(a)*175,vy:Math.sin(a)*175,life:5,rot:a})}}
        st.sum-=edt;if(st.sum<=0){st.sum=9;for(let i=0;i<6;i++)spawn('regret',e.x+rnd(-90,90),e.y+rnd(-60,60),{plain:1})}break;
    }
    e.ang=Math.atan2(uy,ux);
    e.x+=(ux*sp*edt+e.kx*dt);e.y+=(uy*sp*edt+e.ky*dt);e.kx*=Math.pow(.004,dt);e.ky*=Math.pow(.004,dt);
    if(p.weep>0&&d<175+e.r){const k=175+e.r;e.x=lerp(e.x,p.x-dx/d*k,Math.min(1,dt*6));e.y=lerp(e.y,p.y-dy/d*k,Math.min(1,dt*6))}
    e.flash-=dt;e.hitCd-=edt;e.orbCd-=dt;
    const cx=Math.floor(e.x/GC),cy=Math.floor(e.y/GC);
    for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++){const a=grid.get(gkey(cx+ox,cy+oy));if(!a)continue;
      for(const o of a){if(o===e||o.fly!==e.fly)continue;const sx=e.x-o.x,sy=e.y-o.y,rr=e.r+o.r,dd=sx*sx+sy*sy;
        if(dd<rr*rr&&dd>.01){const q=Math.sqrt(dd),push=(rr-q)*.5*(o.r/(e.r+o.r));e.x+=sx/q*push;e.y+=sy/q*push}}}
    if(!e.fly)pushOut(e,e.r*.8);
    if(d<e.r+13&&!e.fly&&!(e.type==='shame'&&e.st.a<.6)){if(e.type==='panic'){e.hp=0;killEnemy(e)}else if(e.hitCd<=0){e.hitCd=.7;hurt(e.d.dmg*hs*(e.elite?1.4:1))}}
  }
  // bullets
  for(const b of bullets){
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;b.rot+=dt*9;
    const cannon=b.k==='cannon';
    if(b.life<=0||blocked(b.x,b.y)){b.dead=true;if(cannon){explode(b.x,b.y,120,b.dmg,false);shake=Math.max(shake,8);A.boom()}else if(b.life>0)sparks(b.x,b.y,4,'#ffd98a');continue}
    const cx=Math.floor(b.x/GC),cy=Math.floor(b.y/GC),rg=cannon?2:1;
    outer:for(let ox=-rg;ox<=rg;ox++)for(let oy=-rg;oy<=rg;oy++){const a=grid.get(gkey(cx+ox,cy+oy));if(!a)continue;
      for(const e of a){if(e.dead||(b.hit&&b.hit.includes(e)))continue;const dx=e.x-b.x,dy=e.y-b.y,rr=e.r+b.r;
        if(dx*dx+dy*dy<rr*rr){const bl=Math.hypot(b.vx,b.vy);hitEnemy(e,b.dmg,b.vx/bl*b.kb,b.vy/bl*b.kb);paint(b.x,b.y,e.d.paint,cannon?5:2,.5);
          if(p.explode&&!cannon)explode(b.x,b.y,34+p.explode*11,b.dmg*.5,false);
          (b.hit||(b.hit=[])).push(e);
          if(cannon){if(e.d.boss){b.dead=true;explode(b.x,b.y,120,b.dmg,false);A.boom()}continue}
          if(b.pierce>0)b.pierce--;
          else if(b.bounce>0){b.bounce--;let bd=1e9,be=null;for(const o of enemies){if(o.dead||b.hit.includes(o))continue;const q=(o.x-b.x)**2+(o.y-b.y)**2;if(q<bd&&q<340*340){bd=q;be=o}}
            if(be){const a2=Math.atan2(be.y-b.y,be.x-b.x);b.vx=Math.cos(a2)*bl;b.vy=Math.sin(a2)*bl;b.life=Math.max(b.life,.4)}else b.dead=true}
          else b.dead=true;
          break outer}}}
  }
  for(const b of ebullets){b.x+=b.vx*edt;b.y+=b.vy*edt;b.life-=edt;b.rot+=dt*5;if(b.life<=0||blocked(b.x,b.y))b.dead=true;
    else if((b.x-p.x)**2+(b.y-p.y)**2<17*17){b.dead=true;hurt(ET.notice.dmg*hs)}}
  if(p.orbs){p.orbA+=dt*2.6;for(let i=0;i<p.orbs;i++){const a=p.orbA+i/p.orbs*TAU,ox=p.x+Math.cos(a)*80,oy=p.y+Math.sin(a)*60;
    for(const e of enemies){if(e.dead||e.orbCd>0)continue;const dx=e.x-ox,dy=e.y-oy,rr=e.r+14;if(dx*dx+dy*dy<rr*rr){e.orbCd=.35;hitEnemy(e,p.dmg*1.1,dx*6,dy*6)}}}}
  if(p.bolt){p.boltT-=dt;if(p.boltT<=0){p.boltT=Math.max(.45,2.4-p.bolt*.33);const c=enemies.filter(e=>!e.dead&&(e.x-p.x)**2+(e.y-p.y)**2<440*440);
    if(c.length){const e=pick(c),pts=[];let x=e.x+rnd(-70,70),y=e.y-520;for(let i=0;i<10;i++){pts.push([x,y]);x=lerp(x,e.x,.3)+rnd(-24,24);y+=52}pts.push([e.x,e.y]);
      bolts.push({pts,life:.24,x:e.x,y:e.y});explode(e.x,e.y,48+p.bolt*7,p.dmg*(3+p.bolt*1.6),false,'#cfe4ff');A.thud(.6,3200,.22);shake=Math.max(shake,3)}}}
  if(p.shout){p.shoutT-=dt;if(p.shoutT<=0){p.shoutT=Math.max(2.4,6.2-p.shout*.6);const Rr=150+p.shout*26;rings.push({x:p.x,y:p.y,r:20,R:Rr,life:.4,c:'#f0e6cf'});
    floatText(p.x,p.y-74,pick(['NO.','ENOUGH.','NOT TONIGHT.','BACK.']),'#f0e6cf',26);A.blip(180,.3,'sawtooth',.25,-60);
    for(const e of enemies){if(e.dead)continue;const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1;if(d<Rr+e.r)hitEnemy(e,p.dmg*(1.5+p.shout),dx/d*640,dy/d*640)}}}
  for(const m of motes){m.x+=m.vx*dt;m.y+=m.vy*dt;m.vx*=Math.pow(.02,dt);m.vy*=Math.pow(.02,dt);m.t+=dt;const dx=p.x-m.x,dy=p.y-m.y,d=Math.hypot(dx,dy)||1;
    if(d<p.magnet||m.pull){m.pull=true;const s=540+Math.max(0,300-d);m.x+=dx/d*s*dt;m.y+=dy/d*s*dt}
    if(d<18){m.dead=true;gainXp(m.v);A.blip(rnd(820,980),.07,'sine',.09)}}
  for(const q of pickups){q.t+=dt;if((q.x-p.x)**2+(q.y-p.y)**2<32*32){q.dead=true;
    if(q.k==='tea'){heal(30+p.maxhp*.12);say('TENDERNESS',pick(V.tea));A.blip(523,.4,'sine',.35);floatText(p.x,p.y-70,'+ warmth','#e79aa0',18)}
    else{goldFlash=1;hitstop=.25;say('TENDERNESS',pick(V.memory),true);A.swell();const Rr=viewR();
      for(const e of enemies){if(e.dead)continue;if((e.x-p.x)**2+(e.y-p.y)**2<Rr*Rr){if(e.d.boss)hitEnemy(e,e.mhp*.3);else{e.hp=0;killEnemy(e,true)}}}ebullets.length=0;heal(15)}}}
  for(const q of parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=Math.pow(.01,dt);q.vy*=Math.pow(.01,dt);q.life-=dt;q.z=Math.max(0,q.z-90*dt);
    if(q.life<=0){q.dead=true;if(!q.glow&&!q.ghost&&Math.random()<.55)decal(q.x,q.y,q.c,q.r*1.5)}}
  for(const f of floats){f.life-=dt;f.y-=18*dt}
  for(const b of bolts)b.life-=dt;for(const r of rings){r.life-=dt;r.r=lerp(r.r,r.R,Math.min(1,dt*14))}
  const alive=a=>{let j=0;for(let i=0;i<a.length;i++)if(!a[i].dead)a[j++]=a[i];a.length=j};
  alive(enemies);alive(bullets);alive(ebullets);alive(motes);alive(pickups);alive(parts);
  floats=floats.filter(f=>f.life>0);bolts=bolts.filter(b=>b.life>0);rings=rings.filter(r=>r.life>0);
  streakT-=dt;if(streakT<=0)streakN=0;
  if(dawnIdx<V.dawn.length&&T+dawnBonus>=V.dawn[dawnIdx][0]){const d=V.dawn[dawnIdx++];say(d[1],d[2],true)}
  if(pending>0&&state==='play'&&!ev&&!vibe&&!(p.weep>0)&&!(p.holy>0))openLevel();
}

/* ───────── render ───────── */
function light(x,y,r,c,a){const g=lc.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${c[0]},${c[1]},${c[2]},${a})`);g.addColorStop(.4,`rgba(${c[0]},${c[1]},${c[2]},${a*.5})`);g.addColorStop(1,`rgba(${c[0]},${c[1]},${c[2]},0)`);lc.fillStyle=g;lc.fillRect(x-r,y-r,r*2,r*2)}
function glow(x,y,r,col){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
function render(dt){
  const alivePl=state==='play'||state==='levelup'||state==='pause'||state==='call';
  const dawn=clamp((T+dawnBonus)/600,0,1)*dawnK,cath=alivePl&&(p.cathT>0||isRage());
  shake=Math.max(0,shake-dt*28);const sx=rnd(-shake,shake),sy=rnd(-shake,shake);
  const hw=W/2/zoom,hh=H/2/zoom,x0=cam.x-hw-10,y0=cam.y-hh-10,x1=cam.x+hw+10,y1=cam.y+hh+10;
  const world=c=>c.setTransform(ZS,0,0,ZS,SW/2+sx*SS-cam.x*ZS,SH/2+sy*SS-cam.y*ZS);
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;world(ctx);
  vis=G.drawGround(x0,y0,x1,y1,T);
  // paint left behind
  for(const d of decals){if(d.x<x0-40||d.x>x1+40||d.y<y0-40||d.y>y1+40)continue;ctx.globalAlpha=d.al;E(d.x,d.y,d.r,d.r*d.s,d.c,d.a)}ctx.globalAlpha=1;
  if(pit)G.drawPit(pit.x,pit.y,T,pit.o);
  // telegraphs on the ground
  for(const e of enemies){const st=e.st;
    if((e.type==='deadline'||e.type==='bossB')&&st.mode==='warn'){ctx.strokeStyle='rgba(255,70,60,.55)';ctx.lineWidth=e.r*1.4;ctx.lineCap='butt';ctx.setLineDash([18,12]);ctx.lineDashOffset=-T*120;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.x+st.dx*(e.d.boss?520:480),e.y+st.dy*(e.d.boss?520:480));ctx.stroke();ctx.setLineDash([])}
    if(st.mode==='slam'){ctx.fillStyle=`rgba(255,60,50,${.16+.2*(1-st.t/1.1)})`;ctx.beginPath();ctx.ellipse(e.x,e.y,230,230,0,0,TAU);ctx.fill();ctx.strokeStyle='rgba(255,90,70,.8)';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(e.x,e.y,230*(1-st.t/1.1),230*(1-st.t/1.1),0,0,TAU);ctx.stroke()}
    if(e.type==='eye'&&st.mode==='warn'&&st.tx!==undefined){ctx.strokeStyle=`rgba(255,60,50,${.35+.4*Math.sin(T*40)})`;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.x+st.tx*900,e.y+st.ty*900);ctx.stroke()}}
  if(tram&&tram.warn>0){const a=.25+.25*Math.sin(T*22);ctx.fillStyle=`rgba(255,210,120,${a})`;ctx.fillRect(x0,tram.y-44,x1-x0,88)}
  // pickups & clarity
  for(const q of pickups){const b=Math.sin(q.t*4)*3;
    if(q.k==='tea'){E(q.x+3,q.y+5,13,6,'rgba(0,0,0,.45)');R(q.x-9,q.y-18+b,18,16,'#efe6cf','#12141a',1.6);E(q.x,q.y-18+b,9,3.4,'#9a5a2c');ctx.strokeStyle='#12141a';ctx.lineWidth=4.4;ctx.beginPath();ctx.arc(q.x+11,q.y-10+b,5,-1.3,1.3);ctx.stroke();ctx.strokeStyle='#efe6cf';ctx.lineWidth=2.4;ctx.stroke();
      ctx.strokeStyle='rgba(240,232,214,.6)';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(q.x-2,q.y-24+b);ctx.quadraticCurveTo(q.x-9+b,q.y-34,q.x-1,q.y-46);ctx.stroke()}
    else{E(q.x+3,q.y+5,16,6,'rgba(0,0,0,.45)');ctx.save();ctx.translate(q.x,q.y-16+b);ctx.rotate(-.12+Math.sin(q.t*2)*.08);R(-14,-16,28,32,'#f3ead2','#12141a',1.8);R(-10,-12,20,19,'#e9ae48');C(3,-4,5.5,'#fff3c4');ctx.fillStyle='#7a4a22';ctx.fillRect(-10,2,20,5);ctx.restore()}}
  for(const m of motes){const s=3+Math.sin(m.t*6);E(m.x,m.y-8,s+3,s+3,'rgba(227,173,69,.25)');E(m.x,m.y-8,s,s,'#f8e2a2')}
  // y-sorted world
  const list=[];
  for(const c of vis)for(const it of c.items)list.push({y:it.y,it});
  if(phone)list.push({y:phone.y,it:phone,ring:phone.ring});
  for(const e of enemies){if(e.x<x0-120||e.x>x1+120||e.y<y0-60||e.y>y1+220)continue;list.push({y:e.fly?e.y+30:e.y,e})}
  if(alivePl)list.push({y:p.y,pl:1});
  if(pit&&pit.r>0)list.push({y:pit.y+2,dv:1});for(const b of bots)list.push({y:b.y,bot:b});
  if(tram&&tram.warn<=0)list.push({y:tram.y+34,tr:1});
  list.sort((a,b)=>a.y-b.y);
  for(const o of list){
    if(o.it)G.drawItem(o.it,T,o.ring);
    else if(o.e){G.drawEnemy(o.e,T,p.x);const e=o.e;if((e.type==='deadline'||e.type==='burnout')&&e.hp<e.mhp||e.elite){const bw=e.r*1.7,by=e.y-G.figHeight(e)-12;ctx.fillStyle='rgba(0,0,0,.65)';ctx.fillRect(e.x-bw/2,by,bw,4.5);ctx.fillStyle=e.elite?'#ffd35a':'#e3ad45';ctx.fillRect(e.x-bw/2,by,bw*Math.max(0,e.hp/e.mhp),4.5)}}
    else if(o.pl){G.drawPlayer(p,T,p.holy>0?9:p.w);G.drawScarf(scarf,p.devil)}
    else if(o.dv)G.drawDevil(pit.x,pit.y,T,pit.r,clamp((p.x-pit.x)/80,-1,1));
    else if(o.bot)G.drawBot(o.bot,T);
    else if(o.tr)G.drawTram(tram,T);
  }
  for(const b of ebullets){if(b.fire||b.orb){E(b.x,b.y,8,3.4,'rgba(0,0,0,.3)');C(b.x,b.y-24,b.fire?9:7,b.fire?'#ff8a2a':'#9a70e0','#12141a',1.4);C(b.x-1.5,b.y-25.5,b.fire?4.5:3,b.fire?'#ffe28a':'#e6dcff');continue}ctx.save();ctx.translate(b.x,b.y-24);ctx.rotate(b.rot);R(-9,-6,18,12,'#f3ead2','#12141a',1.4);ctx.strokeStyle='#b3372b';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(-9,-6);ctx.lineTo(0,1);ctx.lineTo(9,-6);ctx.stroke();ctx.restore();E(b.x,b.y,7,3,'rgba(0,0,0,.3)')}
  for(const b of bullets)if(b.k==='cannon'){E(b.x+3,b.y+3,17,8,'rgba(0,0,0,.5)');C(b.x,b.y-14,16,'#22252b','#0a0b0d',2.4);C(b.x-5,b.y-19,5,'#5a616b');ctx.strokeStyle='#0a0b0d';ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y-14,10,b.rot,b.rot+2);ctx.stroke()}
  if(alivePl&&p.orbs)for(let i=0;i<p.orbs;i++){const a=p.orbA+i/p.orbs*TAU,ox=p.x+Math.cos(a)*80,oy=p.y+Math.sin(a)*60-22;C(ox,oy,9,'#f6b9aa','#12141a',1.4);C(ox-2.5,oy-2.5,3,'#fff')}
  for(const c of vis)for(const cp of c.canopy)G.drawCanopy(cp,p.x,p.y);
  const chr=ev&&ev.k==='christ'?ev:null;
  if(chr){ctx.save();ctx.translate(0,-chr.h);G.drawChrist(chr.x,chr.y,T,chr.a);ctx.restore();if(chr.t>13.2&&chr.t<14.6)G.drawPlasma(lerp(chr.x-30,p.x+10,clamp((chr.t-13.2)/1.4,0,1)),lerp(chr.y-120,p.y-44,clamp((chr.t-13.2)/1.4,0,1)),T)}
  for(const q of parts){if(q.glow)continue;ctx.globalAlpha=Math.min(1,q.life*4);E(q.x,q.y-q.z,q.r,q.r,q.c)}ctx.globalAlpha=1;
  // wind-blown leaves
  for(const lf of leaves){lf.x-=dt*.11*lf.s;lf.y+=dt*.05*lf.s+Math.sin(T*2+lf.a)*.0008;lf.a+=dt*3;if(lf.x<-.05){lf.x=1.05;lf.y=Math.random()}if(lf.y>1.05)lf.y=-.05;
    E(x0+lf.x*(x1-x0),y0+lf.y*(y1-y0),5.5,2.6*Math.abs(Math.sin(lf.a))+.6,lf.c,lf.a)}

  /* lighting: build a light map, multiply it over the painting */
  const amb=[lerp(62,250,dawn)+flash*150+(cath?70:0),lerp(76,216,dawn)+flash*160+(cath?50:0),lerp(132,198,dawn)+flash*190];
  {const hc=[150,135,95];for(let k=0;k<3;k++)amb[k]=amb[k]*(1-darkL*.84)+holyL*hc[k];amb[0]+=darkL*24}
  lc.setTransform(1,0,0,1,0,0);lc.globalCompositeOperation='source-over';lc.fillStyle=`rgb(${amb[0]|0},${amb[1]|0},${amb[2]|0})`;lc.fillRect(0,0,lm.width,lm.height);
  lc.globalCompositeOperation='lighter';lc.setTransform(ZS/3,0,0,ZS/3,(SW/2+sx*SS-cam.x*ZS)/3,(SH/2+sy*SS-cam.y*ZS)/3);
  const lk=(1-dawn*.75)*(1-clamp(darkL*1.5,0,1)*(ev&&ev.k==='devil'?1:.45));
  for(const c of vis)for(const l of c.lights){const fl=l.fire?.8+.2*Math.sin(T*11+l.fl)*Math.sin(T*7.3+l.fl):(.94+.06*Math.sin(T*9+l.fl))*(Math.sin(T*1.7+l.fl*3)>.995?.4:1);light(l.x,l.y,l.r,l.c,l.a*fl*lk)}
  if(alivePl){light(p.x,p.y-10,420,[255,226,180],.6*lk+.1);if(p.recoil>.5)light(p.x+Math.cos(p.ang)*30,p.y+Math.sin(p.ang)*30,260,[255,200,120],.8);
    if(cath)light(p.x,p.y,560,[255,214,130],.8);if(p.orbs)light(p.x,p.y-10,150,[255,170,150],.35)}
  for(const e of enemies){if(e.type==='panic')light(e.x,e.y-20,95,[255,130,50],.55);else if(e.type==='burnout')light(e.x,e.y-40,190,[255,130,50],.75);else if(e.d.boss)light(e.x,e.y-60,300,[190,130,255],.5);else if(e.elite)light(e.x,e.y-20,130,[255,200,90],.6);
    else if(e.st.mode==='charge'||e.st.mode==='warn')light(e.x,e.y-30,130,[255,70,60],.6)}
  if(chr)light(chr.x,chr.y-chr.h-80,760,[255,240,200],chr.a);
  if(pit){light(pit.x,pit.y,460*pit.o,[255,50,20],.95*pit.o);light(p.x,p.y-10,120,[255,90,60],.4*pit.o)}
  for(const b of bots)light(b.x,b.y-30,110,[255,40,20],.7);
  if(alivePl&&p.devil)light(p.x,p.y-20,260,[255,60,40],.55);
  if(alivePl&&p.holy>0){const ux=Math.cos(p.ang),uy=Math.sin(p.ang);for(let i=0;i<7;i++)light(p.x+ux*(60+i*190),p.y+uy*(60+i*190),260,[255,240,200],.5)}
  for(const r of rings)light(r.x,r.y,r.R*1.7,[255,210,140],clamp(r.life*3,0,1)*.8);
  for(const b of bolts)light(b.x,b.y,340,[190,220,255],clamp(b.life*5,0,1));
  for(const q of pickups)light(q.x,q.y-10,q.k==='memory'?190:100,q.k==='memory'?[255,215,120]:[255,190,150],.7);
  if(phone&&phone.ring)light(phone.x,phone.y-40,230,[110,235,220],.5+.4*Math.sin(T*18));
  if(tram){if(tram.warn<=0){light(tram.x+tram.dir*260,tram.y,460,[255,236,180],1);light(tram.x,tram.y-20,330,[255,205,120],.8)}else light(tram.x+tram.dir*((2.4-tram.warn)*300),tram.y,520,[255,236,180],.5)}
  for(const b of bullets)if(b.k==='cannon')light(b.x,b.y,110,[255,190,120],.4);
  for(const b of ebullets)if(b.fire)light(b.x,b.y,70,[255,140,60],.5);
  ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='multiply';ctx.drawImage(lm,0,0,SW,SH);

  /* additive pass: everything that glows */
  ctx.globalCompositeOperation='lighter';world(ctx);
  for(const c of vis){for(const it of c.items){
      if(it.k==='lamp'){glow(it.x+16*it.f,it.y-114,34,`rgba(255,205,120,${.85*lk+.08})`);ctx.fillStyle=`rgba(255,200,120,${.07*lk})`;ctx.beginPath();ctx.moveTo(it.x+16*it.f-6,it.y-108);ctx.lineTo(it.x+16*it.f+6,it.y-108);ctx.lineTo(it.x+70,it.y+18);ctx.lineTo(it.x-58,it.y+18);ctx.fill()}
      else if(it.k==='barrel'){glow(it.x,it.y-40,44,'rgba(255,150,50,.75)');for(let i=0;i<5;i++){const ph=(T*.7+i*.21+it.s)%1;E(it.x+Math.sin(ph*9+i)*10,it.y-40-ph*90,1.6,1.6,`rgba(255,190,90,${1-ph})`)}}
      else if(it.k==='fountain')glow(it.x,it.y-20,90,'rgba(90,200,210,.22)')}
    for(const d of c.deco){if(d.k==='puddle'&&c.lights.length){const l=c.lights[0];ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.a);E(-d.rx*.2,0,d.rx*.5,d.ry*.3,`rgba(${l.c[0]},${l.c[1]},${l.c[2]},${.2*lk})`);ctx.restore()}
      else if(d.k==='manhole')for(let i=0;i<5;i++){const ph=(T*.22+i*.2+d.s)%1;E(d.x+Math.sin(ph*5+i)*16*ph,d.y-ph*130,12+ph*34,9+ph*24,`rgba(190,205,225,${.1*(1-ph)})`)}}}
  for(const b of bullets){if(b.k==='cannon')continue;const l=Math.hypot(b.vx,b.vy),ux=b.vx/l,uy=b.vy/l,y=b.y-26,len=b.k==='minigun'?30:b.k==='shotgun'?18:34;
    ctx.lineCap='round';ctx.strokeStyle='rgba(255,160,60,.5)';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(b.x-ux*len,y-uy*len);ctx.lineTo(b.x,y);ctx.stroke();
    ctx.strokeStyle='#fff0c0';ctx.lineWidth=3.4;ctx.beginPath();ctx.moveTo(b.x-ux*len*.6,y-uy*len*.6);ctx.lineTo(b.x,y);ctx.stroke()}
  for(const e of enemies)if(e.type==='eye'&&e.st.mode==='fire'){const y=e.y-50*e.sc;ctx.strokeStyle='rgba(255,70,50,.9)';ctx.lineWidth=14;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(e.x,y);ctx.lineTo(e.x+e.st.tx*900,e.y+e.st.ty*900);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.stroke()}
  for(const r of rings){ctx.globalAlpha=clamp(r.life*3.5,0,1);ctx.strokeStyle=r.c;ctx.lineWidth=6;ctx.beginPath();ctx.ellipse(r.x,r.y,r.r,r.r*.72,0,0,TAU);ctx.stroke();ctx.lineWidth=18;ctx.globalAlpha*=.25;ctx.stroke()}ctx.globalAlpha=1;
  for(const b of bolts){ctx.globalAlpha=clamp(b.life*6,0,1);ctx.strokeStyle='#d8eaff';ctx.lineWidth=5;ctx.lineJoin='miter';ctx.beginPath();b.pts.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.stroke();ctx.lineWidth=16;ctx.globalAlpha*=.3;ctx.stroke()}ctx.globalAlpha=1;
  for(const q of parts)if(q.glow){ctx.globalAlpha=Math.min(1,q.life*5);E(q.x,q.y-q.z,q.r,q.r,q.c)}ctx.globalAlpha=1;
  for(const m of motes)glow(m.x,m.y-8,9,'rgba(255,215,120,.5)');
  if(alivePl&&p.orbs)for(let i=0;i<p.orbs;i++){const a=p.orbA+i/p.orbs*TAU;glow(p.x+Math.cos(a)*80,p.y+Math.sin(a)*60-22,26,'rgba(255,160,140,.6)')}
  if(tram&&tram.warn<=0){glow(tram.x+tram.dir*166,tram.y-6,60,'rgba(255,240,190,.9)');for(let i=0;i<7;i++)glow(tram.x-129+i*42,tram.y-60,24,'rgba(255,210,120,.35)')}
  if(alivePl&&p.holy>0){const ux=Math.cos(p.ang),uy=Math.sin(p.ang),bx=p.x+ux*52,by=p.y-34+uy*42,fl=.85+.15*Math.sin(T*60);ctx.lineCap='round';
    for(const [w,c] of [[136,'rgba(110,190,255,.1)'],[92,'rgba(255,226,160,.2)'],[48,'rgba(255,244,206,.6)'],[15,'#ffffff']]){ctx.strokeStyle=c;ctx.lineWidth=w*fl;ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(bx+ux*1500,by+uy*1500);ctx.stroke()}
    glow(bx,by,80,'rgba(255,246,216,.7)');for(let i=0;i<5;i++){const k=((T*2.4+i*.2)%1)*1500;ctx.globalAlpha=.5;ctx.strokeStyle='#bfe9ff';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(bx+ux*k,by+uy*k,26,70,p.ang,0,TAU);ctx.stroke()}ctx.globalAlpha=1}
  if(pit){glow(pit.x,pit.y,190*pit.o,`rgba(255,60,20,${.5*pit.o})`);const ey=pit.y+330*(1-pit.r)+28-268;if(pit.r>0&&ey<pit.y+14)for(const s of[-1,1])glow(pit.x+s*13,ey,30,'rgba(255,170,40,.95)')}
  for(const b of bots)glow(b.x+Math.cos(b.a)*5,b.y-36,20,'rgba(255,40,20,.9)');
  if(alivePl&&p.devil&&p.pose!=='sit')glow(p.x+(Math.cos(p.ang)>=0?5:-5),p.y-51,12,'rgba(255,220,80,.9)');
  if(cath){ctx.globalAlpha=.5+.2*Math.sin(T*12);glow(p.x,p.y-26,90,'rgba(255,214,130,.6)');ctx.globalAlpha=1}
  // rain: splashes on the stones, streaks in the air
  const rainK=clamp(1-holyL*1.5,0,1)*(ev&&ev.k==='devil'?clamp(1-ev.t,0,1):1);
  const nr=Math.round(lerp(1,.15,dawn)*rain.length*rainK),ns=Math.round(lerp(1,.15,dawn)*splashes.length*rainK);
  ctx.strokeStyle='rgba(200,220,240,.5)';ctx.lineWidth=1.3;
  for(let i=0;i<ns;i++){const s=splashes[i];s.t+=dt*2.6;if(s.t>=1||s.x<x0||s.x>x1||s.y<y0||s.y>y1){s.t=0;s.x=rnd(x0,x1);s.y=rnd(y0,y1)}ctx.globalAlpha=(1-s.t)*.5;ctx.beginPath();ctx.ellipse(s.x,s.y,2+s.t*9,1+s.t*4.5,0,0,TAU);ctx.stroke()}
  ctx.globalAlpha=1;ctx.setTransform(SS,0,0,SS,0,0);
  ctx.strokeStyle=`rgba(190,212,235,${.2+flash*.3})`;ctx.lineWidth=1.3;ctx.beginPath();
  for(let i=0;i<nr;i++){const r=rain[i];r.y+=dt*1.9*r.s;r.x-=dt*.26*r.s;if(r.y>1.05){r.y=-.05;r.x=Math.random()*1.25}const x=r.x*W,y=r.y*H;ctx.moveTo(x,y);ctx.lineTo(x-r.l*.16,y+r.l)}ctx.stroke();
  if(dawn>.05){const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,`rgba(255,160,100,${dawn*.22})`);g.addColorStop(.6,'rgba(255,160,100,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
  if(holyL>.01){ctx.fillStyle=`rgba(255,236,190,${holyL*.09})`;ctx.fillRect(0,0,W,H)}
  if(chr&&chr.a>0){const cx=(chr.x-cam.x)*zoom+W/2,cy=(chr.y-chr.h-110-cam.y)*zoom+H/2;
    for(let i=0;i<6;i++){const o=(i-2.5)*70+Math.sin(T*.5+i)*30,w=40+((i*37)%50),g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(255,244,210,${.16*chr.a})`);g.addColorStop(1,'rgba(255,244,210,0)');
      ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(cx+o*.25-w*.3,-10);ctx.lineTo(cx+o*.25+w*.3,-10);ctx.lineTo(cx+o*2.4+w*2,H);ctx.lineTo(cx+o*2.4-w*2,H);ctx.fill()}
    const g=ctx.createRadialGradient(cx,cy,0,cx,cy,340*zoom);g.addColorStop(0,`rgba(255,246,220,${.5*chr.a})`);g.addColorStop(1,'rgba(255,246,220,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
  ctx.globalCompositeOperation='source-over';

  /* oil paint */
  hurtFlash=Math.max(0,hurtFlash-dt);goldFlash=Math.max(0,goldFlash-dt*.8);
  const grief=alivePl&&((vibe&&vibe.k==='grief')||p.weep>0),low=grief?1:alivePl&&p.hp<p.maxhp*.3&&!p.devil?1:state==='dead'?.8:0;
  if(gl){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,scene);gl.uniform2f(U.px,1.15/SW,1.15/SH);gl.uniform1f(U.time,T%100);gl.uniform1f(U.hurt,hurtFlash+darkL*.14+(alivePl&&p.devil?.08+.05*Math.sin(T*2.2):0));gl.uniform1f(U.gold,goldFlash+(cath?.12:0)+holyL*.2);
    gl.uniform1f(U.low,low);gl.uniform1f(U.paint,paintOn?1:0);gl.uniform1f(U.ab,Math.min(1,shake/8)+hurtFlash+(alivePl&&p.dive>0?.5:0)+darkL*.3);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
  else v2d.drawImage(scene,0,0);

  /* crisp overlay: words, crosshair, pointers */
  fxc.setTransform(DPR,0,0,DPR,0,0);fxc.clearRect(0,0,W,H);
  const wx=x=>(x-cam.x)*zoom+W/2+sx,wy=y=>(y-cam.y)*zoom+H/2+sy;
  fxc.textAlign='center';
  for(const f of floats){fxc.globalAlpha=clamp(f.life,0,1);fxc.font=`italic 600 ${f.size}px 'Cormorant Garamond',Georgia,serif`;fxc.fillStyle='rgba(0,0,0,.8)';fxc.fillText(f.t,wx(f.x)+1.5,wy(f.y)+1.5);fxc.fillStyle=f.c;fxc.fillText(f.t,wx(f.x),wy(f.y))}
  fxc.globalAlpha=1;
  const banner=(t,y,size,c,al)=>{fxc.globalAlpha=al;fxc.font=`italic 600 ${size}px 'Cormorant Garamond',Georgia,serif`;fxc.fillStyle='rgba(0,0,0,.85)';fxc.fillText(t,W/2+2,y+2);fxc.fillStyle=c;fxc.fillText(t,W/2,y);fxc.globalAlpha=1};
  const fs=clamp(W/26,20,44);
  if(caption){caption.life-=dt;if(caption.life<=0)caption=null;else banner(caption.t,H*.74,fs,caption.c,clamp(caption.life*2,0,1)*clamp((2.5-caption.life)*3,0,1))}
  if(alivePl&&vibe){const g=vibe.k==='grief';banner('♪ '+VB[vibe.i].t,H*.17,fs*.8,g?'#bcd3e6':'#ffe2a0',clamp(vibe.t,0,1)*(.75+.25*Math.sin(T*(g?2:9))));
    fxc.fillStyle=g?'rgba(188,211,230,.8)':'rgba(255,226,160,.9)';fxc.fillRect(W/2-90,H*.17+12,180*clamp(vibe.t/vibe.len,0,1),3)}
  if(alivePl&&p.holy>0&&!chr){banner('the everlasting · '+Math.ceil(p.holy),H*.17,fs*.7,'#fff3c8',.9)}
  if(ev&&ev.k==='turn'){fxc.fillStyle=`rgba(0,0,0,${clamp(ev.t<.7?ev.t*6:1-(ev.t-.7)*1.6,0,1)})`;fxc.fillRect(0,0,W,H);if(ev.t>.7&&ev.t<1)  {fxc.fillStyle='rgba(190,10,0,.5)';fxc.fillRect(0,0,W,H)}}
  const pointer=(tx,ty,col,label)=>{const X=wx(tx),Y=wy(ty);if(X>30&&X<W-30&&Y>30&&Y<H-30)return;const a=Math.atan2(Y-H/2,X-W/2),m=54,ex=clamp(W/2+Math.cos(a)*1e4,m,W-m),ey=clamp(H/2+Math.sin(a)*1e4,m,H-m);
    const k=Math.min((W/2-m)/Math.abs(Math.cos(a)||1e-6),(H/2-m)/Math.abs(Math.sin(a)||1e-6)),qx=W/2+Math.cos(a)*k,qy=H/2+Math.sin(a)*k;
    fxc.save();fxc.translate(qx,qy);fxc.fillStyle=col;fxc.strokeStyle='rgba(0,0,0,.7)';fxc.lineWidth=2;fxc.save();fxc.rotate(a);fxc.beginPath();fxc.moveTo(22,0);fxc.lineTo(8,-9);fxc.lineTo(8,9);fxc.closePath();fxc.stroke();fxc.fill();fxc.restore();
    fxc.font="600 11px Oswald,sans-serif";fxc.strokeText(label,0,-14);fxc.fillText(label,0,-14);fxc.restore()};
  if(state==='play'){
    if(phone&&phone.ring)pointer(phone.x,phone.y-40,'#6fe0d4','TELEPHONE');
    if(boss)pointer(boss.x,boss.y-80,'#c7a8ff',boss.d.name.toUpperCase());
    if(tram&&tram.warn>0){const Y=wy(tram.y);if(Y>0&&Y<H){fxc.fillStyle=`rgba(255,220,140,${.6+.4*Math.sin(T*20)})`;fxc.font="600 22px Oswald,sans-serif";fxc.fillText('TRAM',tram.dir>0?50:W-50,Y+8)}}
    if(!('ontouchstart' in window)&&!p.pose&&!ev){const mx=mouse.x,my=mouse.y,g=7+p.recoil*6;fxc.strokeStyle='rgba(0,0,0,.6)';fxc.lineWidth=4;for(let pass=0;pass<2;pass++){fxc.beginPath();for(const[ax,ay]of[[1,0],[-1,0],[0,1],[0,-1]]){fxc.moveTo(mx+ax*g,my+ay*g);fxc.lineTo(mx+ax*(g+8),my+ay*(g+8))}fxc.stroke();fxc.strokeStyle='#f6e2a0';fxc.lineWidth=2}
      fxc.fillStyle='#f6e2a0';fxc.beginPath();fxc.arc(mx,my,1.6,0,TAU);fxc.fill()}}
  for(const s of['move','aim']){const o=touch[s];if(!o)continue;fxc.strokeStyle='rgba(230,220,198,.35)';fxc.lineWidth=2;fxc.beginPath();fxc.arc(o.sx,o.sy,42,0,TAU);fxc.stroke();
    const dx=o.x-o.sx,dy=o.y-o.sy,d=Math.hypot(dx,dy)||1,k=Math.min(d,42);fxc.fillStyle='rgba(227,173,69,.55)';fxc.beginPath();fxc.arc(o.sx+dx/d*k,o.sy+dy/d*k,17,0,TAU);fxc.fill()}
}
function hud(){
  $('bMor').firstElementChild.style.width=clamp(p.hp/p.maxhp*100,0,100)+'%';$('tMor').textContent=(p.devil?'thirst · ':'')+Math.max(0,Math.ceil(p.hp))+' / '+p.maxhp;
  $('bCla').firstElementChild.style.width=clamp(xp/xpNeed*100,0,100)+'%';$('tLvl').textContent=level;
  $('dash').firstElementChild.style.width=clamp(1-p.dashT/p.dashCd,0,1)*100+'%';
  const tt=227+(T+dawnBonus)/600*180,hh=Math.floor(tt/60)%24,mm=Math.floor(tt%60);
  $('tClock').textContent=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')+'  ·  '+fmt(T);$('tKills').textContent=kills+' thoughts faced';
  const c=$('cath'),on=p.cathT>0;c.firstElementChild.style.width=(on?p.cathT/p.cathLen:p.cath/p.cathNeed)*100+'%';
  c.classList.toggle('ready',!on&&p.cath>=p.cathNeed&&state==='play');c.classList.toggle('active',on);$('cathLab').textContent=on?'CATHARSIS':p.cath>=p.cathNeed?'CATHARSIS — PRESS F':'catharsis';
  const cb=$('combo');let word='';for(const [n,w] of G.COMBO)if(streakN>=n)word=w;
  if(word){cb.style.opacity=clamp(streakT,0,1);cb.innerHTML=`<b>×${streakN}</b> ${word}`}else cb.style.opacity=0;
  if(boss)$('bossFill').style.width=clamp(boss.hp/boss.mhp*100,0,100)+'%';
}

/* ───────── loop ───────── */
const TEST=/[?&]test/.test(location.search);if(TEST)paintOn=false;
let last=performance.now(),hudT=0,perfT=0,perfN=0,perfStage=TEST?9:0;
reset();
function frame(now){
  const raw=now-last;let dt=clamp(raw/1000,0,.05);last=now;
  if(state==='play'){update(dt);
    // keep it smooth on slower machines: first lower the resolution, then drop the paint filter
    perfT+=raw;perfN++;if(perfN>=150){const avg=perfT/perfN;perfT=perfN=0;if(avg>27&&perfStage<2&&T>3){perfStage++;if(perfStage===1){Q=.7;resize()}else paintOn=false}}}
  else if(state==='title'){T+=dt;cam.x+=dt*16;cam.y+=dt*5;p.x=cam.x;p.y=cam.y}
  else if(state==='dead'){T+=dt*.5;for(const q of parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.9;q.vy*=.9;q.z=Math.max(0,q.z-90*dt);q.life-=dt;if(q.life<=0){q.dead=true;if(!q.glow&&!q.ghost)decal(q.x,q.y,q.c,q.r*1.5)}}
    parts=parts.filter(q=>!q.dead);for(const e of enemies){e.x+=Math.cos(e.ang+2.6)*e.sp*.3*dt;e.y+=Math.sin(e.ang+2.6)*e.sp*.3*dt}
    for(const f of floats){f.life-=dt;f.y-=18*dt}floats=floats.filter(f=>f.life>0);for(const r of rings)r.life-=dt;rings=rings.filter(r=>r.life>0)}
  render(state==='pause'||state==='levelup'||state==='call'?0:dt);
  hudT-=dt;if(hudT<=0&&state!=='title'){hudT=.1;hud()}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__twi={get s(){return{state,T,kills,level,hp:p.hp,n:enemies.length,gl:!!gl,paintOn,Q,w:p.w}},xp:n=>gainXp(n),hurt:n=>{p.inv=0;hurt(n)},
  set:(k,v)=>{if(k==='T')T=v;else if(k==='phoneAt')phoneAt=v;else if(k==='tramAt')tramAt=v;else if(k==='bossAt')bossAt=v;else p[k]=v},weap:()=>{p.have=[true,true,true,true];hudWeapons()},paint:v=>{paintOn=v},tp:()=>{if(phone){p.x=phone.x-70;p.y=phone.y}return !!phone},info:()=>({tram:!!tram,phone:!!phone,boss:!!boss,cols:cols.length}),cath:()=>{p.cath=p.cathNeed;catharsis()},vibe:i=>startVibe(i),pact:y=>pact(y),
  get x(){return{ev:ev&&ev.k,evt:ev&&ev.t,vibe:vibe&&vibe.k,holy:p.holy,weep:p.weep,devil:p.devil,bots:bots.length,pose:p.pose,dive:p.dive,holyL,darkL}}};
})();
