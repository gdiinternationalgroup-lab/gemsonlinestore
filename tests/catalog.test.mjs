import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {getBaySlots,getBayCount,getHallProducts,BAY_CAPACITY} from '../src/catalog-core.js';
const data=JSON.parse(readFileSync(new URL('../src/data/products.json',import.meta.url),'utf8'));
const products=data.products;
test('Catalogue has unique IDs, valid hall assignments and original image files',()=>{
 assert.equal(new Set(products.map(p=>p.id)).size,products.length);
 for(const p of products){assert.ok(['gems','jewellery'].includes(p.hall));assert.ok(p.name);assert.match(p.image,/^\/images\/products\/[a-z0-9-]+\.webp$/);const image=new URL('../public'+p.image,import.meta.url);assert.ok(existsSync(image),p.image);const bytes=readFileSync(image);assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');assert.ok(p.priceLkr===null||(Number.isFinite(p.priceLkr)&&p.priceLkr>=0));}
});
test('Hall collections never mix and original first-bay coordinates remain fixed',()=>{
 assert.equal(getHallProducts(products,'gems').length,5);assert.equal(getHallProducts(products,'jewellery').length,5);
 for(const hall of ['gems','jewellery']){const slots=getBaySlots(products,hall);assert.equal(slots.length,BAY_CAPACITY);assert.ok(slots.every(s=>s.product.hall===hall));}
 assert.deepEqual({u:getBaySlots(products,'gems')[0].u,v:getBaySlots(products,'gems')[0].v},{u:.041,v:.600});
 assert.deepEqual({u:getBaySlots(products,'jewellery')[0].u,v:getBaySlots(products,'jewellery')[0].v},{u:.303,v:.650});
});
test('Reserved bays are empty and new entries automatically populate them',()=>{
 assert.equal(getBayCount(products,'gems'),3);
 assert.ok(getBaySlots(products,'gems',1).every(s=>s.product===null));
 const additional={id:'future-gem',hall:'gems',name:'Future gem',image:'/images/products/future-gem.webp'};
 const expanded=[...products,additional];assert.equal(getBaySlots(expanded,'gems',1)[0].product.id,'future-gem');
 const large=[...products,...Array.from({length:25},(_,i)=>({...additional,id:'future-'+i}))];assert.equal(getBayCount(large,'gems'),6);assert.equal(getBaySlots(large,'gems',5).filter(s=>s.product).length,5);
 assert.equal(getBaySlots(expanded,'jewellery',1)[0].product,null);
});
test('All carats and prices remain placeholders; Cat’s Eye assignment is flagged',()=>{
 assert.ok(products.every(p=>p.priceLkr===null&&p.caratWeight===null));
 assert.match(products.find(p=>p.id==='05-cats-eye').imageNote,/confirmation/);
 assert.equal(data.shopName,'GDI Gems & Jewellery Online Store Sri Lanka');
});
