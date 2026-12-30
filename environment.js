import { Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector3 } from "three";

// A single fullscreen triangle pair, rendered before the sculpture. The lab's
// bounds are in screen space so its light follows the editor even on deep links.
export function createEnvironment(clock, simple) {
  const uniforms = {
    clock,
    aspect: { value: 1 },
    night: { value: 0 },
    phase: { value: 0 },
    glow: { value: 1 },
    velocity: { value: 0 },
    alertness: { value: 0 },
    chapter: { value: 0 },
    pointer: { value: new Vector2() },
    anchor: { value: new Vector3() },
    zones: { value: new Vector3() },
  };
  const material = new ShaderMaterial({
    uniforms,
    depthWrite: false,
    depthTest: false,
    defines: simple ? { LITE: 1 } : {},
    vertexShader: `varying vec2 st;
     void main(){st=uv; gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
     varying vec2 st;
     uniform float aspect,clock,night,phase,glow,velocity,alertness,chapter;
     uniform vec2 pointer;
     uniform vec3 anchor,zones;
     float halo(float x,float k){return 1./(1.+k*x*x);}
     float soft(float v){return smoothstep(0.,1.,v);}
     void main(){
       float t=clock*.21+phase*4.5;
       vec2 uv=vec2(st.x,1.-st.y);
       vec2 p=(uv-.5)*vec2(aspect,1.);
       vec2 delta=p-pointer*vec2(aspect,1.);
       p-=.06*pointer+delta*halo(length(delta),9.)*(.09+.17*velocity);
       p.y+=.05*sin(3.*p.x+t)+.045*sin(4.*p.y+.67*t)+.12*phase;
       p.x+=.045*sin(3.*p.y-t*.9);
       float wave=p.y+.43*p.x-.22*sin(2.4*p.x+t*.66)-.12*sin(t);
       float a=wave+.13*cos(p.x*3.8+wave*2.7-t)-.15;
       float b=wave-.38+.21*cos(3.*p.x-t*.73+.6);
       float light=halo(a,17.)+.54*halo(b,12.);
       float silk=halo(a,260.)*.45+halo(b,97.)*.6;
       #ifndef LITE
         float c=wave+.26+.16*sin(4.*p.x-2.*wave+t);
         silk+=.27*halo(c,390.)+.14*halo(c-.028,2900.)+.24*halo(b+.045,1200.);
         silk+=.37*halo(a+.065,4200.)+.21*halo(b+.05,7000.);
       #endif
       float field=soft(uv.x*1.05+uv.y*.34-.14);
       float intensity=mix(.16,.87,glow);
       vec3 base=mix(vec3(.981,.977,.965),vec3(.082,.078,.091),night);
       vec3 peach=mix(vec3(1.,.638,.465),vec3(.59,.15,.05),night);
       vec3 iris=mix(vec3(.76,.69,.9),vec3(.205,.102,.32),night);
       float violet=soft((uv.y-zones.x+.16)*2.)*(1.-soft((uv.y-zones.y+.3)*2.));
       float lavender=.22+.2*sin(t*1.13+p.x*2.+wave)+.34*soft(chapter-1.)+.32*violet;
       vec3 tint=mix(peach,iris,clamp(lavender,0.,1.));
       vec3 col=mix(base,tint,min(1.,light*intensity*(.14+field*.94)+violet*.35*field));
       col+=silk*field*intensity*mix(vec3(.21,.24,.27),vec3(.33,.15,.13),night);
       col+=vec3(.1,.04,.015)*glow*halo(b,25.)*field;
       float edge=.018*sin(uv.x*5.+t);
       float lab=soft((uv.y-zones.y+.074+edge)/.13)*soft((zones.z-uv.y+.074-edge)/.13);
       vec3 cold=vec3(.028,.055,.104)+vec3(.07,.125,.19)*field*(.34+silk);
       float sweep=halo(uv.y-.5-.52*sin(clock*.55),240.);
       cold+=vec3(.047,.127,.19)*sweep*field;
       vec2 grid=abs(fract(p*19.)-.5);
       cold+=vec3(.014,.03,.04)*smoothstep(.475,.5,max(grid.x,grid.y))*(.4+sweep);
       cold+=vec3(.26,.044,.01)*alertness*field*halo(p.y,7.);
       col=mix(col,cold,lab);
       vec2 local=(uv-anchor.xy)*vec2(aspect,1.)/max(.01,anchor.z);
       float shade=halo(local.x,24.)*halo(local.y-.45,1080.);
       col*=1.-.16*shade;
       #ifndef LITE
         col+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))))-.5)*.014;
       #endif
       gl_FragColor=vec4(col,1.);
     }`,
  });
  const mesh = new Mesh(new PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  return { mesh, uniforms };
}
