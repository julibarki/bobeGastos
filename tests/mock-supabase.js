// Imita a Supabase (funciones app_* con PIN 123456) y a las APIs del dólar, interceptando fetch.
(function(){
  const d=new Date(),hoy=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const G=[],P=[];let n=0;const r2=x=>Math.round(x*100)/100;
  const res=(o,st=200)=>Promise.resolve(new Response(JSON.stringify(o),{status:st,headers:{'Content-Type':'application/json'}}));
  window.fetch=(url,opt={})=>{
    if(url.includes('dolarapi.com'))return res({compra:1605,venta:1655,fechaActualizacion:hoy+'T15:00:00Z'});
    if(url.includes('argentinadatos.com'))return res({casa:'oficial',compra:1600,venta:1650,fecha:url.split('/oficial/')[1].replace(/\//g,'-')});
    const fn=url.split('/rpc/')[1];const b=JSON.parse(opt.body||'{}');
    if(b.p_pin!=='123456')return res({error:'PIN_INVALIDO'});
    if(fn==='app_datos')return res({gastos:G,pagos:P});
    if(fn==='app_guardar_gasto'){const g=b.g,t=r2(g.monto/g.dolar);const o={...g,id:g.id||('g'+(n++)),totalUsd:t,tiaUsd:r2(t/2)};const i=G.findIndex(x=>x.id===o.id);i<0?G.push(o):G.splice(i,1,o);return res(o)}
    if(fn==='app_guardar_pago'){const p={...b.p,id:b.p.id||('p'+(n++))};P.push(p);return res(p)}
    return res({ok:true});
  };
})();
