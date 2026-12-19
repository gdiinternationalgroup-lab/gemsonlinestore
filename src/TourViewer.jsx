import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {nodes,sourceUrl} from './walking';
const vector=(yaw,pitch,r=500)=>new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch)*r,Math.sin(pitch)*r,-Math.cos(yaw)*Math.cos(pitch)*r);
export default function TourViewer({nodeId,anchors,onArrive,walking,blocked,apiRef}){
 const host=useRef(),engine=useRef(),anchorRefs=useRef([]),anchorData=useRef(anchors),callbacks=useRef({onArrive}),block=useRef(blocked),[error,setError]=useState('');
 anchorData.current=anchors;callbacks.current={onArrive};block.current=blocked;
 useEffect(()=>{
  const el=host.current;let renderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true})}catch{setError('Please use a WebGL-enabled browser for the walking tour.');return}
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;el.appendChild(renderer.domElement);
  const world=new THREE.Scene(),camera=new THREE.PerspectiveCamera(72,1,.1,1500),geometry=new THREE.SphereGeometry(500,96,64);geometry.scale(-1,1,1);
  const baseMaterial=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,depthTest:false}),blendMaterial=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,depthTest:false});
  const base=new THREE.Mesh(geometry,baseMaterial),blend=new THREE.Mesh(geometry,blendMaterial);for(const mesh of [base,blend]){mesh.rotation.y=-Math.PI/2;world.add(mesh)}base.renderOrder=0;blend.renderOrder=1;
  const s={yaw:0,pitch:0,fov:72,zoom:72,current:null,motion:null,disposed:false,cache:new Map(),poses:new Map(),serial:0,blocked:false};engine.current=s;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const load=texture=>{
   if(!s.cache.has(texture))s.cache.set(texture,new Promise((resolve,reject)=>new THREE.TextureLoader().load(sourceUrl(texture),t=>{t.colorSpace=THREE.SRGBColorSpace;if(s.disposed){t.dispose();resolve(null);return}resolve(t)},undefined,reject)));
   return s.cache.get(texture);
  };
  s.go=async id=>{
   const destination=nodes[id];if(!destination)return;const token=++s.serial;
   if(s.current)s.poses.set(s.current,{yaw:s.yaw,pitch:s.pitch,fov:s.fov});
   try{
    const texture=await load(destination.texture);if(!texture||s.disposed||token!==s.serial)return;
    const pose=s.poses.get(id)||destination.pose;
    if(!s.current){baseMaterial.map=texture;baseMaterial.needsUpdate=true;Object.assign(s,pose,{current:id,zoom:pose.fov});camera.fov=pose.fov;callbacks.current.onArrive?.(id)}
    else{
     blendMaterial.map=texture;blendMaterial.needsUpdate=true;blendMaterial.opacity=0;
     const delta=THREE.MathUtils.euclideanModulo(pose.yaw-s.yaw+Math.PI,Math.PI*2)-Math.PI;
     s.motion={start:performance.now(),duration:reduced?140:1050,from:{yaw:s.yaw,pitch:s.pitch,fov:s.fov},to:{...pose,yaw:s.yaw+delta},id,texture};
    }
    // Preload neighbouring views without modifying any source pixels.
    Object.values(nodes).filter(n=>n.hall===destination.hall).forEach(n=>load(n.texture).catch(()=>{}));
   }catch{if(token===s.serial){setError('A walking view could not load. Refresh to retry.');callbacks.current.onArrive?.(id)}}
  };
  apiRef.current={reset:()=>{const pose=nodes[s.current]?.pose;if(pose)Object.assign(s,pose,{zoom:pose.fov})},zoom:amount=>{s.zoom=THREE.MathUtils.clamp(s.zoom+amount,65,75)},pose:()=>({yaw:s.yaw,pitch:s.pitch,fov:s.fov}),canvas:renderer.domElement};
  const resize=()=>{renderer.setSize(el.clientWidth,el.clientHeight);camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix()};resize();window.addEventListener('resize',resize);
  const pointers=new Map();let distance=0;
  const down=e=>{if(block.current||s.motion)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});el.setPointerCapture(e.pointerId)};
  const move=e=>{const old=pointers.get(e.pointerId);if(!old||block.current||s.motion)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const[a,b]=[...pointers.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(distance)s.zoom=THREE.MathUtils.clamp(s.zoom+(distance-d)*.1,65,75);distance=d}else{s.yaw-=(e.clientX-old.x)*.002;s.pitch=THREE.MathUtils.clamp(s.pitch+(e.clientY-old.y)*.002,-.25,.25)}};
  const up=e=>{pointers.delete(e.pointerId);distance=0};
  const wheel=e=>{e.preventDefault();if(!block.current&&!s.motion)s.zoom=THREE.MathUtils.clamp(s.zoom+e.deltaY*.025,65,75)};
  const key=e=>{if(block.current||s.motion||/BUTTON|INPUT|A/.test(document.activeElement.tagName))return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();s.yaw+=e.key==='ArrowLeft'?-.05:e.key==='ArrowRight'?.05:0;s.pitch=THREE.MathUtils.clamp(s.pitch+(e.key==='ArrowUp'?.035:e.key==='ArrowDown'?-.035:0),-.25,.25)}};
  el.addEventListener('pointerdown',down);el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('wheel',wheel,{passive:false});window.addEventListener('keydown',key);
  let frame;const direction=new THREE.Vector3();
  const draw=now=>{frame=requestAnimationFrame(draw);camera.position.set(0,0,0);
   if(s.motion){const m=s.motion,t=Math.min(1,(now-m.start)/m.duration),ease=t*t*(3-2*t);s.yaw=THREE.MathUtils.lerp(m.from.yaw,m.to.yaw,ease);s.pitch=THREE.MathUtils.lerp(m.from.pitch,m.to.pitch,ease);s.fov=THREE.MathUtils.lerp(m.from.fov,m.to.fov,ease)-(reduced?0:Math.sin(Math.PI*t)*7);blendMaterial.opacity=ease;
    // A restrained forward camera push supports the cross-dissolve. This is
    // simulated movement between image nodes, not invented room geometry.
    if(!reduced)camera.position.copy(vector(s.yaw,0,Math.sin(Math.PI*t)*4));
    if(t>=1){baseMaterial.map=m.texture;baseMaterial.needsUpdate=true;blendMaterial.opacity=0;s.current=m.id;s.zoom=m.to.fov;s.motion=null;callbacks.current.onArrive?.(m.id)}
   }else s.fov=THREE.MathUtils.lerp(s.fov,s.zoom,.12);
   camera.fov=s.fov;camera.updateProjectionMatrix();camera.lookAt(vector(s.yaw,s.pitch,100).add(camera.position));camera.updateMatrixWorld();camera.getWorldDirection(direction);
   anchorData.current.forEach((anchor,i)=>{const el=anchorRefs.current[i];if(!el)return;const p=anchor.u!==undefined?vector((anchor.u-.5)*Math.PI*2,(.5-anchor.v)*Math.PI):vector(anchor.yaw,anchor.pitch);
    const visible=p.clone().sub(camera.position).dot(direction)>0;p.project(camera);el.style.left=`${(p.x*.5+.5)*host.current.clientWidth}px`;el.style.top=`${(-p.y*.5+.5)*host.current.clientHeight}px`;el.style.setProperty('--label-align',p.x>.5?'-85%':p.x<-.5?'-15%':'-50%');el.style.visibility=!s.motion&&visible&&Math.abs(p.x)<.96&&Math.abs(p.y)<.90?'visible':'hidden';
   });renderer.render(world,camera);
  };frame=requestAnimationFrame(draw);
  return()=>{s.disposed=true;cancelAnimationFrame(frame);window.removeEventListener('resize',resize);window.removeEventListener('keydown',key);el.removeEventListener('pointerdown',down);el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);el.removeEventListener('wheel',wheel);s.cache.forEach(p=>p.then(t=>t?.dispose()).catch(()=>{}));geometry.dispose();baseMaterial.dispose();blendMaterial.dispose();renderer.dispose();el.replaceChildren();apiRef.current=null};
 },[]);
 useEffect(()=>{engine.current?.go(nodeId)},[nodeId]);
 return <><div className="tour-panorama" ref={host} tabIndex={0} role="region" aria-label={`${nodeId} ${nodes[nodeId].name} — drag to look around from this walking stop`}/><div className={`tour-anchors ${walking?'is-walking':''}`}>{anchors.map((a,i)=><div key={`${nodeId}-${a.id}`} className={`tour-anchor ${a.kind||''}`} ref={el=>anchorRefs.current[i]=el}>{a.element}</div>)}</div>{error&&<div className="tour-error" role="alert">{error}</div>}</>;
}
