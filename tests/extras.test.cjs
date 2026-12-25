const test=require("node:test"),assert=require("node:assert"),X=require("../js/extras.js");
const cat=k=>k==="milk"?{k:"milk",e:"🥛",c:"Dairy & Eggs"}:null;
test("shared list round-trips",()=>{const r=X.decodeList(X.encodeList("Diwali 🪔",[{name:"Milk",qty:2,unit:"1 L",price:56,ck:"milk"},{name:"ಬೆಲ್ಲ",qty:1}]),cat);assert.equal(r.name,"Diwali 🪔");assert.equal(r.items[0].cat,"Dairy & Eggs");assert.equal(r.items[1].name,"ಬೆಲ್ಲ");});
test("bad links are refused",()=>{assert.equal(X.decodeList("nope!",cat),null);assert.equal(X.decodeList(btoa('{"v":2}'),cat),null);});
test("strange numbers are made safe",()=>{const r=X.decodeList(btoa(JSON.stringify({v:1,n:"x",i:[["a",-4,"","zz","hack"]]})),cat);assert.deepEqual([r.items[0].qty,r.items[0].price,r.items[0].ck],[1,0,null]);});
test("backup is checked before use",()=>{assert.equal(X.readBackup("{}"),null);const b=X.readBackup(JSON.stringify({app:"grocify",data:{items:[{name:"Rice",qty:1,price:60}],trips:[],profile:{diet:"<b>"}}}));assert.equal(b.items[0].list,"Weekly");assert.equal(b.profile.diet,"any");});
test("dinner plan reuses ingredients and respects budget",()=>{
  const p={rice:60,onion:30,dal:100,paneer:200},R=[{n:"A",e:"",i:["rice","onion"]},{n:"B",e:"",i:["dal","onion"]},{n:"C",e:"",i:["paneer","rice"]}];
  const r=X.planMeals(R,["rice"],k=>p[k],3,140);assert.deepEqual(r.meals.map(m=>m.n),["A","B"]);assert.equal(r.cost,130);assert.deepEqual(r.buy,["onion","dal"]);assert.equal(r.short,1);
});
