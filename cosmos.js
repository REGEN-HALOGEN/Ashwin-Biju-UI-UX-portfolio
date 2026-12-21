// Integrate light paths once. Each row is the inverse distance along a ray,
// parameterised by angle around the hole. Units are shadow radii.
function orbits() {
  const width=320, height=2048, paths=new Float32Array(width*height)
  const h=2*Math.PI/(width-1)
  for(let y=0;y<height;y++) {
    const b=10*(y+.5)/height
    let prev=0,u=h/b
    for(let x=1;x<width;x++) {
      paths[y*width+x]=Math.min(4,Math.max(0,u))
      if(u<=0) break
      const next=2*u-prev+h*h*(u*u/Math.sqrt(3)-u)
      prev=u
      u=Math.min(4,next)
    }
  }
  return {width,height,paths}
}

// The camera follows a continuous path in section units. All passes share the
// same origin, so the outgoing nucleus stays aligned with the next light source.
const common=`
uniform float time, stage, unit, travel, rush;
uniform vec2 size, view, focus;
uniform vec4 spiral, event, burst, sun, giant, jovian, moon;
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
// A convective photosphere contracts before the shock breaks through it.
vec3 supergiant(vec2 p,vec3 field){
 float r=length(p);
 if(r>2.8)return field;
 vec2 dir=p/max(.0001,r);
 float age=giant.z;
 float limb=r-1.;
 float drift=time*.054;
 float arc=clouds(dir*7.+drift);
 float plume=dust(dir*28.+arc*5.+r*3.-drift);
 float edge=limb-.055*(plume-.47);
 float strands=clouds(dir*116.+plume*6.+r*13.);
 float wind=pow(max(0.,arc+plume+strands-.84),4.);
 float outer=exp(-max(0.,edge)*10.)*(.38+wind*4.);
 vec3 halo=vec3(1.,.16,.039)*(.28*exp(-abs(edge)*2.9)+.5*outer);
 halo+=heat(outer*exp(-abs(edge)*11.)*2.);
 if(edge>.012)return field+halo;
 float z=sqrt(max(.0,1.-dot(p,p)));
 vec2 uv=p/(.64+z)+vec2(.15*drift,.0);
 float warp=dust(uv*5.+drift);
 float granules=dust(uv*17.+warp*4.-drift);
 vec2 q=uv*38.+vec2(granules,warp)*6.;
 float detail=clouds(q*4.6+3.*clouds(q+drift));
 float convection=pow(max(0.,.88*granules+.76*warp+.54*detail-.48),2.4);
 float lum=(.44+convection*4.8)*(.45+.72*z)+.3*detail;
 vec3 body=heat(lum)*vec3(1.,.71,.4);
 body+=vec3(.92,.57,.16)*pow(abs(granules+detail-.95),2.)+halo*.18;
 body=mix(body,vec3(1.,.91,.66),age*(.55+.45*z));
 return mix(body,field+halo,smoothstep(-.012,.012,edge));
}

// The bright front outruns the ejected material and dissipates into the remnant.
vec3 breakout(vec2 p){
 float r=length(p)/unit;
 float front=burst.z;
 float shock=abs(r-front);
 float pulse=exp(-r*3.)*(1.+2.6*exp(-r*10.));
 float ray=exp(-abs(p.y/unit)*176.-abs(p.x/unit)*1.8);
 return (vec3(1.,.76,.54)*pulse+vec3(.7,.86,1.)*(ray+exp(-shock*110.)*.95))*giant.w;
}

vec3 supernova(vec2 p,float age){
 float r=max(.001,length(p));
 vec2 dir=p/r;
 vec2 gas=dir*(1.5+r*.9+age*.19)+vec2(.017,-.022)*time;
 float a=dust(gas*2.);
 float b=dust(p*5.+dir*2.+a*2.1);
 float filaments=dust(gas*17.+a*5.+b*3.);
 float front=r+(.23+.38*age)*(a-.52)+(.22+.55*age)*(b-.52)+.13*(filaments-.5);
 float width=abs(front-.92);
 float shell=exp(-width*(12.-age*6.))*(.25+pow(max(0.,filaments+b-.36),3.)*3.);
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
// The star lights both bodies. Sample bands in rotated spherical coordinates
// so wind, the large anticyclone and smaller eddies wrap around the limb.
vec3 gasGiant(vec2 point,vec3 field){
 vec2 p=turn(.29)*(point-jovian.xy)/jovian.z;
 p.y*=1.065;
 float r=length(p);
 if(r>1.19)return field;
 vec3 n=vec3(p,sqrt(max(.0,1.-r*r)));
 vec2 towards=turn(.29)*normalize(-jovian.xy);
 vec3 l=normalize(vec3(towards,.31-.58*sun.z));
 float side=max(0.,dot(n,l));
 vec3 haze=vec3(.46,.7,1.)*(.12+.88*side)*exp(-abs(r-1.)*72.);
 haze+=vec3(1.,.72,.47)*pow(side,5.)*exp(-abs(r-1.)*20.)*.52;
 if(r>=1.)return field+haze;
 vec2 uv=vec2(atan(n.x,n.z),asin(n.y));
 float spin=.06*sin(.2*time)+.36*sun.z;
 uv.x-=spin;
 vec2 d=(uv-vec2(.29,-.23))*vec2(3.9,7.);
 float a=length(d);
 float vortex=exp(-a*a*.8);
 vec2 swirl=turn(vortex*4.5)*d;
 uv+=(swirl-d)/vec2(3.9,7.);
 float wind=.03*time;
 float turbulence=dust(uv*vec2(7.,21.)+vec2(.6*wind,0.));
 float jet=sin(34.*uv.y+.9*turbulence);
 float fine=clouds(uv*vec2(36.,85.)+turbulence*3.+vec2(jet*wind,0.));
 float eddies=clouds(uv*vec2(12.,36.)+vec2(turbulence,fine)*1.7);
 float lat=uv.y+.052*(turbulence-.5)+.014*(fine-.5)+.04*(eddies-.5);
 float flow=clouds(vec2(uv.x*.75+wind*jet,lat*104.));
 float thread=noise(vec2(3.*uv.x,lat*420.));
 float belts=cos(32.*lat+1.7*sin(11.*lat))*.27+.13*sin(77.*lat)+.6*flow+.29*fine;
 vec3 cream=vec3(1.,.85,.65);
 vec3 rust=mix(vec3(.215,.091,.068),vec3(.88,.47,.23),flow);
 vec3 albedo=mix(rust,cream,smoothstep(.22,.61,belts));
 albedo=mix(albedo,vec3(.32,.48,.58),smoothstep(.68,.93,belts)*.67);
 albedo=mix(albedo,vec3(.98,.37,.13)*(.73+fine*.49),1.-smoothstep(.5,1.,a+.22*flow));
 albedo*=.4+.46*flow+.34*fine+.21*thread;
 float diffuse=pow(side,.66);
 vec3 color=albedo*(vec3(1.2,1.1,1.)*diffuse+.032);
 color+=vec3(.21,.32,.46)*pow(1.-n.z,3.)*(.08+side);
 return mix(color,field,smoothstep(.997,1.,r))+haze;
}

// The satellite has its own world-to-screen position and apparent radius.
// Its illuminated crescent narrows continuously on the approach to totality.
vec3 satellite(vec2 point,vec3 field){
 vec2 p=(point-moon.xy)/moon.z;
 float r=length(p);
 if(r>1.1)return field;
 float alignment=moon.w;
 vec2 toward=normalize(-moon.xy);
 float lowSun=max(0.,dot(toward,p));
 float rim=exp(-abs(r-1.)*74.);
 vec3 glow=vec3(.98,.72,.49)*rim*(.045+.6*lowSun)*(1.-alignment);
 if(r>=1.)return field+glow;
 vec3 n=vec3(p,sqrt(max(.0,1.-r*r)));
 vec2 uv=p/(n.z+.86)+view*.031+vec2(.1*sun.z,0.);
 float rock=dust(uv*11.);
 float crags=clouds(uv*84.+3.*rock);
 float regolith=.23+rock*.86+.4*crags;
 vec3 light=normalize(vec3(toward*(1.-alignment),-.4-alignment));
 float face=max(0.,dot(n,light)+(.17*crags-.085)*(1.-alignment));
 vec3 color=vec3(.83,.78,.71)*regolith*pow(face,.69);
 float bounce=max(0.,dot(n,vec3(-.9,-.33,.2)));
 color+=vec3(.57,.29,.17)*bounce*regolith*.29*(1.-sun.z);
 color+=vec3(.033,.036,.054)*regolith*(.5+pow(1.-n.z,2.)*3.);
 return mix(color,field,smoothstep(.996,1.,r))+glow;
}

vec3 transit(vec2 p, vec3 field){
 float r=max(.0001,length(p));
 vec2 d=p/r;
 float edge=abs(r-1.);
 vec2 offset=moon.xy/sun.x;
 float limb=(length(p-offset)*sun.x/moon.z-1.)*1.066;
 // Keep the atmospheric edge light, even over an opaque moon.
 float flash=length(d+normalize(offset));
 float light=exp(-flash*6.-edge*12.)*10.*moon.w;
 float atmosphere=exp(-abs(limb)*37.);
 vec3 rim=heat((.25+light)*atmosphere+.12*light)*vec3(1.,.91,.8)*moon.w;
 vec2 point=p*sun.x;
 // Avoid shading the hidden star. Keep the original calculations in
 // the partially transparent rims and throughout the crossfade.
 bool behindMoon=limb<-.005;
 vec2 planet=turn(.29)*(point-jovian.xy)/jovian.z;
 bool behindPlanet=jovian.w==1.&&length(planet*vec2(1.,1.065))<.996;
 vec3 color=field;
 if(!behindMoon&&!behindPlanet){
   vec2 q=d*18.+time*.054;
   float plume=clouds(q+clouds(p*6.-time*.07)*1.4);
   float filaments=clouds(q*5.+plume*4.+r*1.7);
   float fire=pow(1.33*plume+filaments*.55,3.);
   float corona=(exp(-edge*3.4)*.88+exp(-edge*15.)*4.)*fire;
   float star=0.;
   if(r<1.){
     float surface=dust(p*8.+.045*time)+.37*clouds(p*53.);
     star=(1.-smoothstep(.97,1.,r))*(1.35+surface*surface*6.);
   }
   color+=heat(corona+light+star)*vec3(1.,.92,.74);
 }
 if(!behindMoon&&jovian.w>0.)color=mix(color,gasGiant(point,color),jovian.w);
 return satellite(point,color)+rim;
}
`


const fragmentShader=common+galaxy+horizon+remnant+eclipse+`
 void main(){
   vec2 p=uvScreen*size-focus;
   // Skip the eight background texture reads hidden by the central shadow.
   if(event.w==1.&&event.y>.999&&length(p)<.90*event.x){
     gl_FragColor=vec4(vec3((hash(gl_FragCoord.xy)-.5)*.027),1.);
     return;
   }
   vec3 field=background(p/unit);
   vec3 col=field;
   if(spiral.w>0.&&event.w<1.)col+=milkyWay(p/spiral.x)*spiral.w;
   if(event.w>0.)col=mix(col,blackHole(p/event.x,field,event.y),event.w);
   if(giant.y>0.)col=mix(col,supergiant(p/giant.x,col),giant.y);
   if(giant.w>0.)col+=breakout(p);
   if(burst.w>0.)col+=supernova(p/burst.x,burst.y)*burst.w;
   if(sun.w>0.)col=mix(col,transit(p/sun.x,field),sun.w);
   col+=(hash(gl_FragCoord.xy)-.5)*.027;
   gl_FragColor=vec4(col,1.);
 }`

const vertexShader=`
varying vec2 uvScreen;
void main(){
 uvScreen=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(uvScreen*2.-1.,0.,1.);
}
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
 if(giant.y>0.)tint*=1.-(1.-smoothstep(.99,1.1,dist/giant.x))*giant.y;
 if(sun.w>0.){
   float b=length(xy-moon.xy)/moon.z;
   vec2 rel=turn(.29)*(xy-jovian.xy)/jovian.z;
   rel.y*=1.065;
   tint*=1.-(1.-smoothstep(.99,1.05,length(rel)))*jovian.w*sun.w;
   tint*=1.-(1.-smoothstep(.998,1.06,b))*sun.w;
   tint*=1.-(1.-smoothstep(1.,1.12,dist/sun.x))*sun.w;
 }
 `,
 `
 float a=position.x*6.283185;
 float z=position.y*2.-1.;
 float r=sqrt(1.-z*z)*(.75+.46*position.z+burst.y*(.76*position.z-.26));
 a+=burst.y*.12*z;
 xy=vec2(cos(a),sin(a))*r*burst.x/(1.+.21*z);
 tint=mix(vec3(.36,.7,1.),vec3(1.,.42,.23),position.x);
 tint*=burst.w*(.09+.97*pow(light,7.));
 diameter=1.8+2.8*pow(light,5.);
 tail=(rush+1.7*giant.w)*length(xy)*.045;
 `
]
function particleVertex(kind){
 return `
 layout(location=0) in vec3 position;
 uniform float time, stage, unit, travel, rush, density;
 uniform vec2 view,focus,size;
 uniform vec4 spiral, event, burst, sun, giant, jovian, moon;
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
 }`
}
const particleFragment=`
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
 }`

// All four passes use the same uniforms. Link the programs once and cache
// locations, vertex buffers and texture bindings for this canvas.
function program(gl,vertex,fragment){
 const handle=gl.createProgram()
 function attach(type,source,preamble){
   const shader=gl.createShader(type)
   gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+preamble+'\n'+source)
   gl.compileShader(shader)
   gl.attachShader(handle,shader)
   gl.deleteShader(shader)
 }
 attach(gl.VERTEX_SHADER,vertex,'#define varying out')
 attach(gl.FRAGMENT_SHADER,fragment,'#define varying in\n#define texture2D texture\nout vec4 pixel;\n#define gl_FragColor pixel')
 gl.linkProgram(handle)
 return handle
}

function bindPass(gl,handle,uniforms){
 if(!gl.getProgramParameter(handle,gl.LINK_STATUS)){
   throw Error(gl.getAttachedShaders(handle).map(s=>gl.getShaderInfoLog(s)).join(' ')||gl.getProgramInfoLog(handle))
 }
 gl.useProgram(handle)
 const setters=[]
 for(let i=0,n=gl.getProgramParameter(handle,gl.ACTIVE_UNIFORMS);i<n;i++){
   const {name,type}=gl.getActiveUniform(handle,i)
   const loc=gl.getUniformLocation(handle,name)
   if(type===gl.SAMPLER_2D){gl.uniform1i(loc,name==='paths'?1:0);continue}
   const set=type===gl.FLOAT?gl.uniform1f:type===gl.FLOAT_VEC2?gl.uniform2fv:gl.uniform4fv
   setters.push(()=>set.call(gl,loc,uniforms[name]))
 }
 return ()=>{
   gl.useProgram(handle)
   for(const set of setters)set()
 }
}

function texture(gl,slot,format,width,height,type,data){
 gl.activeTexture(gl.TEXTURE0+slot)
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 const wrap=slot===0?gl.REPEAT:gl.CLAMP_TO_EDGE
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap)
 gl.texImage2D(gl.TEXTURE_2D,0,format,width,height,0,gl.RED,type,data)
}

const mix=(a,b,t)=>a+(b-a)*t
function ramp(a,b,x){
 const k=Math.max(0,Math.min(1,(x-a)/(b-a)))
 return k*k*(3-2*k)
}

export function createSpace(canvas,gl){
 const surface=program(gl,vertexShader,fragmentShader)
 const stars=positions.map((_,i)=>program(gl,particleVertex(i),particleFragment))
 let seed=418
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 const bytes=new Uint8Array(512*512)
 for(let i=0;i<bytes.length;i++)bytes[i]=rand()*256
 texture(gl,0,gl.R8,512,512,gl.UNSIGNED_BYTE,bytes)
 const table=orbits()
 texture(gl,1,gl.R16F,table.width,table.height,gl.FLOAT,table.paths)
 const uniforms={}
 const background=bindPass(gl,surface,uniforms)
 const layers=[88000,6500,18000].map((count,i)=>{
   const coords=new Float32Array(count*3)
   for(let j=0;j<coords.length;j++)coords[j]=rand()
   const vao=gl.createVertexArray()
   gl.bindVertexArray(vao)
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
   gl.bufferData(gl.ARRAY_BUFFER,coords,gl.STATIC_DRAW)
   gl.enableVertexAttribArray(0)
   gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0)
   const bind=bindPass(gl,stars[i],uniforms)
   return tall=>{
     bind()
     gl.bindVertexArray(vao)
     gl.drawArrays(gl.POINTS,0,tall?Math.floor(count*.55):count)
   }
 })
 // Only the procedural surface needs to scale. Keep the canvas, camera
 // coordinates and fine star particles at their original resolution.
 let target,color,targetWidth,targetHeight
 function drawSurface(w,h,scale){
   const sw=Math.max(1,Math.round(w*scale)),sh=Math.max(1,Math.round(h*scale))
   if(scale<1){
     if(!target){
       target=gl.createFramebuffer()
       color=gl.createRenderbuffer()
       if(!target||!color)throw Error('Could not allocate the scene buffer')
     }
     gl.bindFramebuffer(gl.FRAMEBUFFER,target)
     if(sw!==targetWidth||sh!==targetHeight){
       gl.bindRenderbuffer(gl.RENDERBUFFER,color)
       gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA8,sw,sh)
       gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,color)
       if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete scene buffer')
       targetWidth=sw
       targetHeight=sh
     }
   }
   gl.viewport(0,0,sw,sh)
   gl.disable(gl.BLEND)
   background()
   gl.bindVertexArray(null)
   gl.drawArrays(gl.TRIANGLES,0,3)
   if(scale<1){
     gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null)
     gl.blitFramebuffer(0,0,sw,sh,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.LINEAR)
     gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null)
     gl.viewport(0,0,w,h)
   }
 }
 gl.blendFunc(gl.SRC_ALPHA,gl.ONE)
 return function draw(stage,w,h,x,y,t,speed=0,ratio=1,scale=1){
   if(w!==canvas.width)canvas.width=w
   if(h!==canvas.height)canvas.height=h
   const u=Math.min(w,h)
   const tall=w/h<.96
   const dive=ramp(0,.9,stage)
   const plunge=ramp(1.04,2.28,stage)
   const exit=ramp(2.85,3.78,stage)
   const approach=ramp(3.37,4.02,stage)
   const collapse=ramp(4.055,4.145,stage)
   const ignition=ramp(4.12,4.17,stage)
   const elapsed=Math.max(0,stage-4.135)
   const nova=1-Math.exp(-elapsed*2.4)
   const arrival=ramp(6.55,7.34,stage)
   const pass=ramp(7.24,8.10,stage)
   const cover=ramp(7.95,8.91,stage)
   const inside=ramp(1.31,2,stage)
   const disk=Math.min(w*.27,h*.39)
   const g=1-ramp(.46,.92,stage)
   const bh=ramp(.46,.82,stage)*(1-exit)
   const gas=ignition*(1-ramp(4.89,6.6,stage))
   const host=ramp(6.77,7.14,stage)
   const rim=Math.min(tall?w*.42:w*.31,h*.35)
   const offsetX=(tall?-.18:-.32)*ramp(4.56,5.92,stage)*(1-host)
   const offsetY=(tall?.58:.61)*(1-dive)+.5*dive
   uniforms.focus=[w*(.5+offsetX)+x*u*.019*(1-cover),h*(1-offsetY)+u*(y*.016*(1-cover)-cover*.026)]
   uniforms.size=[w,h];uniforms.unit=u
   uniforms.view=[x,y];uniforms.time=t
   uniforms.stage=stage
   uniforms.spiral=[disk*Math.exp(dive*2.95),mix(tall?.52:.395,.74,dive)+y*.064,(tall?.55:.2)+x*.04+dive*.53,g]
   uniforms.event=[Math.max(1,u*(.22*ramp(.47,1.04,stage)+plunge*(.71+.08*ramp(2,3,stage))+exit*1.55)),inside,0,bh]
   // Star, shock and debris all originate at the same point. Only the
   // atmosphere evolves with clock time. Scrubbing controls the whole blast.
   const pulse=ramp(4.115,4.16,stage)*(1-ramp(4.16,4.33,stage))
   const photosphere=u*(.016+approach*(tall?.36:.29))*(1-.56*collapse)
   uniforms.giant=[photosphere,ramp(3.29,3.65,stage)*(1-ignition),collapse,pulse]
   const shell=.1+.91*nova+.16*elapsed
   uniforms.burst=[u*shell,nova,.09+elapsed*3.6,gas]

   // Pan past the near side of the gas giant. Keep the same moon visible
   // from its first crossing of the cloud bands until it covers the star.
   const sx=mix(.81,.395,ramp(7.43,8.1,stage))+.105*cover
   const sy=mix(tall?.265:.285,.5,ramp(7.69,8.14,stage))
   const sunRadius=rim*(.085+.105*arrival+.41*pass+.4*cover)
   const moonRadius=mix(u*(.025+arrival*.048+pass*.061),rim*1.066,cover)
   const planetX=.39-(tall?.33:.27)*pass-(tall?1.45:1.16)*pass**3
   const planetR=Math.min(u,h*(tall?.68:.94))*((tall?.16:.115)+arrival*(tall?.29:.21)+pass*.41+pass**3*.29)
   const mx=mix(.37+.16*arrival+.28*pass,.5+.055*rim/w,cover)
   const my=mix(.47+.045*arrival+.01*pass+(tall?.082:.116)*Math.sin(Math.PI*pass),.5032,cover)
   uniforms.focus[0]+=host*(sx-.5)*w
   uniforms.focus[1]+=host*(.5-sy)*h
   uniforms.jovian=[(planetX-sx)*w,(sy-.55-.25*pass)*h,planetR,1-ramp(7.96,8.12,stage)]
   uniforms.moon=[(mx-sx)*w,(sy-my)*h,moonRadius,ramp(7.55,8.82,stage)]
   uniforms.sun=[sunRadius,0,pass,host]
   uniforms.density=Math.min(1.45,Math.max(.76,ratio))
   uniforms.travel=dive*.68+plunge*.75+stage*.038+exit*.9+nova*.47+arrival*.36+pass*.64+cover*.13
   uniforms.rush=speed
   drawSurface(w,h,scale)
   gl.enable(gl.BLEND)
   if(g>.001)layers[0](tall)
   layers[1](tall)
   if(gas>.001)layers[2](tall)
 }
}
