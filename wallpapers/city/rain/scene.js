wallpaper(65, (c,w,h,settings,mouse)=>{
  const u=Math.min(w,h)/900, rand=randomSequence(299);
  const city=backdrop(w,h,.24);
  const sunX=w*.605, sunY=h*.41;
  const skyline=layer(w,h,g=>{
    g.fillStyle=gradient(g.createLinearGradient(0,0,0,h*.78),
      ["#0b0925","#25194e","#6c347e","#dc5d92","#ff875a"]);
    g.fillRect(0,0,w,h);
    glow(g,sunX,sunY,u*410,"#ff733a6b");
    g.save();
    g.beginPath();g.arc(sunX,sunY,u*145,0,Math.PI*2);g.clip();
    g.fillStyle=gradient(g.createLinearGradient(0,sunY-145*u,0,sunY+145*u),["#fff3bb","#ff9584","#fe407e"]);
    g.fillRect(0,0,w,h);g.restore();
    for(let i=0;i<165;i++){
      const y=rand()*h*.62, x=rand()*w;
      oval(g,x,y,(15+rand()*200)*u,(.7+rand()*3)*u,"#38214936");
    }
    for(let i=0;i<2300;i++) {
      const x=rand()*w,y=rand()*h;
      g.fillStyle="#ffd6e80d";g.fillRect(x,y,rand()*40*u,1);
    }
    function tower(x,y,s) {
      g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle="#251635";
      g.lineWidth=5;
      for(const sign of [-1,1]){
        g.beginPath();g.moveTo(64*sign,0);g.quadraticCurveTo(10*sign,-114,7*sign,-283);g.stroke();
      }
      for(let j=0;j<20;j++){
        const a=-j*14,b=9+54*(1-j/20)**2;
        g.lineWidth=2;g.beginPath();g.moveTo(-b,a);g.lineTo(b,a-14);
        g.lineTo(-b,a-14);g.lineTo(b,a);g.stroke();
      }
      for(const [a,b] of [[-186,68],[-281,36],[-300,18]]){
        g.fillStyle="#281332";g.fillRect(-b*.5,a,b,16);
        g.fillStyle="#ffae70";g.fillRect(-b*.5,a+4,b,4);
        glow(g,0,a,b,"#ff5a3e6e");
      }
      g.fillStyle="#291633";g.fillRect(-2,-394,4,94);
      for(let i=0;i<5;i++){
        g.fillStyle="#ff586d";g.fillRect(-2,-394+i*18,4,9);
      }
      glow(g,0,-394,15,"#ff434f");g.restore();
    }
    const paints=["#884176","#512b62","#301e4b","#181432","#0a0c20"];
    for(let k=0;k<paints.length;k++){
      if(k===2)tower(w*.355,h*.65,u*1.14);
      let x=-12*u;
      while(x<w){
        const bw=(23+rand()*60+k*10)*u, edge=Math.abs(x/w-.53);
        const y=h*(.55+k*.079-(rand()*.16+edge*edge*(k*.28+.2)));
        g.fillStyle=paints[k];g.fillRect(x,y,bw,h);
        g.fillRect(x+bw*.17,y-14*u,bw*.36,16*u);
        if(rand()<.6){
          const l=(18+rand()*90)*u;
          g.fillRect(x+bw*.34,y-l,1.9*u,l);
          glow(g,x+bw*.34,y-l,8*u,"#ff3455");
        }
        g.fillStyle="#06082540";g.fillRect(x,y,bw*.24,h);
        g.fillStyle="#eb89ba63";g.fillRect(x,y,bw,2*u);
        const paint=["#ffe390","#fc5099","#9ca8fa","#51d7f0"][Math.floor(rand()*4)];
        for(let yy=y+9*u;yy<h*.88;yy+=10*u){
          for(let xx=x+5*u;xx<x+bw-6*u;xx+=9*u){
            if(rand()<.46)continue;
            g.fillStyle=paint+(rand()>.86?"db":"47");g.fillRect(xx,yy,5*u,4*u);
          }
        }
        if(k>1 && rand()<.34){
          g.fillStyle=paint;g.fillRect(x+4*u,y+5*u,3*u,80*u);
          glow(g,x,y+34*u,45*u,paint+"45");
        }
        x+=bw+rand()*3*u;
      }
    }
    // Vertical neon signs reflect in the rain.
    for(const [at,y,text,col] of [[.14,.42,"雨宿り","#ff478c"],[.825,.54,"夜行","#46e6fc"]]){
      g.save();g.translate(at*w,y*h);g.scale(u,u);
      const size=text.length*43+16;
      g.fillStyle="#090d21";g.fillRect(-32,-12,64,h/u);
      g.shadowColor=col;g.shadowBlur=14*u;g.strokeStyle=col;g.lineWidth=2;
      g.strokeRect(-25,-4,50,size);
      g.font='bold 34px "Yu Gothic","Microsoft YaHei",sans-serif';g.textAlign="center";g.fillStyle=col;
      [...text].forEach((ch,i)=>g.fillText(ch,0,36+i*43));
      g.restore();
    }
    g.fillStyle="#060820";g.fillRect(0,h*.83,w,h*.17);
    g.strokeStyle="#67628e";g.lineWidth=2*u;
    for(let j=0;j<4;j++){
      g.beginPath();g.moveTo(0,h*.83+j*3*u);g.lineTo(w,h*.83+j*3*u);g.stroke();
    }
  });
  const wires=layer(w,h,g=>{
    g.fillStyle="#050719";g.strokeStyle="#050719";
    for(const x of [w*.06,w*.93]){
      const y=(x>w/2?.22:.13)*h;
      g.fillRect(x,y,14*u,h);
      for(let k=0;k<3;k++){
        g.fillRect(x-48*u,y+(22+k*49)*u,106*u,6*u);
        for(let j=-1;j<2;j++)g.fillRect(x+(j*36)*u,y+(12+k*49)*u,7*u,12*u);
      }
    }
    for(let j=0;j<6;j++){
      const a=h*(.029+.038*j);
      g.lineWidth=u*(1+rand()*2);
      g.beginPath();g.moveTo(0,a+h*.18);
      g.lineTo(.06*w,a+.08*h);
      g.quadraticCurveTo(w*.4,a+h*(.12+rand()*.16),w*.93,a+h*.185);
      g.lineTo(w,a+h*.14);g.stroke();
    }
    g.fillRect(0,h*.942,w,h*.06);
    for(let j=0;j<2;j++)g.fillRect(0,h*(.877+j*.036),w,u*5);
    for(let x=0;x<w;x+=120*u)g.fillRect(x,h*.87,8*u,h*.13);
  });
  const train=layer(Math.ceil(u*1180),Math.ceil(u*55),g=>{
    g.scale(u,u);
    for(let i=0;i<5;i++){
      const x=i*236;
      g.fillStyle=gradient(g.createLinearGradient(0,2,0,54),["#9d98a3","#302d3b","#141426","#33313b","#100e19","#070712"]);g.beginPath();g.roundRect(x,3,232,51,9);g.fill();
      g.fillStyle="#fa5b85";g.fillRect(x,37,232,3);
      g.fillStyle="#b689a8";g.fillRect(x+8,3,216,2);
      for(let j=0;j<10;j++){
        const a=x+7+j*22;
        g.fillStyle=gradient(g.createLinearGradient(0,11,0,30),["#fff4c4","#ffb984"]);
        g.fillRect(a,12,17,17);
        g.fillStyle="#5233418c";g.fillRect(a+8,12,1,17);
        g.fillStyle="#040513";g.fillRect(a,43,16,2);
        if(j%3===0){g.fillRect(a-3,9,1,37);g.fillRect(a+19,9,1,37);}
        g.fillStyle="#bda68f";g.fillRect(a,49,12,1);
        if(rand()<.75){
          oval(g,a+10,23,3.8,4,"#352137");
          g.fillStyle="#352137";g.fillRect(a+5,26,11,4);
        }
      }
    }
  });
  const drops=Array.from({length:1100},()=>({x:rand()*w,y:rand()*h,z:rand()}));
  let wind=0, flash=0, bolt;
  return {
    click(x,y) {
      flash=1;bolt=new Path2D();
      const end=Math.max(h*.31,Math.min(y,h*.67));
      const start=x+(x<w/2?1:-1)*145*u;
      bolt.moveTo(start,0);
      for(let j=1;j<=34;j++){
        const z=j/34, bx=start+(x-start)*z+Math.sin(z*12)*u*24+(rand()-.5)*24*u;
        bolt.lineTo(bx,z*end);
        if(j%8===0){
          bolt.lineTo(bx-39*u,z*end+12*u);bolt.lineTo(bx-57*u,z*end+52*u);
          bolt.moveTo(bx,z*end);
        }
      }
    },
    draw(t,dt) {
      const photo=settings.photo&&city.ready;
      const rail=photo?city.y+city.height*.793:h*.83;
      c.drawImage(photo?city.buffer:skyline,0,0);
      const sunlight=Daylight.sun*Daylight.strength;
      c.save();c.globalAlpha=sunlight;
      const skyLight=gradient(c.createLinearGradient(0,0,0,h*.55),["#5797e477","#ffd9a033","#ebcda000"]);
      c.fillStyle=skyLight;c.fillRect(0,0,w,h*.55);c.restore();
      if(photo){
        const scale=city.width/1914;
        c.save();c.translate(city.x,city.y);c.scale(scale,scale);c.globalCompositeOperation="screen";
        c.globalAlpha=1-.65*sunlight;
        glow(c,328,15,12+9*Math.sin(t*3),"#ff2a1ba8");
        for(const [x,y] of [[230,550],[1480,520],[1121,510],[613,601]]){
          glow(c,x,y,72+10*Math.sin(x+t*5),"#ff295637");
        }
        for(const [x,y] of [[523,556],[1282,454]]){
          for(let j=0;j<12;j++){
            const phase=(j/12+t*.24)%1;
            c.globalAlpha=.34*(1-phase);
            glow(c,x+phase*93+Math.sin(j+t)*9,y-phase*112,14+phase*48,"#efe3ff7e");
          }
        }
        c.restore();
      }
      if(flash>0){
        c.save();c.globalAlpha=flash;
        c.fillStyle="#ceadff4a";c.fillRect(0,0,w,h);
        c.shadowBlur=22*u;c.shadowColor="#e4dcff";c.lineWidth=2*u;c.strokeStyle="#fff";c.stroke(bolt);
        c.restore();flash=Math.max(0,flash-dt*2.35);
      }
      const x=w*.72-(t*186*u)%(w+train.width+500*u);
      const tx=x+train.width<0?x+w+train.width+500*u:x;
      c.drawImage(train,tx,rail-train.height);
      c.save();c.translate(tx,rail);c.scale(1,.08);glow(c,0,0,250*u,"#ffcf91ab");c.restore();
      glow(c,tx,rail-17*u,(54-30*sunlight)*u,"#ffde9a90");
      if(!photo)c.drawImage(wires,0,0);
      wind+=((mouse.active?(mouse.x/w-.5)*1.3:-.23)-wind)*dt*3;
      c.beginPath();
      for(let i=0;i<settings.amount*11;i++){
        const d=drops[i],v=u*(430+650*d.z),len=(7+d.z*37)*u;
        d.x=(d.x+wind*v*dt+w)%w;d.y=(d.y+v*dt)%(h+len);
        c.moveTo(d.x,d.y);c.lineTo(d.x-len*wind,d.y-len);
      }
      c.lineWidth=Math.max(.65,u);c.strokeStyle=photo?"#b6d2fb34":"#a5cbff50";c.stroke();
      if(photo){
        // Short-lived splashes along the rail bed.
        for(let i=0;i<settings.amount;i++){
          const f=(t*2.3+i*.72)%1,x=((Math.floor(t*2.3+i*.72)*.327+i*.618)%1)*w;
          c.globalAlpha=.33*(1-f);
          oval(c,x,rail+u*7,8*f*u,.85*u,"#ffffff");
          oval(c,x+f*u*4,rail-u*6*Math.sin(f*3),u,u,"#bdeaff");
        }
      }
    }
  };
});
