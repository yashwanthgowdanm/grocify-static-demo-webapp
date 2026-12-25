/* Pure helpers for sharing, backup and the dinner planner. Tested with Node. */
(function(root){
"use strict";
const txt=(v,n)=>String(v==null?"":v).slice(0,n);
const num=(v,d,max)=>{const n=Number(v);return isFinite(n)&&n>0?Math.min(n,max):d;};
function encodeList(name,items){
  const o={v:1,n:txt(name,30),i:items.slice(0,150).map(i=>[i.name,+i.qty||1,i.unit||"",Math.round(+i.price||0),i.ck||0])};
  let s="";new TextEncoder().encode(JSON.stringify(o)).forEach(b=>{s+=String.fromCharCode(b)});
  return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
/* cat(key) returns the catalog entry, so emoji and aisle always come from this app, never from the link. */
function decodeList(code,cat){
  try{
    const b=atob(code.replace(/-/g,"+").replace(/_/g,"/"));
    const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(b,c=>c.charCodeAt(0))));
    if(o.v!==1||!Array.isArray(o.i))return null;
    return{name:txt(o.n,30)||"Shared",items:o.i.slice(0,150).map(x=>{const c=typeof x[4]==="string"?cat(x[4]):null;return{name:txt(x[0],60),qty:num(x[1],1,999),unit:txt(x[2],20),price:num(x[3],0,100000),ck:c?c.k:null,emoji:c?c.e:"🛒",cat:c?c.c:"Other",size:null};}).filter(x=>x.name)};
  }catch(e){return null;}
}
const obj=x=>x&&typeof x==="object"&&!Array.isArray(x);
function readBackup(text){
  try{const o=JSON.parse(text);if(!obj(o)||o.app!=="grocify"||!obj(o.data)||!Array.isArray(o.data.items)||!Array.isArray(o.data.trips))return null;
    const d=o.data,id=()=>Math.random().toString(36).slice(2,12);
    const item=i=>({id:id(),name:txt(i.name,60),emoji:txt(i.emoji,8),cat:txt(i.cat,30)||"Other",unit:txt(i.unit,20),qty:num(i.qty,1,999),price:num(i.price,0,100000),ck:i.ck?txt(i.ck,30):null,size:null,done:!!i.done,list:txt(i.list,30)||"Weekly",addedBy:"me",addedAt:num(i.addedAt,Date.now(),1e14),saved:num(i.saved,0,100000)});
    return{items:d.items.filter(obj).slice(0,1000).map(item).filter(i=>i.name),
      trips:d.trips.filter(obj).slice(0,1000).map(t=>({id:id(),date:num(t.date,Date.now(),1e14),total:num(t.total,0,1e7),saved:num(t.saved,0,1e7),sample:!!t.sample,items:(Array.isArray(t.items)?t.items:[]).filter(obj).slice(0,300).map(i=>({name:txt(i.name,60),ck:i.ck?txt(i.ck,30):null,cat:txt(i.cat,30)||"Other",price:num(i.price,0,100000),qty:num(i.qty,1,999)}))})),
      skips:(Array.isArray(d.skips)?d.skips:[]).filter(obj).slice(0,1000).map(s=>({id:id(),name:txt(s.name,60),ck:s.ck?txt(s.ck,30):null,price:num(s.price,0,100000),at:num(s.at,Date.now(),1e14),by:"me"})),
      settings:{weeklyBudget:num(d.settings&&d.settings.weeklyBudget,0,1e7),guard:!(d.settings&&d.settings.guard===false),lists:(d.settings&&Array.isArray(d.settings.lists)?d.settings.lists:["Weekly"]).slice(0,30).map(x=>txt(x,30)).filter(Boolean)},
      profile:{diet:["any","vegetarian","eggetarian","vegan"].includes(d.profile&&d.profile.diet)?d.profile.diet:"any",allergens:(d.profile&&Array.isArray(d.profile.allergens)?d.profile.allergens:[]).map(x=>txt(x,20)),goals:(d.profile&&Array.isArray(d.profile.goals)?d.profile.goals:[]).map(x=>txt(x,20))}};
  }catch(e){return null;}
}
/* Pick meals that add the least cost, reusing what is at home or already bought for an earlier meal. */
function planMeals(recipes,have,priceOf,days,budget){
  const got=new Set(have),left=recipes.slice(),meals=[];let cost=0;const buy=[];
  while(meals.length<days&&left.length){
    const best=left.map(r=>{const miss=r.i.filter(k=>!got.has(k));return{r,miss,c:miss.reduce((a,k)=>a+priceOf(k),0)};}).sort((a,b)=>a.c-b.c||b.r.i.length-a.r.i.length)[0];
    if(budget&&cost+best.c>budget)break;
    left.splice(left.indexOf(best.r),1);best.miss.forEach(k=>{got.add(k);buy.push(k);});cost+=best.c;meals.push({n:best.r.n,e:best.r.e,cost:best.c});
  }
  return{meals,buy,cost,short:days-meals.length};
}
const api={encodeList,decodeList,readBackup,planMeals};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.GX=api;
})(typeof window!=="undefined"?window:this);
