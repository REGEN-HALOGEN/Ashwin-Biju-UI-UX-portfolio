import { WebGLRenderer, OrthographicCamera, Scene, PlaneGeometry, Mesh, ShaderMaterial,
  DataTexture, RedFormat, HalfFloatType, DataUtils, LinearFilter, RepeatWrapping,
  BufferGeometry, Float32BufferAttribute, Points, AdditiveBlending } from 'three'

// Integrate light paths once. Each row is the inverse distance along a ray,
// parameterised by angle around the hole. Units are shadow radii.
function orbits() {
  const width=320, height=2048, paths=new Uint16Array(width*height)
  const h=2*Math.PI/(width-1)
  for(let y=0;y<height;y++) {
    const b=10*(y+.5)/height
    let prev=0,u=h/b
    for(let x=1;x<width;x++) {
      paths[y*width+x]=DataUtils.toHalfFloat(Math.min(4,Math.max(0,u)))
      if(u<=0) break
      const next=2*u-prev+h*h*(u*u/Math.sqrt(3)-u)
      prev=u
      u=Math.min(4,next)
    }
  }
  const t=new DataTexture(paths,width,height,RedFormat,HalfFloatType)
  t.minFilter=t.magFilter=LinearFilter
  t.needsUpdate=true
  return t
}

// The camera follows a continuous path in section units. All passes share the
// same origin, so the outgoing nucleus stays aligned with the next light source.
const common=`
uniform float time, stage, unit, travel, rush;
uniform vec2 size, view, focus;
uniform vec4 spiral, event, burst, sun, flyby;
uniform sampler2D grain;
varying vec2 uvScreen;
const float PI=3.14159265;
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float noise(vec2 p){return texture2D(grain,p/512.).r;}
float clouds(vec2 p){
  return .5*noise(p)+.27*noise(p*2.43)+.15*noise(p*5.31)+.08*noise(p*12.7);
}
float dust(vec2 p){
  mat2 m=mat2(1.72,1.24,-1.24,1.72);
  float n=noise(p)*.45; p=m*p+23.;
  n+=noise(p)*.25; p=m*p;
  n+=noise(p)*.14; p=m*p;
  n+=noise(p)*.08; p=m*p;
  n+=noise(p)*.05; p=m*p;
  return n+noise(p)*.03;
}
float hash(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
vec3 heat(float l){
 return vec3(1.-exp(-l*1.6),1.-exp(-l*.435-l*l*.031),1.-exp(-l*.195-l*l*.034));
}
vec3 background(vec2 p){
  vec2 s=p+view*.05;
  float n=clouds(s*3.);
  float mist=n*n*clouds(s*19.+13.);
  return vec3(.015,.019,.029)+mix(vec3(.07,.15,.25),vec3(.22,.095,.08),smoothstep(.47,1.,stage))*mist;
}
`

const horizon=`
uniform sampler2D paths;
float disk(vec2 p,float b,float angle,float theta){
 float inv=texture2D(paths,vec2((angle*319./(2.*PI)+.5)/320.,b*.1)).r;
 float r=1./max(inv,.001);
 if(r<1.4||r>9.5)return 0.;
 // Turbulent, differentially rotating bands in the disk plane.
 float a=theta+time*.32*pow(2./r,1.5);
 vec2 pos=vec2(cos(a),sin(a));
 float k=log(r)*15.;
 float curl=clouds(pos*3.+k);
 float warp=k+1.13*curl;
 float streaks=clouds(vec2(warp*2.,pos.y*2.)+pos*.5);
 float detail=clouds(vec2(warp*7.,pos.x*5.)+pos);
 float bands=pow(.24+streaks*.98+detail*.47,3.);
 float light=smoothstep(1.4,1.72,r)*pow(2.08/r,3.15)*(1.-smoothstep(5.,9.5,r));
 float shift=1.-.48*p.x/(b+.1);
 return light*bands*shift;
}
vec3 blackHole(vec2 point,vec3 field,float inside){
 vec2 p=turn(-.25+view.x*.08-.35*smoothstep(.8,1.95,stage))*point;
 float b=max(.001,length(p));
 if(b<.91&&inside>.999)return vec3(0.);
 float tilt=clamp(.088+view.y*.05+.009*sin(time*.14),.028,.3);
 float phi=atan(tilt*b,-p.y);
 float theta=atan(-cos(phi),p.x*sin(phi)/b)+view.x;
 float direct=disk(p,b,phi,theta)*(1.-inside*.998);
 float echo=b>.99&&b<3.?disk(p,b,phi+PI,theta+PI):0.;
 float edge=abs(b-1.);
 float ring=(.14*exp(-edge*10.)+.75*exp(-edge*55.)+2.8*exp(-edge*260.));
 float glow=exp(-abs(p.y)*3.5-b*.49)*.76*(1.-inside)+exp(-edge*2.8)*.21;
 float gas=clouds(vec2(p.x*1.5+time*.04,p.y*7.));
 float across=exp(-abs(p.y+.22)*9.-b*.33)*(1.-inside);
 float light=direct*2.05+echo*.91+ring*(1.-.39*p.x)+glow*gas*.65+across*.9;
 float mask=smoothstep(.91,1.02,b);
 vec3 color=heat(light)*vec3(1.,.96,.96);
 return field*mask+color*(.12+.88*max(mask,smoothstep(.005,.26,direct)))+
   vec3(.9,.46,.21)*across*.21;
}
`

const galaxy=`
vec3 milkyWay(vec2 point){
  // Inverse perspective projection of an inclined disk. The stars below
  // project through the same plane with individual heights above the dust.
  vec2 v=turn(-spiral.z)*point;
  v.y/=spiral.y;
  v/=max(.18,1.-v.y*sqrt(1.-spiral.y*spiral.y)/10.);
  float r=length(v);
  if(r>5.)return vec3(0.);
  float twist=time*.015+4.65*log(1.+r);
  vec2 q=turn(-twist)*v;
  vec2 surf=turn(-time*.015)*v;
  float swirls=dust(q*3.3+3.);
  float ridges=dust(surf*15.+1.75*swirls);
  q.y+=.46*(swirls-.5)+.12*(ridges-.5);
  float width=.095+.15*r;
  float lanes=exp(-abs(q.y)/width)+.36*exp(-abs(.83*q.x+.54*q.y)/width);
  float grainy=clouds(surf*103.+q*3.);
  float dark=pow(max(0.,1.-abs(swirls+.19*ridges-.61)*6.5),3.);
  float cloudsA=pow(.51*swirls+.94*ridges+.61*grainy,3.);
  float arm=(.2+1.87*lanes)*cloudsA*exp(-r*.68);
  float gas=arm*1.19*(1.-.83*dark)*smoothstep(.035,.69,r);
  vec3 blue=mix(vec3(.075,.165,.36),vec3(.5,.81,1.27),smoothstep(.34,.82,ridges));
  vec3 copper=mix(vec3(.47,.125,.08),vec3(1.5,.79,.41),swirls);
  float temp=clamp(.94-.46*r+(swirls-.5)*1.6,.0,1.);
  vec3 color=mix(blue,copper,temp)*gas;
  color+=vec3(.63,.26,.16)*pow(max(.0,grainy*1.3),7.)*arm;
  // Bulge and thin dust lanes crossing the central light.
  float d=length(vec2(point.x,point.y*1.24));
  float attenuation=1.-.75*dark*smoothstep(.04,.72,r);
  color+=attenuation*(vec3(1.,.49,.21)*1.35*exp(-d*4.)+
                      vec3(1.,.86,.62)*3.6*exp(-d*12.));
  color+=vec3(1.,.89,.72)*exp(-abs(point.y)*170.-abs(point.x)*2.5)*.6;
  return (1.-exp(-color))* (1.-smoothstep(2.7,5.,r));
}
`

const remnant=`
vec3 supernova(vec2 p,float age){
 float r=max(.001,length(p));
 vec2 dir=p/r;
 vec2 gas=dir*(1.5+r*.9)+vec2(.017,-.022)*time;
 float a=dust(gas*2.);
 float b=dust(p*5.+dir*2.+a*2.1);
 float filaments=dust(gas*17.+a*5.+b*3.);
 float front=r+.33*(a-.52)+.44*(b-.52)+.09*(filaments-.5);
 float width=abs(front-.92);
 float shell=exp(-width*8.)*(.25+pow(max(0.,filaments+b-.36),3.)*3.);
 float shock=exp(-abs(front-1.07)*96.)+exp(-width*47.);
 float streak=pow(clouds(dir*105.+p*2.+a)*1.27,6.);
 float halo=(.3+filaments)*(.33+streak)*exp(-r*1.65);
 vec3 fire=mix(vec3(.46,.13,.048),vec3(1.8,.74,.4),smoothstep(.44,.74,b));
 vec3 ice=vec3(.16,.48,.83);
 vec3 debris=mix(ice,fire,smoothstep(.3,.72,a+dir.x*.19))*(shell+shock*.4+halo);
 debris+=vec3(.37,.15,.15)*exp(-width*3.)*streak;
 float glint=exp(-abs(p.y)*190.-abs(p.x)*2.)+.44*exp(-abs(p.x)*140.-abs(p.y)*3.);
 float energy=exp(-2.8*age);
 vec3 light=vec3(1.,.45,.18)*exp(-r*4.)*2.+vec3(.87,.9,1.)*(exp(-r*14.)*9.+glint*2.);
 return 1.-exp(-debris*(.5+age*.6)-light*(energy*3.+.14));
}
`

const eclipse=`
vec3 transit(vec2 p, vec3 field){
 float r=max(.0001,length(p));
 vec2 d=p/r;
 float edge=abs(r-1.);
 vec2 offset=vec2(sun.y,-.16*sun.y+.012);
 vec2 planet=p-offset;
 float limb=length(planet)-1.066;
 vec2 q=d*18.+time*.054;
 float plume=clouds(q+clouds(p*6.-time*.07)*1.4);
 float filaments=clouds(q*5.+plume*4.+r*1.7);
 float fire=pow(1.33*plume+filaments*.55,3.);
 float corona=(exp(-edge*3.4)*.88+exp(-edge*15.)*4.)*fire;
 float flash=length(d+normalize(offset));
 float light=exp(-flash*6.-edge*12.)*10.;
 float atmosphere=exp(-abs(limb)*37.);
 float surface=dust(p*8.+.045*time)+.37*clouds(p*53.);
 float star=(1.-smoothstep(.97,1.,r))*(1.35+surface*surface*6.);
 vec3 color=field+heat(corona+light+star)*vec3(1.,.92,.74);
 if(limb<0.){
   vec3 normal=normalize(vec3(planet,sqrt(max(0.,1.1364-dot(planet,planet)))));
   vec2 uv=normal.xy/(normal.z+.8);
   float terrain=clouds(uv*9.+view*.03)+.3*noise(uv*79.);
   color=vec3(.029,.032,.047)*terrain*(.62+pow(1.-normal.z,2.)*4.);
 }
 return color+heat((.25+light)*atmosphere+.12*light)*vec3(1.,.91,.8);
}
`


const fragmentShader=common+galaxy+horizon+remnant+eclipse+`
 void main(){
   vec2 p=uvScreen*size-focus;
   vec3 field=background(p/unit);
   vec3 col=field;
   if(spiral.w>0.)col+=milkyWay(p/spiral.x)*spiral.w;
   if(event.w>0.)col=mix(col,blackHole(p/event.x,field,event.y),event.w);
   if(flyby.w>0.){
     vec2 q=turn(1.27)*(p-flyby.xy)/flyby.z;
     vec3 companion=blackHole(q,field,0.);
     col=mix(col,companion.bgr*vec3(.91,1.14,1.),flyby.w*(1.-smoothstep(3.,7.,length(q))));
   }
   if(burst.w>0.)col+=supernova(p/burst.x,burst.y)*burst.w;
   if(sun.w>0.)col=mix(col,transit(p/sun.x,field),sun.w);
   col+=(hash(gl_FragCoord.xy)-.5)*.027;
   gl_FragColor=vec4(col,1.);
 }`

const vertexShader=`
varying vec2 uvScreen;
void main(){uvScreen=uv;gl_Position=vec4(position.xy,0.,1.);}
`

// One population inhabits the galaxy, one streams past the camera and
// another expands radially from the exploding star. Each has parallax.
const positions=[
 `
 float r=.04+position.x*3.95;
 float a=4.65*log(1.+r)+time*.015+step(.5,position.y)*3.14159;
 float dev=fract(position.y*2.)-.5;
 a+=dev*(.52+pow(position.z,5.)*5.6);
 float depth=sin(a)*r*sqrt(1.-spiral.y*spiral.y);
 float elevation=(fract(81.*position.z)-.5)*(.11+.14*r)*(.3+position.z);
 xy=vec2(cos(a)*r,sin(a)*r*spiral.y+elevation);
 xy=turn(spiral.z)*xy*(spiral.x/(1.+depth/10.));
 float shine=pow(light,8.);
 tint=mix(vec3(.49,.72,1.),vec3(1.,.73,.44),clamp(1.28-.58*r+dev,0.,1.));
 tint*=spiral.w*(.069+shine*.87)*(1.-smoothstep(2.1,4.,r));
 diameter=(2.+2.6*shine)*min(2.5,sqrt(spiral.x/unit*3.6));
 `,
 `
 float z=fract(position.z-travel-time*.002);
 vec2 delta=(position.xy-.5)*size*1.8;
 xy=delta/(.14+1.9*z)+view*unit*.028/(z+.2);
 float power=pow(light,15.);
 float visibility=smoothstep(.0,.22,z)*(1.-smoothstep(.73,1.,z));
 float twinkle=.84+.16*sin(4.+time*.6+light*200.);
 tint=mix(vec3(.53,.77,1.),vec3(1.,.85,.64),fract(position.x*67.));
 tint*=visibility*twinkle*(.32+power*1.7)*(.42+light);
 diameter=2.+power*3.5+.35/(z+.1);
 flare=step(.994,light);
 float dist=length(xy);
 tail=rush*min(.09*unit,dist*.068/(z+.25));
 if(event.w>0.){
   float b=dist/event.x;
   xy*=1.-.21*event.w/max(1.,b*b);
   tint*=1.-(1.-smoothstep(1.18,1.27,b))*event.w;
 }
 if(flyby.w>0.){
   vec2 rel=xy-flyby.xy;
   float b=length(rel)/flyby.z;
   xy-=rel*(.21*flyby.w/max(1.,b*b));
   tint*=1.-(1.-smoothstep(1.18,1.27,b))*flyby.w;
 }
 if(sun.w>0.){
   float b=length(xy/sun.x-vec2(sun.y,-.16*sun.y+.012));
   tint*=1.-(1.-smoothstep(1.067,1.1,b))*sun.w;
   tint*=1.-(1.-smoothstep(1.,1.12,dist/sun.x))*sun.w;
 }
 `,
 `
 float a=position.x*6.283185;
 float z=position.y*2.-1.;
 float r=sqrt(1.-z*z)*(.56+.78*position.z);
 xy=vec2(cos(a),sin(a))*r*burst.x/(1.+.21*z);
 tint=mix(vec3(.36,.7,1.),vec3(1.,.42,.23),position.x);
 tint*=burst.w*(.09+.97*pow(light,7.));
 diameter=1.8+2.8*pow(light,5.);
 tail=rush*length(xy)*.045;
 `
]
function particles(uniforms,kind,count,rand){
 const geometry=new BufferGeometry()
 const coords=new Float32Array(count*3)
 for(let i=0;i<coords.length;i++)coords[i]=rand()
 geometry.setAttribute('position',new Float32BufferAttribute(coords,3))
 const material=new ShaderMaterial({uniforms,transparent:true,depthTest:false,depthWrite:false,blending:AdditiveBlending,
 vertexShader:`
 uniform float time, stage, unit, travel, rush, density;
 uniform vec2 view,focus,size;
 uniform vec4 spiral, event, burst, sun, flyby;
 varying vec3 tint;
 varying vec2 axis;
 varying float core,extension,glare;
 mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
 void main(){
 float light=fract(position.z*201.);
 vec2 xy;
 float diameter,tail=0.,flare=0.;
 `+positions[kind]+`
 float len=length(xy);
 axis=len>.0?normalize(vec2(xy.x,-xy.y)):vec2(1.,0.);
 core=diameter*density;
 tail=min(tail,32.*density);
 extension=tail;
 glare=flare;
 gl_Position=vec4(2.*(xy+focus)/size-1.,0.,1.);
 gl_PointSize=ceil(core*(1.+flare*8.)+tail);
 if(max(tint.r,tint.b)<.007)gl_Position.x=3.;
 }`,
 fragmentShader:`
 varying vec3 tint;
 varying vec2 axis;
 varying float core,extension,glare;
 void main(){
 vec2 p=(gl_PointCoord-.5)*ceil(core*(1.+glare*8.)+extension);
 vec2 u=p-axis*clamp(dot(p,axis),-.5*extension,.5*extension);
 float d=length(u)/core;
 float v=exp(-d*d*13.);
 if(glare>.5)v+=.36*exp(-d*1.2)+.35*exp(-min(abs(u.x),abs(u.y))*2.4-d*.6);
 gl_FragColor=vec4(tint,v);
 }`})
 const points=new Points(geometry,material)
 points.frustumCulled=false
 return points
}

const mix=(a,b,t)=>a+(b-a)*t
function ramp(a,b,x){
 const k=Math.max(0,Math.min(1,(x-a)/(b-a)))
 return k*k*(3-2*k)
}

export function createSpace(canvas,context){
 const renderer=new WebGLRenderer({canvas,context,alpha:false,antialias:false})
 renderer.debug.onShaderError=(_,program,v,f)=>{throw Error(context.getShaderInfoLog(f)||context.getShaderInfoLog(v))}
 const scene=new Scene(),camera=new OrthographicCamera(-1,1,1,-1,0,2)
 let seed=418
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 const bytes=new Uint8Array(512*512)
 for(let i=0;i<bytes.length;i++)bytes[i]=rand()*256
 const grain=new DataTexture(bytes,512,512,RedFormat)
 grain.wrapS=grain.wrapT=RepeatWrapping
 grain.magFilter=grain.minFilter=LinearFilter
 grain.needsUpdate=true
 const uniforms={grain:{value:grain},paths:{value:orbits()}}
 for(const name of ['size','unit','view','time','stage','focus','spiral','event','burst','sun','flyby','density','travel','rush'])uniforms[name]={value:0}
 const quad=new Mesh(new PlaneGeometry(2,2),new ShaderMaterial({uniforms,vertexShader,fragmentShader,depthTest:false}))
 quad.frustumCulled=false
 scene.add(quad)
 const layers=[88000,6500,18000].map((count,i)=>particles(uniforms,i,count,rand))
 scene.add(...layers)
 return function draw(stage,w,h,x,y,t,speed=0,ratio=1){
   if(w!==canvas.width||h!==canvas.height)renderer.setSize(w,h,false)
   const u=Math.min(w,h)
   const tall=w/h<.96
   const dive=ramp(0,.9,stage)
   const plunge=ramp(1.04,2.28,stage)
   const exit=ramp(2.85,3.78,stage)
   const nova=ramp(3.45,4.85,stage)
   const approach=ramp(3.17,3.87,stage)
   const companion=ramp(3.15,3.51,stage)*(1-ramp(3.64,3.94,stage))
   const echo=ramp(5.3,6.65,stage)
   const arrival=ramp(6.2,7.84,stage)
   const cover=ramp(7.76,8.91,stage)
   const inside=ramp(1.31,2,stage)
   const disk=Math.min(w*.27,h*.39)
   const g=1-ramp(.46,.92,stage)
   const bh=ramp(.46,.82,stage)*(1-exit)
   const gas=ramp(3.41,3.75,stage)*(1-ramp(6.41,7.26,stage))
   const host=ramp(6.5,7.38,stage)
   const rim=Math.min(tall?w*.42:w*.31,h*.35)
   const offsetX=(tall?-.13:-.32)*ramp(4.2,5.94,stage)*(1-arrival)
   const offsetY=(tall?.58:.61)*(1-dive)+.5*dive
   uniforms.focus.value=[w*(.5+offsetX)+x*u*.019*(1-cover),h*(1-offsetY)+u*(y*.016*(1-cover)-cover*.026)]
   uniforms.size.value=[w,h];uniforms.unit.value=u
   uniforms.view.value=[x,y];uniforms.time.value=t
   uniforms.stage.value=stage
   uniforms.spiral.value=[disk*Math.exp(dive*2.95),mix(tall?.52:.395,.74,dive)+y*.064,(tall?.55:.2)+x*.04+dive*.53,g]
   uniforms.event.value=[Math.max(1,u*(.22*ramp(.47,1.04,stage)+plunge*(.71+.08*ramp(2,3,stage))+exit*1.55)),inside,0,bh]
   // Pass a cooler companion as the remnant grows behind it.
   uniforms.flyby.value=[w*(.116+.25*approach+.65*approach**3),-h*(.12+.2*approach),u*(.032+.16*approach+.14*approach**2),companion]
   const wave=stage<5.3?nova:echo
   const radius=stage<5.3?.05+nova*.99:.12+echo*.91
   const fade=1-.999*ramp(4.74,5.3,stage)*(1-ramp(5.3,5.97,stage))
   uniforms.burst.value=[u*radius,wave,0,gas*fade]
   uniforms.sun.value=[rim*(.09+.51*arrival+.4*cover),mix(4.,.055,cover),0,host]
   uniforms.density.value=Math.min(1.45,Math.max(.76,ratio))
   uniforms.travel.value=dive*.68+plunge*.75+stage*.038+exit*.9+nova*.47+arrival*.58+cover*.13
   uniforms.rush.value=speed
   layers[0].visible=g>.001
   layers[2].visible=gas>.001
   for(const l of layers)l.geometry.setDrawRange(0,Math.floor(l.geometry.attributes.position.count*(tall?.55:1)))
   renderer.render(scene,camera)
 }
}
