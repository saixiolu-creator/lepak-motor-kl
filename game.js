/* LEPAK KL — Google Photorealistic 3D Tiles prototype.
   Paste a restricted Google Maps Platform API key below. */
const GOOGLE_MAPS_API_KEY = 'PASTE_GOOGLE_MAPS_API_KEY_HERE';
const $ = (id) => document.getElementById(id);
const keys = Object.create(null);
const places = [
  {name:'KLCC', lon:101.7116, lat:3.1579, title:'Singgah di KLCC'},
  {name:'Bukit Bintang', lon:101.7100, lat:3.1466, title:'Lepak di Bukit Bintang'},
  {name:'Dataran Merdeka', lon:101.6964, lat:3.1478, title:'Pusing Dataran Merdeka'},
  {name:'Kampung Baru', lon:101.7050, lat:3.1660, title:'Jelajah Kampung Baru'}
];

let viewer, player, heading = 0, speed = 0, cash = 1250, reputation = 0;
let riding = false, mapReady = false, lastMission = -1;
const speedMax = 72;
const toRad = Cesium.Math.toRadians;
const playerPos = {lon:101.7116, lat:3.1579, height:3};
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));

function showNotice(message, hide=false) {
  const el = $('notice'); el.textContent = message; el.style.display = hide ? 'none' : 'block';
}
function addPlayerAndPlaces() {
  player = viewer.entities.add({
    position: Cesium.Cartesian3.fromDegrees(playerPos.lon, playerPos.lat, playerPos.height),
    point: {pixelSize:17, color:Cesium.Color.fromCssColorString('#ff7625'), outlineColor:Cesium.Color.WHITE, outlineWidth:3},
    label: {text:'ANDA • LEPAK KL', font:'bold 13px sans-serif', fillColor:Cesium.Color.WHITE,
      outlineColor:Cesium.Color.BLACK, outlineWidth:3, style:Cesium.LabelStyle.FILL_AND_OUTLINE,
      pixelOffset:new Cesium.Cartesian2(0,-27), distanceDisplayCondition:new Cesium.DistanceDisplayCondition(0,9000)}
  });
  places.forEach((p,i) => viewer.entities.add({
    position:Cesium.Cartesian3.fromDegrees(p.lon,p.lat,12),
    point:{pixelSize:13,color:Cesium.Color.fromCssColorString('#ffbd50'),outlineColor:Cesium.Color.WHITE,outlineWidth:2},
    label:{text:`${i+1}. ${p.name}`,font:'bold 12px sans-serif',fillColor:Cesium.Color.WHITE,
      outlineColor:Cesium.Color.BLACK,outlineWidth:3,style:Cesium.LabelStyle.FILL_AND_OUTLINE,
      pixelOffset:new Cesium.Cartesian2(0,-22),distanceDisplayCondition:new Cesium.DistanceDisplayCondition(0,15000)}
  }));
}
async function initMap() {
  viewer = new Cesium.Viewer('cesiumContainer', {
    imageryProvider:false, baseLayerPicker:false, geocoder:false, homeButton:false,
    sceneModePicker:false, navigationHelpButton:false, animation:false, timeline:false,
    fullscreenButton:false, infoBox:false, selectionIndicator:false, globe:false,
    requestRenderMode:false, scene3DOnly:true
  });
  viewer.scene.backgroundColor = Cesium.Color.fromCssColorString('#07111d');
  viewer.scene.screenSpaceCameraController.minimumZoomDistance = 70;
  viewer.scene.screenSpaceCameraController.maximumZoomDistance = 25000;
  addPlayerAndPlaces();
  viewer.camera.flyTo({destination:Cesium.Cartesian3.fromDegrees(playerPos.lon,playerPos.lat,1050),
    orientation:{heading:toRad(8),pitch:toRad(-42),roll:0},duration:2.2});
  if (!GOOGLE_MAPS_API_KEY || GOOGLE_MAPS_API_KEY.includes('PASTE_')) {
    showNotice('Peta Google 3D belum aktif. Masukkan Google Maps API key dalam game.js untuk memuatkan bangunan KL sebenar.');
    $('state').textContent='API KEY DIPERLUKAN';
    return;
  }
  try {
    const tiles = new Cesium.Cesium3DTileset({
      url:`https://tile.googleapis.com/v1/3dtiles/root.json?key=${encodeURIComponent(GOOGLE_MAPS_API_KEY)}`,
      showCreditsOnScreen:true
    });
    viewer.scene.primitives.add(tiles);
    await tiles.readyPromise;
    mapReady = true;
    showNotice('Peta Google 3D Kuala Lumpur berjaya dimuatkan.', true);
    $('state').textContent='GOOGLE 3D MAP • ONLINE';
  } catch (err) {
    console.error(err);
    showNotice('Peta gagal dimuatkan. Semak API key, billing dan tetapan Map Tiles API dalam Google Cloud.');
    $('state').textContent='RALAT MUAT PETA';
  }
}
function updateUI() {
  $('cash').textContent = `RM ${cash.toLocaleString('en-MY')}`;
  $('rep').textContent = reputation;
  $('speed').textContent = Math.round(Math.abs(speed));
  $('area').textContent = nearestPlace().name.toUpperCase();
}
function nearestPlace() {
  let best=places[0], bestD=Infinity;
  for (const p of places) {
    const d=Math.hypot((p.lon-playerPos.lon)*90000,(p.lat-playerPos.lat)*111000);
    if(d<bestD){bestD=d;best=p;}
  }
  return best;
}
function movePlayer(dt) {
  const forward=keys.forward||keys.ArrowUp||keys.KeyW;
  const back=keys.back||keys.ArrowDown||keys.KeyS;
  const left=keys.left||keys.ArrowLeft||keys.KeyA;
  const right=keys.right||keys.ArrowRight||keys.KeyD;
  if(forward) speed=clamp(speed+34*dt,0,speedMax);
  else if(back) speed=clamp(speed-48*dt,-12,speedMax);
  else speed*=Math.pow(.91,dt*60);
  if(left) heading-=1.5*dt*(0.35+Math.abs(speed)/45);
  if(right) heading+=1.5*dt*(0.35+Math.abs(speed)/45);
  const distance=(speed/3.6)*dt;
  const north=Math.cos(heading)*distance, east=Math.sin(heading)*distance;
  playerPos.lat += (north/111320);
  playerPos.lon += east/(111320*Math.cos(toRad(playerPos.lat)));
  playerPos.lon=clamp(playerPos.lon,101.675,101.735);
  playerPos.lat=clamp(playerPos.lat,3.125,3.185);
  const pos=Cesium.Cartesian3.fromDegrees(playerPos.lon,playerPos.lat,playerPos.height);
  player.position=pos;
  if(riding) {
    viewer.camera.lookAt(pos,new Cesium.HeadingPitchRange(heading,toRad(-32),Math.max(180,420-Math.abs(speed)*2)));
  }
  const target=nearestPlace();
  $('missionTitle').textContent=target.title;
  $('missionHint').textContent=`Menuju ${target.name} • Dekati penanda kuning`;
  const dist=Math.hypot((target.lon-playerPos.lon)*90000,(target.lat-playerPos.lat)*111000);
  if(dist<85 && lastMission!==places.indexOf(target)) {
    lastMission=places.indexOf(target); cash+=250; reputation+=15;
    $('missionHint').textContent=`Misi selesai! +RM250 • +15 reputasi`;
    updateUI();
  }
  updateUI();
}
let previous=performance.now();
function frame(now) {
  const dt=Math.min((now-previous)/1000,.05); previous=now;
  if(riding) movePlayer(dt);
  requestAnimationFrame(frame);
}
function setKey(name,on){keys[name]=on;}
document.querySelectorAll('[data-move]').forEach(btn=>{
  const name=btn.dataset.move;
  btn.addEventListener('pointerdown',e=>{e.preventDefault();setKey(name,true);btn.setPointerCapture?.(e.pointerId);});
  ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>btn.addEventListener(ev,()=>setKey(name,false)));
});
window.addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();});
window.addEventListener('keyup',e=>{keys[e.code]=false;});
$('startBtn').addEventListener('click',()=>{$('startScreen').classList.add('hidden');riding=true;$('state').textContent=mapReady?'RIDE BERGERAK':'RIDE • DEMO TANPA PETA';});
$('rideBtn').addEventListener('click',()=>{riding=!riding;$('state').textContent=riding?'RIDE BERGERAK':'BERHENTI / LEPAK';if(!riding){speed=0;viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY);}});
$('hornBtn').addEventListener('click',()=>{const C=window.AudioContext||window.webkitAudioContext;if(C){const c=new C(),o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.value=440;g.gain.value=.045;o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.16);}});
$('missionBtn').addEventListener('click',()=>{const p=nearestPlace();viewer.camera.flyTo({destination:Cesium.Cartesian3.fromDegrees(p.lon,p.lat,850),orientation:{heading:toRad(0),pitch:toRad(-38),roll:0},duration:1.5});});
$('soundBtn').addEventListener('click',()=>{$('soundBtn').textContent=$('soundBtn').textContent==='♫'?'♪':'♫';});
initMap(); updateUI(); requestAnimationFrame(frame);
