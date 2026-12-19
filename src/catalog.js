import {assetUrl} from './asset-url';
import data from './data/products.json';
export const products=data.products.map(product=>({...product,image:assetUrl(product.image)}));
export const shopConfig=data;
export {BAY_CAPACITY} from './catalog-core.js';
import {getHallProducts,getBayCount,getBaySlots} from './catalog-core.js';
export const hallProducts=hall=>getHallProducts(products,hall);
export const bayCount=hall=>getBayCount(products,hall);
export const baySlots=(hall,bay=0)=>getBaySlots(products,hall,bay);
export const productById=id=>products.find(p=>p.id===id);
export function readCart(){
 try{const saved=JSON.parse(localStorage.getItem('gdi-enquiry-cart')||'{}');
  return Object.fromEntries(Object.entries(saved).filter(([id,q])=>productById(id)&&Number.isInteger(q)&&q>0&&q<=99));
 }catch{return {}}
}
export function enquiryLink(product){
 const number=String(data.whatsappNumber||'').replace(/\D/g,'');
 const text=`Hello ${data.shopName}, I would like to enquire about ${product.name} (${product.id}). Please confirm availability, specifications, certificate and price in LKR.`;
 return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
