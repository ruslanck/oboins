// Shared canvas runtime for the second collection. All coordinates are
// backing pixels. Sleeping scenes register no animation frames.
function studio(defaults, make) {
  const canvas=document.querySelector("canvas");
  const ctx=canvas.getContext("2d",{alpha:false});
  const settings={fps:30,mouse:true,speed:100,...defaults};
  const pointer={x:0,y:0,active:false,down:false};
  let scene,frame,next=0,last=0,elapsed=0,paused=false,ready=false;
  function size(){
    if(!ready)return;
    const k=Math.min(devicePixelRatio,Math.sqrt((settings.budget||2350000)/Math.max(1,innerWidth*innerHeight)));
    const w=Math.max(1,Math.round(innerWidth*k)),h=Math.max(1,Math.round(innerHeight*k));
    if(scene && w===canvas.width && h===canvas.height)return;
    const previous=scene?.snapshot?.();
    scene?.destroy?.();
    canvas.width=w;canvas.height=h;
    Object.assign(pointer,{x:w/2,y:h/2,down:false,active:false});
    scene=make(ctx,w,h,settings,pointer,previous);
    scene.draw && paint(0);
  }
  function paint(dt){
    ctx.save();scene.draw(elapsed,dt);ctx.restore();
  }
  function tick(now){
    if(!scene||paused||document.hidden)return;
    frame=requestAnimationFrame(tick);
    if(now<next-1)return;
    const step=1000/Math.max(5,Math.min(settings.fps,scene.rate?.()||60));
    next=now+step-Math.max(0,Math.min(step*.5,now-next));
    const dt=Math.max(0,Math.min(.095,(now-last)/1000))*settings.speed/100;
    last=now;elapsed+=dt;paint(dt);
  }
  function resume(){
    cancelAnimationFrame(frame);
    const stop=paused||document.hidden;
    Daylight.pause(stop);
    scene?.pause?.(stop);
    last=next=performance.now();
    if(!stop && scene)frame=requestAnimationFrame(tick);
  }
  window.livelyWallpaperPlaybackChanged=data=>{
    try{paused=!!(typeof data==="string"?JSON.parse(data):data).IsPaused;resume();}catch{}
  };
  Daylight.onSetting((name,v)=>{
    if(!Object.hasOwn(settings,name))return;
    if(typeof settings[name]==="number"){
      if(!Number.isFinite(+v))return;
      settings[name]=+v;
    }else if(typeof settings[name]==="boolean")settings[name]=v===true||v===1||v==="true";
    else settings[name]=String(v??"");
    if(!settings.mouse)pointer.down=pointer.active=false;
    scene?.change?.(name,settings[name]);
    next=0;
  });
  // Some desktop hosts forward only the legacy mouse events.
  let lastPress=-Infinity;
  function forwardMouse(e){
    if(e.button!==0||!settings.mouse||!scene)return;
    if(e.type==="mouseup"){
      if(pointer.down)input(e,"pointerup");
    }else if(performance.now()-lastPress>350){
      input(e,"pointerdown");
      if(e.type==="click")input(e,"pointerup");
    }
  }
  function input(e,type=e.type){
    if(!scene||!settings.mouse||paused)return;
    const x=e.clientX*canvas.width/Math.max(1,innerWidth),y=e.clientY*canvas.height/Math.max(1,innerHeight);
    Object.assign(pointer,{x,y,active:true});
    if(type==="pointerdown"&&e.button===0){
      lastPress=performance.now();
      pointer.down=true;
      scene.click?.(x,y);
    }else if(type==="pointermove")scene.move?.(x,y);
    else {pointer.down=false;scene.release?.(x,y);}
    if(scene.rate)next=Math.min(next,performance.now()+1000/settings.fps);
  }
  for(const name of ["pointermove","pointerdown","pointerup","pointercancel"])addEventListener(name,input);
  if(settings.mediaButtons)for(const name of ["mousedown","mouseup","click"])addEventListener(name,forwardMouse);
  document.addEventListener("pointerleave",()=>{
    if(pointer.down)scene?.release?.(pointer.x,pointer.y);
    pointer.active=pointer.down=false;
  });
  addEventListener("resize",size);
  document.addEventListener("visibilitychange",resume);
  Promise.all([...document.images].map(img=>img.decode())).then(()=>{ready=true;size();resume();});
}
const TAU=2*Math.PI;
const clamp01=x=>Math.min(1,Math.max(0,x));
const approach=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-dt*k));
const smoothstep=(a,b,t)=>{const f=clamp01((t-a)/(b-a));return f*f*(3-2*f);};
function rounded(g,x,y,w,h,r,fill,edge,width=1){
  g.beginPath();g.roundRect(x,y,w,h,r);
  if(fill){g.fillStyle=fill;g.fill();}
  if(edge){g.lineWidth=width;g.strokeStyle=edge;g.stroke();}
}
function label(g,value,x,y,px,color,weight=500,align="left",font='"Segoe UI",sans-serif',space=0){
  g.save();g.font=weight+" "+px+"px "+font;
  g.fillStyle=color;g.textAlign=align;g.textBaseline="middle";
  if(space)g.letterSpacing=space+"px";
  g.fillText(String(value),x,y);g.restore();
}
function linear(g,x,y,X,Y,...colors){return gradient(g.createLinearGradient(x,y,X,Y),colors);}
function grain(g,w,h,alpha=.09,seed=88){
  const rand=randomSequence(seed);
  const texture=layer(219,219,t=>{
    const pix=t.createImageData(219,219);
    for(let i=0;i<pix.data.length;i+=4){
      const v=rand()*256|0;
      pix.data.set([v,v,v,255],i);
    }
    t.putImageData(pix,0,0);
  });
  g.save();g.globalAlpha=alpha;g.globalCompositeOperation="overlay";
  g.fillStyle=g.createPattern(texture,"repeat");g.fillRect(0,0,w,h);g.restore();
}
function fit(w,h,W,H){
  const k=Math.min(w/W,h/H);
  return {k,x:(w-W*k)/2,y:(h-H*k)/2};
}
function cover(img,w,h,ax=.5,ay=.5){
  const k=Math.max(w/img.naturalWidth,h/img.naturalHeight);
  const x=(w-img.naturalWidth*k)*ax,y=(h-img.naturalHeight*k)*ay;
  return {x,y,k,buffer:layer(w,h,g=>g.drawImage(img,x,y,img.naturalWidth*k,img.naturalHeight*k))};
}
