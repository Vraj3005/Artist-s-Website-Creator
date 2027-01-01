import * as T from 'three'
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js'
const tau=Math.PI*2
function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map
}
function cover(c,image,x,y,w,h,focus=.4){
 const k=Math.max(w/image.width,h/image.height)
 c.drawImage(image,(image.width-w/k)/2,(image.height-h/k)*focus,w/k,h/k,x,y,w,h)
}
function noise(c,w,h,amp){
 const a=c.getImageData(0,0,w,h)
 for(let j=0;j<a.data.length;j+=4){let n=(Math.random()-.5)*amp;for(let i=0;i<3;i++)a.data[j+i]+=n}
 c.putImageData(a,0,0)
}
export async function construct(host,id,day,callback,variant=0){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
 const el=renderer.domElement;host.append(el)
 let gone=false,raf,clock,zoom=0,x=0,y=0,turn=0,running=false,update=()=>{},hit=[],images=[]
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(33,1,.1,80)
 const colors=day?[0xf4ead8,0xb6b3ab,0x30302e]:[0x363637,0x222326,0xb7b5ad]
 const mat=(color,metalness=0,roughness=.48,more={})=>new T.MeshStandardMaterial({color,metalness,roughness,...more})
 const basic=(color,more={})=>new T.MeshBasicMaterial({color,...more})
 const black=mat(0x09090b,.38,.4),silver=mat(0xccccce,.94,day?.21:.165),body=mat(colors[0],day?.26:.65,day?.36:.39),mid=mat(colors[1],.7,.38),ink=day?'#181816':'#eceae0',hi=basic(id===0?0x68ffff:0xff4c14),rubber=mat(0x181818,.12,.7)
 const grit=texture(512,512,(c,w,h)=>{c.fillStyle='#808080';c.fillRect(0,0,w,h);noise(c,w,h,125)})
 grit.colorSpace=T.NoColorSpace;grit.wrapS=grit.wrapT=T.RepeatWrapping;grit.repeat.set(3,3)
 body.bumpMap=grit;body.bumpScale=.002
 const env=texture(1024,512,(c,w,h)=>{
 let l=c.createLinearGradient(0,0,0,h)
 ;['#575659','#dad6d1','#141319','#22242b','#a39e96','#434245','#100e10'].forEach((a,i)=>l.addColorStop(i/6,a));c.fillStyle=l;c.fillRect(0,0,w,h)
 for(const [x,y,w,h] of [[35,40,130,265],[400,230,10,112],[614,40,188,128],[745,110,40,240],[817,160,12,99],[860,266,140,10],[246,165,37,260],[0,340,1024,16]]){
 c.fillStyle='#fff';c.fillRect(x,y,w,h)}
 });env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;scene.environmentIntensity=day?.86:.64
 function light(col,str,pos){const a=new T.DirectionalLight(col,str);a.position.set(...pos);scene.add(a)}
 light(day?0xfff8e9:0xe8f1ff,day?2.15:1.7,[-5,8,4]);light(0xffffff,2,[5,3,-3]);light(day?0xffeedd:0x9bc1e3,.55,[2,-4,3])
 const place=(p,o,x,y,z)=>{p.add(o);o.position.set(x,y,z);return o}
 const group=(p,x=0,y=0,z=0)=>place(p,new T.Group(),x,y,z)
 const root=group(scene)
 const mesh=(p,g,m,x,y,z)=>place(p,new T.Mesh(g,m),x,y,z)
 const box=(p,w,h,d,m,x=0,y=0,z=0,r=.04)=>mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)
 const cyl=(p,r,d,m,x,y,z,side=0)=>{let o=mesh(p,new T.CylinderGeometry(r,r,d,80),m,x,y,z);if(side)o.rotation.z=Math.PI/2;else o.rotation.x=Math.PI/2;return o}
 const plane=(p,w,h,m,x,y,z)=>mesh(p,new T.PlaneGeometry(w,h),m,x,y,z)
 function print(p,t,x,y,z,w,h,color=ink){
 const map=texture(800,100,(c,W,H)=>{c.fillStyle=color;c.textAlign='center';c.font='bold 79px Mono';c.fillText(t,W/2,78,W)})
 return plane(p,w,h,basic('white',{map,transparent:true,depthWrite:false}),x,y,z)
 }
 const ring=(p,r,d,m,x,y,z)=>mesh(p,new T.TorusGeometry(r,d,10,90),m,x,y,z)
 function screw(p,x,y,z,r=.052){cyl(p,r*1.24,.014,black,x,y,z);cyl(p,r,.019,silver,x,y,z+.011);let cross=group(p,x,y,z+.023);cross.rotation.z=x*3+y;for(let a of [0,1])box(cross,r*1.5,r*.32,.012,black,0,0,0,0).rotation.z=a*Math.PI/2}
 function bolts(p,x,y,z){for(let i of [-1,1])for(let j of [-1,1])screw(p,x*i,y*j,z)}
 function knob(p,x,y,z,r){
 cyl(p,r*1.2,.04,black,x,y,z);let g=group(p,x,y,z);cyl(g,r,.19,silver,0,0,.09);cyl(g,r*.9,.04,mid,0,0,.19)
 for(let k=0;k<36;k++){let a=k*tau/36;box(g,.017,r*.135,.135,rubber,r*Math.sin(a),r*Math.cos(a),.088,0).rotation.z=-a}
 box(g,.021,r*.46,.012,hi,0,r*.63,.214);return g}
 const shadow=(p,x,y,z,w,h,opacity=.7)=>{let map=texture(256,128,(c,W,H)=>{c.scale(1,.5);let g=c.createRadialGradient(128,128,1,128,128,128);g.addColorStop(0,'black');g.addColorStop(.57,'#0009');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,256,256)});return plane(p,w,h,basic('black',{transparent:true,map,opacity,depthWrite:false}),x,y,z)}
 const files=id===0?['art/M11.jpg','art/M13.jpg','art/M17.jpg']:(id===1?[4,3,5]:[1,0,2]).map(i=>'media/'+i+'.webp')
 images=await Promise.all(files.map(async f=>{let img=new Image();img.src=f;await img.decode();return img}))
 if(!el.isConnected){renderer.dispose();return}
 const image=()=>images[variant%3]
 let extent=[9,6],rx=0,ry=0,animate=[],time=0
 function target(o,type){o.userData.type=type;hit.push(o);return o}
 function portfolio(tv){
 return texture(1000,tv?710:1240,(c,w,h)=>{
 c.fillStyle='#fcf9ee';c.fillRect(0,0,w,h)
 if(!tv){
 cover(c,image(),38,124,924,1040,.01);c.fillStyle='#161619';c.font='58px Inter';c.fillText('Maison / 04',38,85);c.font='24px Mono';c.fillText('COLLECTION     INDEX',660,80)
 c.fillText('01    —    VOLUME IN RED',42,1210);c.fillText('+',940,1210)
 }else{
 cover(c,image(),0,0,1000,710)
 let g=c.createLinearGradient(0,0,0,710);g.addColorStop(0,'#00112280');g.addColorStop(.5,'#0000');g.addColorStop(1,'#000b');c.fillStyle=g;c.fillRect(0,0,w,h)
 c.fillStyle='white';c.font='28px Mono';c.fillText('MIRA VALE',70,82);c.fillText('FOLIO   0'+(variant+1),750,82);c.font='96px Title';c.fillText('HORIZONS',65,606)
 for(let i=0;i<h;i+=4){c.fillStyle='#08111230';c.fillRect(0,i,w,2)}
 }
 noise(c,w,h,12)
 })
 }
 const change=(o,map)=>{o.material.map?.dispose();o.material.map=map;if(o.material.emissiveMap)o.material.emissiveMap=map}
 if(id===1){
 extent=[7.5,7];rx=.055;ry=-.105
 shadow(root,0,.45,-1,8,7,.6)
 const m=group(root,0,1.58,0)
 box(m,6.65,2.97,1.5,body,0,0,0,.22)
 box(m,6.7,2.84,.24,mid,0,0,.64,.12)
 box(m,6.62,2.76,.28,body,0,0,.64,.11)
 bolts(m,3.075,1.16,.782)
 box(m,5.7,1.39,.24,silver,0,-.12,.8,.12)
 box(m,5.58,1.29,.23,black,0,-.12,.82,.1)
 box(m,4.96,.82,.25,rubber,0,-.16,.9,.1)
 const roller=cyl(m,.38,5,silver,0,-.08,1,1)
 for(let a of [-1,1]){
 for(let x=0;x<4;x++)cyl(m,.395,.026,mid,(2.26+x*.045)*a,-.08,1,1)
 cyl(m,.47,.17,black,2.52*a,-.08,1,1)
 cyl(m,.42,.08,silver,2.6*a,-.08,1,1)
 for(let j=0;j<8;j++)box(m,.038,.25,.016,rubber,a*(2.22+j*.077),-1.08,.788,.016)
 }
 print(m,'S E D A N I    /    P – 01',-1.55,.92,.787,2.18,.15)
 print(m,'PROOF',1.93,.91,.787,.54,.14)
 box(m,.55,.31,.07,black,2.57,.92,.8,.04)
 target(box(m,.5,.26,.11,hi,2.57,.92,.86,.045),'run')
 let sheet=mesh(m,new T.PlaneGeometry(4.38,1,22,90),mat(0xffffff,.01,.35,{side:T.DoubleSide,map:portfolio(false),emissive:0xffffff,emissiveMap:portfolio(false),emissiveIntensity:.26}),0,-.43,1.03)
 const pos=sheet.geometry.attributes.position,uv=sheet.geometry.attributes.uv
 target(sheet,'run')
 update=()=>change(sheet,portfolio(false))
 animate.push((k)=>{roller.rotation.y=k*11
 let feed=1-Math.sin(k*Math.PI)*.92
 for(let i=0;i<pos.count;i++){let a=(1-uv.getY(i)),v=a*feed
 pos.setY(i,-v*4.62+v**7*.44)
 pos.setZ(i,.12+Math.sin(v*Math.PI*1.8)*.19+v*v*1.06+(uv.getX(i)-.5)**2*v*.46)
 }
 pos.needsUpdate=true;sheet.geometry.computeVertexNormals();sheet.geometry.computeBoundingSphere()})
 }
 if(id===0){
 extent=[8.6,6.25];rx=.018
 shadow(root,0,-2.68,-1,9,1.15)
 box(root,7.84,5.24,2.02,body,0,0,0,.29)
 box(root,7.68,5.09,.22,black,0,0,.96,.1)
 box(root,7.59,5,.18,mid,0,0,1,.09);bolts(root,3.62,2.34,1.095)
 const screen=group(root,-.73,.04,1.11)
 ;[[5.58,4.52,.25,black],[5.43,4.37,.32,silver],[5.31,4.25,.36,black],[5.12,4.05,.4,rubber]].forEach(([w,h,d,m])=>box(screen,w,h,d,m,0,0,0,.18))
 let face=mesh(screen,new T.PlaneGeometry(4.85,3.72,64,48),basic('white',{map:portfolio(true)}),0,0,.23)
 let p=face.geometry.attributes.position
 for(let j=0;j<p.count;j++){let x=p.getX(j)/2.425,y=p.getY(j)/1.86;p.setXYZ(j,2.425*x*(1-.066*y**6),1.86*y*(1-.069*x**6),.36*(1-x*x)*(1-y*y))}
 face.geometry.computeVertexNormals()
 let glass=mesh(screen,face.geometry,mat('white',.85,.17,{transparent:true,opacity:.175}),0,0,.24)
 target(glass,'run');update=()=>change(face,portfolio(true))
 let dial=knob(root,2.82,1.27,1.13,.52);target(dial,'next');print(root,'TUNE  /  0'+(variant+1),2.82,2,1.102,1.05,.16)
 print(root,'SD – CRT',2.8,-1.56,1.102,1.03,.16)
 for(let i=0;i<13;i++)box(root,1.21,.053,.023,black,2.83,.36-i*.13,1.103,.018)
 let key=target(cyl(root,.185,.13,hi,2.83,-1.98,1.143),'power')
 let on=true;animate.push(k=>{dial.rotation.z=-variant*2-k*tau;glass.visible=face.visible=on;key.material.color.set(on?0x66ffff:0xff4400);face.scale.y=Math.max(.01,Math.min(1,Math.abs(k-.28)*7));glass.scale.y=face.scale.y})
 key.userData.power=()=>on=!on
 }
 if(id===2){
 extent=[17,6.8];rx=.025
 for(let j=-2;j<=2;j++){
 const f=group(root)
 box(f,3.32,4.27,.22,body,0,0,0,.08);box(f,3.08,3.84,.08,silver,0,-.06,.09,.04);bolts(f,1.51,2,.115)
 const map=()=>texture(600,750,(c,w,h)=>cover(c,images[(variant+j+3)%3],0,0,w,h,.28))
 const pic=target(plane(f,3,3.76,basic('white',{map:map()}),0,-.06,.14),'frame');pic.userData.index=j
 let prev=update;update=()=>{prev();change(pic,map())}
 for(let s of [-1,1]){
 let x=1.27*s
 box(f,.017,6,.017,mid,x,5.18,0,0)
 box(f,.091,.22,.112,silver,x,2.21,0)
 }
 print(f,'S / 0'+(3+j),-.98,1.974,.118,.6,.13)
 shadow(f,0,-2.26,-.1,4,.65,.88)
 animate.push(k=>{let a=(j+Math.sin(k*tau)*.43)*.39;f.position.set(Math.sin(a)*8.93,-.35+Math.sin(k*Math.PI)*Math.cos(j)*.42,Math.cos(a)*9-9);f.rotation.y=a;f.rotation.z=.025*Math.sin(k*tau+j)*Math.sin(k*Math.PI)})
 }
 }
 const gl=renderer.getContext(),hardware=gl.getExtension('WEBGL_debug_renderer_info')
 const soft=hardware&&/SwiftShader|llvmpipe|Software/i.test(gl.getParameter(hardware.UNMASKED_RENDERER_WEBGL))
 let rest,ratio=1
 function moving(){
 if(!soft||gone||less||location.search.includes('fullres'))return
 const active=ratio*.54
 if(renderer.getPixelRatio()!==active)renderer.setPixelRatio(active)
 clearTimeout(rest)
 rest=setTimeout(()=>{if(!gone){renderer.setPixelRatio(ratio);render()}},550)
 }
 function resize(){
 const w=host.clientWidth,h=host.clientHeight
 if(!w||!h)return
 clearTimeout(rest);ratio=Math.min(1.65,devicePixelRatio,1600/w);renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();render()
 }
 function render(){
 if(gone)return
 const dist=Math.max(extent[0]/cam.aspect,extent[1])/(2*Math.tan(33*Math.PI/360))
 cam.position.z=dist+(id===10?2:1.1)-zoom*dist*.26
 root.rotation.y=ry+x*.105;root.rotation.x=rx+y*.076
 animate.forEach(f=>f(time))
 renderer.render(scene,cam)
 }
 const less=matchMedia('(prefers-reduced-motion: reduce)').matches
 const draw=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()})}
 function play(next,done){
 if(running)return
 moving();running=true;clock=performance.now()
 let changed=false
 function tick(now){
 if(gone)return
 moving();time=less?1:Math.min(1,(now-clock)/1250)
 if(time>=.46&&!changed){changed=true;variant=next;update()}
 render()
 if(time<1)requestAnimationFrame(tick)
 else{time=0;running=false;done?.()}
 }
 if(less)tick(clock);else requestAnimationFrame(tick)
 }
 const obs=new ResizeObserver(resize);obs.observe(host);resize()
 el.onpointermove=e=>{if(less||e.pointerType==='touch')return;moving();x=e.offsetX/el.clientWidth-.5;y=e.offsetY/el.clientHeight-.5;draw()}
 el.onclick=e=>{
 let ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.offsetX/el.clientWidth*2-1,1-e.offsetY/el.clientHeight*2),cam)
 let obj=ray.intersectObjects(hit,true)[0]?.object
 while(obj&&!obj.userData.type)obj=obj.parent
 if(obj?.userData.power){obj.userData.power();draw();return}
 callback(obj?.userData.type||'next',obj?.userData.index||0)
 }
 return {play,inspect(f){moving();zoom=less?0:f;draw()},render,dispose(){gone=true;clearTimeout(rest);obs.disconnect();scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});env.dispose();grit.dispose();renderer.dispose();renderer.forceContextLoss();el.remove()}}
}
