var Cosmos=(()=>{var M=Object.defineProperty;var re=Object.getOwnPropertyDescriptor;var se=Object.getOwnPropertyNames;var le=Object.prototype.hasOwnProperty;var ce=(e,t)=>{for(var l in t)M(e,l,{get:t[l],enumerable:!0})},pe=(e,t,l,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of se(t))!le.call(e,i)&&i!==l&&M(e,i,{get:()=>t[i],enumerable:!(r=re(t,i))||r.enumerable});return e};var fe=e=>pe(M({},"__esModule",{value:!0}),e);var Te={};ce(Te,{createSpace:()=>ze});function ve(){let l=new Float32Array(655360),r=2*Math.PI/319;for(let i=0;i<2048;i++){let u=10*(i+.5)/2048,v=0,s=r/u;for(let o=1;o<320&&(l[i*320+o]=Math.min(4,Math.max(0,s)),!(s<=0));o++){let z=2*s-v+r*r*(s*s/Math.sqrt(3)-s);v=s,s=Math.min(4,z)}}return{width:320,height:2048,paths:l}}var de=`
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
`,ue=`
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
`,me=`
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
`,he=`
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
`,xe=`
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
`,be=de+me+ue+he+xe+`
 void main(){
   vec2 p=uvScreen*size-focus;
   // Skip the eight background texture reads hidden by the central shadow.
   if(event.w==1.&&event.y>.999&&length(p)<.90*event.x){
     gl_FragColor=vec4(vec3((hash(gl_FragCoord.xy)-.5)*.027),1.);
     return;
   }
   vec3 field=background(p/unit);
   vec3 col=field;
   if(spiral.w>0.)col+=milkyWay(p/spiral.x)*spiral.w;
   if(event.w>0.)col=mix(col,blackHole(p/event.x,field,event.y),event.w);
   if(giant.y>0.)col=mix(col,supergiant(p/giant.x,col),giant.y);
   if(giant.w>0.)col+=breakout(p);
   if(burst.w>0.)col+=supernova(p/burst.x,burst.y)*burst.w;
   if(sun.w>0.)col=mix(col,transit(p/sun.x,field),sun.w);
   col+=(hash(gl_FragCoord.xy)-.5)*.027;
   gl_FragColor=vec4(col,1.);
 }`,we=`
varying vec2 uvScreen;
void main(){
 uvScreen=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(uvScreen*2.-1.,0.,1.);
}
`,C=[`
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
 `,`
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
 `,`
 float a=position.x*6.283185;
 float z=position.y*2.-1.;
 float r=sqrt(1.-z*z)*(.75+.46*position.z+burst.y*(.76*position.z-.26));
 a+=burst.y*.12*z;
 xy=vec2(cos(a),sin(a))*r*burst.x/(1.+.21*z);
 tint=mix(vec3(.36,.7,1.),vec3(1.,.42,.23),position.x);
 tint*=burst.w*(.09+.97*pow(light,7.));
 diameter=1.8+2.8*pow(light,5.);
 tail=(rush+1.7*giant.w)*length(xy)*.045;
 `];function ye(e){return`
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
 `+C[e]+`
 float len=length(xy);
 axis=len>.0?normalize(vec2(xy.x,-xy.y)):vec2(1.,0.);
 core=diameter*density;
 tail=min(tail,32.*density);
 extension=tail;
 glare=flare;
 gl_Position=vec4(2.*(xy+focus)/size-1.,0.,1.);
 gl_PointSize=ceil(core*(1.+flare*8.)+tail);
 if(max(tint.r,tint.b)<.007)gl_Position.x=3.;
 }`}var ge=`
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
 }`;function L(e,t,l){let r=e.createProgram();function i(u,v,s){let o=e.createShader(u);e.shaderSource(o,`#version 300 es
precision highp float;
`+s+`
`+v),e.compileShader(o),e.attachShader(r,o),e.deleteShader(o)}return i(e.VERTEX_SHADER,t,"#define varying out"),i(e.FRAGMENT_SHADER,l,`#define varying in
#define texture2D texture
out vec4 pixel;
#define gl_FragColor pixel`),e.linkProgram(r),r}function X(e,t,l){if(!e.getProgramParameter(t,e.LINK_STATUS))throw Error(e.getAttachedShaders(t).map(i=>e.getShaderInfoLog(i)).join(" ")||e.getProgramInfoLog(t));e.useProgram(t);let r=[];for(let i=0,u=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);i<u;i++){let{name:v,type:s}=e.getActiveUniform(t,i),o=e.getUniformLocation(t,v);if(s===e.SAMPLER_2D){e.uniform1i(o,v==="paths"?1:0);continue}let z=s===e.FLOAT?e.uniform1f:s===e.FLOAT_VEC2?e.uniform2fv:e.uniform4fv;r.push(()=>z.call(e,o,l[v]))}return()=>{e.useProgram(t);for(let i of r)i()}}function N(e,t,l,r,i,u,v){e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,e.createTexture()),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR);let s=t===0?e.REPEAT:e.CLAMP_TO_EDGE;e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,s),e.texImage2D(e.TEXTURE_2D,0,l,r,i,0,e.RED,u,v)}var g=(e,t,l)=>e+(t-e)*l;function n(e,t,l){let r=Math.max(0,Math.min(1,(l-e)/(t-e)));return r*r*(3-2*r)}function ze(e,t){let l=L(t,we,be),r=C.map((m,a)=>L(t,ye(a),ge)),i=418,u=()=>(i=i*16807%2147483647)/2147483647,v=new Uint8Array(512*512);for(let m=0;m<v.length;m++)v[m]=u()*256;N(t,0,t.R8,512,512,t.UNSIGNED_BYTE,v);let s=ve();N(t,1,t.R16F,s.width,s.height,t.FLOAT,s.paths);let o={},z=X(t,l,o),k=[88e3,6500,18e3].map((m,a)=>{let c=new Float32Array(m*3);for(let h=0;h<c.length;h++)c[h]=u();let p=t.createVertexArray();t.bindVertexArray(p),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,c,t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,3,t.FLOAT,!1,0,0);let T=X(t,r[a],o);return h=>{T(),t.bindVertexArray(p),t.drawArrays(t.POINTS,0,h?Math.floor(m*.55):m)}});return t.blendFunc(t.SRC_ALPHA,t.ONE),function(a,c,p,T,h,V,B=0,O=1){c!==e.width&&(e.width=c),p!==e.height&&(e.height=p),t.viewport(0,0,c,p);let b=Math.min(c,p),f=c/p<.96,w=n(0,.9,a),I=n(1.04,2.28,a),A=n(2.85,3.78,a),G=n(3.37,4.02,a),D=n(4.055,4.145,a),F=n(4.12,4.17,a),_=Math.max(0,a-4.135),R=1-Math.exp(-_*2.4),y=n(6.55,7.34,a),d=n(7.24,8.1,a),x=n(7.95,8.91,a),H=n(1.31,2,a),W=Math.min(c*.27,p*.39),j=1-n(.46,.92,a),Y=n(.46,.82,a)*(1-A),U=F*(1-n(4.89,6.6,a)),E=n(6.77,7.14,a),P=Math.min(f?c*.42:c*.31,p*.35),K=(f?-.18:-.32)*n(4.56,5.92,a)*(1-E),J=(f?.58:.61)*(1-w)+.5*w;o.focus=[c*(.5+K)+T*b*.019*(1-x),p*(1-J)+b*(h*.016*(1-x)-x*.026)],o.size=[c,p],o.unit=b,o.view=[T,h],o.time=V,o.stage=a,o.spiral=[W*Math.exp(w*2.95),g(f?.52:.395,.74,w)+h*.064,(f?.55:.2)+T*.04+w*.53,j],o.event=[Math.max(1,b*(.22*n(.47,1.04,a)+I*(.71+.08*n(2,3,a))+A*1.55)),H,0,Y];let Q=n(4.115,4.16,a)*(1-n(4.16,4.33,a)),Z=b*(.016+G*(f?.36:.29))*(1-.56*D);o.giant=[Z,n(3.29,3.65,a)*(1-F),D,Q];let $=.1+.91*R+.16*_;o.burst=[b*$,R,.09+_*3.6,U];let S=g(.81,.395,n(7.43,8.1,a))+.105*x,q=g(f?.265:.285,.5,n(7.69,8.14,a)),ee=P*(.085+.105*y+.41*d+.4*x),te=g(b*(.025+y*.048+d*.061),P*1.066,x),oe=.39-(f?.33:.27)*d-(f?1.45:1.16)*d**3,ae=Math.min(b,p*(f?.68:.94))*((f?.16:.115)+y*(f?.29:.21)+d*.41+d**3*.29),ie=g(.37+.16*y+.28*d,.5+.055*P/c,x),ne=g(.47+.045*y+.01*d+(f?.082:.116)*Math.sin(Math.PI*d),.5032,x);o.focus[0]+=E*(S-.5)*c,o.focus[1]+=E*(.5-q)*p,o.jovian=[(oe-S)*c,(q-.55-.25*d)*p,ae,1-n(7.96,8.12,a)],o.moon=[(ie-S)*c,(q-ne)*p,te,n(7.55,8.82,a)],o.sun=[ee,0,d,E],o.density=Math.min(1.45,Math.max(.76,O)),o.travel=w*.68+I*.75+a*.038+A*.9+R*.47+y*.36+d*.64+x*.13,o.rush=B,t.disable(t.BLEND),z(),t.bindVertexArray(null),t.drawArrays(t.TRIANGLES,0,3),t.enable(t.BLEND),j>.001&&k[0](f),k[1](f),U>.001&&k[2](f)}}return fe(Te);})();
