// A forest radio outpost. Light and particles use coordinates of the painted landscape.
const forest = document.getElementById("forest");
forest.decode().then(() => wallpaper(65, (c,w,h,settings,mouse)=>{
  const random=randomSequence(1313), tau=2*Math.PI;
  const scale=Math.max(w/forest.width,h/forest.height);
  const x0=Math.min(0,Math.max(w-forest.width*scale,w*.68-1260*scale));
  // Keep the entire dish visible on ultrawide desktops.
  const y0=Math.max(-7*scale,(h-forest.height*scale)*.46);
  const base=layer(w,h,g=>g.drawImage(forest,x0,y0,forest.width*scale,forest.height*scale));
  const air=weather(c,settings,random);
  const sparks=Array.from({length:170},()=>({
    x:random()*1817,y:390+random()*450,z:.24+random()*.83,a:random()*tau,b:random()
  }));
  const haze=layer(340,100,g=>{
    g.scale(3.4,1);glow(g,50,50,50,"#61ddd74b");
  });
  const flame=layer(96,96,g=>{
    glow(g,48,48,48,"#ffc54c73");glow(g,48,48,17,"#ffcf51ac");
    oval(g,48,48,3.8,4.2,"#ffffd0");
  });
  const glyphs=[
    [1043,510,"M0 -25L-12 -7H-5L-18 7H-6L-23 21H23L6 7H18L5 -7H12ZM0 21V31"],
    [1511,503,"M-15 -18L-5 -7L9 -21L5 -3L19 6L1 7L-8 22L-10 5L-26 -1L-12 -4ZM14 -17L29 -28M21 -8L32 -13"],
    [1561,574,"M-17 10H17L12 -8Q0 -29 -12 -8ZM-3 10V17H3V10M-22 0H-30M22 0H30M0 -22V-30"]
  ].map(([x,y,d])=>({x,y,path:new Path2D(d)}));
  let lightX=900, lightY=440, power=0, open=false, aperture=0, clock=0;
  function portal(t) {
    c.save();c.translate(1260,485);
    const r=93*aperture, phase=t*1.6;
    glow(c,0,0,r*2.7,"#42ffda7f");
    c.save();c.translate(0,107);c.scale(1.6,.18);glow(c,0,0,r,"#55ffddaf");c.restore();
    c.scale(.83,1);
    c.save();c.beginPath();c.arc(0,0,r,0,tau);c.clip();
    c.fillStyle=gradient(c.createRadialGradient(0,0,0,0,0,r),["#040517","#0c0940","#40278d","#45deca"]);
    c.fillRect(-r,-r,2*r,2*r);
    c.globalCompositeOperation="lighter";
    for(const s of sparks){
      const f=(t*.35+s.b)%1,a=s.a-f*2.2;
      oval(c,r*f*Math.cos(a),r*f*Math.sin(a),.25+f*1.65,.45+f,"#8effffcb",a);
    }
    c.restore();c.globalCompositeOperation="lighter";
    for(let i=0;i<5;i++){
      c.beginPath();
      for(let j=0;j<=120;j++){
        const a=tau*j/120;
        const rad=r*(1+.024*Math.sin(a*7+phase+i)+.046*Math.cos(3*a-phase+i*2));
        c.lineTo(Math.cos(a)*rad,Math.sin(a)*rad);
      }
      c.lineWidth=i===0?4:1.55;c.strokeStyle=i===0?"#bcfffa":"#31fabeb9";c.stroke();
    }
    for(const s of sparks){
      const f=(t*.64+s.b)%1,a=s.a+t*.7;
      const d=r*(1+f*.65),x=Math.cos(a)*d,y=Math.sin(a)*d;
      c.globalAlpha=1-f;
      oval(c,x,y,1,1+s.z*3,"#8cfffe",a);
    }
    c.restore();
  }
  return {
    click(x,y){
      const px=(x-x0)/scale,py=(y-y0)/scale;
      if(Math.hypot(px-841,py-645)<66)air.snowBurst(clock);
      else if(Math.hypot(px-500,py-112)<137)air.transmit(clock);
      else open=!open;
    },
    draw(t,dt) {
      c.drawImage(base,0,0);
      c.translate(x0,y0);c.scale(scale,scale);
      clock=t;
      const {wind,day,drift,signalAge}=air.background(t,dt);
      c.globalCompositeOperation="screen";
      const flicker=.84+Math.sin(7*t)*.08+Math.sin(17*t)*.055+Math.cos(33*t)*.036;
      c.globalAlpha=flicker*(1-.82*day);
      glow(c,841,645,114*flicker,"#ff9b229a");
      glow(c,658,482,62*flicker,"#ff983e84");
      glow(c,562,350,73,"#ff982e67");glow(c,369,493,91,"#ffb03d48");

      // Smoke and banks of cold mist.
      for(let i=0;i<18;i++){
        const f=(i/18+t*.135)%1;
        c.globalAlpha=.22*(1-f);
        const size=35+f*140;
        c.drawImage(haze,316-size/2+f*(58+75*wind)+Math.sin(t+f*9)*11,232-f*225-size*.4,size,size*.84);
        c.globalAlpha=.29;
        c.drawImage(haze,760+((i*139+t*9+drift*.21)%910),474+Math.sin(t*.34+i)*59,460,96);
      }
      for(let i=0;i<30;i++){
        const f=(t*1.4+i*.618)%1;
        c.globalAlpha=.45*Math.sin(f*Math.PI);
        oval(c,1206+Math.sin(i*77)*11-f*8,318+f*75,.68,5,"#b5ebff",.08);
      }
      c.globalAlpha=1;c.globalCompositeOperation="source-over";
      aperture+=((open?1:0)-aperture)*(1-Math.exp(-4.3*dt));
      if(aperture>.005)portal(t);
      power+=((mouse.active?1:0)-power)*dt*6;
      lightX+=((mouse.x-x0)/scale-lightX)*Math.min(1,dt*13);
      lightY+=((mouse.y-y0)/scale-lightY)*Math.min(1,dt*13);
      c.globalCompositeOperation="screen";
      if(power>.01){
        c.globalAlpha=.77*power;glow(c,lightX,lightY,208,"#ffec9e6d");
        glow(c,lightX,lightY,91,"#fff4c34d");
      }
      for(const mark of glyphs){
        const dist=Math.hypot(lightX-mark.x,lightY-mark.y);
        c.save();c.translate(mark.x,mark.y);c.scale(.65,.65);
        const echo=signalAge-Math.hypot(mark.x-595,mark.y-77)/467;
        const resonance=echo>=0?Math.exp(-echo*1.14):0;
        c.globalAlpha=Math.max(resonance,.78*aperture,power*Math.max(0,1-dist/135));
        c.lineWidth=3.5;c.lineJoin="round";c.strokeStyle="#bafff5";c.shadowBlur=12;c.shadowColor="#11ffcd";
        c.stroke(mark.path);c.restore();
      }
      for(let i=0;i<settings.amount;i++){
        const s=sparks[i],q=t*(.35+s.b*.4)+s.a;
        const x=s.x+Math.cos(q)*41*s.z+wind*19*s.z,y=s.y+Math.sin(q*1.8)*25*s.z;
        const size=s.z*48;
        c.globalAlpha=(.26+.7*Math.sin(q*2.3)**2)*(1-.82*day);
        c.drawImage(flame,x-size/2,y-size/2,size,size);
      }
      air.foreground(t,dt);
    }
  };
}));
