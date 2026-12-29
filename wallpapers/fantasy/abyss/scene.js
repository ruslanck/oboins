wallpaper(8,(c,w,h,opt,mouse)=>{
  const random=randomSequence(424),tau=2*Math.PI,u=Math.min(w,h)/820;
  const ruins=backdrop(w,h),clip=x=>Math.max(0,Math.min(1,x));
  const inks=[
    ["#91ffff","#35baff","#4963ff","#ae90ff"],
    ["#ffdffa","#ff7dc8","#af4efa","#fdacb5"],
    ["#e6fbff","#6fffd4","#10849d","#36b6ff"],
    ["#fff7dd","#ffb483","#ef578b","#df65ff"]
  ];
  const motes=Array.from({length:300},()=>[random()*w,random()*h,random(),random()*tau]);
  const shoal=Array.from({length:48},()=>[random(),random(),random()]);
  const scatter=layer(80,80,g=>{
    glow(g,40,40,40,"#4eeaff5d");glow(g,40,40,13,"#57c6ffcb");
    oval(g,40,40,4,4,"#ecffff");
  });
  // Precompute a feathered shaft, then project it at changing angles.
  const beam=layer(96,384,g=>{
    g.fillStyle=gradient(g.createLinearGradient(0,0,96,0),
      ["#aaffff00","#85ecff09","#bceeff2c","#77ccff0e","#77ccff00"]);
    g.fillRect(0,0,96,384);
    g.globalCompositeOperation="destination-in";
    g.fillStyle=gradient(g.createLinearGradient(0,0,0,384),["#fff","#ffffff58","#ffffff00"]);
    g.fillRect(0,0,96,384);
  });
  const bells=[
    [.49,.37,1.08,0],[.23,.57,.60,1],[.73,.54,.69,2],[.62,.21,.38,1],
    [.34,.19,.32,2],[.86,.34,.45,0],[.15,.34,.34,3],[.58,.72,.24,1],
    [.32,.74,.36,0],[.80,.70,.28,3],[.08,.64,.31,2],[.43,.57,.24,1],
    [.72,.13,.26,2],[.94,.52,.32,1]
  ].map(([x,y,size,ink],id)=>({
    x:x*w,y:y*h,homeX:x,homeY:y,scale:size*u,id,ink:inks[ink],
    vx:0,vy:0,phase:random()*tau,tilt:0,charge:0,
    spine:Array.from({length:24},(_,j)=>[x*w,y*h+j*size*u*13.4])
  }));
  function move(b,t,dt){
    const s=b.scale,j=b.id;
    b.phase+=dt*(2.14+j*.074+b.charge*3.4);
    b.charge*=Math.exp(-dt*1.55);
    const pulse=Math.sin(b.phase);
    const px=mouse.x-b.x,py=mouse.y-b.y;
    const dist=Math.hypot(px,py);
    const attraction=mouse.active?(j===0?.52:Math.exp(-dist/(u*400))*.59):0;
    const tx=w*b.homeX+Math.sin(j*3+t*.42)*39*u;
    const ty=h*b.homeY+Math.cos(j*2+t*.35)*47*u;
    const dx=tx+(mouse.x-tx)*attraction-b.x;
    const dy=ty+(mouse.y-ty)*attraction-b.y;
    // A contraction displaces water downwards. Drag slows the bell on release.
    b.vx+=(dx*2.7+Math.sin(t*.8+j)*12*u)*dt;
    b.vy+=(dy*2.25+s*(61-239*Math.max(0,pulse)**2))*dt;
    for(let i=0;i<opt.amount;i++){
      const other=bells[i];if(b===other)continue;
      const ax=b.x-other.x,ay=b.y-other.y,L=Math.hypot(ax,ay)||1;
      const sep=(s+other.scale)*109;
      if(L<sep){
        const force=(sep-L)*dt*6/L;
        b.vx+=ax*force;b.vy+=ay*force;
      }
    }
    const drag=Math.exp(-2.2*dt);b.vx*=drag;b.vy*=drag;
    b.x=Math.min(w-s*49,Math.max(49*s,b.x+b.vx*dt));
    b.y=Math.min(h-s*45,Math.max(81*s,b.y+b.vy*dt));
    b.tilt+=(Math.atan(b.vx/(u*100))*.54+.12*Math.sin(b.phase*.56)-b.tilt)*(1-Math.exp(-4*dt));
    // The spine passes displacement down the trailing oral arms with a delay.
    b.spine[0]=[b.x,b.y];
    for(let i=1;i<b.spine.length;i++){
      const p=b.spine[i],a=b.spine[i-1];
      p[0]+=dt*(24*Math.sin(i*.22-t*1.5+j)-b.tilt*24)*s;
      p[1]+=dt*92*s;
      const x=p[0]-a[0],y=p[1]-a[1],L=Math.hypot(x,y)||1;
      const k=13.4*s/L;
      p[0]=a[0]+x*k;p[1]=a[1]+y*k;
    }
  }

  function trails(b,t,width){
    const [white,light,base,accent]=b.ink,s=b.scale,a=b.phase;
    const N=b.id===0?32:16;
    c.lineCap="round";
    for(let i=0;i<N;i++){
      const phi=i*tau/N;
      const len=12+Math.floor(10*(.5+.5*Math.sin(i*42+b.id)));
      const spread=Math.cos(phi);
      const points=[];
      for(let j=0;j<=len;j++){
        const d=j/len,k=1-d;
        const [x,y]=b.spine[j];
        const wiggle=Math.sin(d*9-a+phi*2)*8+Math.cos(d*14-t*1.4+phi)*4;
        const lateral=s*(spread*width*(.36+.5*k)+wiggle*(.23+1.65*d)+d*26*Math.sin(phi*7));
        const lean=b.tilt*Math.exp(-d*4);
        points.push([x+lateral*Math.cos(lean),y+s*(-5+Math.sin(phi)*13+wiggle*.55)+lateral*Math.sin(lean)]);
      }
      c.beginPath();c.moveTo(...points[0]);
      for(let j=1;j<len;j++){
        const [x,y]=points[j],q=points[j+1];
        c.quadraticCurveTo(x,y,(x+q[0])/2,(y+q[1])/2);
      }
      c.strokeStyle=(i%2===0?accent:light)+(i%3===0?"ce":"7d");c.lineWidth=(i%5===0?1.45:.66)*s;c.stroke();
      const p=points[1+Math.floor(((i*.43+t*.32)%1)*(len-1))];
      oval(c,p[0],p[1],s*1.25,s*1.75,white);
    }
    for(let k=0;k<4;k++){
      const phase=a*.76+k*1.72;
      const count=51+4*k,pts=[];
      for(let i=0;i<count;i++){
        const d=i/count,j=Math.floor(i/4),z=i/4-j;
        const l=b.spine[j],r=b.spine[j+1];
        const x=l[0]+(r[0]-l[0])*z,y=l[1]+(r[1]-l[1])*z;
        const radius=(1-d)**.72*(10+6*Math.cos(d*32+phase)+3*Math.sin(d*97));
        const mid=x+s*((k-1.5)*15+Math.sin(d*8-phase)*14+d*15*Math.sin(k*2));
        pts.push([mid,y-10*s+Math.sin(d*36+phase)*s*3+(mid-x)*Math.sin(b.tilt)*(1-d),s*radius]);
      }
      c.beginPath();
      for(const [x,y,r] of pts)c.lineTo(x-r,y);
      for(let i=pts.length-1;i>=0;i--)c.lineTo(pts[i][0]+pts[i][2],pts[i][1]);
      c.closePath();c.fillStyle=(k%2?light:accent)+"36";c.fill();
      c.strokeStyle=white+"8a";c.lineWidth=.9*s;c.stroke();
      c.beginPath();
      for(let j=0;j<pts.length;j++){
        const [x,y,r]=pts[j];c.lineTo(x+Math.sin(j*.77+phase)*r,y);
      }
      c.lineWidth=2.3*s;c.strokeStyle=light+"85";c.stroke();
    }
  }

  function jelly(b,t){
    const [white,light,base,accent]=b.ink;
    const pulse=Math.sin(b.phase),s=b.scale;
    const r=93-12*pulse,height=74+10*pulse;
    const night=Daylight.night*Daylight.strength;
    c.save();c.globalCompositeOperation="screen";
    c.globalAlpha=clip(.66+night*.22+b.charge*.4);
    glow(c,b.x,b.y-20*s,s*(164+71*b.charge),light+"72");
    glow(c,b.x,b.y+38*s,s*113,base+"65");
    trails(b,t,r);
    c.translate(b.x,b.y);c.rotate(b.tilt);c.scale(s,s);
    // Behind the translucent dome, four radial canals twist into a rosette.
    for(let k=0;k<4;k++){
      const a=k*tau/4+t*.16;
      oval(c,Math.cos(a)*21,-23+Math.sin(a)*9,21,10,accent+"5b",Math.sin(a)*.67);
      c.strokeStyle=white+"be";c.lineWidth=1.5;c.stroke();
    }
    const cap=new Path2D();
    cap.moveTo(-r,0);
    cap.bezierCurveTo(-r-3,-height*.7,-r*.55,-height,0,-height);
    cap.bezierCurveTo(r*.55,-height,r+3,-height*.7,r,0);
    for(let j=0;j<=85;j++){
      const a=j/85*Math.PI;
      cap.lineTo(Math.cos(a)*r,Math.sin(a)*(15+4*Math.sin(a*17+b.phase)));
    }
    cap.closePath();
    const g=gradient(c.createRadialGradient(-r*.22,-height*.81,0,0,-height*.25,r*1.04),
        [white+"b0",light+"80",base+"59",accent+"8f",white+"b4"]);
    c.fillStyle=g;c.fill(cap);c.lineWidth=2.1;c.strokeStyle=white+"b9";c.stroke(cap);
    c.save();c.clip(cap);
    for(let j=0;j<32;j++){
      const a=j/32*tau+b.phase*.05;
      const x=r*Math.cos(a),y=14*Math.sin(a);
      c.beginPath();c.moveTo(0,-height*.97);
      c.bezierCurveTo(x*.52,-height*.89+y,x*.8,-height*.6+y,x,y);
      c.strokeStyle=j%4===0?white+"cb":white+"49";c.lineWidth=j%4===0?1.64:.68;c.stroke();
    }
    for(let i=0;i<(b.id===0?168:50);i++){
      const x=Math.sin(i*71)*r,y=10-(i*.618%1)*(height+10);
      oval(c,x,y,1.08,1.26,i%4?white+"8e":white);
    }
    c.restore();
    for(let j=0;j<36;j++){
      const a=j/36*tau,x=r*Math.cos(a),y=Math.sin(a)*(14+3*Math.sin(17*a+b.phase));
      glow(c,x,y,8,light+"80");oval(c,x,y,1.5,1.3,white);
    }
    glow(c,0,-20,42+22*b.charge,white+"a1");
    c.restore();
  }

  let waves=[],bubbles=[];
  return {
    click(x,y){
      waves.push({x,y,t:0});waves=waves.slice(-6);
      for(const b of bells.slice(0,opt.amount)){
        const dx=b.x-x,dy=b.y-y,dist=Math.hypot(dx,dy)||1;
        const force=660*u/(1+dist/(280*u));
        b.vx+=dx/dist*force;b.vy+=dy/dist*force;b.charge=1;
      }
      for(let i=0;i<35;i++)bubbles.push({x,y,vx:(random()-.5)*450,vy:-40-random()*240,r:random()*9+2,age:0});
      bubbles=bubbles.slice(-170);
    },
    draw(t,dt){
      if(!ruins.ready)return;
      c.drawImage(ruins.buffer,0,0);
      const day=Daylight.sun*Daylight.strength;
      c.save();c.fillStyle="#04072a";c.globalAlpha=.16+.21*Daylight.night*Daylight.strength;
      c.fillRect(0,0,w,h);c.restore();
      c.save();c.globalCompositeOperation="screen";
      for(let i=0;i<11;i++){
        const start=(.3+i*.049+.03*Math.sin(t*.52+i))*w;
        const end=start-(.55+.18*Math.cos(t*.32+i*.49))*h;
        c.globalAlpha=(.45+.49*day)*(.68+.28*Math.sin(t+i));
        c.save();c.translate(start,0);c.transform(1,0,(end-start)/h,1,0,0);
        const width=w*(.065+.034*Math.cos(t*.17+i*3));
        c.drawImage(beam,-width/2,0,width,h);c.restore();
      }
      if(mouse.active)glow(c,mouse.x,mouse.y,u*214,"#83fff44b");
      for(const [xx,yy,s,p] of motes){
        const x=(xx+Math.cos(t*.6+p)*u*24+t*(6+14*s)*u)%w;
        const y=((yy-t*(8+13*s)*u)%h+h)%h;
        c.globalAlpha=.23+.38*(.5+.5*Math.sin(p+t*1.88));
        const z=4+s**6*34*u;
        c.drawImage(scatter,x-z/2,y-z/2,z,z);
      }
      c.restore();
      for(const [a,b,z] of shoal){
        const x=((t*34*u+a*w*.35)%(w+w*.46))-w*.34;
        const y=h*(.25+b*.23)+Math.sin(a*7+t*.96)*22*u;
        const r=(.6+z)*u*(5+3*b);
        oval(c,x,y,r,r*.35,"#02182f94",.12*Math.cos(a*7+t));
        c.fillStyle="#02182f9a";c.beginPath();c.moveTo(x-r*.68,y);
        const tail=r*(1.34+.23*Math.sin(t*7+a*23));
        c.lineTo(x-tail,y-r*.41);c.lineTo(x-tail,y+r*.41);c.fill();
      }
      for(let j=opt.amount-1;j>=0;j--){move(bells[j],t,dt);jelly(bells[j],t);}
      waves=waves.filter(q=>(q.t+=dt)<1.9);
      for(const q of waves){
        const r=550*u*q.t**.76;
        c.globalAlpha=(1-q.t/1.9)**3;
        c.beginPath();c.arc(q.x,q.y,r,0,tau);
        c.strokeStyle="#58ddff21";c.lineWidth=26*u;c.stroke();
        c.strokeStyle="#b7fcffb5";c.lineWidth=2*u;c.stroke();
      }
      bubbles=bubbles.filter(b=>(b.age+=dt)<2.7);
      for(const b of bubbles){
        b.x+=(b.vx+19*Math.sin(t*4+b.r))*u*dt;b.vx*=Math.exp(-dt*1.5);b.y+=b.vy*u*dt;
        c.globalAlpha=clip(1-b.age/2.7);
        c.beginPath();c.arc(b.x,b.y,b.r*u,0,tau);c.lineWidth=u;c.strokeStyle="#a5f2ffbc";c.stroke();
        oval(c,b.x-b.r*u*.32,b.y-b.r*u*.62,b.r*u*.31,b.r*u*.12,"#fff",-.43);
      }
    }
  };
});
