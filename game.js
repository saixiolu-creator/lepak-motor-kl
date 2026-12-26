import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// LEPAK MOTOR KL 3D — enhanced mobile-friendly open-city prototype
const mount=document.getElementById('viewport');
const assetStatus=document.createElement('div');assetStatus.id='assetStatus';assetStatus.textContent='MODEL 3D: MEMERIKSA…';Object.assign(assetStatus.style,{position:'fixed',left:'10px',bottom:'10px',zIndex:'9999',padding:'7px 10px',borderRadius:'8px',background:'rgba(0,0,0,.78)',color:'#fff',font:'12px system-ui',pointerEvents:'none'});document.body.appendChild(assetStatus);
let assetChecks={bike:false,person:false};function setAssetStatus(kind,ok){assetChecks[kind]=ok;assetStatus.textContent='MODEL 3D — MOTOR: '+(assetChecks.bike?'OK':'BELUM')+' | MANUSIA: '+(assetChecks.person?'OK':'BELUM');assetStatus.style.background=ok?'rgba(12,90,45,.9)':'rgba(120,55,0,.9)';}
const scene=new THREE.Scene();scene.background=new THREE.Color(0x081522);scene.fog=new THREE.Fog(0x081522,90,330);
const camera=new THREE.PerspectiveCamera( sixty(),innerWidth/innerHeight,.1,700);
function sixty(){return 62;}
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=false;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0x9bbde8,0x26303b,1.8));const moon=new THREE.DirectionalLight(0xffd5a2,2.4);moon.position.set(-55,95,30);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);scene.add(moon);
const fill=new THREE.PointLight(0xff782c,22,110);fill.position.set(0,18,0);scene.add(fill);
const mat=(c,r=.8,m=0,e=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e});
const asphalt=mat(0x202a35,.95),sidewalk=mat(0x68717b),white=mat(0xe7e2d6),yellow=mat(0xeab84c),orange=mat(0xff7024,.35,.3,0x301000),black=mat(0x10151c,.5,.25),chrome=mat(0xaebbc5,.25,.8),glass=mat(0x4c7992,.22,.55,0x102b40),windowMat=mat(0xffc879,.35,0,0x9b5a1d);
function box(w,h,d,m,x,y,z,parent=scene){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function cyl(rt,rb,h,m,x,y,z,parent=scene,n=16){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o;}
function line(x1,z1,x2,z2,y=.12,color=0xe4b957){const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz);const o=box(.13,.025,len,mat(color), (x1+x2)/2,y,(z1+z2)/2);o.rotation.y=Math.atan2(dx,dz);}
const gltfLoader=new GLTFLoader();
const modelCache={bike:{},person:null};
function loadGLB(url){return new Promise((resolve,reject)=>gltfLoader.load(url,x=>{console.info('[GLB OK]',url);resolve(x.scene);},p=>{if(p.total)console.info('[GLB]',Math.round(p.loaded/p.total*100)+'%',url);},e=>{console.error('[GLB ERROR]',url,e);reject(e);}));}
function fitModel(object,targetLength,targetHeight){
 object.updateMatrixWorld(true);
 const b=new THREE.Box3().setFromObject(object), size=b.getSize(new THREE.Vector3()), center=b.getCenter(new THREE.Vector3());
 const scale=Math.min(targetLength/Math.max(size.x,size.z),targetHeight/Math.max(size.y,.001));
 object.scale.setScalar(scale);
 object.position.set(-center.x*scale,-b.min.y*scale,-center.z*scale);
}
async function getBikeModel(type){
 const key=type==='sport'?'naked-street-motorcycle':'black-moped';
 if(!modelCache.bike[key]) modelCache.bike[key]=loadGLB(new URL('assets/'+key+'.glb',import.meta.url).href).catch(e=>{console.error('Model motosikal tidak dapat dimuat:',key,e);assetStatus.textContent='RALAT MOTOR GLB — semak Console';return null;});
 return modelCache.bike[key];
}
async function getPersonModel(){
 if(!modelCache.person) modelCache.person=loadGLB(new URL('assets/realistic-man.glb',import.meta.url).href).catch(e=>{console.error('Model manusia tidak dapat dimuat',e);assetStatus.textContent='RALAT MANUSIA GLB — semak Console';return null;});
 return modelCache.person;
}

addHangoutPeople();

// City ground, blocks and road network
box(360,.6,360,mat(0x17272a),0,-.55,0);
for(let z=-150;z<=150;z+=60){box(340,.16,19,asphalt,0,.02,z);for(let x=-160;x<160;x+=15)box(6,.025,.18,yellow,x,.12,z);}
for(let x=-150;x<=150;x+=60){box(19,.16,340,asphalt,x,.025,0);for(let z=-160;z<160;z+=15)box(.18,.025,6,white,x,.13,z);}
// Curbs, sidewalks, lamp posts
const lampMat=mat(0x343d49,.55,.5),lampGlow=mat(0xffd49a,.2,0,0xff9b42);
for(let z=-150;z<=150;z+=30)for(let x=-145;x<=145;x+=30){if(Math.abs(x%60)<2)continue;box(9,.25,2.4,sidewalk,x,.18,z+11);cyl(.12,.16,7,lampMat,x,.35+3.5,z+13);box(.7,.12,.7,lampGlow,x,7.1,z+13);if(((Math.round((x+145)/30)+Math.round((z+150)/30))%12)===0){const l=new THREE.PointLight(0xffb66c,1.5,15);l.position.set(x,7,z+13);scene.add(l);}}
// Detailed block buildings with roof equipment and lit window strips
const buildingColors=[0x35495b,0x3c4657,0x46515c,0x263e4d,0x514c51,0x344e50,0x59616b];
function building(x,z,w,d,h,color){const group=new THREE.Group();scene.add(group);box(w,h,d,mat(color,.78,.18),x,h/2,z,group);box(w+1,.45,d+1,mat(0x1c2833),x,h+.2,z,group);for(let y=3;y<h-1;y+=3.7){for(let xx=-w/2+2;xx<w/2-1;xx+=3.2){if(Math.random()>.27){box(1.1,1.45,.08,windowMat,x+xx,y,z+d/2+.06,group);box(1.1,1.45,.08,windowMat,x+xx,y,z-d/2-.06,group);}}}for(let zz=-d/2+2;zz<d/2-1;zz+=3.5){for(let yy=3;yy<h-1;yy+=3.7){if(Math.random()>.48)box(.08,1.4,1.1,windowMat,x+w/2+.06,yy,z+zz,group);}}box(w*.25,1.8,d*.25,mat(0x222e39),x,h+1,z,group);return group;}
for(let gx=-120;gx<=120;gx+=60)for(let gz=-120;gz<=120;gz+=60){if(Math.abs(gx)<30&&Math.abs(gz)<30)continue;building(gx-17,gz-17,22,22,20+Math.random()*42,buildingColors[Math.floor(Math.random()*buildingColors.length)]);building(gx+17,gz+17,20,20,17+Math.random()*34,buildingColors[Math.floor(Math.random()*buildingColors.length)]);}
// Trees and roadside greenery
const trunk=mat(0x59402b),leaf=mat(0x174b3d);for(let x=-135;x<=135;x+=30)for(const z of [-43,43]){cyl(.28,.38,2.4,trunk,x,1.2,z);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(2.1,1),leaf);crown.position.set(x,3,z);crown.castShadow=true;scene.add(crown);}
// Landmark Petronas-inspired twin towers and skybridge
function tower(x,z){const h=70;box(13,h,13,mat(0xb9c7d1,.24,.72),x,h/2,z);for(let y=6;y<h;y+=4){cyl(7.8,7.8,.22,chrome,x,y,z,scene,8);for(let a=-1;a<=1;a+=2)box(.5,3.2,13.15,glass,x+a*4.3,y+1.7,z);}cyl(.22,.22,15,chrome,x,h+7,z,scene,8);cyl(.75,.2,2,chrome,x,h+1,z,scene,8);}
tower(-9,-9);tower(9,-9);box(21,2,3,chrome,0,37,-9);box(24,.35,.35,orange,0,72,-9);
function label(text,x,y,z){const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');g.fillStyle='rgba(4,12,22,.84)';g.roundRect(4,4,504,88,18);g.fill();g.strokeStyle='#ff9a58';g.lineWidth=4;g.stroke();g.font='bold 42px system-ui';g.textAlign='center';g.fillStyle='#ffc18d';g.fillText(text,256,63);const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true}));s.position.set(x,y,z);s.scale.set(28,5.3,1);scene.add(s);}
label('KLCC • KUALA LUMPUR',0,82,-9);label('BUKIT BINTANG',72,25,68);label('DATARAN MERDEKA',72,24,-72);label('JALAN AMPANG',-72,24,-68);
// Mamak stop / hangout point
const stall=new THREE.Group();scene.add(stall);stall.position.set(-17,0,18);box(13,.35,7,mat(0x292e35),0,.25,0,stall);box(13,.35,.3,orange,0,3.2,-3.2,stall);for(const x of [-5.8,5.8])box(.22,3.1,.22,chrome,x,1.7,-3,stall);box(13,.2,7,mat(0x24303c),0,3.1,0,stall);box(9,1.3,.3,mat(0x101820),0,2.1,-3.3,stall);
label('MAMAK • PORT LEPAK',-17,8,18);
// Realistic hangout characters: same character model, standing without riding helmets.
function addHangoutPeople(){
 const spots=[[-21,0,22],[-14,0,23],[-11,0,17]];
 getPersonModel().then(model=>{
   if(!model)return;
   for(const [x,y,z] of spots){
     const person=model.clone(true);fitModel(person,.85,1.72);
     person.position.set(x,y,z);person.rotation.y=Math.PI*.15;scene.add(person);
   }
 });
}


// Motorbike builder, multiple silhouettes with proper wheels and handlebars
const wheelGeo=new THREE.TorusGeometry(.48,.115,12,28);

function addRidingHelmet(parent){
 const helmet=new THREE.Mesh(new THREE.SphereGeometry(.24,16,12),mat(0x101923,.24,.45));
 helmet.scale.set(1,1.12,1.08);helmet.position.set(0,1.9,-.34);parent.add(helmet);
 const visor=new THREE.Mesh(new THREE.SphereGeometry(.18,12,8,0,Math.PI*2,0,Math.PI/2),mat(0x8eb8c8,.18,.65));
 visor.rotation.x=Math.PI/2;visor.position.set(0,1.91,-.48);parent.add(visor);
}
function makeBike(type='street',color=0xff7024){
 const g=new THREE.Group(),fallback=new THREE.Group();g.add(fallback);
 const paint=mat(color,.32,.42),rubber=mat(0x090c10,.92),metal=mat(0x9eabb6,.25,.85);
 box(.24,.22,1.5,metal,0,.92,0,fallback);box(.62,.34,.75,paint,0,1.18,-.2,fallback);
 box(.45,.22,.62,black,0,1.42,-.48,fallback);box(.38,.18,.4,mat(0x202c37),0,1.35,.42,fallback);
 const tank=new THREE.Mesh(new THREE.SphereGeometry(.38,16,12),paint);tank.scale.set(1,.68,1.2);tank.position.set(0,1.43,-.22);fallback.add(tank);
 for(const z of [-.83,.88]){const w=new THREE.Mesh(wheelGeo,rubber);w.rotation.y=Math.PI/2;w.position.set(0,.52,z);fallback.add(w);cyl(.27,.27,.13,metal,0,.52,z,fallback,20);}
 box(.09,.1,1.25,metal,0,.62,.05,fallback);box(.09,.09,.9,metal,0,1.3,-.78,fallback);
 box(1.05,.075,.09,metal,0,1.63,-.9,fallback);box(.44,.14,.16,mat(0xfff0c8,.2,0,0xffd58a),0,1.52,-.96,fallback);
 const seat=box(.48,.18,.66,black,0,1.38,.25,fallback);seat.rotation.x=-.08;
 for(const z of [-.62,.72]){const fork=box(.09,.72,.09,metal,0,.91,z,fallback);fork.rotation.x=z<0?-.12:.12;}
 const riderFallback=new THREE.Group();g.add(riderFallback);
 cyl(.25,.3,.6,mat(0x202b38),0,1.88,.05,riderFallback);
 const helmet=new THREE.Mesh(new THREE.SphereGeometry(.3,18,14),mat(0x171e2b,.24,.4));helmet.position.set(0,2.31,-.12);riderFallback.add(helmet);
 const visor=box(.38,.12,.08,mat(0x9cc9d8,.16,.6),0,2.31,-.38,riderFallback);
 // Replace the placeholder bike and rider when real GLB assets finish loading.
 getBikeModel(type).then(model=>{
   if(!model)return;
   const visual=model.clone(true);fitModel(visual,2.05,1.45);visual.position.y=.05;g.add(visual);fallback.visible=false;console.info('GLB motosikal berjaya dimuat:',type);setAssetStatus('bike',true);
 });
 getPersonModel().then(model=>{
   if(!model)return;
   const person=model.clone(true);fitModel(person,1.0,1.75);
   // Position the character above the seat; adjust after checking the source model's pose.
   person.position.set(0,.78,.05);person.rotation.y=Math.PI;
   riderFallback.visible=false;g.add(person);addRidingHelmet(g);console.info('GLB penunggang berjaya dimuat');setAssetStatus('person',true);
 });
 return g;
}

let bikeType='street';let bike=makeBike();scene.add(bike);bike.position.set(0,0,38);const head=new THREE.SpotLight(0xffe5b6,22,48,Math.PI/7,.45,1.5);head.position.set(0,1.55,-1);bike.add(head);head.target.position.set(0,0,-16);bike.add(head.target);
// Parked bikes at gathering points
const meetups=[{name:'PORT KLCC',x:0,z:-29,done:false},{name:'BUKIT BINTANG',x:72,z:60,done:false},{name:'DATARAN MERDEKA',x:72,z:-60,done:false},{name:'PORT JALAN AMPANG',x:-72,z:-60,done:false}];const rings=[];
for(const p of meetups){const ring=new THREE.Mesh(new THREE.TorusGeometry(3,.16,10,40),orange);ring.rotation.x=Math.PI/2;ring.position.set(p.x,.35,p.z);scene.add(ring);rings.push(ring);const beam=new THREE.Mesh(new THREE.CylinderGeometry(.12,.85,5,18,1,true),new THREE.MeshBasicMaterial({color:0xff7b28,transparent:true,opacity:.16,side:THREE.DoubleSide}));beam.position.set(p.x,2.7,p.z);scene.add(beam);const parked=makeBike('street',0x31a7bd);parked.scale.setScalar(.8);parked.position.set(p.x+5,0,p.z+3);parked.rotation.y=.8;scene.add(parked);}
let cash=0,rep=0,started=false,speed=0,heading=0,boosting=false,selectedBike='street',soundOn=true,toastTime=0;const keys={};const cashEl=document.getElementById('cash'),repEl=document.getElementById('rep');
function toast(s){const el=document.getElementById('toast');el.textContent=s;el.style.opacity=1;toastTime=2.4;}
// Tiny procedural engine sound; activated only after a user gesture
let audioCtx=null,osc=null,gain=null;function startSound(){if(!soundOn)return;try{audioCtx??=new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();if(!osc){osc=audioCtx.createOscillator();gain=audioCtx.createGain();osc.type='sawtooth';osc.frequency.value=48;gain.gain.value=0;osc.connect(gain);gain.connect(audioCtx.destination);osc.start();}}catch(e){}}
function setEngine(){if(osc&&gain){osc.frequency.setTargetAtTime(42+Math.abs(speed)*5,audioCtx.currentTime,.08);gain.gain.setTargetAtTime(soundOn&&started?.018:0,audioCtx.currentTime,.12);}}
function changeBike(type){bikeType=type;const old=bike;const pos=old.position.clone();const rot=old.rotation.y;scene.remove(old);bike=makeBike(type,type==='sport'?0xe43c37:type==='retro'?0xe5bd45:0xff7024);scene.add(bike);bike.position.copy(pos);bike.rotation.y=rot;const l=new THREE.SpotLight(0xffe5b6,22,48,Math.PI/7,.45,1.5);l.position.set(0,1.55,-1);bike.add(l);l.target.position.set(0,0,-16);bike.add(l.target);}
function update(dt){const forward=keys.ArrowUp||keys.KeyW,back=keys.ArrowDown||keys.KeyS,left=keys.ArrowLeft||keys.KeyA,right=keys.ArrowRight||keys.KeyD;const max=bikeType==='sport'?30:bikeType==='retro'?20:24;const accel=boosting?22:13;if(forward)speed=Math.min(speed+accel*dt,max+(boosting?9:0));else if(back)speed=Math.max(speed-20*dt,-8);else speed*=Math.pow(.92,dt*60);if(Math.abs(speed)>.35){const steer=(left?1:0)-(right?1:0);heading+=steer*dt*(1.65+Math.abs(speed)*.04)*(speed>=0?1:-1);}bike.rotation.y=heading;bike.position.x+=Math.sin(heading)*speed*dt;bike.position.z-=Math.cos(heading)*speed*dt;bike.position.x=THREE.MathUtils.clamp(bike.position.x,-155,155);bike.position.z=THREE.MathUtils.clamp(bike.position.z,-155,155);bike.rotation.z=THREE.MathUtils.lerp(bike.rotation.z,((left?1:0)-(right?1:0))*.14,dt*5);bike.position.y=Math.abs(Math.sin(performance.now()*.014))*Math.min(Math.abs(speed)/110,.07);
 rings.forEach((r,i)=>{r.rotation.z+=dt*.75;r.scale.setScalar(1+Math.sin(performance.now()*.003+i)*.07);});meetups.forEach((p,i)=>{if(!p.done&&Math.hypot(p.x-bike.position.x,p.z-bike.position.z)<7){p.done=true;cash+=250;rep+=15;cashEl.textContent=cash;repEl.textContent=rep;rings[i].visible=false;toast('PORT LEPAK! +RM250 • +15 REP');}});
 const offset=new THREE.Vector3(0,6.2,12.8).applyAxisAngle(new THREE.Vector3(0,1,0),heading);const target=new THREE.Vector3(bike.position.x,bike.position.y+1.6,bike.position.z);camera.position.lerp(target.clone().add(offset),1-Math.pow(.001,dt));camera.lookAt(target);const nearest=meetups.filter(p=>!p.done).sort((a,b)=>Math.hypot(a.x-bike.position.x,a.z-bike.position.z)-Math.hypot(b.x-bike.position.x,b.z-bike.position.z))[0];document.getElementById('area').textContent=bike.position.x>45?'BUKIT BINTANG':bike.position.z<-35?'KAWASAN KLCC':bike.position.z>30?'JALAN AMPANG':'PUSAT BANDAR KL';document.getElementById('objective').textContent=nearest?'Destinasi: '+nearest.name:'Semua port diterokai — free ride!';document.getElementById('speed').textContent=Math.round(Math.abs(speed)*3.6);document.getElementById('gear').textContent=speed<.5?'N':speed<8?'1':speed<15?'2':speed<22?'3':'4';setEngine();if(toastTime>0){toastTime-=dt;if(toastTime<=0)document.getElementById('toast').style.opacity=0;}drawMap();}
function drawMap(){const c=document.getElementById('minimap'),ctx=c.getContext('2d'),w=c.width,h=c.height;ctx.clearRect(0,0,w,h);ctx.fillStyle='#0b1a27';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#52606b';ctx.lineWidth=5;for(let n=18;n<w;n+=36){ctx.beginPath();ctx.moveTo(n,0);ctx.lineTo(n,h);ctx.stroke();ctx.beginPath();ctx.moveTo(0,n);ctx.lineTo(w,n);ctx.stroke();}ctx.fillStyle='#ff9b52';for(const p of meetups){if(!p.done){const x=w/2+p.x*.43,y=h/2+p.z*.43;ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fill();}}ctx.save();ctx.translate(w/2+bike.position.x*.43,h/2+bike.position.z*.43);ctx.rotate(heading);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(5,6);ctx.lineTo(-5,6);ctx.closePath();ctx.fill();ctx.restore();}
const clock=new THREE.Clock();function loop(){requestAnimationFrame(loop);const dt=Math.min(clock.getDelta(),.04);if(started)update(dt);renderer.render(scene,camera);}loop();drawMap();
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));});window.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space'){e.preventDefault();toast('PON PON! GENG, JOM LEPAK!');}if(e.code==='Escape'){document.getElementById('start').classList.toggle('hidden');started=document.getElementById('start').classList.contains('hidden');}});window.addEventListener('keyup',e=>keys[e.code]=false);
document.querySelectorAll('[data-key]').forEach(b=>{const code=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[code]=true;b.setPointerCapture?.(e.pointerId);});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys[code]=false));});
document.getElementById('play').onclick=()=>{started=true;document.getElementById('start').classList.add('hidden');startSound();toast('RIDE BERMULA! Cari port lepak yang bercahaya.');};document.getElementById('horn').onclick=()=>{toast('PON PON! GENG, JOM LEPAK!');startSound();};document.getElementById('boost').onpointerdown=()=>{boosting=true;toast('NITRO!');};['pointerup','pointerleave','pointercancel'].forEach(ev=>document.getElementById('boost').addEventListener(ev,()=>boosting=false));
document.getElementById('garageBtn').onclick=()=>document.getElementById('garage').classList.remove('hidden');document.getElementById('closeGarage').onclick=()=>document.getElementById('garage').classList.add('hidden');let klMap=null;
function showRealMap(){
  document.getElementById('mapOverlay').classList.remove('hidden');
  if(!klMap && window.L){
    klMap=L.map('realMap',{zoomControl:true}).setView([3.1579,101.7116],14);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
      maxZoom:19,
      attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>'
    }).addTo(klMap);
    L.marker([3.1579,101.7116]).addTo(klMap).bindPopup('KLCC • Kuala Lumpur').openPopup();
    L.marker([3.1466,101.7101]).addTo(klMap).bindPopup('Bukit Bintang');
    L.marker([3.1489,101.7133]).addTo(klMap).bindPopup('Pavilion Kuala Lumpur');
    L.marker([3.1488,101.6936]).addTo(klMap).bindPopup('Dataran Merdeka');
  }
  setTimeout(()=>{if(klMap)klMap.invalidateSize();},180);
}
document.getElementById('mapBtn').onclick=showRealMap;document.getElementById('closeMap').onclick=()=>document.getElementById('mapOverlay').classList.add('hidden');document.getElementById('soundBtn').onclick=e=>{soundOn=!soundOn;e.currentTarget.textContent='SOUND: '+(soundOn?'ON':'OFF');if(!soundOn&&gain)gain.gain.setTargetAtTime(0,audioCtx.currentTime,.08);else startSound();};document.querySelectorAll('.bike-option').forEach(b=>b.onclick=()=>{document.querySelectorAll('.bike-option').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');selectedBike=b.dataset.bike;});document.getElementById('confirmBike').onclick=()=>{changeBike(selectedBike);document.getElementById('garage').classList.add('hidden');toast('MOTOSIKAL DITUKAR!');};
