/* The Weather Inside — all the words, numbers and thoughts */
window.G={};
(()=>{const G=window.G;
G.pick=a=>a[(Math.random()*a.length)|0];
G.WHO={VISCERA:'#e0684f',ARITHMETIC:'#86b4dc',TENDERNESS:'#e79aa0',DREAD:'#aa8fd6',STUBBORNNESS:'#e3ad45','OLD RADIO':'#58b3ab','THE SQUARE':'#c4bdaa'};

G.V={
  start:[['THE SQUARE','03:47. Rain on old stone. A fountain that has kept running out of sheer spite. You fit right in.'],
         ['DREAD','They are coming. They were always coming. Tonight you simply came out to meet them.'],
         ['STUBBORNNESS','Good. Fine. We do this standing up.']],
  radio:['This song knows. It doesn\'t fix anything. It just knows, and stays in the room with you.',
         'Somebody was this sad once and tuned a guitar anyway. Think about that.',
         'Let it be sad. Sad is a place you can walk through. You have legs. Look — you\'re using them.',
         'The melody isn\'t asking you to cheer up. It is asking you to keep time.'],
  kills:['That is {n} thoughts. Not one of them was load-bearing.',
         '{n}. For the record: you are not the thoughts. You are the one counting them.',
         '{n} dissolved. The supply is infinite. Curiously, so far, so are you.',
         'Tally: {n}. Each one swore it was the truth. Each one turned to paint.'],
  low:['Hey. Hey. You are allowed to step back from them. Distance is not surrender.',
       'You are hurt and you are still here. Both. At the same time. Hold both.',
       'Find the warm cup. There is always a warm cup somewhere on the ground. It\'s that kind of night.'],
  hurt:['Ribs: present. Complaining. Functional.','That one landed. Note it, don\'t frame it.','Pain is just the body shouting your name. At least someone is.'],
  surge:['Something is coming from the {d}. It has your handwriting.','A crowd of them from the {d}. Familiar faces. All of them yours.','From the {d}: every 4 a.m. you ever had, arriving at once.'],
  ring:['They are on every side now, and they are running. Pick a direction and make a door.'],
  bossA:['Oh. That one. The tall one with its mouth sewn shut. You did the sewing, years ago.'],
  bossB:['It\'s Monday. It is somehow always Monday, and it is enormous, and it has a meeting for you.'],
  bossDead:['It\'s gone. It will be back — smaller. They come back smaller. That\'s the whole secret.','You looked directly at it and it could not survive being looked at.'],
  level:['Something settles. A thought you get to keep, for once.','Clarity. Brief, like all weather. Use it.','Write that one on your hand.'],
  dash:['Legs! We still have legs!','Momentum is a kind of hope with worse posture.'],
  tea:['Warm. Somebody left this for you. Possibly you.','A hot cup in the rain. Civilization, in its entirety.'],
  memory:['A good one. The afternoon with the light through the kitchen window. It clears the whole square.','You remember laughing until it hurt. Everything nearby dissolves. That is what it is for.'],
  idle:['Stillness is fine. They will come to you. They always know the address.','Standing in the rain is also a decision. A damp one.'],
  tramWarn:['The rails are singing. Get off the rails.','The 04:10. Exactly on time. It is the only thing in this city that is.','Bell. Headlamp. Forty tonnes of municipal indifference. Move.'],
  tramKill:['{n} thoughts, flattened by public transport. The city provides.','The tram took {n} of them. It did not even slow down. Be more like the tram.'],
  tramHit:['You have been struck by a tram. On the bright side, something finally happened to you instead of inside you.'],
  phone:['A telephone is ringing somewhere in the rain. It is, of course, for you.','That ringing. You could not answer. You have a long history of not answering.'],
  phoneMiss:['It stopped. They will call back. They always call back.'],
  cathReady:['It\'s all in your chest now. Every bit of it. Let it out. [F]'],
  cath:['NOW. All of it. Out loud. Let the whole square hear it.','This is what it was for. Every held breath. Spend it.'],
  cathEnd:['…There. Quieter now. You are lighter by exactly one scream.'],
  weapon:['A new way of speaking. Louder than the last.'],
  elite:['That one is wearing gold. It thinks it is important. Thoughts often do.'],
  thunder:['Thunder. The sky clearing its throat.','Somewhere above the rain there are stars. This is a fact, not a comfort. All right — a little comfort.'],
  split:['You shot a doubt and now there are two. That is, unfortunately, how doubt works.'],
  spiral:['Something is going around and around you. It is the same thought. It has been the same thought for an hour.'],
  shame:['Behind you. It is always behind you. That is the entire trick of it.'],
  burnout:['That one is on fire and still clocking in. Do not let it stand next to you.'],
  eye:['Something up there is not blinking. It is 4 a.m. and it would like to review your entire life.'],
  streak:['Look at you. A lighthouse with a revolver.','You\'re in rhythm now. The rain is on the off-beat.','This is not violence. This is housekeeping.'],
  dawn:[[120,'TENDERNESS','Two minutes out here. The sky is one shade less black. You did that by not leaving.'],
        [300,'THE SQUARE','Five minutes. The lamps look a little embarrassed now. Something is happening in the east.'],
        [480,'OLD RADIO','Eight minutes. Even the sad songs have a major chord hidden in them somewhere. Listen for it.'],
        [600,'TENDERNESS','Ten minutes. It\'s morning. It was always going to be morning. You just had to be here for it.'],
        [900,'STUBBORNNESS','Fifteen. At this point they\'re just keeping you company.']]
};

G.COMBO=[[8,'TIDYING UP'],[25,'HOUSEKEEPING'],[60,'SPRING CLEANING'],[120,'RENOVATION'],[220,'URBAN RENEWAL'],[400,'ENLIGHTENMENT (PROVISIONAL)']];

/* enemies: r=radius, sp=speed */
G.ET={
  regret:{name:'Regret',r:14,hp:2,sp:62,dmg:8,xp:1,paint:['#3f9aa6','#62c2bd','#2c6f86'],
    ep:['“should have called”','“that one email”','“the autumn of that year”','“what you said at the party”','“you had one job”','“if only”']},
  small:{name:'Small Talk',r:9,hp:1,sp:122,dmg:4,xp:1,paint:['#f0c850','#f7e08f','#e0a030'],
    ep:['“busy lately?”','“we should catch up!”','“living the dream”','“can\'t complain”','“how\'s work?”','“crazy weather”']},
  panic:{name:'Panic',r:12,hp:2,sp:228,dmg:17,xp:2,paint:['#f0643a','#ff9a4a','#ffd35a'],
    ep:['“NOW NOW NOW”','“it\'s too late”','“everyone noticed”','“AAAAAAA”']},
  notice:{name:'Final Notice',r:12,hp:4,sp:72,dmg:7,xp:3,paint:['#f2ead6','#b8dcdc','#d85040'],
    ep:['“second notice”','“amount due”','“we regret to inform”','“per our records”']},
  deadline:{name:'Deadline',r:26,hp:22,sp:50,dmg:20,xp:8,paint:['#d94a68','#f07a94','#efe6cf'],
    ep:['“per my last message”','“EOD”','“final_v7_REAL”','“quick sync?”','“just circling back”']},
  doubt:{name:'Doubt',r:16,hp:6,sp:84,dmg:9,xp:2,paint:['#9a70e0','#c7a8ff','#5f3fb0'],
    ep:['“are you sure?”','“but what if”','“did you lock it?”','“they were only being polite”']},
  eye:{name:'Insomnia',r:15,hp:7,sp:95,dmg:18,xp:5,paint:['#f2ecdc','#58b3ab','#d85040'],
    ep:['“03:47”','“04:12”','“still awake?”','“let\'s review everything”']},
  spiral:{name:'Rumination',r:12,hp:5,sp:255,dmg:10,xp:4,paint:['#58b3ab','#9a70e0','#f2ecdc'],
    ep:['“and another thing”','“go over it again”','“but why did they say that”','“again. from the top.”']},
  shame:{name:'Shame',r:15,hp:11,sp:70,dmg:17,xp:6,paint:['#e0527a','#f59ab0','#7a1f3c'],
    ep:['“everyone remembers”','“don\'t look at me”','“you know what you did”','“they were being kind”']},
  burnout:{name:'Burnout',r:30,hp:46,sp:40,dmg:24,xp:16,paint:['#ff8a2a','#ffd35a','#3a3230','#e8502f'],
    ep:['“just one more week”','“i\'m fine. i\'m fine.”','“no days off”','“it\'s only temporary”']},
  bossA:{name:'The Thing You Never Said',r:58,hp:300,sp:50,dmg:26,xp:80,boss:true,paint:['#9a70e0','#e3ad45','#f0643a','#62c2bd','#f2ecdc'],
    ep:['“…i\'m sorry.”','“…i miss you.”','“…i needed help.”','“…thank you.”']},
  bossB:{name:'Monday',r:58,hp:380,sp:60,dmg:30,xp:90,boss:true,paint:['#d94a68','#f2ecdc','#86b4dc','#e3ad45'],
    ep:['“see you next week.”','“this could have been an email.”']}
};

/* weapons — ways of speaking */
G.WEAPONS=[
 {id:'revolver',name:'The Plain Truth',short:'Revolver',rate:4.3,dmg:1,sp:920,life:.8,n:1,spread:.02,kb:110,shake:1.4,
  who:'STUBBORNNESS',f:'One sentence at a time. Aimed.'},
 {id:'shotgun',name:'Blunt Honesty',short:'Shotgun',rate:1.2,dmg:.85,sp:880,life:.3,n:8,spread:.5,kb:330,shake:6,
  who:'VISCERA',f:'Everything you think, all at once, at conversational distance. People will step back. That is the feature.',fx:'New weapon: a wide blast that throws them back'},
 {id:'minigun',name:'The Run-On Sentence',short:'Minigun',rate:17,dmg:.52,sp:980,life:.7,n:1,spread:.13,kb:55,shake:1.1,
  who:'ARITHMETIC',f:'and another thing and another thing and furthermore and in conclusion and also —',fx:'New weapon: a torrent that never pauses for breath'},
 {id:'cannon',name:'The Big Decision',short:'Cannon',rate:.75,dmg:6,sp:440,life:2.1,n:1,spread:0,kb:520,shake:9,
  who:'DREAD',f:'It is heavy. It is slow. It rolls straight through everything you were afraid of, and it does not stop to apologise.',fx:'New weapon: a cannonball that plows through crowds'}
];

/* upgrades — thoughts you keep */
G.UP=[
 {id:'multi',who:'STUBBORNNESS',t:'Say It Twice',f:'If a thing is worth saying to the dark, it is worth saying again, slightly to the left.',fx:'+1 projectile per shot',max:4,ap:p=>p.multi++},
 {id:'rate',who:'VISCERA',t:'The Hand Knows',f:'Your finger has stopped consulting you. Honestly? Good. You were slowing it down.',fx:'+20% fire rate',max:7,ap:p=>p.fireRate*=1.2},
 {id:'dmg',who:'STUBBORNNESS',t:'Heavier Words',f:'Stop mumbling at your demons. Enunciate.',fx:'+30% damage',max:8,ap:p=>p.dmg*=1.3},
 {id:'pierce',who:'ARITHMETIC',t:'The Unsent Letter',f:'One sentence, written once, goes through everybody it was ever meant for.',fx:'Bullets pierce +1 thought',max:5,ap:p=>p.pierce++},
 {id:'bounce',who:'ARITHMETIC',t:'It Bounces Off',f:'Angles. Everything that comes at you can be sent somewhere else. Geometry is a form of mercy.',fx:'Bullets ricochet +1 time',max:4,ap:p=>p.bounce++},
 {id:'boom',who:'VISCERA',t:'Loud Noises Help',f:'Sometimes the answer is a door slammed so hard the whole building reconsiders.',fx:'Bullets burst on impact',max:5,ap:p=>p.explode++},
 {id:'speed',who:'VISCERA',t:'Walk It Off',f:'Nobody ever solved it sitting down. Nobody solved it walking either, but the scenery was better.',fx:'+12% move speed',max:5,ap:p=>p.speed*=1.12},
 {id:'hp',who:'TENDERNESS',t:'Drink a Glass of Water',f:'It is embarrassing how much of the abyss turns out to be dehydration.',fx:'+30 max morale, fully restored',max:6,ap:p=>{p.maxhp+=30;p.hp=p.maxhp}},
 {id:'regen',who:'TENDERNESS',t:'Sleep, Actually',f:'Not the scrolling kind. The other kind. The kind with a you at the end of it.',fx:'Morale slowly returns',max:5,ap:p=>p.regen+=.7},
 {id:'orb',who:'TENDERNESS',t:'Call Your Mother Back',f:'A warm voice goes around and around you. It asks if you are eating. It burns whatever it touches.',fx:'+1 orbiting kind word',max:6,ap:p=>p.orbs++},
 {id:'bolt',who:'DREAD',t:'Weather Front',f:'The storm was never against you. It was just looking for somewhere to land. Point.',fx:'Lightning strikes nearby thoughts',max:6,ap:p=>p.bolt++},
 {id:'shout',who:'STUBBORNNESS',t:'Say It Out Loud',f:'“NO.” — a complete sentence. Louder. The pigeons three streets over should hear it.',fx:'A periodic shout shoves everything back',max:5,ap:p=>p.shout++},
 {id:'magnet',who:'OLD RADIO',t:'Open the Window',f:'Air. Somewhere a neighbour is frying onions. The world keeps leaving small gifts on the sill.',fx:'+60% pickup range',max:4,ap:p=>p.magnet*=1.6},
 {id:'crit',who:'OLD RADIO',t:'Laugh At It',f:'Look at it properly. The catastrophe has a stupid hat on. It has always had a stupid hat on.',fx:'+14% chance to hit ×3',max:5,ap:p=>p.crit+=.14},
 {id:'dash',who:'VISCERA',t:'Take the Long Way Home',f:'Go around. Going around is allowed. Whoever told you it wasn\'t is not here.',fx:'Faster dash, with a shockwave',max:4,ap:p=>{p.dashCd*=.78;p.dashWave++}},
 {id:'leech',who:'TENDERNESS',t:'Forgive Somebody',f:'Doesn\'t have to be them. Could be you. Start small. Start with the weather.',fx:'Dissolving thoughts sometimes heals you',max:5,ap:p=>p.leech+=.05},
 {id:'cath',who:'OLD RADIO',t:'Sing Along Badly',f:'Wrong key. Wrong words. Full volume. The song has never once minded.',fx:'Catharsis fills 30% faster and lasts longer',max:3,ap:p=>{p.cathGain*=1.3;p.cathLen+=1.5}}
];

/* phone calls. opt: l=label, who=skill, ch=chance (1 = no check), ok/no = [text, effect] */
G.CALLS=[
 {from:'YOUR MOTHER',lines:['The receiver is cold and smells of other people\'s bad news.','“You haven\'t called. I\'m not upset. I made soup. It\'s just… here. On the stove. Being soup.”'],
  opts:[
   {l:'“I\'m sorry. I\'ve been — it\'s been a lot.”',who:'TENDERNESS',ch:.85,
    ok:['“I know, love. I can hear the rain. Eat something.” Something in your chest unknots that has been knotted since autumn.',g=>{g.p.maxhp+=40;g.p.hp=g.p.maxhp},'+40 max morale, fully restored'],
    no:['The words come out as a cough. She understands anyway. She always did.',g=>g.heal(25),'+25 morale']},
   {l:'“I\'m busy, Mum.”',who:'STUBBORNNESS',ch:1,
    ok:['“Of course you are.” Click. Guilt, it turns out, is an excellent propellant.',g=>{g.p.dmg*=1.2;g.p.maxhp=Math.max(40,g.p.maxhp-10);g.p.hp=Math.min(g.p.hp,g.p.maxhp)},'+20% damage, −10 max morale']},
   {l:'Say nothing. Just listen to the kitchen behind her.',who:'OLD RADIO',ch:1,
    ok:['A kettle. A radio playing something from before you were born. You stay on the line until it clicks off by itself.',g=>g.level(),'A thought arrives']}]},
 {from:'YOU, AGED NINE',lines:['A small voice, very serious, slightly out of breath.','“Hello? Is this us? Are we an astronaut yet?”'],
  opts:[
   {l:'“No. But we\'re still here. That turned out to be the hard part.”',who:'TENDERNESS',ch:.8,
    ok:['A long pause. “…Okay. That\'s okay. Do we still like dinosaurs?” You do. You absolutely still do.',g=>{g.p.regen+=1;g.heal(30)},'Morale returns faster, +30 morale'],
    no:['“You sound tired.” — “I am.” — “You should go to bed.” Devastating. Correct.',g=>g.heal(15),'+15 morale']},
   {l:'“We\'re sort of a detective. Of feelings.”',who:'STUBBORNNESS',ch:.6,
    ok:['“COOL.” The line crackles with unearned, total faith. You stand up straighter.',g=>{g.p.pierce++;g.p.crit+=.1},'Bullets pierce +1, +10% critical'],
    no:['“That\'s not a real job.” The kid hangs up. The kid is laughing, though.',g=>g.heal(10),'+10 morale']},
   {l:'“Go to sleep. It\'s late.”',who:'VISCERA',ch:1,
    ok:['“YOU go to sleep.” Fair. You are suddenly very aware of your legs, and that they work.',g=>g.p.speed*=1.1,'+10% move speed']}]},
 {from:'THE BANK',lines:['Hold music. Then a voice like a stapler.','“We are calling regarding your account. There are several matters outstanding. There are, frankly, only matters outstanding.”'],
  opts:[
   {l:'“Have you ever really looked at the moon, though?”',who:'OLD RADIO',ch:.55,
    ok:['Silence. Then, very quietly: “…Not since I was a girl.” The file on you is closed. Somebody goes to a window.',g=>g.p.fireRate*=1.25,'+25% fire rate'],
    no:['“Sir, the moon is not a payment method.” Paper rustles. A great deal of paper. It is coming this way.',g=>g.ring('notice',10),'Final Notices are dispatched']},
   {l:'“I\'ll pay on Friday.” (You will not.)',who:'ARITHMETIC',ch:1,
    ok:['“Friday,” the voice repeats, writing it down, believing it. For one whole minute you are a person with a plan.',g=>g.level(),'A thought arrives']},
   {l:'Rip the cord out of the wall.',who:'STUBBORNNESS',ch:1,
    ok:['It comes away with a noise like a small victory. You feel like shouting. You do.',g=>{g.p.shout++},'+1 Say It Out Loud']}]},
 {from:'SOMEONE YOU USED TO KNOW',lines:['You know the breathing before the voice.','“Hi. Sorry. I was clearing out a drawer and I found your sweater. The grey one. I don\'t know why I called.”'],
  opts:[
   {l:'“Keep it. It always looked better on you.”',who:'TENDERNESS',ch:.7,
    ok:['A small laugh. The real one. “Take care of yourself, okay?” And for once it isn\'t a formality.',g=>{g.p.leech+=.07;g.heal(40)},'Dissolving thoughts heals you more, +40 morale'],
    no:['It comes out strange and too late. It was still true. Truth costs what it costs.',g=>{g.hurt(12);g.p.dmg*=1.15},'−12 morale, +15% damage']},
   {l:'“I\'m doing great, actually.”',who:'ARITHMETIC',ch:.35,
    ok:['Against every available figure, it sounds convincing. Even to you. Especially to you.',g=>g.p.dmg*=1.3,'+30% damage'],
    no:['The lie doesn\'t add up, and both of you can hear it not adding up.',g=>g.ring('panic',14),'Panic arrives']},
   {l:'Say nothing. Listen to the breathing until it stops.',who:'DREAD',ch:1,
    ok:['Neither of you hangs up for a long time. Everything you never said fills your chest to the brim.',g=>g.fullCath(),'Catharsis is ready']}]},
 {from:'A WRONG NUMBER',lines:['A cheerful stranger, somewhere warm and bright.','“Hello! Is this the bakery? I\'d like to order a cake. It\'s for my wife. She thinks I forgot.”'],
  opts:[
   {l:'“Yes. This is the bakery. What would she like written on it?”',who:'OLD RADIO',ch:.8,
    ok:['For three minutes you run a bakery. You take the order with great care. He says you have a kind voice. Nobody has audited that before.',g=>{g.p.maxhp+=30;g.heal(30)},'+30 max morale'],
    no:['You panic on the subject of frosting. He thanks you anyway, warmly, and means it.',g=>g.heal(18),'+18 morale']},
   {l:'“No. Wrong number.”',who:'ARITHMETIC',ch:1,
    ok:['“Oh! Sorry to bother you!” It bounces right off you. Things can do that, apparently.',g=>g.p.bounce++,'Bullets ricochet +1 time']}]},
 {from:'THE WEATHER SERVICE',lines:['A recorded voice, calm as a lake.','“This is a storm warning for the interior. Conditions: heavy. Visibility: poor. Outlook —” static “— unclear.”'],
  opts:[
   {l:'“Send it. Send all of it.”',who:'DREAD',ch:.65,
    ok:['The sky hears you. Something enormous takes your side.',g=>g.p.bolt+=2,'+2 Weather Front'],
    no:['The sky hears you. It is not picky about where it lands.',g=>{g.hurt(18);g.p.bolt++},'−18 morale, +1 Weather Front']},
   {l:'“Will it clear? Just tell me if it clears.”',who:'TENDERNESS',ch:1,
    ok:['A pause longer than a recording should allow. “…Yes. It always has.” The east is very slightly less dark.',g=>{g.dawn(75);g.heal(30)},'Dawn comes sooner, +30 morale']}]},
 {from:'NOBODY',lines:['You pick up. Dial tone. Under the dial tone, the rain. Under the rain, you.'],
  opts:[
   {l:'Say something into it anyway.',who:'STUBBORNNESS',ch:.7,
    ok:['“I\'m still here,” you tell the dial tone. It sounds truer out loud. It sounds like a threat.',g=>{g.p.shout++;g.p.dmg*=1.15},'+1 Say It Out Loud, +15% damage'],
    no:['Your voice cracks. The dial tone does not judge. The dial tone has heard worse.',g=>g.heal(12),'+12 morale']},
   {l:'Just listen.',who:'OLD RADIO',ch:1,
    ok:['It is the same note as the song on the radio. Everything is the same note tonight. You breathe on the beat.',g=>{g.fullCath();g.heal(20)},'Catharsis is ready, +20 morale']}]}
];

G.ENDS=['You did not defeat them. Nobody does. You stood in the weather for {t}, and it was still only weather.',
 'They got you in the end. They get everyone in the end. Look how long you made them work for it.',
 'The square is quiet. Everywhere you fought, there is colour on the stones now. That wasn\'t there before you.',
 '{k} thoughts came for you tonight. You are still the one reading this sentence. Draw your own conclusions.',
 'You fell over. That\'s all. Falling over is the most recoverable thing a person can do.'];
G.CARRY=['Unclench your jaw. Drop your shoulders. There. That was free.','The song is still playing. It will wait while you breathe.',
 'In for four. Hold for four. Out for six. The thoughts can\'t follow you into the exhale.','Whatever was chasing you before you opened this tab is slightly smaller now. Check.',
 'You are allowed to be a work in progress and a decent person at the same time.','Go drink actual water. The game will be here. So will you.'];
})();
