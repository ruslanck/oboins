recordPlayer("cassette",(view,w,h)=>{
  const {x:ox,y:oy,k}=view;
  const keys=[["prev",655,755,38],["play",788,755,46],["next",921,755,38],["repeat",1046,755,32]];
  const seek=[380,840,629],volume=[1184,163,756];
  const white="#e3e9e9",warm="#ff7240",cool="#8feeff",black="#090c12",font="Consolas,monospace";
  const bg=layer(w,h,g=>{
    g.fillStyle=linear(g,0,0,w,h,"#0a111d","#13182a","#101123","#0a0c11");
    g.fillRect(0,0,w,h);
    glow(g,w*.21,h*.44,h*.84,"#1468b95a");glow(g,w*.89,h*.49,h*.88,"#9f301f78");
    for(let i=0;i<190;i++){
      g.fillStyle="#0407125c";g.fillRect(0,i*h/190,w,h/410);
    }
    g.save();g.translate(ox,oy);g.scale(k,k);
    g.shadowColor="#000a";g.shadowBlur=k*68;g.shadowOffsetY=42*k;
    rounded(g,139,92,1322,734,60,black);
    g.restore();
    g.save();g.translate(ox,oy);g.scale(k,k);
    rounded(g,138,76,1324,740,49,linear(g,140,188,1444,784,"#91abbe","#282b37","#3f4051","#1a171f","#965449"),"#060b0d",3);
    rounded(g,145,82,1310,719,45,linear(g,180,83,1420,786,"#35455d","#252a36","#1b1e28","#312728"),"#121222",3);
    rounded(g,170,107,1260,589,31,linear(g,175,111,1352,629,"#16202a","#050910","#13131e"),"#060809",4);
    rounded(g,178,115,1244,574,25,null,"#66728655",1.3);
    // Tape shell, label, guides and cutouts.
    rounded(g,353,151,894,414,21,"#02060c","#151c26",12);
    rounded(g,366,165,868,389,13,linear(g,370,171,1220,556,"#284058","#131b2b","#101727","#35252a"),"#6e8596",2);
    rounded(g,376,175,848,370,8,null,"#7287a549",2);
    for(let i=0;i<96;i++){
      g.fillStyle="#96b9d530";g.fillRect(408+8.2*i,524,2,12);
    }
    for(const [x,y] of [[391,190],[1209,190],[391,529],[1209,529],[800,495]]){
      face(g,x,y,9,linear(g,x-6,y-6,x+5,y+5,"#babfc7","#202f3b"));
      g.fillStyle=black;g.fillRect(x-6,y-1.6,12,3);g.fillRect(x-1.6,y-6,3,12);
    }
    rounded(g,410,192,780,92,5,"#e7e1d3");
    rounded(g,422,204,61,55,4,black);
    for(let l=0;l<3;l++){g.fillStyle=["#eb4334","#f27731","#ffb441"][l];g.fillRect(410,264+l*6,780,6);}
    label(g,"C  9 0",1148,233,24,black,900,"right",font);
    rounded(g,470,308,660,134,54,"#080b11","#52626f",3);
    rounded(g,683,345,234,61,8,"#100e11","#323d49");
    for(let i=0;i<=24;i++){
      g.fillStyle="#9fbdcb95";g.fillRect(693+i*8.9,357,2,i%4?8:16);
    }
    label(g,"O B O I N S   /   S T E R E O",800,468,14,"#d4e4ed",700,"center",font);
    for(const x of [477,1122]){
      face(g,x,498,17,"#06080c");face(g,x,498,10,"#6e7c89");face(g,x,498,6,black);
    }
    label(g,"BIAS  II",585,497,13,"#8b99a7",700,"center",font,2);
    label(g,"CrO₂",1014,497,13,"#8b99a7",700,"center",font,2);
    for(let i=0;i<2;i++){
      const x=238+i*1057;
      label(g,i?"R":"L",x+33,199,21,"#afbbc9",600,"center",font);
      for(let j=0;j<29;j++){
        g.fillStyle="#212b37";
        g.fillRect(x,519-j*10,66,5);
      }
    }
    label(g,"OBOINS",218,741,25,white,800,"left","Arial",4);
    label(g,"STEREO  /  02",219,773,14,"#90a4b8",600,"left",font,2);
    label(g,"VOL",1146,756,15,white,600,"center",font);
    for(const [key,x,y,r] of keys){
      const size=key==="repeat"?79:118;
      rounded(g,x-size/2,y-35,size,69,9,"#080809");
      rounded(g,x-size/2+2,y-36,size-4,63,7,key==="play"?linear(g,x,720,x,787,"#ffa15e","#ee592c","#b3341c"):linear(g,x,719,x,784,"#525866","#343741","#1e222b"),"#ffffff40");
    }
    g.restore();grain(g,w,h,.14);
  });
  const wheel=layer(200,200,g=>{
    g.translate(100,100);
    face(g,0,0,90,linear(g,-85,0,70,0,"#8095ad","#d7dade","#688099"));
    face(g,0,0,77,"#121c26");
    for(let i=0;i<6;i++){
      g.rotate(TAU/6);
      rounded(g,-11,-81,22,29,5,"#c9d0d3","#f3f5f9",2);
      face(g,0,-64,4,"#67748a");
    }
    face(g,0,0,47,"#0c101b");face(g,0,0,29,"#253343");
    face(g,0,0,17,"#060911");face(g,0,0,7,"#627789");
  });

  function spool(g,x,r,angle){
    g.save();g.translate(x,375);
    face(g,0,0,r,linear(g,-r,-r,r,r,"#573729","#190f0c","#3e2418","#251611"));
    g.lineWidth=.9;
    for(let j=48;j<r;j+=2.45){
      g.strokeStyle="#bf8b672b";g.beginPath();g.arc(0,0,j,0,TAU);g.stroke();
    }
    g.rotate(angle);
    g.drawImage(wheel,-52,-52,104,104);
    g.restore();
  }
  let spin=0,previous="",changed=0;
  function tapeTitle(g,s){
    const text=s.song.title;
    if(previous!==text){previous=text;changed=s.t;}
    g.save();
    g.beginPath();g.rect(537,184,579,54);g.clip();
    g.font='700 34px "Segoe UI",sans-serif';
    const width=g.measureText(text).width;
    const px=Math.max(26,Math.min(34,Math.floor(34*570/Math.max(1,width))));
    g.font='700 '+px+'px "Segoe UI",sans-serif';
    const overflow=Math.max(0,g.measureText(text).width-570);
    // Pause on each end so long titles stay readable.
    const duration=overflow/48;
    const t=(s.t-changed)%(duration*2+4);
    const shift=Math.min(overflow,48*Math.max(0,Math.min(t-2,2*duration+4-t)));
    label(g,text,540-shift,211,px,"#161d27",700);
    g.restore();
  }
  return {keys,volume,seek,body:(x,y)=>x>360&&x<1240&&y>155&&y<557,
    draw(g,s){
      g.drawImage(bg,0,0);
      g.save();g.translate(ox,oy);g.scale(k,k);
      const f=s.fraction;
      const left=Math.sqrt(51**2+(89**2-51**2)*(1-f)),right=Math.sqrt(51**2+(89**2-51**2)*f);
      // Radius is proportional to the square root of the amount of tape.
      // Rotation integrates reciprocal radius at constant linear speed.

      if(s.monitor&&!s.length)spin=(spin+s.dt*(1.9+s.levels[0]*2.2))%TAU;
      const phase=s.index*.66+spin;
      g.save();rounded(g,470,308,660,134,54);g.clip();
      spool(g,567,left,phase+2.6*(89-left));
      spool(g,1033,right,phase+2.6*(right-51));g.restore();
      rounded(g,404,174,792,119,8,"#ede5d7","#161720",2);
      if(s.cover)musicArt(g,s.cover,415,182,102,6);
      else{
        rounded(g,415,182,102,102,6,"#162132");
        label(g,"♫",466,232,48,"#ff8957",700,"center");
      }
      tapeTitle(g,s);
      musicText(g,s.song.artist||s.app,541,257,24,"#514c46",500,"left",565);
      for(let i=0;i<3;i++)rounded(g,1130+i*17,187,11,91,2,["#dd4731","#ed7635","#ecad4b"][i]);
      musicText(g,s.notice||(s.connected?s.app:"МУЗЫКА ПК"),800,389,s.notice?14:16,s.notice?"#ffb476":white,600,"center",222);
      for(let i=0;i<2;i++){
        const x=238+i*1057;
        let signal=0;
        for(let j=0;j<8;j++)signal+=s.levels[2*j+i]**2;
        const bars=Math.min(29,Math.floor(34*Math.sqrt(signal/8)));
        for(let j=0;j<=bars;j++){
          g.fillStyle=j>22?warm:j>18?"#fbe297":cool;
          g.fillRect(x,519-j*10,66,5);
        }
        if(bars){g.globalAlpha=.23;glow(g,x+32,519-bars*9,108,bars>22?warm:cool);g.globalAlpha=1;}
      }
      const center=660+(s.mx/1600-.5)*140;
      g.save();rounded(g,367,165,866,388,14);g.clip();
      g.fillStyle=linear(g,center-230,165,center+390,407,"#d6ecff00","#d6ecff0a","#d6ecff30","#d6ecff00","#d6ecff09");
      g.fillRect(361,159,880,401);g.restore();
      label(g,stamp(s.position),296,629,23,cool,600,"center",font);
      label(g,stamp(s.length),1304,629,23,cool,600,"center",font);
      dial(g,seek,f,warm,"#3e4d59",9);
      dial(g,volume,s.volume,white,"#0c0d15",8);
      for(const [key,x,y,r] of keys){
        if(s.hot===key)glow(g,x,y,64,"#f1ffff33");
        symbol(g,key==="play"&&s.playing?"pause":key,x,y-5,key==="play"?19:15,key==="repeat"&&s.loop?warm:white);
      }
      g.fillStyle=s.playing?warm:s.monitor?cool:"#5d5355";g.fillRect(409,737,13,13);
      label(g,s.playing?"PLAY":s.monitor?"LINE IN":"STOP",438,745,16,"#ede2da",650,"left",font,1);
      label(g,"NR   •   90",410,774,13,"#acafb6",500,"left",font);
      g.restore();
      g.save();g.globalCompositeOperation="screen";
      g.globalAlpha=Daylight.strength*Daylight.night*.6;
      glow(g,.21*w,.47*h,.53*h,"#0073cc47");glow(g,.84*w,.64*h,.41*h,"#ff4a232c");
      g.restore();
    }};
});
