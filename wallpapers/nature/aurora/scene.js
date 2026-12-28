wallpaper(85, (c,w,h,settings,mouse) => {
  const rand=randomSequence(678), sea=Math.round(h*.695), u=Math.min(w,h)/900;
  const alpine=backdrop(w,h);
  const reflection=layer(w,h,()=>{}), mirror=reflection.getContext("2d");
  // Trace the mountain ridge in the panorama so the curtains stay behind it.
  const contour=[[0,279],[119,236],[169,225],[242,206],[318,275],[365,250],[491,372],[537,382],[610,369],[721,434],[749,466],[836,446],[944,494],[1108,455],[1204,434],[1270,401],[1310,444],[1360,403],[1396,340],[1450,375],[1559,296],[1632,335],[1693,254],[1745,273],[1803,225],[1914,311]];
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
  let shooting=[], px=.5,py=.4;
  return {
    click(x,y) {
      shooting.push({x,y:Math.min(y,sea*.79),age:0,dir:x>w/2?-1:1});
      shooting=shooting.slice(-12);
    },
    draw(t,dt) {
      const photo=settings.photo&&alpine.ready;
      const water=photo?Math.round(alpine.y+alpine.height*590/822):sea;
      c.drawImage(photo?alpine.buffer:sky,0,0);
      c.save();
      if(photo){
        c.beginPath();c.moveTo(0,0);
        for(const [x,y] of contour)c.lineTo(alpine.x+x*alpine.width/1914,alpine.y+y*alpine.height/822);
        c.lineTo(w,0);c.closePath();c.clip();
      }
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
          c.globalAlpha=settings.amount*.0065*grain*(.62+.38*Math.cos(a*.74+t*.39));
          c.drawImage(curtain,x,h*bottom-size,dx,size);
        }
      }
      c.globalAlpha=1;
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
      mirror.drawImage(c.canvas,0,0);
      // Reflect thin strips of the rendered sky in perspective.
      for(let y=water;y<h;y+=2) {
        const d=(y-water)/(h-water);
        const shift=(Math.sin(y*.47+t*2)+Math.cos(y*2.21+t*1.4))*u*(2+10*d);
        const src=Math.max(0,Math.floor(water-3-d*water*(photo?.68:.99)+Math.sin(y*63+t*2)*d*5*u));
        c.globalAlpha=photo?.47:1;
        c.drawImage(reflection,0,src,w,1,shift-22*u,y,w+44*u,2);
      }
      c.globalAlpha=photo?.42:1;
      c.fillStyle=gradient(c.createLinearGradient(0,water,0,h),["#03132235","#03112a77","#010617cf"]);
      c.fillRect(0,water,w,h-water);
      for(let i=0;i<180;i++){
        const y=water+(h-water)*((i*.3279)%1);
        c.fillStyle="#a5eefb24";c.fillRect((i*139.1+Math.sin(i+t)*7*u)%w,y,(i%29)*u,u);
      }
    }
  };
});
