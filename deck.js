// Shared by the record deck, cassette and tea house. The Lively feed is
// independent of the local transport, as in the circular visualizer.
function recordPlayer(type, design, defaults={}) {
  const songs=[
    {file:"terrace.mp3",title:"Тёплая сторона",style:"JAZZ HOP",duration:104},
    {file:"last-train.mp3",title:"Последний поезд",style:"SYNTHWAVE",duration:112}
  ];
  const initial=type==="cassette"?1:0;
  let index=initial,playing=false,stopped=false,notice="",expires=0,live=[],sampleTime=-1500,heard=-1500;
  const decoded=Object.fromEntries(Object.entries(recordings).map(([k,v])=>[k,atob(v)]));
  const media=document.createElement("audio");
  media.preload="metadata";
  document.body.appendChild(media);
  const local=document.querySelector('script[src$="deck.js"]').src;
  const prefix=document.querySelector('script[src="deck.js"]')?"tracks/":"soundtrack/";
  const source=file=>new URL(prefix+encodeURIComponent(file),local).href;
  const levels=new Float32Array(16);
  const state={song:songs[index],position:0,length:0,fraction:0,levels,index,playing:false,volume:.4,notice:"",head:0};
  function warn(text){notice=text;expires=performance.now()+4300;}
  // Lively's automatic media resume can call play() on a paused track.
  // Only a transport command is allowed to change manual playback intent.
  media.addEventListener("play",()=>{if(!playing)media.pause();});
  function play(){
    if(!playing||stopped)return;
    const pending=media.play();
    pending?.catch(err=>{
      if(err.name==="AbortError"||stopped)return;
      playing=false;warn(err.name==="NotAllowedError"?"Нажми ▶ ещё раз":"Проверь формат аудио");
    });
  }
  function select(num){
    index=(num+songs.length)%songs.length;
    state.index=index;state.song=songs[index];
    media.src=state.song.path||source(state.song.file);
    media.load();
    if(playing)play();
  }
  function file(value){
    const name=String(value||"").replaceAll("\\","/").split("/").pop();
    if(!name||!/\.(wav|mp3|m4a|ogg|flac)$/i.test(name))return;
    const i=songs.findIndex(s=>s.file===name);
    if(i>=0){if(index!==i)select(i);return;}
    const path=new URL("tracks/"+encodeURIComponent(name),location.href).href;
    songs[2]={path,title:name.replace(/\.[^.]*$/,"").slice(0,22),file:name,style:"LOCAL",duration:0};
    select(2);
  }
  media.addEventListener("ended",()=>{
    if(media.loop){media.currentTime=0;play();}else select(index+1);
  });
  media.addEventListener("error",()=>{playing=false;warn("Файл недоступен");});
  // Keep the latest sample only. Lively supplies 128 real spectrum bins.
  // Like Music Circle, use the lower 80% and expire stale data after 1 s.
  window.livelyAudioListener=a=>{
    if(!a?.length)return;
    live=a;sampleTime=performance.now();
  };
  const spectrum=new Float32Array(16);
  function listen(now,gain){
    const count=Math.floor(live.length*.8);
    if(now-sampleTime>1000||!count||!gain){spectrum.fill(0);heard=-1500;return;}
    let peak=0;
    for(let i=0;i<16;i++){
      let v=0;
      const end=Math.floor((i+1)*count/16);
      for(let j=Math.floor(i*count/16);j<end;j++){
        v=Math.max(v,Math.abs(live[j])||0);
      }
      peak=Math.max(peak,v);
      spectrum[i]=clamp01(Math.sqrt(Math.max(0,v-.001))*gain*.018);
    }
    if(peak>.004)heard=sampleTime;
  }
  select(initial);
  studio({fps:25,loudness:40,repeat:false,track:songs[initial].file,gain:100,...defaults},(g,w,h,opt,mouse,prev)=>{
    const view=fit(w,h,1600,900);
    const art=design(view,w,h,opt,mouse);
    let drag="",hot="",hover=0;
    function change(key,v){
      if(key==="loudness")media.volume=clamp01(v/100);
      if(key==="repeat")media.loop=v;
      if(key==="track")file(v);
    }
    if(!prev){
      for(const key of ["loudness","repeat","track"])change(key,opt[key]);
    }
    const point=art.point||((x,y)=>[(x-view.x)/view.k,(y-view.y)/view.k]);
    function track(x){
      const [a,b]=drag==="seek"?art.seek:art.volume;
      const f=clamp01((x-a)/b);
      if(drag==="seek"&&Number.isFinite(media.duration))media.currentTime=media.duration*f;
      if(drag==="volume")media.volume=f;
    }
    function hit(x,y){
      for(const [key,a,b,r] of art.keys){
        if(Math.hypot(x-a,y-b)<r)return key;
      }
      for(const k of ["seek","volume"]){
        if(!art[k])continue;
        const [start,width,Y]=art[k];
        if(Math.abs(y-Y)<22 && x>=start-9 && x<=start+width+9)return k;
      }
      return art.body?.(x,y)?"play":"";
    }
    function click(X,Y){
      const [x,y]=point(X,Y),k=hit(x,y);
      if(k==="play"){
        playing=!playing;notice="";
        if(playing)play();else media.pause();
      }else if(k==="next"||k==="prev"){
        notice="";select(index+(k==="next"?1:-1));
      }else if(k==="seek"||k==="volume"){drag=k;track(x);}
      else if(k==="repeat"){media.loop=!media.loop;warn(media.loop?"Повтор трека":"Играть по очереди");}
      else art.tap?.(x,y);
    }
    return {
      click,change,snapshot:()=>true,
      move(X,Y){
        const [x,y]=point(X,Y);hot=hit(x,y);
        if(drag&&mouse.down)track(x);
      },
      release(){drag="";},
      pause(value){
        if(value===stopped)return;
        stopped=value;
        if(value||!playing)media.pause();else play();
      },
      rate(){
        if(art.ambient)return opt.fps;
        return media.paused&&!drag&&!hot&&state.head<.01&&performance.now()-heard>1000?10:opt.fps;
      },
      draw(t,dt){
        const now=performance.now(),on=playing&&!media.paused,seq=decoded[state.song.file],pos=media.currentTime;
        listen(now,opt.gain);
        const monitor=!on&&now-heard<850;
        state.monitor=monitor;
        const frame=Math.floor(pos*20)*16;
        const len=Number.isFinite(media.duration)?media.duration:state.song.duration;
        for(let i=0;i<16;i++){
          // Offline band envelopes also work when a desktop mixer is muted.
          const level=on&&seq?(seq.charCodeAt(frame+i)||0)/255:spectrum[i];
          levels[i]=approach(levels[i],level,level>levels[i]?38:9,dt);
        }
        if(!mouse.active)hot="";
        hover=approach(hover,hot?1:0,12,dt);
        const [mx,my]=point(mouse.x,mouse.y);
        Object.assign(state,{position:pos,length:len,fraction:len?clamp01(pos/len):0,volume:media.volume,
          hot,hover,playing:on,loop:media.loop,notice:performance.now()<expires?notice:"",
          head:approach(state.head,on||monitor?1:0,5,dt),mx,my,t,dt});
        art.draw(g,state);
      }
    };
  });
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
  if(f>0)rounded(g,x,y-3,width*f,6,3,fg);
  oval(g,x+f*width,y+2,r+1,r+1,"#0004");
  oval(g,x+f*width,y,r,r,fg);
}
function face(g,x,y,r,color){
  oval(g,x,y,r,r,color);
  g.strokeStyle="#0005";g.lineWidth=1;g.stroke();
}
