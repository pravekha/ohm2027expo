// Concept C: Diesel vs Ohm, The Race
const DUR=60,READY_WAIT=12,COUNT=3;
const EVENTS=[
 {k:'breakdown',label:'Bus 14 broke down',need:5,hit:.25,stall:.02,ot:.45,ohm:'Breakdown: Ohm swapped in a spare bus'},
 {k:'refuel',label:'Refuel 6 buses at the pump',need:3,hit:.05,stall:.012,ot:.25,ohm:'Fuel stop: none needed, buses charged overnight'},
 {k:'driver',label:'Driver no-show on Route 522',need:2,hit:.03,stall:.01,ot:.35,ohm:'Driver no-show: Ohm crew pool covered it'},
 {k:'tyre',label:'Flat tyre on Route 3',need:4,hit:.08,stall:.015,ot:.3,ohm:'Flat tyre: Ohm maintenance van on it'},
 {k:'spike',label:'Diesel price up ₹4/L',need:0,hit:.45,stall:0,ot:0,ohm:'Fuel price spike: your per-km fare stays fixed'}];
const OFFERS=[['Open route: Dwarka → Nehru Place',1400,'riders'],['Add 5 e-trucks for cement runs',900,'freight'],['Extend night service on Route 2',700,'riders'],['Add 10 buses as Metro feeders',1800,'riders']];
const side=()=>({cost:0,ontime:100,riders:0,breaks:0,events:[],toasts:[],offers:[],grew:0,code:null,k:'card',bot:false});
const fresh=()=>({phase:'attract',t:0,dR:false,oR:false,readyAt:0,countAt:0,next:4,nextOffer:6,seq:0,d:side(),o:side(),pct:0,touch:Date.now(),
  best:(window.S&&window.S.best)||{pct:38,txt:'Ohm finished 38% cheaper, 0 breakdowns'},races:(window.S&&window.S.races)||0});
window.S=fresh();
const L=n=>'₹ '+(n).toFixed(1)+' L';
function begin(){S.phase='count';S.countAt=0;S.d.bot=!S.dR;S.o.bot=!S.oR;}
function act(name,arg,data){S.touch=Date.now();
  if(name==='ready'){if(S.phase==='attract'||S.phase==='result'&&S.d.k==='done'&&S.o.k==='done'){const keep={best:S.best,races:S.races};window.S=fresh();Object.assign(S,keep);}
    if(S.phase==='attract'){S.phase='ready';S.readyAt=0;}
    if(S.phase==='ready'){if(arg==='d')S.dR=true;else S.oR=true;if(S.dR&&S.oR)begin();}}
  else if(name==='solo'&&S.phase==='ready')begin();
  else if(name==='tap'&&S.phase==='race'){const e=S.d.events.find(x=>x.id===+arg);if(e){e.taps++;if(e.taps>=e.need){S.d.events=S.d.events.filter(x=>x!==e);}}}
  else if(name==='grow'&&S.phase==='race'){const f=S.o.offers.find(x=>x.id===+arg);if(f){S.o.riders+=f.v;S.o.grew++;S.o.offers=S.o.offers.filter(x=>x!==f);S.o.toasts.unshift({id:++S.seq,msg:'You grew the network: '+f.label,g:1});}}
  else if(name==='lead'){S[arg].k='lead';}
  else if(name==='submit'){const sd=S[arg];if(data)store.push('ohm-c_leads',{time:new Date().toLocaleString(),code:sd.code,score:(arg==='o'?'Ohm side':'Diesel side')+` · Ohm ${S.pct}% cheaper`,fleet:'',...data});sd.k='thanks';}
  else if(name==='done'){S[arg].k='done';}
}
function tick(dt){
  if(S.phase==='ready'){S.readyAt+=dt;if(S.readyAt>READY_WAIT)begin();}
  else if(S.phase==='count'){S.countAt+=dt;if(S.countAt>=COUNT){S.phase='race';S.t=0;}}
  else if(S.phase==='race'){S.t+=dt;const d=S.d,o=S.o;
    d.cost+=.1*dt;o.cost+=.078*dt;d.riders+=80*dt;o.riders+=80*dt;o.ontime=Math.min(100,o.ontime+dt*.2);d.ontime=Math.min(100,d.ontime+dt*.05);
    for(const e of d.events){d.cost+=e.stall*dt*.5;d.ontime-=e.ot*dt;d.riders=Math.max(0,d.riders-25*dt);}
    if(S.t>=S.next){const ev=EVENTS[Math.floor(Math.random()*EVENTS.length)];S.next=S.t+rnd(5,7.5);
      d.cost+=ev.hit;if(ev.k==='breakdown')d.breaks++;if(ev.need>0&&d.events.length<3)d.events.push({id:++S.seq,label:ev.label,need:ev.need,taps:0,stall:ev.stall,ot:ev.ot,at:S.t});
      else if(ev.need===0)d.toasts.unshift({id:++S.seq,msg:ev.label+': cost +'+L(ev.hit).slice(2)});
      o.toasts.unshift({id:++S.seq,msg:ev.ohm});o.toasts=o.toasts.slice(0,4);d.toasts=d.toasts.slice(0,2);}
    if(S.t>=S.nextOffer){const f=OFFERS[Math.floor(Math.random()*OFFERS.length)];S.nextOffer=S.t+rnd(8,10);if(o.offers.length<2)o.offers.push({id:++S.seq,label:f[0],v:f[1],at:S.t});}
    o.offers=o.offers.filter(f=>S.t-f.at<7);
    if(d.bot)for(const e of d.events)if(S.t-e.at>2.4&&Math.random()<dt*2.5){e.taps++;}
    d.events=d.events.filter(e=>e.taps<e.need);
    if(o.bot)for(const f of o.offers.slice())if(S.t-f.at>2&&Math.random()<dt){act('grow',f.id);}
    if(S.t>=DUR){S.phase='result';S.pct=Math.round((1-o.cost/d.cost)*100);S.races++;d.ontime=Math.max(55,d.ontime);d.code=giftCode('RACE');o.code=giftCode('RACE');
      d.k=d.bot?'done':'card';o.k=o.bot?'done':'card';S.resAt=Date.now();
      if(S.pct>S.best.pct||!S.best.n)S.best={pct:S.pct,txt:`Ohm finished ${S.pct}% cheaper, ${o.breaks} breakdowns`,n:1};}}
  else if(S.phase==='result'){const idle=Date.now()-S.touch;if((S.d.k==='done'&&S.o.k==='done'&&Date.now()-S.resAt>12000)||idle>60000){const keep={best:S.best,races:S.races};window.S=fresh();Object.assign(S,keep);}}
}
const BEATS=[['1 / 5 · The problem','Running a fleet is a daily firefight.','Fuel, breakdowns, drivers, depots. Every one of them lands on the operator.'],['2 / 5 · The Ohm model','Ohm owns the hassle. You pay per km.','Switch builds the bus. Ohm runs chargers, depots, crews and maintenance.'],['3 / 5 · A day at the depot','Charged overnight. Out on time.','Tracked live all day. Faults fixed by Ohm, not by you.'],['4 / 5 · Proof','30M+ km. 99%+ on time.','Chennai Phase 1 · 6 cities including Delhi · 200+ e-trucks ordered for cement routes.'],['5 / 5 · Your turn','Diesel vs Ohm. 60 seconds.','Grab a kiosk. Bring a friend, or race the computer.']];
const head=(t,c='#00D1B2')=>`<div class="hdr"><div class="logo" style="color:${c}">ohm</div><div class="tag">${t}</div></div>`;
const stat=(k,l,c='#F4F1EA')=>`<div><div class="sm">${l}</div><div style="font:700 72px 'Space Grotesk';color:${c}" data-v="${k}"></div></div>`;
function kiosk(s){const me=S[s],D=s==='d',col=D?'#E5533D':'#00D1B2',bg=D?'#2E110E':'#052B33',name=D?'DIESEL':'OHM',other=D?S.oR:S.dR,mine=D?S.dR:S.oR;
  const base=`<div class="ab" style="inset:0;background:${bg}"></div>`+head(`${D?'S2':'S3'} · ${name} PLAYER · 43" TOUCH`);
  if(S.phase==='attract')return {key:s+'att',html:base+`<div class="ab" style="left:120px;top:190px;width:1200px"><div style="font:500 56px 'Space Grotesk';color:#9AA5B1">You're running</div><div class="h0" style="color:${col};margin-top:10px">${name}.</div>
    <div class="sub" style="color:#F4F1EA;margin-top:40px">${D?'40 buses, one Delhi day. Fix every fault yourself, fast.':'40 e-buses, one Delhi day. Ohm fixes the faults. You grow the network.'}</div></div>
    <div class="btn yel pulse" data-act="ready" data-arg="${s}" style="position:absolute;left:120px;top:800px;width:600px;height:130px;font-size:48px">Tap to play</div><div class="ab" style="left:1300px;top:560px">${busSvg(col,520)}</div>`};
  if(S.phase==='ready')return {key:s+'rdy'+mine+other,html:base+`<div class="ab fade" style="left:120px;top:220px;width:1680px"><div class="h1">${mine?'Ready!':'Your opponent is waiting.'}</div><div class="sub" style="margin-top:30px">${mine?(other?'Starting…':'Waiting for a player on the other kiosk. Starting soon either way.'):'Tap to join the race.'}</div>
    <div style="display:flex;gap:30px;margin-top:70px">${mine?(other?'':`<div class="btn teal" data-act="solo" style="width:640px;height:120px;font-size:40px">Start now vs computer</div>`):`<div class="btn yel pulse" data-act="ready" data-arg="${s}" style="width:600px;height:130px;font-size:48px">I'm in</div>`}</div>
    <div class="mono" style="font-size:28px;color:#9AA5B1;margin-top:40px">Auto-start in <span data-v="rleft"></span>s</div></div>`};
  if(S.phase==='count')return {key:s+'cnt',html:base+`<div class="ab" style="inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column"><div class="sm" style="font-size:30px">${me.bot?'Computer is playing this side':'GET READY'}</div><div data-v="count" style="font:700 400px/1 'Space Grotesk';color:${col}"></div></div>`};
  if(S.phase==='race'){const stats=`<div class="ab" style="left:120px;top:130px;display:flex;gap:80px">${stat('t','TIME LEFT')}${stat(s+'cost','COST SO FAR',col)}${stat(s+'ot','ON TIME')}</div>`;
    if(me.bot)return {key:s+'bot',html:base+stats+`<div class="ab" style="left:120px;top:400px;width:1600px"><div class="h2">The computer is playing ${name}.</div><div class="sub" style="margin-top:20px">Watch the scoreboard above.</div></div>`};
    if(D){return {key:'drace'+me.events.map(e=>e.id+':'+e.taps).join(),html:base+stats+(me.events.length?`<div class="ab" style="left:120px;top:360px;right:120px;display:grid;grid-template-columns:repeat(${me.events.length},1fr);gap:30px">${me.events.map(e=>`<div class="card" data-act="tap" data-arg="${e.id}" style="height:600px;background:#E5533D;color:#fff;padding:44px;cursor:pointer;display:flex;flex-direction:column"><div class="mono" style="font-size:24px;font-weight:700">FIX IT</div><div class="h3" style="margin-top:16px">${esc(e.label)}</div><div style="margin-top:auto;font:700 120px/1 'Space Grotesk'">TAP ×${e.need-e.taps}</div><div style="height:16px;background:#0004;border-radius:8px;margin-top:24px"><div style="height:100%;width:${e.taps/e.need*100}%;background:#fff;border-radius:8px"></div></div></div>`).join('')}</div>`:
      `<div class="ab" style="left:120px;top:420px;width:1600px"><div class="h2">All buses running.</div><div class="sub" style="margin-top:20px">Brace yourself. Something always breaks.</div>${me.toasts.map(t=>`<div class="mono" style="font-size:28px;color:#E5533D;margin-top:30px">⚠ ${esc(t.msg)}</div>`).join('')}</div>`)};}
    return {key:'orace'+me.offers.map(f=>f.id).join()+(me.toasts[0]?me.toasts[0].id:''),html:base+stats+`<div class="ab" style="left:120px;top:360px;width:760px"><div class="mono" style="font-size:24px;color:#00D1B2;font-weight:700">HANDLED BY OHM</div>${me.toasts.map((t,i)=>`<div class="card ${i?'':'fade'}" style="margin-top:20px;padding:26px 30px;background:${t.g?'#16324A':'#00D1B2'};color:${t.g?'#F4F1EA':'#0B1B2B'};font:600 28px/1.3 Inter">${t.g?'↗':'✓'} ${esc(t.msg)}</div>`).join('')||`<div class="p" style="margin-top:20px">Nothing to fix yet.</div>`}</div>
     <div class="ab" style="left:960px;top:360px;width:840px"><div class="mono" style="font-size:24px;color:#FFD23F;font-weight:700">YOUR JOB: GROW THE NETWORK</div>${me.offers.map(f=>`<div class="card fade" data-act="grow" data-arg="${f.id}" style="margin-top:20px;padding:36px;cursor:pointer;box-shadow:inset 0 0 0 4px #FFD23F"><div class="h3">${esc(f.label)}</div><div class="p" style="color:#FFD23F;margin-top:8px">Tap to add +${f.v.toLocaleString('en-IN')} riders a day</div></div>`).join('')||`<div class="p" style="margin-top:20px">Growth chances pop up here. Grab them before they expire.</div>`}</div>`};}
  if(S.phase==='result'){const win=!D;
    if(me.k==='lead')return {key:s+'lead',html:base+`<div class="ab fade" style="left:120px;top:150px;width:900px"><div class="h2">Talk to the Ohm team</div><div style="display:grid;gap:22px;margin-top:40px"><input class="field" name="name" placeholder="Name" autocomplete="off"><input class="field" name="company" placeholder="Company" autocomplete="off"><input class="field" name="contact" placeholder="Phone or email" autocomplete="off"></div>
      <label class="chk" style="margin-top:28px"><input type="checkbox" name="consent"><span>I agree to Ohm contacting me. Data handled under Ohm's privacy policy.</span></label><div class="sm" data-v="err" style="color:#E5533D;min-height:30px;margin-top:10px"></div>
      <div style="display:flex;gap:24px;margin-top:10px"><div class="btn teal" data-act="submit" data-arg="${s}" style="width:520px;height:110px;font-size:38px">Send</div><div class="btn ghost" data-act="done" data-arg="${s}" style="width:300px;height:110px;font-size:34px">Cancel</div></div></div>`};
    if(me.k==='thanks'||me.k==='done')return {key:s+'thx'+me.k,html:base+`<div class="ab fade" style="left:120px;top:300px;width:1600px"><div class="h1">${me.k==='thanks'?'Thanks. We\'ll be in touch.':'Thanks for racing.'}</div><div class="sub" style="margin-top:30px">Next race starts when someone taps in.</div></div>`};
    return {key:s+'res',html:base+`<div class="ab fade" style="left:120px;top:150px;width:1100px"><div class="ey" style="color:${col}">${win?'YOU WIN, WITH OHM':'OHM WINS THIS ONE'}</div><div class="h1" style="margin-top:16px">Same day. Same city. Ohm ran it ${S.pct}% cheaper.</div>
      <div class="p" style="margin-top:24px">${D?`You fixed faults all race and still spent ${L(S.d.cost)}. With Ohm the faults aren't yours.`:`You spent the race growing the network: ${me.grew} expansions, ${Math.round(me.riders).toLocaleString('en-IN')} riders.`}</div>
      <div class="card" style="margin-top:40px;padding:34px;display:inline-block"><div class="ey">GIFT CODE</div><div class="mono" style="font:700 72px 'JetBrains Mono';margin-top:6px">${esc(me.code)}</div><div class="sm">Show at the counter · one per visitor</div></div>
      <div style="display:flex;gap:24px;margin-top:40px"><div class="btn yel" data-act="lead" data-arg="${s}" style="width:560px;height:110px;font-size:38px">Talk to the Ohm team</div><div class="btn ghost" data-act="done" data-arg="${s}" style="width:240px;height:110px;font-size:34px">Done</div></div></div>
      <div class="ab" style="left:1380px;top:300px">${qr(me.code,400)}</div>`};}
  return {key:s+'x',html:base};}
const VIEWS={
 board(){if(S.phase==='race'||S.phase==='count'){const lane=(s)=>{const D=s==='d',me=S[s];return `<div class="ab" style="left:${D?0:960}px;top:0;width:960px;height:1080px;background:${D?'#2E110E':'#052B33'}"></div>
   <div class="ab" style="left:${D?60:1020}px;top:50px;font:700 64px 'Space Grotesk';color:${D?'#E5533D':'#00D1B2'}">${D?'DIESEL':'OHM'}${me.bot?' <span style="font-size:28px;color:#9AA5B1">(computer)</span>':''}</div>
   <div class="ab" style="left:${D?60:1020}px;top:170px">${busSvg(D?'#E5533D':'#00D1B2',300)}</div>
   <div class="ab" style="left:${D?60:1020}px;top:360px;display:grid;grid-template-columns:420px 420px;gap:40px">${stat(s+'cost','COST SO FAR')}${stat(s+'ot','ON TIME')}${stat(s+'ri','RIDERS SERVED')}${stat(s+'br',D?'BREAKDOWNS':'EXPANSIONS',D?'#E5533D':'#00D1B2')}</div>
   <div class="ab" style="left:${D?60:1020}px;top:820px;width:840px">${(D?me.events.map(e=>'⚠ '+e.label+' · waiting for a fix'):me.toasts.slice(0,1).map(t=>'✓ '+t.msg)).slice(0,2).map(x=>`<div class="card" style="padding:22px 28px;margin-top:14px;background:${D?'#E5533D':'#00D1B2'};color:${D?'#fff':'#0B1B2B'};font:600 28px/1.25 Inter">${esc(x)}</div>`).join('')}</div>`};
   return {key:'b-race'+S.phase+S.d.events.map(e=>e.id).join()+(S.o.toasts[0]?S.o.toasts[0].id:''),html:lane('d')+lane('o')+(S.phase==='count'?`<div class="ab" style="inset:0;background:#0B1B2Bcc;display:flex;align-items:center;justify-content:center"><div data-v="count" style="font:700 420px/1 'Space Grotesk'"></div></div>`:`<div class="ab mono" style="left:810px;top:950px;width:300px;text-align:center;font-size:80px;font-weight:700;background:#0B1B2B;border-radius:20px" data-v="t"></div>`)};}
  if(S.phase==='result'){const r=(s,lab,c)=>{const me=S[s];return `<div class="card" style="padding:40px;border-top:12px solid ${c}"><div class="mono" style="color:${c};font-weight:700;font-size:26px">${lab}</div><div style="font:700 96px 'Space Grotesk';margin-top:10px">${L(me.cost)}</div><div class="p">${Math.round(me.ontime)}% on time · ${Math.round(me.riders).toLocaleString('en-IN')} riders</div></div>`;};
   return {key:'b-res'+S.races,html:head('S1 · SCOREBOARD · RESULT')+`<div class="ab fade" style="left:0;top:150px;width:1920px;text-align:center"><div class="h0" style="color:#00D1B2">OHM WINS</div><div class="h3" style="margin-top:20px">${S.pct}% cheaper per km · ${S.o.grew} expansions · ${S.d.breaks} diesel breakdowns</div></div>
    <div class="ab" style="left:360px;top:560px;width:1200px;display:grid;grid-template-columns:1fr 1fr;gap:40px">${r('d','DIESEL','#E5533D')}${r('o','OHM','#00D1B2')}</div><div class="ab sm" style="left:0;width:1920px;text-align:center;top:960px">Indicative simulation. Players: your gift code is on your kiosk.</div>`};}
  if(S.phase==='ready')return {key:'b-rdy'+S.dR+S.oR,html:head('S1 · SCOREBOARD')+`<div class="ab" style="left:0;top:200px;width:1920px;text-align:center"><div class="h1">Next race is starting</div><div class="sub" style="margin-top:20px">Grab the other kiosk to play, or the computer takes it.</div></div>
    <div class="ab" style="left:360px;top:560px;width:1200px;display:grid;grid-template-columns:1fr 1fr;gap:40px">${[['d','DIESEL','#E5533D',S.dR],['o','OHM','#00D1B2',S.oR]].map(([s,l,c,r])=>`<div class="card" style="padding:44px;border-top:12px solid ${c}"><div class="h2" style="color:${c}">${l}</div><div class="h3" style="margin-top:14px">${r?'✓ Ready':'Open seat'}</div></div>`).join('')}</div>
    <div class="ab mono" style="left:0;width:1920px;text-align:center;top:900px;font-size:30px;color:#9AA5B1">Starting in <span data-v="rleft"></span>s</div>`};
  const i=Math.floor(Date.now()/7000)%BEATS.length,b=BEATS[i];
  return {key:'b-att'+i+S.best.pct,html:head('S1 · SCOREBOARD · 86"')+`<div class="ab fade" style="left:120px;top:200px;width:900px"><div class="ey">${esc(b[0].toUpperCase())}</div><div class="h1" style="margin-top:20px">${esc(b[1])}</div><div class="sub" style="margin-top:30px">${esc(b[2])}</div></div>
   <div class="ab" style="left:1100px;top:220px;width:700px">${['E-bus · Switch','Chargers · Ohm','Depot operations · Ohm','Maintenance + crew · Ohm'].map((l,k)=>`<div class="fade" style="animation-delay:${k*.3}s;height:100px;margin-bottom:20px;border-radius:18px;background:${k?'#16324A':'#00D1B2'};color:${k?'#F4F1EA':'#0B1B2B'};font:700 34px/100px 'Space Grotesk';padding-left:36px">${l}</div>`).join('')}<div class="fade" style="animation-delay:1.3s;height:110px;border-radius:999px;background:#FFD23F;color:#0B1B2B;font:700 42px/110px 'Space Grotesk';text-align:center">You: one rate per km</div></div>
   <div class="ab" style="left:120px;top:860px;display:flex;gap:16px">${BEATS.map((_,k)=>`<div style="width:124px;height:8px;border-radius:4px;background:${k===i?'#00D1B2':'#2C4258'}"></div>`).join('')}</div>
   <div class="strip"><div class="dot"></div><div class="mono" style="font-size:24px;margin-right:auto">TODAY'S BEST RACE · ${esc(S.best.txt)}</div><div class="mono" style="font-size:24px;color:#FFD23F">Grab a kiosk ↓ · ${S.races} races today</div></div>`};},
 diesel(){return kiosk('d');},ohm(){return kiosk('o');}};
function dyn(stage){const v={t:'00:'+String(Math.max(0,Math.ceil(DUR-S.t))).padStart(2,'0'),count:String(Math.max(1,Math.ceil(COUNT-S.countAt))),rleft:String(Math.max(0,Math.ceil(READY_WAIT-S.readyAt))),
  dcost:L(S.d.cost),ocost:L(S.o.cost),dot:Math.round(S.d.ontime)+'%',oot:Math.round(S.o.ontime)+'%',dri:Math.round(S.d.riders).toLocaleString('en-IN'),ori:Math.round(S.o.riders).toLocaleString('en-IN'),dbr:String(S.d.breaks),obr:String(S.o.grew)};
  for(const e of stage.querySelectorAll('[data-v]')){const k=e.dataset.v;if(k in v&&e.textContent!==v[k])e.textContent=v[k];}}
function collect(name,slot){if(name!=='submit'||!slot)return null;const q=n=>slot.querySelector(`[name="${n}"]`);const err=slot.querySelector('[data-v="err"]');
  const d={name:q('name')?.value.trim(),company:q('company')?.value.trim(),contact:q('contact')?.value.trim(),consent:q('consent')?.checked?'yes':'no'};
  if(!d.contact){err.textContent='Add a phone or email.';return false;}if(d.consent!=='yes'){err.textContent='Tick the consent box to send.';return false;}return d;}
Shell({title:'Concept C · Diesel vs Ohm: The Race · working prototype',chan:'ohm-c',host:'board',
  screens:[{id:'board',label:'S1 Scoreboard',size:'86" display',w:1920,h:1080},{id:'diesel',label:'S2 Diesel player',size:'43" touch',w:1920,h:1080},{id:'ohm',label:'S3 Ohm player',size:'43" touch',w:1920,h:1080}],
  booth:boothArena(['board','diesel','ohm']),views:VIEWS,dyn,tick,act,collect,ui(){}});
