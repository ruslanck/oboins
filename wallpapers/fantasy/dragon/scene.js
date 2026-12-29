(() => {
  let jet;
  function breath(c,curve,t,front,tail,power) {
    if(jet===undefined) {
      try {jet=makeFlame();} catch(e) {console.warn(e);jet=null;}
    }
    if(jet && jet(c,curve,t,front,tail,power))return;
    // Integrated graphics without WebGL: build the plume from hot gas puffs.
    for(let i=0;i<78;i++){
      const s=(t*1.35+i/78)%1;
      if(s>front||s<tail)continue;
      const [x,y]=curve(s);
      const r=19+78*s;
      const j=y+r*.39*Math.sin(i*42+t*4);
      c.globalAlpha=power*.92*(1-s*.38);
      glow(c,x,j,r,"#dd2905");glow(c,x,j,r*.5,"#ff8b21");
      glow(c,x,y,r*.36,"#ffcb68");
    }
    c.globalAlpha=1;
  }
  wallpaper(180,(c,w,h,opt,mouse)=>{
    const land=backdrop(w,h,.30),random=randomSequence(938);
    const tau=Math.PI*2,clamp=x=>Math.min(1,Math.max(0,x));
    const ash=Array.from({length:350},()=>({
      x:random()*1912,y:random()*823,s:random()**3*2.7+.35,
      a:random()*tau,b:random(),z:random()*2+.45
    }));
    const flamelet=layer(128,128,g=>{
      const rnd=randomSequence(432);
      for(let j=0;j<52;j++){
        const a=rnd()*tau,r=rnd()*34,x=64+Math.cos(a)*r,y=64+Math.sin(a)*r;
        glow(g,x,y,9+17*rnd(),j%4===0?"#faac2572":"#ff310251");
      }
      glow(g,64,69,32,"#fff087ed");
    });
    const eye=new Path2D("M543 248 Q578 242 622 278 C605 300 560 287 543 248");
    const iris=layer(94,59,g=>{
      const paint=gradient(g.createRadialGradient(48,29,2,46,26,48),
        ["#fff898","#ffb212","#db4803","#7b1500","#1e0602"]);
      g.fillStyle=paint;g.fillRect(0,0,94,59);
      for(let j=0;j<620;j++){
        const a=random()*tau,r=5+random()*32;
        g.strokeStyle=random()<.46?"#33120373":"#fff7a957";
        g.lineWidth=.2+random()*1.25;
        g.beginPath();g.moveTo(48+r*Math.cos(a),30+r*Math.sin(a));
        g.lineTo(48+(r+random()*10)*Math.cos(a+.035),30+(r+random()*5)*Math.sin(a));g.stroke();
      }
    });
    const dust=layer(56,56,g=>{
      glow(g,28,28,28,"#ff571344");glow(g,28,28,12,"#ff590f99");
      oval(g,28,28,2.4,4.7,"#ffdaa0");
    });
    const cloud=layer(160,160,g=>{
      for(let i=0;i<50;i++){
        const a=random()*tau,r=random()*42;
        glow(g,80+Math.cos(a)*r,80+Math.sin(a)*r,random()*30+9,"#44343d26");
      }
    });
    let focusX=1390,focusY=550,px=0,py=0;
    let t0=-100,now=0,autoAt=10,manual=false,blinkAt=4.5;
    let embers=[],impact=false;
    const aim=(x,y)=>[(x-land.x)*1912/land.width,(y-land.y)*823/land.height];
    function erupt(x,y,count,intensity){
      for(let j=0;j<count;j++){
        const a=random()*tau,speed=(65+random()*370)*intensity;
        embers.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-62,
          life:.36+random()*.91,r:.3+random()*2});
      }
      embers=embers.slice(-310);
    }
    function ignite(x,y,byMouse) {
      t0=now;manual=byMouse;impact=false;
      focusX=x;focusY=y;autoAt=now+23+random()*20;
    }
    return {
      click(x,y) {if(land.ready)ignite(...aim(x,y),true);},
      draw(t,dt) {
        now=t;
        if(!land.ready)return;
        c.drawImage(land.buffer,0,0);
        c.translate(land.x,land.y);c.scale(land.width/1912,land.height/823);
        const {sun,night,dawn,dusk,strength}=Daylight;
        const daylight=sun*strength;
        const [mx,my]=mouse.active?aim(mouse.x,mouse.y):[1240+Math.sin(t*.6)*493,387+Math.cos(t*.93)*175];
        if(opt.autoFire && t>autoAt){
          const x=Math.min(1570,(w*.83-land.x)*1912/land.width);
          ignite(x,521+random()*90,false);
        }
        const age=t-t0,fire=clamp(age*5)*clamp((2.35-age)*2.8);
        const blast=clamp((age-.19)*4)*clamp((2.05-age)*2.8);
        if(manual&&mouse.active&&age<1.6){
          focusX+=(mx-focusX)*(1-Math.exp(-dt*9));focusY+=(my-focusY)*(1-Math.exp(-dt*9));
        }
        const flicker=.8+.1*Math.sin(t*21)+.085*Math.cos(t*13);
        // Glow is bound to the stationary cracks in the basalt.
        c.save();c.globalCompositeOperation="screen";
        c.globalAlpha=strength*(.22+.78*sun);
        glow(c,1390,192,370,"#ff6a1a99");
        glow(c,1125,49,543,"#62b6ed72");
        c.globalAlpha=clamp(.65+.25*night*strength-.46*daylight);
        for(const [x,y,r] of [[1555,304,87],[1502,366,46],[1272,638,85],[924,708,130],[1480,793,118],[132,334,47],[212,529,64],[264,669,52]]){
          glow(c,x,y,r*(.85+.18*Math.sin(t*2.3+x)),"#ff49036f");
        }
        for(let i=0;i<23;i++){
          const a=(i*.618+t*.061)%1;
          const size=60+209*a;
          c.globalAlpha=.34*Math.sin(a*Math.PI);
          c.drawImage(cloud,1557-size/2+a*190,305-a*222-size/2,size,size);
        }
        c.restore();
        // Track the cursor with the slit pupil within a hand-traced eyelid.
        const dx=mx-583,dy=my-269,d=Math.hypot(dx,dy)||1;
        px+=(dx/d*13-px)*(1-Math.exp(-dt*6.8));py+=(dy/d*6-py)*(1-Math.exp(-dt*6.8));
        if(t>blinkAt+.27)blinkAt=t+3.8+random()*5.6;
        const blink=clamp(1-Math.abs(t-blinkAt-.105)/.105);
        c.save();c.clip(eye);c.drawImage(iris,535,238);
        c.save();c.translate(582+px,269+py);c.rotate(.19);
        const slit=4.4+5.9*night*strength-2.65*fire;
        c.beginPath();c.moveTo(0,-24);c.quadraticCurveTo(slit*1.66,1,0,23);
        c.quadraticCurveTo(-slit*1.66,2,0,-24);c.fillStyle="#130805";c.fill();
        oval(c,-4,-7,3.8,1.9,"#fffde2",.33);c.restore();
        if(blink>0){
          c.fillStyle="#180e0c";c.fillRect(532,237,98,57*blink);
          c.fillRect(532,299-19*blink,96,24);
        }
        c.restore();
        c.save();c.globalCompositeOperation="lighter";
        c.globalAlpha=(1-blink)*(.33+.3*fire+.17*night);
        glow(c,584,269,64,"#ff520d99");
        if(fire>.01){
          c.globalAlpha=flicker*fire;
          glow(c,627,403,163,"#ff641293");glow(c,792,457,217,"#fb3c224c");
          glow(c,594,388,60,"#ffcd50");
        }
        c.globalAlpha=.38+.1*Math.sin(2.6*t);
        glow(c,598,395,61,"#ff5e0a");c.restore();

        // Start along the jaw, then turn towards the selected point. A target
        // behind the dragon sends the plume around the outside of its muzzle.
        if(age<2.38){
          const fx=focusX,fy=focusY;
          const bend=clamp((1120-fx)/500)*(fy>406?245:-403);
          // Keep the jet tangent to the throat even when the pointer is behind the head.
          const elbow=clamp((1160-fx)/540);
          function curve(s){
            if(s<.28)return [615+734*s,398+246*s];
            const a=(s-.28)/.72,b=1-a;
            return [
              b*b*b*820+3*b*b*a*(1056+172*elbow)+3*b*a*a*(fx*.48+556+110*elbow)+a*a*a*(fx+Math.max(0,fx-910)*.17),
              b*b*b*467+3*b*b*a*(544+58*elbow)+3*b*a*a*(fy*.64+161+bend*1.46)+a*a*a*fy
                +Math.sin(3.14*a)*Math.sin(a*10-t*6)*3
            ];
          }
          const front=clamp((age-.12)/.43)*1.21,tail=-.22+clamp((age-1.72)/.55)*1.45;
          c.save();c.globalCompositeOperation="screen";
          if(front>0 && tail<1){
            breath(c,curve,t,front,tail,.95+.05*Math.sin(t*13));
            c.globalAlpha=.13*flicker;
            for(let s=Math.max(.1,tail);s<Math.min(1,front);s+=.07){
              const [x,y]=curve(s);glow(c,x,y,100+s*113,"#ff52049a");
            }
          }
          if(front>=1&&!impact){impact=true;erupt(fx,fy,76,1);}
          if(impact){
            c.globalAlpha=fire*flicker;
            glow(c,fx,fy,183,"#ff37058e");glow(c,fx,fy,81,"#ff7b13cc");
            for(let i=0;i<32;i++){
              const phase=(i*.618+t*1.95)%1;
              const x=fx+Math.sin(i*18.2)*phase*103,y=fy-(.67+.34*Math.sin(i*5))*phase*158;
              const radius=30+phase*66;
              c.globalAlpha=fire*(1-phase)*.75;
              c.drawImage(flamelet,x-radius,y-radius,2*radius,2*radius);
            }
            if(age<1.87)erupt(fx,fy,Math.round(115*dt),.65);
          }
          c.restore();
          if(blast>.15){
            const s=.2+random()*.77;
            if(front>s&&tail<s)erupt(...curve(s),Math.round(90*dt),.32);
          }
        }
        c.save();c.globalCompositeOperation="lighter";
        for(let j=0;j<opt.amount;j++){
          const a=ash[j];
          a.y-=dt*(12+a.b*79)*a.z;a.x+=dt*(23+29*Math.sin(a.a+t))*a.z;
          if(a.y<0||a.x>1920){a.y=830;a.x=random()*1912;}
          c.globalAlpha=clamp((a.y+179)/790)*(.43+.33*Math.sin(a.a+t*3));
          const size=a.s*11;
          c.drawImage(dust,a.x-size/2,a.y-size/2,size,size);
        }
        embers=embers.filter(b=>(b.life-=dt)>0);
        for(const b of embers){
          b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=235*dt;b.vx*=Math.exp(-1.6*dt);
          c.globalAlpha=clamp(b.life*2);
          c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.x-b.vx*.028,b.y-b.vy*.028);
          c.strokeStyle="#ffcc5e";c.lineWidth=b.r;c.stroke();
          c.drawImage(dust,b.x-10,b.y-10,20,20);
        }
        c.restore();
      }
    };
  });
})();
