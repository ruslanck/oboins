wallpaper(85, (c,w,h,settings,mouse) => {
  const rand=randomSequence(678), sea=Math.round(h*.695), u=Math.min(w,h)/900;
  const alpine=backdrop(w,h);
  const reflection=layer(w,h,()=>{}), mirror=reflection.getContext("2d");
  // Trace the mountain ridge in the panorama so the curtains stay behind it.
  const contour=[
    [0,291],[25,276],[34,276],[52,249],[77,258],[109,243],[120,238],[143,242],
    [173,235],[181,227],[199,215],[214,220],[228,210],[245,213],[268,226],[289,244],
    [300,264],[314,266],[328,279],[334,301],[350,316],[374,297],[387,292],[401,299],
    [409,323],[422,336],[443,332],[455,352],[475,359],[481,356],[492,363],[502,362],
    [533,381],[544,397],[552,399],[570,391],[578,392],[588,383],[598,382],[613,367],
    [630,388],[651,386],[666,400],[681,403],[690,417],[715,426],[726,438],[734,439],
    [745,464],[765,458],[789,465],[809,460],[836,446],[857,460],[868,457],[884,470],
    [894,468],[905,478],[917,475],[938,490],[953,494],[973,485],[987,487],[1003,478],
    [1011,481],[1026,467],[1046,473],[1063,460],[1078,456],[1094,462],[1106,454],
    [1126,461],[1135,459],[1148,464],[1169,443],[1194,435],[1217,418],[1233,424],
    [1261,410],[1275,401],[1288,414],[1312,426],[1330,414],[1344,395],[1368,391],
    [1382,363],[1399,340],[1426,351],[1434,354],[1442,354],[1466,367],[1487,352],
    [1508,344],[1564,295],[1606,317],[1623,313],[1640,321],[1661,317],[1674,292],
    [1689,270],[1699,256],[1714,261],[1716,257],[1744,270],[1768,254],[1804,223],
    [1826,241],[1845,263],[1859,265],[1885,286],[1905,297],[1914,307]
  ];
  const stars=Array.from({length:970},()=>[rand()*w,rand()*sea,rand()**5*1.6+.45]);
  const sky=layer(w,h,g=>{
    g.fillStyle=gradient(g.createLinearGradient(0,0,0,sea),["#04091d","#102044","#15566a","#90bbba"]);
    g.fillRect(0,0,w,h);
    for(const [x,y,r] of stars) oval(g,x,y,r*u,r*u,"#e4faff9a");
    const x=w*.72,y=h*.23;
    glow(g,x,y,120*u,"#a4ddff42");
    g.save();g.translate(x,y);g.rotate(-.64);
    g.beginPath();g.arc(0,0,32*u,0,Math.PI*2);g.clip();
    g.beginPath();g.arc(0,0,32*u,0,Math.PI*2);
    g.arc(11*u,-7*u,30*u,0,Math.PI*2,true);
    g.fillStyle="#efffff";g.fill();g.restore();
  });
  const forest=layer(w,h,g=>{
    function pine(x,y,size,color){
      g.fillStyle=color;
      g.fillRect(x-size*.014,y-size,size*.028,size);
      for(let j=1;j<=10;j++){
        const s=(j+1)*size*.017, top=y-size+j*size*.074;
        g.beginPath();g.moveTo(x,top-size*.11);
        for(let k=-6;k<=6;k++)g.lineTo(x+s*k/6,top+size*(Math.abs(k)*.009+rand()*.05));
        g.fill();
      }
    }
    const ridges=[
      ["#36546d","#9cb6c5",.24,.23],
      ["#1d3652","#587390",.21,.17],
      ["#0b2037",null,.165,.092],
      ["#051323",null,.115,.045]
    ];
    ridges.forEach(([rock,snow,height,amp],i)=>{
      const points=[rand(),rand()];
      // Midpoint displacement gives each mountain a fractured silhouette.
      for(let k=0;k<11;k++){
        for(let j=points.length-1;j>0;j--)
          points.splice(j,0,(points[j]+points[j-1])/2+(rand()-.5)*Math.pow(.59,k));
      }
      const line=points.map((v,j)=>{
        const x=j/(points.length-1);
        return sea-h*(height*(.45+.58*Math.cos(x*6.28+i*.45))+amp*(v+.3)+.014 + (snow ? .064*Math.cos(21*x+i)*Math.sin(7*x+i) : 0));
      });
      const step=w/(line.length-1);
      g.beginPath();g.moveTo(0,sea+10);
      line.forEach((y,j)=>g.lineTo(j*step,y));
      g.lineTo(w,sea+10);g.closePath();g.fillStyle=rock;g.fill();
      if(snow){
        g.save();g.clip();
        for(let j=0;j<line.length;j+=3){
          const y=line[j],x=j*step;
          const depth=(.06+rand()*.22)*Math.max(1,sea-y);
          g.fillStyle=snow;
          g.globalAlpha=line[j+14]<y?.41:.055;
          g.beginPath();g.moveTo(x-3*step,y-10*u);g.lineTo(x+4*step,y-10*u);
          g.lineTo(x-depth*(.22+rand()*.9),y+depth);g.fill();
        }
        g.restore();
      } else {
        for(let j=0;j<line.length;j+=2) pine(j*step,line[j]+4*u,(6+rand()*22)*u,rock);
      }
    });
    for(const s of [-1,1]) for(let j=0;j<120;j++){
      const d=(j/120)**2, x=s===1?w*d*.22:w-w*d*.22;
      pine(x,sea+4*u,(1-d)*(.04+rand()*.28)*h+9*u,"#030e1c");
    }
    g.fillStyle="#07162a";g.fillRect(0,sea-2,w,h);
  });
  const curtain=layer(12,512,g=>{
    g.fillStyle=gradient(g.createLinearGradient(0,0,0,512),
      ["#824cff00","#8855ff22","#317ac33d","#0de09875","#63ffceba","#20eb9800"]);
    g.fillRect(0,0,12,512);
  });
  // Scattered light replaces the star field by day. Feather the lower edge
  // along the summit silhouette to keep fine ridges visible through the haze.
  const daySky=layer(1914,595,g=>{
    g.fillStyle=gradient(g.createLinearGradient(0,0,0,480),
      ["#1d5b9e","#4d95bc","#9ecae1","#ffe5bf"]);
    g.fillRect(0,0,1914,595);
    for(let i=0;i<42;i++){
      g.save();g.translate(rand()*1914,rand()*368);g.scale(1,.08+rand()*.12);
      glow(g,0,0,32+rand()*224,"#fff9ef40");g.restore();
    }
    g.globalCompositeOperation="destination-out";
    g.shadowColor="#000";g.shadowBlur=4;g.shadowOffsetY=-1;
    g.beginPath();g.moveTo(-60,595);
    for(const [x,y] of contour)g.lineTo(x,y+3);
    g.lineTo(1980,595);g.closePath();g.fillStyle="#000";g.fill();
  });
  const flock=Array.from({length:9},(_,i)=>({
    x:(.45-.038*i)*w, y:(.27+.11*Math.sin(i*.65)+rand()*.05)*h,
    scale:u*(.43+.58*rand()), phase:rand()*6.28, vx:0, vy:0
  }));
  function birds(t,dt,noon){
    c.save();
    c.globalAlpha=noon*.78;
    c.fillStyle="#101e36";
    for(const bird of flock){
      const dx=bird.x-mouse.x,dy=bird.y-mouse.y;
      const wind=mouse.active?Math.exp(-(dx*dx+dy*dy)/(h*h*.018)):0;
      const drift=bird.phase+t*.74;
      bird.vx+=(wind*dx*4-bird.vx)*dt*2;
      bird.vy+=(wind*dy*5-bird.vy)*dt*2;
      bird.x+=(w*.025+bird.vx+Math.cos(drift)*7*u)*dt;
      bird.y+=(bird.vy+Math.sin(drift)*9*u+(.22*h+.08*h*Math.cos(bird.phase)-bird.y)*.25)*dt;
      if(bird.x>w+24*u)bird.x=-24*u;
      c.save();c.translate(bird.x,bird.y);c.scale(bird.scale,bird.scale);
      c.rotate(Math.atan2(bird.vy+Math.sin(drift)*9*u,w*.025+bird.vx)*.58);
      const lift=2+Math.cos(11*t+bird.phase)*4*Math.max(0,Math.sin(drift));
      c.beginPath();c.moveTo(-12,-lift);
      c.quadraticCurveTo(-5,-lift-2,0,-.8);c.quadraticCurveTo(6,-lift-3,13,-lift-2);
      c.quadraticCurveTo(5,-lift+.7,0,2.1);c.quadraticCurveTo(-4,-lift+.4,-12,-lift);
      c.fill();c.restore();
    }
    c.restore();
  }
  let shooting=[], px=.5,py=.4;
  return {
    click(x,y) {
      for(const bird of flock){
        const d=Math.hypot(bird.x-x,bird.y-y);
        const burst=Math.exp(-d/(h*.32))*8;
        bird.vx+=(bird.x-x)*burst;
        bird.vy+=(bird.y-y)*burst;
      }
      shooting.push({x,y:Math.min(y,sea*.79),age:0,dir:x>w/2?-1:1});
      shooting=shooting.slice(-12);
    },
    draw(t,dt) {
      const photo=settings.photo&&alpine.ready;
      const water=photo?Math.round(alpine.y+alpine.height*590/822):sea;
      c.drawImage(photo?alpine.buffer:sky,0,0);
      const noon=Daylight.strength*Daylight.sun;
      const twilight=(Daylight.dusk+Daylight.dawn)*Daylight.strength;
      const solarX=(.23+Daylight.x*.54)*w;
      const solarY=(.19+.45*(1-Daylight.sun))*water;
      c.save();
      if(noon>0){
        c.globalAlpha=noon;
        if(photo)c.drawImage(daySky,alpine.x,alpine.y,alpine.width,alpine.height*595/822);
        else c.drawImage(daySky,0,0,1914,189,0,0,w,water);
        if(photo){
          c.globalCompositeOperation="screen";
          c.globalAlpha=noon*.19;
          c.fillStyle=gradient(c.createLinearGradient(0,water*.35,0,water),["#fff3d4","#b5daf7","#082038"]);
          c.fillRect(0,0,w,water);
          c.globalCompositeOperation="source-over";
        }
      }
      if(photo){
        c.beginPath();c.moveTo(0,0);
        for(const [x,y] of contour)c.lineTo(alpine.x+x*alpine.width/1914,alpine.y+y*alpine.height/822);
        c.lineTo(w,0);c.closePath();c.clip();
      }
      c.globalAlpha=twilight;
      glow(c,solarX,water*.67,h*.48,"#ff9864f0");
      c.globalAlpha=noon;
      glow(c,solarX,solarY,h*.34,"#ffe7bdb2");
      glow(c,solarX,solarY,75*u,"#fffadfdf");
      oval(c,solarX,solarY,18*u,18*u,"#fffceb");
      c.globalAlpha=1;
      px+=((mouse.active?mouse.x/w:.5)-px)*dt*3;
      py+=((mouse.active?mouse.y/h:.4)-py)*dt*3;
      c.globalCompositeOperation="lighter";
      for(let j=0;j<3;j++){
        const dx=Math.max(2,Math.round(w/800));
        for(let x=0;x<w;x+=dx){
          const z=x/w, a=z*9+t*.21+j*1.64;
          const bend=Math.exp(-((z-px)**2)*22)*(py-.4)*.35;
          const bottom=(photo?.24:.35)+.083*j+.095*Math.sin(a)+.045*Math.sin(a*2.35-t*.44)+bend;
          const size=h*(.39+.08*Math.cos(a*1.7)+.014*Math.sin(a*24));
          const grain=.85+.08*Math.sin(z*349)+.07*Math.sin(z*807+t);
          c.globalAlpha=(1-.98*noon)*settings.amount*.0065*grain*(.62+.38*Math.cos(a*.74+t*.39));
          c.drawImage(curtain,x,h*bottom-size,dx,size);
        }
      }
      c.globalAlpha=noon;
      glow(c,w*(.27+.46*Daylight.x),water*.52,h*.76,"#87c6ff6a");
      c.globalAlpha=1-.99*noon;
      for(let j=0;j<stars.length;j+=13){
        const [x,y,r]=stars[j];
        glow(c,x,y,u*(4+r*4),Math.sin(t*1.8+j)>.6?"#caefff84":"#ceeaff26");
      }
      shooting=shooting.filter(s=>(s.age+=dt)<1.25);
      for(const s of shooting){
        const dx=s.dir*w*.28,dy=h*.28,x=s.x+dx*s.age,y=s.y+dy*s.age;
        c.globalAlpha=1-s.age/1.25;
        c.beginPath();c.moveTo(x,y);c.lineTo(x-dx*.48,y-dy*.48);
        c.strokeStyle=gradient(c.createLinearGradient(x,y,x-dx*.48,y-dy*.48),["#fff","#8effff00"]);
        c.lineWidth=2*u;c.stroke();glow(c,x,y,17*u,"#b8ffff");
      }
      c.restore();
      if(!photo)c.drawImage(forest,0,0);
      if(noon>0)birds(t,dt,noon);
      if(photo){
        c.save();c.globalAlpha=Daylight.night*Daylight.strength*(.82+.13*Math.cos(t*2.7));
        glow(c,alpine.x+.505*alpine.width,water-6*u,34*u,"#ffaf4480");
        c.restore();
      }
      mirror.drawImage(c.canvas,0,0);
      // Reflect thin strips of the rendered sky in perspective.
      for(let y=water;y<h;y+=2) {
        const d=(y-water)/(h-water);
        const shift=(Math.sin(y*.47+t*2)+Math.cos(y*2.21+t*1.4))*u*(2+10*d);
        const src=Math.max(0,Math.floor(water-3-d*water*(photo?.68:.99)+Math.sin(y*63+t*2)*d*5*u));
        c.globalAlpha=photo?.47+.45*noon:1;
        c.drawImage(reflection,0,src,w,1,shift-22*u,y,w+44*u,2);
      }
      c.globalAlpha=photo?.42:1;
      c.fillStyle=gradient(c.createLinearGradient(0,water,0,h),["#03132235","#03112a77","#010617cf"]);
      c.fillRect(0,water,w,h-water);
      c.save();c.globalAlpha=noon*.7;
      for(let i=0;i<47;i++){
        const f=i/47;
        const x=solarX+Math.cos(i*3.1+t*1.6)*f*28*u;
        const y=water+(h-water)*f;
        c.fillStyle="#ffdda557";c.fillRect(x-13*u,y,(12+19*Math.sin(i+t))*u,1.5*u);
      }
      c.restore();
      for(let i=0;i<180;i++){
        const y=water+(h-water)*((i*.3279)%1);
        c.fillStyle="#a5eefb24";c.fillRect((i*139.1+Math.sin(i+t)*7*u)%w,y,(i%29)*u,u);
      }
    }
  };
});
