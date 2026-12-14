// Imita a google.script.run de Apps Script (con PIN 1234) para probar la versión de Google sin conexión.
(function(){
  const d=new Date(),hoy=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const G=[],P=[];let n=0;const r2=x=>Math.round(x*100)/100;
  const calc=(e,id)=>{const dol=Number(e.dolar)||1605,t=r2(e.monto/dol);return {...e,id,dolar:dol,fechaDolar:e.fechaDolar||e.fecha,totalUsd:t,tiaUsd:r2(t/2)}};
  const API={bootstrap:()=>({gastos:G.slice(),pagos:P.slice(),dolarHoy:{compra:1605,venta:1655,fecha:hoy},hoy,planilla:'https://docs.google.com/spreadsheets/d/ejemplo'}),
    getRate:f=>({compra:1605,venta:1655,fecha:f}),
    addExpense:e=>{const r=calc(e,'g'+(n++));G.push(r);return r},updateExpense:e=>calc(e,e.id),deleteExpense:()=>true,
    addPayment:p=>{const r={...p,id:'p'+(n++)};P.push(r);return r},updatePayment:p=>p,deletePayment:()=>true};
  const runner=(ok,ko)=>({withSuccessHandler:f=>runner(f,ko),withFailureHandler:f=>runner(ok,f),
    api:(pin,fn,args)=>setTimeout(()=>{if(pin!=='1234'){ko(new Error('Exception: PIN_INVALIDO'));return}try{ok(API[fn](...args))}catch(e){ko(e)}},100)});
  window.google={script:{run:runner(()=>{},()=>{})}};
})();
