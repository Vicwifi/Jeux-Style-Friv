// Polar landmarks sit just beyond the playable floe. Coordinates are shared with the sea and quay.
const polarLedgeOutline = [[-.95,-.16],[-.65,-.69],[.02,-.82],[.8,-.52],[1.02,.04],[.61,.62],[-.12,.78],[-.88,.45]];

function polarLedge(x,z,rx,rz,top) {
  const polygon=polarLedgeOutline.map(([a,b])=>({x:x+a*rx,z:z+b*rz}));
  dot(x+.09,-.52,z+.1,rx*1.11,rz*.57,'#26768b3d');
  slab(polygon,-.50,top+.5,'#e1f3eb','#78bbc8');
  face([[x-rx*.82,top+.004,z+rz*.42],[x-rx*.1,top+.004,z+rz*.69],[x+rx*.56,top+.004,z+rz*.55],[x,top+.005,z+rz*.42]],'#f7fbef');
}

function polarLanternTower(x,z) {
  item(x,.45,z,()=>{
    polarLedge(x,z,1.08,.87,-.08);
    dot(x+.09,-.07,z+.08,.69,.27,'#accac4');
    cyl(x,-.08,z,.59,.56,.14,'#678e92');
    cyl(x,.06,z,.48,.46,.54,'#ecddba');
    cyl(x,.60,z,.45,.43,.32,'#d46f50');
    cyl(x,.92,z,.42,.4,.47,'#faedcd');
    cyl(x,1.39,z,.40,.39,.29,'#c66349');
    cyl(x,1.68,z,.49,.47,.10,'#345b63');
    cyl(x,1.78,z,.31,.30,.42,'#ffb85a');
    for(let i=0;i<6;i++) {
      const a=i*Math.PI/3,dx=Math.cos(a)*.32,dz=Math.sin(a)*.32;
      line([[x+dx,1.78,z+dz],[x+dx,2.2,z+dz]],'#405d5f',.045);
    }
    cyl(x,2.16,z,.42,.4,.08,'#3f6c6d');
    cone(x,2.24,z,.48,.34,'#ca6a48',8,.2);
    line([[x,2.47,z],[x,2.86,z]],'#466569',.04);
    face([[x,2.84,z],[x+.42,2.78,z+.04],[x,2.69,z]],'#e69c56');
    // Narrow, inset windows give the beacon scale.
    box(x,.09,z+.43,.23,.43,.045,'#876651');
    box(x,.14,z+.46,.17,.33,.025,'#40646b');
    box(x+.13,1.06,z+.37,.12,.19,.04,'#386064');
    dot(x+.01,1.99,z+.29,.13,.14,'#ffedab');
    dot(x,2.01,z+.2,.43,.31,'#ffcd5e22');
  });
}

// A thin extrusion of the faceted ring leaves the central opening transparent.
function polarGlacierArch(x,z) {
  const outer=[[-1.42,0],[-1.38,.96],[-.88,1.85],[-.13,2.22],[.74,2.04],[1.3,1.29],[1.49,0]];
  const inner=[[-.78,0],[-.70,.57],[-.44,1.03],[-.02,1.31],[.40,1.22],[.66,.68],[.82,0]];
  const shades=['#84c7d7','#9ed8e2','#bde8e9','#d8f1e8','#abdcdf','#81b7ce'];
  item(x,.5,z,()=>{
    dot(x,-.51,z,1.66,.78,'#4597b066');
    let front=(p)=>[x+p[0],p[1]-.42,z+.38],back=(p)=>[x+p[0]-.08,p[1]-.42,z-.35];
    for(let i=0;i<outer.length-1;i++){
      const a=outer[i],b=outer[i+1],c=inner[i+1],d=inner[i];
      face([back(a),back(b),front(b),front(a)],i>1&&i<5?'#e1f4ef':'#8fcad6');
      face([back(c),back(d),front(d),front(c)],'#6fb2c9');
      face([front(a),front(b),front(c),front(d)],shades[i]);
      face([front(a),front(b),front(d)],i%2?'#ffffff1d':'#4c99ba20');
    }
    for(let i=0;i<3;i++){let p=inner[i+2];const q=front(p);face([[q[0]-.055,q[1],q[2]],[q[0]+.06,q[1],q[2]],[q[0]-.018,q[1]-.20-i*.04,q[2]]],'#d2f3ec')}
  });
}

function polarCrystal(x,z,y,r,h,lean,palette) {
  const base=[[x-r,y,z],[x-r*.28,y,z+r*.48],[x+r,y,z+.03],[x+r*.23,y,z-r*.45]];
  const lip=base.map(([a,b,c])=>[a+lean,b+h*.72,c-.025]);
  const apex=[x+lean*1.15,y+h,z-.04];
  for(let i of [2,3,0,1]){
    let j=(i+1)%4;
    face([base[i],base[j],lip[j],lip[i]],palette[i]);
    face([lip[i],lip[j],apex],palette[(i+2)%4]);
  }
}
function polarBeaconReef(x,z) {
  const palette=['#66c7c7','#70aaa9','#bde8dd','#a9ddd8'];
  item(x,.5,z,()=>{
    polarLedge(x,z,1.27,.91,-.14);
    dot(x,-.13,z,.85,.39,'#9ccfc6');
    polarCrystal(x-.47,z-.10,-.13,.34,1.35,-.24,palette);
    polarCrystal(x+.39,z-.20,-.13,.32,1.12,.23,palette);
    polarCrystal(x+.01,z+.04,-.13,.39,1.98,.12,['#90daca','#69a8b2','#d9f4d0','#b3ddd5']);
    polarCrystal(x+.42,z+.29,-.13,.23,.71,.18,palette);
    for(let i=0;i<6;i++){
      let a=time*.3+i,px=x+Math.sin(a*1.27)*.73,pz=z+Math.cos(a*.81)*.44;
      dot(px,.56+.42*Math.cos(a*1.43),pz,.066,.059,'#fff2a54a');
      dot(px,.56+.42*Math.cos(a*1.43),pz,.025,.024,'#fff9c9');
    }
  });
}

function polarPuffin(x,z,s,phase,y) {
  const rock=Math.sin(time*1.85+phase)*.025*s,blink=Math.cos(time*1.14+phase)>.994;
  item(x,y+.22*s,z,()=>{
    // Broad feet, pearl breast and two-tone beak give the birds a readable silhouette.
    dot(x,y+.023,z,.23*s,.082*s,'#7b9fa24f');
    dot(x-.095*s,y+.04*s,z+.07*s,.09*s,.045*s,'#dc8853');
    dot(x+.10*s,y+.04*s,z+.08*s,.10*s,.043*s,'#ec9b5b');
    dot(x+rock,y+.27*s,z,.198*s,.244*s,'#294c59');
    dot(x+rock+.052*s,y+.23*s,z+.045*s,.14*s,.18*s,'#f3edcd');
    dot(x+rock+.005*s,y+.52*s,z,.174*s,.167*s,'#284854');
    dot(x+rock+.047*s,y+.515*s,z+.07*s,.124*s,.109*s,'#f7edd1');
    dot(x+rock+.095*s,y+.544*s,z+.068*s,.028*s,blink?.008*s:.027*s,'#132b38');
    face([[x+rock+.12*s,y+.52*s,z+.09*s],[x+rock+.15*s,y+.426*s,z+.12*s],[x+rock+.295*s,y+.46*s,z+.14*s]],'#dd774a');
    face([[x+rock+.12*s,y+.52*s,z+.09*s],[x+rock+.16*s,y+.48*s,z+.102*s],[x+rock+.295*s,y+.46*s,z+.14*s]],'#f4ad61');
    const flap=(1+Math.sin(time*1.3+phase))*.5;
    face([[x-.09*s,y+.41*s,z+.12*s],[x-.15*s,y+.16*s,z+.21*s],[x-(.22+flap*.04)*s,y+.09*s,z+.19*s],[x-.23*s,y+.29*s,z+.09*s]],'#365c66');
  },.48);
}

function polarSwifts(x,z,phase) {
  for(let i=0;i<2;i++){
    let t=time*.43+phase+i*.42;
    let px=x+Math.cos(t)*.67+i*.42,pz=z+Math.sin(t)*.43;
    let y=1.27+i*.21+Math.cos(t*.7)*.09,h=.09+.055*Math.sin(t*7.2);
    item(px,y,pz,()=>{
      face([[px-.22,y+h,pz],[px-.10,y+.05,pz+.03],[px,y,pz],[px-.07,y+.10,pz]],'#f7f6df');
      face([[px,y,pz],[px+.08,y+.09,pz+.01],[px+.22,y+h*.89,pz-.04],[px+.09,y+.04,pz+.06]],'#d2e7e1');
      dot(px,y+.01,pz,.032,.02,'#597b83');
    });
  }
}

function polarDetails() {
  const zone=g.zone;
  if(zone===0)polarLanternTower(-5.8,-2.61);
  if(zone===1)polarGlacierArch(-5.4,-3.82);
  if(zone===2)polarBeaconReef(-5.75,-3.08);
  // Nested streaks run along the rim rather than across fish and cut lines.
  for(let i=0;i<8;i++){
    let x=-4.05+i*1.04,z=-1.42+(i%3)*.008;
    line([[x,-.15,z],[x+.19,-.17,z+.008],[x+.51,-.115,z]],'#d7efea9c',.024);
    if(i%3===0)face([[x+.31,-.035,z],[x+.40,-.045,z],[x+.36,-.21,z+.012]],'#e4f5ee');
  }
  const x=zone===1?4.7:5.52,z=zone===1?-.10:-2.75;
  item(x,-.2,z,()=>polarLedge(x,z,.89,.67,-.23));
  polarPuffin(x-.23,z-.12,.90,1.1,-.22);
  polarPuffin(x+.27,z+.08,.70,3.8,-.22);
  if(zone!==2)polarSwifts(-3.9,-5.75,zone*1.7);
  // A row of low turquoise shards at the offshore end suggests a larger ice shelf.
  item(.75,.2,-8.13,()=>{
    polarLedge(.75,-8.13,1.77,.57,-.2);
    const blend=zone===2?['#a8b7d1','#91c1ce','#e2f1e8','#b9dee0']:['#91c7d3','#87b8c8','#e7f4e9','#c9e6e1'];
    polarCrystal(.19,-8.16,-.19,.67,.91,-.27,blend);
    polarCrystal(1.02,-8.17,-.19,.59,.69,.28,blend);
    polarCrystal(1.55,-8.12,-.19,.33,.42,.14,blend);
  });
}
