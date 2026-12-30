// Controls the Windows media session. No local audio element and no audio playback.
function recordPlayer(type, design, defaults={}){
  const levels=new Float32Array(16);
  const state={song:{title:"Включи музыку на ПК",artist:"",style:"WINDOWS"},index:0,levels,
    head:0,position:0,length:0,fraction:0,volume:null,cover:null,playing:false,loop:false,
    monitor:false,connected:false,notice:"",app:"Windows"};
  let socket,requestTimer,retry,paused=false,connected=false,cap=null,time=0,stampAt=0;
  let live=[],last=-1e4,coverSeq=0,message="",until=0,volumeAt=0,ack=0;
  const now=()=>performance.now();
  function note(s){message=s;until=now()+2600;}
  let nativeTrack=null,remoteArt="",shownArt="";
  function cover(src){
    if(src===shownArt)return;
    shownArt=src;
    const id=++coverSeq;state.cover=null;
    if(!src||!/^data:image\/(jpeg|png|webp);base64,/.test(src))return;
    const image=new Image();
    image.onload=()=>{if(id===coverSeq)state.cover=image;};
    image.src=src;
  }
  // Use Lively's thumbnail only for the same song. Windows can have several players.
  function updateLabel(){
    const track=cap||nativeTrack;
    const same=(a,b)=>a.trim().toLowerCase()===b.trim().toLowerCase();
    const match=!!(cap?.title&&nativeTrack?.title&&same(cap.title,nativeTrack.title)&&
      (!cap.artist||!nativeTrack.artist||same(cap.artist,nativeTrack.artist)));
    const fallback=!cap||match?nativeTrack:null;
    state.song.title=track?.title||(track?"Без названия":"Включи музыку на ПК");
    state.song.artist=track?.artist||fallback?.artist||"";
    cover((cap&&remoteArt)||fallback?.src||"");
  }
  window.livelyAudioListener=a=>{live=a||[];last=now();};
  window.livelyCurrentTrack=value=>{
    try{
      const data=typeof value==="string"?JSON.parse(value):value;
      const title=String(data?.Title||data?.title||"").trim();
      const artist=String(data?.Artist||data?.artist||"").trim();
      const photo=data?.Thumbnail||data?.thumbnail||"";
      const src=!photo||photo.startsWith("data:")?photo:"data:image/"+
        (photo.startsWith("/9j")?"jpeg":photo.startsWith("UklG")?"webp":"png")+";base64,"+photo;
      nativeTrack=title||artist?{title,artist,src}:null;
      updateLabel();
    }catch{}
  };
  function send(key,value=0){
    if(socket?.readyState!==1)return false;
    socket.send(JSON.stringify({key,value}));return true;
  }
  function scheduleRead(ms=750){
    clearTimeout(requestTimer);
    if(paused)return;
    requestTimer=setTimeout(()=>{
      if(now()-ack>9000){socket?.close();return;}
      if(send("read"))scheduleRead(cap?.playing?(cap.repeat&&cap.length-cap.pos<2?130:550):1250);
    },ms);
  }
  function apply(m){
    ack=now();
    if(m.kind==="cover"){remoteArt=m.src;updateLabel();return;}
    if(m.kind==="error"){note("Команда недоступна");return;}
    connected=state.connected=true;
    const valid=m.kind==="media";
    cap=valid?m:null;
    if(!valid)remoteArt="";
    updateLabel();
    state.app=m.app||"Windows";state.playing=!!m.playing;state.loop=!!m.repeat;
    if(now()-volumeAt>370||state.volume===null)state.volume=m.volume??null;
    time=m.pos||0;stampAt=now();state.length=m.length||0;
  }
  function connect(){
    clearTimeout(retry);
    if(paused||socket)return;
    const el=document.createElement("script");
    function retrySoon(){el.remove();clearTimeout(retry);if(!paused)retry=setTimeout(connect,4200);}
    el.onerror=retrySoon;
    el.onload=()=>{
      const link=window.oboinsLink;delete window.oboinsLink;el.remove();
      if(paused||socket)return;
      if(!/^ws:\/\/127\.0\.0\.1:\d+\/v1$/.test(link?.address)||!/^[A-F0-9]{64}$/.test(link?.key))return retrySoon();
      try{
        const ws=new WebSocket(link.address,"oboins."+link.key);
        socket=ws;
        ws.onopen=()=>{ack=now();send("read");scheduleRead();};
        ws.onmessage=e=>{try{apply(JSON.parse(e.data));}catch{}};
        ws.onclose=()=>{
          if(ws!==socket)return;
          socket=null;connected=state.connected=false;cap=null;remoteArt="";
          state.app="Windows";updateLabel();
          state.playing=false;state.length=time=0;state.volume=null;state.loop=false;
          clearTimeout(requestTimer);retrySoon();
        };
      }catch{retrySoon();}
    };
    el.src="oboins-link.js?t="+Date.now();document.head.appendChild(el);
  }
  function allowed(k){
    if(!connected)return note("Запусти Oboins.Media");
    if(!cap)return note("Включи музыку на ПК");
    if(k==="volume"?cap.volume==null:!cap[k==="repeat"?"canRepeat":k])return note("Недоступно в плеере");
    return true;
  }
  function action(k,value=0){
    if(!allowed(k))return;
    if(send(k,value)){message="";scheduleRead(220);}
  }
  connect();
  studio({fps:25,gain:100,mediaButtons:true,...defaults},(g,w,h,opt,mouse)=>{
    const view=fit(w,h,1600,900);
    const art=design(view,w,h,opt,mouse);
    const point=art.point||((x,y)=>[(x-view.x)/view.k,(y-view.y)/view.k]);
    let hot="",drag="",f=0;
    function hit(x,y){
      for(const [key,a,b,r] of art.keys)if(Math.hypot(x-a,y-b)<r)return key;
      for(const k of ["seek","volume"]){
        if(!art[k])continue;
        const [start,width,Y]=art[k];
        if(Math.abs(y-Y)<22&&x>=start-9&&x<=start+width+9)return k;
      }
      return art.body?.(x,y)?"play":"";
    }
    function slide(x){
      if(!art[drag])return;
      const [a,b]=art[drag];f=clamp01((x-a)/b);
      if(drag==="volume"){
        state.volume=f;
        if(now()-volumeAt>95){volumeAt=now();send("volume",f);}
      }
    }
    function release(){
      if(drag){
        if(drag==="seek"){time=f*state.length;stampAt=now();}
        action(drag,f);
      }
      drag="";
    }
    return {
      click(X,Y){
        const [x,y]=point(X,Y),k=hit(x,y);
        if(k==="seek"||k==="volume"){
          if(allowed(k)){drag=k;slide(x);}
        }else if(k)action(k);
        else art.tap?.(x,y);
      },
      move(X,Y){
        const [x,y]=point(X,Y);hot=hit(x,y);
        if(drag&&mouse.down)slide(x);
      },
      release,
      pause(value){
        paused=value;
        if(value){clearTimeout(requestTimer);clearTimeout(retry);drag="";}
        else if(socket?.readyState===1){ack=now();send("read");scheduleRead();}
        else if(!socket)connect();
      },
      rate:()=>art.ambient||state.playing||drag||hot||state.head>.01?opt.fps:12,
      draw(t,dt){
        const clock=now(),n=clock-last<900?Math.floor(live.length*.8):0;
        let signal=0;
        for(let i=0;i<16;i++){
          let peak=0;
          for(let j=Math.floor(i*n/16);j<Math.floor((i+1)*n/16);j++)peak=Math.max(peak,Math.abs(live[j])||0);
          const level=clamp01(Math.sqrt(Math.max(0,peak-.001))*opt.gain*.018);
          levels[i]=approach(levels[i],level,level>levels[i]?38:9,dt);
          signal=Math.max(signal,level);
        }
        if(!mouse.active)hot="";
        const [mx,my]=point(mouse.x,mouse.y);
        const pos=drag==="seek"?f*state.length:Math.min(state.length,time+(state.playing?(clock-stampAt)/1000:0));
        const active=state.playing||(!connected&&signal>.09);
        Object.assign(state,{position:pos,fraction:state.length?clamp01(pos/state.length):0,
          hot,monitor:active,notice:clock<until?message:"",head:approach(state.head,active?1:0,5,dt),mx,my,t,dt});
        art.draw(g,state);
      }
    };
  });
}
function musicText(g,s,x,y,px,color,b,align,width){
  g.save();g.font=b+" "+px+'px "Segoe UI",sans-serif';
  let v=String(s||"");
  if(g.measureText(v).width>width){
    while(v.length>1&&g.measureText(v+"…").width>width)v=v.slice(0,-1);
    v+="…";
  }
  label(g,v,x,y,px,color,b,align);g.restore();
}
function musicArt(g,art,x,y,size,r){
  const side=Math.min(art.naturalWidth,art.naturalHeight);
  g.save();rounded(g,x,y,size,size,r);g.clip();
  g.drawImage(art,(art.naturalWidth-side)/2,(art.naturalHeight-side)/2,side,side,x,y,size,size);g.restore();
}
function stamp(seconds){
  return Math.floor(seconds/60)+":"+String(Math.floor(seconds%60)).padStart(2,"0");
}
function symbol(g,key,x,y,r,color){
  g.save();g.translate(x,y);g.scale(r/12,r/12);
  g.fillStyle=g.strokeStyle=color;g.lineWidth=2;g.lineCap="round";
  if(key==="pause"){
    g.fillRect(-8,-10,5.6,20);g.fillRect(2.4,-10,5.6,20);
  }else if(key==="repeat"){
    g.stroke(new Path2D("M-9 0V-2Q-9 -7 -4 -7H8L4 -11M8 -7L4 -3M9 0V2Q9 7 4 7H-8L-4 11M-8 7L-4 3"));
  }else{
    if(key==="prev")g.scale(-1,1);
    if(key!=="play"){g.fillRect(6,-10,3.8,20);g.translate(-3,0);g.scale(.83,.88);}
    g.beginPath();g.moveTo(-7,-11);g.lineTo(11,0);g.lineTo(-7,11);g.fill();
  }
  g.restore();
}
function dial(g,[x,width,y],f,fg,bg,r=8){
  rounded(g,x,y-3,width,6,3,bg);
  if(f==null)return;
  if(f>0)rounded(g,x,y-3,width*f,6,3,fg);
  oval(g,x+f*width,y+2,r+1,r+1,"#0004");
  oval(g,x+f*width,y,r,r,fg);
}
function face(g,x,y,r,color){
  oval(g,x,y,r,r,color);
  g.strokeStyle="#0005";g.lineWidth=1;g.stroke();
}
