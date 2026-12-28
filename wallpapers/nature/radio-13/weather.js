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
  let start=6,duration=22;
  const near=layer(42,42,g=>glow(g,21,21,21,"#ffffffad"));
  const beam=layer(192,96,g=>{
    g.scale(2,1);glow(g,48,48,48,"#ffdd9e75");
  });
  function background(t,dt){
    const local=new Date();
    const hour=settings.fastDay?(21+t/5)%24:local.getHours()+local.getMinutes()/60+local.getSeconds()/3600;
    day=clamp(.5-.98*Math.cos(hour*Math.PI/12));
    const twilight=Math.max(0,1-Math.abs(Math.abs(hour-12)-6)/1.9);
    if(t>start+duration){
      start=t+36+random()*84;
      duration=18+random()*27;
    }
    const storm=clamp(Math.min((t-start)/4,(start+duration-t)/6));
    snow=settings.snow?storm:0;
    gust=Math.pow(Math.max(0,Math.sin(.61*t+.6*Math.sin(t*.33))),5);
    wind=settings.wind/100*(.32+.41*Math.sin(.28*t)+.18*Math.sin(t*1.7)+gust*.95+snow*.45);
    drift+=wind*dt*52;
    // The antenna oscillates about the roof bracket like a damped torsion spring.
    const load=wind*.039+.014*gust*Math.sin(t*8)+.004*Math.sin(2*t);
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
    c.save();c.fillStyle="#050b27";c.globalAlpha=.21*(1-day)+snow*.11;
    c.fillRect(0,0,1817,866);
    c.globalCompositeOperation="screen";
    c.globalAlpha=day*.51;
    c.fillStyle=gradient(c.createLinearGradient(0,0,0,820),["#63c4ff","#ffdda4","#568478","#25383b"]);
    c.fillRect(0,0,1817,866);
    c.globalAlpha=.47*day;
    glow(c,600+clamp((hour-6)/12)*720,90,464,"#fff8cd");
    c.globalAlpha=twilight;
    glow(c,hour<12?705:1235,243,690,"#ff864e");
    c.globalAlpha=(1-day)*.43;
    glow(c,945,110,235,"#fff5b4");
    c.globalAlpha=snow*.44;c.fillStyle="#6585a4";c.fillRect(0,0,1817,866);
    c.restore();
    // Orange spill from the porch fades in daylight.
    c.save();c.globalAlpha=(1-day)*(.38+.07*Math.sin(t*4));
    c.globalCompositeOperation="screen";
    c.drawImage(beam,455,594,383,127);
    c.restore();
    return {wind,day,drift};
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
  return {background,foreground};
}
