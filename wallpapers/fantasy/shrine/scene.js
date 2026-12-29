wallpaper(85,(c,w,h,opt,mouse)=>{
  const land=backdrop(w,h,.73),rand=randomSequence(612);
  const panorama=document.getElementById("backdrop");
  const W=1915,H=821,tau=2*Math.PI;
  const clip=x=>Math.min(1,Math.max(0,x));
  const map=(x,y)=>[(x-land.x)*W/land.width,(y-land.y)*H/land.height];
  // This mask leaves the stone path, lanterns and feet of the gate stationary.
  const pools=new Path2D(
    "M0 690L363 652L444 617L366 584L1221 582L1217 600L1145 605L1049 616L949 638L825 658L761 676L788 693L710 755L645 789L658 822H0Z "+
    "M1256 606L1365 603L1615 600L1640 582H1915V821H932L992 790L990 745L953 716L988 673L1096 636L1236 617Z");
  const petals=Array.from({length:180},()=>({
    x:rand()*W,y:rand()*H,z:rand(),phase:rand()*tau,vx:0,vy:0
  }));
  const rain=Array.from({length:510},()=>({x:rand()*W,y:rand()*H,r:rand()}));
  const fog=layer(480,116,g=>{
    for(let i=0;i<28;i++){
      const x=50+rand()*380,y=46+rand()*24;
      glow(g,x,y,22+rand()*21,"#a6d2fb21");
    }
  });
  const petal=new Path2D("M0 0 C-9 -5 -8 -15 0 -18 Q2 -18 3 -14 L5 -18 C13 -12 7 -3 0 0Z");
  const sword=[1450,431];
  let now=0,wind=.55,lastX=0,lastY=0,lastRing=-10;
  let ripples=[],bolts=[],fragments=[],strikeAt=-100,charged=false;
  function ring(x,y,r){
    ripples.push({x,y,r,start:now});ripples=ripples.slice(-25);
  }
  // Midpoint displacement generates a new forked bolt for every strike.
  function bolt(start,end,width,color,depth=0){
    let points=[start,end];
    const distance=Math.hypot(start[0]-end[0],start[1]-end[1]);
    for(let i=0;i<(depth===0?7:4);i++){
      const next=[points[0]];
      for(let j=1;j<points.length;j++){
        const a=points[j-1],b=points[j];
        const deviation=(rand()-.5)*(.53+.08*i);
        next.push([(a[0]+b[0])/2+(b[1]-a[1])*deviation,(a[1]+b[1])/2+(a[0]-b[0])*deviation],b);
      }
      points=next;
    }
    const path=new Path2D();path.moveTo(...points[0]);
    for(let i=1;i<points.length;i++){
      const p=points[i];path.lineTo(...p);
      if(depth<2&&i<points.length*.84&&rand()<(depth?.079:.054)){
        const len=(.09+rand()*.21)*distance;
        bolt(p,[p[0]+(rand()-.5)*len*2.35,p[1]+len],width*.41,color,depth+1);
      }
    }
    bolts.push({path,width,color,depth});
  }
  function drawBolt(b,alpha){
    c.globalAlpha=alpha*(b.depth===0?1:.6);
    c.lineJoin="round";
    for(const [size,col] of [[17,b.color+"15"],[6,b.color+"49"],[2,b.color+"cc"],[.88,"#f1ffff"]]){
      c.lineWidth=b.width*size;c.strokeStyle=col;c.stroke(b.path);
    }
  }
  function strike(x,y){
    strikeAt=now;bolts=[];
    charged=Math.hypot(x-1431,y-491)<107;
    if(charged){x=sword[0];y=sword[1];}
    bolt([x-170+rand()*330,-10],[x,y],charged?4.7:3.1,"#63caff");
    if(charged){
      for(const target of [[696,598],[1184,566],[1808,612],[1024,572]]){
        bolt(sword,target,2.4,"#ec4888");
        ring(target[0],Math.max(611,target[1]+50),1.2);
      }
    }else{
      bolt(sword,[x,y],2.2,"#f54779");
    }
    ring(x,Math.max(y,625),2.6);
    ring(1410,626,2.1);
    for(let j=0;j<125;j++){
      const a=rand()*tau,v=90+rand()*375;
      const fromBlade=j%3===0;
      fragments.push({x:fromBlade?1410:x,y:fromBlade?559:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-117,
        life:.54+rand()*.96,color:fromBlade?"#ff4c54":"#adeaff"});
    }
    fragments=fragments.slice(-285);
    for(const p of petals){
      const dx=p.x-x,dy=p.y-y,d=Math.hypot(dx,dy)||1;
      const v=920/(1+d/235);
      p.vx+=dx/d*v;p.vy+=dy/d*v;
    }
  }

  return {
    move(x,y){
      if(!land.ready)return;
      const [px,py]=map(x,y);
      if(py>580 && now-lastRing>.054 && Math.hypot(px-lastX,py-lastY)>20){
        ring(px,py,.57);lastRing=now;lastX=px;lastY=py;
      }
    },
    click(x,y){if(land.ready)strike(...map(x,y));},
    draw(t,dt){
      now=t;
      if(!land.ready)return;
      c.drawImage(land.buffer,0,0);
      c.translate(land.x,land.y);c.scale(land.width/W,land.height/H);
      const age=t-strikeAt,power=opt.stormLight/100;
      const storm=clip((7-age)/5)*clip(age*2);
      const flash=age<1.6 ? Math.exp(-age*3.65)*(charged?1.38:1)*power:0;
      const energy=clip(1-age/3.2);
      const {sun,night,strength}=Daylight;
      const [mx,my]=mouse.active?map(mouse.x,mouse.y):[1090,375];
      const targetWind=mouse.active?(mouse.x/w-.38)*2.1:.4+.25*Math.sin(t*.61);
      wind+=(targetWind-wind)*(1-Math.exp(-2.2*dt));
      c.save();c.globalCompositeOperation="screen";
      c.globalAlpha=.52+.3*night*strength+.085*Math.sin(t*.74);
      glow(c,1416,200,303,"#b8e3ff66");
      c.globalAlpha=sun*strength;
      glow(c,880,330,731,"#ebba775f");
      // The rim above the arch turns from a silvery moon to a hazy solar disc.
      c.save();
      c.beginPath();c.moveTo(1178,209);c.lineTo(1178,0);c.lineTo(1710,0);
      c.lineTo(1710,194);c.quadraticCurveTo(1420,284,1178,209);c.clip();
      glow(c,1416,193,234,"#ffc867d9");
      glow(c,1416,193,183,"#ffedab");
      c.restore();
      for(let j=0;j<7;j++){
        const x=((j*331+t*15)%2450)-535;
        c.globalAlpha=.2+.14*Math.sin(t*.67+j);
        c.drawImage(fog,x,409+68*Math.sin(j*23+t*.23),632,126);
      }
      for(const [x,y,s] of [[693,598,94],[1024,570,44],[1184,568,32]]){
        c.globalAlpha=(1-.66*sun*strength)*(.85+.07*Math.sin(9*t+x)+.06*Math.cos(19*t-y));
        glow(c,x,y,s,"#ff962d86");
      }
      if(mouse.active){
        c.globalAlpha=.58;
        glow(c,mx,my,134,"#7abaf53b");
      }
      c.restore();

      c.save();c.clip(pools);
      // Surface ripples locally shift the reflected architecture and sky.
      for(let y=585;y<H;y+=1.75){
        const d=(y-585)/236;
        const x=(1+d*4+storm*3)*(Math.sin(t*1.72+y*.245)+Math.sin(y*4.21+t*2.56)*.58);
        const sy=y+Math.sin(y*.34+t*2.85)*d*1.65;
        c.drawImage(panorama,0,sy,W,1.9,x-14,y,W+28,1.8);
      }
      c.globalCompositeOperation="screen";
      c.save();c.translate(1410,681);c.scale(.48,1);
      glow(c,0,0,117+energy*65,"#ed0a2c6e");c.restore();
      ripples=ripples.filter(r=>t-r.start<2.1);
      for(const q of ripples){
        const a=t-q.start;
        c.globalAlpha=(1-a/2.1)**2;
        for(const k of [.66,1]){
          c.beginPath();c.ellipse(q.x,q.y,q.r*133*a*k,q.r*24*a*k,0,0,tau);
          c.lineWidth=1.6;c.strokeStyle="#bce9ff98";c.stroke();
        }
      }
      if(age<1.3 && power>0) {
        c.save();c.translate(0,1185);c.scale(1,-1);
        for(const b of bolts)drawBolt(b,clip(flash*.54));
        c.restore();
      }
      c.restore();

      c.save();c.globalCompositeOperation="lighter";
      const awaken=clip(1-Math.hypot(mx-1430,my-497)/243);
      glow(c,1410,562,48+38*awaken+106*energy+6*Math.sin(t*3),"#f800268e");
      c.strokeStyle="#ffc0b1";c.lineWidth=1.6+energy*3;
      c.beginPath();c.moveTo(1412,560);c.lineTo(1426,511);c.stroke();
      if(age<1.4 && power>0){
        c.globalAlpha=clip(flash);c.fillStyle="#82baff4b";c.fillRect(0,0,W,H);
        glow(c,sword[0],sword[1],450,"#7fd2ff67");
        for(const b of bolts)drawBolt(b,clip(flash*2.7));
      }
      if(charged && age<3){
        c.save();c.translate(1432,493);c.rotate(-age*.68);
        c.globalAlpha=clip(1-age/3)*clip(age*4);
        for(let i=0;i<40;i++){
          c.rotate(tau/40);const r=76+211*(1-Math.exp(-age*2.2));
          c.beginPath();c.arc(0,0,r,0,.118);
          c.strokeStyle="#ff4474bb";c.lineWidth=i%5?1.3:3;c.stroke();
          c.fillStyle="#ffc794";c.fillRect(r+7,-1,i%5?6:20,1.6);
        }
        c.restore();
      }
      fragments=fragments.filter(f=>(f.life-=dt)>0);
      for(const f of fragments){
        f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=396*dt;f.vx*=Math.exp(-1.5*dt);
        c.globalAlpha=clip(f.life*1.8);
        c.strokeStyle=f.color;c.lineWidth=1.65;c.beginPath();c.moveTo(f.x,f.y);
        c.lineTo(f.x-f.vx*.028,f.y-f.vy*.028);c.stroke();
        glow(c,f.x,f.y,8,f.color+"75");
      }
      c.restore();
      if(storm>0){
        c.beginPath();
        for(const r of rain){
          const v=510+550*r.r;
          r.x=(W+r.x+dt*v*wind*.31)%W;r.y=(r.y+v*dt)%H;
          c.moveTo(r.x,r.y);c.lineTo(r.x+v*wind*.009,r.y+v*.028);
        }
        c.save();c.globalAlpha=storm*.32;c.lineWidth=1;c.strokeStyle="#d9ecff";c.stroke();c.restore();
        if(rand()<.68)ring(rand()*W,619+rand()*202,.26);
      }
      for(let j=0;j<opt.amount;j++){
        const p=petals[j],phase=p.phase+t*(1.3+p.z);
        p.vx*=Math.exp(-1.78*dt);p.vy*=Math.exp(-1.78*dt);
        p.x=(W+(p.x+dt*(p.vx+(wind*114+43*Math.sin(phase))*(.31+p.z))))%W;
        p.y+=dt*(p.vy+26+p.z*47+Math.sin(phase*1.71)*22);
        if(p.y>H+20){p.y=-19;p.x=rand()*W;}
        const scale=.17+p.z*p.z*.82;
        c.save();c.translate(p.x,p.y);c.rotate(phase);c.scale(scale*(.62+.37*Math.sin(phase*1.3)),scale);
        c.globalAlpha=.45+.52*p.z;
        c.fillStyle=j%3===0?"#fa8da6":"#bf1539";c.fill(petal);
        c.strokeStyle="#ffabc088";c.lineWidth=1;c.stroke(petal);c.restore();
      }
    }
  };
});
