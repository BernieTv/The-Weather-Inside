/* The Weather Inside — sound effects, rain, and the radio (YouTube, audio only) */
(()=>{const G=window.G,$=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a,b)=>a+Math.random()*(b-a);
let AC=null,sfx=null,mus=null,noise=null,muted=false,musicVol=.75,synthOn=false,synthTimer=null;
const A=G.audio={};
A.init=()=>{
  if(AC){if(AC.state==='suspended')AC.resume();return}
  try{AC=new (window.AudioContext||window.webkitAudioContext)();
    const comp=AC.createDynamicsCompressor();comp.connect(AC.destination);
    sfx=AC.createGain();sfx.gain.value=.2;sfx.connect(comp);
    mus=AC.createGain();mus.gain.value=0;mus.connect(AC.destination);
    noise=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    // rain bed
    const s=AC.createBufferSource(),bp=AC.createBiquadFilter(),g=AC.createGain();s.buffer=noise;s.loop=true;bp.type='bandpass';bp.frequency.value=2400;bp.Q.value=.4;
    g.gain.value=.11;s.connect(bp);bp.connect(g);g.connect(sfx);s.start();A.rainGain=g;
  }catch(e){AC=null}
};
A.blip=(f,dur,type='sine',vol=.5,slide=0,delay=0)=>{
  if(!AC||muted)return;const t=AC.currentTime+delay,o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,f+slide),t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(sfx);o.start(t);o.stop(t+dur+.03);
};
A.thud=(vol=.4,f=900,dur=.09,type='lowpass',delay=0)=>{
  if(!AC||muted)return;const t=AC.currentTime+delay,s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();
  s.buffer=noise;s.loop=true;fl.type=type;fl.frequency.setValueAtTime(f,t);fl.frequency.exponentialRampToValueAtTime(Math.max(60,f*.12),t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(fl);fl.connect(g);g.connect(sfx);s.start(t,Math.random());s.stop(t+dur+.03);
};
A.shot=w=>{
  if(w===0){A.thud(.5,2600,.09);A.blip(190,.08,'square',.16,-110)}
  else if(w===1){A.thud(1,1500,.26);A.blip(95,.2,'sawtooth',.4,-60)}
  else if(w===2){A.thud(.26,3400,.04);A.blip(240+rnd(-20,20),.035,'square',.09,-100)}
  else{A.thud(1.1,500,.5);A.blip(60,.5,'sine',.9,-30)}
};
A.boom=(v=1)=>{A.thud(.9*v,700,.45);A.blip(70,.4,'sine',.7*v,-40)};
A.thunder=()=>{A.thud(1.3,260,2.6,'lowpass',.35);A.thud(.7,900,.3,'lowpass',.3)};
A.bell=()=>{for(let i=0;i<4;i++){A.blip(1320,.5,'triangle',.3,0,i*.32);A.blip(1975,.4,'sine',.14,0,i*.32)}};
A.ring=(v=1)=>{for(let i=0;i<8;i++){A.blip(880,.05,'square',.1*v,0,i*.06);A.blip(1100,.05,'square',.08*v,0,i*.06+.03)}};
A.chime=()=>{[392,523.25,659.25].forEach((f,i)=>A.blip(f,.7,'triangle',.4,0,i*.09))};
A.swell=()=>{[196,293.66,392,587.33,783.99].forEach((f,i)=>A.blip(f,2.2,'triangle',.34,0,i*.07));A.thud(.6,400,1.4)};
/* long voices for the two visitations */
function pad(freqs,dur,type,vol,att,cut,det=6){
  if(!AC||muted)return;const t=AC.currentTime,lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=cut;lp.connect(sfx);
  freqs.forEach((f,i)=>{[-det,det].forEach(d=>{const o=AC.createOscillator(),g=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();
    o.type=type;o.frequency.value=f;o.detune.value=d+i;l.frequency.value=4.2+i*.37;lg.gain.value=f*.004;l.connect(lg);lg.connect(o.frequency);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+att+i*.25);g.gain.setValueAtTime(vol,t+dur-3);g.gain.linearRampToValueAtTime(0,t+dur);
    o.connect(g);g.connect(lp);o.start(t);l.start(t);o.stop(t+dur+.1);l.stop(t+dur+.1)})});
}
A.choir=(dur=16)=>{pad([146.83,220,293.66,369.99,440,587.33,739.99,880],dur,'triangle',.3,2.2,2600);pad([1174.66,1479.98,1760],dur,'sine',.07,4,6000,9);
  [587.33,739.99,880,1174.66,1479.98].forEach((f,i)=>A.blip(f,3.5,'sine',.22,0,2.4+i*.42))};
A.dread=(dur=14)=>{pad([36.71,38.89,55,58.27,77.78],dur,'sawtooth',.5,3,210,14);pad([466.16,493.88,698.46],dur,'sine',.05,6,1200,22);
  if(AC&&!muted)for(let i=0;i<dur-1;i+=Math.max(.42,1.15-i*.06)){A.blip(52,.16,'sine',1,-20,i);A.blip(48,.2,'sine',.8,-18,i+.19)}};
A.scream=()=>{[1244,1109,932,622].forEach((f,i)=>A.blip(f,1.9,'sawtooth',.5,-f+50+i*9));A.thud(1.4,5200,1.8,'bandpass');A.thud(1.3,300,2.4);A.blip(40,2.6,'sine',1.2,-12)};
A.laugh=()=>{for(let i=0;i<7;i++)A.blip(118-i*7,.22,'sawtooth',.55,-34,i*.21)};
A.duck=v=>{duck=v;applyVol()};
/* where the radio is: which song, how many seconds in — the game listens for each song's moment */
A.radioPos=()=>{
  if(devil)return null;
  if(playing&&ready){try{return{i:ti,t:yt.getCurrentTime(),at:TRACKS[ti].vibe}}catch(e){}}
  if(!AC||!started)return null;let t=(AC.currentTime-t0)%787;
  for(let i=0;i<3;i++){const d=[254,280,253][i];if(t<d)return{i,t,at:TRACKS[i].vibe};t-=d}return null};

/* fallback: only if the radio really cannot reach YouTube */
function startSynth(){
  if(!AC||synthOn)return;synthOn=true;
  const delay=AC.createDelay(2);delay.delayTime.value=.72;const fb=AC.createGain();fb.gain.value=.48;
  const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1500;delay.connect(fb);fb.connect(lp);lp.connect(delay);delay.connect(mus);
  const chords=[[220,261.63,329.63,493.88],[174.61,220,261.63,329.63],[130.81,196,261.63,329.63],[164.81,196,246.94,369.99]];let ci=0;
  const step=()=>{if(!synthOn)return;const t=AC.currentTime,ch=chords[ci++%chords.length];
    ch.forEach((f,i)=>{[-4,5].forEach(det=>{const o=AC.createOscillator(),g=AC.createGain(),fl=AC.createBiquadFilter();
      o.type='sawtooth';o.frequency.value=f/2;o.detune.value=det+i;fl.type='lowpass';fl.frequency.value=420;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+3);g.gain.linearRampToValueAtTime(0,t+9.5);o.connect(fl);fl.connect(g);g.connect(mus);o.start(t);o.stop(t+10)})});
    const n=2+((Math.random()*3)|0);
    for(let k=0;k<n;k++){const f=G.pick(ch)*G.pick([1,2,2]),tt=t+rnd(.3,7),o=AC.createOscillator(),g=AC.createGain();
      o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(.11,tt+.02);g.gain.exponentialRampToValueAtTime(.001,tt+3.2);
      o.connect(g);g.connect(mus);g.connect(delay);o.start(tt);o.stop(tt+3.4)}
    synthTimer=setTimeout(step,8000)};
  step();applyVol();
}
function stopSynth(){synthOn=false;clearTimeout(synthTimer);if(mus)mus.gain.setTargetAtTime(0,AC.currentTime,.6)}

/* ── the radio ──
   start = seconds skipped at the beginning; cut = seconds dropped from the end
   (so station idents / "listen to …" outros are never heard). FADE = fade-out length. */
/* vibe = the second each song reaches the moment the hero cannot stand outside of
   (1: "you really hurt me" · 2: the "pa pa pa pa" near the end · 3: the verse where About Today gives way) */
const TRACKS=[{id:'5_FeK91k2cQ',start:0,cut:9,vibe:150},{id:'BWdekh6Jt4g',start:0,cut:9,vibe:205},{id:'Ef1nJWtkprU',start:0,cut:0,vibe:103}];
const FADE=2.5;
// played whole, one after another, only while the hero is in devil form
const DEVIL=['gCnqEi-ruNU','8iGiEM_xkgY','TIGTMODkq_w','VP-uqk5I8RI'];let devil=false,di=-1;const dbad=new Set();
// fine-tune by ear without editing: add ?cut1=12&cut2=6&vibe1=150&vibe2=205&vibe3=103 (seconds) to the page address
{const q=new URLSearchParams(location.search);TRACKS.forEach((t,i)=>{const c=parseFloat(q.get('cut'+(i+1))),st=parseFloat(q.get('start'+(i+1)));if(c>=0)t.cut=c;if(st>=0)t.start=st;const vb=parseFloat(q.get('vibe'+(i+1)));if(vb>=0)t.vibe=vb})}
let yt=null,ready=false,playing=false,ti=0,fade=1,started=false,duck=1,t0=0;const bad=new Set();
function applyVol(){const v=muted?0:musicVol;
  if(mus&&synthOn)mus.gain.setTargetAtTime(v*.9,AC.currentTime,.4);
  if(yt&&ready){try{yt.setVolume(v*100*fade*duck)}catch(e){}}}
function setTitle(s){$('rtitle').textContent=s;$('rtitle').title=s}
function fail(why){if(playing)return;setTitle(why||'YouTube is blocked on this page — humming instead');startSynth()}
function next(){
  if(!yt||!ready)return;
  if(devil){if(dbad.size>=DEVIL.length){devil=false;setTitle('those songs would not play')}
    else{for(let k=0;k<DEVIL.length;k++){di=(di+1)%DEVIL.length;if(!dbad.has(di))break}
      fade=1;applyVol();try{yt.loadVideoById({videoId:DEVIL[di],startSeconds:0})}catch(e){}return}}
  for(let k=0;k<TRACKS.length;k++){ti=(ti+1)%TRACKS.length;if(!bad.has(ti))break}
  if(bad.size>=TRACKS.length){playing=false;fail('these videos refuse to be embedded — humming instead');return}
  fade=1;applyVol();try{yt.loadVideoById({videoId:TRACKS[ti].id,startSeconds:TRACKS[ti].start})}catch(e){}
}
A.startRadio=()=>{
  if(started){try{yt&&ready&&yt.playVideo()}catch(e){}return}
  started=true;t0=AC?AC.currentTime:0;setTimeout(()=>{if(!playing)fail()},10000);
  window.onYouTubeIframeAPIReady=()=>{
    try{yt=new YT.Player('ytp',{width:220,height:220,videoId:TRACKS[0].id,
      playerVars:{start:TRACKS[0].start,autoplay:1,controls:0,disablekb:1,playsinline:1,rel:0,iv_load_policy:3,origin:location.origin},
      events:{
        onReady:e=>{ready=true;applyVol();try{if(devil)next();else e.target.playVideo()}catch(_){}},
        onStateChange:e=>{
          if(e.data===1){const first=!playing;playing=true;if(synthOn)stopSynth();let t='';try{t=yt.getVideoData().title}catch(_){}
            setTitle(t||('song '+(ti+1)));if(first&&G.say)G.say('OLD RADIO',G.pick(G.V.radio),true)}
          if(e.data===0)next();
        },
        onError:()=>{if(devil)dbad.add(di);else bad.add(ti);next()}
      }});}catch(e){fail()}
  };
  const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>fail();document.head.appendChild(s);
};
setInterval(()=>{ // fade out and leave before each video's outro
  if(!playing||!ready||devil)return;let d=0,c=0;try{d=yt.getDuration();c=yt.getCurrentTime()}catch(e){return}
  if(!(d>60)||!TRACKS[ti].cut)return; // cut:0 = play the whole video, untouched
  const rem=d-c-TRACKS[ti].cut;
  if(rem<=0){next();return}
  const f=clamp(rem/FADE,0,1);if(f!==fade){fade=f;applyVol()}
},250);
A.devilRadio=on=>{on=!!on;if(devil===on)return;devil=on;di=-1;if(yt&&ready)next()};
A.toggleMute=()=>{muted=!muted;applyVol();if(yt&&ready){try{muted?yt.mute():yt.unMute()}catch(_){}}return muted};
addEventListener('DOMContentLoaded',()=>{
  $('rnext').onclick=()=>{if(playing)next()};
  $('rvol').oninput=e=>{musicVol=e.target.value/100;applyVol()};
});
})();
