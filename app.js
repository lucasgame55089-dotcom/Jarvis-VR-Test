import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const sceneHost=document.querySelector('#scene'), statusEl=document.querySelector('#status');
const orientationEl=document.querySelector('#orientation'),trackingEl=document.querySelector('#tracking'),gestureEl=document.querySelector('#gesture'),hint=document.querySelector('#hint');
const scene=new THREE.Scene(); scene.fog=new THREE.Fog(0x03111b,5,12);
const camera=new THREE.PerspectiveCamera(45,1,.1,100);camera.position.set(0,0,5.4);
const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(sceneHost.clientWidth,sceneHost.clientHeight);renderer.setClearColor(0x000000,0);sceneHost.appendChild(renderer.domElement);
scene.add(new THREE.AmbientLight(0x72dfff,1.8));const light=new THREE.PointLight(0x22dfff,35,20);light.position.set(3,3,4);scene.add(light);
const core=new THREE.Group();scene.add(core);
const shell=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05,2),new THREE.MeshStandardMaterial({color:0x087e9d,metalness:.65,roughness:.2,wireframe:true,emissive:0x003d55,emissiveIntensity:1.3}));core.add(shell);
const inner=new THREE.Mesh(new THREE.OctahedronGeometry(.55,2),new THREE.MeshStandardMaterial({color:0x53eaff,metalness:.25,roughness:.15,emissive:0x0b9fca,emissiveIntensity:2}));core.add(inner);
const ringMat=new THREE.MeshBasicMaterial({color:0x43e8ff,transparent:true,opacity:.7});
for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(1.45+i*.16,.008,8,120),ringMat);ring.rotation.x=Math.PI/2+i*.5;ring.rotation.y=i*.65;core.add(ring)}
const stars=new THREE.BufferGeometry(),pts=[];for(let i=0;i<500;i++)pts.push((Math.random()-.5)*9,(Math.random()-.5)*6,(Math.random()-.5)*5-1);stars.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));scene.add(new THREE.Points(stars,new THREE.PointsMaterial({color:0x36b9d4,size:.012,transparent:true,opacity:.55})));
let motionOn=false,base={alpha:null,beta:null,gamma:null},targetX=0,targetY=0,handOn=false,stream=null,handCamera=null;
function resize(){const w=sceneHost.clientWidth,h=sceneHost.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h)}new ResizeObserver(resize).observe(sceneHost);
function animate(){requestAnimationFrame(animate);core.rotation.y+=.003;core.rotation.x+=.0015;core.position.x+=(targetX-core.position.x)*.06;core.position.y+=(targetY-core.position.y)*.06;renderer.render(scene,camera)}animate();
function orientation(e){if(!motionOn)return;if(base.alpha===null)base={alpha:e.alpha||0,beta:e.beta||0,gamma:e.gamma||0};const da=((e.alpha||0)-base.alpha+540)%360-180;targetX=Math.max(-.8,Math.min(.8,da/65));targetY=Math.max(-.6,Math.min(.6,((e.gamma||0)-base.gamma)/55));orientationEl.textContent='ORIENTAÇÃO: ATIVA'}
document.querySelector('#motion').onclick=async()=>{try{if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'){const p=await DeviceOrientationEvent.requestPermission();if(p!=='granted')throw Error('Permissão negada')}motionOn=!motionOn;base={alpha:null,beta:null,gamma:null};if(motionOn){window.addEventListener('deviceorientation',orientation);statusEl.textContent='MOVIMENTO ATIVO';document.querySelector('#motion').textContent='DESATIVAR MOVIMENTO'}else{window.removeEventListener('deviceorientation',orientation);orientationEl.textContent='ORIENTAÇÃO: PAUSADA';statusEl.textContent='SISTEMA PRONTO';document.querySelector('#motion').textContent='ATIVAR MOVIMENTO'}}catch(e){statusEl.textContent='SENSOR INDISPONÍVEL';hint.textContent='O navegador não liberou o sensor de movimento: '+e.message}};
document.querySelector('#reset').onclick=()=>{targetX=targetY=0;base={alpha:null,beta:null,gamma:null};core.rotation.set(0,0,0);statusEl.textContent='VISÃO CENTRALIZADA'};
document.querySelector('#fullscreen').onclick=async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen();if(screen.orientation?.lock)await screen.orientation.lock('landscape').catch(()=>{})}catch(e){hint.textContent='Tela cheia/orientação não disponível neste navegador.'}};
async function loadScript(src){
 return new Promise((resolve,reject)=>{
  const el=document.createElement('script');el.src=src;el.crossOrigin='anonymous';
  el.onload=resolve;el.onerror=()=>reject(Error('Falha ao carregar o rastreador de mãos.'));
  document.head.appendChild(el);
 });
}
let handsModel=null,videoLoop=0,processing=false;
async function startHands(){
 if(handOn){stopHands();return}
 if(!window.isSecureContext)throw Error('Abra o site pelo endereço HTTPS do GitHub Pages.');
 if(!navigator.mediaDevices?.getUserMedia)throw Error('Este navegador não disponibiliza acesso à câmera.');
 stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:640},height:{ideal:480}}});
 const video=document.querySelector('#inputVideo');video.srcObject=stream;await video.play();video.classList.add('camera-visible');
 await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js');
 const Hands=window.Hands;if(!Hands)throw Error('O rastreador de mãos não iniciou.');
 handsModel=new Hands({locateFile:file=>'https://cdn.jsdelivr.net/npm/@mediapipe/hands/'+file});
 handsModel.setOptions({maxNumHands:1,modelComplexity:0,minDetectionConfidence:.6,minTrackingConfidence:.6});
 handsModel.onResults(result=>{
  const lm=result.multiHandLandmarks?.[0];
  if(!lm){trackingEl.textContent='PROCURANDO';gestureEl.textContent='—';return}
  trackingEl.textContent='MÃO DETECTADA';
  const distance=Math.hypot(lm[4].x-lm[8].x,lm[4].y-lm[8].y);
  gestureEl.textContent=distance<.055?'PINÇA':'MÃO ABERTA';
  targetX+=(.5-lm[9].x)*.7;targetY+=(.5-lm[9].y)*.5;
 });
 handOn=true;document.querySelector('#camera').textContent='DESLIGAR CÂMERA';
 document.querySelector('#permission').textContent='Câmera: ativa';statusEl.textContent='RASTREAMENTO ATIVO';
 hint.textContent='Mantenha a mão visível diante da câmera. Pinça e mão aberta são reconhecidas.';
 const processFrame=async()=>{
  if(!handOn)return;
  if(video.readyState>=2&&!processing){processing=true;try{await handsModel.send({image:video})}catch(e){hint.textContent='Falha no rastreamento: '+e.message}finally{processing=false}}
  videoLoop=requestAnimationFrame(processFrame);
 };
 processFrame();
}
function stopHands(){
 handOn=false;if(videoLoop)cancelAnimationFrame(videoLoop);videoLoop=0;
 try{handsModel?.close()}catch(e){}handsModel=null;
 stream?.getTracks().forEach(track=>track.stop());stream=null;
 const video=document.querySelector('#inputVideo');if(video){video.pause();video.srcObject=null;video.classList.remove('camera-visible')}
 trackingEl.textContent='INATIVO';gestureEl.textContent='—';
 document.querySelector('#camera').textContent='INICIAR CÂMERA';
 document.querySelector('#permission').textContent='Câmera: desligada';statusEl.textContent='CÂMERA DESLIGADA';
}
document.querySelector('#camera').onclick=async()=>{
 const button=document.querySelector('#camera');button.disabled=true;
 try{if(handOn)stopHands();else await startHands()}
 catch(e){stopHands();statusEl.textContent='ERRO NA CÂMERA';hint.textContent=e.message+' Confira a permissão da câmera no Chrome.'}
 finally{button.disabled=false}
};
window.addEventListener('pagehide',stopHands);