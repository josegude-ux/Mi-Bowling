'use strict';
/* MI BOWLING · Resumen visual local: no persistencia, red ni modificación del agregado. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MiBowlingResumenVisual=Object.freeze(api)})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const P=[1,2,3,4,5,6,7,8,9,10],R=[[7,8,9,10],[4,5,6],[2,3],[1]];
 const pct=(n,d)=>d?Math.round(100*n/d):null,pc=v=>v==null?'—':v+'%',nf=v=>v==null?'—':v.toLocaleString('es-ES',{maximumFractionDigits:1});
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function build(a,ps,isSplit,scope){
  const scores=a.totals.map((v,i)=>({v,i,date:a.scoreGames[i]?._session?.date||''})).filter(x=>Number.isInteger(x.v)&&x.v>=0&&x.v<=300).sort((x,y)=>x.date.localeCompare(y.date)||x.i-y.i).map(x=>x.v);
  const groups=new Map();
  for(const o of a.opportunities){if(!o.left?.length||o.left.some(p=>!P.includes(p)))continue;const pins=[...new Set(o.left)].sort((x,y)=>x-y),key=pins.join('-'),g=groups.get(key)||{pins,n:0,hit:0};g.n++;if(o.converted)g.hit++;groups.set(key,g)}
  const leaves=[...groups.values()].sort((x,y)=>y.n-x.n||x.pins.join('-').localeCompare(y.pins.join('-'))).slice(0,5).map(x=>({...x,rate:pct(x.hit,x.n)}));
  const split=a.first.filter(r=>Array.isArray(r.pins)&&isSplit(P.filter(p=>!r.pins.includes(p)))).length;
  return {scope:String(scope||'').slice(0,160),count:scores.length,sum:scores.reduce((x,y)=>x+y,0),avg:scores.length?a.avg:null,best:scores.length?scores.reduce((x,y)=>Math.max(x,y)):null,worst:scores.length?scores.reduce((x,y)=>Math.min(x,y)):null,over200:scores.filter(x=>x>=200).length,chart:scores.slice(-12),exact:a.games.length,
   metrics:[{label:'Strikes',rate:pct(a.strikes.length,a.first.length),n:a.strikes.length,d:a.first.length},{label:'Spares',rate:pct(a.spare,a.opportunities.length),n:a.spare,d:a.opportunities.length},{label:'Splits',rate:pct(split,a.first.length),n:split,d:a.first.length}],
   pocket:{label:'Pocket estimado',rate:ps.total?(ps.rate??pct(ps.hit,ps.total)):null,n:ps.hit||0,d:ps.total||0,assumed:ps.assumed||0},carry:{label:'Carry · strikes en pocket',rate:ps.hit?(ps.pocketStrikeRate??null):null,n:ps.pocketStrikes??0,d:ps.hit||0},leaves};
 }
 const foot=m=>'Mejor '+nf(m.best)+' · Peor '+nf(m.worst)+' · 200+ '+m.over200+'/'+m.count+' · '+m.exact+'/'+m.count+' con detalle exacto de bolos.';
 const note=m=>'Strikes/splits: rack completo (incl. bonus). Spares: oportunidades de remate. Pocket incluye '+m.pocket.assumed+' entradas supuestas. Carry = strikes en pocket / entradas al pocket. — = sin datos.';
 const chartTitle=m=>m.count>12?'Últimas 12 por fecha · '+m.count+' en el filtro':'Puntuaciones de las partidas';
 function chart(m){
  if(!m.chart.length)return '<p>Sin partidas completas.</p>';
  const w=600,base=124,slot=w/m.chart.length;
  return '<svg viewBox="0 0 600 154" role="img" aria-label="Puntuaciones: '+m.chart.join(', ')+'">'+m.chart.map((v,i)=>'<rect x="'+(i*slot+slot*.14)+'" y="'+(base-v/3)+'" width="'+slot*.72+'" height="'+v/3+'" rx="3" fill="'+(v>=m.avg?'#f68b43':'#71717a')+'"/><text x="'+(i+.5)*slot+'" y="'+(base-v/3-5)+'" text-anchor="middle" fill="#fafafa" font-size="17" font-weight="700">'+v+'</text>').join('')+'<line x1="0" x2="600" y1="'+(base-m.avg/3)+'" y2="'+(base-m.avg/3)+'" stroke="#fafafa" stroke-dasharray="5 6" opacity=".8"/><text x="0" y="146" fill="#c5c5ce" font-size="15">Línea discontinua: media del filtro</text></svg>';
 }
 function rack(pins){return '<svg viewBox="0 0 92 70" role="img" aria-label="Bolos en pie: '+pins.join(', ')+'">'+R.map((row,j)=>row.map((p,i)=>'<circle cx="'+(46+(i-(row.length-1)/2)*19)+'" cy="'+(8+j*18)+'" r="7" fill="'+(pins.includes(p)?'#fafafa':'#3f3f46')+'" stroke="#71717a" stroke-width=".7"/>').join('')).join('')+'</svg>'}
 function html(m){
  const metric=(x,bar)=>'<div class="mb-r-stat"><span>'+x.label+'</span><strong>'+pc(x.rate)+'</strong><small>'+x.n+'/'+x.d+'</small>'+(bar?'<i aria-hidden="true"><b style="width:'+(x.rate??0)+'%"></b></i>':'')+'</div>';
  return '<div class="mb-r-scope">'+esc(m.scope)+'</div><div class="mb-r-kpis">'+[['Partidas',m.count],['Total bolos',nf(m.sum)],['Media',nf(m.avg)]].map(([l,v])=>'<div><span>'+l+'</span><strong>'+v+'</strong></div>').join('')+'</div><div class="mb-r-middle"><div class="mb-r-chart"><span>'+chartTitle(m)+'</span>'+chart(m)+'</div><div><div class="mb-r-triple">'+m.metrics.map(x=>metric(x,true)).join('')+'</div><div class="mb-r-double">'+metric(m.pocket,false)+metric(m.carry,false)+'</div></div></div><div class="mb-r-leaves-title">5 combinaciones más frecuentes · conversión</div><div class="mb-r-leaves">'+(m.leaves.length?m.leaves.map(x=>'<div class="mb-r-leave"><span>'+x.n+' '+(x.n===1?'vez':'veces')+'</span>'+rack(x.pins)+'<strong>'+pc(x.rate)+'</strong><small>'+x.hit+'/'+x.n+'</small></div>').join(''):'<p class="mb-r-empty">Sin spares con posiciones registradas.</p>')+'</div><div class="mb-r-foot">'+foot(m)+'</div><div class="mb-r-note">'+note(m)+'</div>';
 }
 function canvas(m,makeCanvas){
  const c=makeCanvas?makeCanvas():document.createElement('canvas');c.width=1684;c.height=1190;const x=c.getContext('2d',{alpha:false});if(!x)throw Error('Canvas no disponible');
  const C={bg:'#141416',tile:'#26262a',ink:'#fafafa',muted:'#c5c5ce',orange:'#f68b43',gray:'#71717a'};
  const rect=(a,b,w,h,color)=>{x.fillStyle=color;x.fillRect(a,b,w,h)};
  const txt=(v,a,b,size=30,color=C.ink,weight=500,align='left',max)=>{x.fillStyle=color;x.font=weight+' '+size+'px Arial,sans-serif';x.textAlign=align;if(max)x.fillText(String(v),a,b,max);else x.fillText(String(v),a,b);x.textAlign='left'};
  rect(0,0,c.width,c.height,C.bg);txt('MI BOWLING · RESUMEN',48,60,40,C.orange,800);txt(m.scope,48,105,27,C.muted,500,'left',1588);
  [['PARTIDAS',m.count],['TOTAL BOLOS',nf(m.sum)],['MEDIA',nf(m.avg)]].forEach(([l,v],i)=>{const a=48+i*536;rect(a,132,516,120,C.tile);txt(l,a+22,167,25,C.muted);txt(v,a+22,228,57,i===2?C.orange:C.ink,800)});
  const chartX=48,chartY=278,chartW=1000,base=660,chartH=300;rect(chartX,chartY,chartW,415,C.tile);txt(chartTitle(m),chartX+22,320,28,C.muted);
  if(m.chart.length){const slot=(chartW-44)/m.chart.length,avgY=base-m.avg/300*chartH;m.chart.forEach((v,i)=>{const a=chartX+22+i*slot+slot*.14,y=base-v/300*chartH;rect(a,y,slot*.72,base-y,v>=m.avg?C.orange:C.gray);txt(v,a+slot*.36,y-10,26,C.ink,700,'center')});x.beginPath();x.strokeStyle=C.ink;x.setLineDash([9,9]);x.moveTo(chartX+22,avgY);x.lineTo(chartX+chartW-22,avgY);x.stroke();x.setLineDash([])}else txt('Sin partidas completas',70,520,34,C.muted);
  const mx=1070,mw=566;[...m.metrics,m.pocket,m.carry].forEach((v,i)=>{const y=278+i*83;rect(mx,y,mw,76,C.tile);txt(v.label,mx+18,y+28,25,C.muted,500,'left',350);txt(pc(v.rate),mx+mw-18,y+38,39,C.orange,800,'right');txt(v.n+'/'+v.d,mx+18,y+59,21,C.muted);if(i<3){rect(mx+145,y+54,260,5,C.gray);rect(mx+145,y+54,260*(v.rate??0)/100,5,C.orange)}});
  txt('5 COMBINACIONES MÁS FRECUENTES · CONVERSIÓN',48,746,29,C.ink,700);
  if(!m.leaves.length)txt('Sin spares con posiciones registradas.',48,845,32,C.muted);
  m.leaves.forEach((v,i)=>{const a=48+i*320;rect(a,769,300,270,C.tile);txt(v.n+' '+(v.n===1?'vez':'veces'),a+150,807,26,C.muted,600,'center');R.forEach((row,j)=>row.forEach((p,k)=>{x.beginPath();x.arc(a+150+(k-(row.length-1)/2)*42,840+j*34,14,0,Math.PI*2);x.fillStyle=v.pins.includes(p)?C.ink:'#45454e';x.fill()}));txt(pc(v.rate),a+150,1000,47,C.orange,800,'center');txt(v.hit+'/'+v.n,a+150,1027,23,C.muted,500,'center')});
  txt(foot(m),48,1084,27,C.ink,600,'left',1588);txt('Línea discontinua: media del filtro. Strikes/splits: rack completo (incl. bonus). Spares: oportunidades de remate.',48,1127,23,C.muted,500,'left',1588);txt('Pocket estimado: '+m.pocket.assumed+' entradas supuestas. Carry = strikes en pocket / entradas al pocket. — = sin datos.',48,1162,23,C.muted,500,'left',1588);return c;
 }
 function png(c){const b=atob(c.toDataURL('image/png').split(',')[1]),bytes=new Uint8Array(b.length);for(let i=0;i<b.length;i++)bytes[i]=b.charCodeAt(i);return new Blob([bytes],{type:'image/png'})}
 return {build,html,canvas,png};
});
