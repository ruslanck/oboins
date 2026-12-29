(() => {
  const island=document.getElementById("island");
  const sat=x=>Math.min(1,Math.max(0,x));
  const tau=Math.PI*2;
  let paint;
  if(window.WebGL2RenderingContext) {
    try {paint=coastline();}
    catch(error) {console.warn("Using the 2D coastal renderer.",error);}
  }
  island.decode().then(()=>wallpaper(72,(c,w,h,opt,mouse)=>{
    const rand=randomSequence(33);
    const u=Math.min(w*1.25,h)/900;
    const skyline=.556,foot=.62;
    const size=Math.min(.546*h,.79*w),width=size*1.5;
    const left=Math.max(.04*w,.277*w-width*490/1536),top=foot*h-size*977/1024;
    const lx=left+width*490/1536,ly=top+size*169/1024;
    const m=size/1024;
    const rock=layer(Math.ceil(width),Math.ceil(size),g=>g.drawImage(island,0,0,width,size));
    const nightRock=layer(rock.width,rock.height,g=>{
      g.drawImage(rock,0,0);g.globalCompositeOperation="source-atop";
      g.fillStyle=gradient(g.createLinearGradient(0,0,0,size),["#0c214b99","#11213da8","#030d21cd"]);
      g.fillRect(0,0,width,size);
    });
    const cone=layer(720,164,g=>{
      // Single preintegrated cone with an exponential falloff across the beam.
      for(let x=0;x<720;x++){
        const f=x/720,s=4+f*77;
        const light=g.createLinearGradient(0,82-s,0,82+s);
        g.fillStyle=gradient(light,["#ffcc6d00","#ffcf7113","#ffda884c","#fff8d4a9","#ffda884c","#ffcf7113","#ffcc6d00"]);
        g.globalAlpha=(1-f)**1.39;
        g.fillRect(x,0,1,164);
      }
    });
    const vapor=layer(80,80,g=>glow(g,40,40,40,"#d1f6ff4b"));
    const glint=layer(32,32,g=>glow(g,16,16,16,"#66fffead"));
    const birdCount=7;
    const gulls=Array.from({length:birdCount},(_,i)=>({
      x:rand()*1.08-.04,y:rand()*.21+.153,s:rand()*.7+.38,phase:i*3.13
    }));
    const stars=Array.from({length:400},()=>[rand()*w,rand()*h*skyline,.36+rand()*1.3]);
    const spray=Array.from({length:200},()=>({x:rand(),phase:rand(),speed:.46+rand()*.31,r:rand()*1.7+.3}));
    const ripples=Array.from({length:3200},()=>({
      x:rand(),y:rand(),r:rand(),phase:rand()*tau
    }));
    const wakes=new Float32Array(20);
    const drops=[],comets=[];
    let clock=0,aimX=w*.85,aimY=h*.34,active=-90,flare=0,ringIndex=0;
    let lastX=0,lastY=0,lastTouch=-90,signal=-90;
    function water(x,y,power){
      const offset=4*(ringIndex++ % 5);
      const depth=4.6*.91/Math.max(.038,y/h-skyline);
      wakes.set([(x/w-.5)*w/h*depth/.91,depth,0,power],offset);
      const n=power>.7?78:7;
      for(let j=0;j<n;j++){
        const a=tau*rand(),s=power*(62+rand()*273);
        drops.push({x,y,vx:s*Math.cos(a),vy:-s*(.22+rand()*.85),z:rand(),age:0,r:rand()*1.75+.56});
      }
      if(drops.length>420)drops.splice(0,drops.length-420);
    }
    function onIsland(x,y){
      const a=(x-left)/width,b=(y-top)/size;
      return a>.026&&a<.958 && b<.954 &&
        ((a>.262&&a<.38&&b>.045) || b>.583+Math.abs(a-.28)*.55);
    }
    function move(x,y) {
      active=clock;
      if(y>h*.6 && !onIsland(x,y) && clock-lastTouch>.13&&Math.hypot(x-lastX,y-lastY)>20*u){
        water(x,y,.23);lastTouch=clock;lastX=x;lastY=y;
      }
    }
    function click(x,y) {
      active=clock;
      if(onIsland(x,y)){signal=clock;return;}
      if(y>=skyline*h){water(x,Math.max(.60*h,y),1.25);return;}
      flare=1;
      comets.push({x,y,age:0,d:x>w*.51?1:-1});
      if(comets.length>7)comets.shift();
    }
    function fallback(t,f){
      const [sun,dusk,sx,sy]=f.light;
      const y=skyline*h;
      c.fillStyle=gradient(c.createLinearGradient(0,0,0,y),["#030721","#1e456c","#ac83b6"]);
      c.fillRect(0,0,w,y+1);
      c.globalAlpha=1-sun;
      for(const [x,y,r] of stars)oval(c,x,y,u*r,u*r,"#d1f3ffdb");
      c.globalAlpha=sun;c.fillStyle=gradient(c.createLinearGradient(0,0,0,y),["#155791","#95dde8","#fdf4d7"]);c.fillRect(0,0,w,y+1);
      c.globalAlpha=dusk;c.fillStyle=gradient(c.createLinearGradient(0,0,0,y),["#321753","#ad5178","#ff9036"]);c.fillRect(0,0,w,y+1);
      c.globalAlpha=1;glow(c,sx*w,sy*h,h*.21,"#fff4c463");
      oval(c,sx*w,sy*h,h*.037,h*.037,"#fff7da");
      c.globalAlpha=(1-sun)*.43+flare*.56;
      for(let x=0;x<w;x+=3){
        const edge=h*(.28+.12*Math.sin(x*5/h+t*.4)+.04*Math.sin(x*17/h+t*.32));
        const grad=gradient(c.createLinearGradient(0,edge-h*.22,0,edge),["#7b28df00","#0ce8af78","#48ffd4ac","#25dab400"]);
        c.fillStyle=grad;c.fillRect(x,edge-h*.22,3,h*.22);
      }
      c.globalAlpha=1;
      c.fillStyle=gradient(c.createLinearGradient(0,y,0,h),["#255676","#0c324a","#04112c"]);
      c.fillRect(0,y,w,h-y);
      c.save();
      const depth=opt.amount*.0087+.36;
      for(const q of ripples){
        const f=q.y;
        const b=y+(h-y)*f*f;
        const x=((q.x+.008*f*t+.006*Math.sin(q.phase+t*1.35))%1)*w;
        const a=t+q.phase;
        const moon=Math.abs(x-w*sx)<(13+f*97)*u;
        const light=Math.abs(x-lx)<(6+f*53)*u&&b>h*foot;
        c.fillStyle=moon?"#ffdb91":light?"#ffab58":q.r>.7?"#102138":"#7bbad0";
        c.globalAlpha=(.37+.31*Math.cos(a*2.35))*(moon||light?.86:.33);
        oval(c,x,b+Math.sin(a+f*7.7)*f*8*u*depth,(3+33*f*q.r)*u,(.62+2*f*q.r)*u,c.fillStyle,.049*Math.cos(t+q.phase));
      }
      c.restore();
      for(let i=0;i<5;i++){
        const [px,z,age,power]=wakes.subarray(i*4,i*4+4);
        if(!power)continue;
        c.globalAlpha=sat(power*Math.exp(-age));c.strokeStyle="#39fff6";c.lineWidth=2*u;
        c.beginPath();c.ellipse(w*.5+h*.91*px/z,h*(skyline+4.6*.91/z),h*.91*3*age/z,h*.91*13*age/(z*z),0,0,tau);
        c.stroke();
      }
      c.globalAlpha=1;
    }
    function outcrop(t,day,energy) {
      c.save();
      c.drawImage(rock,left,top);
      c.globalAlpha=1-day;
      c.drawImage(nightRock,left,top);
      c.globalAlpha=1;
      c.translate(left,top);c.scale(m,m);
      c.globalCompositeOperation="screen";
      c.globalAlpha=.88*(1-day)+.12;
      for(const [x,y] of [[652,627],[714,630],[874,672]]){
        glow(c,x,y,73+5*Math.sin(t*2.9+x),"#ff922bc9");
        c.fillStyle="#ffd56bb8";c.fillRect(x-8,y-15,16,30);
      }
      // A broken white waterline and wind-blown spindrift at the foot of the rock.
      c.globalAlpha=1;
      for(const k of spray){
        const phase=(k.phase+t*k.speed)%1;
        const x=21+1477*k.x;
        const wall=1+.64*Math.cos(x*.033+t*2.4)+.4*Math.cos(x*.074-t*1.45);
        const y=980-67*wall*(.35+opt.amount*.008)*phase*(1-phase)+6*Math.sin(x+t*5);
        c.globalAlpha=(.28+.65*day)*Math.sin(phase*Math.PI);
        if(k.r>1.3)c.drawImage(vapor,x+phase*13-28,y-22,53,36);
        oval(c,x+phase*24,y,k.r*1.34,k.r,"#e1faff");
      }
      for(let i=0;i<132;i++){
        const x=16+i*11.32;
        c.globalAlpha=.48+.32*Math.sin(x+t*2.2);
        oval(c,x,978+Math.sin(x*.019+t*3.2)*4,9+6*Math.cos(x+t*2),1.6,"#d2f6ff");
      }
      // The lantern is stationary. Only the Fresnel lens and its beam sweep.
      c.globalAlpha=sat(energy);
      c.translate(490,169);c.scale(1,.66);
      glow(c,0,0,198,"#ff9b3885");glow(c,0,0,93,"#ffd98ec9");
      glow(c,0,0,49,"#ffffff");
      c.restore();
    }

    function shaft(t,day,power){
      const angle=Math.atan2(aimY-ly,aimX-lx);
      const len=Math.max(45*u,Math.hypot(aimY-ly,aimX-lx));
      c.save();c.translate(lx,ly);c.rotate(angle);
      c.globalCompositeOperation="screen";
      const spread=len*.132+14*m;
      c.globalAlpha=sat(power*.88);
      c.drawImage(cone,0,-spread,len,spread*2);
      c.restore();
      c.save();c.globalCompositeOperation="screen";c.globalAlpha=sat(power);
      glow(c,lx,ly,42*u,"#ffdea6cb");
      c.translate(lx,ly);c.scale(1,.051);
      glow(c,0,0,121*u,"#ffebc1c0");c.restore();
      const elapsed=t-signal;
      if(elapsed<3.1){
        c.save();c.globalCompositeOperation="screen";
        for(let i=0;i<3;i++){
          const a=elapsed-i*.46;
          if(a<0||a>2.)continue;
          c.globalAlpha=(1-a*.5)**2;
          c.beginPath();c.arc(lx,ly,u*(8+225*a),0,tau);
          c.lineWidth=u*(1+3*(1-a*.5));c.strokeStyle="#ffe698";c.stroke();
          glow(c,lx,ly,99*u,"#ffa84592");
        }
        c.restore();
      }
    }
    function flight(t,dt,day){
      c.save();
      for(const b of gulls) {
        b.x+=(.021+.019*b.s)*dt;
        if(b.x>1.08)b.x=-.08;
        const x=b.x*w,y=h*(b.y+.036*Math.sin(t*.71+b.phase)-.074*flare);
        const turn=.19*Math.sin(t*.67+b.phase);
        const flap=3.2+Math.sin(7*t+b.phase)*4.3*sat(Math.sin(1.34*t+b.phase));
        c.save();c.translate(x,y);c.rotate(turn);c.scale(u*b.s,u*b.s);
        c.globalAlpha=.72*day+.24;
        c.fillStyle="#091322";
        c.beginPath();c.moveTo(-16,-flap);c.quadraticCurveTo(-7,-flap-4,0,-.8);
        c.quadraticCurveTo(8,-flap-4,17,-flap+1);c.quadraticCurveTo(6,-flap+.04,0,2.1);
        c.quadraticCurveTo(-7,-flap,-16,-flap);c.fill();c.restore();
      }
      c.restore();
    }
    function effects(dt){
      c.save();c.globalCompositeOperation="lighter";
      for(let i=comets.length-1;i>=0;i--){
        const p=comets[i],a=p.age+=dt;
        if(a>2.65){comets.splice(i,1);continue;}
        const f=1-Math.min(1,a/.85),x=p.x+p.d*f*w*.42,y=p.y-f*h*.37;
        c.globalAlpha=sat(1.3-a);
        const grad=c.createLinearGradient(x,y,x+p.d*h*.43,y-h*.17);
        c.strokeStyle=gradient(grad,["#ddfbff","#63fffdb3","#0afafc00"]);
        c.lineWidth=2.3*u;c.beginPath();c.moveTo(x,y);
        c.quadraticCurveTo(x+p.d*w*.134,y-h*.11,x+p.d*w*.29,y-h*.2);c.stroke();
        glow(c,x,y,23*u,"#75fcfe");
        if(a>.85){
          const q=a-.85;
          c.globalAlpha=sat(1-q/1.8);
          for(let j=0;j<43;j++){
            const angle=j*2.39,r=(1-Math.exp(-q*2.1))*(14+(j*123.7)%100)*u;
            c.drawImage(glint,p.x+Math.cos(angle)*r-6*u,p.y+Math.sin(angle)*r+q*q*39*u-6*u,12*u,12*u);
          }
        }
      }
      for(let i=drops.length-1;i>=0;i--){
        const d=drops[i];d.age+=dt;
        const f=d.age;
        const y=d.y+u*(d.vy*f+346*f*f);
        if(y>d.y+6||f>1.46){drops.splice(i,1);continue;}
        const x=d.x+d.vx*u*f/(1+f*1.65);
        c.globalAlpha=sat(1-f*.95);
        if(d.r>1.5)c.drawImage(glint,x-7*u,y-7*u,14*u,14*u);
        oval(c,x,y,d.r*u,d.r*1.26*u,"#a4ffff");
      }
      c.restore();
    }
    return {
      move,click,
      draw(t,dt){
        clock=t;
        flare*=Math.exp(-dt*.24);
        const {hour,sun,dawn,dusk,strength}=Daylight;
        const bright=sun*strength;
        const twilight=(dawn+dusk)*strength;
        const high=strength*Math.max(0,Math.sin((hour-6)*Math.PI/12));
        const sunX=.72+.139*Math.sin((hour-12)*Math.PI/12)*strength;
        const sunY=skyline-.067-.32*(high+.78*(1-bright)*(1-twilight));
        const steer=mouse.active?sat(3.2-(t-active)):0;
        const turn=t*.52;
        const x=lx+w*Math.cos(turn)*.93,y=ly+h*(.07+.067*Math.sin(turn));
        const follow=1-Math.exp(-dt*5.7);
        aimX+=(x+(mouse.x-x)*steer-aimX)*follow;
        aimY+=(y+(mouse.y-y)*steer-aimY)*follow;
        const beam=.13+.87*Math.max(1-bright,steer*.88);
        const power=beam*(.71+.27*Math.cos(turn)+.36*steer)+.68*sat(2.4-(t-signal));
        for(let i=0;i<20;i+=4){
          wakes[i+2]+=dt;
          if(wakes[i+2]>4)wakes[i+3]=0;
        }
        const frame={
          world:[t,w/h,skyline,.36+opt.amount*.0087],
          light:[bright,twilight,sunX,sunY],
          pulse:[mouse.x/w,mouse.y/h,flare,steer],
          coast:[lx/w,size/h,ly/h,power],wakes
        };
        const surf=paint?.(w,h,frame);
        if(surf)c.drawImage(surf,0,0);
        else fallback(t,frame);
        flight(t,dt,bright);outcrop(t,bright,power);shaft(t,bright,power);effects(dt);
      }
    };
  }));
})();
