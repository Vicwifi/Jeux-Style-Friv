const canvas=$('sea'),ctx=canvas.getContext('2d',{alpha:false}),C=.88,S=Math.sqrt(1-C*C),H=.57,V=Math.sqrt(1-H*H);
let W=1,T=1,D=1,scale=45,camX=0,camZ=-.25,originY=0,time=0,frameList=[],groundList=[],markers=[];
const proj=(x,y,z)=>[(x-camX)*C*scale-(z-camZ)*S*scale+W*.5,((x-camX)*S*H+(z-camZ)*C*H-y*V)*scale+originY];
function worldAt(px,py){let xx=(px-W*.5)/scale,zz=(py-originY)/(scale*H);return {x:camX+C*xx+S*zz,z:camZ-S*xx+C*zz}}
function resize(){let r=canvas.getBoundingClientRect();W=r.width;T=r.height;D=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(W*D);canvas.height=Math.round(T*D);ctx.setTransform(D,0,0,D,0,0);ctx.lineJoin='round';ctx.lineCap='round'}
const obs=new ResizeObserver(resize);obs.observe(canvas);
function path(pts,fill,stroke,width=1){if(!pts.length)return;ctx.beginPath();ctx.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
function color(hex,v){let a=parseInt(hex.slice(1),16);return 'rgb('+[a>>16,(a>>8)&255,a&255].map(n=>Math.round(clamp(n*v,0,255))).join(',')+')'}
function face(v,f,stroke=null,w=1){path(v.map(q=>proj(...q)),f,stroke,w)}
function line(v,col,w){face(v,null,col,w*scale)}
function dot(x,y,z,rx,ry,c){let p=proj(x,y,z);ctx.beginPath();ctx.ellipse(p[0],p[1],Math.max(.3,rx*scale),Math.max(.3,ry*scale),0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
function item(x,y,z,fn,bias=0){frameList.push({d:x*S+z*C+y*.44+bias,fn})}
function shadow(x,z,rx,rz){groundList.push(()=>dot(x+.08,.008,z+.08,rx,rz,'#154b552b'))}
function box(x,y,z,w,h,d,c,top=null){let a=x-w/2,b=x+w/2,l=z-d/2,r=z+d/2,t=y+h;face([[b,y,l],[b,y,r],[b,t,r],[b,t,l]],color(c,.70));face([[a,y,r],[b,y,r],[b,t,r],[a,t,r]],color(c,.86));face([[a,t,l],[b,t,l],[b,t,r],[a,t,r]],top||c)}
function cube(x,y,z,w,h,d,c,top){item(x,y+h/2,z,()=>box(x,y,z,w,h,d,c,top))}
function slab(poly,y,h,c,side){let v=poly.map(p=>[p.x,y+h,p.z]);let sides=poly.map((p,i)=>{let b=poly[(i+1)%poly.length];return {p,b,d:(p.x+b.x)*S+(p.z+b.z)*C}}).sort((a,b)=>a.d-b.d);for(let {p,b} of sides){face([[p.x,y,p.z],[b.x,y,b.z],[b.x,y+h,b.z],[p.x,y+h,p.z]],b.x>p.x?color(side,.9):side)}face(v,c)}
function cyl(x,y,z,rx,rz,h,c,n=8,rotation=0){let a=Array.from({length:n},(_,i)=>({x:x+Math.cos(i*Math.PI*2/n+rotation)*rx,z:z+Math.sin(i*Math.PI*2/n+rotation)*rz}));slab(a,y,h,c,colorHex(c,.85))}
function colorHex(c,f){return '#'+[1,3,5].map(i=>clamp(Math.round(parseInt(c.slice(i,i+2),16)*f),0,255).toString(16).padStart(2,'0')).join('')}
function cone(x,y,z,r,h,c,n=6,rot=0){let a=Array.from({length:n},(_,i)=>[x+Math.cos(i*6.283/n+rot)*r,y,z+Math.sin(i*6.283/n+rot)*r]);let fs=a.map((p,i)=>[p,a[(i+1)%n],[x,y+h,z]]).sort((a,b)=>(a[0][0]+a[1][0]-b[0][0]-b[1][0])*S+(a[0][2]+a[1][2]-b[0][2]-b[1][2])*C);fs.forEach((v,i)=>face(v,color(c,.77+.045*i)))}
function fleck(x,y,z,sz,c){face([[x-sz,y,z],[x,y,z-sz*.34],[x+sz,y,z],[x,y,z+sz*.34]],c)}
function pine(x,z,s=1,y=0){shadow(x,z,s*.53,s*.21);item(x,y+s*.5,z,()=>{box(x,y,z,.21*s,.6*s,.22*s,'#815f4c');for(let i=0;i<3;i++){let b=y+(.36+i*.46)*s,r=(.78-i*.18)*s;cone(x,b,z,r,.94*s,'#39847c',7,.3);cone(x,b+.14*s,z,r*.9,.84*s,'#e1f3e7',7,.3)}})}
function lantern(x,z,h=1.35){shadow(x,z,.26,.12);item(x,.6,z,()=>{cyl(x,0,z,.12,.12,.15,'#335a59');box(x,.12,z,.09,h-.12,.09,'#826449');cyl(x,h-.16,z,.19,.19,.09,'#21494b');cyl(x,h-.07,z,.13,.13,.3,'#ffca65',6);cone(x,h+.23,z,.23,.18,'#2d6264',6);dot(x,h+.08,z,.27,.25,'#ffc46022')})}
function packet(x,y,z,k){box(x,y,z,.33,.13,.24,'#f0d7a1');box(x,y+.13,z,.16,.012,.245,fishColors[k]);}
function littleFish(x,y,z,sz,a,c){let co=Math.cos(a),si=Math.sin(a),pt=(u,v,h=0)=>[x+(co*u-si*v)*sz,y+h*sz,z+(si*u+co*v)*sz];face([pt(-1.35,-.65),pt(-.63,0),pt(-1.35,.65)],c);face([pt(-.86,0),pt(-.25,-.54),pt(.64,-.42),pt(1,0),pt(.62,.42),pt(-.27,.53)],c);face([pt(-.7,0),pt(.97,0),pt(.56,.4),pt(-.27,.53)],color(c,.84));dot(...pt(.6,-.13,.03),sz*.08,sz*.08,'#173b4c')}
function water(){
 let grad=ctx.createLinearGradient(0,0,W,T);let stops=[['#b4dcd2','#76bbbf','#569da7'],['#b5d5dc','#7eb4cd','#588fa8'],['#acced0','#78adb8','#527f9a']][g.zone];grad.addColorStop(0,stops[0]);grad.addColorStop(.58,stops[1]);grad.addColorStop(1,stops[2]);ctx.fillStyle=grad;ctx.fillRect(0,0,W,T);
 for(let i=0;i<165;i++){let x=(i*17.37%39)-19,z=(i*i*2.7+i*11.23)%39-19,shift=Math.sin(time*.4+i)*.16;let p=proj(x+shift,-.51,z);if(p[0]<-50||p[0]>W+50||p[1]<0||p[1]>T)continue;let w=(.11+.18*(i%4))*scale;path([[p[0]-w,p[1]],[p[0],p[1]+1],[p[0]+w*.67,p[1]-.7]],null,i%4?'#d9f6e94d':'#3e91a050',1.5)}
 for(let j=0;j<14;j++){let a=j*2.39,x=Math.cos(a)*(8.4+j%3*2),z=Math.sin(a)*(9+j%4);let r=.38+(j%3)*.28;let poly=Array.from({length:6},(_,i)=>({x:x+Math.cos(i*1.047+.5)*r*(i%2?.9:1.2),z:z+Math.sin(i*1.047+.5)*r*.75}));slab(poly,-.52,.14+(j%3)*.05,'#e7f2e4','#92cbd1');if(j%3===0)cone(x,-.35,z,r*.48,r*.6,'#e1f3eb')}
}
const icePoly=[[-4.6,-6.8],[-4.2,-7.12],[-2.8,-7.17],[-1.2,-7.11],[.15,-7.22],[2.65,-7.12],[4.32,-7.15],[4.65,-6.8],[4.66,-4.75],[4.61,-2.62],[4.66,-1.69],[4.36,-1.39],[2.9,-1.43],[1.24,-1.37],[.23,-1.43],[-1.55,-1.37],[-2.12,-1.48],[-4.28,-1.4],[-4.67,-1.74],[-4.6,-4.32]].map(([x,z])=>({x,z}));
function surface(){
 let palette=['#d0ede8','#d0e6f4','#c4e3e3'];slab(icePoly,-.47,.47,palette[g.zone],'#81bcc8');
 for(let i=0;i<17;i++){let x=-4.25+(i*2.12)%8.5,z=-6.93+(i*1.63)%5.2;fleck(x,.003,z,.14+(i%3)*.09,'#f3fbef');if(i%3===0)line([[x,.004,z],[x+.28,.004,z-.19],[x+.43,.004,z-.16],[x+.64,.004,z-.42]],'#a1cbd2',.018)}
 for(let k=0;k<4;k++){let x=[-1.05,1.65,-2.45,2.75][k],z=[-2.62,-4.18,-5.75,-6.12][k];dot(x,0,z,.98,.46,'#86ccc957');dot(x,0,z,.81,.32,'#83c6c84d')}
 for(let f of fish){
 if(g.zone===2){let glow=.16+Math.sin(time*2+f.x)*.04;dot(f.x,.008,f.z,.47,.23,'rgba(255,235,132,'+glow+')');let lx=f.x+Math.cos(f.ang)*f.sz*1.25,lz=f.z+Math.sin(f.ang)*f.sz*1.25;line([[f.x,.03,f.z],[lx,.14,lz]],'#8f8d59',.022);dot(lx,.14,lz,.057,.055,'#fff2a1')}
 littleFish(f.x,.012,f.z,f.sz,f.ang,fishColors[g.zone])}
 if(g.zone===1)for(let j=0;j<7;j++){let x=-4+j*1.1,z=-4+(j%3)*.65+Math.sin(time*.6+j)*.14;line([[x,.015,z],[x+.23,.015,z-.12],[x+.48,.015,z-.1]],'#9fcbd1',.018)}
 for(let h of g.holes){ctx.globalAlpha=Math.min(1,h.t/2);face(h.poly.map(p=>[p.x,.02,p.z]),'#65aeb9','#e8fbef',2);ctx.globalAlpha=1}
 // Timber quay and its separate footbridge.
 let plank=['#d7ad79','#e0b986','#dcb480','#e6c18f'];box(0,-.52,3.47,9.95,.49,6.17,'#936d52');for(let j=0;j<23;j++){let z=.47+j*.269;box(0,-.035,z+.119,9.91,.039,.249,plank[j%4]);for(let b=0;b<3;b++){let x=-4.96+b*3.35+(j%2)*1.48;if(x<4.8)line([[x,.008,z],[x,.008,z+.23]],'#bb936b',.017)}}
 for(let j=0;j<9;j++){let z=ice.s+j*.231;box(0,-.07,z+.1,1.78,.09,.213,'#d4a976')}
 for(let side of [-1,1]){for(let j=0;j<3;j++){let z=ice.s+j*.9;cube(side*.9,0,z,.093,.43,.09,'#806650');if(j<2)item(side*.9,.3,z+.45,()=>line([[side*.9,.38,z],[side*.9,.25,z+.45],[side*.9,.38,z+.9]],'#876646',.035))}}
 for(let x of [-4.8,-2.8,.1,2.8,4.8]){box(x,-.63,6.54,.18,.74,.18,'#a37d59');box(x,.1,6.54,.21,.045,.21,'#f1d3a0')}
}
function cabin(){let x=-3.48,z=2.54;shadow(x,z,1.42,.51);
 item(x,.68,z,()=>{box(x,0,z,2.1,1.32,1.67,'#50827a');for(let k=0;k<10;k++){let xx=x-.95+k*.21;box(xx,.02,z+.84,.027,1.26,.025,'#46756e')}
 box(x-.46,.1,z+.85,.50,.92,.05,'#255257');box(x-.46,.63,z+.89,.32,.28,.045,'#ffcd72');box(x+.5,.43,z+.86,.57,.53,.06,'#efe0b3');box(x+.5,.49,z+.901,.43,.39,.025,'#ffc96b');box(x+.5,.48,z+.93,.036,.41,.035,'#996e47');box(x+.5,.68,z+.932,.45,.028,.03,'#996e47');
 let a=x-1.2,b=x+1.2,l=z-1.03,r=z+1.03,t=1.36;face([[b,t,l],[b,t,r],[b,2.03,z]],'#d4ae7c');face([[a,t,l],[b,t,l],[b,2.07,z],[a,2.07,z]],'#afcdc6');face([[a,2.07,z],[b,2.07,z],[b,t,r],[a,t,r]],'#f6f7e6');line([[a,t,r],[b,t,r]],'#bbccbe',.09);box(x-.60,1.78,z-.15,.27,.74,.27,'#a45e45');box(x-.60,2.45,z-.15,.35,.10,.35,'#dacbb8');for(let i=0;i<3;i++){let t=(time*.27+i/3)%1;dot(x-.60+t*.34,2.66+t*.92,z-.15,.10+t*.14,.11+t*.1,'rgba(250,248,226,'+(.34*(1-t))+')')}
 })
}
function factory(){let x=-1.52,z=2.52,working=g.queue.length>0,phase=working?Math.sin(time*(g.up.mill?15:9)):0;
 shadow(x,z,1,.4);item(x,.45,z,()=>{box(x,0,z,1.24,.15,1.18,'#546a63');box(x,.14,z,1.12,.58,1.07,g.up.mill?'#24696c':'#377c7e');box(x,.61,z,.98,.17,1.04,'#8eafa4');for(let i=-1;i<=1;i++)cyl(x+i*.27,.73,z,.115,.39,.08+phase*.025,'#d5c7a6',8);
 box(x,.24,z+.55,.69,.27,.06,'#153f48');for(let i=0;i<3;i++)box(x-.23+i*.23,.32,z+.60,.12,.08,.04,'#ed915b');cyl(x+.43,.77,z-.32,.07,.07,.21,working?'#ffbf44':'#e38a4a');if(working){let k=g.queue[0].kind,ratio=g.queue[0].t/(g.up.mill?.36:.78);box(x,.82,z-.42+.49*ratio,.55*(1-ratio)+.12,.27*(1-ratio)+.03,.4,'#c7e9dd');for(let j=0;j<3;j++){let a=(ratio+j/3)%1;dot(x+.48+a*.15,.74+a*(1-a)*.5,z+a*.28,.033,.031,'#edfbf1')}packet(x,.71-ratio*.32,z+.34+ratio*.37,k)}})
 for(let [p,col] of [[intake,'#498b8b'],[outlet,'#b4844e'],[counter,'#b87355']]){groundList.push(()=>{let {x,z}=p;face([[x-.53,.009,z-.34],[x+.53,.009,z-.34],[x+.53,.009,z+.34],[x-.53,.009,z+.34]],col,'#f9e3ac',1.4)})}
 for(let i=0;i<Math.min(sum(g.stock),9);i++){let k=i<g.stock[0]?0:i<g.stock[0]+g.stock[1]?1:2;item(outlet.x+.36,.05+i*.13,outlet.z,()=>packet(outlet.x+.36,i*.137,outlet.z,k))}
}
function market(){let x=3.48,z=3.16;shadow(x,z,1,.47);item(x,.64,z,()=>{box(x,.02,z,1.81,.61,.8,'#5b9081');box(x,.63,z,2,.11,1,'#e5bf86');for(let side of [-1,1])box(x+side*.84,.73,z,.075,.8,.075,'#8c654b');for(let i=0;i<7;i++){let xx=x-1+i*.29,co=i%2?'#f9eac5':'#e77854';face([[xx,1.67,z-.57],[xx+.29,1.67,z-.57],[xx+.29,1.47,z+.62],[xx,1.47,z+.62]],co);box(xx+.145,1.36,z+.61,.29,.11,.04,co)}for(let i=0;i<Math.min(5,sum(g.shelf));i++)packet(x-.65+.29*i,.74,z,0)})
 for(let j=0;j<3;j++){let shift=Math.min(1,(g.nextCustomer||0)/.85)*.45;artisanCharacter(3.43+j*.48+shift,4.12+j*.37,['#d38b44','#6686a4','#a47686'][(j+g.orders)%3],-1.7)}
}
function conveyor(){let x=.40,z=3.4;item(x,.22,z,()=>{box(x,0,z,3.38,.16,.52,'#4e726d');box(x,.16,z,3.44,.15,.55,'#244f56');for(let i=0;i<15;i++){let xx=x-1.7+((i*.23+time*.64)%3.4);box(xx,.31,z,.052,.025,.5,'#85a69a')}for(let b of g.transit)packet(x-1.55+b.t*3.1,.34,z,b.kind)})}
function emblem(x,y,z,txt,bg='#ffefd0',dark='#244347',size=11){markers.push({x,y,z,txt,bg,dark,size})}
function pad(u){if(u.zone>g.open)return;let bought=g.up[u.id],c=bought?'#648a77':'#a38362';groundList.push(()=>{box(u.x,.01,u.z,1.62,.043,.82,c);face([[u.x-.75,.057,u.z-.32],[u.x+.75,.057,u.z-.32],[u.x+.75,.057,u.z+.32],[u.x-.75,.057,u.z+.32]],null,'#f2dfb6',1)});
 if(bought&&u.id==='winch')item(u.x,.2,u.z,()=>{box(u.x,0,u.z,.75,.22,.46,'#457773');cyl(u.x,.22,u.z,.24,.21,.3,'#d18b53')});
 if(!bought)emblem(u.x,.12,u.z,u.label+' '+u.cost+'✦','#fff0d2','#694a36',10)}
function boat(x,z){item(x,0,z,()=>{let pts=[[-.42,-.75],[0,-1.23],[.42,-.75],[.40,.73],[.20,1],[-.2,1],[-.4,.74]].map(([a,b])=>({x:x+a,z:z+b}));slab(pts,-.48,.33,'#c59b72','#426d71');box(x,-.1,z,.61,.06,.20,'#795d46');box(x,-.1,z-.45,.62,.06,.16,'#795d46');line([[x-.56,-.1,z+.7],[x+.48,-.02,z-.4]],'#efe2b6',.06)})}
function landscape(){
 boat(5.52,2.1);pine(-4.05,-6.56,.86);pine(-3.31,-6.77,.57);pine(3.91,-6.72,.81);if(g.zone===1){boat(-5.65,-4.75);for(let j=0;j<3;j++){let x=5.5+j*.23,z=-2.7-j*1.75;item(x,0,z,()=>{cyl(x,-.45,z,.17,.17,.16,'#e9ad5e');cyl(x,-.29,z,.064,.064,.29,'#c85e42')})}}
 if(g.zone===2||g.won){for(let j=0;j<4;j++)lantern(-4+j*2.6,-6.95,1.1);for(let j=0;j<3;j++){let ax=-4+j*2.6;item(ax+1.3,1.2,-6.95,()=>{line([[ax,1.4,-6.95],[ax+1.3,1.13,-6.95],[ax+2.6,1.4,-6.95]],'#486866',.025);for(let n=1;n<5;n++){let x=ax+n*.52,y=1.4-Math.sin(n*Math.PI/5)*.24;dot(x,y-.07,-6.95,.072,.10,['#ffd17f','#eb9070','#a2e3bf'][n%3])}})}}
 for(let [x,z,h] of [[-.99,-1.64,1.03],[1.05,.72,1.25],[-4.56,4.08,1.55],[4.61,1.03,1.85]])lantern(x,z,h);
 cabin();factory();market();if(g.up.belt)conveyor();upgrades.forEach(pad);
 for(let [x,z] of [[-4.58,1.14],[4.28,1.37],[4.38,1.89]]){item(x,.25,z,()=>{box(x,0,z,.44,.44,.44,'#be9064');box(x,.16,z+.222,.44,.045,.024,'#8f694c');box(x,.45,z,.07,.02,.44,'#e1c194')})}
 let wag={x:g.player.x-Math.cos(heading)*.5,z:g.player.z-Math.sin(heading)*.5},bag=sum(g.bag);if(g.up.cart||bag){shadow(wag.x,wag.z,.3,.13);item(wag.x,.15+Math.min(bag,8)*.04,wag.z,()=>{box(wag.x,.08,wag.z,.43,.13,.36,'#ae805e');for(let n=0;n<Math.min(8,bag);n++)packet(wag.x,.22+n*.10,wag.z,nextKind(g.bag));cyl(wag.x,.03,wag.z+.13,.11,.08,.09,'#385457')})}
 if(cut){line(cut.path.map(p=>[p.x,.025,p.z]),'#74e6d9',.115);line(cut.path.map(p=>[p.x,.036,p.z]),'#fff7cf',.043)}
 if(g.tow){let b=g.tow;let shape=b.shape.map(p=>({x:b.x+p.x,z:b.z+p.z}));item(b.x,.16,b.z,()=>{slab(shape,.02,.25,'#b7e5df','#73afb9');littleFish(b.x,.28,b.z,.26,.6,fishColors[b.kind]);line([[b.x,.26,b.z],[g.player.x,.3,g.player.z]],'#876845',.047)})}
 artisanCharacter(g.player.x,g.player.z,'#327c80',heading,true,playerMoving?Math.sin(walk):0);
 if(!g.phase&&!cut)emblem(-1.05,.26,-3.30,'Banc de nacres','#244c56','#fff4d8',11);
 emblem(intake.x,.12,intake.z,'⚓ Réception','#25555b','#fff5d5',10);
 if(!g.up.belt&&(g.phase===2||sum(g.stock)))emblem(outlet.x,.17,outlet.z,'Sortie','#ffdfab','#513e32',10);
 emblem(3.55,1.14,4.23,'▤ × '+(g.request-g.service),'#fff3d3','#594332',11)
}
function render(dt){let mobile=W<=650,zoom=mobile?(mode==='menu'?.88:1.46):1.03,base=Math.min(W/(mobile?13.4:15.8),(T-(mobile?85:35))/(mobile?10.7:10.1));let targetScale=base*zoom*(cut?1.07:1);scale+=(targetScale-scale)*(1-Math.exp(-dt*5));let follow=mode==='menu'?0:(mobile?.79:.39);let tx=g.player.x*follow,tz=-.35*(1-follow)+g.player.z*follow;camX+=(tx-camX)*(1-Math.exp(-dt*3));camZ+=(tz-camZ)*(1-Math.exp(-dt*3));originY=T*(mobile?.55:.51);
 frameList=[];groundList=[];markers=[];if(isIce()){water();surface();polarDetails();landscape()}else{biomeScene();fieldActors()}groundList.unshift(trailArt);harvestArt();groundFocus();groundList.forEach(f=>f());frameList.sort((a,b)=>a.d-b.d).forEach(o=>o.fn());
 for(let m of markers){let [x,y]=proj(m.x,m.y,m.z);let [hx,hy]=proj(g.player.x,0,g.player.z);if(Math.abs(x-hx)<51&&y<hy+8&&y>hy-scale*1.6)y=hy+15;let size=clamp(scale*.19,m.size-1,m.size+2);ctx.font='700 '+size+'px system-ui';let w=ctx.measureText(m.txt).width+11;ctx.fillStyle=m.bg;ctx.beginPath();ctx.roundRect(x-w/2,y-9,w,17,5);ctx.fill();ctx.fillStyle=m.dark;ctx.textAlign='center';ctx.fillText(m.txt,x,y+3)}
 for(let p of glimmers){let spread=p.t*.64;dot(p.x+Math.cos(p.a)*spread,.4+p.vy*p.t-p.t*p.t*.3,p.z+Math.sin(p.a)*spread,.04*(1-p.t),.06*(1-p.t),p.shade)}
 for(let e of events){let [x,y]=proj(e.x,1.2+(1.3-e.t)*.55,e.z);ctx.font='bold 15px system-ui';ctx.textAlign='center';ctx.strokeStyle='#234d51';ctx.lineWidth=3;ctx.strokeText(e.text,x,y);ctx.fillStyle=e.color;ctx.fillText(e.text,x,y)}
}
