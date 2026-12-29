// Coordinates refer to the 1817 x 866 forest painting.
function weather(c,settings,random){
  const clamp=x=>Math.min(1,Math.max(0,x));
  const dish=new Path2D("M411 26 Q446 -15 513 41 L554 76 L591 65 L605 82 L578 119 Q631 210 574 217 Q496 218 430 148 Q381 90 411 26Z");
  const flakes=Array.from({length:460},()=>({
    x:random()*1817,y:random()*866,z:random()**2,phase:random()*6.28
  }));
  const needles=Array.from({length:32},()=>({
    x:random()*1817,y:random()*866,s:random()*2+1
  }));
  let angle=0,omega=0,wind=0,gust=0,snow=0,day=0,drift=0;
  let start=6,duration=22,signal=-10,settled=0,lantern=-10;
  const clearSky=new Path2D("M629 -5H1493L1462 14L1449 29L1412 38L1377 58L1414 57L1374 81L1390 80L1374 95L1362 85L1346 96L1313 118L1240 142L1302 137L1326 129L1328 143L1314 161L1271 174L1212 166L1194 151L1167 148L1150 128L1128 128L1110 115L1081 128L1063 151L1033 162L1022 146Q1066 48 978 21Q904 -2 859 59L834 54L806 31L782 30L760 37L725 61L690 48L669 59L653 53Q664 27 629 -5Z");
  const drifts=layer(1817,866,g=>{
    const seed=randomSequence(983);
    // Snow collects on exposed ledges and caps of the standing stones.
    const ridges=[
      [[319,454],[360,449],[420,440],[445,419],[493,411]],
      [[333,347],[365,345],[400,338],[449,314],[522,284],[573,226]],
      [[466,393],[532,403],[626,422],[673,433],[752,450],[786,461]],
      [[315,230],[334,235]],[[463,575],[559,565],[594,582]],
      [[174,545],[201,539],[234,538],[258,543],[278,558]],
      [[763,607],[793,601],[810,604]],[[793,673],[829,671],[871,671]],
      [[942,566],[950,549],[975,536],[983,541]],
      [[1020,483],[1033,471],[1057,457],[1068,461]],
      [[1095,536],[1120,518],[1129,518]],
      [[1395,522],[1403,508],[1413,513]],
      [[1490,465],[1502,453],[1517,453],[1547,469]],
      [[1538,543],[1555,527],[1572,532],[1593,544]],
      [[982,596],[1016,589],[1042,582],[1057,591]]
    ];
    for(const ledge of ridges){
      for(let j=1;j<ledge.length;j++){
        const [ax,ay]=ledge[j-1],[bx,by]=ledge[j];
        const steps=Math.ceil(Math.hypot(ax-bx,ay-by)/2);
        for(let i=0;i<steps;i++){
          const f=i/steps,x=ax+(bx-ax)*f,y=ay+(by-ay)*f;
          const depth=1.2+seed()*2.9;
          oval(g,x,y+1,3.8,depth,"#87abc2");
          oval(g,x,y-1.6,3.5,depth,"#deedff");
        }
      }
    }
  });
  function transmit(t){
    signal=t;omega+=.89;
  }
  function snowBurst(t){
    lantern=t;
    if(settings.snow){start=t-1;duration=23;}
  }
  const near=layer(42,42,g=>glow(g,21,21,21,"#ffffffad"));
  const beam=layer(192,96,g=>{
    g.scale(2,1);glow(g,48,48,48,"#ffdd9e75");
  });
  function background(t,dt){
    const {hour,strength}=Daylight;
    day=Daylight.sun*strength;
    const twilight=(Daylight.dawn+Daylight.dusk)*strength;
    if(t>start+duration){
      start=t+36+random()*84;
      duration=18+random()*27;
    }
    const storm=clamp(Math.min((t-start)/4,(start+duration-t)/6));
    snow=settings.snow?storm:0;
    settled=settings.snow?clamp(settled+dt*(snow*.072-(.012+day*.023)*(1-snow))):0;
    if(day>.001){
      c.save();c.clip(clearSky);c.globalAlpha=.95*day;
      c.fillStyle=gradient(c.createLinearGradient(0,0,0,174),["#489dd0","#7ec5e8","#fac693"]);
      c.fillRect(590,0,948,191);c.restore();
    }
    gust=Math.pow(Math.max(0,Math.sin(.61*t+.6*Math.sin(t*.33))),5);
    wind=settings.wind/100*(.32+.41*Math.sin(.28*t)+.18*Math.sin(t*1.7)+gust*.95+snow*.45);
    drift+=wind*dt*52;
    // The antenna oscillates about the roof bracket like a damped torsion spring.
    const load=wind*.039+settings.wind*.0001*(1.4*gust*Math.sin(t*8)+.4*Math.sin(2*t));
    omega+=((load-angle)*61-omega*6)*dt;
    angle+=omega*dt;
    c.save();
    c.clip(dish);
    c.fillStyle=gradient(c.createLinearGradient(0,5,0,216),["#47477e","#846e98","#ce858b"]);
    c.fillRect(376,0,257,236);
    c.restore();
    c.save();c.translate(485,166);c.rotate(angle);c.translate(-485,-166);
    c.clip(dish);c.drawImage(forest,374,0,260,226,374,0,260,226);c.restore();
    glow(c,485+110*Math.cos(angle)+90*Math.sin(angle),166+110*Math.sin(angle)-90*Math.cos(angle),11+6*Math.cos(4*t),"#ff562398");
    // Twilight, moonlight and a bright daytime sky with a moving patch of sun.
    c.save();c.fillStyle="#050b27";c.globalAlpha= .21*Daylight.night*strength+snow*.11;
    c.fillRect(0,0,1817,866);
    c.globalCompositeOperation="screen";
    c.globalAlpha=day*.38;
    c.fillStyle=gradient(c.createLinearGradient(0,0,0,820),["#63c4ff","#ffdda4","#568478","#25383b"]);
    c.fillRect(0,0,1817,866);
    c.globalAlpha=.81*day;
    glow(c,944,109,168,"#ffeda6");
    c.globalAlpha=.39*day;
    glow(c,600+clamp((hour-6)/12)*720,90,464,"#fff8cd");
    c.globalAlpha=twilight;
    glow(c,hour<12?705:1235,243,690,"#ff864e");
    c.globalAlpha=Daylight.night*strength*.43;
    glow(c,945,110,235,"#fff5b4");
    c.globalAlpha=snow*.44;c.fillStyle="#6585a4";c.fillRect(0,0,1817,866);
    c.restore();
    if(settled>.001){
      c.save();c.globalAlpha=settled*(.55+.33*day);c.drawImage(drifts,0,0);c.restore();
    }
    // Orange spill from the porch fades in daylight.
    c.save();c.globalAlpha=(1-day)*(.38+.07*Math.sin(t*4));
    c.globalCompositeOperation="screen";
    c.drawImage(beam,455,594,383,127);
    c.restore();
    const age=t-signal;
    if(age<3.6){
      const x=485+110*Math.cos(angle)+90*Math.sin(angle);
      const y=166+110*Math.sin(angle)-90*Math.cos(angle);
      c.save();c.globalCompositeOperation="screen";
      for(let j=0;j<3;j++){
        const a=age-j*.33;
        if(a<=0||a>2.9)continue;
        c.globalAlpha=(1-a/2.9)**2;
        c.strokeStyle="#88f8ff";c.lineWidth=2.5;
        c.beginPath();c.arc(x,y,7+467*a,-.44,1.39);c.stroke();
        c.strokeStyle="#44c8ec5a";c.lineWidth=11;c.stroke();
        glow(c,x,y,69,"#8effffcc");
      }
      c.restore();
    }
    if(t-lantern<2.1){
      c.save();c.globalCompositeOperation="screen";
      const f=(t-lantern)/2.1;
      c.globalAlpha=1-f;glow(c,841,645,119+187*f,"#ffac34b1");
      for(let j=0;j<44;j++){
        const a=j*2.39+f*3,r=(20+j*3)*Math.sqrt(f);
        oval(c,841+Math.cos(a)*r+wind*123*f,645+Math.sin(a)*r-f*242,1.5,2,"#fff0ae");
      }
      c.restore();
    }
    return {wind,day,drift,signalAge:age};
  }
  function foreground(t,dt){
    c.save();c.globalCompositeOperation="source-over";
    // Pine tips bend further from their anchor, especially during gusts.
    for(const side of [-1,1]){
      c.save();c.translate(side===1?0:1817,0);c.scale(side,1);
      c.strokeStyle="#07131c";c.lineCap="round";
      for(let j=0;j<4;j++){
        const bx=90+j*76,by=12+(j%3)*15;
        const bend=side*wind*(13+5*j)+Math.sin(t*2+j)*2;
        c.lineWidth=7;c.beginPath();c.moveTo(bx-81,-15);
        c.quadraticCurveTo(bx-15,by,bx+bend,by+42);c.stroke();
        c.lineWidth=3;c.beginPath();
        for(let i=0;i<18;i++){
          const a=i/18,x=bx-81*(1-a)**2-30*a*(1-a)+bend*a*a;
          const y=-15*(1-a)**2+2*by*a*(1-a)+(by+42)*a*a;
          c.moveTo(x,y);c.lineTo(x+(i%2?26:-8)+bend*.36,y+25+8*Math.sin(i));
        }
        c.stroke();
      }
      c.restore();
    }
    for(const n of needles){
      n.x=(n.x+1817+wind*127*dt)%1817;
      n.y=(n.y+dt*(24+n.s*13))%866;
      c.globalAlpha=clamp(.14+gust*.73)*(1-snow);
      oval(c,n.x,n.y,n.s*2.7,n.s*.54,"#cb993f",Math.sin(t*2+n.y*.03)+wind*.48);
    }
    if(snow>0)for(const f of flakes){
      const vx=wind*109+Math.sin(f.phase+t*1.65)*21;
      const vy=40+f.z*114;
      f.x=(f.x+1817+dt*vx*(.44+f.z))%1817;
      f.y=(f.y+vy*dt)%866;
      c.globalAlpha=snow*(.45+.49*f.z);
      if(f.z>.93)c.drawImage(near,f.x-10,f.y-10,20,20);
      else oval(c,f.x,f.y,.68+f.z*1.7,1+f.z*2.6,"#f1f8ff",-Math.atan2(vx,vy));
    }
    c.restore();
  }
  return {background,foreground,transmit,snowBurst};
}
