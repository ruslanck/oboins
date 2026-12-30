recordPlayer("vinyl",(view,w,h)=>{
  const {x:ox,y:oy,k}=view,rand=randomSequence(304);
  const keys=[["prev",1070,554,33],["play",1180,554,43],["next",1290,554,33],["repeat",1366,554,24]];
  const seek=[1050,331,453],volume=[1118,212,654];
  const ink="#292925",cream="#eadfc4",orange="#bf4a1b",steel=["#4b4945","#d8d6ca","#777471","#f4f4eb","#454440"];
  const dx=494,dy=443;
  const metal=(g,x,y,r)=>linear(g,x-r,y-r,x+r,y+r,...steel);
  const board=layer(w,h,g=>{
    g.fillStyle=linear(g,0,0,w,h,"#9d5a36","#683322","#31180e");g.fillRect(0,0,w,h);
    const step=h/1500;
    for(let i=0;i<3500;i++){
      const y=rand()*h,phase=rand()*TAU,a=rand()*step*9;
      g.beginPath();
      for(let j=0;j<=60;j++){
        const f=j/60,z=y/h;
        const bend=10*Math.sin(f*3+z*28)+13*Math.cos(f*9+z*10)+33*Math.exp(-((f-.65)**2+(z-.47)**2)*50);
        g.lineTo(f*w,y+step*(bend+a*Math.cos(8*f+phase)));
      }
      g.strokeStyle=i%3?"#21100124":"#ffba681c";g.lineWidth=.5+rand()*1.7;g.stroke();
    }

    grain(g,w,h,.25);
    g.save();g.translate(ox,oy);g.scale(k,k);
    g.shadowBlur=54*k;g.shadowColor="#140906b8";g.shadowOffsetY=35*k;g.shadowOffsetX=18*k;
    rounded(g,112,91,1376,728,39,"#271b13");g.restore();
    g.save();g.translate(ox,oy);g.scale(k,k);
    rounded(g,112,84,1376,722,39,linear(g,118,0,1488,0,"#534836","#958269","#34281f","#473e35","#1b140e"));
    rounded(g,112,79,1376,715,39,linear(g,112,75,1320,900,"#faf5df","#e4d9c0","#c1ad91"),"#fff8dc",2);
    rounded(g,954,118,490,634,16,"#2922232c","#fff7da99",2);
    rounded(g,951,116,490,632,16,linear(g,950,110,1150,770,"#33423c","#21312d","#111e1c"),"#1e2622",3);
    for(const [x,y] of [[145,115],[145,755],[1454,115],[1454,755]]){
      face(g,x,y,8,metal(g,x,y,8));
      g.fillStyle="#473930";g.fillRect(x-4,y-1,8,2);
    }
    face(g,dx+2,dy+6,334,"#241e1b");
    face(g,dx,dy,331,metal(g,dx,dy,331));
    g.save();g.translate(dx,dy);
    for(let i=0;i<360;i++){g.rotate(Math.PI/180);g.fillStyle=i%5===0?"#191818":"#565352";g.fillRect(-1.6,-329,3.2,12);}
    g.restore();
    face(g,dx,dy,318,"#141414");
    face(g,dx,dy,311,linear(g,200,100,760,640,"#080b09","#2d2826","#090807"));
    g.save();g.translate(dx,dy);
    for(let r=108;r<310;r+=1.38){
      g.strokeStyle=r%45<2?"#000b":"rgba(179,173,164,"+(.08+.17*rand())+")";
      g.lineWidth=.35+rand()*.65;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke();
    }
    const sheen=g.createConicGradient(.22,0,0);
    for(let i=0;i<2;i++)for(const [v,col] of [[0,"#0101036e"],[.09,"#0000"],[.156,"#b2c1c34f"],[.18,"#f7f5e945"],[.24,"#ffffff08"],[.27,"#0000"],[.38,"#0006"],[.445,"#7484892b"],[.5,"#08070372"]])sheen.addColorStop(i*.5+v,col);
    oval(g,0,0,309,309,sheen);
    g.restore();
    label(g,"O B O I N S",1009,170,23,cream,750);
    label(g,"STEREO   /   33⅓",1383,170,15,"#aebcb1",500,"right","Consolas,monospace",1);
    rounded(g,1009,216,374,130,6,"#0a1613","#52615a",2);
    for(let x=1022;x<1380;x+=10){
      g.fillStyle="#9fbea13f";g.fillRect(x,327,1,(x-1022)%50===0?10:5);
    }
    label(g,"VOL",1049,654,16,"#c3c0a9",600,"left","Consolas,monospace",1.3);
    label(g,"BELT DRIVE",1009,706,12,"#919d90",600,"left","Consolas,monospace",2.5);
    label(g,"01  /  LP",1382,706,13,"#919d90",500,"right","Consolas,monospace",2);
    for(const [key,x,y,r] of keys)if(key!=="repeat"){
      face(g,x,y+3,r+3,"#091210");
      face(g,x,y,r,key==="play"?linear(g,x,y-r,x,y+r,"#ff995d","#d94817"):linear(g,x,y-r,x,y+r,"#74827b","#27302b"));
      face(g,x,y,r-3,key==="play"?"#ec602c":"#33423a");
    }
    face(g,854,208,55,"#a39682");face(g,854,204,53,metal(g,854,204,53));face(g,854,204,42,ink);
    for(let i=0;i<21;i++){
      g.fillStyle="#3b3631";g.fillRect(846+i%2*4,565+i*7,8+(i%5===0?11:0),1.5);
    }
    rounded(g,878,558,7,160,3,"#292722");
    rounded(g,866,617,30,31,4,metal(g,879,632,17),ink);
    g.restore();
    grain(g,w,h,.085);
  });
  const centers=["#d64c23","#236778","#725595"].map((tint,i)=>layer(440,440,g=>{
    g.translate(220,220);g.scale(2,2);
    oval(g,0,0,107,107,tint);
    g.save();g.beginPath();g.arc(0,0,102,0,TAU);g.clip();
    for(let n=0;n<9;n++){
      g.strokeStyle="#ffe8b5";g.lineWidth=2.2;
      g.beginPath();g.arc(-56,29,25+n*6,Math.PI,TAU);g.stroke();
    }
    g.fillStyle="#ffe9c3";g.fillRect(-110,30,220,63);
    label(g,"SIDE   "+String.fromCharCode(65+i),0,47,11,ink,800,"center","Arial",2);
    label(g,"OBOINS",0,67,13,ink,800,"center","Arial",3);
    label(g,"33",58,-17,30,"#ffe9c3",700,"center","Georgia");
    g.restore();
  }));
  function arm(g,a){
    g.save();g.translate(854,204);g.rotate(a);
    g.shadowOffsetX=6*k;g.shadowOffsetY=9*k;g.shadowBlur=10*k;g.shadowColor="#150f0cc0";
    g.beginPath();g.moveTo(0,-67);g.lineTo(0,350);g.quadraticCurveTo(0,380,23,393);g.lineTo(61,409);
    g.strokeStyle="#363634";g.lineCap="round";g.lineWidth=19;g.stroke();
    g.shadowColor="transparent";g.strokeStyle=linear(g,-7,0,8,0,...steel);g.lineWidth=14;g.stroke();
    for(const [r,y,height] of [[28,-93,44],[22,-49,29],[27,14,39]])rounded(g,-r,y,r*2,height,4,linear(g,-r,0,r,0,"#1b211f","#696962","#0d0e0f"),"#222");
    face(g,0,0,29,metal(g,0,0,27));face(g,0,0,18,ink);face(g,0,0,9,metal(g,0,0,11));
    g.translate(55,407);g.rotate(.48);
    rounded(g,-24,-14,68,31,4,"#25221f","#111");
    rounded(g,21,-12,28,27,3,orange);
    face(g,3,-4,4,cream);g.restore();
  }
  let angle=0;
  return {keys,seek,volume,body:(x,y)=>Math.hypot(x-dx,y-dy)<311,
    draw(g,s){
      g.drawImage(board,0,0);
      g.save();g.translate(ox,oy);g.scale(k,k);
      angle=(angle+s.dt*1.14*s.head)%TAU;
      g.save();g.translate(dx,dy);g.rotate(angle);
      if(s.cover){
        musicArt(g,s.cover,-108,-108,216,108);
        g.beginPath();g.arc(0,0,108,0,TAU);g.strokeStyle="#fff6d969";g.lineWidth=2;g.stroke();
      }else g.drawImage(centers[0],-110,-110,220,220);
      g.strokeStyle="#eeeac53a";g.lineWidth=1.3;
      for(let i=0;i<7;i++){g.beginPath();g.arc(0,0,124+i*29,i*2.39,i*2.39+1.1);g.stroke();}
      g.restore();
      face(g,dx,dy,10,metal(g,dx,dy,11));
      arm(g,.22+s.head*(.29+.445*s.fraction));
      for(let i=0;i<16;i++){
        const n=Math.floor(s.levels[i]*10);
        for(let j=0;j<10;j++){
          g.fillStyle=j<=n?(j>7?"#ec8453":"#b3d58c"):"#152823";
          g.fillRect(1023+22*i,313-j*8.7,16,5.5);
        }
      }
      const title=s.notice||s.song.title;
      musicText(g,title,1196,377,25,cream,600,"center",375);
      musicText(g,s.song.artist||s.app,1196,413,19,"#b5c7ba",450,"center",370);
      musicText(g,s.connected?s.app:"Oboins.Media",1213,481,15,"#cbe8a8",600,"center",179);
      dial(g,seek,s.fraction,"#f89660","#4e5950",7);
      label(g,stamp(s.position),1048,481,16,"#c7c7ae",500,"left","Consolas");
      label(g,stamp(s.length),1383,481,16,"#c7c7ae",500,"right","Consolas");
      for(const [key,x,y,r] of keys){
        if(s.hot===key)glow(g,x,y,r+28,"#ffdc9940");
        symbol(g,key==="play"&&s.playing?"pause":key,x,y,key==="play"?18:12,key==="repeat"?(s.loop?"#ff8e52":"#9dafa7"):cream);
      }
      dial(g,volume,s.volume,cream,"#46574e",9);
      label(g,s.volume==null?"—":Math.round(s.volume*100),1383,654,17,cream,500,"right","Consolas");
      g.restore();
      const daylight=Daylight.sun*Daylight.strength;
      g.save();g.globalAlpha=daylight*.32;g.translate((Daylight.x-.5)*w*.36,0);g.transform(1,0,-.42,1,0,0);
      for(let i=-1;i<8;i++){
        const x=i*h*.52;
        g.fillStyle=linear(g,x,0,x+h*.34,0,"#ffe4b300","#ffe4b368","#ffd9a043","#ffe4b300");
        g.fillRect(x,0,h*.34,h);
      }
      g.restore();
      g.globalAlpha=Daylight.night*Daylight.strength*.22;
      g.fillStyle="#0e162a";g.fillRect(0,0,w,h);
    }};
});
