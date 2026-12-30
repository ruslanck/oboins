// The interval is measured against the clock. Wallpaper frame rate, speed
// and Lively's automatic suspension never change the duration of a minute.
studio({amount:37,focus:25,rest:5,timer:true},(g,w,h,opt,mouse,session)=>{
  const photo=cover(document.getElementById("painting"),w,h,.46,.39);
  const {x,y,k}=photo,rand=randomSequence(497);
  const state=session||{part:"focus",ms:opt.focus*60000,until:0,rounds:0,finished:false};
  const u=Math.min(h/820,w/1020),X=w*.5,Y=h*.389;
  const haze=layer(270,120,c=>{c.scale(2.25,1);glow(c,60,60,60,"#c6f4f56e");});
  const plume=layer(114,114,c=>glow(c,57,57,57,"#e8ffff6e"));
  const leaf=new Path2D("M0 9 L-1 0 L-7 1 L-6 -1 L-12 -6 L-6 -5 L-7 -10 L-3 -8 L0 -17 L3 -9 L8 -11 L7 -5 L14 -7 L10 -2 L6 1 L8 4 L1 1 Z");
  const leaves=Array.from({length:85},()=>({x:rand()*1913,y:rand()*760,z:.26+rand()**2*.85,a:rand()*TAU,color:["#ff8032","#c93617","#efae56","#a4210d"][rand()*4|0]}));
  let gust=0,hot=0,tx=0,ty=0;
  function burst(px,py){tx=px;ty=py;gust=1;}
  function reset(advance){
    if(advance)state.part=state.part==="focus"?"rest":"focus";
    state.ms=opt[state.part]*60000;state.until=0;state.finished=false;
  }
  function toggle(){
    if(state.until){
      state.ms=Math.max(0,state.until-Date.now());state.until=0;
    }else{
      state.finished=false;state.until=Date.now()+state.ms;
    }
  }
  function clock(){
    if(!state.until)return;
    state.ms=Math.max(0,state.until-Date.now());
    if(!state.ms){
      if(state.part==="focus")state.rounds++;
      reset(true);state.finished=true;
      burst((X-x)/k,(Y-y)/k);hot=1;
    }
  }
  function timer(){
    const total=Math.ceil(state.ms/1000);
    const text=String(Math.floor(total/60)).padStart(2,"0")+":"+String(total%60).padStart(2,"0");
    const focus=state.part==="focus",ink=focus?"#fffae8":"#b9fff4";
    g.save();g.translate(X,Y);g.scale(u,u);
    g.save();g.scale(1.37,1);glow(g,0,9,230,"#081e2f94");g.restore();
    g.shadowColor="#10233599";g.shadowBlur=7*u;
    const hint=state.finished?(focus?"ОТДЫХ ЗАВЕРШЁН":"ВРЕМЯ ОТДОХНУТЬ"):focus?"ФОКУС":"ПЕРЕРЫВ";
    label(g,hint,0,-94,18,ink,600,"center","Segoe UI",4);
    label(g,text,0,-25,92,ink,300,"center","Segoe UI",1);
    g.shadowBlur=0;
    rounded(g,-135,41,270,3,2,"#f8ffed44");
    rounded(g,-135,41,270*clamp01(state.ms/(opt[state.part]*60000)),3,2,ink);
    g.translate(0,94);
    const near=mouse.active&&Math.hypot(mouse.x-X,mouse.y-Y-94*u)<38*u;
    oval(g,0,1,29,29,near?"#fffcef":"#fffcece0");
    g.fillStyle="#213636";
    if(state.until){g.fillRect(-8,-9,5,20);g.fillRect(3,-9,5,20);}
    else g.fill(new Path2D("M-6 -10 L11 1 L-6 12Z"));
    g.lineWidth=2.3;g.strokeStyle=ink;g.lineCap="round";
    g.beginPath();g.arc(-85,0,11,-2.36,2.95);g.stroke();
    g.stroke(new Path2D("M-94 -15V-6H-85 M79 -8L89 0L79 8 M94 -9V9"));
    if(state.rounds)label(g,"ЗАВЕРШЕНО  "+state.rounds,0,55,14,ink,600,"center","Segoe UI",2);
    g.restore();
  }
  return {
    snapshot:()=>state,
    change(key){if(key===state.part&&!state.until)reset(false);},
    click(px,py){
      clock();
      if(opt.timer){
        const dx=(px-X)/u,dy=(py-Y)/u;
        if(Math.abs(dy-94)<34&&Math.abs(Math.abs(dx)-85)<37){reset(dx>0);return;}
        if((Math.abs(dx)<147&&dy>-120&&dy<61)||Math.hypot(dx,dy-94)<41){toggle();return;}
      }
      px=(px-x)/k;py=(py-y)/k;
      if(Math.hypot((px-1453)*.74,py-651)<108)hot=1;
      else burst(px,py);
    },
    draw(t,dt){
      clock();gust*=Math.exp(-1.28*dt);hot*=Math.exp(-.59*dt);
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
      if(opt.timer)timer();
    }
  };
});
