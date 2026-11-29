'use strict';
/* MI BOWLING 3.3.44 · Lugares (boleras, hoteles…) y enlaces de navegación.
 * Funciones puras: leer coordenadas de un enlace de Google Maps, Apple Mapas o Waze y
 * construir los enlaces para abrir cada lugar en Google Maps, Apple Mapas o Waze. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MiBowlingLugares=api;})(globalThis,function(){
 const TIPOS={bolera:'Bolera',hotel:'Alojamiento',comida:'Restaurante',otro:'Otro'};
 const ok=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a)<=90&&Math.abs(b)<=180&&!(a===0&&b===0);
 const round=x=>Math.round(x*1e6)/1e6;
 // Coordenadas dentro de un enlace (no se consulta Internet: los enlaces cortos tipo maps.app.goo.gl no las traen).
 function coords(url){const s=String(url||'');let d=s;try{d=decodeURIComponent(s)}catch(e){}
  const pats=[/!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/,/@(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/,/[?&](?:q|ll|query|destination|daddr|sll|center)=(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/,/[?&]ll=(-?\d{1,2}\.\d+)%2C(-?\d{1,3}\.\d+)/i,/\/(?:place|search|dir)\/[^/]*?(-?\d{1,2}\.\d{3,}),\s*(-?\d{1,3}\.\d{3,})/,/^\s*(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)\s*$/];
  for(const p of pats){const m=d.match(p)||s.match(p);if(m){const a=Number(m[1]),b=Number(m[2]);if(ok(a,b))return {lat:round(a),lon:round(b)}}}
  return null}
 function cleanUrl(u){u=String(u||'').trim();const m=u.match(/https?:\/\/\S+/);return m?m[0].replace(/[)\].,;]+$/,''):''}
 const kindOf=u=>/waze\.com/i.test(u)?'waze':/maps\.apple\.com|apple\.co/i.test(u)?'apple':/google\.[a-z.]+\/maps|maps\.google|goo\.gl\/maps|maps\.app\.goo\.gl|g\.co\/kgs/i.test(u)?'google':'';
 function text(p){return [p.name,p.address].filter(Boolean).join(', ')}
 function links(p){const u=cleanUrl(p.url),k=kindOf(u),has=ok(Number(p.lat),Number(p.lon)),ll=has?Number(p.lat)+','+Number(p.lon):'',q=encodeURIComponent(text(p)||ll);
  if(!has&&!text(p)&&!u)return null;
  return {
   google:k==='google'?u:has?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(ll):'https://www.google.com/maps/search/?api=1&query='+q,
   apple:k==='apple'?u:has?'https://maps.apple.com/?ll='+encodeURIComponent(ll)+'&q='+encodeURIComponent(p.name||ll):'https://maps.apple.com/?q='+q,
   waze:k==='waze'?u:has?'https://waze.com/ul?ll='+encodeURIComponent(ll)+'&navigate=yes':'https://waze.com/ul?q='+q+'&navigate=yes'}}
 const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 // Lugar guardado que mejor encaja con la sede de una competición («Bowling Xanadú (Madrid)» → «Bowling Xanadú»).
 function match(places,venue,tipo){const v=norm(venue);if(!v)return null;const words=v.split(' ').filter(w=>w.length>3&&!['bowling','bolera','centro'].includes(w));
  let best=null,score=0;for(const p of places||[]){if(tipo&&p.type!==tipo)continue;const n=norm(p.name+' '+(p.address||''));const s=words.filter(w=>n.includes(w)).length;if(s>score){score=s;best=p}}
  return score>0?best:null}
 return Object.freeze({TIPOS,coords,cleanUrl,kindOf,links,match,norm});
});
