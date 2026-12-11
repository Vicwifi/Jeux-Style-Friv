let tracks=[],strideTimer=0,nextAmbience=4,transfers=[];
function clearAmbience(){tracks=[];transfers=[];strideTimer=0;nextAmbience=4}
function transferFrom(node,kind,n=4){for(let j=0;j<n;j++)transfers.push({from:copy(node),to:copy(g.player),kind,t:-j*.085})}
function livingWorld(dt){
 nextAmbience-=dt;
 if(nextAmbience<=0){
  nextAmbience=isIce()?13:g.world==='desert'?10:7.5;
  if(g.world==='jungle')wildCall(1180,1660,.13);else if(g.world==='desert')wildCall(620,520,.17);else wildCall(870,710,.18)
 }
 for(let a of transfers)a.t+=dt;
 transfers=transfers.filter(a=>a.t<.62);
 for(let t of tracks)t.life-=dt;
 tracks=tracks.filter(t=>t.life>0);
 if(!playerMoving)return;
 strideTimer+=dt;if(strideTimer<.21)return;strideTimer=0;
 let side=Math.sin(walk)>0?.095:-.095;
 tracks.push({x:g.player.x-Math.cos(heading)*.17-Math.sin(heading)*side,z:g.player.z-Math.sin(heading)*.17+Math.cos(heading)*side,life:1.75})
}
function wildCall(start,end,duration){if(!audio||!g.volume||audio.state!=='running')return;
 let o=audio.createOscillator(),v=audio.createGain(),now=audio.currentTime;
 o.type='sine';o.frequency.setValueAtTime(start,now);o.frequency.exponentialRampToValueAtTime(end,now+duration);
 v.gain.setValueAtTime(.0001,now);v.gain.exponentialRampToValueAtTime(Math.max(.0002,g.volume*.022),now+.035);v.gain.exponentialRampToValueAtTime(.0001,now+duration);
 o.connect(v);v.connect(audio.destination);o.start(now);o.stop(now+duration+.01)
}
function trailArt(){
 for(let t of tracks){let a=t.life/1.75;
 dot(t.x,.012,t.z,.064,.03,isIce()?'rgba(75,126,139,'+(a*.28)+')':'rgba(110,75,42,'+(a*.28)+')')}
}
function harvestArt(){
 if(!isIce()&&tapMeter){
  let n=resourceNodes[tapMeter.i],x=n.x+.30,z=n.z+.18;
  item(x,.48,z,()=>{let px=n.x+.16,pz=n.z+.11;
   line([[px,.87,pz],[x,.87,z],[x,.72,z]],'#bf864c',.064);
   cyl(x,.02,z,.18,.18,.16,'#ba7455',10);cyl(x,.18,z,.14,.14,.19,'#d69970',10);
   cyl(x,.37,z,.09,.09,.07,'#458786',10);
   for(let j=0;j<3;j++){let t=(time*(1.1+pressure()*.92)+j/3)%1;
    dot(x,.71-t*.28,z,.028,.05,'#7bead4')}
  })
 }
 if(g.world==='jungle'){
  let f=F();
  for(let i of [1,3]){if(!f.bloom[i]||f.bloom[i]<g.clock-.65)continue;
   let p=resourceNodes[i],phase=time*4+i;
   item(p.x,1.15,p.z,()=>{let x=p.x+Math.cos(phase)*.34,z=p.z+Math.sin(phase)*.27,y=.9+Math.sin(phase*.6)*.19;
   dot(x,y+.045,z,.11,.08,'#f1e4bb9e');dot(x,y,z,.073,.04,'#c7922b');dot(x+.025,y,z,.018,.039,'#675135')})
  }
 }
 for(let a of transfers){if(a.t<0)continue;let t=a.t/.62,x=a.from.x+(a.to.x-a.from.x)*t,z=a.from.z+(a.to.z-a.from.z)*t,y=.65+Math.sin(t*Math.PI)*.5;
 item(x,y,z,()=>{const c=a.kind==='fruit'?'#9b497a':a.kind==='pollen'?'#f8cb4f':'#6dcfb8';dot(x,y,z,.10,.10,c);dot(x-.018,y+.033,z,.035,.023,'#fff2b0')})}
}
