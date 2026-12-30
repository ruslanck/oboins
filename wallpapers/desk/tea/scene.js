// Local clock and transport follow wall time and audio time independently
// of the simulated daylight cycle and the animation speed.
recordPlayer("tea",(view,w,h,opt,mouse)=>{
  const photo=cover(document.getElementById("painting"),w,h,.46,.39);
  const {x,y,k}=photo,rand=randomSequence(497);
  const u=Math.min(h/900,w/760),X=w*.5,Y=h*.5;
  const haze=layer(270,120,c=>{c.scale(2.25,1);glow(c,60,60,60,"#c6f4f56e");});
  const plume=layer(114,114,c=>glow(c,57,57,57,"#e8ffff6e"));
  const leaf=new Path2D("M0 9 L-1 0 L-7 1 L-6 -1 L-12 -6 L-6 -5 L-7 -10 L-3 -8 L0 -17 L3 -9 L8 -11 L7 -5 L14 -7 L10 -2 L6 1 L8 4 L1 1 Z");
  const leaves=Array.from({length:85},()=>({x:rand()*1913,y:rand()*760,z:.26+rand()**2*.85,a:rand()*TAU,color:["#ff8032","#c93617","#efae56","#a4210d"][rand()*4|0]}));
  let gust=0,hot=0,tx=0,ty=0;
  function burst(px,py){tx=px;ty=py;gust=1;}
  const weekday=new Intl.DateTimeFormat("ru-RU",{weekday:"long"});
  const calendar=new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"long",year:"numeric"});
  const ink="#fff9e9",amber="#ffdc9e";
  const keys=[["prev",-98,152,34],["play",0,152,39],["next",98,152,34]];
  const seek=[-158,316,92];
  const pad=x=>String(x).padStart(2,"0");
  let second=-1,time="",date="",day="",sec="";
  function center(g,s){
    const stamp=Date.now();
    if(second!==Math.floor(stamp/1000)){
      second=Math.floor(stamp/1000);
      const now=new Date(stamp);
      time=pad(now.getHours())+":"+pad(now.getMinutes());
      sec=pad(now.getSeconds());
      date=calendar.format(now);
      day=weekday.format(now).toUpperCase();
    }
    g.save();g.translate(X,Y);g.scale(u,u);
    if(!opt.controls)g.translate(0,53);
    g.save();g.scale(1.38,1);
    glow(g,0,-12,354,"#061927b4");
    if(opt.controls)glow(g,0,85,220,"#08222a80");
    g.restore();
    g.shadowColor="#0b2433c9";g.shadowBlur=10*u;g.shadowOffsetY=2*u;
    const font='"Segoe UI",sans-serif';
    label(g,day,0,-160,17,amber,600,"center",font,4.7);
    for(const dir of [-1,1]){
      g.save();g.scale(dir,1);
      const x=day.length*7+21;
      g.fillStyle=linear(g,x,0,x+62,0,"#ffdc9ed0","#ffdc9e00");
      g.fillRect(x+5,-160,67,1);
      g.translate(x,-160);g.rotate(Math.PI/4);g.fillStyle=amber;g.fillRect(-2,-2,4,4);
      g.restore();
    }
    label(g,time,opt.seconds?-23:0,-81,134,ink,300,"center",font,.8);
    if(opt.seconds)label(g,sec,157,-51,31,amber,400,"center",font);
    label(g,date,0,5,25,ink,400,"center",font,1.3);
    if(opt.controls){
      const title=s.notice||s.song.title;
      const name=!s.notice&&s.song.artist?s.song.artist+" · "+title:title;
      musicText(g,name,0,61,17,ink,600,"center",283);
      g.shadowBlur=0;g.shadowOffsetY=0;
      const side=Math.min(153,name.length*5+23);
      if(!s.notice)for(let i=0;i<8;i++){
        const d=2.5+15*(s.levels[i]+s.levels[i+8])*.5;
        for(const dir of [-1,1])rounded(g,(side+i*4.8)*dir-1.15,61-d*.5,2.3,d,1,amber);
      }
      rounded(g,-158,91,316,2,1,"#e8f4ee70");
      const x=-158+s.fraction*316;
      if(s.fraction>0)rounded(g,-158,90.5,316*s.fraction,3,1.5,amber);
      oval(g,x,92,s.hot==="seek"?6:3.5,s.hot==="seek"?6:3.5,ink);
      for(const [key,cx,cy] of keys){
        const main=key==="play",over=key===s.hot,rad=main?32:24;
        if(over||main&&s.playing)glow(g,cx,cy,rad+27,over?"#ffdb8699":"#ffdc964a");
        g.shadowColor="#05212c69";g.shadowBlur=10*u;g.shadowOffsetY=2*u;
        oval(g,cx,cy,rad,rad,main?(over?"#ffdfa5":ink):over?"#fff4d739":"#09263442");
        g.shadowBlur=g.shadowOffsetY=0;
        if(!main){g.strokeStyle="#fff6dd94";g.lineWidth=1.2;g.stroke();}
        symbol(g,main&&s.playing?"pause":key,cx,cy,main?14:11,main?"#18323a":ink);
      }
    }
    g.restore();
  }
  return {
    ambient:true,
    get keys(){return opt.controls?keys:[];},
    get seek(){return opt.controls?seek:null;},
    point:(px,py)=>[(px-X)/u,(py-Y)/u],
    tap(dx,dy){
      const px=(X+dx*u-x)/k,py=(Y+dy*u-y)/k;
      if(Math.hypot((px-1453)*.74,py-651)<108)hot=1;
      else burst(px,py);
    },
    draw(g,s){
      const {t,dt}=s;
      gust*=Math.exp(-1.28*dt);hot*=Math.exp(-.59*dt);
      const day=Daylight.sun*Daylight.strength,night=Daylight.night*Daylight.strength;
      g.drawImage(photo.buffer,0,0);
      g.fillStyle="rgba(1,15,51,"+(.48*night)+")";g.fillRect(0,0,w,h);
      g.save();g.translate(x,y);g.scale(k,k);
      g.save();g.globalCompositeOperation="screen";
      g.globalAlpha=(.28+.67*night)*(.93+.07*Math.sin(t*5));
      glow(g,297,159,230,"#ff9132cc");glow(g,297,147,85,"#ffcb71");
      g.globalAlpha=.35+night*.65;
      for(const [a,b] of [[462,478],[764,559],[1296,531],[1431,484],[1028,627]])glow(g,a,b,28,"#ffb34e99");
      for(let j=0;j<9;j++){
        g.globalAlpha=.08+.21*day;
        g.drawImage(haze,288+(j*180+t*8)%1100,337+Math.sin(j*12.3+t*.21)*74,541,137);
      }
      for(let i=0;i<61;i++){
        const f=(t*.19+i/61)%1,a=Math.sin(i*12.47);
        const sx=1451+(24+18*f)*a+Math.sin(t*1.6-f*6+a)*f*31;
        const sy=602-f*(136+80*hot)-8*a;
        const d=23+67*f+hot*24;
        g.globalAlpha=(.30+.35*hot)*Math.sin(f*Math.PI)*(1-f);
        g.drawImage(plume,sx-d*.5,sy-d*.5,d,d);
      }
      if(hot>.015){
        g.globalAlpha=hot;
        glow(g,1451,597,121,"#ffdb7256");
        g.beginPath();g.ellipse(1451,600,92*(1-hot),12*(1-hot),0,0,TAU);
        g.strokeStyle="#fff6ad";g.lineWidth=1.5;g.stroke();
      }
      g.restore();
      const mx=(mouse.x-x)/k,my=(mouse.y-y)/k;
      for(let i=0;i<Math.min(leaves.length,opt.amount);i++){
        const p=leaves[i],phase=t*1.34+p.a;
        const dx=p.x-tx,dy=p.y-ty;
        const strength=gust*1230/Math.max(80,Math.hypot(dx,dy));
        const hover=mouse.active?Math.exp(-((p.x-mx)**2+(p.y-my)**2)/50000):0;
        p.x+=dt*(-32*p.z+19*Math.sin(phase)+dx*strength+(p.x-mx)*hover*2);
        p.y+=dt*(18+p.z*35+12*Math.sin(phase*1.74)+dy*strength-hover*104);
        if(p.x<-20||p.y>862||p.x>1960||p.y<-135){p.x=rand()*1913;p.y=-38;}
        g.save();g.translate(p.x,p.y);g.rotate(p.a+Math.sin(phase)+gust);g.scale(p.z*Math.cos(phase),p.z);
        g.globalAlpha=.39+.51*Math.min(1,p.z);g.fillStyle=p.color;g.fill(leaf);
        g.restore();
      }
      g.restore();
      center(g,s);
    }
  };
},{fps:30,amount:37,seconds:false,controls:true});
