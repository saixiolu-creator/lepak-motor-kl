import * as THREE from 'three';

const mount=document.getElementById('viewport');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x091526);
scene.fog=new THREE.Fog(0x091526,65,260);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,500);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0x9bbce8,0x263044,2.0));
const moon=new THREE.DirectionalLight(0xffdfb0,2.2);moon.position.set(-40,80,30);moon.castShadow=true;scene.add(moon);
const ambient=new THREE.PointLight(0xff792c,18,90);ambient.position.set(0,12,0);scene.add(ambient);

const mat=(color,rough=.8,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const asphalt=mat(0x252d38),sidewalk=mat(0x626b73),white=mat(0xe9e1c9),yellow=mat(0xe8bd56);
const orange=mat(0xff7627,.35,.25),black=mat(0x10151c,.45,.25),chrome=mat(0x9daab5,.25,.8),glass= new THREE.MeshStandardMaterial({color:0x75a7c8,roughness:.2,metalness:.5,emissive:0x18344b});
const box=(w,h,d,m,x,y,z,parent=scene)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o};
const cylinder=(r1,r2,h,m,x,y,z,parent=scene,segments=16)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o};

// City floor and broad crossing roads.
box(320,.5,320,mat(0x172a2b),0,-.5,0);
for(let z=-120;z<=120;z+=60) box(300,.12,18,asphalt,0,.02,z);
for(let x=-120;x<=120;x+=60) box(18,.12,300,asphalt,x,.03,0);
for(let z=-120;z<=120;z+=60) for(let x=-145;x<=145;x+=12) box(5,.025,.22,yellow,x,.1,z);
for(let x=-120;x<=120;x+=60) for(let z=-145;z<=145;z+=12) box(.22,.025,5,white,x,.1,z);

// Sidewalks and street lamps.
for(let z=-120;z<=120;z+=60) for(let x=-145;x<=145;x+=30){
  box(10,.25,2.2,sidewalk,x,.18,z+11);
  const pole=cylinder(.13,.18,7,black,x,.35+3.5,z+13);
  cylinder(.16,.16,.35,yellow,x,7.4,z+13);
  const glow=new THREE.PointLight(0xffbd72,3,17);glow.position.set(x,7.1,z+13);scene.add(glow);
}
for(let x=-120;x<=120;x+=60) for(let z=-145;z<=145;z+=30) box(2.2,.25,10,sidewalk,x+11,.18,z);

// Buildings in city blocks with glowing windows.
function building(x,z,w,d,h,color){
 const b=box(w,h,d,mat(color),x,h/2,z);
 const winMat=new THREE.MeshStandardMaterial({color:0xffc978,emissive:0x8c4c16,emissiveIntensity:.6});
 for(let y=2.5;y<h-1;y+=3.5) for(let xx=-w/2+2;xx<w/2-1;xx+=3.5){
  for(const side of [-1,1]){const win=new THREE.Mesh(new THREE.BoxGeometry(1.25,1.6,.08),winMat);win.position.set(x+xx,y,z+side*(d/2+.05));scene.add(win);}
 }
 return b;
}
const colors=[0x33475b,0x3c4658,0x46505d,0x283d4d,0x55515a,0x364d52];
for(let gx=-120;gx<=120;gx+=60)for(let gz=-120;gz<=120;gz+=60){
 if(Math.abs(gx)<30&&Math.abs(gz)<30)continue;
 building(gx-17,gz-17,22,22,18+Math.random()*38,colors[Math.floor(Math.random()*colors.length)]);
 building(gx+17,gz+17,20,20,15+Math.random()*30,colors[Math.floor(Math.random()*colors.length)]);
}

// KLCC landmark: twin towers with skybridge and spires.
function tower(x,z){
 const h=58;box(12,h,12,mat(0xb9c6d0,.25,.65),x,h/2,z);
 for(let y=5;y<h;y+=4){box(12.2,.35,12.2,chrome,x,y,z);for(let a=-1;a<=1;a+=2){box(.5,3.2,12.25,glass,x+a*4,y+1.7,z);}}
 cylinder(.22,.22,13,chrome,x,h+6,z,scene,8);cylinder(.7,.2,2,chrome,x,h+1,z,scene,8);
}
tower(-9,-9);tower(9,-9);box(21,2,3,chrome,0,34,-9);
const sign=box(23,.3,.3,orange,0,61,-9);

// Iconic city labels via canvas sprites.
function label(text,x,y,z,color='#ffad72'){
 const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');
 g.fillStyle='rgba(4,12,22,.78)';g.roundRect(4,4,504,88,18);g.fill();g.strokeStyle=color;g.lineWidth=4;g.stroke();
 g.font='bold 42px system-ui';g.textAlign='center';g.fillStyle=color;g.fillText(text,256,63);
 const tex=new THREE.CanvasTexture(c);const spr=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true}));spr.position.set(x,y,z);spr.scale.set(26,5,1);scene.add(spr);
}
label('KLCC • KUALA LUMPUR',0,70,-9);
label('BUKIT BINTANG',72,22,68);
label('JALAN AMPANG',-72,20,-68);
label('DATARAN MERDEKA',72,20,-72);

// Bike model, oriented forward along local -Z.
const bike=new THREE.Group();scene.add(bike);
const frame=box(.65,.42,2.0,orange,0,1.05,0,bike);
box(.72,.28,.72,black,0,1.25,-.35,bike);
box(.42,.22,.48,mat(0xd5e1e8,.3,.6),0,1.55,-.72,bike);
const wheelGeo=new THREE.TorusGeometry(.48,.13,12,24);
function wheel(z){const w=new THREE.Mesh(wheelGeo,black);w.rotation.y=Math.PI/2;w.position.set(0,.55,z);w.castShadow=true;bike.add(w);cylinder(.28,.28,.12,chrome,0,.55,z,bike,16);}
wheel(-.88);wheel(.9);
box(.12,.12,1.5,chrome,0,.65,0,bike);
const rider= new THREE.Group();bike.add(rider);
cylinder(.27,.3,.55,mat(0x222b36),0,1.9,-.05,rider);
const helmet=new THREE.Mesh(new THREE.SphereGeometry(.31,16,12),orange);helmet.position.set(0,2.35,-.18);rider.add(helmet);
box(.42,.12,.25,black,0,2.31,-.42,rider);
const handle=box(1.25,.09,.1,chrome,0,1.72,-.92,bike);
const headLamp=new THREE.PointLight(0xffe3ad,5,24);headLamp.position.set(0,1.5,-1.25);bike.add(headLamp);
bike.position.set(0,0,38);

// Meet-up markers and friendly rider figures.
const meetups=[
 {name:'PORT KLCC',x:0,z:-29,done:false},
 {name:'BUKIT BINTANG',x:72,z:60,done:false},
 {name:'DATARAN MERDEKA',x:72,z:-60,done:false},
 {name:'PORT JALAN AMPANG',x:-72,z:-60,done:false}
];
const rings=[];
for(const p of meetups){
 const ring=new THREE.Mesh(new THREE.TorusGeometry(3,.18,10,36),orange);ring.rotation.x=Math.PI/2;ring.position.set(p.x,.35,p.z);scene.add(ring);rings.push(ring);
 const beam=new THREE.Mesh(new THREE.CylinderGeometry(.12,.8,5,16,1,true),new THREE.MeshBasicMaterial({color:0xff7b28,transparent:true,opacity:.18}));beam.position.set(p.x,2.7,p.z);scene.add(beam);
 // parked motorcycles near meetup
 const parked=new THREE.Group();scene.add(parked);parked.position.set(p.x+5,0,p.z+3);parked.rotation.y=.8;
 const body=box(.55,.4,1.5,mat(0x42a6bd),0,1,0,parked);for(const zz of [-.65,.65]){const ww=new THREE.Mesh(wheelGeo,black);ww.rotation.y=Math.PI/2;ww.position.set(0,.5,zz);parked.add(ww);}
}
let cash=0,rep=0,started=false,speed=0,heading=0;const keys={};let toastTime=0;
const cashEl=document.getElementById('cash'),repEl=document.getElementById('rep');
function toast(s){const el=document.getElementById('toast');el.textContent=s;el.style.opacity=1;toastTime=2.2;}
function update(dt){
 const forward=keys.ArrowUp||keys.KeyW,back=keys.ArrowDown||keys.KeyS,left=keys.ArrowLeft||keys.KeyA,right=keys.ArrowRight||keys.KeyD;
 if(forward)speed=Math.min(speed+13*dt,22);else if(back)speed=Math.max(speed-18*dt,-8);else speed*=Math.pow(.91,dt*60);
 if(Math.abs(speed)>.4){const steer=(left?1:0)-(right?1:0);heading+=steer*dt*(1.5+Math.abs(speed)*.045)*(speed>=0?1:-1);}
 bike.rotation.y=heading;
 bike.position.x+=Math.sin(heading)*speed*dt;bike.position.z-=Math.cos(heading)*speed*dt;
 bike.position.x=THREE.MathUtils.clamp(bike.position.x,-140,140);bike.position.z=THREE.MathUtils.clamp(bike.position.z,-140,140);
 bike.rotation.z=THREE.MathUtils.lerp(bike.rotation.z,((left?1:0)-(right?1:0))*.12,dt*5);
 bike.position.y=Math.abs(Math.sin(performance.now()*.012))*Math.min(Math.abs(speed)/100,.06);
 rings.forEach((r,i)=>{r.rotation.z+=dt*.8;r.scale.setScalar(1+Math.sin(performance.now()*.003+i)*.08);});
 meetups.forEach((p,i)=>{if(!p.done&&Math.hypot(p.x-bike.position.x,p.z-bike.position.z)<7){p.done=true;cash+=250;rep+=15;cashEl.textContent=cash;repEl.textContent=rep;scene.children.filter(o=>o===rings[i]).forEach(o=>o.visible=false);toast('Port lepak! +RM250 • +15 REP');}});
 const camOffset=new THREE.Vector3(0,7,13).applyAxisAngle(new THREE.Vector3(0,1,0),heading);
 const target=new THREE.Vector3(bike.position.x,bike.position.y+2,bike.position.z);
 camera.position.lerp(target.clone().add(camOffset),1-Math.pow(.001,dt));camera.lookAt(target);
 const nearest=meetups.filter(p=>!p.done).sort((a,b)=>Math.hypot(a.x-bike.position.x,a.z-bike.position.z)-Math.hypot(b.x-bike.position.x,b.z-bike.position.z))[0];
 document.getElementById('area').textContent= bike.position.x>45?'BUKIT BINTANG':bike.position.z<-40?'KAWASAN KLCC':'JALAN AMPANG';
 document.getElementById('objective').textContent=nearest?'Destinasi: '+nearest.name:'Semua port diterokai — pusing bandar!';
 if(toastTime>0){toastTime-=dt;if(toastTime<=0)document.getElementById('toast').style.opacity=0;}
}
const clock=new THREE.Clock();
function loop(){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.04);if(started)update(dt);renderer.render(scene,camera);}
loop();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
window.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space'){e.preventDefault();toast('PON PON! Geng, jom lepak!');}});
window.addEventListener('keyup',e=>keys[e.code]=false);
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key==='ArrowUp'?'ArrowUp':b.dataset.key==='ArrowDown'?'ArrowDown':b.dataset.key==='ArrowLeft'?'ArrowLeft':'ArrowRight';const code=''+k;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[code]=true;});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys[code]=false));});
document.getElementById('horn').onclick=()=>toast('PON PON! Geng, jom lepak!');
document.getElementById('play').onclick=()=>{started=true;document.getElementById('start').style.display='none';toast('Ride bermula! Cari port lepak yang bercahaya.');};
