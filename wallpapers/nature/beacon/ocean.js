// The cloud pass doubles as a live environment map. The water is a projected
// grid displaced in world space with a spectrum of deep-water gravity waves.
function coastline() {
  const surface=document.createElement("canvas");
  const gl=surface.getContext("webgl2",{
    alpha:false,antialias:false,depth:true,powerPreference:"low-power"
  });
  if(!gl)return null;
  let previousWidth=0,previousHeight=0,quad,ocean,sky,mesh,target,skyMap,noise,indexCount;
  function program(vertex,fragment) {
    const program=gl.createProgram();
    function attach(type,source){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,"#version 300 es\nprecision highp float;\n"+source);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER,vertex);
    attach(gl.FRAGMENT_SHADER,fragment);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    const uniforms={};
    for(let i=0;i<gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);i++){
      const n=gl.getActiveUniform(program,i).name;
      uniforms[n.split("[")[0]]=gl.getUniformLocation(program,n);
    }
    return {program,u:uniforms};
  }
  const header=`
    uniform sampler2D field;
    uniform vec4 light;  // sun strength, twilight, sun / moon screen position
    uniform vec4 world;  // time, aspect, horizon height, sea state
    uniform vec4 coast;  // lighthouse x, island height, lens y, beam intensity
    uniform vec4 pulse;  // cursor and aurora
    uniform vec4 wakes[5];
    const float focal=.91;
    const float height=4.6;
    float sat(float a){return clamp(a,0.,1.);}
    float sq(float x){return x*x;}
    float noise2D(vec2 p){
      vec2 f=fract(p);
      vec2 t=f*f*(3.-2.*f);
      return textureLod(field,(floor(p)+t+.5)/256.,0.).r;
    }
    vec3 sunColor(){
      vec3 moon=vec3(.62,.85,1.);
      vec3 sun=mix(vec3(1.,.975,.86),vec3(1.,.53,.22),light.y);
      return mix(moon,sun,sat(light.x*2.+light.y));
    }
  `;
  const skyVertex=`
    uniform vec4 world;
    out vec2 uv;
    void main(){
      vec2 p=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
      gl_Position=vec4(p*2.-1.,0.,1.);
      uv=vec2(p.x,(1.-p.y)*world.z);
    }
  `;
  const skyFragment=header+`
    in vec2 uv;
    out vec4 outColor;
    const mat2 spin=mat2(.8,.6,-.6,.8);
    float layers(vec2 p,float t) {
      float sum=0.,amp=.54;
      for(int i=0;i<6;i++) {
        sum+=amp*noise2D(p);
        p=spin*p*2.12+vec2(4.6,t*.014);
        amp*=.49;
      }
      return sum;
    }
    float stars(vec2 p,float intensity,float t){
      vec2 cell=floor(p);
      vec4 val=textureLod(field,(cell+.5)/256.,0.);
      vec2 d=fract(p)-.1-.8*val.xy;
      float radius=(.016+.072*val.z)*intensity;
      float fade=1.-smoothstep(.0,radius*1.7,length(d));
      return fade*step(.92,val.w)*(.73+.24*sin(t*1.2+val.y*60.));
    }
    vec3 ribbons(vec2 p,float t){
      vec3 col=vec3(0.);
      for(int k=0;k<2;k++){
        float i=float(k);
        float x=p.x*.91+i*3.+t*.026;
        float curve=.29+.18*sin(4.6*x-t*.14)+.087*sin(x*9.+t*.09)+.067*noise2D(vec2(x*13.,t*.11));
        float strand=layers(vec2(x*6.,1.+.04*t),t);
        float thin=noise2D(vec2(x*302.,.26*t+i));
        float dy=p.y-curve+i*.05;
        float weight=smoothstep(-.067,.022,dy)*exp(-6.3*max(dy,.0));
        vec3 glow=mix(vec3(.015,.98,.69),vec3(.46,.13,.86),smoothstep(.012,.29,dy));
        col+=glow*weight*sq(strand+.07)*(.75+.5*thin);
      }
      return col;
    }
    void main(){
      float t=world.x;
      float day=light.x,twi=light.y;
      float alt=max(.0,world.z-uv.y);
      vec2 p=vec2((uv.x-.5)*world.y,alt);
      vec2 source=vec2((light.z-.5)*world.y,world.z-light.w);
      float dst=length(p-source);
      float warmth=exp(-dst*2.1);
      vec3 top=mix(vec3(.012,.027,.093),vec3(.065,.34,.61),day);
      vec3 edge=mix(vec3(.125,.286,.405),vec3(.822,.905,.94),day);
      top=mix(top,vec3(.16,.105,.29),.80*twi);
      edge=mix(edge,vec3(1.,.405,.144),twi*.9);
      vec3 sky=mix(edge,top,pow(sat(alt/.64),.53));
      sky+=twi*vec3(.68,.252,.093)*warmth+.082*day*warmth;
      // The galactic dust lane sits behind the cumulus layer.
      float darkness=(1.-day)*(1.-twi*.86);
      if(darkness>.001){
        float dust=layers(spin*p*9.,0.);
        float belt=exp(-sq((p.y-p.x*.59-.23+.11*dust)*5.8));
        float star=stars(p*87.,1.05,t)+.7*stars(p*166.+43.,1.,t);
        sky+=darkness*(.35+.65*smoothstep(.03,.24,alt))*
          (vec3(.23,.18,.38)*belt*sq(dust)+vec3(.92,.9,1.)*star*(.67+belt));
      }
      float flare=pulse.z;
      if(darkness+flare>.005)sky+=ribbons(p,t)*(.76*darkness+flare*1.46)*smoothstep(0.,.09,alt);
      vec3 key=sunColor();
      float r=mix(.041,.032,sat(1.7*day));
      vec3 halo=key*(.052/(.09+dst*4.)+.24*exp(-dst*12.)+.29*exp(-dst*26.));
      sky+=halo*(.5+.57*day+.24*twi);
      float crater=.58*noise2D((p-source)*111.)+.42*noise2D((p-source)*381.);
      vec3 disc=mix(vec3(.62,.76,.9)*(.87+crater*.58),vec3(1.55,1.34,1.03),sat(day*2.+twi));
      sky=mix(sky,disc,1.-smoothstep(r-.0008,r+.001,dst));

      // Perspective projection on two layers with different drift speeds.
      vec2 cp=vec2(p.x,1.22)/(.23+alt)*1.84;
      cp.x+=t*.039;cp.y-=t*.009;
      float coverage=layers(cp,t);
      float wisps=layers(spin*cp*.66+vec2(-t*.025,11.3),t);
      float heightNoise=coverage+.19*(wisps-.49);
      float rim=layers(cp+normalize(source-p+vec2(.0001))*.13,t);
      float material=smoothstep(.39,.66,heightNoise);
      float shade=sat((heightNoise-rim)*3.2+.65*(1.-material));
      vec3 cloudTop=mix(vec3(.085,.17,.29),vec3(.94,.97,.99),day);
      vec3 cloudBase=mix(vec3(.016,.039,.096),vec3(.288,.42,.55),day);
      cloudTop=mix(cloudTop,vec3(1.,.66,.47),twi);
      cloudBase=mix(cloudBase,vec3(.155,.12,.258),twi*.83);
      vec3 cloud=mix(cloudBase,cloudTop,.18+.78*shade);
      cloud+=key*(.37+.63*day)*warmth*(.08+1.1*(1.-material));
      cloud+=halo*sat(.89-material);
      sky=mix(sky,cloud,material*.95*smoothstep(-.025,.082,alt));
      sky+=mix(vec3(.13,.25,.35),vec3(1.,.46,.22),twi)*.34*exp(-alt*24.);
      // A low chain of basalt cliffs far offshore.
      for(int i=0;i<2;i++){
        float j=float(i);
        float terrain=layers(vec2(p.x*7.+j*23.,4.7),0.);
        float coastRise=smoothstep(.03,.93,abs(p.x+.09));
        float h=coastRise*(.093+terrain*.107)+.021*(terrain-.69);
        h*=1.-.39*j;
        vec3 mist=mix(edge*.42,vec3(.009,.035,.071),.28+j*.37);
        mist+=vec3(.014,.023,.032)*terrain;
        float detail=(1.-smoothstep(h-.0016,h+.0002,alt))*smoothstep(-.003,.014,h)*.86;
        sky=mix(sky,mist,detail);
      }
      outColor=vec4(sky,1.);
    }
  `;

  const waterVertex=header+`
    layout(location=0) in vec2 node;
    out vec3 pos;
    out vec3 slope;
    // The deep-water dispersion relation is omega^2 = g k.
    void component(vec2 x,vec2 axis,float k,float amplitude,float phase,
                   inout vec3 position,inout vec3 gradient){
      float a=k*dot(axis,x)+sqrt(9.81*k)*world.x+phase;
      float att=1.-smoothstep(.24,1.45,k*position.z*.0034);
      float wave=sin(a)*amplitude*att;
      position.y+=wave;
      position.xz+=.53*amplitude*axis*cos(a)*att;
      gradient.xy-=amplitude*axis*k*cos(a)*att;
      gradient.z+=wave*k;
    }
    void main() {
      float span=max(.0003,node.y*(1.-world.z+.1));
      float z=height*focal/span;
      vec2 x=vec2((node.x-.5)*world.y*z/focal,z);
      pos=vec3(x.x,0.,x.y);
      slope=vec3(0.);
      float scale=world.w;
      component(x,vec2(.51,.86),.48,.28*scale,.72,pos,slope);
      component(x,vec2(-.28,.96),.85,.158*scale,2.1,pos,slope);
      component(x,vec2(-.78,.626),1.22,.076*scale,.4,pos,slope);
      component(x,vec2(.13,.991),1.75,.048*scale,5.6,pos,slope);
      component(x,vec2(.62,.785),2.88,.028*scale,1.7,pos,slope);
      component(x,vec2(-.514,.857),4.9,.013*scale,3.8,pos,slope);
      component(x,vec2(.27,.963),7.8,.008*scale,6.1,pos,slope);
      component(x,vec2(-.65,.76),11.2,.004*scale,.29,pos,slope);
      float y=pos.z*(1.-2.*world.z)+2.*focal*(pos.y-height);
      gl_Position=vec4(2.*focal*pos.x/world.y,y,pos.z-2.,pos.z);
    }
  `;
  const waterFragment=header+`
    in vec3 pos;
    in vec3 slope;
    uniform sampler2D atmosphere;
    uniform vec2 dimensions;
    out vec4 outColor;
    vec2 fine(vec2 p){
      // Signed two-channel ripples from band-limited noise.
      return texture(field,p/256.).gb-.5;
    }
    vec3 shine(vec3 normal,vec3 aim,vec3 toCamera,vec3 color,float width){
      vec3 halfVector=normalize(aim+toCamera);
      float d=max(.0,dot(normal,halfVector));
      float s=width/(1.+width*(1.-d*d));
      return color*(s*s/width)*.002;
    }
    void main(){
      vec2 uv=vec2(gl_FragCoord.x/dimensions.x,1.-gl_FragCoord.y/dimensions.y);
      float t=world.x;
      float day=light.x,twi=light.y;
      float farFade=smoothstep(12.,165.,pos.z);
      float rough=world.w;
      vec2 flow=vec2(-t*.73,t*1.72);
      vec2 p=pos.xz;
      vec2 ripple=.24*fine(p*vec2(1.62,3.85)+flow)
                 +.14*fine(p*vec2(4.12,8.32)+flow*2.83)
                 +.08*fine(p*vec2(11.62,14.4)+flow*2.4)
                 +.061*fine(p*vec2(24.6,42.6)+flow*4.);
      vec2 gradients=slope.xy+ripple*rough*(1.-farFade*.78);
      float ring=0.;
      for(int i=0;i<5;i++){
        vec4 wake=wakes[i];
        if(wake.w<.001)continue;
        float age=wake.z;
        vec2 delta=p-wake.xy;
        float dist=length(delta);
        float offset=dist-age*3.08;
        float envelope=exp(-sq(offset/(.32+age*.47)))*exp(-age*.84);
        float phase=offset*9.-age*3.;
        gradients+=wake.w*delta/max(.01,dist)*.41*cos(phase)*envelope;
        ring+=wake.w*(.14+.86*sq(sin(phase*.5)))*envelope;
        ring+=wake.w*.38*exp(-dist*.84-age*2.1);
      }
      vec3 norm=normalize(vec3(gradients.x,1.,gradients.y));
      vec3 V=normalize(vec3(-pos.x,height-pos.y,-pos.z));
      vec3 R=reflect(-V,norm);
      float fresnel=.14+.74*pow(1.-sat(dot(V,norm)),4.);
      vec2 rad=vec2(.5+R.x*focal/(world.y*max(.34,R.z)),world.z-abs(R.y)*focal/max(.34,R.z));
      // Flow displaces the broken reflection of the outcrop.
      vec2 luv=vec2(coast.x,coast.z);
      vec2 proj=vec2(uv.x+(rad.x-uv.x)*.44,1.24-uv.y+gradients.y*.28);
      vec2 local=vec2((proj.x-luv.x)*world.y/coast.y,(.62-proj.y)/coast.y);
      float shape=max(0.,.32-.38*abs(local.x)-.062*local.x);
      float rock=(1.-smoothstep(shape-.02,shape+.032,local.y))*
        smoothstep(-.46,-.39,local.x)*(1.-smoothstep(.78,.97,local.x));
      float tower=(1.-smoothstep(.052,.111,abs(local.x)))*step(local.y,.9);
      float shadow=max(rock,tower)*smoothstep(.57,.631,uv.y);
      vec2 envUV=vec2(rad.x,1.-clamp(rad.y,.001,world.z-.001)/world.z);
      vec3 reflected=texture(atmosphere,envUV).rgb;
      reflected=mix(reflected,vec3(.039,.071,.103),shadow*.88);
      vec3 sea=mix(vec3(.002,.021,.063),vec3(.007,.16,.205),day);
      sea=mix(sea,vec3(.059,.046,.128),.63*twi);
      float crest=sat(.32+pos.y*.95+gradients.y*1.3);
      sea+=mix(vec3(.0,.027,.043),vec3(.003,.149,.136),day)*crest;
      vec3 col=mix(sea,reflected,fresnel);
      vec3 lamp=normalize(vec3((light.z-.5)*world.y,world.z-light.w,focal));
      vec3 warm=sunColor();
      col+=shine(norm,lamp,V,warm,750.)*(1.-shadow);
      float streak=abs(uv.x-light.z+.12*gradients.x);
      col+=warm*.26*exp(-streak*21.)*(1.-shadow)*(.17+sat(gradients.y*4.6+.27));
      float rx=abs((uv.x-coast.x)*world.y+gradients.x*.19);
      float beam=coast.w*exp(-rx*27.)*smoothstep(.60,.66,uv.y);
      col+=beam*vec3(1.,.51,.17)*(.21+1.24*sat(gradients.y*4.-.07));
      // Aeration and bioluminescent plankton at the crests.
      vec3 detail=texture(field,p*vec2(.057,.12)+flow*.025).rgb;
      float foam=smoothstep(.35,.68,slope.z+.27*detail.x+.22*ripple.y);
      col=mix(col,vec3(.46,.79,.875)*(.34+.66*day),foam*.53);
      float pointLight=exp(-length((uv-pulse.xy)*vec2(world.y,2.3))*15.)*pulse.w;
      col+=vec3(.004,.68,.94)*(foam*.26*(1.-day)+ring*(.26+detail.r*1.6)+pointLight*(.09+foam));
      col+=vec3(.41,.78,1.)*max(0.,ring-.22)*step(.72,detail.b);
      // Ground haze has a finite horizontal spread. A single horizon texel
      // would stretch the distant ridge into vertical columns on calm water.
      vec3 fog=mix(vec3(.081,.163,.247),vec3(.52,.72,.84),day);
      fog=mix(fog,vec3(.918,.51,.334),twi*.9);
      float nearShore=smoothstep(.11,.42,abs((uv.x-.5)*world.y+.09));
      fog*=1.-.57*nearShore;
      float sunHaze=exp(-abs(uv.x-light.z)*9.)*(.05+day*.09+twi*.36);
      col=mix(col,fog+warm*sunHaze,.69*pow(farFade,1.8));
      col+=vec3(.36,.17,.047)*pointLight*coast.w*sat(.28+gradients.y*2.7);
      outColor=vec4(col,1.);
    }
  `;

  function texture(unit,repeat){
    gl.activeTexture(gl.TEXTURE0+unit);
    const tex=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,repeat?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    const wrap=repeat?gl.REPEAT:gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);
    return tex;
  }
  function init(){
    sky=program(skyVertex,skyFragment);
    ocean=program(waterVertex,waterFragment);
    noise=texture(0,true);
    const random=randomSequence(5917);
    const pixels=Uint8Array.from({length:256*256*4},()=>random()*256);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    gl.generateMipmap(gl.TEXTURE_2D);
    skyMap=texture(1,false);
    target=gl.createFramebuffer();
    quad=gl.createVertexArray();
    mesh=gl.createVertexArray();
    gl.bindVertexArray(mesh);
    const nx=312,ny=182,coords=[],indices=[];
    for(let i=0;i<=ny;i++){
      for(let j=0;j<=nx;j++){
        coords.push(j/nx*1.1-.05,i/ny);
        if(i===ny || j===nx)continue;
        const k=i*(nx+1)+j;
        indices.push(k,k+1,k+nx+1,k+1,k+nx+2,k+nx+1);
      }
    }
    const vertices=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(coords),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    const triangles=gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,triangles);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
    indexCount=indices.length;
    gl.bindVertexArray(null);previousWidth=0;
  }
  init();
  surface.addEventListener("webglcontextlost",event=>event.preventDefault());
  surface.addEventListener("webglcontextrestored",init);
  function paint(w,h,frame){
    if(gl.isContextLost())return null;
    const skyline=Math.round(h*frame.world[2])+1;
    const sw=Math.min(1712,w),sh=Math.ceil(skyline*sw/w);
    if(w!==previousWidth||h!==previousHeight){
      surface.width=previousWidth=w;surface.height=previousHeight=h;
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D,skyMap);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,sw,sh,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.bindFramebuffer(gl.FRAMEBUFFER,target);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,skyMap,0);
    }
    function bind(pass){
      gl.useProgram(pass.program);
      const u=pass.u;
      for(const key of ["light","world","coast","pulse","wakes"]){
        if(u[key])gl.uniform4fv(u[key],frame[key]);
      }
      gl.uniform1i(u.field,0);
    }
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER,target);
    gl.viewport(0,0,sw,sh);
    gl.bindVertexArray(quad);
    bind(sky);
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.blitFramebuffer(0,0,sw,sh,0,h-skyline,w,h,gl.COLOR_BUFFER_BIT,gl.LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.viewport(0,0,w,h);
    gl.enable(gl.DEPTH_TEST);
    gl.bindVertexArray(mesh);
    bind(ocean);
    gl.uniform1i(ocean.u.atmosphere,1);
    gl.uniform2f(ocean.u.dimensions,w,h);
    gl.drawElements(gl.TRIANGLES,indexCount,gl.UNSIGNED_SHORT,0);
    return surface;
  }
  return paint;
}
