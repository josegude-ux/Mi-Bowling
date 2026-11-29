'use strict';
/* MI BOWLING · Pocket estimado con una sola excepción manual.
 * Por acuerdo: primera bola sin check => pocket supuesto 1–3 (diestro);
 * check «Entró 1–2» => cruce no pocket. Para zurdos se invierte el lado.
 * Nunca se infiere trayectoria a partir de los bolos derribados.
 * Puro, sin persistencia ni efectos externos.
 */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.MiBowlingPocketReal=Object.freeze(api);
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const CHOICES=Object.freeze(['1-3','1-2']);
 const clean=value=>CHOICES.includes(value)?value:null;
 const pocketSide=hand=>hand==='zurdo'?'1-2':'1-3';
 const crossSide=hand=>hand==='zurdo'?'1-3':'1-2';
 function analyze(throws,hand){
  const first=(Array.isArray(throws)?throws:[]).filter(r=>r&&r.ball===1&&r.frame>=1&&r.frame<=10&&!r.foul);
  const target=pocketSide(hand),crossSideValue=crossSide(hand);
  // 3.3.38 · Casos que nunca pueden ser pocket (decisión del usuario 28/11/2026): bola al canal (0 bolos)
  // y bolo 1 en pie tras la primera bola. Con anotación por cantidad solo se sabe el canal.
  const byCount=r=>r.pinDetail==='count'||typeof r.count==='number';
  const knocked=r=>byCount(r)?Number(r.count)||0:(Array.isArray(r.pins)?r.pins.length:0);
  const impossible=r=>knocked(r)===0||(!byCount(r)&&Array.isArray(r.pins)&&!r.pins.includes(1));
  const excluded=first.filter(impossible),valid=first.filter(r=>!impossible(r));
  const crosses=valid.filter(r=>clean(r.impactSide)===crossSideValue);
  const assumed=valid.filter(r=>clean(r.impactSide)===null);
  const explicit=valid.filter(r=>clean(r.impactSide)===target);
  const hit=assumed.length+explicit.length;
  // Diagnóstico antiguo: los bolos 1 y 3 derribados NO prueban pocket.
  const legacyHits=first.filter(r=>Array.isArray(r.pins)&&r.pins.includes(1)&&r.pins.includes(hand==='zurdo'?2:3)).length;
  // 3.3.45 · Plenos por tipo de entrada: en pocket y «pasados» (entró por el otro lado y fue pleno).
  const strike=r=>knocked(r)===10;
  const pocketRolls=valid.filter(r=>clean(r.impactSide)!==crossSideValue);
  const pocketStrikes=pocketRolls.filter(strike).length,crossStrikes=crosses.filter(strike).length;
  // Bolos que quedan tras una entrada en pocket que no fue pleno (solo con anotación por bolos).
  const leaveMap=new Map();for(const r of pocketRolls){if(strike(r)||byCount(r)||!Array.isArray(r.pins))continue;
   const left=[1,2,3,4,5,6,7,8,9,10].filter(p=>!r.pins.includes(p));if(!left.length)continue;const k=left.join('-');leaveMap.set(k,(leaveMap.get(k)||0)+1)}
  const leaves=[...leaveMap].map(([pins,n])=>({pins,n})).sort((a,b)=>b.n-a.n||a.pins.length-b.pins.length).slice(0,5);
  const pct=(a,b)=>b?Math.round(100*a/b):null;
  return {hit,total:first.length,rate:first.length?Math.round(100*hit/first.length):null,
   cross:crosses.length,assumed:assumed.length,confirmed:explicit.length,excluded:excluded.length,
   target,crossSide:crossSideValue,legacyHits,
   pocketStrikes,crossStrikes,strikes:pocketStrikes+crossStrikes,
   pocketStrikeRate:pct(pocketStrikes,pocketRolls.length),crossStrikeRate:pct(crossStrikes,crosses.length),
   crossShare:pct(crossStrikes,pocketStrikes+crossStrikes),
   effective:hit+crossStrikes,effectiveRate:pct(hit+crossStrikes,first.length),leaves};
 }
 return Object.freeze({CHOICES,clean,pocketSide,crossSide,analyze});
});
