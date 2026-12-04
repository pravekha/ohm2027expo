// Shared booth shell: layout, scaling, routing, cross-window sync, admin, helpers.
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=(arr,n)=>arr.slice().sort(()=>Math.random()-.5).slice(0,n);
function giftCode(p){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<4;i++)s+=A[Math.floor(Math.random()*A.length)];return p+'-'+s;}
function qr(code,size){let h=0;for(const c of code)h=(h*31+c.charCodeAt(0))>>>0;const n=21,u=size/n;let r='';
  const fin=(x,y)=>`<rect x="${x*u}" y="${y*u}" width="${7*u}" height="${7*u}" fill="#0B1B2B"/><rect x="${(x+1)*u}" y="${(y+1)*u}" width="${5*u}" height="${5*u}" fill="#fff"/><rect x="${(x+2)*u}" y="${(y+2)*u}" width="${3*u}" height="${3*u}" fill="#0B1B2B"/>`;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){if((x<8&&y<8)||(x>12&&y<8)||(x<8&&y>12))continue;h=(h*1103515245+12345)>>>0;if((h>>16)&1)r+=`<rect x="${x*u}" y="${y*u}" width="${u}" height="${u}" fill="#0B1B2B"/>`;}
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="#fff"/>${r}${fin(0,0)}${fin(14,0)}${fin(0,14)}</svg>`;}
const busSvg=(c,w)=>`<svg width="${w}" height="${w*.5}" viewBox="0 0 200 100"><rect x="4" y="10" width="192" height="70" rx="16" fill="${c}"/><g fill="#0B1B2B" opacity=".55"><rect x="18" y="22" width="36" height="26" rx="4"/><rect x="62" y="22" width="36" height="26" rx="4"/><rect x="106" y="22" width="36" height="26" rx="4"/><rect x="150" y="22" width="34" height="40" rx="4"/></g><circle cx="48" cy="82" r="14" fill="#0B1B2B"/><circle cx="152" cy="82" r="14" fill="#0B1B2B"/><path d="M96 56 l-8 14 h8 l-4 12 l12-16 h-8 l4-10z" fill="#FFD23F"/></svg>`;
const store={get(k){try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(e){return store.mem[k]||[]}},
  push(k,v){const a=store.get(k);a.push(v);store.mem[k]=a;try{localStorage.setItem(k,JSON.stringify(a))}catch(e){}},
  clear(k){store.mem[k]=[];try{localStorage.removeItem(k)}catch(e){}},mem:{}};

function Shell(cfg){
  const app=document.getElementById('app'),bar=document.getElementById('bar'),admin=document.getElementById('admin');
  const ids=cfg.screens.map(s=>s.id);let mode,host,slots={};
  let ch=null;try{ch=new BroadcastChannel(cfg.chan)}catch(e){}
  bar.innerHTML=`<b>ohm</b><span class="t">${esc(cfg.title)}</span>`+[['booth','Booth view'],...cfg.screens.map(s=>[s.id,s.label])].map(([k,l])=>`<a href="#${k}" data-m="${k}">${esc(l)}</a>`).join('')+`<button id="fs" type="button">Full screen</button>`;
  bar.querySelector('#fs').addEventListener('click',()=>{const d=document.documentElement;(d.requestFullscreen?d.requestFullscreen():Promise.reject()).catch(()=>{})});
  function build(){
    mode=(location.hash||'').slice(1);if(mode!=='booth'&&!ids.includes(mode))mode='booth';
    host=mode==='booth'||mode===cfg.host;
    document.body.classList.toggle('solo',mode!=='booth');
    bar.querySelectorAll('a').forEach(a=>a.classList.toggle('on',a.dataset.m===mode));
    app.innerHTML='';slots={};
    for(const s of cfg.screens){if(mode!=='booth'&&mode!==s.id)continue;
      const el=document.createElement('div');el.className='slot';el.dataset.id=s.id;
      el.innerHTML=`<div class="lbl">${esc(s.label)} · ${esc(s.size)}</div><div class="frame"><div class="stage" style="width:${s.w}px;height:${s.h}px"></div></div>`;
      app.appendChild(el);slots[s.id]={el,stage:el.querySelector('.stage'),key:null,cfg:s};}
    layout();
  }
  function place(id,x,y,w,h){const sl=slots[id];if(!sl)return;Object.assign(sl.el.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});sl.stage.style.transform=`scale(${w/sl.cfg.w})`;}
  function layout(){const A=app.getBoundingClientRect();
    if(mode!=='booth'){const s=cfg.screens.find(x=>x.id===mode);const k=Math.min(A.width/s.w,A.height/s.h);const w=s.w*k,h=s.h*k;place(mode,(A.width-w)/2,(A.height-h)/2,w,h);return;}
    cfg.booth(A,place);
  }
  addEventListener('resize',layout);addEventListener('hashchange',build);
  // actions
  function send(name,arg,data){if(host){cfg.act(name,arg,data);broadcast();}else if(ch)ch.postMessage({a:name,arg,data});}
  document.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-act]');if(!b)return;const sl=b.closest('.slot');
    const name=b.dataset.act,arg=b.dataset.arg;
    if(name.startsWith('ui:')){cfg.ui(name.slice(3),arg,sl&&sl.dataset.id);for(const k in slots)slots[k].key=null;return;}
    const data=cfg.collect?cfg.collect(name,sl,b):null;if(data===false)return;send(name,arg,data);});
  if(ch)ch.onmessage=e=>{const m=e.data;if(m.s&&!host){window.S=m.s;}else if(m.a&&host){cfg.act(m.a,m.arg,m.data);broadcast();}};
  let lastB=0;function broadcast(){if(ch&&host){try{ch.postMessage({s:window.S})}catch(e){}}lastB=Date.now();}
  setInterval(()=>{if(host){cfg.tick(0.1);if(Date.now()-lastB>90)broadcast();}},100);
  function frame(){for(const id in slots){const sl=slots[id];const v=cfg.views[id]();if(v.key!==sl.key){sl.stage.innerHTML=v.html;sl.key=v.key;}cfg.dyn&&cfg.dyn(sl.stage,id);}requestAnimationFrame(frame);}
  // admin: Shift + A
  addEventListener('keydown',e=>{if(e.shiftKey&&(e.key==='A'||e.key==='a')&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)){admin.classList.toggle('on');if(admin.classList.contains('on'))drawAdmin();}});
  function drawAdmin(){const rows=store.get(cfg.chan+'_leads');const cols=['time','code','name','company','fleet','contact','consent','score'];
    admin.innerHTML=`<h3 style="margin:0 0 6px;font-family:'Space Grotesk'">Booth admin · leads and gift codes on this device (${rows.length})</h3><div style="color:#9AA5B1">Shift + A to close. Data stays in this browser only.</div><div style="margin-top:12px"><button id="cp" type="button">Copy CSV</button><button id="clr" type="button" style="background:#E5533D;color:#fff">Clear all</button><span id="msg" style="color:#00D1B2"></span></div><table><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr>${rows.map(r=>`<tr>${cols.map(c=>`<td>${esc(r[c])}</td>`).join('')}</tr>`).join('')}</table>`;
    admin.querySelector('#cp').onclick=()=>{const csv=[cols.join(','),...rows.map(r=>cols.map(c=>'"'+String(r[c]??'').replace(/"/g,'""')+'"').join(','))].join('\n');navigator.clipboard.writeText(csv).then(()=>admin.querySelector('#msg').textContent=' Copied').catch(()=>admin.querySelector('#msg').textContent=' Copy blocked by the browser');};
    admin.querySelector('#clr').onclick=()=>{store.clear(cfg.chan+'_leads');drawAdmin();};}
  build();requestAnimationFrame(frame);
  return {refresh(){for(const k in slots)slots[k].key=null;}};
}
// booth layout: two 16:9 screens stacked on the left, one 9:16 kiosk on the right
function boothStackPlusKiosk(order){return (A,place)=>{const g=40,lbl=30,pad=28;
  let W=(A.height-2*pad-g-2*lbl)/1.125;const tot=w=>w+g+(1.125*w+g+lbl)*0.5625;if(tot(W)>A.width-2*pad)W*=(A.width-2*pad)/tot(W);
  const H=W*0.5625,kH=2*H+g+lbl,kW=kH*0.5625,ox=(A.width-(W+g+kW))/2,oy=pad+lbl;
  place(order[0],ox,oy,W,H);place(order[1],ox,oy+H+g+lbl,W,H);place(order[2],ox+W+g,oy,kW,kH);};}
// booth layout: one 16:9 centre over two 16:9 side screens
function boothArena(order){return (A,place)=>{const g=40,lbl=30,pad=28;
  let w=(A.width-2*pad-g)/2;let H=w*0.5625;let need=H*1.6+H+g+2*lbl+2*pad;if(need>A.height){w*=(A.height-2*pad-g-2*lbl)/(H*2.6);H=w*0.5625;}
  const bigW=w*1.6,bigH=bigW*0.5625;const cx=A.width/2;const top=pad+lbl;
  place(order[0],cx-bigW/2,top,bigW,bigH);const y2=top+bigH+g+lbl;place(order[1],cx-g/2-w,y2,w,H);place(order[2],cx+g/2,y2,w,H);};}
