// Every track tiles at a different speed. All scenery except the sky, snow,
// reflections and lineside posts is painted just once for each window size.
studio({amount:72,wire:true,steam:true},(g,w,h,opt,mouse,prev)=>{
  const photo=document.getElementById("painting"),rand=randomSequence(439);
  const W=1672,H=941,k=Math.min(w/W,h/H),dy=(h-H*k)/2;
  const xmap=x=>x<390?x*k:x>1282?w-(W-x)*k:390*k+(x-390)*(w-780*k)/892;
  const frame=layer(w,h,c=>{
    c.fillStyle="#140f0b";c.fillRect(0,0,w,Math.ceil(dy));c.fillRect(0,Math.floor(h-dy),w,Math.ceil(dy));
    const slices=[0,390,1282,W];
    for(let i=0;i<3;i++){
      const a=slices[i],b=slices[i+1];
      c.drawImage(photo,a,0,b-a,H,Math.floor(xmap(a)),dy,Math.ceil(xmap(b))-Math.floor(xmap(a)),H*k);
    }
    if(dy>0){
      c.drawImage(photo,0,0,W,8,0,0,w,dy+.5);
      c.drawImage(photo,0,H-8,W,8,0,h-dy-.5,w,dy+1);
    }
  });
  const vw=w/k; // design scale (one carriage is 941 units tall)
  const clouds=Array.from({length:185},()=>({x:rand(),y:rand()*455+125,s:rand()}));
  const snow=Array.from({length:160},()=>({x:vw*rand(),y:rand()*960,s:rand(),p:rand()*TAU}));
  function pine(c,x,y,size,ink,light){
    c.fillStyle=ink;c.fillRect(x-size*.014,y-size,size*.028,size);
    for(let i=0;i<9;i++){
      const a=(i+1)/10,r=size*a*(.15+rand()*.1),Y=y-size+a*size*.8;
      c.beginPath();c.moveTo(x,Y-size*.16);
      for(let j=0;j<=10;j++){
        const s=(j-5)/5;
        c.lineTo(x+s*r,Y+(Math.abs(s)*.18+rand()*.07)*size);
      }
      c.closePath();c.fill();
      if(light){
        c.beginPath();c.moveTo(x,Y-size*.15);c.lineTo(x-r,Y+.15*size);c.lineTo(x,Y);c.fillStyle=light;c.fill();c.fillStyle=ink;
      }
    }
  }
  function ridge(y,amp,frequency){
    const shift=rand()*6.28,levels=[];
    for(let x=0;x<=2048;x++)levels.push(y+amp*(Math.sin(TAU*x/2048*frequency+shift)+.3*Math.sin(TAU*x/2048*7)+.19*Math.sin(TAU*x/2048*13)+.043*Math.sin(TAU*x/2048*89)+(rand()-.5)*.045));
    levels[2048]=levels[0];
    return levels;
  }
  function strip(c,path,color){
    c.fillStyle=color;c.beginPath();c.moveTo(0,964);
    for(let x=0;x<=2048;x++)c.lineTo(x,path[x]);
    c.lineTo(2048,964);c.closePath();c.fill();
  }
  const alps=layer(2048,790,c=>{
    const a=ridge(461,78,3);
    strip(c,a,linear(c,0,336,0,615,"#6e8aa3","#8faac1","#aac1cb"));
    for(let x=0;x<2048;x++){
      const b=a[x],shade=a[Math.min(2048,x+13)]-a[Math.max(0,x-13)],n=Math.min(1,Math.max(0,(560-b)/140));
      c.fillStyle=shade<2?"#f9fcffcf":"#cce2f199";
      const cap=n*(31+rand()*11+10*Math.sin(x*.038)+11*Math.cos(x*.13)+9*Math.sin(x*.22));
      c.fillRect(x,b,1.15,cap);
      if(shade<0){c.fillStyle="#afc7d744";c.fillRect(x,b+cap,1.2,cap*1.35);}
    }
    c.fillStyle=linear(c,0,410,0,604,"#c0ddee00","#cee3efa6");c.fillRect(0,410,2048,200);
    const b=ridge(527,60,2);
    strip(c,b,linear(c,0,465,0,625,"#657e8d","#b0cad5"));
    for(let x=0;x<2048;x+=4)pine(c,x,b[x]+3,5+rand()*23,"#627f93");
    grain(c,2048,790,.17);
  });
  const town=[];
  const lake=layer(2048,790,c=>{
    const p=ridge(572,29,4);
    strip(c,p,"#345974");
    for(let x=0;x<2048;x+=5)pine(c,x,p[x]+4,12+rand()**2*36,"#33546a","#7195ab");
    c.fillStyle=linear(c,0,575,0,620,"#667c9000","#acc3d4");c.fillRect(0,575,2048,45);
    c.fillStyle=linear(c,0,616,0,754,"#587794","#c5e0e5","#9ab9d7");c.fillRect(0,616,2048,180);
    for(let i=0;i<1650;i++){c.fillStyle=i%3?"#dce7ff4b":"#73899550";c.fillRect(rand()*2048,rand()*137+616,rand()*50,rand()*1.7+.3);}
    for(let i=0;i<32;i++){
      const x=35+rand()*1970,y=607+rand()*8,s=8+rand()*18;
      c.fillStyle="#253447";c.fillRect(x,y-s*.65,s,s*.65);
      c.beginPath();c.moveTo(x-s*.2,y-s*.61);c.lineTo(x+s*.5,y-s*1.1);c.lineTo(x+s*1.2,y-s*.61);c.closePath();
      c.fillStyle="#c2d6e5";c.fill();
      town.push([x,y,s]);
      c.fillStyle="#ffdc8a";c.fillRect(x+s*.21,y-s*.41,s*.15,s*.2);
      c.fillRect(x+s*.63,y-s*.41,s*.15,s*.2);
      glow(c,x+s*.5,y-s*.3,s,"#ffaf415e");
      for(let j=0;j<8;j++){c.fillStyle="#ffd39267";c.fillRect(x+rand()*s*.61,619+rand()*33,3+rand()*6,1);}
    }
  });
  const grove=layer(2048,790,c=>{
    const p=ridge(717,29,3);strip(c,p,"#557386");
    for(let i=0;i<310;i++){
      const x=Math.floor(rand()*2048),s=rand()**3*108+20;
      for(const off of [0,-2048,2048])if(x+off>-45&&x+off<2093)pine(c,x+off,p[x]+9,s,"#192e42","#608197");
    }
    strip(c,ridge(734,19,3),"#a3b8c2");
  });
  const spruce=layer(2048,790,c=>{
    for(const x of [180,274,338,1176,1228,1820])pine(c,x,821,170+rand()*341,"#0e2031","#2e495f");
  });
  const glints=layer(w,h,c=>{
    c.translate(0,dy);c.scale(k,k);
    c.fillStyle=linear(c,194,0,vw-194,0,"#06142c91","#879cac00","#b9e5fe0f","#c9dcee00","#06142c9a");c.fillRect(190,100,vw-380,640);
    glow(c,vw-326,199,258,"#f8b05432");
    oval(c,vw-361,224,31,55,"#ffd98813");
    c.fillStyle=linear(c,0,124,0,723,"#0307139f","#06173100","#25476600","#9ac7ff12","#00020c63");c.fillRect(196,123,vw-398,609);
  });
  const darkPeaks=layer(2048,790,()=>{}),darkLake=layer(2048,790,()=>{});
  let tint=-1;
  function twilightView(night){
    if(night===tint)return;
    tint=night;
    for(const [bg,base] of [[darkPeaks,alps],[darkLake,lake]]){
      const c=bg.getContext("2d");c.clearRect(0,0,2048,790);c.drawImage(base,0,0);
      c.globalCompositeOperation="source-atop";
      c.fillStyle="rgba(3,14,46,"+(.58*night)+")";c.fillRect(0,0,2048,790);
      c.globalCompositeOperation="source-over";
      if(bg===darkLake&&night){
        c.globalAlpha=night;
        for(const [x,y,s] of town){
          c.fillStyle="#ffe6a3";
          c.fillRect(x+s*.21,y-s*.41,s*.15,s*.2);
          c.fillRect(x+s*.63,y-s*.41,s*.15,s*.2);
          glow(c,x+s*.5,y-s*.36,s*1.35,"#ffaf5454");
          c.fillStyle="#ffc06c43";
          for(let j=0;j<7;j++)c.fillRect(x+Math.sin(j*j)*3+s*.17,620+j*3,3+s*.22,1.3);
        }
        c.globalAlpha=1;
      }
    }
  }
  function track(buffer,speed,bob){
    const shift=-((dist*speed)%2048);
    for(let x=shift;x<vw;x+=2048)g.drawImage(buffer,Math.floor(x),bob);
  }
  let dist=prev?.dist||0,stop=!!prev?.stop,v=stop?0:1,boost=0,wind=0;
  let snap=prev?.snap||null,trigger=0,slide=0,expose=0;
  return {
    snapshot:()=>({dist,stop,snap}),
    rate:()=>stop&&v<.04&&!trigger&&!slide?15:30,
    click(x,y){
      y=(y-dy)/k;
      if(y>719&&x>w-449*k){trigger=1;return;}
      if(y>696&&x<411*k){stop=!stop;boost=0;return;}
      if(y>662&&snap&&Math.abs(x-w*.5)<265*k){snap=null;return;}
      stop=false;boost=2.8;
    },
    draw(t,dt){
      const sun=Daylight.sun,night=Daylight.night,twilight=Daylight.dawn+Daylight.dusk;
      boost=Math.max(0,boost-dt);
      v=approach(v,stop?0:1+1.6*smoothstep(0,1.8,boost),2.15,dt);dist+=dt*v*308;
      wind=approach(wind,mouse.active?mouse.x/w-.5:0,3,dt);
      const bob=v*(.75*Math.sin(t*7)+.45*Math.sin(t*32));
      g.save();g.translate(0,dy);g.scale(k,k);
      g.fillStyle=linear(g,0,113,0,566,"#081d42","#235487","#a2b3cc");g.fillRect(0,0,vw,941);
      g.globalAlpha=sun;g.fillStyle=linear(g,0,113,0,563,"#5589ab","#a8d7e8","#fff5dd");g.fillRect(0,0,vw,941);
      if(twilight){g.globalAlpha=twilight;g.fillStyle=linear(g,0,150,0,565,"#573f7d","#f67e6b","#fce2ab");g.fillRect(0,0,vw,941);}
      g.globalAlpha=night;
      for(const s of clouds){g.fillStyle="#f1fbffbb";g.fillRect(vw*s.x,s.y,s.s*2,s.s*2);}
      g.globalAlpha=1;
      const X=vw*(.63+.12*Math.sin(Daylight.hour*TAU/24))+wind*40,Y=272+twilight*100;
      glow(g,X,Y,224,sun>.5?"#fff0c5d5":"#a6d9fd8b");oval(g,X,Y,43,43,sun>.5?"#fffae7":"#d6eeff");
      for(let i=0;i<54;i++){
        const s=clouds[i],x=((s.x*vw+vw-dist*.013%vw)%vw);
        oval(g,x,282+s.y*.31,100*s.s+25,8*s.s+1,"#e2ddfd13");
      }
      twilightView(night);track(darkPeaks,.027,bob*.15);track(darkLake,.091,bob*.26);
      track(grove,.53,bob*.46);
      if(opt.wire){
        for(let x=-(dist*1.62%1350);x<vw+1350;x+=1350){
          g.strokeStyle="#112232b3";g.lineWidth=2;
          for(const y of [232,265]){
            g.beginPath();g.moveTo(x-1350,y+bob);g.quadraticCurveTo(x-675,y+89+bob,x,y+bob);g.stroke();
          }
          g.fillStyle="#172132";g.fillRect(x,181+bob,18,592);g.fillRect(x-58,234+bob,140,11);g.fillRect(x-28,263+bob,86,8);
          g.fillStyle="#526876";g.fillRect(x+12,185+bob,4,595);
          for(let j=-1;j<2;j++)g.fillRect(x+j*47,217+bob,11,15);
          g.fillStyle="#cb884c";g.fillRect(x,553,18,15);
        }
      }
      track(spruce,1.91,bob);
      g.globalAlpha=night;g.fillStyle=linear(g,0,455,0,751,"#02071700","#02071712","#02071759");g.fillRect(0,455,vw,325);g.globalAlpha=1;
      g.lineWidth=1.6;
      for(let i=0;i<Math.min(opt.amount,snow.length);i++){
        const p=snow[i],z=.4+1.7*p.s;
        p.x-=dt*z*(v*225+wind*74+22*Math.sin(t+p.p));
        p.y+=dt*(22+29*z);
        if(p.x<-20)p.x+=vw+40;if(p.x>vw+20)p.x-=vw+40;
        if(p.y>821)p.y-=721;
        g.strokeStyle="rgba(240,249,255,"+(.2+.26*z)+")";
        g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x+z*(v*5+wind*2),p.y-2);g.stroke();
      }
      g.restore();
      if(trigger){
        trigger=0;expose=1;slide=1;
        snap=layer(360,209,c=>c.drawImage(g.canvas,w*.5-469*k,dy+156*k,936*k,544*k,0,0,360,209));
      }
      g.drawImage(glints,0,0);g.drawImage(frame,0,0);
      if(expose>0){
        g.globalAlpha=expose;glow(g,xmap(1360),dy+840*k,k*363,"#fff2d6ba");g.globalAlpha=1;
        expose=Math.max(0,expose-dt*3);
      }
      if(opt.steam){
        for(let i=0;i<14;i++){
          const a=(i/14+t*.28)%1;
          g.globalAlpha=.16*Math.sin(a*Math.PI);
          glow(g,k*(273+Math.sin(a*7+t*2)*a*23+wind*a*63),dy+k*(763-a*180),k*(12+a*29),"#fff5e3b2");
        }
        g.globalAlpha=1;
      }
      if(snap){
        slide=Math.max(0,slide-dt*1.3);
        g.save();g.translate(w*(.48+slide*slide*.34),dy+k*(806-132*Math.sin(slide*Math.PI)));
        g.rotate(-.128+.33*slide);g.scale(k*(.73-.53*slide),k*(.73-.53*slide));
        g.shadowColor="#040717ba";g.shadowBlur=k*19;g.shadowOffsetY=6*k;
        rounded(g,-195,-126,390,276,4,"#fff3dc");g.shadowColor="transparent";g.drawImage(snap,-180,-111);g.restore();
      }
    }
  };
});
