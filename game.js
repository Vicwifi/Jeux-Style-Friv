'use strict';
const $=id=>document.getElementById(id), names=['La Crique des Lanternes','Le Chenal des Courants','La Baie des Lucioles'], species=['Nacre','Sillage','Luciole'], fishColors=['#ed805d','#6195e0','#eeba48'];
const ice={l:-4.6,r:4.6,n:-7.1,s:-1.45}, dock={l:-4.9,r:4.9,n:.45,s:6.5};
const intake={x:-1.55,z:1.24}, outlet={x:-2.15,z:3.65}, counter={x:2.55,z:4.05};
const upgrades=[
 {id:'cart',label:'Chariot',cost:6,x:-3.6,z:5.5,zone:0},
 {id:'mill',label:'Presse',cost:8,x:-1.15,z:5.5,zone:0},
 {id:'belt',label:'Convoyeur',cost:12,x:1.12,z:5.55,zone:1},
 {id:'winch',label:'Treuil',cost:10,x:3.55,z:5.55,zone:1}
];
const KEY='banquise.ateliers.v1', dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),sum=a=>a.reduce((x,y)=>x+y,0),empty=()=>[0,0,0], copy=p=>({x:p.x,z:p.z});
function fresh(){return {version:1,started:false,zone:0,open:0,money:0,life:0,orders:0,catches:0,sold:empty(),festival:empty(),up:{},bag:empty(),stock:empty(),shelf:empty(),transit:[],queue:[],clock:0,beltTimer:0,service:0,request:1,party:false,won:false,player:{x:0,z:-1.45},tow:null,holes:[],phase:0,volume:.45}}
let g=fresh(), saved=false;try{const old=JSON.parse(localStorage.getItem(KEY));if(old?.version===1&&old.started){g=Object.assign(fresh(),old);saved=true}}catch{}
let mode='menu',cut=null,keys=new Set(),goal=[],stick=null,stepClock=0,lastSave=0,fish=[],notice='',noticeTime=0,walk=0,heading=0,playerMoving=false,events=[],menuKind='',audio=null,saveFailed=false,autoCloseBlock=0;
function save(){if(!g.started)return;try{localStorage.setItem(KEY,JSON.stringify(g));saved=true}catch{if(!saveFailed){saveFailed=true;notify('Sauvegarde locale indisponible dans ce navigateur.')}}}
function sound(freq,dur=.1,type='sine'){if(!audio||!g.volume)return;try{let o=audio.createOscillator(),v=audio.createGain();o.type=type;o.frequency.value=freq;v.gain.setValueAtTime(g.volume*.09,audio.currentTime);v.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+dur);o.connect(v);v.connect(audio.destination);o.start();o.stop(audio.currentTime+dur)}catch{}}
function audioOn(){try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{})}catch{}}
function notify(msg){notice=msg;noticeTime=3;$('toast').textContent=msg;$('toast').hidden=false}
function bubble(p,text,color='#ffdf86'){events.push({...p,text,color,t:1.3})}
function schools(){
 let centers=[[-1.02,-2.62],[1.65,-4.18],[-2.45,-5.75],[2.75,-6.12]];
 fish=[];centers.forEach(([x,z],k)=>{for(let j=0;j<(k===0?4:3);j++){let a=2.4*j+k, t=g.clock*(.3+.16*g.zone)+a;
 fish.push({x:x+Math.cos(a)*.47+Math.sin(t)*.24,z:z+Math.sin(a)*.39+Math.cos(t*1.1)*.18,ang:t*.6,sz:g.zone===2?.29:.20})}})
}
function inside(p,r,pad=0){return p.x>=r.l-pad&&p.x<=r.r+pad&&p.z>=r.n-pad&&p.z<=r.s+pad}
const solids=[{l:-4.6,r:-2.38,n:1.66,s:3.43},{l:-2.13,r:-.89,n:1.92,s:3.12},{l:2.48,r:4.48,n:2.7,s:3.64}];
function onMap(p){return inside(p,ice,.07)||(inside(p,dock,.02)&&!solids.some(r=>inside(p,r)))||inside(p,{l:-.84,r:.84,n:ice.s-.05,s:dock.n+.05})}
function edge(p){let a=[{x:ice.l,z:clamp(p.z,ice.n,ice.s)},{x:ice.r,z:clamp(p.z,ice.n,ice.s)},{x:clamp(p.x,ice.l,ice.r),z:ice.s},{x:clamp(p.x,ice.l,ice.r),z:ice.n}];return a.sort((u,v)=>dist(p,u)-dist(p,v))[0]}
function pointIn(p,poly){let v=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let a=poly[i],b=poly[j];if((a.z>p.z)!==(b.z>p.z)&&p.x<(b.x-a.x)*(p.z-a.z)/(b.z-a.z)+a.x)v=!v}return v}
function perimeter(p){let w=ice.r-ice.l,h=ice.s-ice.n;if(p.z===ice.n)return p.x-ice.l;if(p.x===ice.r)return w+p.z-ice.n;if(p.z===ice.s)return w+h+ice.r-p.x;return 2*w+h+ice.s-p.z}
function seal(path,end){
 const w=ice.r-ice.l,h=ice.s-ice.n,L=2*(w+h),corners=[{x:ice.l,z:ice.n},{x:ice.r,z:ice.n},{x:ice.r,z:ice.s},{x:ice.l,z:ice.s}];
 let a=perimeter(end),b=perimeter(path[0]),forward=(b-a+L)%L<=L/2,travel=(s)=>((forward?s-a:a-s)+L)%L;
 return [...path,end,...corners.filter(c=>travel(perimeter(c))>.001&&travel(perimeter(c))<travel(b)-.001).sort((u,v)=>travel(perimeter(u))-travel(perimeter(v)))];
}
function cancelCut(msg){cut=null;if(msg)notify(msg)}
function closeCut(end){
 let poly=seal(cut.path,end);cut=null;let caught=fish.filter(p=>pointIn(p,poly)&&!g.holes.some(h=>pointIn(p,h.poly)));
 if(!caught.length){notify('Tracé vide. Vise les poissons colorés sous la glace.');sound(140);return}
 let mid=poly.reduce((v,p)=>({x:v.x+p.x/poly.length,z:v.z+p.z/poly.length}),{x:0,z:0});
 g.tow={x:mid.x,z:mid.z,kind:g.zone,n:caught.length,shape:poly.map(p=>({x:(p.x-mid.x)*.74,z:(p.z-mid.z)*.74}))};
 g.holes.push({poly,t:12});g.catches+=caught.length;g.phase=Math.max(1,g.phase);sound(660,.22);bubble(g.player,'+'+caught.length+' poissons');notify('Prise attachée ! Rejoins la réception au quai.');save()
}
function canCut(){return !g.tow&&inside(g.player,ice,.08)&&dist(edge(g.player),g.player)<.54}
function context(){
 if(!isIce())return fieldAction();
 if(cut)return {text:'Annuler le tracé',run:()=>cancelCut('Découpe annulée.')};
 if(canCut())return {text:'Découper',run:()=>{cut={path:[edge(g.player),copy(g.player)],left:false};goal=[];sound(410);notify('Entoure les poissons, puis rejoins le bord.')}};
 let u=upgrades.find(u=>u.zone<=g.open&&!g.up[u.id]&&dist(u,g.player)<.92);
 if(u)return {text:u.label+' · '+u.cost+' ✦',run:()=>{if(g.money<u.cost){notify('Encore '+(u.cost-g.money)+' jetons pour '+u.label.toLowerCase()+'.');return}g.money-=u.cost;g.up[u.id]=true;sound(780,.22);bubble(u,'Installé !');notify(u.label+' en service.');progress();save()}};
 return null
}
function act(){if(mode!=='play')return;audioOn();context()?.run();sync()}
function progress(){
 if(!g.open&&g.up.cart&&g.sold[0]>=6){g.open=1;notify('Nouvelle escale ! Le Chenal des Courants est ouvert.');sound(830,.25)}
 if(g.open===1&&g.sold[1]>=5&&g.up.belt&&g.up.mill&&g.up.winch){g.open=2;g.party=true;notify('La Baie est ouverte. La commande du festival commence !');sound(900,.3)}
 if(g.party&&!g.won&&g.festival.every(n=>n>=3)){g.won=true;save();showModal('win')}
}
function travel(i){if(i>g.open||i===g.zone||g.tow)return g.tow&&notify('Dépose ta prise avant de changer d’escale.');cancelCut();g.zone=i;g.player={x:0,z:ice.s};g.holes=[];goal=[];schools();sound(545);notify(names[i]);save();if(mode==='pause')resume();sync()}
function begin(){audioOn();g.started=true;mode='play';g.player??={x:0,z:ice.s};save();sync();if(isIce()&&g.won&&g.party)showModal('win')}
function stopInput(){keys.clear();goal=[];stick=null;$('joystick').style.display='none'}
function showModal(kind='pause'){tapMeter=null;stopInput();if(cut)cancelCut('Tracé interrompu.');mode='pause';menuKind=kind;$('modal').hidden=false;let c=$('card');
 c.innerHTML=kind==='win'?'<div class="micro">Festival des trois criques</div><h2>La fête peut commencer !</h2><p>Les lanternes s’allument sur les trois quais. Ton atelier a livré les trois variétés de poisson au festival.</p><div class="brief"><b>'+g.catches+' poissons capturés</b><p>'+g.orders+' commandes servies · '+g.life+' jetons gagnés</p></div><button id="free" class="cta">Continuer en jeu libre</button>':'<div class="micro">Journal de bord</div><h2>Au mouillage</h2><p>'+(isIce()?objective():fieldObjective()).join(' · ')+'</p><div id="map" class="route"></div><label>Volume <input type="range" min="0" max="100" value="'+Math.round(g.volume*100)+'" id="vol"></label><p>Déplace-toi avec le joystick, les flèches ou en touchant le sol. Approche-toi d’une ressource et utilise le bouton d’action ou la touche E.</p><button class="cta" id="resume">'+(g.started?'Reprendre':'Ouvrir l’atelier')+'</button>';
 if(kind==='win')$('free').onclick=()=>{g.party=false;save();resume()};else{if(isIce())routes($('map'));else fieldLedger($('map'));$('vol').oninput=e=>{g.volume=+e.target.value/100;audioOn();sound(500);save()};$('resume').onclick=resume} }
function resume(){$('modal').hidden=true;menuKind='';begin()}
function capacity(){return g.up.cart?12:4}
function sell(kind){g.sold[kind]++;g.service++;if(g.party)g.festival[kind]=Math.min(3,g.festival[kind]+1);let pay=[3,5,8][kind];g.life+=pay;g.money+=pay;g.phase=4;sound(540+g.service*80,.08);bubble(counter,'+'+pay+' ✦');if(g.service>=g.request){g.service=0;g.orders++;g.request=1+g.orders%3;g.nextCustomer=1.5}progress();save()}
function nextKind(arr){let k=g.party?arr.findIndex((v,i)=>v&&g.festival[i]<3):-1;return k<0?arr.findIndex(v=>v>0):k}
function workshop(dt){
 const p=g.player;let near=dist(p,counter)<1.02;
 if(g.tow&&dist(p,intake)<1.03){g.queue.push({kind:g.tow.kind,n:g.tow.n,t:0});g.tow=null;g.phase=Math.max(2,g.phase);bubble(intake,'En presse');sound(260);save()}
 if(g.queue.length&&sum(g.stock)<18){let q=g.queue[0];q.t+=dt;let dur=g.up.mill?.36:.78;if(q.t>=dur){q.t-=dur;g.stock[q.kind]++;if(!--q.n)g.queue.shift();}}
 if(dist(p,outlet)<1.05){for(let i=0;i<3;i++){let take=Math.min(capacity()-sum(g.bag),g.stock[i]);if(take){g.bag[i]+=take;g.stock[i]-=take;g.phase=Math.max(3,g.phase);sound(380);bubble(outlet,'+'+take)}}}
 g.beltTimer+=dt;
 if(g.up.belt){
  for(let i=0;i<g.transit.length;i++){let b=g.transit[i],limit=i?g.transit[i-1].t-.17:1;b.t=Math.min(limit,b.t+dt*.46)}
  if(g.transit[0]?.t>=1&&sum(g.shelf)<5){g.shelf[g.transit.shift().kind]++}
  if(g.beltTimer>=.38&&(!g.transit.length||g.transit.at(-1).t>=.18)){let k=nextKind(g.stock);if(k>=0){g.stock[k]--;g.transit.push({kind:k,t:0});g.beltTimer=0}}
 }
 g.nextCustomer=Math.max(0,(g.nextCustomer||0)-dt);g.saleTimer=(g.saleTimer||0)+dt;
 if(g.saleTimer>=.42&&!g.nextCustomer){let from=near&&sum(g.bag)?g.bag:g.shelf,k=nextKind(from);if(k>=0){from[k]--;g.saleTimer=0;sell(k)}}
}
function move(dt){
 const p=g.player;let sx=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('q')||keys.has('a')||keys.has('arrowleft')?1:0),sy=(keys.has('s')||keys.has('arrowdown')?1:0)-(keys.has('w')||keys.has('z')||keys.has('arrowup')?1:0);if(stick){sx+=stick.dx;sy+=stick.dy}
 let vx=C*sx+S*sy,vz=-S*sx+C*sy;if(vx||vz)goal=[];else if(goal.length){let d=dist(goal[0],p);if(d<.09){goal.shift();return}vx=(goal[0].x-p.x)/d;vz=(goal[0].z-p.z)/d}
 let len=Math.hypot(vx,vz),speed=isIce()&&g.tow?2.45:3.4;playerMoving=len>.03;if(playerMoving){heading=Math.atan2(vz,vx);walk+=dt*12;let mult=dt*speed/Math.max(1,len),nx=p.x+vx*mult,nz=p.z+vz*mult;
 if(onMap({x:nx,z:nz})){p.x=nx;p.z=nz}else{if(onMap({x:nx,z:p.z}))p.x=nx;if(onMap({x:p.x,z:nz}))p.z=nz}}
 if(cut){let e=edge(p),d=dist(e,p);if(inside(p,ice)&&d>.57)cut.left=true;
 if(cut.left&&d<.16){closeCut(e)}else if(!inside(p,ice,.14)){cancelCut('Tracé interrompu. Repars du bord.')}else if(dist(p,cut.path.at(-1))>.11)cut.path.push(copy(p))}
 if(isIce()&&g.tow){let b=g.tow,d=dist(p,b),drift=g.zone===1?Math.sin(g.clock*1.7)*.36:0;if(d>.82){let t=1-Math.exp(-dt*5);b.x+=(p.x-b.x)*(d-.82)/d*t;b.z+=(p.z-b.z)*(d-.82)/d*t}b.x+=drift*dt}
}
function tick(dt){if(mode!=='play')return;g.clock+=dt;if(isIce())schools();move(dt);if(isIce()){workshop(dt);g.holes.forEach(h=>h.t-=dt);g.holes=g.holes.filter(h=>h.t>0)}else updateField(dt);livingWorld(dt);for(let p of glimmers)p.t+=dt;glimmers=glimmers.filter(p=>p.t<.85);events.forEach(e=>e.t-=dt);events=events.filter(e=>e.t>0);lastSave+=dt;if(lastSave>1){save();lastSave=0}if(noticeTime>0&&(noticeTime-=dt)<=0)$('toast').hidden=true}
function objective(){if(mode==='menu'&&!saved)return ['Première marée','Découpe la glace, ramène ta prise et ouvre ton atelier de pêche.'];
 if(g.tow)return ['Remorquer la prise','Traverse la passerelle et rejoins la réception marquée d’une ancre.'];
 if(cut)return ['Fermer la découpe','Passe derrière les poissons et reviens au bord de la glace.'];
 if(sum(g.bag))return ['Servir le comptoir','Apporte les portions aux clients sous l’auvent corail.'];
 if(!g.up.belt&&(sum(g.stock)||g.queue.length))return ['Charger le chariot','Rejoins la sortie devant la presse pour ramasser les portions.'];
 if(g.won)return ['Marée libre','Les trois escales sont à toi. Continue à pêcher et à servir les clients.'];
 if(g.party)return ['Commande du festival',species.map((s,i)=>s+' '+g.festival[i]+'/3').join(' · ')+'. Change d’escale depuis la carte.'];
 if(!g.phase)return ['Ta première découpe','Au bord, active Découper. Contourne le banc corail et reviens au bord.'];
 if(!g.up.cart&&g.money>=6)return ['Agrandir le chariot','Rejoins la dalle Chariot (6 ✦) au sud du quai et valide l’achat.'];
 if(!g.open)return ['Ouvrir le chenal','Vends '+Math.min(g.sold[0],6)+'/6 portions de nacre et achète le chariot.'];
 if(g.zone===0&&g.sold[1]<5)return ['Cap sur le chenal','Choisis Le Chenal des Courants dans la carte des escales.'];
 if(!g.up.belt)return ['Installer le convoyeur','Réunis 12 ✦ puis active la dalle Convoyeur.'];
 if(!g.up.mill||!g.up.winch)return ['Équiper la baie','Installe la presse renforcée (8 ✦) et le treuil (10 ✦) sur leurs dalles.'];
 return ['Ouvrir la baie','Vends '+Math.min(g.sold[1],5)+'/5 portions de sillage au Chenal.']}
function routes(el){el.innerHTML='';names.forEach((s,i)=>{let b=document.createElement('button');b.className='stop'+(i===g.zone?' active':'');b.disabled=i>g.open||i===g.zone||!g.started||!!g.tow;b.innerHTML='<span class="num">0'+(i+1)+'</span>'+s+'<span>'+(i>g.open?'◇':i===g.zone?'●':'›')+'</span>';b.onclick=()=>travel(i);el.append(b)})}
let routeKey='';function sync(){
 const a=context();$('cash').textContent=g.money;$('action').hidden=mode!=='play'||!a;
 if(a)$('action').textContent=a.text;
 document.querySelectorAll('.start').forEach(b=>b.hidden=true);
 let k=[g.zone,g.open,g.started,!!g.tow].join();if(isIce()&&k!==routeKey){routes($('route'));routeKey=k}
 worldHUD()
}
