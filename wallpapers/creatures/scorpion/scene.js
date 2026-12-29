wallpaper(100,(c,w,h,opt,mouse)=>{
  const rock=backdrop(w,h),rand=randomSequence(839),tau=2*Math.PI;
  const u=Math.min(w,h)/680, side=[-1,1];
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
  const mix=(a,b,t)=>a+(b-a)*t;
  const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
  const sp={x:w*.42,y:h*.54,a:-.22,speed:0};
  const legs=Array.from({length:8},(_,i)=>({row:i>>1,s:i%2?1:-1,step:0}));
  let target=null,attack=null,scars=[],bits=[],dust=[],shake=0,clock=0;
  function world(x,y) {
    return [sp.x+u*(x*Math.cos(sp.a)-y*Math.sin(sp.a)),sp.y+u*(x*Math.sin(sp.a)+y*Math.cos(sp.a))];
  }
  // Joint constraints keep feet planted until the next alternating step.
  function walk(dt){
    for(const l of legs){
      const x=22-l.row*17, y=l.s*(29-l.row);
      const [rx,ry]=world(x+(1.45-l.row)*41+sp.speed*.068,l.s*(96+16*Math.sin(l.row)));
      if(l.x===undefined){l.x=rx;l.y=ry;}
      if(l.step<=0 && Math.hypot(rx-l.x,ry-l.y)>u*20 &&
          (Math.sin(clock*20+l.row*Math.PI)*l.s>0||Math.hypot(rx-l.x,ry-l.y)>65*u)){
        Object.assign(l,{fx:l.x,fy:l.y,tx:rx,ty:ry,step:1});
      }
      if(l.step>0){
        l.step=Math.max(0,l.step-dt*8);
        const t=.5+.5*Math.cos(Math.PI*l.step);
        l.x=mix(l.fx,l.tx,t);l.y=mix(l.fy,l.ty,t);
      }
      const dx=(l.x-sp.x)/u,dy=(l.y-sp.y)/u,lift=Math.sin(l.step*Math.PI);
      const fx=dx*Math.cos(sp.a)+dy*Math.sin(sp.a),fy=dy*Math.cos(sp.a)-dx*Math.sin(sp.a);
      const a=[x,y*.55], b=[x+(1.5-l.row)*8,y*1.65], d=[fx,fy];
      const knee=[mix(b[0],fx,.63)+12*(l.row-1.5),mix(b[1],fy,.62)-lift*9*l.s];
      l.bones=[a,b,knee,d];
    }
  }
  function shell(x,y,rx,ry,a=0,warm=false){
    c.save();c.translate(x,y);c.rotate(a);
    const g=gradient(c.createLinearGradient(0,-ry,0,ry),
      warm?["#250d09","#e28237","#702615","#371513","#120c0d","#9b481d"]:
           ["#100d10","#546470","#202534","#10131b","#08080b","#74422b"]);
    oval(c,0,0,rx,ry,g);c.lineWidth=.85;c.strokeStyle="#070609";c.stroke();
    c.beginPath();c.ellipse(0,0,rx*.83,ry*.68,0,3.8,5.6);
    c.strokeStyle=warm?"#ffcd8377":"#bcdeff75";c.lineWidth=1.1;c.stroke();
    c.restore();
  }
  function limb(a,b,r,special=false){
    const x=b[0]-a[0],y=b[1]-a[1];
    shell(a[0]+x*.5,a[1]+y*.5,Math.hypot(x,y)*.56,r,Math.atan2(y,x),special);
    shell(...b,r*.75,r*.8,0,true);
  }
  // Curved fixed finger and mobile finger rotate around separate pivots.
  function claw(s,reach,lift,close,t){
    c.save();c.scale(1,s);
    const px=94+reach*44-lift*19,py=71-reach*61+Math.sin(t*3+s)*3;
    const elbow=[45+reach*34,77-reach*35];
    limb([29,19],elbow,11);limb(elbow,[px,py],10,true);
    c.translate(px,py);c.rotate(-.43+reach*.34+lift*.28);
    c.scale(1+lift*.16,1+lift*.16);
    shell(0,0,31,22,.05);shell(-20,0,12,16,0,true);
    for(const k of [-1,1]){
      c.save();c.scale(1,k);c.translate(10,8);
      c.rotate((1-close)*.36);
      const p=new Path2D("M-6 10 Q28 26 54 -8 Q37 2 31 -2 L27 2 L23 -2 L19 1 L15 -3 Q3 -12 -6 0Z");
      c.fillStyle=gradient(c.createLinearGradient(0,-4,0,17),["#0c090b","#622310","#df782a","#311810"]);
      c.fill(p);c.strokeStyle="#0d080a";c.lineWidth=1.2;c.stroke(p);
      c.beginPath();c.moveTo(6,11);c.quadraticCurveTo(25,15,46,-2);c.strokeStyle="#ffbb65";c.stroke();
      c.restore();
    }
    for(let i=0;i<5;i++)oval(c,-9+4*i,-8+2*Math.sin(i),1.25,1.5,"#f19848");
    c.restore();
  }
  function creature(t,thrust,raise){
    c.save();c.translate(sp.x,sp.y);c.rotate(sp.a);c.scale(u,u);
    c.save();const shadow=Daylight.strength*(.6+.4*Daylight.sun);
    const sx=(.5-Daylight.x)*32*shadow,sy=7+Daylight.sun*9;
    c.translate(sx*Math.cos(sp.a)+sy*Math.sin(sp.a),sy*Math.cos(sp.a)-sx*Math.sin(sp.a));c.strokeStyle="#00000089";c.lineWidth=10;c.lineCap="round";
    for(const l of legs){
      c.beginPath();for(const p of l.bones)c.lineTo(...p);c.stroke();
    }
    oval(c,-14,0,82,37,"#0000009f");
    c.restore();
    for(const l of legs){
      const [a,b,k,d]=l.bones;
      limb(a,b,7);limb(b,k,5.4);limb(k,d,3.6);
      limb(d,[d[0]+(1.5-l.row)*5,d[1]+l.s*10],1.7);
    }
    for(const s of side){
      const hit=s===attack?.s;
      claw(s,hit?thrust:0,hit?raise:0,hit?thrust:.5+.25*Math.sin(t*3.2+s),t);
    }
    shell(-17,0,69,32);
    for(let i=0;i<7;i++){
      const r=31-Math.pow(i-2,2)*.72;
      shell(-8-i*11,0,12,r);
      for(const s of side){
        oval(c,-8-i*11,s*(r-5),3.7,1.5,"#fd8c33");
        oval(c,-8-i*11,s*11,4,1.5,"#80939870");
      }
    }
    shell(21,0,36,32);
    for(const s of side){
      shell(48,s*8,14,7,s*.25,true);
      for(let j=0;j<3;j++){
        const x=33+j*3,y=s*(16-j*4);
        glow(c,x,y,7+7*Daylight.night*Daylight.strength,"#ff6e168c");oval(c,x,y,1.9,1.8,"#ffce68");
      }
    }
    // Raised segmented tail curls back over the abdomen.
    const sway=Math.sin(t*1.65)*13+raise*19-thrust*8;
    const tail=[[-79,0],[-107,2],[-135,-8],[-152,-36],[-144,-66+sway*.5],[-117,-84+sway],[-86,-81+sway],[-64,-64+sway]];
    for(let i=1;i<tail.length;i++){
      const [x,y]=tail[i];oval(c,x+3*i,y+4*i,15,10,"#00000050");
    }
    for(let i=1;i<tail.length;i++)limb(tail[i-1],tail[i],9+i*.62,i===6);
    c.translate(...tail.at(-1));c.rotate(.7+sway*.012);
    shell(0,0,18,14,0,true);
    c.beginPath();c.moveTo(8,-8);c.quadraticCurveTo(35,-7,34,29);
    c.quadraticCurveTo(24,7,9,7);c.fillStyle="#130c0b";c.fill();
    c.strokeStyle="#faad55";c.lineWidth=1.1;c.stroke();
    c.restore();
  }

  function impact(x,y){
    shake=1;
    const fissure=new Path2D();
    for(let i=0;i<12;i++){
      let a=(i+rand()*.65)*tau/12,px=0,py=0;
      fissure.moveTo(0,0);
      const steps=6+rand()*12;
      for(let j=0;j<steps;j++){
        a+=(rand()-.5)*.81;
        const len=5+rand()*14;
        px+=Math.cos(a)*len;py+=Math.sin(a)*len;
        fissure.lineTo(px,py);
        if(rand()<.4){
          const branch=a+(rand()<.5?1:-1)*.86;
          fissure.lineTo(px+Math.cos(branch)*17,py+Math.sin(branch)*17);
          fissure.lineTo(px+Math.cos(branch)*30+6,py+Math.sin(branch)*30-4);
          fissure.moveTo(px,py);
        }
      }
    }
    scars.push({x,y,fissure,age:0});scars=scars.slice(-7);
    for(let i=0;i<opt.amount;i++){
      const a=rand()*tau,v=65+rand()*390;
      bits.push({x,y,z:0,vz:55+rand()*300,vx:v*Math.cos(a),vy:v*Math.sin(a),
        size:1+rand()*5,spin:rand()*8-4,age:0,spark:i%3===0});
    }
    bits=bits.slice(-540);
    for(let i=0;i<18;i++)dust.push({x,y,a:rand()*tau,v:45+rand()*110,age:0});
    dust=dust.slice(-70);
  }
  const puff=layer(96,96,g=>glow(g,48,48,48,"#d4ad8268"));
  function terrain(dt){
    scars=scars.filter(s=>(s.age+=dt)<9);
    for(const s of scars){
      c.save();c.translate(s.x,s.y);c.scale(u,u);
      if(opt.cracks){
        c.save();c.beginPath();c.arc(0,0,Math.min(390,s.age*1510),0,tau);c.clip();
        c.globalAlpha=Math.min(1,9-s.age);c.lineJoin="round";
        for(const [width,col] of [[4,"#0000007d"],[2.2,"#0c0705"],[1,"#e1783295"]]){
          c.lineWidth=width;c.strokeStyle=col;c.stroke(s.fissure);
        }
        c.globalAlpha=Math.exp(-s.age*2.7);c.strokeStyle="#ffdc90";c.lineWidth=2;c.stroke(s.fissure);
        c.restore();
      }
      if(s.age<.84){
        const r=400*(1-Math.exp(-s.age*3.2));
        c.globalAlpha=Math.exp(-s.age*4.9);
        glow(c,0,0,155,"#ff9b2b");
        c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle="#ffe8b1";c.lineWidth=2.4;c.stroke();
        c.lineWidth=19;c.strokeStyle="#ebaa664d";c.stroke();
      }
      c.restore();
    }
  }
  function debris(dt){
    dust=dust.filter(p=>(p.age+=dt)<1.55);
    c.save();
    for(const p of dust){
      const r=p.v*u*p.age,d=u*(40+p.age*128);
      c.globalAlpha=.6*(1-p.age/1.55);
      c.drawImage(puff,p.x+Math.cos(p.a)*r-d/2,p.y+Math.sin(p.a)*r-d/2,d,d);
    }
    c.restore();
    bits=bits.filter(p=>(p.age+=dt)<1.6);
    for(const p of bits){
      p.x+=u*p.vx*dt;p.y+=u*p.vy*dt;p.z+=p.vz*dt;p.vz-=790*dt;
      if(p.z<0){p.z=0;p.vz*=-.34;p.vx*=.56;p.vy*=.56;}
      c.save();c.translate(p.x,p.y);c.scale(u,u);
      c.globalAlpha=Math.max(0,1-p.age/(p.spark?.65:1.6));
      if(p.spark){
        c.beginPath();c.moveTo(0,-p.z);c.lineTo(-p.vx*.028,-p.z+(p.vz-p.vy)*.028);
        c.lineWidth=1.9;c.strokeStyle="#ffcc72";c.stroke();glow(c,0,-p.z,10,"#ff7020");
      }else{
        const r=p.size;
        oval(c,p.z*.2,p.z*.2,r*1.35,r*.7,"#0000009f");
        c.translate(0,-p.z);c.rotate(p.spin*p.age);
        c.beginPath();c.moveTo(-r,0);c.lineTo(-r*.34,-r);c.lineTo(r*.9,-r*.42);c.lineTo(r*.6,r);
        c.fillStyle="#221d1a";c.fill();c.strokeStyle="#ac8963";c.lineWidth=.7;c.stroke();
      }
      c.restore();
    }
  }
  return {
    click(x,y){
      // Plan a stance inside the screen at exactly one claw's reach.
      const aim=Math.atan2(y-sp.y,x-sp.x);
      let best=Infinity;
      for(let j=0;j<64;j++){
        const a=aim+tau*j/64;
        const bx=x-201*u*Math.cos(a),by=y-201*u*Math.sin(a);
        if(bx<0||by<0||bx>w||by>h)continue;
        const cost=Math.hypot(bx-sp.x,by-sp.y)+u*42*Math.abs(angle(a-sp.a));
        if(cost<best){
          best=cost;target={x:bx,y:by,heading:a,s:angle(a-sp.a)>0?1:-1};
        }
      }
    },
    draw(t,dt){
      const dest=target|| (mouse.active?mouse:{x:w*(.5+.25*Math.sin(t*.51)),y:h*(.5+.24*Math.cos(t*.75))});
      const dx=dest.x-sp.x,dy=dest.y-sp.y,d=Math.hypot(dx,dy)/u;
      const diff=angle(Math.atan2(dy,dx)-sp.a);
      if(!attack){
        if(target){
          const turn=angle(target.heading-sp.a);
          sp.a+=clamp(turn,-dt*7,dt*7);
          const step=Math.min(d,dt*Math.min(1800,410+d*1.6));
          sp.speed=step/Math.max(.001,dt);
          if(d>.001){sp.x+=dx*step/d;sp.y+=dy*step/d;}
          if(d<1&&Math.abs(turn)<.03){
            sp.a=target.heading;
            attack={time:0,s:target.s,hit:false};
            target=null;sp.speed=0;
          }
        }else{
          if(d>22)sp.a+=clamp(diff,-dt*5.2,dt*5.2);
          const v=clamp((d-168)*4,0,210);
          sp.speed+=(v-sp.speed)*(1-Math.exp(-10*dt));
          const forward=sp.speed*u*dt*Math.max(0,Math.cos(diff));
          sp.x=clamp(sp.x+Math.cos(sp.a)*forward,0,w);
          sp.y=clamp(sp.y+Math.sin(sp.a)*forward,0,h);
        }
      }
      let reach=0,lift=0;
      if(attack){
        const age=attack.time+=dt;
        lift=Math.sin(Math.PI*clamp(age/.29,0,1));
        reach=clamp((age-.19)/.1,0,1)*clamp(1-(age-.34)/.32,0,1);
        if(!attack.hit&&age>=.29){
          impact(...world(201,0));attack.hit=true;
        }
        if(age>.66)attack=null;
      }
      clock+=dt;walk(dt);
      const vibration=shake*opt.shake*.14*u;
      c.translate(vibration*Math.sin(t*143),vibration*Math.cos(t*112));
      shake*=Math.exp(-5.4*dt);
      if(rock.ready)c.drawImage(rock.buffer,-18*u,-18*u,w+36*u,h+36*u);
      else {c.fillStyle="#17171c";c.fillRect(0,0,w,h);}
      terrain(dt);
      glow(c,sp.x,sp.y,220*u,"#ffa04e29");
      creature(t,reach,lift);debris(dt);
    }
  };
});
