// The source tree shares this file. The packer embeds it in each Lively project.
function wallpaper(defaultAmount, create) {
  const canvas = document.querySelector("canvas");
  const ctx = canvas.getContext("2d", {alpha:false});
  const options = {speed:100, amount:defaultAmount, fps:30, mouse:true, photo:true, shake:65, cracks:true, wind:80, snow:true, stormLight:55, autoFire:true};
  const pointer = {x:0, y:0, active:false};
  let scene, paused = false, previous = 0, time = 0, next = 0, frame;
  function resize() {
    // Limit GPU memory on 4K and ultrawide desktops.
    const ratio = Math.min(devicePixelRatio, Math.sqrt(2700000 / (innerWidth * innerHeight)));
    const w = canvas.width = Math.max(1, Math.round(innerWidth * ratio));
    const h = canvas.height = Math.max(1, Math.round(innerHeight * ratio));
    pointer.x = w / 2;
    pointer.y = h / 2;
    pointer.active = false;
    scene = create(ctx, w, h, options, pointer);
  }
  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (now < next - 1) return;
    const interval = 1000 / options.fps;
    next = Math.max(next + interval, now + interval * .5);
    const dt = Math.min(0.08, (now - previous) / 1000) * options.speed / 100;
    previous = now;
    time += dt;
    ctx.save();
    scene.draw(time, dt);
    ctx.restore();
  }
  function playback() {
    cancelAnimationFrame(frame);
    previous = next = performance.now();
    if (!document.hidden && !paused) frame = requestAnimationFrame(tick);
  }
  window.livelyWallpaperPlaybackChanged = data => {
    paused = (typeof data === "string" ? JSON.parse(data) : data).IsPaused;
    Daylight.pause(paused);
    playback();
  };
  Daylight.onSetting((name, value) => {
    if (["photo","cracks","snow","autoFire"].includes(name)) {
      options[name] = value === true || value === 1 || value === "true";
    } else if (name === "mouse") {
      options.mouse = value === true || value === 1 || value === "true";
      if (!options.mouse) pointer.active = false;
    } else if (["speed", "amount", "fps", "shake", "wind", "stormLight"].includes(name) && Number.isFinite(+value)) {
      options[name] = +value;
    }
  });
  function input(e) {
    if (!options.mouse) return;
    pointer.active = true;
    pointer.x = e.clientX * canvas.width / innerWidth;
    pointer.y = e.clientY * canvas.height / innerHeight;
    if (e.type === "pointerdown" && e.button === 0) scene.click(pointer.x, pointer.y);
    else scene.move?.(pointer.x, pointer.y);
  }
  addEventListener("pointermove", input);
  addEventListener("pointerdown", input);
  document.addEventListener("pointerleave", () => pointer.active = false);
  document.addEventListener("visibilitychange", playback);
  addEventListener("resize", resize);
  resize();
  playback();
}

function layer(width, height, paint) {
  const buffer = document.createElement("canvas");
  buffer.width = width;
  buffer.height = height;
  paint(buffer.getContext("2d"));
  return buffer;
}

function gradient(g, colors) {
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}

function glow(c, x, y, radius, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0,7) + "00");
  c.fillStyle = g;
  c.fillRect(x-radius, y-radius, radius*2, radius*2);
}

function oval(c, x, y, a, b, color, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, a, b, angle, 0, 2*Math.PI);
  c.fillStyle = color;
  c.fill();
}

function randomSequence(seed) {
  return () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// Landscape artwork is loaded from the project directory, even when offline.
function backdrop(w,h,anchor=.5) {
  const img = document.getElementById("backdrop");
  const buffer = document.createElement("canvas");
  buffer.width=w; buffer.height=h;
  const place={buffer,ready:false};
  const paint=()=>{
    const k=Math.max(w/img.naturalWidth,h/img.naturalHeight);
    const width=img.naturalWidth*k, height=img.naturalHeight*k;
    const x=(w-width)*anchor, y=(h-height)/2;
    buffer.getContext("2d").drawImage(img,x,y,width,height);
    Object.assign(place,{x,y,width,height,ready:true});
  };
  if(img.complete && img.naturalWidth)paint();
  else img.addEventListener("load",paint,{once:true});
  return place;
}
