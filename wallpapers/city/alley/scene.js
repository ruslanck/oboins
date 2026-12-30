studio({amount:66,mist:45},(g,w,h,opt,mouse)=>{
  const photo=cover(document.getElementById("painting"),w,h,.58,.35);
  const {buffer,x,y,k}=photo,rand=randomSequence(1488),u=h/820;
  // Condensation is updated on a smaller surface. Blurring the source
  // once keeps the per-frame cost independent of the chosen blur radius.
  const scale=Math.min(1,930/w),W=Math.round(w*scale),H=Math.round(h*scale);
  const cloudy=layer(W,H,b=>{
    b.filter="blur(7px)";b.drawImage(buffer,-8,-8,W+16,H+16);b.filter="none";
    b.fillStyle="#7296ac38";b.fillRect(0,0,W,H);grain(b,W,H,.16);
  });
  const glass=layer(W,H,b=>b.drawImage(cloudy,0,0)),fog=glass.getContext("2d");
  const steam=layer(90,90,b=>glow(b,45,45,45,"#e2dbcc77"));
  const beads=Array.from({length:300},()=>({x:rand()*w,y:rand()*h,r:(1.3+rand()**3*6)*u,
    seed:rand()*29,age:rand()*4,v:0,run:rand()*6,alpha:rand()}));
  const rain=Array.from({length:1000},()=>({x:rand()*w,y:rand()*h,z:rand()}));
  let gust=0,last=null,lastTime=-100,now=0;
  let rings=[];
  function wipe(x1,y1,x2,y2,r){
    fog.save();fog.globalCompositeOperation="destination-out";
    fog.lineCap="round";fog.scale(scale,scale);
    fog.strokeStyle="#000d";fog.lineWidth=r*2;fog.beginPath();fog.moveTo(x1,y1);fog.lineTo(x2+.1,y2);fog.stroke();
    fog.lineWidth=r*2.35;fog.strokeStyle="#0005";fog.stroke();fog.restore();
    for(const d of beads)if((d.x-x2)**2+(d.y-y2)**2<r*r){
      d.alpha=0;d.y=-rand()*h*.12;d.x=rand()*w;d.run=0;d.v=100;
    }
  }
  function move(X,Y){
    if(last&&now-lastTime<.11)wipe(...last,X,Y,(mouse.down?54:21)*u);
    else wipe(X,Y,X,Y,21*u);
    last=[X,Y];lastTime=now;
  }
  return {move,
    click(X,Y){
      rings.push({x:X,y:Y,age:0});if(rings.length>6)rings.shift();
      wipe(X,Y,X,Y,55*u);
    },
    draw(t,dt){
      now=t;
      const day=Daylight.sun*Daylight.strength;
      g.drawImage(buffer,0,0);
      g.save();g.translate(x,y);g.scale(k,k);g.globalCompositeOperation="screen";
      g.globalAlpha=day*.63;glow(g,1310,119,580,"#67b7e5b3");
      glow(g,1370,229,310,"#ffeaaa9a");
      for(const [a,b,r] of [[1757,185,158],[1614,283,88],[1534,346,64],[409,516,154],[839,497,112]]){
        g.globalAlpha=(.56+.07*Math.sin(t*2+a)+.23*Math.cos(t*3.1+b))*(1-.59*day);
        glow(g,a,b,r,"#ff6c2295");
      }
      for(let j=0;j<20;j++){
        const f=(t*.24+j*.05)%1,r=28+73*f;
        g.globalAlpha=.27*(1-f);
        g.drawImage(steam,723+Math.sin(j+t*2)*8-f*38-r*.5,365-113*f-r*.5,r,r);
      }
      for(let j=0;j<opt.amount*1.6;j++){
        const a=t*1.65+j*399.721,f=a%1,z=((j*.2769+Math.floor(a)*.384)%1)**1.35;
        const yy=443+375*z,xx=1419+((j*54.7854)%1-.68)*(121+1435*z);
        const size=(2+18*z)*f;
        g.strokeStyle="#fff6da";g.lineWidth=.9;
        g.globalAlpha=(1-f)*.46;
        g.beginPath();g.ellipse(xx,yy,size,size*(.094+z*.135),0,0,TAU);g.stroke();
        if(f<.35)oval(g,xx+7*f,yy-9*z*Math.sin(f*8),.9,1.3,"#ffe4b9");
      }
      g.restore();
      gust=approach(gust,mouse.active?(mouse.x/w-.5)*.51:.09,2.4,dt);
      g.beginPath();
      for(let j=0;j<10*opt.amount;j++){
        const p=rain[j],len=(5+29*p.z)*u,dy=(.4+p.z)*h*dt;
        p.x=(p.x+gust*dy+w)%w;p.y=(p.y+dy)%(h+len);
        g.moveTo(p.x,p.y);g.lineTo(p.x-gust*len,p.y-len);
      }
      g.lineWidth=.78*u;g.strokeStyle="#bee5ff37";g.stroke();
      fog.globalAlpha=1-Math.exp(-dt*.26);
      fog.drawImage(cloudy,0,0);
      for(const r of rings){
        r.age+=dt;
        const rad=(1-Math.exp(-r.age*3))*h*.325;
        if(r.age<.85)wipe(r.x,r.y,r.x,r.y,rad);
        g.save();g.globalAlpha=Math.max(0,.37*(1-r.age/1.26));g.strokeStyle="#8dd8ff";
        g.lineWidth=1.6*u;g.beginPath();g.arc(r.x,r.y,rad,0,TAU);g.stroke();
        g.restore();
      }
      rings=rings.filter(r=>r.age<1.26);
      if(opt.mist>0){g.globalAlpha=opt.mist/100;g.drawImage(glass,0,0,w,h);g.globalAlpha=1;}
      // Heavy droplets slide, leaving a temporary clear trail in the fog.
      for(let i=0;i<opt.amount*3;i++){
        const p=beads[i],r=p.r;
        p.age+=dt;p.alpha=Math.min(1,p.alpha+dt);
        if(p.age>p.run){
          p.v=Math.min(130,p.v+dt*108);
          const old=p.y;p.y+=p.v*u*dt;p.x+=Math.sin(t*7+p.seed)*p.v*.08*u*dt;
          if(opt.mist>0&&r>3*u&&old>0){
            fog.save();fog.globalCompositeOperation="destination-out";fog.globalAlpha=.39;
            fog.fillRect((p.x-r*.55)*scale,old*scale,r*1.1*scale,Math.max(1,(p.y-old)*scale));fog.restore();
          }
          if(p.y>h+r||p.age>p.run+6){
            p.y=rand()*h;p.x=rand()*w;p.v=p.age=p.alpha=0;p.run=rand()*5;
          }
        }
        if(p.y<0)continue;
        g.globalAlpha=p.alpha*.76;
        g.save();g.translate(p.x,p.y);
        g.scale(1,1+.0028*p.v);g.beginPath();g.arc(0,0,r,0,TAU);g.clip();
        // Inverted street highlights refract through the curved surface.
        g.scale(-1,-1);g.drawImage(buffer,p.x-r*4,p.y-r*5,r*8,r*9,-r,-r,r*2,r*2);
        g.scale(1,-1);
        g.fillStyle="#03081455";g.fillRect(-r,-r,2*r,1.2*r);
        oval(g,r*.24,-r*.51,r*.33,r*.137,"#effaffd1",.46);
        g.beginPath();g.arc(0,0,r*.87,.43,2.17);g.strokeStyle="#edfaff94";g.lineWidth=r*.14;g.stroke();
        g.restore();
      }
    }};
});
