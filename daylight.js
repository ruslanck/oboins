// Shared by the source projects. Each ZIP contains a local copy.
(() => {
  "use strict";
  const theme = document.currentScript.dataset.theme;
  const state = window.Daylight = {
    hour:12, sun:1, night:0, dusk:0, dawn:0,
    strength:1, x:.5, mode:0, clock:false
  };
  const lighting = document.createElement("div");
  const dial = document.createElement("time");
  for (const element of [lighting,dial]) {
    element.setAttribute("aria-hidden","true");
    element.style.cssText="position:fixed;pointer-events:none;user-select:none;z-index:2000";
    document.body.appendChild(element);
  }
  lighting.style.inset="0";
  dial.style.cssText+=";bottom:6vh;right:4vw;color:#fff;font:300 clamp(23px,3.8vw,95px) 'Segoe UI',sans-serif;letter-spacing:.03em;font-variant-numeric:tabular-nums;text-shadow:0 2px 14px #000b";
  const clamp = n => Math.max(0, Math.min(1,n));
  const smooth = n => {const a=clamp(n);return a*a*(3-2*a);};
  const fixedHours=[0,0,6.1,13,18.3,0];
  const pending=new Map();
  let listener, timer, start=performance.now(), paused=false;

  function update() {
    clearTimeout(timer);
    const date=new Date();
    const local=date.getHours()+date.getMinutes()/60+date.getSeconds()/3600;
    const hour=state.mode===0 ? local : state.mode===1 ?
      (5+(performance.now()-start)/5000)%24 : fixedHours[state.mode];
    const power=state.strength;
    const sun=smooth((Math.cos((hour-12)*Math.PI/12)+.48)/.96);
    const dawn=smooth(1-Math.abs(hour-6.1)/2.8);
    const dusk=smooth(1-Math.abs(hour-18.3)/2.8);
    const x=clamp((hour-4)/16);
    Object.assign(state,{hour,sun,night:1-sun,dawn,dusk,x});
    const p=(n)=>Number((n*power).toFixed(4));
    const tint=(color,a)=>"rgba("+color+","+p(a)+")";
    const night=1-sun;
    const water=theme==="abyss", cosmic=theme==="space", indoor=theme==="cat";
    const light=water?"72,230,255":cosmic?"163,189,255":"255,232,175";
    const cool=water?"1,7,37":cosmic?"10,4,43":"8,17,60";
    const sunset=water?"167,84,255":"255,97,32";
    const morning=water?"128,229,255":"255,170,114";
    const source=(x*100).toFixed(2)+"%";
    const top=(30-38*sun).toFixed(2)+"%";
    // A moving key light, cool fill and low horizon light. Leave room for
    // scene-specific emission from windows, fire, glowing animals and stars.
    const layers=[
      "radial-gradient(ellipse 66% 80% at "+source+" "+top+","+tint(light,sun*(cosmic?.12:.205))+",transparent)",
      "radial-gradient(ellipse 86% 77% at 12% 34%,"+tint(morning,.38*dawn)+",transparent)",
      "radial-gradient(ellipse 86% 77% at 87% 35%,"+tint(sunset,.42*dusk)+",transparent)",
      "linear-gradient(180deg,"+tint(cool,night*(indoor?.42:.135))+","+tint(cool,night*(indoor?.19:.05))+" 66%,"+tint("4,6,26",night*.15)+")"
    ];
    lighting.style.background=layers.join(",");
    lighting.style.display=power && theme!=="radio" ? "block":"none";
    dial.hidden=!state.clock;
    if(state.clock){
      const parts=[Math.floor(hour),Math.floor((hour*60+1e-7)%60)];
      dial.textContent=parts.map(n=>String(n).padStart(2,"0")).join(":");
    }
    if(!paused && !document.hidden && state.mode<2)
      timer=setTimeout(update,state.mode===1?150:1000*(60-date.getSeconds()));
  }
  state.onSetting=fn=>{
    listener=fn;
    for(const [key,value] of pending)fn(key,value);
    pending.clear();
  };
  state.pause=value=>{paused=!!value;update();};
  window.livelyPropertyListener=(key,value)=>{
    if(key==="dayMode"){
      if(!Number.isInteger(+value)||value<0||value>5)return;
      if(state.mode!==+value)start=performance.now();
      state.mode=+value;
    }else if(key==="dayStrength"){
      if(!Number.isFinite(+value))return;
      state.strength=clamp(+value/100);
    }else if(key==="dayClock"){
      state.clock=value===true || value===1 || value==="true";
    }else{
      if(listener)listener(key,value); else pending.set(key,value);
      return;
    }
    update();
  };
  document.addEventListener("visibilitychange",update);
  update();
})();
