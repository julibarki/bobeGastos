// Base de datos falsa en memoria que imita a claude.use("db"), para probar la app sin conexión.
(function(){
  const d=new Date(),hoy=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const S={gastos:{},pagos:{},rates:{}};S.rates[hoy]={fecha:hoy,compra:1605,venta:1655};
  const L={gastos:[],pagos:[],rates:[]};let n=0;
  const snap=c=>({docs:Object.entries(S[c]).map(([id,x])=>({id,exists:true,data:()=>x})),metadata:{fromCache:false,hasPendingWrites:false}});
  const emit=c=>L[c].forEach(f=>f(snap(c)));
  const ref=(c,id)=>({id,set:async x=>{S[c][id]=x;emit(c)},delete:async()=>{delete S[c][id];emit(c)}});
  window.claude={use:async name=>name!=='db'?null:{
    collection:c=>({doc:id=>ref(c,id||('t'+(n++))),onSnapshot:f=>{L[c].push(f);setTimeout(()=>f(snap(c)),30);return()=>{}}}),
    doc:p=>{const [c,id]=p.split('/');return ref(c,id)}}};
})();
