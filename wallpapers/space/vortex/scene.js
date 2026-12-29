wallpaper(1200,(c,w,h,settings,mouse)=>{
  const random=randomSequence(6481),tau=2*Math.PI,u=Math.min(w,h)/900;
  const dust=layer(w,h,g=>{
    g.fillStyle="#040415";g.fillRect(0,0,w,h);
    glow(g,w*.65,h*.5,h*.75,"#28105787");
    glow(g,w*.22,h*.74,h*.76,"#00315769");
    for(let i=0;i<1650;i++){
      const x=random()*w,y=random()*h,s=random()**9;
      oval(g,x,y,(.4+s)*u,(.4+s)*u,"#c0dfff85");
      if(s>.83)glow(g,x,y,6*u,"#6eaaff68");
    }
  });
  const colors=["#69ebff","#7b91ff","#9169ff","#ff8cbe","#ffe7b3"];
  const sprites=colors.map(color=>layer(64,64,g=>{
    glow(g,32,32,32,color+"39");glow(g,32,32,13,color+"ca");
    oval(g,32,32,4,4,"#fff9f3");
  }));
  // Use one pre-rendered dust cloud and independently animated stars.
  const side=Math.max(2,Math.round(1220*u));
  const cloud=layer(side,side,g=>{
    g.translate(side/2,side/2);g.scale(u,u);
    g.globalCompositeOperation="lighter";
    for(let i=0;i<20000;i++){
      const r=random()**.87*562;
      const arm=i%3, angle=arm*tau/3+5.4*Math.sqrt(r/565)+(random()+random()-1)*.84;
      const x=Math.cos(angle)*r,y=Math.sin(angle)*r;
      const color=colors[(arm+Math.floor(random()*2))%4];
      g.globalAlpha=(1-r/565)**.8;
      if(i<1100)glow(g,x,y,12+random()*56,color+"0d");
      else oval(g,x,y,random()*2+.32,.64,color+"70",angle+.62);
    }
  });
  const stars=Array.from({length:2400},(_,i)=>{
    const r=18+random()**.84*558;
    return {r,a:(i%3)*tau/3+5.4*Math.sqrt(r/565)+(random()+random()-1)*.88,
      s:.24+random()**4*1.35,color:Math.floor(random()*5),
      dx:0,dy:0,vx:0,vy:0,x:0,y:0};
  });
  // Foreground dust lanes absorb light on the near side of the galaxy.
  const gas=layer(side,side,g=>{
    g.translate(side/2,side/2);g.scale(u,u);
    for(let i=0;i<1350;i++){
      const radius=random()*545,a=(i%3)*tau/3+5.4*Math.sqrt(radius/565)+.48+(random()-.5)*.43;
      glow(g,Math.cos(a)*radius,Math.sin(a)*radius,8+random()*32,"#03000d46");
    }
  });
  let centerX=w/2,centerY=h/2, waves=[];
  return {
    click(x,y){
      waves.push({x,y,age:0});waves=waves.slice(-6);
      for(const s of stars){
        const dx=s.x-x,dy=s.y-y,d=Math.hypot(dx,dy)||1;
        const force=1340*u/(1+d/(135*u));
        s.vx+=dx/d*force;s.vy+=dy/d*force;
      }
    },
    draw(t,dt){
      const mx=mouse.active?mouse.x:w*.5+Math.sin(t*.2)*w*.05;
      const my=mouse.active?mouse.y:h*.5+Math.cos(t*.32)*h*.04;
      centerX+=(w*.5+(mx-w*.5)*.4-centerX)*dt*2;
      centerY+=(h*.5+(my-h*.5)*.4-centerY)*dt*2;
      c.drawImage(dust,0,0);c.globalCompositeOperation="lighter";
      const tilt=-.36+Math.sin(t*.15)*.14, spin=t*.12;
      const cos=Math.cos(tilt),sin=Math.sin(tilt);
      c.save();c.translate(centerX,centerY);c.rotate(tilt);c.scale(1.34,.66);
      c.rotate(spin);c.drawImage(cloud,-side/2,-side/2);c.restore();
      glow(c,centerX,centerY,146*u,"#f46b7c8e");
      c.globalAlpha=Daylight.strength*Daylight.sun*.73;
      glow(c,centerX,centerY,268*u,"#ff8b4959");
      c.globalAlpha=Daylight.strength*Daylight.night*.73;
      glow(c,centerX,centerY,268*u,"#564bfa50");
      c.globalAlpha=1;
      glow(c,centerX,centerY,67*u,"#ffc24cbf");
      glow(c,centerX,centerY,24*u,"#fff6bb");
      c.save();c.globalCompositeOperation="source-over";c.translate(centerX,centerY);
      c.rotate(tilt);c.scale(1.34,.66);c.rotate(spin);c.globalAlpha=.72;
      c.drawImage(gas,-side/2,-side/2);c.restore();
      for(let i=0;i<settings.amount;i++){
        const s=stars[i],a=s.a+spin+.14*Math.sin(t*.8+s.r*.009);
        const x=Math.cos(a)*s.r*u*1.34,y=Math.sin(a)*s.r*u*.66;
        const bx=centerX+x*cos-y*sin,by=centerY+x*sin+y*cos;
        const dx=mx-bx,dy=my-by;
        const pull=mouse.active?.72*Math.exp(-(dx*dx+dy*dy)/(34000*u*u)):0;
        // Exact solution of a damped spring, stable even at a low frame rate.
        const decay=Math.exp(-4*dt),cs=Math.cos(6*dt),sn=Math.sin(6*dt);
        const ox=s.dx-dx*pull,oy=s.dy-dy*pull;
        s.dx=dx*pull+decay*(ox*cs+(s.vx+4*ox)*sn/6);
        s.dy=dy*pull+decay*(oy*cs+(s.vy+4*oy)*sn/6);
        s.vx=decay*(s.vx*cs-(4*s.vx+52*ox)*sn/6);
        s.vy=decay*(s.vy*cs-(4*s.vy+52*oy)*sn/6);
        s.x=bx+s.dx;s.y=by+s.dy;
        const depth=.92+.35*Math.sin(a);
        const size=u*s.s*depth*(10+2*Math.sin(i+t*2));
        if(i%53===0){
          c.fillStyle="#badfff6a";c.fillRect(s.x-size*.92,s.y-u*.36,size*1.84,.72*u);
          c.fillRect(s.x-u*.36,s.y-size*.92,.72*u,size*1.84);
        }
        c.drawImage(sprites[s.color],s.x-size,s.y-size,size*2,size*2);
      }
      waves=waves.filter(v=>(v.age+=dt)<1.6);
      for(const v of waves){
        c.globalAlpha=(1-v.age/1.6)**3;
        c.strokeStyle="#a5daff";c.lineWidth=u*(4-2*v.age);
        c.beginPath();c.arc(v.x,v.y,560*u*Math.sqrt(v.age),0,tau);c.stroke();
      }
    }
  };
});
