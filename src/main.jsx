import {assetUrl} from './asset-url';
import React,{useRef,useState,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {ArrowLeft,ArrowRight,ArrowUp,ArrowDown,ChevronRight,Gem,Diamond,Map as MapIcon,ShoppingBag,Info,Plus,Minus,RotateCcw,Maximize,ChevronLeft} from 'lucide-react';
import Building from './Building';
import TourViewer from './TourViewer';
import {nodes,routes,edges,notes,backNode,forwardNode,floorPosition} from './walking';
import {baySlots,bayCount,readCart,shopConfig} from './catalog';
import {GuideMap,ProductView,CartPanel} from './ShopUI';
import './style.css';
import './shop.css';
import './walking.css';
function App(){
 const [nodeId,setNodeId]=useState('E1'),[outside,setOutside]=useState(true),[walking,setWalking]=useState(false),[departing,setDeparting]=useState(false);
 const [guide,setGuide]=useState(false),[productId,setProductId]=useState(null),[cartOpen,setCartOpen]=useState(false),[note,setNote]=useState(null),[browse,setBrowse]=useState(false),[bay,setBay]=useState(0);
 const [cart,setCart]=useState(readCart),[cartWarning,setCartWarning]=useState('');
 const view=useRef(),breadcrumbRef=useRef(),history=useRef([]),locked=useRef(false),timers=useRef([]),live=useRef({nodeId,outside});live.current={nodeId,outside};
 const node=nodes[nodeId],modal=guide||productId!==null||cartOpen,slots=baySlots(node.hall,bay),cartCount=Object.values(cart).reduce((sum,n)=>sum+n,0);
 const later=(fn,ms)=>{const id=setTimeout(fn,ms);timers.current.push(id);return id};
 useEffect(()=>()=>timers.current.forEach(clearTimeout),[]);
 useEffect(()=>{const el=breadcrumbRef.current;if(el)el.scrollLeft=el.scrollWidth},[nodeId]);
 useEffect(()=>{try{localStorage.setItem('gdi-enquiry-cart',JSON.stringify(cart));setCartWarning('')}catch{setCartWarning('Cart cannot be saved on this device. Keep this tab open.')}},[cart]);
 const addToCart=id=>setCart(previous=>({...previous,[id]:Math.min(99,(previous[id]||0)+1)}));
 const updateCart=(id,quantity)=>setCart(previous=>{const next={...previous};if(quantity<=0)delete next[id];else next[id]=Math.min(99,quantity);return next});
 const openProduct=id=>{setBrowse(false);setProductId(id)};
 const closeOverlays=()=>{setGuide(false);setProductId(null);setCartOpen(false);setBrowse(false);setNote(null)};
 const arrive=id=>{if(id===live.current.nodeId){locked.current=false;setWalking(false)}};
 const walk=(id,{back=false,direct=false}={})=>{
  if(locked.current||!nodes[id])return;
  closeOverlays();
  const previous=live.current.nodeId;
  if(direct)history.current=[];else if(back){if(history.current.at(-1)===id)history.current.pop();else history.current=[]}else if(id!==previous)history.current.push(previous);
  setBay(0);
  const change=()=>{setOutside(false);setDeparting(false);if(id===previous){locked.current=false;setWalking(false)}else{locked.current=true;setWalking(true);setNodeId(id)}};
  if(outside){locked.current=true;setDeparting(true);later(change,400)}else change();
 };
 const returnFront=()=>{if(locked.current)return;closeOverlays();setDeparting(false);setOutside(true);setWalking(false);history.current=[]};
 const back=()=>{if(bay>0){setBay(bay-1);return}const previous=history.current.at(-1)||backNode(nodeId);if(previous)walk(previous,{back:true});else returnFront()};
 const next=forwardNode(nodeId);
 const travel=destination=>destination.front?returnFront():walk(destination.nodeId,{direct:true});
 const enterShop=()=>{history.current=[];setOutside(false);setDeparting(false);setBay(0);if(nodeId!=='E1'){setWalking(true);locked.current=true;setNodeId('E1')}};
 const otherHall=()=>walk(node.hall==='gems'?'J1':'G1');
 const fullscreen=()=>{if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});else document.documentElement.requestFullscreen?.().catch(()=>{})};
 const makeFloor=edge=>{
  const selected=note===edge.id;const Icon=edge.kind==='back'?ArrowDown:edge.kind==='left'?ArrowLeft:edge.kind==='right'?ArrowRight:ArrowUp;
  return {id:edge.id,kind:'floor-anchor',...floorPosition(nodeId,edge),element:<button className={`floor-dot ${selected?'note-open':''} ${edge.kind}`} aria-label={`Walk to ${edge.to}: ${edge.label}`} disabled={walking} onPointerEnter={()=>setNote(edge.id)} onFocus={()=>setNote(edge.id)} onClick={()=>{setNote(edge.id);walk(edge.to,{back:edge.kind==='back'})}}><span className="floor-orb"><Icon size={21}/></span><span className="anchor-label"><b>{edge.to}</b>{edge.label}</span></button>};
 };
 const anchors=(edges[nodeId]||[]).map(makeFloor);
 for(const item of notes[nodeId]||[])anchors.push({...item,kind:'photo-note',element:<button className={`wall-note ${note===item.id?'note-open':''}`} aria-label={item.name} onClick={()=>setNote(note===item.id?null:item.id)}><Info size={15}/><span className="anchor-label">{item.name}</span></button>});
 if(nodeId==='E3')for(const [id,label,offset] of [['G1','GEMS',-.23],['J1','JEWELLERY',.23]])anchors.push({id:`door-${id}`,kind:'door-anchor',yaw:node.pose.yaw+offset,pitch:node.pose.pitch+.08,element:<button className="tour-door" onClick={()=>walk(id)} aria-label={`Enter ${label} doorway`}><span>{label==='GEMS'?<Gem size={28}/>:<Diamond size={28}/>}</span><strong>{label==='GEMS'?'← GEMS':'JEWELLERY →'}</strong></button>});
 if(nodeId==='G4'||nodeId==='J4'){
  const prefix=node.hall==='gems'?'G':'J';
  for(const [index,side] of [[1,'L'],[3,'R']]){const slot=slots[index];anchors.push({id:`shelf-${side}`,u:slot.u,v:slot.v,kind:'shelf-anchor',element:<button className="shelf-note" aria-label={`Approach ${side==='L'?'left':'right'} ${node.hall} showcase`} onClick={()=>walk(`${prefix}4${side}`)}><Gem size={19}/><span className="anchor-label">{side==='L'?slots[0].name+' shelf':'Right showcase'} · walk closer</span></button>})}
 }
 if(node.shelf)for(const [index,slot] of slots.entries()){
  if(node.indices&&!node.indices.includes(index))continue;
  anchors.push({id:slot.id,u:slot.u,v:slot.v,kind:'product-anchor',element:<button className={`product-dot ${!slot.product?'reserved':''} ${note===slot.id?'note-open':''}`} aria-label={slot.name} onClick={()=>slot.product?openProduct(slot.id):setNote(note===slot.id?null:slot.id)}><span/><span className="anchor-label">{slot.name}</span></button>});
 }
 const route=node.hall==='entrance'?routes.entrance:[...routes.entrance,...routes[node.hall]];
 let currentIndex=route.indexOf(nodeId);if(currentIndex===-1)currentIndex=route.indexOf(node.hall==='gems'?'G4':'J4');
 const crumbs=route.slice(0,currentIndex+1);if(!crumbs.includes(nodeId))crumbs.push(nodeId);
 return <main className={`walking-tour ${outside?'tour-outside':''} ${walking?'tour-in-motion':''}`}>
  <div className="tour-interior" inert={outside||modal?true:undefined} aria-hidden={outside||modal?true:undefined}>
   <TourViewer nodeId={nodeId} anchors={anchors} onArrive={arrive} walking={walking} blocked={outside||modal||walking} apiRef={view}/>
   <div className="tour-top"><a className="tour-brand glass" href="#entrance" onClick={e=>{e.preventDefault();walk('E1',{direct:true})}}><img src={assetUrl('/images/logo.png')} alt={shopConfig.shopName}/><span>{shopConfig.shopName}</span></a><div className="tour-node-badge glass" aria-live="polite"><b>{nodeId}</b><span>{node.name}</span></div></div>
   <nav ref={breadcrumbRef} className="tour-breadcrumb glass" aria-label="Your walking route"><button onClick={returnFront}>Building</button>{crumbs.map(id=><React.Fragment key={id}><ChevronRight size={10}/><button aria-current={id===nodeId?'location':undefined} onClick={()=>walk(id,{direct:true})}>{id} {nodes[id].name}</button></React.Fragment>)}</nav>
   <button className="tour-other-hall glass" onClick={otherHall} disabled={walking}>{node.hall==='gems'?'Jewellery Hall':'Gems Hall'}<ArrowRight size={14}/></button>
   <div className="tour-walkbar glass"><button className="tour-back" onClick={back} disabled={walking}><ArrowLeft size={17}/>Back</button><span className="tour-step-status"><b>{nodeId}</b><span>{walking?'Walking…':node.shelf?'SHELF VIEW':'WALKING STOP'}</span></span>{next?<button className="tour-forward" onClick={()=>walk(next)} disabled={walking}>Walk Inside<ArrowRight size={17}/></button>:node.shelf?<button className="tour-forward" onClick={()=>walk(node.hall==='gems'?'G4':'J4')} disabled={walking}>Showcase row<ArrowRight size={16}/></button>:<button className="tour-forward" onClick={()=>walk('G1')} disabled={walking}>Gems Hall<ArrowRight size={17}/></button>}</div>
   <div className="tour-tools glass"><button aria-label="Zoom in" onClick={()=>view.current?.zoom(-3)}><Plus size={15}/></button><button aria-label="Zoom out" onClick={()=>view.current?.zoom(3)}><Minus size={15}/></button><button aria-label="Reset node view" onClick={()=>view.current?.reset()}><RotateCcw size={15}/></button><button aria-label="Toggle fullscreen" onClick={fullscreen}><Maximize size={15}/></button></div>
   <span className="tour-floor-hint">{walking?'Moving to the next walking stop…':'Click a glowing floor dot to walk · Drag to look around'}</span>
   {node.shelf&&<>
    <section className="bay-toolbar glass" aria-label="Showcase display bays"><button aria-label="Previous showcase bay" disabled={bay===0} onClick={()=>{setBay(bay-1);setBrowse(false)}}><ChevronLeft size={17}/></button><div><span>{node.hall==='gems'?'GEM':'JEWELLERY'} SHELF</span><strong>Bay {String(bay+1).padStart(2,'0')} <small>/ {String(bayCount(node.hall)).padStart(2,'0')}</small></strong></div><button aria-label="Next showcase bay" disabled={bay===bayCount(node.hall)-1} onClick={()=>{setBay(bay+1);setBrowse(false)}}><ChevronRight size={17}/></button><i/><button className="browse-bay" aria-expanded={browse} onClick={()=>setBrowse(v=>!v)}>Collection ({slots.filter(s=>s.product).length})</button></section>
    {browse&&<section className="bay-collection glass" aria-label="Products in this shelf"><div><h2>On this shelf</h2><button className="close-browse" aria-label="Close collection list" onClick={()=>setBrowse(false)}>×</button></div>{slots.filter(s=>s.product).map(slot=><button key={slot.id} onClick={()=>openProduct(slot.id)}><img src={slot.product.image} alt=""/><span>{slot.name}</span><ArrowRight size={16}/></button>)}{!slots.some(s=>s.product)&&<p>Reserved for future catalogue entries.</p>}</section>}
   </>}
  </div>
  {outside&&<div className={`tour-building-wrapper ${departing?'departing':''}`}><Building onEnter={enterShop}/></div>}
  <div className={`shop-global-actions ${outside?'on-front':''}`}><button className="global-guide glass" aria-label="Open shop guide" onClick={()=>{setProductId(null);setCartOpen(false);setGuide(true)}}><MapIcon size={21}/><span>GUIDE</span></button><button className="global-cart glass" aria-label={`Open cart, ${cartCount} items`} onClick={()=>{setProductId(null);setGuide(false);setCartOpen(true)}}><ShoppingBag size={18}/><span>Cart</span><b>{cartCount}</b></button></div>
  {guide&&<GuideMap outside={outside} nodeId={nodeId} onTravel={travel} onClose={()=>setGuide(false)}/>}
  {productId&&<ProductView id={productId} onClose={()=>setProductId(null)} onChange={setProductId} onAdd={addToCart} cart={cart} onGuide={()=>{setProductId(null);setGuide(true)}}/>}
  {cartOpen&&<CartPanel cart={cart} onChange={updateCart} onClose={()=>setCartOpen(false)} onGuide={()=>{setCartOpen(false);setGuide(true)}}/>}
  {cartWarning&&<p className="cart-storage-warning" role="status">{cartWarning}</p>}
 </main>;
}
createRoot(document.getElementById('root')).render(<App/>);
