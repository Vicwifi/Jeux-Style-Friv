// Orthographic character billboards use painted, pre-rendered poses so a full
// queue of visitors costs only one small canvas draw per person per frame.
const artisanPoses = new Map();

function artisanPose(world, coat, hero, facing, stride, blink) {
  const key = [world, coat, hero, facing, stride, blink].join('/');
  let sprite = artisanPoses.get(key);
  if (sprite) return sprite;
  sprite = document.createElement('canvas');
  sprite.width = 152;
  sprite.height = 194;
  const p = sprite.getContext('2d');
  p.scale(2, 2);
  p.translate(37, 0);
  p.lineCap = 'round';
  p.lineJoin = 'round';

  const front = facing >= 0;
  const turn = [0, 7, 11, 7, 0][facing + 2];
  const variant = parseInt(coat.slice(1, 5), 16) % 3 || 0;
  const skinSets = [
    ['#ffd4a5', '#d6855a', '#b9654c'],
    ['#d89b6e', '#995c49', '#854b43'],
    ['#f3c395', '#b8795b', '#a85e49']
  ];
  const [skin, skinShade, cheek] = skinSets[hero ? 1 : variant];
  const garment = hero ? { ice:'#277e90', desert:'#f0c797', jungle:'#5f9475' }[world] : coat;
  const trim = hero ? { ice:'#ffc364', desert:'#ce764a', jungle:'#ead493' }[world] : '#edcf99';
  const shadowTone = colorHex(garment, .58);
  const tilt = stride * .35;
  const lift = Math.abs(stride) * .34;

  function ramp(x, y, w, h, light, dark) {
    const grad = p.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, light);
    grad.addColorStop(1, dark);
    return grad;
  }
  function oval(x,y,rx,ry,fill,rot=0) {
    p.beginPath(); p.ellipse(x,y,rx,ry,rot,0,Math.PI*2); p.fillStyle=fill; p.fill();
  }
  function rounded(x,y,w,h,r,fill) {
    p.beginPath(); p.roundRect(x,y,w,h,r); p.fillStyle=fill; p.fill();
  }
  function stroke(col, width, ...pts) {
    p.beginPath();p.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)p.lineTo(pts[i],pts[i+1]);
    p.strokeStyle=col;p.lineWidth=width;p.stroke();
  }
  // Coordinates allow cubic curves with a compact, easily inspected silhouette.
  function shape(fill, draw) {
    p.beginPath();draw(p);p.closePath();p.fillStyle=fill;p.fill();
  }
  function shoe(x,y,near) {
    const offset=turn*.26;
    rounded(x-4.1,y-11,8.2,12,3,near?'#335761':'#29414b');
    rounded(x-4.8,y-6,9,4.2,1.3,near?'#b57e53':'#917254');
    oval(x+offset,y+1.4,6.1,3.8,near?'#493d37':'#33373b');
    rounded(x-4.4,y-2.5,10,5.6,2.4,near?'#885a42':'#68513f');
    stroke(near?'#d8ae7b':'#9d876d',1.25,x-2,y-.8,x+1,y-.5);
  }
  const gait=stride*1.65;
  shoe(-5.3-gait*.74,83-gait*.48,false);
  shoe(5.1+gait*.76,84+gait*.48,true);
  p.save();p.translate(tilt,-lift);

  // The expedition pack projects beyond the shoulder on side views.
  const packX = -9-turn*.43;
  if(hero && facing>-2) {
    rounded(packX-5,46,12,24,4,'#64492f');
    rounded(packX-5,47,10.5,16,3,world==='desert'?'#86babc':'#b27b48');
    rounded(packX-4.5,51,10,3,1.3,'#e1ba76');
    if(world==='desert') {
      rounded(packX-1,45,5,4,1,'#815f49');stroke('#d7eee0',1.5,packX-3,53,packX-3,57);
    } else {
      stroke('#78503a',2,packX+1,49,packX+1,62);
      stroke('#d6b072',1.2,packX-2,59,packX+3,59);
    }
  }

  function arm(left, near) {
    const origin=left?-12:12;
    const swing=(left?-1:1)*gait*(turn/11+.22);
    p.save();p.translate(origin,50);p.rotate((left?.11:-.14)-swing*.052);
    rounded(-3.9,-1,8.4,15.5,4,near?ramp(-4,0,9,10,garment,shadowTone):shadowTone);
    rounded(-3.7,10,8.1,3.6,1.5,trim);
    oval(.4,16,3.55,4.5,world==='ice'&&hero?'#584c43':skinShade);
    oval(1.7,15.2,1.85,2.55,world==='ice'&&hero?'#927050':skin);
    p.restore();
  }
  arm(false,false);
  shape(ramp(-10,41,20,28,colorHex(garment,1.13),shadowTone),q=>{
    q.moveTo(-8,43);q.bezierCurveTo(-15,45,-15,56,-14,68);
    q.quadraticCurveTo(-6,75,10,70);q.quadraticCurveTo(16,69,14,61);
    q.lineTo(12,50);q.quadraticCurveTo(11,44,6,43);
  });
  shape(colorHex(garment,.78),q=>{
    q.moveTo(-13.8,66);q.quadraticCurveTo(-2,70,13.8,65);
    q.lineTo(14,69);q.quadraticCurveTo(0,74,-13.7,69.3);
  });
  if(front) {
    if(world==='ice') {
      stroke('#bdd5c4',1.6,turn*.49,46,turn*.68,66);
      rounded(turn*.56-.9,52,2.9,3.3,1,'#ffe0a2');
      stroke(shadowTone,2,-9,61,-4,63);
    } else {
      stroke('#745b43',3.3,-8,47,10,64);
      stroke('#cfa775',1.1,-8.7,47,9.3,64);
      rounded(4,59.2,7.3,4.2,1.2,'#d7ad65');
      rounded(5.5,60.3,4.3,2,1,'#876141');
      rounded(-7,62,7.5,5,1.4,world==='desert'?'#8a6752':'#aa7d4d');
    }
  } else if (hero) {
    rounded(-9-turn*.2,47,19,19,5,'#634934');
    rounded(-9.7-turn*.2,46,18,14,4,world==='desert'?'#7fa9a7':'#b78252');
    rounded(-8-turn*.2,48,15,4,2,'#cc9e66');stroke('#e6c084',2,-1-turn*.2,49,-1-turn*.2,55);
  }
  arm(true,true);

  // Loose scarf tail and one clean band give the head a readable separation.
  const scarf=hero?{ice:'#f6aa53',desert:'#485882',jungle:'#dc8057'}[world]:trim;
  shape(colorHex(scarf,.82),q=>{
    q.moveTo(-8,43);q.quadraticCurveTo(-12-gait*.3,50,-20-gait*.6,48+stride*.4);
    q.lineTo(-16,53);q.quadraticCurveTo(-6,53,-3,44);
  });
  oval(0,44.5,12.6,4.2,colorHex(scarf,.82));
  oval(-.6,43.2,12.8,3.5,scarf);
  const hair = hero ? '#54423a' : ['#5b4034','#663d36','#50483e'][variant];
  const headY=31, headX=turn*.15;
  oval(headX,headY,13.9,13.35,ramp(-9,18,20,23,skin,skinShade));
  oval(headX-11.2,headY+.8,3.3,4.3,skinShade);
  oval(headX-11.7,headY+.4,1.8,2.1,cheek);
  if(!front) {
    shape(hair,q=>{
      q.moveTo(headX-13,25);q.bezierCurveTo(headX-16,38,headX-6,44,headX+1,43);
      q.quadraticCurveTo(headX+9,43,headX+13-turn*.34,35);
      q.lineTo(headX+12-turn*.25,26);
    });
  } else {
    shape(hair,q=>{
      q.moveTo(headX-13,22);q.quadraticCurveTo(headX-16,27,headX-11,34);
      q.quadraticCurveTo(headX-7,33,headX-8,28);q.lineTo(headX-1,24);
      q.lineTo(headX+6,25);q.lineTo(headX+11,21);
    });
    let farEye=turn*.77-4.7,nearEye=turn*.70+4.4;
    for(const [x,w] of [[farEye,2],[nearEye,2-turn*.058]]) {
      stroke(hair,1.45,x-1.6,30.5,x+.85,30.0);
      if(blink)stroke('#4a3938',1.35,x-w+.4,33.6,x+w-.1,33.7);
      else {
        oval(x,33.5,w,2.3,'#fff5dc');oval(x+.12,33.8,w*.64,1.9,'#354446');
        oval(x-.27,33.0,.48,.56,'#fff9e6');
      }
    }
    const nx=turn*.9+.9;
    oval(nx,36.4,2.6,1.8,skinShade);
    oval(nx-.55,35.8,1.65,1.12,skin);
    oval(farEye-3.1,36.7,2.25,1.25,'#d68c72');
    p.beginPath();p.moveTo(nx-2.8,39);p.quadraticCurveTo(nx-.4,40.5,nx+1.8,38.9);
    p.strokeStyle='#754c42';p.lineWidth=1.1;p.stroke();
  }
  // Headwear has a separate silhouette, accent and stitch pattern in each biome.
  if(world==='jungle' || (!hero && variant===1 && world==='desert')) {
    const hat=hero?'#dbbc78':(world==='jungle'?'#dcb982':'#d9b084');
    p.save();p.translate(headX,0);p.rotate(-.045);
    oval(0,25.9,20.2,5.5,ramp(-10,24,16,5,hat,'#a58155'));
    shape(ramp(-8,9,18,16,'#f3d9a1',hat),q=>{
      q.moveTo(-12,23);q.lineTo(-8,13);q.quadraticCurveTo(-6,9,-2,11);
      q.quadraticCurveTo(2,13,5,10.7);q.quadraticCurveTo(11,12,12,23.5);
    });
    rounded(-11,20,23,3.4,1.2,hero?'#486951':trim);
    if(hero){shape('#64aa78',q=>{q.moveTo(-7,22);q.quadraticCurveTo(-17,15,-14,10);
      q.quadraticCurveTo(-6,12,-7,22)});stroke('#d8e6a8',.8,-13.3,12,-8.5,19)}
    p.restore();
  } else if(world==='desert') {
    const wrap=hero?'#485a84':(variant===0?'#ab674c':'#708b86');
    shape(colorHex(wrap,.84),q=>{q.moveTo(-10,22);q.lineTo(-14,28);q.lineTo(-16.2,43);
      q.quadraticCurveTo(-10,47,-8,41);q.lineTo(-5,25)});
    oval(headX-.7,21.2,14.4,10.5,ramp(-10,12,20,15,colorHex(wrap,1.35),wrap));
    p.save();p.translate(headX,23.3);p.rotate(-.12);rounded(-14,-2.5,28,5.2,2.4,trim);
    stroke('#ffe1a3',.9,-12,-1,10,-1);p.restore();
    p.beginPath();p.moveTo(headX-11,19);p.bezierCurveTo(headX-5,19,headX,16,headX+4,13);
    p.strokeStyle=colorHex(wrap,1.45);p.lineWidth=1.5;p.stroke();
  } else {
    const hat=hero?'#e57c43':['#c79451','#6e91a4','#ab7088'][variant];
    p.save();p.translate(headX,0);p.rotate(-.07);
    shape(ramp(-11,8,21,18,colorHex(hat,1.19),colorHex(hat,.78)),q=>{
      q.moveTo(-14,24);q.bezierCurveTo(-15,14,-7,9,0,10);q.bezierCurveTo(10,9,15,18,14,25);
    });
    for(let i=-9;i<=9;i+=6) {
      p.beginPath();p.moveTo(i* .39,12.7);p.quadraticCurveTo(i,17,i,22);
      p.strokeStyle=colorHex(hat,.85);p.lineWidth=1;p.stroke();
    }
    rounded(-15,21,30,6.3,2.7,colorHex(hat,.92));oval(-1,10,4.5,3.7,hero?'#f8bb72':trim);
    if(hero && front) {
      stroke('#654b39',2.4,-12,24,13,23);
      let gx=turn*.36;
      for(let lx of [-4.6,4.4]){
        rounded(gx+lx-3.65,21.6,7.8,5.8,2,'#f3cf95');
        rounded(gx+lx-2.55,22.5,5.65,3.75,1.2,'#40808d');
        stroke('#c9f0e2',1,gx+lx-1.6,25,gx+lx+.4,23.45);
      }
    }
    p.restore();
  }
  p.restore();

  if(artisanPoses.size>=180)artisanPoses.delete(artisanPoses.keys().next().value);
  artisanPoses.set(key,sprite);
  return sprite;
}

function artisanCharacter(x,z,main,angle=0,hero=false,bob=0) {
  const world = g.world==='desert'||g.world==='jungle'?g.world:'ice';
  const forward = Math.cos(angle), across = Math.sin(angle);
  const side = C*forward-S*across;
  const facing = Math.round((S*forward+C*across)*2);
  const stride = Math.round(clamp(bob,-1,1)*2);
  const blink = (time + (hero?.87:x*.32+z*.51))%4.8 > 4.65;
  const pose=artisanPose(world,main,hero,facing,stride,blink);
  const size=hero?.0168:.0123;
  shadow(x,z,hero?.37:.29,hero?.14:.115);
  item(x,.45,z,()=>{
    const [sx,sy]=proj(x,.012,z);
    const breath=Math.sin(time*2.7+(hero?0:x+z))*.004*scale;
    ctx.save();ctx.translate(sx,sy+breath);ctx.scale(side<0?-1:1,1);
    ctx.drawImage(pose,-37*size*scale,-88*size*scale,76*size*scale,97*size*scale);
    ctx.restore();
    if(hero && world==='ice' && cut){
      const tipx=x+forward*.39,tipz=z+across*.39;
      line([[x+forward*.18,.36,z+across*.18],[tipx,.09,tipz]],'#8b744c',.06);
      dot(tipx,.05,tipz,.076,.034,'#fff6b8');
      dot(tipx+Math.sin(time*19)*.07,.10+Math.abs(Math.cos(time*12))*.05,tipz,.022,.021,'#a3f4dc');
    }
  });
}
