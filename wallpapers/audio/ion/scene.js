(() => {
  let bins=[],last=-2000;
  window.livelyAudioListener=a=>{bins=a||[];last=performance.now();};
  studio({amount:95,gain:85,budget:1940000},(g,w,h,opt,mouse)=>{
    const rand=randomSequence(249),unit=Math.max(.78,h/850);
    const bg=layer(w,h,b=>{
      b.fillStyle=linear(b,0,0,w,h,"#070814","#020412","#05030c");b.fillRect(0,0,w,h);
      for(let j=0;j<w*h/2400;j++){
        const r=rand()**5*1.35+.33;
        b.globalAlpha=.12+.45*rand();
        oval(b,rand()*w,rand()*h,r,r,"#e0e6ff");
      }
    });
    const stars=Array.from({length:300},()=>({x:rand(),p:rand()*TAU,d:rand()*2-1,s:rand()}));
    const flash=layer(64,64,b=>{glow(b,32,32,32,"#73e8ff67");glow(b,32,32,12,"#e4faff");});
    const cols=Math.ceil(Math.min(288,Math.max(138,w/7)));
    const fields=Array.from({length:cols+1},(_,i)=>({x:i/cols,bass:0}));
    const path=new Float32Array(cols+1);
    let focus=.52,yaw=0,phase=0,energy=0,twist=0,wave=0,sparks=[],origin=.5;
    function impulse(x,y){
      origin=x/w;wave=1;twist+=Math.PI;
      for(let i=0;i<112;i++){
        const a=rand()*TAU,z=rand();
        sparks.push({x,y,vx:Math.cos(a)*z*541,vy:Math.sin(a)*z*297,age:0,r:rand()*19});
      }
      sparks=sparks.slice(-330);
    }
    return {click:impulse,
      draw(t,dt){
        const {strength,sun,dawn,dusk}=Daylight;
        const day=sun*strength,twi=(dawn+dusk)*strength;
        const sound=performance.now()-last<440&&bins.length>0;
        const gain=opt.gain*.01;
        let bass=0;
        if(sound)for(let i=0;i<9;i++)bass+=(Math.abs(bins[i])||0)/9;
        energy=approach(energy,Math.min(1,gain*Math.sqrt(bass)*1.6),7,dt);
        focus=approach(focus,mouse.active?mouse.x/w:.55+.16*Math.cos(.32*t),3,dt);
        yaw=approach(yaw,mouse.active?(mouse.y/h-.5)*2.1:0,3,dt);
        wave*=Math.exp(-1.6*dt);
        phase=approach(phase,twist,2.1,dt);
        const hue=219-52*day+72*twi+27*Math.sin(.31*t)+phase*26;
        const theta=.67*t+phase;
        g.drawImage(bg,0,0);
        g.fillStyle="hsl("+hue+" 78% 6% / .40)";g.fillRect(0,0,w,h);
        g.globalCompositeOperation="lighter";
        g.save();g.translate(w*focus,h*(.47+.22*yaw));g.scale(1.7,.64);
        glow(g,0,0,h*.57,"#3455cc32");g.restore();
        for(const v of fields){
          const x=v.x,d=x-focus,a=theta*.74+x*9.24;
          const i=Math.round(Math.abs(.5-x)*1.37*bins.length);
          const power=sound?Math.min(1,Math.sqrt(Math.abs(bins[i]||0))*gain*1.56):0;
          v.bass=approach(v.bass,power,power>v.bass?18:5.5,dt);
          const crest=wave*Math.exp(-((Math.abs(x-origin)-(1-wave)*.72)**2)*96);
          const s=.118*Math.sin(a)+.082*Math.cos(4*x-1.11*theta);
          const f=Math.exp(-d*d*12);
          v.y=.495+s+f*yaw*.19+.16*crest;
          v.r=.047+.174*f+.088*Math.cos(5.3*x-t*.43)**2+.13*v.bass+.068*energy;
          v.a=.81*theta+6.6*x+2.9*Math.sin(x*4.3-t*.56)+crest*2.7;
          v.w=.065*Math.sin(a*.91)-.036*energy;
        }
        // A rotating ribbon with an elliptical cross section. Transformed
        // samples are shared between the filaments, sparks and fog.
        const count=opt.amount;
        g.save();g.lineWidth=1.12*unit;
        for(let i=0;i<count;i++){
          const a=i/Math.max(1,count-1),d=a*2-1;
          const q=2.86*d+theta*.44,ca=Math.cos(q),sa=Math.sin(q);
          const color=hue+122*a+19*Math.sin(q*.67);
          const alpha=.26+.19*energy+.37*a**5+.24*(1-a)**6;
          g.strokeStyle="hsl("+color+" 93% "+(53+18*a)+"% / "+alpha+")";
          g.beginPath();
          let j=0;
          for(const v of fields){
            if(i===0){v.cos=Math.cos(v.a);v.sin=Math.sin(v.a);}
            const offset=d*v.r*(ca*v.cos-sa*v.sin);
            const y=h*(v.y+offset+v.w*(ca*v.sin+sa*v.cos)+.058*d*d);
            g.lineTo(v.x*w,y);
            if(i===count-1)path[j]=y;
            j++;
          }
          g.stroke();
          if(i%6===0){g.globalAlpha=.065;g.lineWidth=31*unit;g.stroke();g.globalAlpha=.12;g.lineWidth=9*unit;g.stroke();g.lineWidth=1.12*unit;g.globalAlpha=1;}
        }
        g.restore();
        for(const p of stars){
          const px=(p.x+.028*t*(.15+p.s))%1;
          const v=fields[Math.floor(px*cols)];
          const y=p.s<.45?path[Math.floor(px*cols)]+p.d*h*.023:
            (v.y+v.r*p.d*Math.cos(v.a+p.p*.9)+.1*p.d)*h;
          const r=(7+p.s*18)*(1+energy*.58)*unit;
          g.globalAlpha=.21+.59*Math.sin(p.p+t)**2;
          g.drawImage(flash,px*w-r/2,y-r/2,r,r);
        }
        for(const p of sparks){
          p.age+=dt;p.x+=p.vx*unit*dt;p.y+=p.vy*unit*dt;p.vx*=Math.exp(-dt*1.66);p.vy*=Math.exp(-dt*1.32);
          g.globalAlpha=clamp01(1-p.age*.71);const r=p.r*unit;
          g.drawImage(flash,p.x-r,p.y-r,2*r,2*r);
        }
        sparks=sparks.filter(p=>p.age<1.42);
      }};
  });
})();
