function segmentClear(a,b){let n=Math.ceil(dist(a,b)/.12);for(let i=1;i<=n;i++){let t=i/n;if(!onMap({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}))return false}return true}
function destination(p){
 if(!onMap(p))return;let start=copy(g.player);if(segmentClear(start,p)){goal=[p];return}
 // Route around the workshop and through the footbridge using visible corners.
 let nodes=[start,p,{x:0,z:ice.s-.15},{x:0,z:dock.n+.15}];
 for(let r of solids)for(let x of [r.l-.13,r.r+.13])for(let z of [r.n-.13,r.s+.13])nodes.push({x,z});
 let costs=nodes.map(()=>Infinity),prev=nodes.map(()=>-1),seen=new Set();costs[0]=0;
 while(seen.size<nodes.length){let k=-1;for(let i=0;i<nodes.length;i++)if(!seen.has(i)&&isFinite(costs[i])&&(k<0||costs[i]<costs[k]))k=i;if(k<0)return;if(k===1)break;seen.add(k);
 for(let j=1;j<nodes.length;j++){let v=costs[k]+dist(nodes[k],nodes[j]);if(!seen.has(j)&&v<costs[j]&&segmentClear(nodes[k],nodes[j])){costs[j]=v;prev[j]=k}}}
 goal=[];for(let k=1;k>0;k=prev[k])goal.unshift(nodes[k])
}
document.querySelectorAll('.locate').forEach(b=>b.onclick=gotoHint);document.querySelectorAll('.world-card').forEach(card=>card.onclick=()=>selectWorld(card.dataset.id));$('atlasButton').onclick=openAtlas;document.querySelectorAll('.start').forEach(b=>b.onclick=begin);$('pause').onclick=()=>mode==='pause'?resume():showModal();$('action').onclick=act;
window.addEventListener('keydown',e=>{let k=e.key.toLowerCase();if([' ','arrowleft','arrowup','arrowright','arrowdown','e','escape'].includes(k)&&e.target.tagName!=='INPUT')e.preventDefault();if(e.repeat&&['e','escape'].includes(k))return;if(k==='escape'){if(mode==='atlas'){if(g.started)selectWorld(g.world);return}if(menuKind==='win'||menuKind==='fieldAward')return;mode==='pause'?resume():showModal();return}if(mode!=='play')return;if(k==='e'){act();return}keys.add(k)});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
function releaseStick(){stick=null;$('joystick').style.display='none'}
canvas.addEventListener('pointerdown',e=>{if(mode!=='play')return;const b=canvas.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;if(e.pointerType==='mouse'){clickPlace(x,y);return}if(stick)return;try{canvas.setPointerCapture(e.pointerId)}catch{}stick={id:e.pointerId,x,y,dx:0,dy:0,moved:false};let j=$('joystick');j.style.cssText='display:block;left:'+x+'px;top:'+y+'px';j.firstElementChild.style.transform='none'});
canvas.addEventListener('pointermove',e=>{if(!stick||stick.id!==e.pointerId)return;let b=canvas.getBoundingClientRect(),x=e.clientX-b.left-stick.x,y=e.clientY-b.top-stick.y,d=Math.hypot(x,y);if(d>5)stick.moved=true;stick.dx=x/Math.max(33,d);stick.dy=y/Math.max(33,d);$('joystick').firstElementChild.style.transform='translate('+stick.dx*25+'px,'+stick.dy*25+'px)'});
canvas.addEventListener('pointerup',e=>{if(!stick||stick.id!==e.pointerId)return;if(!stick.moved)clickPlace(stick.x,stick.y);releaseStick()});canvas.addEventListener('pointercancel',releaseStick);canvas.addEventListener('lostpointercapture',releaseStick);
function suspend(){if(mode==='play'){showModal();save()}}
window.addEventListener('blur',suspend);document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});window.addEventListener('pagehide',save);
schools();resize();sync();render(1);openAtlas();let previous=performance.now(),uiClock=0;
function frame(now){let dt=clamp((now-previous)/1000,.001,.05);previous=now;if(mode==='play'||mode==='menu'){time+=dt;tick(dt);render(dt)}uiClock+=dt;if(uiClock>.12){if(mode==='play')sync();uiClock=0}requestAnimationFrame(frame)}requestAnimationFrame(frame);
