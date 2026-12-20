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

const common=`
uniform float time, radius;
uniform vec2 size, center, view;
uniform sampler2D grain;
varying vec2 uvScreen;
const float PI=3.14159265;
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float noise(vec2 p){return texture2D(grain,p/512.).r;}
float clouds(vec2 p){
  return .5*noise(p)+.27*noise(p*2.43)+.15*noise(p*5.31)+.08*noise(p*12.7);
}
float hash(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float stars(vec2 p,float z){
 vec2 f=p*z+view*10./z;
 vec2 cell=floor(f);
 float seed=hash(cell);
 if(seed<.69)return 0.;
 vec2 v=(fract(f)-.16-.68*vec2(hash(cell+15.),hash(cell+24.)))*radius/z;
 float a=length(v);
 float bright=pow(seed,35.);
 float dotLight=exp(-a*a/(.42+bright*.58));
 float flare= .14*exp(-a*.28)+.35*exp(-min(abs(v.x),abs(v.y))*2.-a*.16);
 return (dotLight*(.21+bright*.76)+flare*pow(bright,7.))*(.8+.2*sin(seed*342.+time*.7));
}
vec3 heat(float l){
 return vec3(1.-exp(-l*1.6),1.-exp(-l*.435-l*l*.031),1.-exp(-l*.195-l*l*.034));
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
vec3 objectColor(vec2 point,vec3 field){
 vec2 p=turn(-.32+view.x*.15)*point;
 float b=max(.001,length(p));
 float tilt=clamp(.088+view.y*.10+.009*sin(time*.14),.028,.3);
 float phi=atan(tilt*b,-p.y);
 float theta=atan(-cos(phi),p.x*sin(phi)/b)+view.x;
 float direct=disk(p,b,phi,theta);
 float echo=b>.99&&b<3.?disk(p,b,phi+PI,theta+PI):0.;
 float edge=abs(b-1.);
 float ring=(.14*exp(-edge*10.)+.75*exp(-edge*55.)+2.8*exp(-edge*260.));
 float glow=exp(-abs(p.y)*3.5-b*.49)*.76+exp(-edge*2.8)*.21;
 float gas=clouds(vec2(p.x*1.5+time*.04,p.y*7.));
 float across=exp(-abs(p.y+.22)*9.-b*.33);
 float light=direct*2.05+echo*.91+ring*(1.-.39*p.x)+glow*gas*.65+across*.9;
 float mask=smoothstep(.91,1.02,b);
 vec3 color=heat(light)*vec3(1.,.96,.96);
 return field*mask+color*(.12+.88*max(mask,smoothstep(.005,.26,direct)))+
   vec3(.9,.46,.21)*across*.21;
}
`
const eclipse=`
vec3 objectColor(vec2 p,vec3 field){
 float r=length(p);
 vec2 d=p/max(.001,r);
 vec2 offset=vec2(.045+view.x*.42,.065+view.y*.21);
 float moon=length(p-offset)-1.25;
 float edge=abs(r-1.19);
 vec2 q=d*17.+time*.08;
 float plume=clouds(q+clouds(p*6.-time*.13)*1.4);
 float filaments=clouds(q*5.+plume*4.+r*1.7);
 float fire=pow(1.23*plume+filaments*.55,3.);
 float corona=exp(-edge*2.8)*fire*.87+exp(-edge*14.)*fire*3.;
 float flash=length(d+normalize(offset+.0001));
 float light=exp(-flash*6.-edge*12.)*9.;
 vec3 color=field+heat(corona+light+6.*(1.-smoothstep(1.18,1.2,r)))*vec3(1.,.88,.68);
 if(moon<0.){
   vec3 normal=normalize(vec3(p-offset,sqrt(max(0.,1.5625-dot(p-offset,p-offset)))));
   vec2 uv=normal.xy/(normal.z+.8);
   float surface=clouds(uv*12.+view*.16)+.3*noise(uv*87.);
   color=vec3(.044,.035,.032)*surface*(.25+pow(1.-normal.z,2.)*4.);
 }
 return color+heat((.25+light)*exp(-abs(moon)*27.)+.10*light);
}
`
const galaxy=`
vec3 objectColor(vec2 p,vec3 field){
 vec2 v=turn(-.39+view.x*.44)*p;
 v.y/=clamp(.60+view.y*.4,.24,.92);
 float r=length(v);
 vec2 q=turn(-time*.06-3.6*log(1.+r))*v;
 float arm=exp(-abs(q.y)*3.);
 float density=clouds(q*8.)+.37*clouds(q*35.);
 float gas=pow(density,3.)*(.21+.98*arm)*exp(-r*.75);
 return field+vec3(.38,.46,1.)*gas*1.8+vec3(.97,.63,.84)*exp(-r*2.8)+vec3(1.,.89,.6)*exp(-r*9.);
}
`
const vertexShader=`
varying vec2 uvScreen;
void main(){uvScreen=uv;gl_Position=vec4(position.xy,0.,1.);}
`
function fragment(i){
 return common+[horizon,eclipse,galaxy][i]+`
 void main(){
   vec2 p=(uvScreen*size-center)/radius;
   float d=length(p);
   vec2 lens=p`+(i===0?'*(1.-.58/max(1.,d*d))':'')+`;
   float star=stars(lens,6.)+stars(lens,14.)*.64+stars(lens,22.)*.45;
   float haze=clouds(p*2.3+view*.15);
   vec3 field=vec3(.021,.022,.026)+star*vec3(1.,.94,.86)+vec3(.054,.036,.028)*haze*haze;
   vec3 col=objectColor(p,field);
   col+=(hash(gl_FragCoord.xy)-.5)*.034;
   gl_FragColor=vec4(col,1.);
 }`
}
function spiral(uniforms){
 const buffer=new BufferGeometry(), count=innerWidth<760?33000:88000
 const coords=new Float32Array(count*3)
 for(let i=0;i<coords.length;i++)coords[i]=Math.random()
 buffer.setAttribute('position',new Float32BufferAttribute(coords,3))
 const material=new ShaderMaterial({uniforms,transparent:true,depthTest:false,depthWrite:false,blending:AdditiveBlending,
 vertexShader:`
 uniform float time,radius;
 uniform vec2 view,center,size;
 varying vec3 tint;
 void main(){
 float r=position.x*3.28;
 float a=3.6*log(1.+r)+time*.06+step(.5,position.y)*3.14159;
 a+=(fract(position.y*2.)-.5)*(.5+pow(position.z,4.)*5.);
 float tilt=clamp(.60+view.y*.4,.24,.92);
 float z=sin(a)*r*sqrt(1.-tilt*tilt);
 vec2 xy=vec2(cos(a)*r,sin(a)*r*tilt+sin(position.z*68.)*.09);
 float rot=.39-view.x*.44;
 xy=mat2(cos(rot),sin(rot),-sin(rot),cos(rot))*xy;
 float light=fract(position.z*201.);
 tint=mix(vec3(.34,.47,1.),vec3(1.,.74,.53),position.y)*(.06+pow(light,6.)*.85)*(1.-smoothstep(1.,3.28,r));
 gl_Position=vec4(2.*(xy*radius+center)/size-1.,0.,1.);
 gl_PointSize=1.35+pow(light,9.)*2.4+z*.2;
 }`,
 fragmentShader:`varying vec3 tint;void main(){vec2 p=gl_PointCoord-.5;gl_FragColor=vec4(tint,exp(-dot(p,p)*17.));}`})
 const points=new Points(buffer,material)
 points.frustumCulled=false
 return points
}

export function createSpace(canvas,context){
 const renderer=new WebGLRenderer({canvas,context,alpha:false,antialias:false})
 renderer.debug.onShaderError=(_,program,v,f)=>{throw Error(context.getShaderInfoLog(f)||context.getShaderInfoLog(v))}
 const scene=new Scene(),camera=new OrthographicCamera(-1,1,1,-1,0,2)
 const bytes=new Uint8Array(512*512)
 for(let i=0;i<bytes.length;i++)bytes[i]=Math.random()*256
 const grain=new DataTexture(bytes,512,512,RedFormat)
 grain.wrapS=grain.wrapT=RepeatWrapping
 grain.minFilter=grain.magFilter=LinearFilter
 grain.needsUpdate=true
 const uniforms={grain:{value:grain},paths:{value:null},size:{value:[1,1]},center:{value:[0,0]},radius:{value:1},view:{value:[0,0]},time:{value:0}}
 const materials=[],quad=new Mesh(new PlaneGeometry(2,2),null)
 quad.frustumCulled=false
 scene.add(quad)
 let galaxyPoints
 return function draw(i,w,h,cx,cy,r,x,y,t){
   if(i===0&&!uniforms.paths.value)uniforms.paths.value=orbits()
   if(i===2&&!galaxyPoints){galaxyPoints=spiral(uniforms);scene.add(galaxyPoints)}
   if(galaxyPoints)galaxyPoints.visible=i===2
   quad.material=materials[i]??=new ShaderMaterial({uniforms,vertexShader,fragmentShader:fragment(i),depthTest:false})
   if(w!==canvas.width||h!==canvas.height)renderer.setSize(w,h,false)
   uniforms.size.value=[w,h];uniforms.center.value=[cx,h-cy];uniforms.radius.value=r
   uniforms.view.value=[x,y];uniforms.time.value=t
   renderer.render(scene,camera)
 }
}
