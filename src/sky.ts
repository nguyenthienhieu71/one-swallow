import * as THREE from 'three';
import { noise } from './noise';
// One shader paints every sky in the game: plain stars, bent stars round black holes, the giant hole with its disc, the Gate, and Earth.
const FRAG = `precision highp float; varying vec3 vDir;
uniform int uMode, uLenses; uniform vec3 uL[2]; uniform vec2 uE[2]; uniform vec3 uEye; uniform mat3 uTurn; uniform float uGlow, uKick, uFade;
const float DIN=1.9, DOUT=9.;
uniform sampler2D uNoise; uniform float uTime;
float ang(vec3 p){ return atan(-p.z,p.x)*.15915494; }
vec3 heat(float t){                                          // from deep ember to blue-white
  vec3 a=vec3(.55,.055,.012), b=vec3(1.,.27,.05), c=vec3(1.,.62,.26), d=vec3(1.,.93,.82), e=vec3(.72,.84,1.);
  return t<.25?mix(a*.35,a,t*4.):t<.5?mix(a,b,t*4.-1.):t<.75?mix(b,c,t*4.-2.):t<1.?mix(c,d,t*4.-3.):mix(d,e,min(1.,t-1.)); }
// gas in rings that turn faster the closer they are; two copies fade into each other so it never winds up
float gas(float r,float an,float lod){
  float w=.32/(r*sqrt(r)), s=0.;
  for(int k=0;k<2;k++){ float f=fract(uTime*.05+.5*float(k)), h=an-w*(f-.5)*20.*.35+float(k)*.37, m=1.-abs(2.*f-1.);
    float n=textureLod(uNoise,vec2(h*3.,r*.21+h*0.),lod).r*.55+textureLod(uNoise,vec2(h*9.,r*.83+.3),lod+.6).g*.3+textureLod(uNoise,vec2(h*31.,r*2.9),lod+1.2).b*.2;
    s+=n*m; }
  return s; }
// colour and thickness of the disc where a ray meets it
vec4 disc(vec3 p,vec3 dir,float lod,float near){
  float r=length(p.xz); if(r<DIN-.25||r>DOUT) return vec4(0.);
  float an=ang(p), g=gas(r,an,lod);
  if(near>0.) g+=near*((textureLod(uNoise,vec2(an*22.,r*6.1),max(0.,lod-1.)).r-.5)*.42+(textureLod(uNoise,vec2(an*64.,r*21.),max(0.,lod-1.)).g-.5)*.26);
  float edge=smoothstep(DIN-.22,DIN+.35,r+(g-.5)*.35)*smoothstep(DOUT,DOUT-4.5,r+(g-.5)*2.);
  float lane=smoothstep(.24,.8,g), body=mix(.22,1.45,lane*lane);
  vec3 v=normalize(vec3(-p.z,0.,p.x))*vec3(-1.,1.,-1.)*(.62/sqrt(r));   // the gas moves the way you fly
  float shift=sqrt(max(.05,1.-1.35/r))/(1.+dot(v,dir)*1.15);             // toward you: brighter and bluer
  float t=1.12*pow(DIN/r,.5)*shift*(.72+.42*lane);
  vec3 c=heat(t)*body*pow(shift,2.6)*(2.05*pow(DIN/r,.95)+.36);
  return vec4(c*edge,edge*clamp(.35+lane*.8,0.,.97)); }
float h1(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
vec3 stars(vec3 d){
  vec3 s=vec3(0.);
  for(int k=0;k<3;k++){ float n=k==0?38.:k==1?84.:170.; vec3 q=d*n,i=floor(q); float r=h1(i+float(k)*31.);
    if(r>(k==2?.965:.975)){ vec3 c=i+.5+(vec3(h1(i+3.),h1(i+5.),h1(i+9.))-.5)*.55, e=q-c; e-=d*dot(e,d); float m=h1(i+4.); s+=mix(vec3(1.,.76,.5),vec3(.62,.78,1.),h1(i+2.))*exp(-dot(e,e)*(k==2?26.:70.))*(k==0?3.2*m*m:k==1?1.4*m*m:.5*m); } }
  // a band of far stars and dust, tilted against the disc
  vec3 ax=normalize(vec3(.42,.78,-.46)); float b=dot(d,ax), u=atan(dot(d,normalize(cross(ax,vec3(0.,1.,0.)))),dot(d,normalize(cross(cross(ax,vec3(0.,1.,0.)),ax))))*.159155;
  float n=texture(uNoise,vec2(u*4.,b*1.3)).r*.6+texture(uNoise,vec2(u*11.,b*3.7)).g*.4, dust=smoothstep(.42,.72,texture(uNoise,vec2(u*6.+.3,b*2.6+.2)).b+.18-abs(b)*1.2);
  s+=(mix(vec3(.16,.20,.42),vec3(.62,.46,.36),n)*exp(-b*b*13.)*n*n*1.25*(1.-dust*.8))+vec3(.012,.013,.03)*(1.+n);
  s+=vec3(.10,.03,.13)*pow(max(0.,dot(d,normalize(vec3(-.5,.45,.74)))),6.)*n*1.6+vec3(.02,.07,.12)*pow(max(0.,dot(d,normalize(vec3(.7,.3,.5)))),5.)*n*1.6;
  return s; }

// A light ray passing a mass is bent toward it. Seen from far away, that shifts where on the sky each star appears.
vec3 bend(vec3 d,vec3 L,vec2 e,inout float dark,inout vec3 glow){
  float ct=clamp(dot(d,L),-1.,1.), th=acos(ct); if(th>1.5) return d;
  float ph=e.y; dark*=smoothstep(ph*.97,ph*1.01,th);
  vec3 side=normalize(d-L*ct+1e-6); float w=(th-ph*1.06)/(ph*.10), halo=exp(-w*w)+.22*exp(-max(0.,th-ph)/(ph*.55));
  vec3 up=normalize(cross(L,vec3(.3,1.,.2))); glow+=mix(vec3(1.,.55,.22),vec3(.75,.86,1.),.35)*halo*(1.+.75*dot(side,up))*uGlow*step(ph*.97,th);
  float beta=th-e.x*e.x/max(th,1e-4); return normalize(L*cos(beta)+side*sin(beta)); }
vec3 hole(vec3 d){
  vec3 p=uEye, v=d, col=vec3(0.); float left=1., gone=0., path=0., far=length(p); vec3 cr=cross(p,v); float h2=dot(cr,cr);
  float tca=-dot(p,v); bool miss=tca<0.||h2>190.; int N=miss?0:170;
  if(miss){ vec3 side=normalize(p+v*tca+1e-5); v=normalize(v-side*(tca/far+.86)/sqrt(h2)*step(0.,tca+far)); }
  for(int i=0;i<N;i++){ float r2=dot(p,p), r=sqrt(r2); if(r<1.){ gone=1.; break; } if(r>27.&&dot(p,v)>0.) break;
    float s=clamp(.13*r,.05,2.6); if(abs(p.y)<.5&&r<DOUT) s=min(s,.10+.5*abs(p.y)+.03*r);
    vec3 v2=v-1.5*h2*p/(r2*r2*r)*s, q=p+(v+v2)*.5*s; float rr=length(p.xz), hz=exp(-abs(p.y)*7.)*smoothstep(DIN-.3,DIN+.8,rr)*smoothstep(DOUT,3.,rr);
    if(hz>.01) col+=left*heat(.95*pow(DIN/rr,.6))*hz*s*.13;
    if(p.y*q.y<0.){ vec3 c=mix(p,q,p.y/(p.y-q.y)); vec4 e=disc(c,normalize(v),clamp(log2(far*.35),0.,3.),.35); col+=left*e.rgb; left*=1.-e.a; if(left<.02) break; }
    p=q; v=v2; }
  if(gone<.5&&left>.02) col+=left*stars(normalize(v));
  return col; }
vec3 earth(vec3 d){
  vec3 L=normalize(uL[0]), sun=normalize(vec3(.8,.42,.42)); float D=1./sin(uE[0].x), b=dot(d,L)*D, q=b*b-D*D+1.; vec3 c=stars(d);
  float sd=max(0.,dot(d,sun)); vec3 flare=vec3(1.,.85,.6)*(pow(sd,900.)*14.+pow(sd,60.)*.35);
  float miss=sqrt(max(0.,D*D-b*b)); vec3 near=normalize(d*b-L*D); float day=dot(near,sun);
  bool hit=q>0.&&b>0.;
  if(hit){ vec3 n=d*(b-sqrt(q))-L*D; vec3 m=n; float a=uTime*.006, x=m.x*cos(a)-m.z*sin(a), z=m.x*sin(a)+m.z*cos(a); vec2 u=vec2(atan(x,z)*.159155,asin(clamp(m.y,-1.,1.))*.3183);
    float land=texture2D(uNoise,u*vec2(1.,1.3)*.9).r*.62+texture2D(uNoise,u*3.1).g*.28+texture2D(uNoise,u*11.).b*.10; land=smoothstep(.50,.53,land);
    float cl=texture2D(uNoise,u*vec2(2.,2.6)+vec2(uTime*.0008,texture2D(uNoise,u*2.).b*.12)).r*.6+texture2D(uNoise,u*7.).g*.4; cl=smoothstep(.50,.74,cl);
    vec3 g=mix(vec3(.012,.07,.17),mix(vec3(.07,.16,.05),vec3(.35,.26,.13),texture2D(uNoise,u*5.).r),land); g=mix(g,vec3(.85),smoothstep(.78,.9,abs(m.y)+.1*cl));
    float l=smoothstep(-.12,.35,dot(n,sun)), rim=pow(1.-max(0.,dot(n,-d)),3.); vec3 h=normalize(sun-d);
    c=mix(g,vec3(.95),cl*.9)*l*1.6*mix(vec3(1.,.5,.25),vec3(1.),smoothstep(0.,.5,dot(n,sun))); c+=vec3(1.,.85,.6)*pow(max(0.,dot(n,h)),120.)*(1.-land)*(1.-cl)*2.2;
    c+=vec3(1.,.62,.25)*land*(1.-l)*smoothstep(.66,.86,texture2D(uNoise,u*23.).g)*.8; c+=vec3(.25,.55,1.)*rim*smoothstep(-.25,.4,dot(n,sun))*1.5; }
  else c+=flare+vec3(.3,.6,1.)*exp(-max(0.,miss-1.)*26.)*smoothstep(-.35,.5,day)*1.1*step(0.,b); return c; }
void main(){
  vec3 d=normalize(uTurn*normalize(vDir)), c; float dark=1.; vec3 glow=vec3(0.);
  if(uMode==1) c=hole(d);
  else if(uMode==3) c=earth(d);
  else { vec3 q=d; for(int i=0;i<2;i++){ if(i>=uLenses) break; q=bend(q,normalize(uL[i]),uE[i],dark,glow); }
    if(uMode==2){ vec3 L=normalize(uL[0]); float ct=dot(d,L), th=acos(clamp(ct,-1.,1.)), g=uE[0].x; vec3 side=normalize(d-L*ct+1e-6);
      if(th<g){ float k=th/g, a=k*k*k*1.9+k*.35; vec3 o=normalize(-L*cos(a)+side*sin(a)); c=stars(o.zxy)*vec3(1.7,1.05,.75)*1.5+heat(.55)*.10*pow(max(0.,dot(o,normalize(vec3(.2,.3,1.)))),3.); c+=vec3(.55,.8,1.)*pow(k,14.)*1.5; }
      else { float beta=th-g*g*.55/th; c=stars(normalize(L*cos(beta)+side*sin(beta)))+vec3(.4,.7,1.)*exp(-(th-g)/(g*.05))*.9; } }
    else c=stars(q)*dark+glow*dark; }
  c+=vec3(.9,.95,1.)*uKick; gl_FragColor=vec4(min(c*uFade,vec3(30.)),1.); }`;
const VERT = `varying vec3 vDir; void main(){ vDir=(modelMatrix*vec4(position,0.)).xyz; gl_Position=(projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.)).xyww; gl_Position.z*=.999999; }`;
export type SkyLook = 'stars' | 'wanderer' | 'pair' | 'giant' | 'gate' | 'earth';
let tex: THREE.DataTexture | undefined;
export function noiseTexture() { if (!tex) { tex = new THREE.DataTexture(noise(), 256, 256); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.needsUpdate = true; } return tex; }
export class Sky {
  readonly u = { uNoise: { value: noiseTexture() }, uTime: { value: 0 }, uMode: { value: 0 }, uLenses: { value: 0 }, uL: { value: [new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, 1)] }, uE: { value: [new THREE.Vector2(0.2, 0.1), new THREE.Vector2(0.1, 0.05)] }, uEye: { value: new THREE.Vector3(0, 2.6, 22) }, uTurn: { value: new THREE.Matrix3() }, uGlow: { value: 0.6 }, uKick: { value: 0 }, uFade: { value: 1 } };
  readonly mesh = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: VERT, fragmentShader: FRAG, side: THREE.BackSide, depthWrite: false, toneMapped: false }));
  constructor(look: SkyLook) { this.mesh.frustumCulled = false; this.mesh.renderOrder = -10; this.set(look); }
  set(look: SkyLook) { const u = this.u; u.uMode.value = look === 'giant' ? 1 : look === 'gate' ? 2 : look === 'earth' ? 3 : 0; u.uLenses.value = look === 'wanderer' ? 1 : look === 'pair' ? 2 : 0; u.uKick.value = 0; }
  /** where a lens is, how wide its Einstein ring looks, how wide its shadow looks (radians) */
  lens(i: number, dir: THREE.Vector3, ring: number, shadow: number) { this.u.uL.value[i].copy(dir).normalize(); this.u.uE.value[i].set(ring, shadow); }
  turn(m: THREE.Matrix4) { this.u.uTurn.value.setFromMatrix4(m); }
}
