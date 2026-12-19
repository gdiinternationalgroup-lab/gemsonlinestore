import {assetUrl} from './asset-url.js';
// Street View-style route graph. Reused photos represent simulated stops, not
// newly photographed viewpoints. World anchors are attached to each node view.
const node=(id,name,hall,step,texture,yaw=0,fov=70,extra={})=>({id,name,hall,step,texture,pose:{yaw,pitch:0,fov},...extra});
export const nodes={
 E1:node('E1','Entrance door inside','entrance',0,'entrance',.94,72),
 E2:node('E2','Reception / sitting area','entrance',0,'entrance',.94,70),
 E3:node('E3','Two hall doorways','entrance',0,'entrance',.94,68),
 G1:node('G1','Gems doorway','gems',0,'gems-history',1.38,72),
 G2:node('G2','History wall area','gems',0,'gems-history',1.38,70),
 G3:node('G3','Mining wall area','gems',1,'gems-mining',1.5,70),
 G4:node('G4','Gem showcases row','gems',2,'gems',1.65,72),
 G5:node('G5','Close to gem shelf','gems',2,'gems',-1.65,66,{shelf:true}),
 G4L:node('G4L','Left gem showcase','gems',2,'gems',-2.1,66,{shelf:true,indices:[0,1]}),
 G4R:node('G4R','Right gem showcase','gems',2,'gems',-.65,66,{shelf:true,indices:[2,3,4]}),
 J1:node('J1','Jewellery doorway','jewellery',0,'jewellery-craftsmanship',2.35,72),
 J2:node('J2','Craftsmanship wall area','jewellery',0,'jewellery-craftsmanship',2.35,70),
 J3:node('J3','Industry wall area','jewellery',1,'jewellery-industry',1.65,70),
 J4:node('J4','Jewellery showcases row','jewellery',2,'jewellery',2.0,72),
 J5:node('J5','Close to jewellery shelf','jewellery',2,'jewellery',0,66,{shelf:true}),
 J4L:node('J4L','Left jewellery showcase','jewellery',2,'jewellery',-1.1,66,{shelf:true,indices:[0,1]}),
 J4R:node('J4R','Right jewellery showcase','jewellery',2,'jewellery',.7,66,{shelf:true,indices:[2,3,4]})
};
export const routes={entrance:['E1','E2','E3'],gems:['G1','G2','G3','G4','G5'],jewellery:['J1','J2','J3','J4','J5']};
const edge=(to,label,offset=0,pitch=-.29,kind='forward')=>({to,label,offset,pitch:Math.max(pitch,-.34),kind,id:`walk-${to}`});
export const edges={
 E1:[edge('E2','Walk to reception',0,-.30)],
 E2:[edge('E1','Back to entrance door',-.23,-.40,'back'),edge('E3','Walk to the two hall doorways',.18,-.29)],
 E3:[edge('E2','Back to reception',0,-.43,'back'),edge('G1','GEMS · left doorway',-.23,-.26,'left'),edge('J1','JEWELLERY · right doorway',.23,-.26,'right')],
 G1:[edge('E3','Back to hall doorways',-.22,-.39,'back'),edge('G2','History wall area',.10,-.29)],
 G2:[edge('G1','Back to Gems doorway',-.23,-.40,'back'),edge('G3','Mining wall area',.14,-.29)],
 G3:[edge('G2','Back to History wall',-.23,-.40,'back'),edge('G4','Gem Showcases',.14,-.29)],
 G4:[edge('G3','Back to Mining wall',0,-.43,'back'),edge('G5','Approach gem shelf',0,-.25),edge('G4L','Left gem showcase',-.25,-.33,'left'),edge('G4R','Right gem showcase',.25,-.33,'right')],
 G5:[edge('G4','Back to gem showcases row',0,-.35,'back'),edge('G4L','Left gem showcase',-.23,-.25,'left'),edge('G4R','Right gem showcase',.23,-.25,'right')],
 G4L:[edge('G4','Back to gem showcases row',-.16,-.39,'back'),edge('G5','Full gem shelf',.15,-.25)],
 G4R:[edge('G4','Back to gem showcases row',-.16,-.39,'back'),edge('G5','Full gem shelf',.15,-.25)],
 J1:[edge('E3','Back to hall doorways',-.22,-.39,'back'),edge('J2','Craftsmanship wall area',.10,-.29)],
 J2:[edge('J1','Back to Jewellery doorway',-.23,-.40,'back'),edge('J3','Industry wall area',.14,-.29)],
 J3:[edge('J2','Back to Craftsmanship wall',-.23,-.40,'back'),edge('J4','Jewellery Showcases',.14,-.29)],
 J4:[edge('J3','Back to Industry wall',0,-.43,'back'),edge('J5','Approach jewellery shelf',0,-.25),edge('J4L','Left jewellery showcase',-.25,-.33,'left'),edge('J4R','Right jewellery showcase',.25,-.33,'right')],
 J5:[edge('J4','Back to jewellery showcases row',0,-.35,'back'),edge('J4L','Left jewellery showcase',-.23,-.25,'left'),edge('J4R','Right jewellery showcase',.23,-.25,'right')],
 J4L:[edge('J4','Back to jewellery showcases row',-.16,-.39,'back'),edge('J5','Full jewellery shelf',.15,-.25)],
 J4R:[edge('J4','Back to jewellery showcases row',-.16,-.39,'back'),edge('J5','Full jewellery shelf',.15,-.25)]
};
export const notes={
 E2:[{id:'entrance-photo',name:'Sapphire wall display',u:.20,v:.41},{id:'reception-counter',name:'Reception counter',u:.49,v:.65}],
 G2:[{id:'ratnapura-photo',name:'History photo · Ratnapura gem lands',u:.08,v:.40},{id:'trading-photo',name:'History photo · old gem trading',u:.22,v:.42},{id:'sapphire-photo',name:'History photo · Sri Lankan sapphires',u:.33,v:.43}],
 G3:[{id:'pit-photo',name:'Mining photo · gem pits in Sri Lanka',u:.105,v:.44},{id:'washing-photo',name:'Mining photo · washing gravel, Ratnapura',u:.248,v:.44},{id:'finding-photo',name:'Mining photo · finding rough gems',u:.38,v:.44},{id:'collection-photo',name:'Mining photo · daily gem collection',u:.905,v:.44}],
 J2:[{id:'goldsmith-photo',name:'Craftsmanship photo · goldsmith at work',u:.12,v:.42},{id:'cutting-photo',name:'Craftsmanship photo · cutting and polishing',u:.38,v:.43},{id:'setting-photo',name:'Craftsmanship photo · stone setting',u:.56,v:.44}],
 J3:[{id:'workshop-photo',name:'Industry photo · jewellery workshop',u:.08,v:.40},{id:'quality-photo',name:'Industry photo · quality checking',u:.22,v:.42},{id:'polishing-photo',name:'Industry photo · polishing jewellery',u:.35,v:.44}]
};
export const backNode=id=>edges[id]?.find(e=>e.kind==='back')?.to||null;
export const forwardNode=id=>edges[id]?.find(e=>e.kind==='forward')?.to||null;
export function sourceUrl(texture){return assetUrl(['entrance','gems','jewellery'].includes(texture)?`/images/${texture}.webp`:`/images/halls/${texture}.webp`)}
export const guideNode=destination=>{
 if(destination.front)return null;
 if(destination.nodeId)return destination.nodeId;
 if(destination.hall==='entrance')return 'E1';
 return ({gems:['G2','G3','G4'],jewellery:['J2','J3','J4']})[destination.hall]?.[destination.step||0]||'E1';
};

// Pixel-relative floor calibration: markers sit on visible aisle tiles, not
// on counter fronts. A small downward gaze is natural at eye height; no roll.
for(const id of ['E1','E2','E3'])nodes[id].pose.pitch=-.22;
for(const id of ['G1','G2','G3','G4'])nodes[id].pose.pitch=-.12;
for(const id of ['J1','J2','J3','J4'])nodes[id].pose.pitch=-.25;
export function floorPosition(id,edge){
 const hall=nodes[id].hall;
 let u=.65,v=.70;
 if(hall==='gems'){
  if(nodes[id].texture==='gems-history'){u=.73;v=.66}
  else if(nodes[id].texture==='gems-mining'){u=.75;v=.66}
  else {u=.77;v=.635}
 }else if(hall==='jewellery'){
  if(nodes[id].texture==='jewellery-craftsmanship'){u=.875;v=.70}
  else if(nodes[id].texture==='jewellery-industry'){u=.76;v=.70}
  else {u=.82;v=.70}
 }
 if(edge.kind==='left')u-=.032;
 if(edge.kind==='right')u+=.032;
 if(edge.kind==='back'){u-=.018;v+=.02}
 return {u,v};
}
