// Orthographic scenery for the two trading outposts. Coordinates share the harvest field,
// footbridge and workshop footprint used by the movement and delivery systems.
function bioPoly(points) { return points.map(([x,z])=>({x,z})); }
function bioRing(x,z,rx,rz,count=11,rot=0) {
  return Array.from({length:count},(_,i)=>{
    const a=rot+i*Math.PI*2/count;
    return {x:x+Math.cos(a)*rx,z:z+Math.sin(a)*rz};
  });
}
function bioPatch(points,paint,y=.012) {face(points.map(p=>[p.x,y,p.z]),paint);}
function bioShade(x,z,rx,rz,paint) {
  groundList.push(()=>bioPatch(bioRing(x+.1,z+.13,rx,rz),paint));
}
// Loft faceted sections along a curved axis. Sections are [offsetX, height, offsetZ, rx, rz].
function bioShape(x,y,z,sections,col,n=8){
  const ring=s=>bioRing(x+s[0],z+s[2],s[3],s[4],n,.15).map(p=>[p.x,y+s[1],p.z]);
  let lower=ring(sections[0]);
  for(let j=1;j<sections.length;j++){
    const upper=ring(sections[j]);
    for(let i=0;i<n;i++){
      const k=(i+1)%n, a=(i+.5)*Math.PI*2/n+.15;
      if(Math.cos(a)*S+Math.sin(a)*C>-.16)
        face([lower[i],lower[k],upper[k],upper[i]],color(col,.81+.18*Math.cos(a-2.37)+.035*j));
    }
    lower=upper;
  }
  face(lower,color(col,1.08));
}
function bioLeaf(x,y,z,dx,dz,bend,rise,width,tone,veins=false) {
  const d=Math.hypot(dx,dz)||1, nx=-dz*width/d,nz=dx*width/d;
  const root=[x,y,z], tip=[x+dx,y+rise,z+dz];
  const mid=[x+dx*.53,y+rise*.53+bend,z+dz*.53];
  const left=[mid[0]+nx,mid[1]-.055,mid[2]+nz], right=[mid[0]-nx,mid[1]-.08,mid[2]-nz];
  face([root,left,tip,mid],color(tone,1.03));face([root,mid,tip,right],color(tone,.81));
  if(veins){line([root,mid,tip],'#d6db9c80',.018);
    for(const sign of [-1,1])line([[mid[0]-.16*dx,mid[1]-.06,mid[2]-.16*dz],[mid[0]+sign*nx*.8+.06*dx,mid[1]-.07,mid[2]+sign*nz*.8+.06*dz]],'#d6db9c70',.013);}
}
function bioFlower(x,y,z,s,tone){
  for(let i=0;i<5;i++){const a=i*1.257;
    dot(x+Math.cos(a)*s*.63,y+.018,z+Math.sin(a)*s*.63,s*.53,s*.41,tone);}
  dot(x,y+.045,z,s*.34,s*.26,'#ffda78');
}
function bioGlint(x,y,z,size,paint){
 const [a,b]=proj(x,y,z),s=size*scale;
 path([[a,b-s],[a+s*.24,b-s*.22],[a+s*.8,b],[a+s*.19,b+s*.22],[a,b+s],[a-s*.19,b+s*.22],[a-s*.8,b],[a-s*.22,b-s*.18]],paint);
}
function biomeBottle(x,y,z,world=g.world){
 const jar=world==='jungle',c=jar?'#e98f48':'#5ecbc6';
 bioShape(x,y,z,[[0,0,0,.088,.082],[0,.045,0,.112,.102],[0,.16,0,.105,.1],[0,.215,0,.065,.062]],c,7);
 cyl(x,y+.211,z,.064,.06,.044,jar?'#9b6158':'#956448',7);
 dot(x-.025,y+.13,z+.083,.021,.051,'#fff5cdad');
}
function bioBackdrop(desert){
 const grd=ctx.createLinearGradient(0,0,W*.78,T);
 const stops=desert?['#e1af86','#f0c798','#d6a177']:['#29564d','#4b8c76','#76a992'];
 grd.addColorStop(0,stops[0]);grd.addColorStop(.55,stops[1]);grd.addColorStop(1,stops[2]);
 ctx.fillStyle=grd;ctx.fillRect(0,0,W,T);
 if(desert){
   // Long dune crests recede across the sand sea.
   for(let j=-1;j<6;j++){
     let y=T*(.04+j*.225)+Math.sin(camZ*.07)*scale*.2;
     ctx.beginPath();ctx.moveTo(-20,y+65);ctx.bezierCurveTo(W*.24,y-49,W*.55,y+62,W*1.12,y-39);
     ctx.lineTo(W*1.12,y+30);ctx.bezierCurveTo(W*.64,y+58,W*.23,y-20,-20,y+82);ctx.closePath();
     ctx.fillStyle=j%2?'#b9785427':'#fce5b747';ctx.fill();
   }
   for(let i=0;i<34;i++){
     let x=(i*8.351%32)-16,z=(i*4.932%26)-13;
     line([[x,-.56,z],[x+.28,-.56,z-.085],[x+.66,-.56,z-.12]],'#ad775636',.017);
   }
 }else{
   for(let i=0;i<77;i++){
     const x=(i*2.519%32)-16,z=(i*6.793%30)-15,w=.15+(i%6)*.15;
     let p=proj(x+Math.sin(time*.6+i)*.15,-.54,z);
     if(p[0]<-70||p[0]>W+70||p[1]<-30||p[1]>T+30)continue;
     path([[p[0]-w*scale,p[1]],[p[0]-w*.38*scale,p[1]+1.5],[p[0],p[1]-.3],[p[0]+w*.33*scale,p[1]-1]],null,i%4?'#bce3ba53':'#294f483f',Math.max(1,.018*scale));
   }
 }
}
const bioField=bioPoly([[-4.7,-6.5],[-4.49,-7.06],[-3.95,-7.27],[-2.08,-7.13],[-.2,-7.29],[1.3,-7.21],[3.1,-7.34],[4.42,-7.15],[4.74,-6.63],[4.65,-4.71],[4.79,-2.59],[4.42,-1.62],[3.8,-1.34],[2.65,-1.39],[1.35,-1.29],[.38,-1.4],[-1.21,-1.32],[-2.78,-1.38],[-4.16,-1.29],[-4.72,-1.75],[-4.62,-3.95],[-4.83,-5.49]]);
const bioYard=bioPoly([[-5.03,.82],[-4.68,.37],[-2.5,.34],[-.72,.24],[1.12,.35],[3.06,.22],[4.78,.41],[5.01,1.1],[4.96,2.77],[5.13,4.23],[4.99,6.12],[4.61,6.63],[2.98,6.68],[.96,6.57],[-1.29,6.76],[-3.41,6.6],[-4.78,6.64],[-5.16,6.11],[-5.01,4.42],[-5.17,2.79]]);
function bioRock(x,z,s,desert,seed,y=0){
 const base=desert?'#c67354':'#41685c', top=desert?'#df9f70':'#789681';
 item(x,y+.25*s,z,()=>{bioShape(x,y,z,[[0,0,0,.67*s,.57*s],[-.05*s,.32*s,.02*s,.55*s,.51*s],[-.11*s,.49*s,.04*s,.32*s,.29*s]],base,6);
  bioPatch(bioRing(x-.11*s,z+.04*s,.32*s,.29*s,6,.15),top,y+.49*s+.002);
  if(desert&&s>.9)line([[x-.12*s,y+.18*s,z+.54*s],[x+.31*s,y+.15*s,z+.47*s],[x+.56*s,y+.21*s,z+.19*s]],'#f1b58a',.035);
 });
}
function bioPalm(x,z,s,desert,baseY=0){
 const h=2.15*s,tx=x+.32*s,tz=z-.1*s;
 bioShade(x,z,.80*s,.48*s,'#24473629');
 item(x,baseY+h*.4,z,()=>{
   bioShape(x,baseY,z,[[0,0,0,.17*s,.16*s],[.08*s,h*.32,-.05*s,.14*s,.12*s],[.21*s,h*.7,-.08*s,.105*s,.1*s],[.32*s,h,-.1*s,.086*s,.08*s]],desert?'#a8784f':'#926c48',7);
   for(let j=1;j<5;j++){let t=j/6;line([[x+.30*s*t-.07*s,baseY+h*t,z-.09*s*t+.1*s],[x+.30*s*t+.105*s,baseY+h*t+.042*s,z-.09*s*t+.06*s]],'#e3b57d',.026*s);}
   const shades=desert?['#4c927b','#6c9f79','#438778','#86ad75']:['#38775c','#43864f','#70a461','#4c8f73'];
   for(let j=0;j<9;j++){let a=j*2.4+x*.15;let len=(1.03+j%3*.15)*s;bioLeaf(tx,baseY+h,tz,Math.cos(a)*len,Math.sin(a)*len,.32*s,-(.3+j%2*.34)*s,.20*s,shades[j%4],s>.7)}
 });
}
function bioFern(x,z,s,seed){
 item(x,.17*s,z,()=>{for(let j=0;j<7;j++){let a=j*2.4+seed;bioLeaf(x,.025,z,Math.cos(a)*s*.63,Math.sin(a)*s*.63,s*.24,s*(.08+j%3*.09),s*.13,['#498d60','#6aa05b','#3e8567'][j%3])}});
}
function bioLily(x,z,s,flower=false){
 const verts=[];for(let i=0;i<=11;i++){let a=i/11*5.7+.3;verts.push({x:x+Math.cos(a)*s,z:z+Math.sin(a)*s*.71});}
 verts.push({x,z});bioPatch(verts,'#7cab79',-.47);if(flower)bioFlower(x-.03,-.43,z+.03,.09,'#f6bac2');
}
function bioGround(desert){
 // Rocky, layered sides distinguish the sand mesa and the living riverbanks.
 for(const land of [bioField,bioYard]){
   slab(land,-.57,.35,desert?'#c78059':'#53775a',desert?'#ac6b50':'#445f4b');
   slab(land,-.22,.19,desert?'#f4c884':'#90b375',desert?'#e1a273':'#697e55');
   slab(land,-.033,.036,desert?(land===bioYard?'#eacc93':'#f2d499'):(land===bioYard?'#b9bd80':'#a3bc7d'),desert?'#ebbc82':'#89aa6c');
 }
 for(let i=0;i<36;i++){let x=-4.25+(i*3.39%8.5),z=-6.93+(i*1.731%5.24),s=.07+(i%5)*.045;
   if(desert){line([[x,.013,z],[x+s,.013,z-.03],[x+s*2,.013,z-.02]],i%2?'#cf9b684d':'#fff0c181',.018);}
   else{fleck(x,.016,z,s,i%2?'#b6cd8280':'#6d9d6866');}
 }
 // Foot-worn tracks lead to the harvest and curve back through the market.
 const track=desert?'#edd39d':'#babd83', edgeCol=desert?'#be9c6857':'#758e5966';
 bioPatch(bioPoly([[-.72,-1.38],[.66,-1.38],[.49,-2.26],[1.17,-3.58],[.62,-4.34],[.12,-4.18],[.50,-3.56],[-.33,-2.6],[-.61,-2.98],[-1.73,-3.31],[-2.15,-3.18],[-.93,-2.65]]),track);
 line([[-.65,.018,-1.59],[-.75,.018,-2.44],[-1.56,.018,-2.98]],edgeCol,.026);
 for(let j=0;j<8;j++){
   let z=ice.s+j*.26;
   if(desert){const p=bioRing(Math.sin(j*3)*.035,z,.94,.18,7,j*.13);slab(p,-.08,.09,j%2?'#ce9e71':'#dbac7d','#ab7759');}
   else{box(0,-.055,z+.08,1.8,.081,.224,j%3?'#ae8b5a':'#c3a06b');line([[-.62,.038,z+.03],[-.62,.036,z+.18]],'#695e48',.027);}
 }
 if(!desert){
   for(let s of [-1,1]){for(let j=0;j<3;j++){let z=ice.s+j*.95;
     cube(s*.86,0,z,.08,.54,.08,'#9b8659');if(j<2)item(s*.86,.31,z+.48,()=>line([[s*.86,.49,z],[s*.86,.34,z+.48],[s*.86,.49,z+.95]],'#695b43',.035));}}
   for(let i=0;i<18;i++){let side=i%2?1:-1;bioLily(side*(1.3+(i*1.46)%3.6),-.93+(i*.23)%1.01,.12+(i%3)*.08,i%6===0);}
 }else{
   const oasis=bioRing(-2.01,-.53,1.04,.41,14,.18);
   bioPatch(oasis,'#d7c08a',-.565);bioPatch(bioRing(-2.01,-.53,.91,.33,13,.18),'#70beb2',-.557);
   line([[-2.70,-.548,-.45],[-2.24,-.548,-.37],[-2.04,-.548,-.41]],'#d5f1c8',.027);
 }
}
function bioCactus(x,z,i,ready){
 const h=[1.03,1.4,1.25,1.59][i%4],tone=['#529676','#428e77','#63956d','#448d7b'][i%4];
 bioShade(x,z,.55,.31,'#956f4e3b');
 item(x,h*.35,z,()=>{
   const r=.21;
   bioShape(x,0,z,[[0,0,0,.17,.165],[0,.15,0,r,r],[0,h-.19,0,r,r],[0,h-.05,0,.15,.14],[0,h,0,.06,.06]],tone,9);
   for(let side of [-1,1]){
     const ah=h*(side<0?.46:.64),ax=side*(side<0?.35:.3),az=side*.035,reach=.38+(i%2)*.08;
     bioShape(x,0,z,[[side*.12,ah-.12,0,.12,.105],[ax-.032*side,ah,az,.13,.115],[ax,ah+.08,az,.12,.117],[ax,ah+reach-.06,az,.11,.105],[ax,ah+reach,az,.06,.055]],tone,7);
   }
   for(let q=0;q<3;q++){let a=.45+q*.7;line([[x+Math.cos(a)*r,.13,z+Math.sin(a)*r],[x+Math.cos(a)*r,h-.17,z+Math.sin(a)*r],[x+Math.cos(a)*.14,h-.06,z+Math.sin(a)*.14]],'#a1c492',.018);
     for(let j=0;j<3;j++)dot(x+Math.cos(a)*r,.23+j*.20+(q%2)*.09,z+Math.sin(a)*r,.018,.018,'#e1d4a0');}
   if(ready){bioFlower(x,h+.013,z,.115,'#e88c83');let y=h*.43+.35;bioFlower(x-.34,y,z-.03,.082,'#f5bb85');
     dot(x+.08,h*.54,z+.20,.055,.084,'#6ad5cb');dot(x+.062,h*.56,z+.22,.014,.026,'#eaffee');}
   else{dot(x+.08,h*.54,z+.20,.04,.031,'#bb956e');}
 });
}
function bioOrchid(x,z,i,ready){
 const h=1.10+(i%3)*.10;
 bioShade(x,z,.55,.42,'#42674035');
 item(x,h*.37,z,()=>{
   for(let j=0;j<7;j++){const a=j*2.39+i;bioLeaf(x,.035,z,Math.cos(a)*.62,Math.sin(a)*.55,.18,.09+j%3*.08,.14,['#397d59','#588d59','#429366'][j%3],j%3===0);}
   for(let j=0;j<2;j++){const side=j?1:-1,head=x+side*.25,y=h*(j?.90:1);
    line([[x,.06,z],[x+side*.07,y*.52,z-.035],[x+side*.14,y*.94,z],[head,y,z+.03]],'#66824d',.045);
    for(let n=0;n<3;n++){let px=head+side*n*.12,py=y-n*.073,pz=z+.02+n*.033;
     line([[head,y,z+.02],[px,py,pz]],'#769354',.025);
     if(ready){for(let q=0;q<5;q++){let a=q*1.257-.25;dot(px+Math.cos(a)*.077,py+Math.sin(a)*.071,pz,.070,.056,q%2?'#f7ca61':'#ffdf84');}
      dot(px,py,pz+.03,.045,.047,'#bf814b');dot(px-.011,py+.012,pz+.04,.02,.018,'#fff0a8');}
     else dot(px,py,pz,.055,.077,'#acb077');
    }
   }
 });
}
function bioVine(x,z,i,stage){
 const s=.80+(i%3)*.10,h=(1.3+i%2*.18)*s;
 bioShade(x,z,.61*s,.38*s,'#42674035');
 item(x,h*.4,z,()=>{
   for(let sign of [-1,1])line([[x+sign*.40*s,0,z+.045],[x+sign*.32*s,h,z-.04]],'#866c48',.066*s);
   line([[x-.48*s,h-.09,z-.04],[x+.47*s,h-.09,z-.04]],'#d4ae71',.068*s);
   const stem=[];for(let j=0;j<11;j++){let u=j/10;stem.push([x+(u-.5)*.68*s+.12*Math.sin(u*11),u*h,z+Math.cos(u*11)*.1]);}
   line(stem,'#547443',.05*s);
   for(let q=0;q<9;q++){let a=q*2.4+i*.5,t=.36+.64*(q%4)/3;bioLeaf(x+(t-.5)*.58*s,t*h,z,Math.cos(a)*.51*s,Math.sin(a)*.41*s,.13*s,.08*s,.16*s,['#448958','#69a15b','#82a95e'][q%3]);}
   for(let j=0;j<3;j++){let fx=x+(j-1)*.25*s,fz=z+.16+Math.sin(j)*.09,fy=h-.22-(j%2)*.30;
     if(stage!=='flower'){line([[fx-.05,fy+.18,fz],[fx,fy+.06,fz]],'#657b43',.032);
       bioShape(fx,fy-.17,fz,[[0,0,0,.04,.04],[0,.07,0,.103,.097],[0,.19,0,.12,.113],[0,.25,0,.06,.05]],stage==='ripening'?'#9ba574':j%2?'#966398':'#9e719f',7);
       dot(fx-.022,fy+.005,fz+.09,.018,.029,'#e1c4cb');}
     else bioFlower(fx,fy+.12,fz,.065,'#f1ccc1');}
 });
}
function bioRug(x,z,w,d,desert){
 const c=desert?'#bf755c':'#6e966b',edge=desert?'#f9d79c':'#d7ce88';
 bioPatch(bioPoly([[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]),c,.021);
 for(let sign of [-1,1])line([[x-w*.46,.025,z+sign*d*.39],[x+w*.46,.025,z+sign*d*.39]],edge,.026);
 for(let j=-1;j<2;j++)fleck(x+j*w*.24,.027,z,.09,edge);
}
function bioJar(x,y,z,s,jungle=false){
 const c=jungle?'#be915f':'#cc865d';
 bioShape(x,y,z,[[0,0,0,.15*s,.15*s],[0,.10*s,0,.25*s,.23*s],[0,.29*s,0,.27*s,.25*s],[0,.43*s,0,.14*s,.13*s],[0,.51*s,0,.15*s,.14*s]],c,9);
 cyl(x,y+.5*s,z,.17*s,.16*s,.045*s,c,8);bioPatch(bioRing(x,z,.119*s,.115*s,8),'#675849',y+.548*s);
}
function bioDesertHouse(){
 const x=-3.48,z=2.54;
 bioShade(x,z,1.37,.96,'#956c4d48');
 item(x,.71,z,()=>{
  box(x,0,z,2.08,1.24,1.58,'#efa97b');box(x,1.19,z,2.20,.12,1.7,'#f5ca91');
  for(let xx of [-.91,.91])for(let zz of [-.65,.65])box(x+xx,1.29,z+zz,.21,.23,.21,'#e7ae80');
  box(x,1.30,z-.12,1.41,.10,1.1,'#e2af7e');
  bioShape(x,1.40,z-.12,[[0,0,0,.66,.48],[0,.16,0,.62,.44],[0,.38,0,.47,.35],[0,.51,0,.27,.20],[0,.57,0,.07,.07]],'#56a8a4',12);
  cyl(x,1.95,z-.12,.053,.05,.16,'#ba854c');dot(x,2.16,z-.12,.071,.075,'#e8bb67');
  let dx=x-.45,f=z+.802;
  face([[dx-.26,.03,f],[dx+.26,.03,f],[dx+.26,.64,f],[dx+.18,.79,f],[dx,.87,f],[dx-.18,.79,f],[dx-.26,.64,f]],'#6c584e');
  box(dx,.02,f+.035,.40,.61,.045,'#448e8d');for(let j=0;j<3;j++)line([[dx-.14+j*.13,.09,f+.064],[dx-.14+j*.13,.59,f+.064]],'#397c78',.016);
  box(x+.47,.50,f+.025,.59,.42,.045,'#f6d79e');box(x+.47,.56,f+.055,.45,.28,.036,'#538388');box(x+.47,.56,f+.08,.044,.28,.02,'#cd9c70');
  for(let j=0;j<4;j++)box(x-.87+j*.56,1.01,f+.08,.10,.10,.16,'#986f54');
  bioJar(x+.85,.01,f+.13,.73);
 });
}
function bioJungleHouse(){
 const x=-3.48,z=2.54;
 bioShade(x,z,1.39,1,'#365b4348');
 item(x,.72,z,()=>{for(let xx of [-.79,.79])for(let zz of [-.59,.59])cyl(x+xx,0,z+zz,.075,.075,.34,'#987850',6);
  box(x,.26,z,2.13,.14,1.61,'#bf985f');box(x,.39,z,1.95,.90,1.43,'#ba9b64');
  for(let j=0;j<11;j++)box(x-.9+j*.178,.4,z+.72,.043,.86,.036,'#d7b477');
  box(x-.43,.39,z+.75,.44,.71,.036,'#4c715a');box(x+.43,.68,z+.75,.45,.32,.034,'#426652');
  for(let j=-1;j<2;j++)box(x+.43+j*.13,.67,z+.78,.032,.34,.034,'#d1ac6d');
  for(let side of [-1,1])for(let j=0;j<10;j++){let xx=x-1.10+j*.228,cz=z+side*.96;
    const c=['#638c57','#7da05e','#68945c','#93ad67'][j%4];
    face([[xx,1.98,z],[xx+.242,1.98,z],[xx+.265,1.26,cz],[xx+.13,1.16,cz+side*.035],[xx-.025,1.28,cz]],side===1?c:color(c,.82));
    line([[xx+.12,1.9,z+side*.08],[xx+.115,1.27,cz]],'#a1b47295',.016);
  }
  line([[x-1.18,1.98,z],[x+1.18,1.98,z]],'#937c50',.088);
  for(let j=0;j<4;j++){let xx=x-.83+j*.56;line([[xx,1.29,z+.92],[xx-.03,1.06,z+.94]],'#467453',.035);bioLeaf(xx-.02,1.11,z+.94,.17,.12,.03,-.15,.077,'#67935d');}
  bioJar(x+.82,.02,z+.84,.74,true);
 });
}
function bioProcessor(desert){
 const x=-1.52,z=2.53;
 bioShade(x,z,.80,.62,desert?'#946c4c49':'#45634249');
 item(x,.5,z,()=>{
  box(x,.01,z,1.20,.14,1.03,desert?'#bf9169':'#92744e');box(x,.16,z,.99,.42,.85,desert?'#4f888b':'#668d69');
  for(let side of [-1,1])box(x+side*.42,.18,z+.44,.06,.36,.06,'#d2ad71');
  cyl(x,.57,z,.46,.39,.09,'#c89459',10);
  bioShape(x,.66,z,[[0,0,0,.4,.34],[0,.19,0,.42,.36],[0,.36,0,.32,.29],[0,.44,0,.15,.14]],desert?'#7ec1bf':'#df9663',10);
  cyl(x,1.08,z,.13,.12,.075,'#b78356');
  if(desert){
    line([[x,1.15,z],[x,1.27,z],[x+.28,1.32,z],[x+.56,1.10,z+.19],[x+.56,.69,z+.38]],'#b77e4f',.075);
    if(g.fields.desert.batch>0)dot(x+.56,.65-Math.abs(Math.sin(time*4.8))*.29,z+.38,.035,.052,'#92d7d0');
    dot(x-.14,.93,z+.26,.073,.039,'#eaf6d1');
  }else{
    const lift=g.fields.jungle.batch>0?.11*Math.sin(time*6):0;
    line([[x,1.15,z],[x,1.42+lift,z],[x+.27,1.42+lift,z]],'#906e48',.065);
    cyl(x+.25,1.4+lift,z,.075,.07,.14,'#dcac67',7);
    bioLeaf(x-.08,1.06,z-.03,-.22,.03,.08,.22,.07,'#6e9b65');
  }
  const front=z+.436;
  dot(x,.38,front,.101,.10,'#edd5a1');line([[x,.38,front+.02],[x+.04,.43,front+.02]],'#486461',.023);
 });
}
function bioMarket(desert){
 const x=3.45,z=3.15;
 bioShade(x,z,1.16,.71,desert?'#95684942':'#3c614847');
 item(x,.69,z,()=>{
  box(x,.015,z,1.80,.62,.77,desert?'#b57b5f':'#8c9261');
  for(let i=0;i<8;i++)box(x-.80+i*.222,.08,z+.39,.035,.45,.025,desert?'#e2ae74':'#bcb17a');
  box(x,.63,z,1.97,.10,.92,'#cda46b');
  for(let side of [-1,1]){box(x+side*.88,.72,z,.075,1.04,.075,desert?'#926c4f':'#b39a68');}
  if(desert){
   for(let i=0;i<8;i++){const xx=x-1.04+i*.26,col=i%2?'#488c8b':'#f8deb0',width=.265;
    face([[xx,1.75,z-.59],[xx+width,1.75,z-.59],[xx+width,1.63,z+.08],[xx,1.63,z+.08]],color(col,.97));
    face([[xx,1.63,z+.08],[xx+width,1.63,z+.08],[xx+width,1.57,z+.64],[xx,1.57,z+.64]],col);
    face([[xx,1.57,z+.64],[xx+width,1.57,z+.64],[xx+width*.50,1.43,z+.65]],color(col,.87));}
  }else{
   for(let j=0;j<9;j++){let xx=x-1.00+j*.24;
    face([[xx,1.82,z-.47],[xx+.25,1.82,z-.47],[xx+.25,1.58,z+.58],[xx+.11,1.45,z+.68],[xx-.025,1.56,z+.55]],['#628d58','#7a9e60','#60925e'][j%3]);
    line([[xx+.13,1.79,z-.39],[xx+.11,1.52,z+.59]],'#adbe7a',.014);}
  }
  for(let j=0;j<3;j++)biomeBottle(x-.64+.23*j,.74,z,desert?'desert':'jungle');
  bioJar(x+.68,.73,z,.50,!desert);
 });
}
function bioWildlife(desert){
 if(desert){
  // Kites riding a thermal above the far rim.
  for(let j=0;j<2;j++){let a=time*.18+j*2.6,x=-5.0+Math.cos(a)*.76,z=-6.15+Math.sin(a)*.48,y=1.88+j*.22;
   item(x,y,z,()=>line([[x-.23,y+.075,z],[x-.10,y+.1,z+.01],[x,y,z],[x+.12,y+.09,z-.03],[x+.25,y+.05,z-.09]],'#6c7464',.025));}
 }else{
  for(let j=0;j<3;j++){let a=time*(.71+j*.08)+j*2.6,x=-2+j*1.9+Math.cos(a)*.45,z=-5.65+Math.sin(a)*.33,y=.95+Math.sin(a*1.9)*.13;
   item(x,y,z,()=>{let lift=.09+Math.sin(time*8+j)*.071;
    face([[x,y,z],[x-.13,y+lift,z-.02],[x-.13,y+lift,z+.11],[x,y+.015,z+.04]],'#f3c778');
    face([[x,y,z],[x+.11,y+lift*.84,z-.06],[x+.15,y+lift*.8,z+.04],[x,y+.018,z+.04]],'#ec9779');});}
 }
}
function biomeScene(){
 const desert=g.world==='desert';
 bioBackdrop(desert);
 if(desert){bioMesa(-7.3,-4.8,1.05);bioMesa(1.7,-9.6,1.34);}
 if(!desert){for(let i=0;i<17;i++){let x=(i%2?1:-1)*(5.7+(i*1.71)%5),z=-7+(i*2.81)%15;bioLily(x,z,.16+(i%4)*.11,i%4===0);}}
 bioGround(desert);
 bioRug(intake.x,intake.z,1.11,.7,desert);bioRug(outlet.x,outlet.z,1.1,.69,desert);bioRug(counter.x,counter.z,1.12,.76,desert);
 if(desert){
   bioRock(-4.33,-6.52,.98,true,0);bioRock(-3.65,-6.91,.66,true,1);
   bioPalm(-3.90,-6.78,1.10,true);bioPalm(3.84,-6.77,.84,true);
   bioRock(4.21,-6.79,.72,true,2);bioRock(4.39,-1.97,.51,true,3);
   bioRock(-4.65,5.86,.51,true,4);bioFern(-4.36,-1.84,.46,3);
   bioDesertHouse();
   item(4.45,.3,1.14,()=>{bioJar(4.45,0,1.14,1.08);bioJar(4.03,0,1.35,.76);});
 }else{
   bioPalm(-4.28,-6.71,1.20,false);bioPalm(-3.52,-6.99,.84,false);bioPalm(3.98,-6.58,1.00,false);
   bioFern(-4.17,-5.94,.97,.18);bioFern(4.15,-5.73,.79,.43);bioFern(4.35,-1.95,.7,2);bioFern(-4.28,-1.86,.67,1);
   bioRock(-4.44,-6.41,.85,false,1);bioRock(4.37,-6.7,.73,false,2);bioFern(-4.56,5.94,.66,0);bioFern(4.52,1.08,.68,0);
   bioJungleHouse();
 }
 bioLivingDetails(desert);bioProcessor(desert);bioMarket(desert);
 const field=g.fields[g.world];
 if(field.boost){
  const x=boostPad.x,z=boostPad.z;
  item(x,.37,z,()=>{
   if(desert){
    for(let i of [-1,1]){let xx=x+i*.27;
     cyl(xx,.05,z,.24,.21,.53,'#79b9b2',10);cone(xx,.58,z,.26,.23,'#d59654',10);line([[xx,.79,z],[xx,.92,z],[x,.97,z],[x,.78,z+.35]],'#a37142',.048)}
   }else{
    for(let j=0;j<4;j++)cyl(x,.08+j*.13,z,.30-j*.027,.26-j*.023,.14,'#dcac5b',10);
    cone(x,.6,z,.34,.19,'#977448',10);dot(x+.13,.32,z+.19,.07,.045,'#64452e')
   }
  });
 }
 resourceNodes.forEach((p,i)=>{
   const ready=(field.ready[i]||0)<=g.clock;
   const bloom=field.bloom?.[i]||0;
   if(desert){if(i===1)bioBunnyEar(p.x,p.z,ready);else if(i===2)bioBarrelCactus(p.x,p.z,ready);else bioCactus(p.x,p.z,i,ready);}
   else if(i%2===0)bioOrchid(p.x,p.z,i,ready);
   else bioVine(p.x,p.z,i,!bloom?'flower':bloom>g.clock?'ripening':'ripe');
   if(ready&&i%2===0){const f=Math.sin(time*1.9+i);if(f>.36)item(p.x,.65,p.z,()=>bioGlint(p.x+.29,.94+f*.08,p.z+.22,.065*f,'#fff4bc'));}
 });
 bioWildlife(desert);
}

// Long cast shadows, curved laminae and changes in soil colour give the two
// outposts their scale even when seen from high above on a small screen.
function bioCast(x,z,h,r,paint) {
  const end={x:x+h*.61,z:z+h*.31};
  bioPatch(bioPoly([[x-r,z+.07],[x+r*.5,z-r*.45],[end.x+r*.44,end.z-r*.31],[end.x+r*.30,end.z+r*.28],[end.x-r*.66,end.z+r*.38],[x-r*.54,z+r*.52]]),paint,.016);
}
function bioSoil(land,desert,yard){
  const vs=land.map(p=>proj(p.x,.006,p.z)),corners=yard?[[-5,0],[4.8,6]]:[[-4.8,-7.2],[4.6,-1.2]];
  const a=proj(corners[0][0],0,corners[0][1]),b=proj(corners[1][0],0,corners[1][1]);
  let light=ctx.createLinearGradient(a[0],a[1],b[0],b[1]);
  const colours=desert?(yard?['#f5d399','#efc991','#d9ac79']:['#f1cc86','#f9dc9e','#e7ba77']):
    (yard?['#96ae76','#b8c181','#88a572']:['#789d6c','#adc581','#92b27b']);
  light.addColorStop(0,colours[0]);light.addColorStop(.48,colours[1]);light.addColorStop(1,colours[2]);path(vs,light);
  let minZ=yard?.60:-6.94, dz=yard?5.7:5.35;
  for(let i=0;i<27;i++){
    const x=-4.44+(i*3.153%8.76),z=minZ+(i*1.717+i*i*.211)%dz,s=.21+(i%6)*.055;
    if(desert){
      const zz=z+.045;
      face([[x-s,.011,z],[x,.011,z-.10],[x+s*.91,.011,z-.08],[x+s*.41,.011,zz],[x-s*.64,.011,zz]],i%2?'#fff1c150':'#ca91552c');
      if(i%3===0)fleck(x+s*.65,.014,z+.08,.06,'#af875e80');
    }else{
      const tone=i%3?'#689a622f':'#e0d5875e';
      bioPatch(bioRing(x,z,s*1.15,s*.55,6,i),tone,.013);
      if(i%3===0)line([[x-.07,.014,z+.12],[x,.055,z],[x+.07,.018,z+.028]],'#749a5e',.022);
    }
  }
  // Sunlit top lip and exposed strata on the near faces.
  for(let i=0;i<land.length;i++){
    let p=land[i],q=land[(i+1)%land.length],dx=q.x-p.x,dz=q.z-p.z;
    if(dx*C-dz*S>0)continue;
    line([[p.x,-.075,p.z],[q.x,-.075,q.z]],desert?'#e7b079':'#6d8e60',.032);
    if(Math.hypot(dx,dz)>1.1){let u=.22+(i%3)*.10,v=u+.26;
      line([[p.x+dx*u,-.32,p.z+dz*u],[p.x+dx*v,-.30,p.z+dz*v]],desert?'#cf916f':'#689275',.033);}
  }
}
function bioCurvedLeaf(x,y,z,dx,dz,bend,rise,width,tone){
  const length=Math.hypot(dx,dz)||1,nx=-dz/length*width,nz=dx/length*width;
  function p(t,w,lift=0){return proj(x+t*dx+nx*w,y+rise*t+Math.sin(Math.PI*t)*bend+lift,z+dz*t+nz*w);}
  const a=p(0,0), b=p(1,0),m=p(.47,0,.03);
  for(const side of [-1,1]){
    let c1=p(.23,.94*side),c2=p(.57,side),c3=p(.68,0,.01),c4=p(.21,0,.01);
    ctx.beginPath();ctx.moveTo(...a);ctx.bezierCurveTo(...c1,...c2,...b);ctx.quadraticCurveTo(...c3,...m);ctx.quadraticCurveTo(...c4,...a);
    ctx.fillStyle=side<0?color(tone,.81):tone;ctx.fill();
  }
}
function bioBanyan(x,z,s,toucan=false){
  const trunk='#775f4d', top=2.1*s;
  item(x,top*.48,z,()=>{
    for(let i=0;i<4;i++){let a=.4+i*1.57,dx=Math.cos(a),dz=Math.sin(a);
      face([[x+dx*.74*s,0,z+dz*.74*s],[x-dz*.15*s,0,z+dx*.15*s],[x+.06*s,.88*s,z]],i%2?'#76674c':'#8b7250');}
    bioShape(x,0,z,[[0,0,0,.28*s,.24*s],[.09*s,.88*s,0,.17*s,.16*s],[.02*s,top,0,.12*s,.10*s]],trunk,7);
    for(let j=0;j<3;j++){let a=j*2.39+.22,ex=x+Math.cos(a)*.69*s,ez=z+Math.sin(a)*.69*s;
      line([[x+.06*s,1.12*s,z],[x+.04*s,1.43*s,z],[ex,1.88*s,ez]],'#80684a',.10*s);
      let h=(1.87+(j%2)*.22)*s;
      for(let q=0;q<7;q++){let angle=q*.898+j*.31, len=(.70+(q%3)*.12)*s;
        bioCurvedLeaf(ex,h,ez,Math.cos(angle)*len,Math.sin(angle)*len,.24*s,-.22*s,.25*s,['#3d795a','#518b55','#629b65','#417f61'][q%4]);}
      if(j!==1)line([[ex+.14*s,h,ez],[ex+.21*s,h-.59*s,ez-.03*s],[ex+.11*s,h-.89*s,ez+.01*s]],'#6b8d58',.024*s);
    }
    for(let q=0;q<8;q++){let a=q*.785+.21;
      bioCurvedLeaf(x,top+.18*s,z,Math.cos(a)*.99*s,Math.sin(a)*.99*s,.26*s,-.18*s,.25*s,['#70a663','#5f9a5c','#81ad66'][q%3]);}
    if(toucan){let bx=x+.55*s,bz=z+.51*s,by=1.27*s;line([[x+.08*s,by-.21*s,z],[bx,by-.1*s,bz],[bx+.32*s,by-.11*s,bz+.04*s]],'#725a44',.07*s);
      let nod=Math.sin(time*1.9)*.025*s;
      dot(bx,by+.02*s,bz,.14*s,.21*s,'#273f48');dot(bx+.03*s,by+.18*s+nod,bz,.12*s,.118*s,'#28464b');
      dot(bx+.085*s,by+.12*s+nod,bz+.01,.062*s,.074*s,'#efdb9d');
      face([[bx+.1*s,by+.22*s+nod,bz],[bx+.34*s,by+.21*s+nod,bz-.04],[bx+.4*s,by+.135*s+nod,bz],[bx+.16*s,by+.13*s+nod,bz+.04]],'#eaa44d');
      dot(bx+.08*s,by+.205*s+nod,bz+.02,.015*s,.016*s,'#f9d377');}
  });
}
function bioMesa(x,z,s){
 const p=bioRing(x,z,1.36*s,.78*s,7,.21);
 slab(p,-.64,.25*s,'#cf966e','#bc8465');
 const q=bioRing(x-.06*s,z+.05*s,1.12*s,.64*s,6,.22);
 slab(q,-.64+.24*s,.49*s,'#e1ab7f','#c78e6a');
 const t=bioRing(x+.17*s,z+.04*s,.74*s,.46*s,7,.22);
 slab(t,-.64+.73*s,.28*s,'#edc399','#d39e77');
}
function bioBasket(x,y,z,s,produce){
 bioShape(x,y,z,[[0,0,0,.18*s,.16*s],[0,.055*s,0,.235*s,.19*s],[0,.242*s,0,.27*s,.22*s]],'#b78b53',8);
 cyl(x,y+.096*s,z,.244*s,.197*s,.017*s,'#d7ad6c',8);
 cyl(x,y+.218*s,z,.282*s,.229*s,.05*s,'#d1a569',8);
 for(let j=0;j<7;j++){let a=j*2.39;dot(x+Math.cos(a)*.144*s,y+(.264+(j%3)*.013)*s,z+Math.sin(a)*.115*s,.065*s,.055*s,produce[j%produce.length]);}
}
function bioKilim(x,z,w,d){
 bioRug(x,z,w,d,true);
 const outline=[[x-w*.44,.027,z-d*.32],[x+w*.44,.027,z-d*.32],[x+w*.44,.027,z+d*.32],[x-w*.44,.027,z+d*.32],[x-w*.44,.027,z-d*.32]];
 line(outline,'#e6b983',.019);
 for(let j=0;j<3;j++){const xx=x+(j-1)*w*.24;
   face([[xx-w*.106,.032,z],[xx,.032,z-d*.28],[xx+w*.106,.032,z],[xx,.032,z+d*.28]],j%2?'#3c8685':'#e5bf7d');
   fleck(xx,.034,z,.061,'#885b4f');}
 for(let k=0;k<8;k++){let zz=z-d*.41+k*d*.116;line([[x-w*.5,.025,zz],[x-w*.54,.025,zz+.015]],'#ddbd8d',.02);}
}
function bioParasol(x,z,s){
 bioCast(x,z,1.8*s,.39*s,'#9b795837');
 item(x,.76*s,z,()=>{cyl(x,0,z,.075*s,.065*s,1.49*s,'#a6784d',7);
  const brim=bioRing(x,z,.81*s,.72*s,10,.21);
  const list=brim.map((p,i)=>({p,q:brim[(i+1)%10],i})).sort((a,b)=>(a.p.x+a.q.x-b.p.x-b.q.x)*S+(a.p.z+a.q.z-b.p.z-b.q.z)*C);
  for(let {p,q,i} of list){const co=i%2?'#ca7159':'#f2c57f';face([[x,1.71*s,z],[p.x,1.42*s,p.z],[q.x,1.42*s,q.z]],co);
   face([[p.x,1.42*s,p.z],[q.x,1.42*s,q.z],[(p.x+q.x)/2,1.33*s,(p.z+q.z)/2]],color(co,.88));}
  dot(x,1.74*s,z,.055*s,.045*s,'#d69d59');
 });
}
function bioBunnyEar(x,z,ready){
 const flesh='#629c77';
 bioShade(x,z,.56,.27,'#956f4e3b');
 item(x,.39,z,()=>{
  const pad=(xx,yy,zz,s,lean)=>{
   bioShape(xx,yy,zz,[[0,0,0,.105*s,.088*s],[lean*.25,.23*s,0,.27*s,.13*s],[lean*.65,.5*s,0,.26*s,.13*s],[lean,.68*s,0,.13*s,.09*s],[lean,.71*s,0,.05*s,.04*s]],flesh,8);
   for(let j=0;j<5;j++)dot(xx+lean*.49+Math.sin(j*3.2)*.145*s,yy+(.12+(j%3)*.14)*s,zz+.13*s,.019*s,.018*s,'#dfd596');
  };
  pad(x,.02,z,1,.04);pad(x+.11,.47,z+.01,.94,.29);pad(x-.10,.43,z+.04,.78,-.31);
  pad(x+.33,.91,z+.045,.53,.12);pad(x-.36,.85,z+.04,.44,-.15);
  if(ready){bioFlower(x+.43,1.29,z+.04,.095,'#e68c87');bioFlower(x-.52,1.13,z+.04,.086,'#f4b77a');dot(x+.08,.37,z+.13,.053,.08,'#7fd8cb');}
 });
}
function bioBarrelCactus(x,z,ready){
 bioShade(x,z,.59,.35,'#956f4e3b');
 item(x,.30,z,()=>{
  for(let q=0;q<3;q++){let xx=x+[.16,-.29,.34][q],zz=z+[-.08,.12,.19][q],s=[1,.60,.44][q],h=1.07*s,r=.40*s;
   bioShape(xx,0,zz,[[0,0,0,r*.64,r*.59],[0,h*.27,0,r,r*.91],[0,h*.69,0,r*.96,r*.90],[0,h*.89,0,r*.77,r*.73],[0,h,0,r*.34,r*.31]],['#598f68','#74a675','#5d9c75'][q],10);
   for(let j=0;j<5;j++){let a=.18+j*.59;
    line([[xx+Math.cos(a)*r*.72,.09*s,zz+Math.sin(a)*r*.68],[xx+Math.cos(a)*r,h*.31,zz+Math.sin(a)*r*.91],[xx+Math.cos(a)*r*.94,h*.70,zz+Math.sin(a)*r*.86],[xx+Math.cos(a)*r*.70,h*.90,zz+Math.sin(a)*r*.65]],'#aac48a',.017*s);}
   if(ready&&q<2)bioFlower(xx,h+.025,zz,.11*s,q?'#eea38a':'#eab15f');
  }
  if(ready)dot(x+.16,.5,z+.28,.048,.077,'#85dbd1');
 });
}
function bioDesertFountain(){
 const x=-4.5,z=4.23;bioShade(x,z,.49,.28,'#93734a3b');
 item(x,.37,z,()=>{
   cyl(x,0,z,.43,.37,.14,'#bf916e',9);bioPatch(bioRing(x,z,.35,.29,10),'#72bfb8',.148);
   box(x-.17,.13,z-.13,.26,.56,.24,'#cb9b72');box(x-.17,.66,z-.09,.35,.10,.37,'#e7bd86');
   line([[x-.13,.60,z+.03],[x-.03,.58,z+.16]],'#9a7652',.065);
   const p=(time*1.5)%1;line([[x-.03,.56,z+.16],[x+.04,.48,z+.23],[x+.06,.22,z+.24]],'#bde7d8',.03);
   dot(x+.06,.151,z+.23,p*.13+.02,.017,'#cef1d8');
 });
}
function bioLivingDetails(desert){
 if(desert){
   bioCast(-3.9,-6.78,2.4,.48,'#a487583d');bioCast(3.84,-6.77,1.7,.34,'#a487583d');
   bioCast(-3.55,2.5,1.4,.96,'#95715327');
   bioKilim(3.4,2.14,1.96,.97);bioKilim(-3.55,4.46,1.65,.63);
   bioParasol(4.14,1.43,.93);bioDesertFountain();
   item(3.64,.17,1.38,()=>{bioBasket(3.64,.015,1.38,1.06,['#e7b66b','#cc7e54','#e8a65b']);bioBasket(3.25,.018,1.64,.74,['#baa462','#d6ba72']);});
   for(let [x,z,r] of [[-4.1,-4.71,.51],[4.11,-4.75,.54],[-3.73,-2,.42]]){bioFern(x,z,r,1.7);bioRock(x+.34,z-.13,r*.42,true,2);}
   for(let j=0;j<3;j++){let x=-4.17+j*.18;fleck(x,.016,5.57+(j%2)*.27,.12,'#ba9366');}
 }else{
   bioCast(-3.8,-6.72,2.1,.60,'#4e725440');bioCast(3.98,-6.58,2,.52,'#4e725440');
   bioBanyan(-4.46,-5.7,.9,true);bioBanyan(4.46,-6.70,.96);bioBanyan(-5.84,1.35,.72);
   for(let j=0;j<6;j++){let x=[-4.42,-3.93,4.41,3.8,4.54,-4.53][j],z=[-4.55,-6.55,-4.92,-6.91,2.03,4.32][j];
    bioFern(x,z,.62+(j%3)*.16,j);if(j%2===0)item(x,.18,z,()=>{for(let n=0;n<3;n++)bioFlower(x+.12*n,.24+n*.042,z+.05*n,.082,n%2?'#f1b3a5':'#ed9982');});}
   item(4.1,.22,1.68,()=>{bioBasket(4.1,.015,1.68,1.24,['#a46fa1','#876290','#b27eac']);bioBasket(3.57,.015,1.86,.86,['#edbd65','#e6a454']);});
   // The river spills past the orchard's rocky bank.
   const lip=bioPoly([[3.84,-1.88],[4.33,-1.86],[4.22,-1.50],[4.03,-1.4],[3.72,-1.37]]);
   bioPatch(lip,'#7bb9a5',.022);
   for(let j=0;j<5;j++){const xx=3.73+j*.085;
    face([[xx,.022,-1.38],[xx+.094,.022,-1.397],[xx+.13,-.51,-1.15],[xx+.022,-.52,-1.13]],j%2?'#9aced0':'#81c3b9');
    let t=(time*1.35+j*.21)%1;line([[xx+.02+t*.02,-t*.36,-1.36+t*.15],[xx+.025+t*.02,-t*.36-.08,-1.32+t*.15]],'#e4edcc',.023);}
   bioPatch(bioRing(3.98,-1.15,.42,.12,9),'#afe1c4',-.49);
 }
}
