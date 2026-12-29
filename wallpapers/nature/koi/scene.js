wallpaper(7, (c, w, h, settings, mouse) => {
  const rand = randomSequence(91), tau = Math.PI*2, u = Math.min(w,h)/850;
  const pond=backdrop(w,h);
  const bed = layer(w,h,g => {
    g.fillStyle = gradient(g.createLinearGradient(0,0,w,h),["#0c4045","#0a2737","#031420"]);
    g.fillRect(0,0,w,h);
    glow(g,w*.38,h*.25,h*.79,"#2ab1a238");
    for (let i=0;i<380;i++) {
      const x=rand()*w, y=rand()*h, r=(4+rand()*45)*u;
      if (Math.sin(x/w*Math.PI)*Math.sin(y/h*Math.PI) > rand()*.6) continue;
      oval(g,x,y,r,r*.75,"#00162938",rand()*3);
      oval(g,x,y-r*.12,r*.79,r*.55,"#97b6aa0a",rand()*3);
    }
    for (let i=0;i<1600;i++) oval(g,rand()*w,rand()*h,rand()*u*1.6,u,"#b2ffdd29");
  });
  const leaves = layer(w,h,g => {
    function lily(x,y,r,flower) {
      g.save();
      g.translate(x,y);
      g.rotate(rand()*tau);
      g.scale(r,r);
      g.beginPath();
      g.moveTo(0,0);
      for(let j=0;j<=96;j++){
        const a=.14+j/96*6, b=1+.016*Math.sin(a*16)+.03*Math.sin(a*5);
        g.lineTo(Math.cos(a)*b,Math.sin(a)*b);
      }
      g.closePath();
      g.shadowColor="#00131dcc";g.shadowBlur=r*.38;g.shadowOffsetY=r*.25;
      g.fillStyle=gradient(g.createLinearGradient(-1,-1,.6,1),["#789d6a","#2b7059","#0b4948"]);
      g.fill(); g.shadowColor="transparent";
      g.lineWidth=.016;g.strokeStyle="#b9dd8e55";g.stroke();
      for(let i=1;i<23;i++){
        g.beginPath();g.moveTo(0,0);g.lineTo(.92*Math.cos(i*.27),.92*Math.sin(i*.27));
        g.strokeStyle="#cfff9c23";g.stroke();
      }
      if(flower) {
        g.translate(.4,-.54);
        for(let i=0;i<26;i++){
          g.rotate(2.4);
          const z=.9-i*.021;
          g.beginPath();g.moveTo(0,0);
          g.quadraticCurveTo(-z*.41,-z*.52,0,-z);
          g.quadraticCurveTo(z*.41,-z*.52,0,0);
          g.fillStyle=gradient(g.createLinearGradient(0,0,0,-z),["#ad385d","#ffd6cf","#fff5ed"]);
          g.fill();
        }
        oval(g,0,0,.14,.14,"#ffc45c");
      }
      g.restore();
    }
    for(const [x,y] of [[.06,.12],[.92,.8],[.72,-.04],[.18,1.04]]) {
      for(let i=0;i<8;i++){
        const a=i*2.4, r=Math.sqrt(i)*66*u;
        lily(x*w+r*Math.cos(a),y*h+r*Math.sin(a),(27+rand()*44)*u,i===6);
      }
    }
  });
  const fish = Array.from({length:14},(_,i) => ({
    x:(.22+rand()*.56)*w,y:(.2+rand()*.6)*h, a:rand()*tau,
    scale:u*(.73+rand()*.55), phase:rand()*tau, id:i, pace:45+rand()*34,
    spots:Array.from({length:12},()=>[rand()*116,rand()*34-17,5+rand()*15])
  }));
  function carp(f) {
    c.save(); c.translate(f.x,f.y); c.rotate(f.a); c.scale(f.scale,f.scale);
    // Head is at x=0. The bend travels towards the forked tail.
    const bend = x => Math.sin(f.phase-x*.03)*x*x*.0013;
    const gold=f.id%4===1, dark=f.id%5===3;
    const paint=gold?"#ffad24":"#f6441e", fin=gold?"#ffcd72b0":"#fff7ddae";
    c.save();c.translate(-61,21);c.scale(1,.35);
    glow(c,0,0,111,"#000d11bb");c.restore();
    for(const s of [-1,1]){
      c.save();c.translate(-131,bend(131));c.rotate((bend(115)-bend(131))/26);
      c.beginPath();c.moveTo(3,0);
      c.bezierCurveTo(-8,s*4,-22,s*25,-53,s*22);
      c.quadraticCurveTo(-39,s*2,-11,0);c.fillStyle=fin;c.fill();c.restore();
      for(const x of [36,86]) {
        c.save();c.translate(-x,bend(x)+s*(x===36?13:8));c.scale(1,s);
        c.rotate(.18*Math.sin(f.phase));
        const l=x===36?1:.57;c.scale(l,l);
        c.beginPath();c.moveTo(0,-5);c.bezierCurveTo(10,18,-16,38,-33,23);
        c.lineTo(-14,-4);c.fillStyle=fin;c.fill();
        for(let j=0;j<5;j++){
          c.beginPath();c.moveTo(-6,0);c.lineTo(-6-j*5,21+j*.5);
          c.strokeStyle="#fffbe987";c.lineWidth=.8;c.stroke();
        }
        c.restore();
      }
    }
    const path=new Path2D();
    path.moveTo(0,0);
    for(const s of [1,-1]){
      const points=[[0,0],[2,7],[12,14],[30,18],[46,19],[66,17],[95,11],[115,6],[135,4],[141,0]];
      for(const [x,y] of s>0?points:points.reverse()) path.lineTo(-x,bend(x)+s*y);
    }
    path.closePath();
    c.save();c.clip(path);
    c.fillStyle=dark?"#172437":gold?"#ffe490":"#fff5dc";c.fillRect(-145,-50,150,100);
    f.spots.forEach(([x,y,r],j)=>{
      oval(c,-x,bend(x)+y,r,r*.74,j%4===1 && f.id%3===0?"#1b2430":paint,j);
    });
    for(let i=0;i<170;i++){
      const x=26+(i%17)*5+(i%2)*2.5;
      const y=bend(x)+Math.floor(i/17)*4-18;
      c.beginPath();c.arc(-x,y,2.65,1.94,4.35);c.strokeStyle="#39281847";c.lineWidth=.49;c.stroke();
      c.beginPath();c.arc(-x,y-.55,2.15,2.4,4.15);c.strokeStyle="#ffe9d489";c.stroke();
    }
    c.fillStyle=gradient(c.createLinearGradient(0,-19,0,19),["#00182dbc","#ffdba936","#fff7de50","#ffeab009","#00172fb7"]);
    c.fillRect(-145,-50,150,100);c.restore();
    for(const s of [1,-1]){
      oval(c,-13,s*12,3,2.4,"#121d26");
      oval(c,-12,s*11,1,1,"#fff");
      c.beginPath();c.moveTo(-4,s*6);c.quadraticCurveTo(3,s*13,-12,s*19);
      c.lineWidth=.8;c.strokeStyle=fin;c.stroke();
    }
    c.beginPath();c.moveTo(-39,bend(39));c.quadraticCurveTo(-65,bend(66)-6,-99,bend(99));
    c.lineWidth=2;c.strokeStyle="#fff5caaa";c.stroke();
    for(let i=0;i<15;i++){
      const x=42+i*3.5;
      c.beginPath();c.moveTo(-x,bend(x));c.lineTo(-x-6,bend(x)-4*Math.sin(i/15*Math.PI));
      c.strokeStyle="#fff2db80";c.lineWidth=.7;c.stroke();
    }
    c.restore();
  }

  let food=[], rings=[], lastX=-1e4,lastY=0;
  function ripple(x,y,size) {
    if(rings.length>=32) rings.shift();
    rings.push({x,y,t:0,size});
  }
  return {
    move(x,y) {
      if(Math.hypot(x-lastX,y-lastY)>32*u){ripple(x,y,.45);lastX=x;lastY=y;}
    },
    click(x,y) {
      ripple(x,y,1.5);
      for(let j=0;j<7;j++) food.push({x:x+(rand()-.5)*68*u,y:y+(rand()-.5)*68*u,life:9});
      food=food.slice(-35);
    },
    draw(t,dt) {
      const realistic=settings.photo&&pond.ready;
      c.drawImage(realistic?pond.buffer:bed,0,0);
      const moon=Daylight.night*Daylight.strength;
      if(moon>0){
        c.save();c.globalAlpha=moon*.55;
        c.translate(w*.7,h*.35);c.scale(1,.83);
        glow(c,0,0,198*u,"#9fcbfc55");
        for(let i=0;i<34;i++){
          const r=Math.sqrt(1-((i-17)/17)**2)*43*u;
          const yy=(i-17)*2.5*u;
          const d=Math.sin(t*1.65+i*.73)*3*u+Math.sin(17*i+t*.7)*3*u;
          c.fillStyle="#badcff6e";c.fillRect(d-r,yy,2*r,1.8*u);
        }
        c.restore();
      }
      const school=fish.slice(0,settings.amount);
      const swim=school.slice().sort((a,b)=>a.scale-b.scale);
      for(const f of swim) {
        let tx=w*(.5+.32*Math.sin(.18*t+f.id*2.4)),ty=h*(.5+.32*Math.cos(.26*t+f.id*3));
        if(food.length){
          const p=food[f.id%food.length]; tx=p.x;ty=p.y;
          if(Math.hypot(tx-f.x,ty-f.y)<20*u) {p.life=0;ripple(tx,ty,.6);}
        }
        for(const other of school) {
          if(other===f) continue;
          const dx=f.x-other.x,dy=f.y-other.y,d=Math.hypot(dx,dy)/u;
          if(d<80){tx+=dx*(80-d)*.09;ty+=dy*(80-d)*.09;}
        }
        const angle=Math.atan2(ty-f.y,tx-f.x)-f.a;
        const turn=food.length?3.5:1.55;
        f.a+=Math.max(-turn,Math.min(turn,Math.atan2(Math.sin(angle),Math.cos(angle))*3))*dt;
        const v=f.pace*f.scale*(food.length?2.45:1);
        f.phase+=dt*(food.length?8:4);
        f.x+=Math.cos(f.a)*v*dt;f.y+=Math.sin(f.a)*v*dt;
        c.globalAlpha=realistic?.62+.30*f.scale/u:1;
        carp(f);
        c.globalAlpha=1;
      }
      food=food.filter(p=>(p.life-=dt)>0);
      for(const p of food) oval(c,p.x,p.y,u*3,u*3,"#ffc768");
      rings=rings.filter(r=>(r.t+=dt)<1.9);
      for(const r of rings){
        c.globalAlpha=.5*(1-r.t/1.9);
        for(const k of [1,.82]){
          c.beginPath();c.arc(r.x,r.y,Math.sqrt(r.t)*95*r.size*u*k,0,tau);
          c.strokeStyle="#001920a8";c.lineWidth=4*u;c.stroke();
          c.strokeStyle="#bffbff";c.lineWidth=1.3*u;c.stroke();
        }
      }
      c.globalAlpha=1;
      if(!realistic)c.drawImage(leaves,0,0);
      else {
        // Thin moving bands of sunlight cross the scales below the surface.
        c.save();c.globalCompositeOperation="screen";c.globalAlpha=1-.86*moon;
        for(let i=0;i<14;i++){
          const x=w*(.5+.43*Math.sin(i*7.42+t*.034)),y=h*(.5+.44*Math.cos(i*3.47+t*.061));
          c.save();c.translate(x,y);c.rotate(-.64+.07*Math.sin(i+t));c.scale(1,.32);
          glow(c,0,0,u*172,"#87ddc90e");c.restore();
        }
        c.restore();
      }
      for(let i=0;i<(realistic?14:52);i++){
        const a=t*.3+i*8.46;
        const x=(i*.618*w+t*7*u)%w, y=(i*.357*h+t*4*u)%h;
        oval(c,x+Math.sin(a)*18*u,y,u*6,u*2.8,"#ffc6c6bd",a);
      }
    }
  };
});
