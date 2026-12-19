export const BAY_CAPACITY=5;
const anchors={
 gems:[{u:.041,v:.600},{u:.105,v:.640},{u:.179,v:.613},{u:.397,v:.680},{u:.321,v:.720}],
 jewellery:[{u:.303,v:.650},{u:.399,v:.676},{u:.563,v:.637},{u:.655,v:.617},{u:.819,v:.505}]
};
export const getHallProducts=(products,hall)=>products.filter(p=>p.hall===hall);
export const getBayCount=(products,hall)=>Math.max(3,Math.ceil(getHallProducts(products,hall).length/BAY_CAPACITY));
export function getBaySlots(products,hall,bay=0){
 if(!anchors[hall])return [];
 const items=getHallProducts(products,hall).slice(bay*BAY_CAPACITY,(bay+1)*BAY_CAPACITY);
 return Array.from({length:BAY_CAPACITY},(_,i)=>({
  ...anchors[hall][i],...items[i]?.anchor,
  product:items[i]||null,
  name:items[i]?.name||`Reserved display ${bay*BAY_CAPACITY+i+1}`,
  id:items[i]?.id||`${hall}-reserved-${bay*BAY_CAPACITY+i+1}`
 }));
}
