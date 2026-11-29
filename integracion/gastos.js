'use strict';
/* MI BOWLING 3.3.47 · Gastos de cada competición (solo los del usuario).
 * Cada gasto: {id, cat, concepto, cents, fecha, paga:'yo'|'club'|'adelanto', cobrado:boolean}.
 *  - yo: gasto propio.
 *  - club: lo paga directamente el club/federación (no cuesta, se registra).
 *  - adelanto: lo pago yo y el club me lo devuelve (pendiente hasta «cobrado»).
 * Importes en céntimos (enteros) para evitar errores de redondeo. Funciones puras. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MiBowlingGastos=api;})(globalThis,function(){
 const CATS={hotel:'Alojamiento',gasolina:'Combustible',peajes:'Peajes y parking',transporte:'Avión, tren o bus',comida:'Comidas',inscripcion:'Inscripción',lineas:'Líneas y partidas',material:'Material',otros:'Otros'};
 const PAGA={yo:'Lo pago yo',adelanto:'Adelanto (me lo devuelve el club)',club:'Lo paga el club'};
 function parse(v){let s=String(v??'').trim().replace(/[€\s]/g,'');if(!s)return null;
  if(/,\d{1,2}$/.test(s))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');else s=s.replace(/,/g,'');
  const n=Number(s);if(!Number.isFinite(n)||n<0||n>1e6)return null;return Math.round(n*100)}
 const fmt=c=>(Number(c||0)/100).toLocaleString('es-ES',{style:'currency',currency:'EUR',minimumFractionDigits:2,maximumFractionDigits:2});
 const input=c=>c==null?'':(c/100).toFixed(2).replace('.',',');
 function clean(g){return {id:String(g.id||''),cat:CATS[g.cat]?g.cat:'otros',concepto:String(g.concepto||'').slice(0,120),cents:Math.max(0,Math.round(Number(g.cents)||0)),fecha:/^\d{4}-\d{2}-\d{2}$/.test(g.fecha||'')?g.fecha:'',paga:PAGA[g.paga]?g.paga:'yo',cobrado:g.paga==='adelanto'&&!!g.cobrado}}
 // total: todo lo registrado · propio: lo que me cuesta de verdad · club: lo que asume el club (directo + adelantos)
 // pendiente: adelantos aún sin cobrar · desembolsado: lo que ha salido de mi bolsillo (propio + adelantos)
 function resumen(list){const r={n:0,total:0,propio:0,club:0,clubDirecto:0,adelantos:0,pendiente:0,cobrado:0,desembolsado:0,porCat:{}};
  for(const raw of list||[]){const g=clean(raw);r.n++;r.total+=g.cents;r.porCat[g.cat]=(r.porCat[g.cat]||0)+g.cents;
   if(g.paga==='yo'){r.propio+=g.cents;r.desembolsado+=g.cents}
   else if(g.paga==='club'){r.club+=g.cents;r.clubDirecto+=g.cents}
   else{r.club+=g.cents;r.adelantos+=g.cents;r.desembolsado+=g.cents;if(g.cobrado)r.cobrado+=g.cents;else r.pendiente+=g.cents}}
  return r}
 // Temporada: de septiembre a agosto («2026-2027»).
 const temporada=f=>{const m=/^(\d{4})-(\d{2})/.exec(f||'');if(!m)return '';const y=+m[1];return +m[2]>=9?`${y}-${y+1}`:`${y-1}-${y}`};
 return Object.freeze({CATS,PAGA,parse,fmt,input,clean,resumen,temporada});
});
