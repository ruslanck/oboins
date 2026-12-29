// A curved triangle strip follows the jet. Noise travels down the strip, so
// steering the jet never slides a static flame texture across the landscape.
function makeFlame() {
  const surface=document.createElement("canvas");
  surface.width=1140;surface.height=560;
  const gl=surface.getContext("webgl",{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:false});
  if(!gl)return null;
  const program=gl.createProgram();
  function attach(type,source) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER,`
    attribute vec4 a;
    varying vec2 uv;
    void main() {
      gl_Position=vec4(a.xy*vec2(2./1912.,-2./823.)+vec2(-1.,1.),0.,1.);
      uv=a.zw;
    }`);
  attach(gl.FRAGMENT_SHADER,`
    precision highp float;
    varying vec2 uv;
    uniform sampler2D field;
    uniform float t,front,tail,power;
    float noise(vec2 v){return texture2D(field,v/256.).r;}
    float cloud(vec2 v) {
      return .47*noise(v)+.27*noise(v*2.15+11.)+.16*noise(v*4.77)+.07*noise(v*9.5+3.)+.03*noise(v*18.);
    }
    void main(){
      float x=uv.x;
      float y=uv.y;
      float speed=t*1.63;
      float eddy=noise(vec2(7.*x-speed*2.,t*2.))-.5;
      vec2 p=vec2(9.*x-speed*4.6, y*3.1+eddy*2.+t*.42);
      float body=cloud(p+vec2(.5,cloud(p*.7)*3.));
      float streak=cloud(vec2(p.x*.57,p.y*2.4+t*.6)+body*1.8);
      float radius=abs(y+eddy*(.09+.18*x)+.45*(body-.5));
      float taper=1.-smoothstep(.77,1.,x);
      float billow=cloud(vec2(p.x*1.25,p.y*1.87)+vec2(streak*2.,t*1.1));
      float envelope=smoothstep(-.06,.08,x)*taper;
      float travel=(1.-smoothstep(front-.15,front+.075,x+(.5-body)*.24))
                   *smoothstep(tail-.06,tail+.12,x+(.5-streak)*.15);
      float heat=.60+1.14*(body-.5)+.63*(streak-.5)+.52*(billow-.5)-radius*.99;
      heat+=.3*(1.-x)*(1.-smoothstep(.05,.42,radius));
      heat*=travel*envelope*power;
      float a=clamp(heat*1.1,0.,1.);
      vec3 color=mix(vec3(.12,.006,.003),vec3(.98,.11,.008),smoothstep(.015,.24,a));
      color=mix(color,vec3(1.,.51,.014),smoothstep(.25,.55,a));
      color=mix(color,vec3(1.,.95,.57),smoothstep(.55,.88,a));
      color+=vec3(.1,.09,.38)*smoothstep(.84,1.,a);
      color*=smoothstep(.008,.1,a);
      color+=vec3(.45,.058,.005)*exp(-5.*radius*radius)*travel*envelope*power*taper;
      gl_FragColor=vec4(color*(1.-smoothstep(.78,.995,abs(y))),1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const texture=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  const random=randomSequence(499);
  const pixels=Uint8Array.from({length:65536},()=>random()*256);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,256,256,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,pixels);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  const N=72, vertices=new Float32Array((N+1)*8);
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  const index=gl.getAttribLocation(program,"a");
  gl.enableVertexAttribArray(index);gl.vertexAttribPointer(index,4,gl.FLOAT,false,0,0);
  const params=["t","front","tail","power"].map(key=>gl.getUniformLocation(program,key));
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  return function(c,curve,t,front,tail,power){
    if(gl.isContextLost())return false;
    let j=0;
    for(let i=0;i<=N;i++){
      const s=i/N;
      const [x,y]=curve(s),[px,py]=curve(s+.002);
      const len=Math.hypot(px-x,py-y)||1;
      const radius=30+139*Math.pow(s,1.27)+Math.sin(s*3.14)*14;
      for(const sign of [-1,1]){
        vertices[j++]=x-sign*(py-y)*radius/len;
        vertices[j++]=y+sign*(px-x)*radius/len;
        vertices[j++]=s;
        vertices[j++]=sign;
      }
    }
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STREAM_DRAW);
    [t,front,tail,power].forEach((value,i)=>gl.uniform1f(params[i],value));
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,2*(N+1));
    c.drawImage(surface,0,0,1912,823);
    return true;
  };
}
