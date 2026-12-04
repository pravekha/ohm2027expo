// Concept A: Ohm Control Room
const CRISES=[
 {id:'charger',title:'Charger fault',where:'Rajghat depot',detail:'6 buses can\'t charge before the evening peak.',route:0,who:'Ohm depot team + charging partner',
  diy:{label:'Send your own electrician',cost:6,trips:9,msg:'Your electrician took 48 min. 9 trips missed in the evening peak.'},
  ohm:{cost:1,trips:0,msg:'Charging partner swapped the module in 22 min. Ohm moved 6 buses to Okhla meanwhile. 0 trips lost.'}},
 {id:'jam',title:'Traffic jam',where:'ITO flyover',detail:'Route 2 buses stuck for 25 minutes.',route:1,who:'Ohm control room',
  diy:{label:'Hold buses at the terminal',cost:5,trips:7,msg:'Buses waited 25 min at the terminal. 7 trips ran late.'},
  ohm:{cost:1,trips:1,msg:'Ohm control room re-routed 4 buses via Ring Road on live GPS. Delay cut to 6 min.'}},
 {id:'driver',title:'Driver no-show',where:'Route 3, 5:40 AM',detail:'First bus of the day has no driver.',route:2,who:'Ohm crew pool',
  diy:{label:'Cancel the trip',cost:4,trips:2,msg:'Trip cancelled. 2 trips lost, riders left waiting.'},
  ohm:{cost:0,trips:0,msg:'Ohm\'s standby driver pool covered it. Bus left 4 min late.'}},
 {id:'battery',title:'Low battery',where:'Bus DL-1PC-4417',detail:'18% charge, 40 km still on its schedule.',route:0,who:'Ohm energy planning',
  diy:{label:'Pull it off the route',cost:4,trips:5,msg:'Bus pulled off route. 5 trips lost.'},
  ohm:{cost:0,trips:0,msg:'Ohm slotted a 15-min top-up at Kashmere Gate between trips. No trips missed.'}},
 {id:'ac',title:'AC failure',where:'Bus on Route 3',detail:'41°C outside. Riders are complaining.',route:2,who:'Switch service + Ohm maintenance',
  diy:{label:'Keep running, log a complaint',cost:3,trips:0,msg:'Bus kept running. Complaints logged, rider rating dropped.'},
  ohm:{cost:0,trips:0,msg:'A spare bus swapped in at the next depot. Switch service fixed the AC overnight.'}}];
const BEATS=[
 {n:'1 / 5 · The problem',h:'Electric buses are hard to run.',s:'Capex. Chargers. Depots. Breakdowns. Most operators stall here.',v:'pile'},
 {n:'2 / 5 · The Ohm model',h:'Ohm takes it all on. You pay per km.',s:'Switch builds the bus. Ohm installs the chargers and runs depots, crews and maintenance.',v:'stack'},
 {n:'3 / 5 · A day at the depot',h:'Charged overnight. Out on time.',s:'Buses charge at night, roll out at 5:30 and are tracked live all day.',v:'loop'},
 {n:'4 / 5 · Proof',h:'30M+ km. 99%+ on time.',s:'Chennai Phase 1 depots · 6 cities including Delhi · 500 e-buses for MTC Chennai.',v:'nums'},
 {n:'5 / 5 · Your turn',h:'Run the fleet yourself.',s:'Take the dispatcher console in front of this screen.',v:'arrow'}];
const DUR=60,SPAWN=[5,23,41],LIMIT=10,CO2=1.05;
const fresh=()=>({phase:'attract',t:0,ontime:100,km:0,trips:0,handled:0,diy:0,ignored:0,crisis:null,cAt:0,queue:[],res:null,resUntil:0,log:[],
  buses:Array.from({length:12},(_,i)=>({r:i%3,o:(i/12+Math.random()*.05)%1})),last:(window.S&&window.S.last)||'Ritu from Noida ran a shift: 98% on time',code:null,id:0,touch:Date.now()});
window.S=fresh();
let UI={how:false};
const ontime=()=>Math.max(60,Math.round(S.ontime));
function act(name,arg,data){S.touch=Date.now();
  if(name==='start'&&S.phase!=='play'){const last=S.last;window.S=fresh();S.last=last;S.phase='play';S.id=1000+Math.floor(Math.random()*9000);S.queue=pick(CRISES,3).map((c,i)=>({...c,at:SPAWN[i]}));}
  else if(name==='choose'&&S.crisis){const c=S.crisis,o=c[arg];S.ontime-=o.cost;S.trips+=o.trips;if(arg==='ohm')S.handled++;else S.diy++;
    S.log.push({t:c.title,k:arg,msg:o.msg});S.res={k:arg,title:c.title,msg:o.msg,who:c.who};S.resUntil=S.t+4.5;S.crisis=null;}
  else if(name==='claim'&&S.phase==='report')S.phase='lead';
  else if(name==='submit'&&S.phase==='lead'){S.code=giftCode('OHM');S.phase='gift';
    store.push('ohm-a_leads',{time:new Date().toLocaleString(),code:S.code,score:ontime()+'%',...(data||{})});}
  else if(name==='done'){S.phase='attract';}
}
function tick(dt){
  if(S.phase==='play'){S.t+=dt;S.km+=dt*20.6;
    const blocked=S.crisis?S.crisis.route:-1;
    for(const b of S.buses)if(b.r!==blocked)b.o=(b.o+dt*0.022)%1;
    if(S.crisis){S.ontime-=dt*0.6;if(S.t-S.cAt>LIMIT){const c=S.crisis;S.ontime-=8;S.trips+=6;S.ignored++;S.log.push({t:c.title,k:'ignored',msg:'Nobody acted. 6 trips lost.'});S.res={k:'ignored',title:c.title,msg:'Nobody acted in time. 6 trips lost.',who:''};S.resUntil=S.t+4;S.crisis=null;}}
    else if(S.queue.length&&S.t>=S.queue[0].at&&S.t>S.resUntil-1){S.crisis=S.queue.shift();S.cAt=S.t;}
    if(S.res&&S.t>S.resUntil)S.res=null;
    if(S.t>=DUR){S.phase='report';S.crisis=null;S.res=null;S.last=`Dispatcher #${S.id} ran a shift: ${ontime()}% on time`;S.touch=Date.now();}}
  if(['report','lead','gift'].includes(S.phase)&&Date.now()-S.touch>(S.phase==='gift'?40000:75000))S.phase='attract';
}
// map
const ROUTES=['M60 640 C 340 540, 470 210, 1100 190','M120 110 L 580 420 L 1080 740','M220 800 C 400 420, 640 470, 1010 420'];
const RNAME=['Route 1 · Noida → CP','Route 2 · ITO corridor','Route 3 · Dwarka → Nehru Place'];
function map(p,w){const blk=S.crisis?S.crisis.route:-1;
  return `<svg width="${w}" height="${w*840/1160}" viewBox="0 0 1160 840"><rect width="1160" height="840" rx="24" fill="#10263A"/>
  <path d="M760 0 C 700 250, 840 520, 770 840" stroke="#1E4E7A" stroke-width="34" fill="none"/><text x="800" y="810" fill="#3F6A93" font-family="JetBrains Mono" font-size="18">Yamuna</text>
  ${ROUTES.map((d,i)=>`<path id="${p}r${i}" d="${d}" stroke="${i===blk?'#E5533D':'#2E4A63'}" stroke-width="${i===blk?16:12}" fill="none" stroke-linecap="round"/>`).join('')}
  ${[[520,215,'Rajghat depot'],[930,255,'Okhla depot'],[230,470,'Kashmere Gate']].map(([x,y,l])=>`<rect x="${x-20}" y="${y-20}" width="40" height="40" rx="8" fill="#FFD23F"/><text x="${x+30}" y="${y+7}" fill="#F4F1EA" font-family="Inter" font-size="20" font-weight="600">${l}</text>`).join('')}
  ${S.buses.map((b,i)=>`<g class="bus" data-b="${i}"><circle r="14" fill="${b.r===blk?'#E5533D':'#00D1B2'}" stroke="#0B1B2B" stroke-width="4"/></g>`).join('')}
  ${S.crisis?(()=>{return `<text x="40" y="800" fill="#E5533D" font-family="JetBrains Mono" font-size="22" font-weight="700">⚠ ${esc(RNAME[blk])} stalled</text>`})():''}</svg>`;}
function moveBuses(stage,p){const svg=stage.querySelector('svg[viewBox="0 0 1160 840"]');if(!svg)return;
  for(const g of svg.querySelectorAll('.bus')){const b=S.buses[+g.dataset.b];const path=svg.querySelector('#'+p+'r'+b.r);if(!b||!path)continue;const L=path.getTotalLength();const pt=path.getPointAtLength(L*b.o);g.setAttribute('transform',`translate(${pt.x} ${pt.y})`);}}
// visuals for explainer
function beatVis(v){
  if(v==='pile')return `<div class="ab" style="left:1180px;top:520px">${busSvg('#3A5068',600)}</div>`+[['₹ capex','#E5533D'],['Chargers','#FFD23F'],['Breakdowns','#9AA5B1'],['Depots','#9AA5B1']].map(([l,c],i)=>`<div class="ab fade" style="animation-delay:${i*.4}s;left:${1220+(i%2)*270}px;top:${200+Math.floor(i/2)*150}px;width:250px;height:120px;border-radius:18px;background:${c};color:#0B1B2B;font:700 34px 'Space Grotesk';display:flex;align-items:center;justify-content:center">${l}</div>`).join('');
  if(v==='stack')return ['Ops + maintenance · Ohm','Chargers + depot · Ohm','E-bus · Switch'].map((l,i)=>`<div class="ab fade" style="animation-delay:${i*.5}s;left:1160px;top:${190+i*120}px;width:620px;height:100px;border-radius:18px;background:${i===2?'#00D1B2':'#16324A'};color:${i===2?'#0B1B2B':'#F4F1EA'};font:700 34px 'Space Grotesk';display:flex;align-items:center;padding-left:36px">${l}</div>`).join('')+`<div class="ab fade" style="animation-delay:1.6s;left:1160px;top:600px;width:620px;height:110px;border-radius:999px;background:#FFD23F;color:#0B1B2B;font:700 44px 'Space Grotesk';display:flex;align-items:center;justify-content:center">You pay ₹ per km</div>`;
  if(v==='loop')return `<svg class="ab" style="left:1180px;top:180px" width="600" height="600" viewBox="0 0 600 600"><circle cx="300" cy="300" r="230" fill="none" stroke="#00D1B2" stroke-width="8" stroke-dasharray="22 16"><animateTransform attributeName="transform" type="rotate" from="0 300 300" to="360 300 300" dur="20s" repeatCount="indefinite"/></circle>${[['Charge',300,70],['Dispatch 5:30',530,300],['Live tracking',300,530],['Service',70,300]].map(([l,x,y])=>`<rect x="${x-120}" y="${y-36}" width="240" height="72" rx="36" fill="#16324A"/><text x="${x}" y="${y+10}" text-anchor="middle" fill="#F4F1EA" font-family="Inter" font-weight="600" font-size="26">${l}</text>`).join('')}</svg>`;
  if(v==='nums')return [['30M+','km run'],['99%+','on time'],['6','cities']].map(([a,b],i)=>`<div class="ab fade" style="animation-delay:${i*.5}s;left:1160px;top:${170+i*200}px"><div style="font:700 130px/1 'Space Grotesk';color:#00D1B2">${a}</div><div class="p">${b}</div></div>`).join('');
  return `<div class="ab pulse" style="left:1240px;top:560px;width:520px;height:160px;border-radius:999px;background:#FFD23F;color:#0B1B2B;font:700 120px/160px 'Space Grotesk';text-align:center">↓</div>`;}
// views
const statRow=(c)=>`<div class="ab mono" style="${c}display:flex;gap:40px;font-size:24px;color:#9AA5B1"><span>TIME <b data-v="left" style="color:#F4F1EA"></b></span><span>ON TIME <b data-v="ontime" style="color:#00D1B2"></b></span><span>KM <b data-v="km" style="color:#F4F1EA"></b></span></div>`;
const VIEWS={
 wall(){const head=`<div class="hdr"><div class="logo">ohm</div><div class="tag">S1 · FLEET WALL · 86"</div></div>`;
  if(S.phase==='play'){const c=S.crisis,r=S.res;return {key:'w-play-'+(c?c.id:'')+(r?r.k+r.title:''),html:head+`<div class="ab" style="left:60px;top:140px">${map('w',1140)}</div>
   <div class="ab" style="left:1370px;top:150px;width:490px"><div class="ey">NOW PLAYING</div><div class="h3" style="margin-top:8px">Dispatcher #${S.id}</div>
   <div class="mono" style="font-size:120px;color:#00D1B2;font-weight:700;margin-top:10px" data-v="left"></div><div class="sm">ON TIME</div><div style="font:700 96px 'Space Grotesk'" data-v="ontime"></div>
   ${c?`<div class="card fade" style="margin-top:26px;background:#E5533D;padding:28px"><div class="mono" style="font-weight:700;font-size:24px">⚠ ${esc(c.title.toUpperCase())}</div><div style="font:600 28px/1.3 Inter;margin-top:10px">${esc(c.where)}</div></div>`:
     r?`<div class="card fade" style="margin-top:26px;background:${r.k==='ohm'?'#00D1B2':'#16324A'};color:${r.k==='ohm'?'#0B1B2B':'#F4F1EA'};padding:28px"><div class="mono" style="font-weight:700;font-size:24px">${r.k==='ohm'?'✓ HANDLED BY OHM':r.k==='diy'?'FIXED IT YOURSELF':'MISSED'}</div><div style="font:600 26px/1.3 Inter;margin-top:10px">${esc(r.title)}</div></div>`:
     `<div class="card" style="margin-top:26px;padding:28px"><div class="mono" style="font-size:24px;color:#00D1B2">ALL ROUTES RUNNING</div></div>`}</div>
   <div class="strip"><div class="dot"></div><div class="mono" style="font-size:24px">LIVE GAME · the Ohm explainer resumes after this shift</div></div>`};}
  if(S.phase!=='attract'){return {key:'w-res-'+S.id,html:head+`<div class="ab fade" style="left:120px;top:200px;width:1680px"><div class="ey">SHIFT COMPLETE · DISPATCHER #${S.id}</div><div class="h0" style="color:#00D1B2;margin-top:20px">${ontime()}% on time</div>
   <div class="sub" style="margin-top:40px">Ohm handled ${S.handled} of ${S.log.length} crises. ${S.trips} trips lost. ${Math.round(S.km).toLocaleString('en-IN')} km run on electric.</div>
   <div class="p" style="margin-top:30px">Ohm's real depots run above 99% schedule adherence.</div></div>
   <div class="strip"><div class="mono" style="font-size:24px;margin-right:auto">Report and gift on the kiosk →</div></div>`};}
  const i=Math.floor(Date.now()/7000)%BEATS.length,b=BEATS[i];
  return {key:'w-att-'+i+S.last,html:head+`<div class="ab fade" style="left:120px;top:210px;width:1000px"><div class="ey">${esc(b.n.toUpperCase())}</div><div class="h1" style="margin-top:20px">${esc(b.h)}</div><div class="sub" style="margin-top:36px">${esc(b.s)}</div></div>
   ${beatVis(b.v)}<div class="ab" style="left:120px;top:860px;display:flex;gap:16px">${BEATS.map((_,k)=>`<div style="width:124px;height:8px;border-radius:4px;background:${k===i?'#00D1B2':'#2C4258'}"></div>`).join('')}</div>
   <div class="strip"><div class="dot"></div><div class="mono" style="font-size:24px;margin-right:auto">LAST SHIFT · ${esc(S.last)}</div><div class="mono" style="font-size:24px;color:#FFD23F">Try it at the console ↓</div></div>`};},
 console(){const head=(t)=>`<div class="hdr"><div class="logo">ohm</div><div class="tag">${t}</div></div>`;
  if(S.phase==='play'){const c=S.crisis,r=S.res;
   let right;
   if(c)right=`<div class="card fade" style="height:840px;padding:44px;border-top:12px solid #E5533D"><div class="mono" style="color:#E5533D;font-weight:700;font-size:26px">⚠ ${esc(c.title.toUpperCase())} · ${esc(c.where)}</div>
     <div class="h3" style="margin-top:20px">${esc(c.detail)}</div><div style="height:10px;background:#2C4258;border-radius:5px;margin-top:30px;overflow:hidden"><div data-v="cbar" style="height:100%;background:#E5533D;width:100%"></div></div>
     <div class="p" style="margin-top:30px">What do you do?</div>
     <div class="btn ghost" data-act="choose" data-arg="diy" style="height:110px;font-size:34px;margin-top:20px">${esc(c.diy.label)}</div>
     <div class="btn teal" data-act="choose" data-arg="ohm" style="height:110px;font-size:34px;margin-top:22px">Let Ohm handle it</div></div>`;
   else if(r)right=`<div class="card fade" style="height:840px;padding:44px;border-top:12px solid ${r.k==='ohm'?'#00D1B2':'#E5533D'}"><div class="mono" style="color:${r.k==='ohm'?'#00D1B2':'#E5533D'};font-weight:700;font-size:26px">${r.k==='ohm'?'✓ HANDLED BY OHM':r.k==='diy'?'YOU FIXED IT YOURSELF':'MISSED'}</div>
     <div class="h3" style="margin-top:20px">${esc(r.msg)}</div>${r.who?`<div class="sm" style="margin-top:30px">WHO DID IT: ${esc(r.k==='ohm'?r.who:'your own team')}</div>`:''}
     <div class="p" style="margin-top:40px">${r.k==='ohm'?'That\'s eMaaS: the fault is Ohm\'s problem, not yours. You pay per km either way.':'Without eMaaS, every fault lands on your team.'}</div></div>`;
   else right=`<div class="card" style="height:840px;padding:44px"><div class="mono" style="color:#00D1B2;font-weight:700;font-size:26px">ALL ROUTES RUNNING</div><div class="h3" style="margin-top:20px">Watch the map. Faults pop up here.</div>
     <div class="p" style="margin-top:30px">You have ${LIMIT} seconds to act on each one, or trips start falling.</div><div class="sm" style="margin-top:60px">CRISES LEFT: <span data-v="left3"></span></div></div>`;
   return {key:'c-play-'+(c?c.id:'')+(r?r.k+r.title:''),html:head('')+statRow('right:60px;top:46px;')+`<div class="ab" style="left:60px;top:140px">${map('c',1160)}</div><div class="ab" style="left:1260px;top:140px;width:600px">${right}</div>`};}
  if(S.phase!=='attract')return {key:'c-done',html:head('S2 · DISPATCHER CONSOLE')+`<div class="ab fade" style="left:120px;top:240px;width:1680px"><div class="ey">SHIFT OVER</div><div class="h1" style="margin-top:20px">${ontime()}% on time.</div><div class="sub" style="margin-top:30px">Your report and gift are on the kiosk to your right →</div></div>`};
  return {key:'c-att'+UI.how,html:head('S2 · DISPATCHER CONSOLE · 43" TOUCH')+`<div class="ab" style="left:120px;top:210px;width:1200px"><div class="h1">Take the dispatcher's chair.</div><div class="sub" style="margin-top:36px">Keep Delhi's e-buses on time for one 60-second shift. Three things will go wrong. Ohm has your back.</div></div>
   <div class="btn yel pulse" data-act="start" style="position:absolute;left:120px;top:740px;width:560px;height:130px;font-size:48px">Start shift</div>
   <div class="btn ghost" data-act="ui:how" style="position:absolute;left:720px;top:755px;width:420px;height:100px;font-size:30px">How this works</div>
   <div class="ab" style="left:1300px;top:520px">${busSvg('#00D1B2',520)}</div><div class="ab sm" style="left:120px;bottom:50px">Indicative simulation, compressed: 60 seconds stands for one operating day.</div>
   ${UI.how?`<div class="ov fade"><div class="h2">How this is calculated</div><div class="p" style="color:#F4F1EA">• 60 seconds stands for one operating day. 12 buses are shown on the map.<br>• Each crisis has a fixed effect on on-time % and trips lost. Doing nothing for ${LIMIT}s costs the most.<br>• "Let Ohm handle it" reflects what Ohm's eMaaS contract covers: depots, charging, crews, maintenance.<br>• CO₂ avoided uses a placeholder diesel factor of ${CO2} kg/km, to be replaced with Ohm's approved method.<br>• All figures are indicative, not a quote.</div><div class="btn yel" data-act="ui:how" style="width:300px;height:100px">Close</div></div>`:''}`};},
 kiosk(){const head=`<div class="hdr"><div class="logo">ohm</div><div class="tag">S3 · EXIT KIOSK · 32"</div></div>`;
  if(S.phase==='report'){const st=[[Math.round(S.km).toLocaleString('en-IN')+' km','run on electric'],[S.trips,'trips lost'],[`${S.handled} / ${S.log.length}`,'crises handled by Ohm'],[(S.km*CO2/1000).toFixed(1)+' t','CO₂ avoided*']];
   return {key:'k-rep-'+S.id,html:head+`<div class="ab fade" style="left:80px;top:180px;width:920px"><div class="ey">SHIFT REPORT · DISPATCHER #${S.id}</div><div style="font:700 280px/1 'Space Grotesk';color:#00D1B2;margin-top:20px">${ontime()}%</div><div class="sub" style="color:#F4F1EA">of trips on time.</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:50px">${st.map(([a,b])=>`<div class="card" style="padding:34px"><div style="font:700 64px 'Space Grotesk'">${esc(a)}</div><div class="p" style="font-size:26px">${b}</div></div>`).join('')}</div>
    <div style="margin-top:40px">${S.log.map(l=>`<div style="display:flex;gap:20px;font:400 24px/1.35 Inter;color:#9AA5B1;margin-top:14px"><span class="mono" style="color:${l.k==='ohm'?'#00D1B2':'#E5533D'};flex:none;width:120px">${l.k==='ohm'?'OHM':l.k==='diy'?'YOU':'MISSED'}</span><span><b style="color:#F4F1EA">${esc(l.t)}.</b> ${esc(l.msg)}</span></div>`).join('')}</div>
    <div class="sm" style="margin-top:30px">*Indicative. Ask the team for the method.</div>
    <div class="btn yel pulse" data-act="claim" style="height:130px;margin-top:40px;font-size:46px">Claim your gift →</div></div>`};}
  if(S.phase==='lead')return {key:'k-lead-'+S.id,html:head+`<div class="ab fade" style="left:80px;top:180px;width:920px"><div class="h2">Run a real fleet?</div><div class="p" style="margin-top:16px">Leave your details and we'll run this with your routes. Or skip straight to your gift.</div>
    <div style="display:grid;gap:24px;margin-top:40px"><input class="field" name="name" placeholder="Name" autocomplete="off"><input class="field" name="company" placeholder="Company or transport authority" autocomplete="off">
    <select class="field" name="fleet"><option value="">Fleet size</option><option>Under 20</option><option>20 to 100</option><option>100 to 500</option><option>500+</option><option>Just curious</option></select>
    <input class="field" name="contact" placeholder="Phone or email" autocomplete="off"></div>
    <label class="chk" style="margin-top:34px"><input type="checkbox" name="consent"><span>I agree to Ohm contacting me about this. My data is handled under Ohm's privacy policy.</span></label>
    <div class="sm" data-v="err" style="color:#E5533D;margin-top:16px;min-height:30px"></div>
    <div class="btn teal" data-act="submit" data-arg="lead" style="height:130px;margin-top:20px;font-size:44px">Send and get my gift</div>
    <div class="btn ghost" data-act="submit" data-arg="skip" style="height:100px;margin-top:24px;font-size:34px">Skip, just the gift</div></div>`};
  if(S.phase==='gift')return {key:'k-gift-'+S.code,html:head+`<div class="ab fade" style="left:80px;top:200px;width:920px"><div class="h1">Your gift is ready.</div>
    <div class="card" style="padding:50px;margin-top:60px;text-align:center"><div class="ey">GIFT CODE</div><div class="mono" style="font-size:110px;font-weight:700;margin-top:10px">${esc(S.code)}</div><div style="margin:30px auto 0;width:360px">${qr(S.code,360)}</div><div class="p" style="margin-top:26px">Show this at the counter. One per visitor.</div></div>
    <div class="btn yel" data-act="done" style="height:120px;margin-top:60px">Done</div></div>`};
  return {key:'k-att-'+S.phase,html:head+`<div class="ab" style="left:80px;top:240px;width:920px"><div class="h1">Your shift report prints here.</div><div class="sub" style="margin-top:40px">Run a 60-second shift at the console, then come here for your score and a gift.</div></div><div class="ab" style="left:200px;top:1120px">${busSvg('#00D1B2',680)}</div><div class="ab sm" style="left:80px;bottom:60px">${S.phase==='play'?'A shift is running now…':'Waiting for the next dispatcher'}</div>`};}
};
function dyn(stage,id){const v={left:'00:'+String(Math.max(0,Math.ceil(DUR-S.t))).padStart(2,'0'),ontime:ontime()+'%',km:Math.round(S.km).toLocaleString('en-IN'),left3:String(S.queue.length+(S.crisis?1:0))};
  for(const e of stage.querySelectorAll('[data-v]')){const k=e.dataset.v;if(k==='cbar'){if(S.crisis)e.style.width=Math.max(0,100-(S.t-S.cAt)/LIMIT*100)+'%';continue;}if(k in v&&e.textContent!==v[k])e.textContent=v[k];}
  if(S.phase==='play')moveBuses(stage,id==='wall'?'w':'c');}
function collect(name,slot,btn){if(name!=='submit'||!slot)return null;const q=n=>slot.querySelector(`[name="${n}"]`);
  const d={name:q('name')?.value.trim(),company:q('company')?.value.trim(),fleet:q('fleet')?.value,contact:q('contact')?.value.trim(),consent:q('consent')?.checked?'yes':'no'};
  const err=slot.querySelector('[data-v="err"]');const skipping=btn&&btn.dataset.arg==='skip';
  if(skipping)return {consent:'no',name:'',company:'',fleet:'',contact:''};
  if(!d.contact){err.textContent='Add a phone or email, or tap Skip.';return false;}
  if(d.consent!=='yes'){err.textContent='Tick the consent box to send your details.';return false;}
  return d;}
Shell({title:'Concept A · Ohm Control Room · working prototype',chan:'ohm-a',host:'console',
  screens:[{id:'wall',label:'S1 Fleet Wall',size:'86" display',w:1920,h:1080},{id:'console',label:'S2 Dispatcher Console',size:'43" touch',w:1920,h:1080},{id:'kiosk',label:'S3 Exit Kiosk',size:'32" portrait touch',w:1080,h:1920}],
  booth:boothStackPlusKiosk(['wall','console','kiosk']),views:VIEWS,dyn,tick,act,collect,ui(n){if(n==='how')UI.how=!UI.how;}});
