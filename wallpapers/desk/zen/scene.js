studio({maple:true,amount:55,budget:1950000},(g,w,h,opt,mouse,prev)=>{
  const rand=randomSequence(1703),u=Math.min(h,w)/900;
  const stones=[[.248,.41,105,73,-.49],[.177,.583,53,35,.23],[.336,.412,29,25,.66],
                [.765,.65,93,61,.64],[.83,.522,56,34,-.6],[.737,.762,24,18,.32]];
  // A low-frequency dune field with closely spaced rake grooves. Grain and
  // surface relief are computed only when the screen geometry changes.
  const sand=layer(w,h,c=>{
    const pix=c.createImageData(w,h),bytes=pix.data;
    const a=stones[0],b=stones[3];
    for(let j=0;j<h;j++){
      const left=((j-a[1]*h)/u)**2,right=((j-b[1]*h)/u)**2;
      for(let i=0;i<w;i++){
        const d1=Math.sqrt(((i-a[0]*w)/u)**2+left);
        const d2=Math.sqrt(((i-b[0]*w)/u)**2+right);
        const d=Math.min(d1,d2);
        const p=1-smoothstep(148,334,d);
        const q=(j*.95+i*.29)/u+3.1*Math.sin(i/u*.008);
        const base=(1-p)*Math.sin(q*.41)+p*Math.sin(d*.39+.04*Math.sin(i/u*.031));
        const grit=(rand()+rand()-1)*67;
        const shade=191+grit+base*17+10*Math.sin(q*.021)-13*j/h;
        const n=(j*w+i)*4;
        bytes[n]=shade+17;bytes[n+1]=shade+6;bytes[n+2]=shade-18;bytes[n+3]=255;
      }
    }
    c.putImageData(pix,0,0);
  });
  const garden=layer(w,h,c=>{
    for(const [x,y,a,b,angle] of stones){
      c.save();c.translate(x*w,y*h);c.scale(u,u);c.rotate(angle);
      const outline=new Path2D();
      for(let i=0;i<96;i++){
        const t=i/96*TAU,r=1+.069*Math.sin(t*3)+.025*Math.cos(t*7)+rand()*.015;
        outline.lineTo(Math.cos(t)*r*a,Math.sin(t)*r*b);
      }
      outline.closePath();c.shadowColor="#2b170d9c";c.shadowBlur=18*u;c.shadowOffsetX=12*u;c.shadowOffsetY=16*u;
      c.fillStyle="#1c1e19";c.fill(outline);c.shadowColor="transparent";
      c.clip(outline);
      const grad=c.createRadialGradient(-a*.37,-b*.48,1,-a*.15,-b*.33,a*1.25);
      c.fillStyle=gradient(grad,["#77766d","#4a4b44","#353931","#151714","#080906"]);
      c.fillRect(-a*1.2,-b*1.2,a*2.4,b*2.4);
      for(let i=0;i<a*71;i++){
        const px=(rand()-.5)*a*2.2,py=(rand()-.5)*b*2.2;
        c.fillStyle=rand()<.4?"#ededd429":"#101c2136";c.fillRect(px,py,.5+rand()*2,.45+rand()*1.1);
        if(i%52===0)glow(c,px,py,a*(.13+.14*rand()),i%104?"#3b3e3175":"#a1a48e1c");
      }
      c.lineWidth=1.5;
      for(let j=0;j<4;j++){
        c.beginPath();const py=rand()*b;
        for(let i=0;i<22;i++)c.lineTo(-a+i*a*.1,py-i*2+Math.sin(i*.68)*4+rand()*2);
        c.strokeStyle="#f1f8d61c";c.stroke();
      }
      c.restore();
    }
  });
  const drawing=layer(w,h,c=>{if(prev)c.drawImage(prev,0,0,w,h);}),pen=drawing.getContext("2d");
  const shade=layer(w,h,c=>{
    c.fillStyle="#302f1d";c.strokeStyle="#302f1d";
    for(let side=0;side<2;side++){
      c.save();
      if(side){c.translate(w,h);c.rotate(Math.PI);}
      c.scale(u,u);
      c.lineWidth=9;
      for(let j=0;j<5;j++){
        const a=j*.49+.24;
        c.beginPath();c.moveTo(15,-60);c.quadraticCurveTo(348*a,18,390*a,142);c.stroke();
        for(let n=0;n<11;n++){
          c.save();c.translate(390*a*(1-(1-n/11)**2),-46+16*n);c.rotate(rand()*1.9+.3);
          c.beginPath();c.moveTo(0,0);c.bezierCurveTo(32,-19,92,-20,159,0);c.quadraticCurveTo(53,16,0,0);
          c.fill();c.restore();
        }
      }
      c.restore();
    }
  });
  const blur=layer(w,h,c=>{c.filter="blur("+Math.max(4,u*10)+"px)";c.drawImage(shade,0,0);});
  const foliage=new Path2D("M0 22L-2 2L-15 5L-11 0L-27 -12L-17 -12L-23 -25L-6 -15L0 -37L7 -15L21 -25L18 -13L28 -14L13 -1L17 4L2 2Z");
  const petals=Array.from({length:11},()=>({x:rand()*w,y:rand()*h,a:rand()*TAU,r:.42+rand()*.58}));
  let down=null,point=null,clock=0,tapped=-2,bloom=null,brush=0;
  function line(a,b){
    const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
    if(length<.1)return;
    const pitch=opt.amount*u/4.6;
    for(let i=-2;i<=2;i++)for(const [offset,paint,size] of [[0,"#90795492",.59],[-.13,"#563f2d65",.21],[.28,"#fff9e385",.27]]){
      const o=(i+offset)*pitch,X=-dy/length*o,Y=dx/length*o;
      pen.lineWidth=size*pitch;pen.lineCap="round";pen.strokeStyle=paint;
      pen.beginPath();pen.moveTo(a[0]+X,a[1]+Y);pen.lineTo(b[0]+X,b[1]+Y);pen.stroke();
    }
  }
  function circles(x,y){
    bloom={x,y,start:clock};
    for(let j=1;j<=6;j++){
      const r=j*opt.amount*u*.28;
      pen.lineWidth=4*u;pen.strokeStyle="#67492f8f";pen.beginPath();pen.arc(x,y,r,0,TAU);pen.stroke();
      pen.lineWidth=3*u;pen.strokeStyle="#fff6bb88";pen.beginPath();pen.arc(x+2*u,y+3*u,r,0,TAU);pen.stroke();
    }
  }
  return {
    snapshot:()=>drawing,rate:()=>mouse.down||bloom||brush>.1?30:opt.maple?16:6,
    click(x,y){
      if(stones.some(([X,Y,a,b])=>Math.hypot((x-X*w)/a,(y-Y*h)/b)<1.15*u)){
        if(clock-tapped<.5){pen.clearRect(0,0,w,h);bloom=null;}
        tapped=clock;return;
      }
      down=point=[x,y];
    },
    release(){
      if(down&&!down.moved)circles(...down);
      point=down=null;
    },
    move(x,y){
      brush=1;
      if(!down||!mouse.down)return;
      if(Math.hypot(x-down[0],y-down[1])>5*u)down.moved=true;
      if(!down.moved)return;
      line(point,[x,y]);point=[x,y];
    },
    draw(t,dt){
      clock=t;brush*=Math.exp(-dt*2);
      g.drawImage(sand,0,0);
      g.save();g.globalCompositeOperation="multiply";g.globalAlpha=.16;g.drawImage(drawing,0,0);g.restore();
      g.globalAlpha=.89;g.drawImage(drawing,0,0);g.globalAlpha=1;
      if(bloom){
        const age=t-bloom.start;
        if(age>1.3)bloom=null;
        else{
          g.globalAlpha=.53*(1-age/1.3);
          g.lineWidth=9*u;g.strokeStyle="#fff9df";
          g.beginPath();g.arc(bloom.x,bloom.y,age*180*u,0,TAU);g.stroke();g.globalAlpha=1;
        }
      }
      g.drawImage(garden,0,0);
      if(opt.maple)for(const p of petals){
        p.x+=(8+Math.sin(t+p.a)*5)*u*dt;
        p.y+=(3+Math.cos(t+p.a)*2)*u*dt;
        if(p.x>w+44*u||p.y>h+44*u){p.x=-35*u;p.y=rand()*h;}
        g.save();g.translate(p.x,p.y);g.scale(u*p.r,u*p.r);g.rotate(p.a+Math.sin(t*.56+p.x*.001)*.32);
        g.fillStyle="#4a2a1285";g.fill(foliage);g.translate(-3,-4);g.fillStyle=linear(g,-21,-17,17,9,"#d97416","#cc3415","#722516");g.fill(foliage);
        g.strokeStyle="#ffae4d91";g.lineWidth=.9;g.stroke(new Path2D("M0 7V-34M0 0L-16 -19M0 0L16 -19M0 0L22 -10M0 0L-22 -10"));g.restore();
      }
      const sun=Daylight.sun*Daylight.strength;
      g.globalAlpha=.17+.25*sun;
      g.drawImage(blur,-22*u+u*19*Math.cos(t*.58),-15*u+14*u*Math.sin(t*.43),w+41*u,h+32*u);
      g.globalAlpha=.34*Daylight.night*Daylight.strength;
      g.fillStyle="#182645";g.fillRect(0,0,w,h);
      if(mouse.active&&brush>.02){
        g.globalAlpha=brush*.72;g.strokeStyle="#614326";
        g.lineWidth=1.3*u;g.beginPath();g.arc(mouse.x,mouse.y,opt.amount*u*.5,0,TAU);g.stroke();
      }
    }};
});
