// The camera faces selenographic longitude zero. Cache a projected atlas,
// including the surface normals. Only a change of phase needs new shading.
function lunarAtlas(size){
  const n=Math.max(100,Math.min(960,Math.round(size)));
  const map=document.getElementById("lroc");
  const source=layer(map.naturalWidth,map.naturalHeight,c=>c.drawImage(map,0,0));
  const tex=source.getContext("2d").getImageData(0,0,source.width,source.height).data;
  const W=source.width,H=source.height;
  const canvas=layer(n,n,()=>{}),c=canvas.getContext("2d"),im=c.createImageData(n,n);
  const nx=new Float32Array(n*n),nz=new Float32Array(n*n),albedo=new Uint8ClampedArray(n*n*3);
  for(let j=0;j<n;j++){
    const y=(j+.5)*2/n-1;
    const v=Math.floor(H*(.5+Math.asin(y)/Math.PI));
    for(let i=0;i<n;i++){
      const p=i+j*n,x=(i+.5)*2/n-1,z=1-x*x-y*y;
      if(z<=0)continue;
      nx[p]=x;nz[p]=Math.sqrt(z);
      const u=Math.floor(W*(.5+Math.atan2(x,nz[p])/TAU)),s=4*(u+W*v);
      for(let k=0;k<3;k++)albedo[3*p+k]=Math.max(18,tex[s+k]*1.18-12);
      im.data[4*p+3]=255*Math.min(1,z*n*.32);
    }
  }
  source.width=source.height=1;
  let previous;
  return phase=>{
    if(previous===phase)return canvas;
    previous=phase;
    const dx=Math.sin(TAU*phase),dz=-Math.cos(TAU*phase),rgba=im.data;
    for(let i=0;i<n*n;i++){
      if(!nz[i])continue;
      const light=Math.max(0,dx*nx[i]+dz*nz[i]);
      const value=Math.sqrt(light)*(.84+.29*nz[i])+.119;
      rgba[4*i]=4+albedo[3*i]*value;
      rgba[4*i+1]=12+albedo[3*i+1]*value;
      rgba[4*i+2]=25+albedo[3*i+2]*value;
    }
    c.putImageData(im,0,0);return canvas;
  };
}

studio({amount:85,dates:true,southern:false},(g,w,h,opt,mouse,prev)=>{
  const rand=randomSequence(4518),k=Math.min(h/900,w/960),u=Math.min(h,w);
  const r=Math.min(w*.285,h*.254),cx=w*.5,render=lunarAtlas(2*r+1);
  const trackY=h*.868,unit=89*k;
  const sky=layer(w,h,c=>{
    c.fillStyle=linear(c,0,0,w,h,"#061326","#111932","#040918");c.fillRect(0,0,w,h);
    glow(c,w*.73,h*.23,u*.85,"#112e56c0");glow(c,w*.15,h*.91,u*.62,"#3d41575f");
    c.save();c.translate(w*.5,h*.4);c.rotate(-.29);c.scale(1,.48);
    for(let i=0;i<780;i++){
      const x=(rand()-.5)*w*1.35,y=(rand()+rand()-1)*u*.5-Math.cos(x/u*3)*u*.18;
      glow(c,x,y,u*(.01+.26*rand()**3),["#65bed905","#95bade08","#4822380c","#00041519"][i%4]);
    }
    c.restore();grain(c,w,h,.14);
  });
  const stars=Array.from({length:1550},(_,i)=>({x:w*rand(),y:h*rand(),s:(.3+rand()**6*1.55)*Math.max(.67,k),a:rand()*TAU,d:.5+rand()*1.2}));
  const comets=[];
  const days=["ВС","ПН","ВТ","СР","ЧТ","ПТ","СБ"];
  const fmt=new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"long",year:"numeric"});
  let offset=prev?.offset||0,current,phase=0,goal=0,info="",fraction=0,last="",date,week,px=0,py=0;
  let shower=8;
  function refresh(){
    const today=new Date(Date.now());
    const key=Math.floor(today.getTime()/600000)+"/"+offset+"/"+today.getDate();
    if(last===key)return;
    last=key;
    const step=n=>new Date(today.getFullYear(),today.getMonth(),today.getDate()+offset+n,today.getHours(),today.getMinutes());
    week=Array.from({length:7},(_,i)=>step(i-3));
    date=week[3];
    current=SunCalc.getMoonIllumination(date);
    goal=current.phase;
    if(goal-phase>.5)phase+=1;
    if(goal-phase<-.5)phase-=1;
    fraction=Math.round(current.fraction*100);
    info=fraction<=1?"Новолуние":fraction>=99?"Полнолуние":
      Math.abs(fraction-50)<3?(goal<.5?"Первая четверть":"Последняя четверть"):
      (goal<.5?"Растущая Луна":"Убывающая Луна");
  }
  refresh();phase=goal;
  function meteor(x,y,count){
    for(let i=0;i<count && comets.length<25;i++){
      comets.push({x:x+(i?rand()-.5:0)*u*.43,y:y+(i?rand()-.5:0)*u*.32,t:-i*.12,slant:.26+rand()*.32,s:u*(.37+rand()*.39)});
    }
  }
  function cy(){return h*(opt.dates?.39:.5);}
  function hit(x,y){
    return opt.dates&&Math.abs(y-trackY)<unit*.57?Math.round((x-cx)/unit):9;
  }
  function calendar(){
    label(g,info+"   ·   "+fraction+" %",cx,h*.722,34*k,"#fef3df",400,"center");
    label(g,fmt.format(date)+(offset?"":"   ·   сегодня"),cx,h*.767,19*k,"#b7cde4",400,"center");
    for(let i=-4;i<=4;i++){
      const x=cx+i*unit,y=trackY,on=mouse.active&&hit(mouse.x,mouse.y)===i;
      if(!i||on)rounded(g,x-unit*.419,y-.48*unit,.838*unit,.96*unit,17*k,!i?"#b3d5ff19":"#cce8ff0b",!i?"#bce3ff94":"#bae6ff44",k);
      if(Math.abs(i)===4){
        const d=Math.sign(i)*7*k;
        g.beginPath();g.moveTo(x-d/2,y-1.6*Math.abs(d));g.lineTo(x+d,y);g.lineTo(x-d/2,y+1.6*Math.abs(d));
        g.strokeStyle=on?"#ffffff":"#859aba";g.lineWidth=2*k;g.stroke();continue;
      }
      const day=week[i+3];
      label(g,days[day.getDay()],x,y-16*k,14*k,i?"#8eacce":"#eec18f",600,"center");
      label(g,day.getDate(),x,y+11*k,25*k,i?"#c4d2ec":"#fff2e3",500,"center");
    }
  }
  return {
    snapshot:()=>({offset}),
    rate:()=>comets.length||Math.abs(phase-goal)>.0001?30:14,
    click(x,y){
      const idx=hit(x,y);
      if(Math.abs(idx)<=4){
        offset+=Math.abs(idx)===4?Math.sign(idx)*7:idx;refresh();
      }else if(Math.hypot(x-cx,y-cy())<r*1.08){
        offset=0;refresh();meteor(cx+r*.7,cy()-r*.65,3);
      }else meteor(x,y,7);
    },
    draw(t,dt){
      refresh();
      phase=approach(phase,goal,6.1,dt);
      if(Math.abs(phase-goal)<.00014)phase=goal;
      px=approach(px,mouse.active?mouse.x/w-.5:0,3.8,dt);
      py=approach(py,mouse.active?mouse.y/h-.5:0,3.8,dt);
      const y=cy();
      g.drawImage(sky,0,0);
      if(Daylight.sun>0){g.globalAlpha=Daylight.sun*Daylight.strength;glow(g,w*Daylight.x,0,h*.9,"#43809563");g.globalAlpha=1;}
      g.fillStyle="#e1edff";
      for(let i=0;i<Math.min(stars.length,opt.amount*11);i++){
        const a=stars[i],x=a.x-px*a.d*22*k,Y=a.y-py*a.d*17*k;
        g.globalAlpha=(.46+.33*Math.sin(t*a.d+a.a))*(1-.45*smoothstep(h*.53,h*.83,Y));
        g.fillRect(x,Y,a.s,a.s);
        if(i%37===1)glow(g,x,Y,a.s*8,"#9fcbffa6");
      }
      g.globalAlpha=1;
      shower-=dt;
      if(shower<0){if(opt.amount)meteor(w*(.15+rand()*.7),h*(.15+rand()*.23),1);shower=10+rand()*22;}
      for(let i=comets.length-1;i>=0;i--){
        const a=comets[i];a.t+=dt;
        if(a.t<0)continue;
        if(a.t>1.3){comets.splice(i,1);continue;}
        const dx=a.s*a.t,x=a.x-dx,Y=a.y+dx*a.slant,len=Math.min(dx,a.s*.44);
        g.globalAlpha=Math.sin(a.t/1.3*Math.PI);
        g.strokeStyle=linear(g,x,Y,x+len,Y-len*a.slant,"#e8ffff","#99d3ff62","#428bff00");
        g.lineWidth=1.6*k;g.beginPath();g.moveTo(x,Y);g.lineTo(x+len,Y-len*a.slant);g.stroke();
        glow(g,x,Y,13*k,"#ceeaffed");
      }
      g.globalAlpha=1;
      glow(g,cx,y,r*1.7,"#76abef32");
      glow(g,cx+Math.sin(phase*TAU)*r*.85,y,r*.94,"#a4cdf53b");
      g.save();g.translate(cx,y);if(opt.southern)g.rotate(Math.PI);
      g.drawImage(render(phase),-r,-r,r*2,r*2);g.restore();
      g.strokeStyle="#b1d5ff40";g.lineWidth=Math.max(.65,k);
      g.beginPath();g.arc(cx,y,r,0,TAU);g.stroke();
      if(opt.dates)calendar();
    }
  };
});
