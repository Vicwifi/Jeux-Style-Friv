const worlds = {
 ice:{label:'Banquise',name:'Les criques boréales',product:'Poissons des glaces',verb:'Pêcher',desc:'Découpe la banquise et remorque ta prise.',stamp:'Pêcheur des aurores'},
 desert:{label:'Désert',name:'L’Oasis des Safrans',product:'Eau de cactus',verb:'Puiser',desc:'Recueille la sève et distille l’eau des cactus.',stamp:'Gardien des sources'},
 jungle:{label:'Jungle',name:'La Canopée d’Amarante',product:'Nectar de passion',verb:'Polliniser',desc:'Pollinise les lianes et presse les fruits de passion.',stamp:'Botaniste des cimes'}
};
const resourceNodes=[{x:-1.35,z:-2.7},{x:1.55,z:-3.25},{x:-2.65,z:-5.05},{x:2.55,z:-5.65}];
const stalls={desert:{machine:'Alambic solaire',source:'Cactus',raw:'sève',product:'gourdes',price:4,boost:'Double alambic',auto:'Rigole de livraison',cost:16,autoCost:24,contract:'Caravane du levant'},jungle:{machine:'Pressoir à nectar',source:'Liane',raw:'fruits',product:'fioles',price:5,boost:'Ruche à mélipones',auto:'Palan à paniers',cost:15,autoCost:25,contract:'Banquet des colibris'}};
const boostPad={x:-2.72,z:5.48},autoPad={x:.83,z:5.48};
function newField(){return {ready:[0,0,0,0],bloom:[0,0,0,0],pollen:0,raw:0,stock:0,bag:0,batch:0,work:0,dispatch:0,delivered:0,service:0,request:2,boost:false,automation:false,sold:0,harvest:0,orders:0,complete:false}}
function loadWorlds(){
 if(!Object.hasOwn(worlds,g.world))g.world='ice';
 g.fields??={};
 for(let id of ['desert','jungle'])g.fields[id]=Object.assign(newField(),g.fields[id]||{});
 g.anchors??={};
}
loadWorlds();
const F=()=>g.fields[g.world],isIce=()=>g.world==='ice';
let tapMeter=null,atlasBack=false,lastWorldUI='',sceneBindings=[],glimmers=[];
function sceneLabel(){return isIce()?names[g.zone]:worlds[g.world].name}
function award(id){return id==='ice'?g.won:g.fields[id].complete}
function selectWorld(id){
 if(!Object.hasOwn(worlds,id))return;
 stopInput();clearAmbience();tapMeter=null;cancelCut();events=[];glimmers=[];noticeTime=0;$('toast').hidden=true;$('modal').hidden=true;
 if(g.world!==id){
   g.anchors[g.world]=copy(g.player);g.world=id;
   let spawn=isIce()?{x:0,z:ice.s}:g.world==='desert'?{x:-.56,z:-2.18}:{x:-.60,z:-2.17};
   g.player=copy(g.anchors[id]||spawn);
 }
 $('atlas').hidden=true;document.body.dataset.world=id;menuKind='';routeKey='';lastWorldUI='';begin();
 camX=g.player.x*.45;camZ=g.player.z*.45;render(.4);
}
function openAtlas(){
 atlasBack=g.started;cancelCut();tapMeter=null;stopInput();save();mode='atlas';menuKind='';$('modal').hidden=true;
 $('atlas').hidden=false;$('returnAtlas').hidden=!atlasBack;$('returnAtlas').textContent='Reprendre · '+worlds[g.world].label;
 for(const id of Object.keys(worlds)){
   let s=$('stamp-'+id);
   s.textContent=award(id)?'✦ '+worlds[id].stamp:(id==='ice'?(g.catches?'Pêche en cours':'Pêche sur glace'):(g.fields[id].harvest?'Atelier en cours':worlds[id].product));
 }
 $('returnAtlas').onclick=()=>selectWorld(g.world);
}
function targetNode(){let best=-1,min=1.28;resourceNodes.forEach((p,i)=>{let d=dist(g.player,p);if(d<min){min=d;best=i}});return best}
function targetTint(){return isIce()?'#9ae8ff':g.world==='jungle'?'#ffcd63':'#ffb964'}
function sparks(p,tint=targetTint()){for(let i=0;i<8;i++){let a=i*2.399;glimmers.push({x:p.x,z:p.z,a,t:0,shade:tint,vy:.6+(i%3)*.17})}}
function chime(notes){notes.forEach((n,i)=>setTimeout(()=>sound(n,.14,i%2?'sine':'triangle'),i*70))}
function deliverRaw(n,i){
 let f=F(),take=Math.min(12-f.raw,n);
 f.raw+=take;f.harvest+=take;f.ready[i]=g.clock+(g.world==='desert'?7:5);if(g.world==='jungle')f.bloom[i]=0;
 transferFrom(resourceNodes[i],g.world==='desert'?'sap':'fruit');bubble(resourceNodes[i],'+'+take+' '+stalls[g.world].raw);sparks(resourceNodes[i]);chime([523,660]);save()
}
function pressure(){return tapMeter?.age!=null?(1-Math.cos(tapMeter.age*3.1))*.5:0}
function fieldAction(){
 const f=F(),cfg=stalls[g.world],i=targetNode();
 for(const [p,flag,label,price] of [[boostPad,'boost',cfg.boost,cfg.cost],[autoPad,'automation',cfg.auto,cfg.autoCost]]){
  if(!f[flag]&&dist(p,g.player)<1.02)return {text:label+' · '+price+' ✦',run:()=>{if(g.money<price){notify('Il manque '+(price-g.money)+' jetons.');return}g.money-=price;f[flag]=true;sparks(p);chime([392,494,587]);notify(label+' en service.');fieldMilestone();save()}}
 }
 if(i<0)return null;
 if(f.raw>=12)return {text:'Réserve pleine',run:()=>notify('Dépose ta récolte à la machine.')};
 if(f.ready[i]>g.clock)return {text:'Repousse · '+Math.ceil(f.ready[i]-g.clock)+' s',run:()=>notify('Essaie une autre plante pendant la repousse.')};
 if(g.world==='desert'){
  if(tapMeter?.i===i)return {text:'Fermer la vanne',run:()=>{let p=pressure(),perfect=p>=.57&&p<=.84;deliverRaw(perfect?6:3,i);tapMeter=null;notify(perfect?'Belle pression ! Six doses de sève.':'Sève recueillie. L’alambic est au bout du pont.')}};
  return {text:'Percer le cactus',run:()=>{tapMeter={i,age:0};sound(345);notify('Ferme la vanne quand l’aiguille passe dans le vert.')}};
 }
 if(i%2===0)return {text:'Prélever le pollen',run:()=>{if(f.pollen>=2){notify('Transporte le pollen vers une liane violette.');return}f.pollen++;transferFrom(resourceNodes[i],'pollen',3);f.ready[i]=g.clock+5;sparks(resourceNodes[i],'#ffd760');chime([659,831]);notify('Pollen recueilli. Rejoins une liane à fleurs violettes.');save()}};
 if(f.bloom[i]&&f.bloom[i]<=g.clock)return {text:'Cueillir les fruits',run:()=>deliverRaw(5,i)};
 if(f.bloom[i])return {text:'Maturation · '+Math.ceil(f.bloom[i]-g.clock)+' s',run:()=>notify('Les fruits prendront une teinte amarante à maturité.')};
 return {text:f.pollen?'Polliniser la liane':'Pollen nécessaire',run:()=>{if(!f.pollen){notify('Prélève du pollen sur une orchidée jaune.');return}f.pollen--;f.bloom[i]=g.clock+2.6;sparks(resourceNodes[i],'#efd96b');chime([494,622,740]);notify('Fleur pollinisée. Les fruits mûrissent.');save()}};
}
function fieldMilestone(){
 let f=F();if(f.complete||f.sold<15||!f.boost||!f.automation)return;
 f.complete=true;sparks(counter);save();showFieldAward()
}
function showFieldAward(){let w=worlds[g.world],f=F();stopInput();mode='pause';menuKind='fieldAward';$('modal').hidden=false;
 $('card').innerHTML='<div class="seal">✦</div><div class="micro">'+stalls[g.world].contract+'</div><h2>'+w.stamp+'</h2><p>Ton atelier a fourni '+f.sold+' '+stalls[g.world].product+' et sa ligne de livraison est en service. Le sceau du '+(g.world==='jungle'?'banquet':'désert')+' rejoint ton atlas.</p><button class="cta" id="keepField">Continuer à jouer</button><button class="secondary" id="awardAtlas">Voyager vers un autre monde</button>';
 $('keepField').onclick=resume;$('awardAtlas').onclick=openAtlas;chime([440,554,659,880])
}
function updateField(dt){
 const f=F(),cfg=stalls[g.world];
 if(tapMeter){tapMeter.age+=dt;if(targetNode()!==tapMeter.i)tapMeter=null}
 if(g.world==='jungle'&&f.boost){let i=[1,3].find(i=>!f.bloom[i]&&f.ready[i]<=g.clock);if(i!==undefined)f.bloom[i]=g.clock+4}
 if(f.raw&&dist(g.player,intake)<1.05){f.batch+=f.raw;f.raw=0;sparks(intake);bubble(intake,cfg.machine);save()}
 if(f.batch&&f.stock<18){f.work+=dt;let duration=g.world==='desert'&&f.boost?.44:.88;if(f.work>=duration){f.work-=duration;f.batch--;f.stock++}}
 if(f.stock&&dist(g.player,outlet)<1.05&&f.bag<8){let n=Math.min(8-f.bag,f.stock);f.stock-=n;f.bag+=n;bubble(outlet,'+'+n);sound(430)}
 f.dispatch+=dt;
 if(f.automation&&f.stock&&f.dispatch>=.7&&f.delivered<6){f.dispatch=0;f.stock--;f.delivered++}
 f.service+=dt;if(f.service>=.45&&(f.delivered||(f.bag&&dist(g.player,counter)<1.05))){
  if(f.bag&&dist(g.player,counter)<1.05)f.bag--;else f.delivered--;
  f.service=0;f.sold++;g.money+=cfg.price;g.life+=cfg.price;f.request--;
  if(!f.request){f.orders++;g.orders++;f.request=2+f.orders%3;f.service=-.8}
  sound(620,.11);bubble(counter,'+'+cfg.price+' ✦');fieldMilestone();save()
 }
}
function fieldObjective(){let f=F(),cfg=stalls[g.world];
 if(tapMeter)return ['Régler la pression','Ferme la vanne dans la bande verte pour obtenir six doses de sève.'];
 if(f.bag)return ['Livrer le marché','Apporte les '+cfg.product+' au comptoir, sous l’auvent.'];
 if(f.raw)return ['Alimenter la machine','Traverse le pont et dépose ta récolte à la réception du '+(g.world==='desert'?'distillateur.':'pressoir.')];
 if(f.stock&&!f.automation)return ['Charger la commande','Ramasse les '+cfg.product+' à la sortie, devant la machine.'];
 if(f.batch&&!f.automation)return ['Mise en bouteille','La machine travaille. Attends près de la sortie pour charger la commande.'];
 if(f.sold&&!f.boost&&g.money>=cfg.cost)return [cfg.boost,'Rejoins la dalle de gauche et investis '+cfg.cost+' jetons.'];
 if(f.boost&&!f.automation&&g.money>=cfg.autoCost)return [cfg.auto,'Installe la livraison automatique sur la dalle de droite pour '+cfg.autoCost+' jetons.'];
 if(g.world==='desert')return ['Puiser dans les cactus','Approche un cactus en fleur, perce-le et ferme la vanne quand la pression atteint le vert.'];
 if([1,3].some(i=>f.bloom[i]&&f.bloom[i]<=g.clock))return ['Cueillir les fruits mûrs','Touche la liane aux fruits violets, approche-toi et cueille ta récolte.'];
 if(f.pollen)return ['Féconder une fleur','Rejoins une liane violette et choisis Polliniser.'];
 if([1,3].some(i=>f.bloom[i]>g.clock))return ['Attendre la floraison','Les fruits mûrissent en quelques secondes. Tu peux aussi récolter du pollen.'];
 return ['Récolter le pollen','Approche une orchidée jaune et prélève son pollen pour la liane violette.']
}
function fieldLedger(el){const f=F(),cfg=stalls[g.world];el.innerHTML='<div class="ledger"><strong>'+cfg.contract+'</strong><div><span>Vendre 15 '+cfg.product+'</span><b>'+Math.min(15,f.sold)+'/15</b></div><div><span>'+cfg.boost+'</span><b>'+(f.boost?'✓':cfg.cost+' ✦')+'</b></div><div><span>'+cfg.auto+'</span><b>'+(f.automation?'✓':cfg.autoCost+' ✦')+'</b></div></div>'}
function fieldActors(){
 const f=F(),cfg=stalls[g.world],p=g.player,n=targetNode(),next=f.orders%3;
 for(let j=0;j<3;j++){let shift=Math.max(0,-f.service)*.48;artisanCharacter(3.43+j*.48+shift,4.12+j*.37,['#d38b44','#6686a4','#a47686'][(j+next)%3],-1.7)}
 artisanCharacter(p.x,p.z,'#327c80',heading,true,playerMoving?Math.sin(walk):0);
 if(f.raw||f.bag){let x=p.x-Math.cos(heading)*.48,z=p.z-Math.sin(heading)*.48;item(x,.30,z,()=>{cyl(x,.04,z,.24,.21,.23,'#bc8850');for(let j=0;j<Math.min(4,f.raw+f.bag);j++)biomeBottle(x-.09+(j%2)*.15,.17+Math.floor(j/2)*.08,z,g.world)})}
 for(let k=0;k<Math.min(6,f.stock);k++){let x=outlet.x+.26+(k%2)*.2,z=outlet.z-.3+Math.floor(k/2)*.16;item(x,.2,z,()=>biomeBottle(x,.015,z,g.world))}
 if(f.automation){
 let start=-1.52,end=2.69,z=3.45;item(.5,.2,z,()=>{if(g.world==='desert'){box(.57,.05,z,end-start,.12,.32,'#bc935a');box(.57,.17,z,end-start,.03,.21,'#61c4be')}else{line([[start,.80,z],[.6,.64,z],[end,.8,z]],'#7f5632',.045);for(let x of [start,end])box(x,.015,z,.1,.79,.1,'#c1a06b')}
 if(f.stock||f.batch||f.delivered){let t=(g.clock*.48)%1;biomeBottle(start+(end-start)*t,g.world==='desert'?.2:.37,z,g.world)}})
 }
 for(let [pt,flag,label,price] of [[boostPad,'boost',cfg.boost,cfg.cost],[autoPad,'automation',cfg.auto,cfg.autoCost]]){
 groundList.push(()=>box(pt.x,0,pt.z,2.1,.035,.78,f[flag]?'#73885f':'#bd995e'));
 if(!f[flag])emblem(pt.x,.12,pt.z,label+' '+price+'✦','#fff0d2','#694a36',10)
 }
 const showTarget=(i)=>{if(g.world==='desert')return f.ready[i]<=g.clock;return i%2===0?!f.pollen&&!f.bloom.some(Boolean)&&f.ready[i]<=g.clock:!!f.pollen||!!f.bloom[i]};
 let hint=n>=0?n:resourceNodes.findIndex((_,i)=>showTarget(i));
 if(hint>=0){let a=resourceNodes[hint];let name=g.world==='desert'?'Cactus':hint%2===0?'Orchidée à pollen':f.bloom[hint]&&f.bloom[hint]<=g.clock?'Fruits mûrs':'Liane de passion';emblem(a.x,.12,a.z+.74,name,'#244942','#fff1d2',11)}
 emblem(intake.x,.12,intake.z,'Réception','#234c4e','#fff4d8',10);
 if(f.stock||f.batch)emblem(outlet.x,.12,outlet.z,'Bouteilles','#ffd994','#543d27',10);
 emblem(3.55,1.22,4.25,'× '+f.request,'#fff3d3','#594332',11)
}
function suggestedPlace(){
 if(isIce()){
   if(g.tow)return intake;if(cut)return null;
   if(sum(g.bag))return counter;if(!g.up.belt&&(sum(g.stock)||g.queue.length))return outlet;
   let u=upgrades.find(a=>!g.up[a.id]&&a.zone<=g.open&&g.money>=a.cost);if(u)return u;
   return canCut()?null:{x:0,z:ice.s}
 }
 let f=F(),c=stalls[g.world];
 if(f.bag)return counter;if(f.raw)return intake;if(!f.automation&&(f.stock||f.batch))return outlet;
 if(f.sold&&!f.boost&&g.money>=c.cost)return boostPad;if(f.boost&&!f.automation&&g.money>=c.autoCost)return autoPad;
 let choices=resourceNodes.map((p,i)=>({p,i})).filter(({i})=>f.ready[i]<=g.clock);
 if(g.world==='jungle'){
  let ripe=choices.filter(({i})=>i%2&&f.bloom[i]&&f.bloom[i]<=g.clock);
  if(ripe.length)choices=ripe;else if(f.pollen)choices=choices.filter(({i})=>i%2&&!f.bloom[i]);else choices=choices.filter(({i})=>!(i%2));
 }
 return choices.sort((a,b)=>dist(g.player,a.p)-dist(g.player,b.p))[0]?.p
}
function plantApproach(p){return {x:p.x+.40,z:p.z+.42}}
function clickPlace(x,y){
 let objects=[{p:intake},{p:outlet},{p:counter,model:{x:3.47,z:3.16},h:1.75}];
 if(!isIce())objects.push(...resourceNodes.map(p=>({p:plantApproach(p),model:p,h:g.world==='desert'?1.5:1.05})));
 for(let {p,model=p,h=.2} of objects){
  let [sx,sy]=proj(model.x,0,model.z),top=proj(model.x,h,model.z)[1];
  if(Math.abs(x-sx)<scale*(model===p?.38:.47)&&y>=top-6&&y<=sy+8){destination(p);return}
 }
 destination(worldAt(x,y))
}
function gotoHint(){let p=suggestedPlace();if(!p||mode!=='play')return;destination(resourceNodes.includes(p)?plantApproach(p):p)}
function groundFocus(){
 const p=g.player, hue=isIce()?'#378a9e':g.world==='desert'?'#9c652e':'#467749';
 groundList.push(()=>{let o=proj(p.x,.012,p.z);ctx.beginPath();ctx.ellipse(o[0],o[1],scale*.33,scale*.16,0,0,Math.PI*2);ctx.strokeStyle=hue;ctx.lineWidth=Math.max(1.2,scale*.035);ctx.stroke()});
}
function worldHUD(){const field=!isIce(),o=field?fieldObjective():objective();
 $('district').textContent=field?'Monde · '+worlds[g.world].label:'Banquise · Escale 0'+(g.zone+1);
 $('title').textContent=sceneLabel();$('zoneLabel').textContent=worlds[g.world].label;$('mobileZone').textContent=sceneLabel();
 $('task').textContent=o[0];$('hint').textContent=o[1];$('mobileTitle').textContent=o[0];$('mobileHint').textContent=o[1];
 if(isIce())$('cargo').textContent=g.tow?'Bloc · '+g.tow.n+' poissons':'Chariot · '+sum(g.bag)+' / '+capacity();
 if(field){let f=F();$('cargo').textContent=f.raw?'Récolte · '+f.raw+'/12':f.bag?'Livraison · '+f.bag+'/8':g.world==='jungle'&&f.pollen?'Pollen · '+f.pollen+'/2':'Panier · 0/12'}
 let dest=suggestedPlace();document.querySelectorAll('.locate').forEach(b=>b.hidden=mode!=='play'||!dest||dist(g.player,dest)<1.02);
 let k=g.world+(field?[F().boost,F().automation,F().sold].join():g.zone);
 if(k!==lastWorldUI){$('routeLabel').textContent=field?'Contrat de livraison':'Carte des escales';if(field)fieldLedger($('route'));else routes($('route'));lastWorldUI=k}
 $('meter').hidden=!tapMeter||mode!=='play';if(tapMeter)$('needle').style.left=(100*pressure())+'%';
}
