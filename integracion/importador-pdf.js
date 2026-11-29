'use strict';
/* MI BOWLING 3.3.42 · Importador único de PDF.
 * Reconoce qué es cada PDF (resultados FEB tras un enfrentamiento, cuadro de enfrentamientos de la Liga,
 * documentos de la Federación Galega, clasificación de parejas) a partir de su texto.
 * Función pura: no guarda nada; la app abre después la vista previa del importador que corresponda. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.MiBowlingImportador=api;})(globalThis,function(){
 const FGB_LABEL={general:'Clasificación general (FGB)',parejas:'Resultados de parejas (FGB)',copa:'Resultados por series (FGB)',pistas:'Orden de pistas (FGB)',series:'Distribución de series (FGB)'};
 const ORD=['','1.ª','2.ª','3.ª'];
 // ctx: {cuadro: MiBowlingCuadro, fgb: MiBowlingFGB, parejas: parseTextLines|null, teams: [...], myTeam: ''}
 function detect(lines,ctx){
  lines=Array.isArray(lines)?lines:[];const text=lines.join(' ');
  if(text.replace(/\s/g,'').length<30)return {kind:'imagen',ok:false,label:'PDF escaneado',summary:'No tiene texto: es una imagen y no se puede leer.'};
  const C=ctx.cuadro,F=ctx.fgb,teams=ctx.teams||[];
  // 1 · Resultados FEB tras un enfrentamiento (jornada + nº de enfrentamiento + jugadores con código ES).
  if(C&&teams.length){try{const r=C.parseResultados(lines,teams);if(r.players.length&&r.round&&r.enf)
   return {kind:'feb-resultados',ok:true,label:'Resultados de la Liga Nacional (FEB)',summary:`${ORD[r.round]||r.round+'.ª'} jornada · ${r.enf}.º enfrentamiento · ${r.players.length} jugadores`,round:r.round,enf:r.enf}}catch(e){}}
  // 2 · Documentos de la Federación Galega.
  if(F){try{const d=F.parse(lines);if(d&&d.rows&&d.rows.length)return {kind:'fgb',sub:d.kind,ok:true,label:FGB_LABEL[d.kind]||'Federación Galega',summary:`${(d.title||'').slice(0,80)}${d.title?' · ':''}${d.rows.length} filas`}}catch(e){}}
  // 3 · Cuadro de enfrentamientos de la Liga Nacional.
  if(C&&teams.length){
   if(ctx.myTeam&&teams.includes(ctx.myTeam)){try{const r=C.parse(lines,teams,ctx.myTeam);if(r)return {kind:'cuadro',ok:true,label:'Cuadro de enfrentamientos (Liga Nacional)',summary:`${r.rounds.length} jornada${r.rounds.length===1?'':'s'} con el orden de rivales de ${ctx.myTeam}`}}catch(e){}}
   const seen=new Set();for(const l of lines)for(const f of C.findTeams(C.norm(l),teams))seen.add(f.team);
   if(seen.size>=Math.min(6,teams.length)&&/ENFRENTAMIENTO|JORNADA|PISTA/.test(C.norm(text)))
    return ctx.myTeam?{kind:'cuadro',ok:false,label:'Cuadro de enfrentamientos (Liga Nacional)',summary:`Aparecen ${seen.size} equipos, pero no encuentro el orden de rivales de ${ctx.myTeam}.`}
     :{kind:'cuadro',ok:true,needsTeam:true,label:'Cuadro de enfrentamientos (Liga Nacional)',summary:'Elige «Mi equipo» en la Liga para ordenar los rivales.'};
  }
  // 4 · Clasificación del Campeonato de España de Parejas.
  if(ctx.parejas){try{const p=ctx.parejas(lines);if(p&&p.rows&&p.rows.length>=2)return {kind:'parejas',ok:true,label:'Clasificación de parejas (Cto. España)',summary:`${p.rows.length} filas de clasificación`}}catch(e){}}
  return {kind:'desconocido',ok:false,label:'Formato no reconocido',summary:'Tiene texto, pero todavía no sé leer este tipo de PDF.'};
 }
 return Object.freeze({detect});
});
