'use strict';
/* 3.3.42 · Importador único de PDF: reconoce FEB (resultados y cuadro), FGB, escaneados y desconocidos, y abre su vista previa. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os');const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let rel=decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/^\/+/,'');if(!rel||rel.endsWith('/'))rel+='index.html';fs.readFile(path.join(root,rel),(e,v)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(rel)]||'application/octet-stream'});r.end(v)})});
const F1=`<h2>XL LIGA NACIONAL · PRIMERA DIVISIÓN MASCULINA · 1ª JORNADA</h2><p>SÁBADO</p><table border=1><tr><td>1º</td><td>PISTAS 1-2</td><td>HALCONES “A”</td><td>-</td><td>CELTA XUNTA “B”</td></tr><tr><td>1º</td><td>PISTAS 3-4</td><td>LEVANTE</td><td>-</td><td>TOMAHAWK</td></tr><tr><td>2º</td><td>PISTAS 5-6</td><td>CELTA XUNTA “B”</td><td>-</td><td>BOLICHES “B”</td></tr><tr><td>3º</td><td>PISTAS 7-8</td><td>COMARCAL “A”</td><td>-</td><td>CELTA XUNTA “B”</td></tr><tr><td>4º</td><td>PISTAS 1-2</td><td>CELTA XUNTA “B”</td><td>-</td><td>CAPITAL BOWLING “B”</td></tr></table><p>DOMINGO</p><table border=1><tr><td>5º</td><td>PISTAS 3-4</td><td>BAT ROLLAN-AT VALOR “B”</td><td>-</td><td>CELTA XUNTA “B”</td></tr><tr><td>6º</td><td>PISTAS 5-6</td><td>CELTA XUNTA “B”</td><td>-</td><td>LEVANTE</td></tr><tr><td>7º</td><td>PISTAS 7-8</td><td>TOMAHAWK</td><td>-</td><td>CELTA XUNTA “B”</td></tr></table>`;
const TEAMS=['HALCONES “A”','COMARCAL “A”','LEVANTE','BOLICHES “B”','CELTA XUNTA “B”','CAPITAL BOWLING “B”','BAT ROLLAN-AT VALOR “B”','TOMAHAWK'];
const players=TEAMS.flatMap((t,ti)=>Array.from({length:3},(_,j)=>({code:`ES 0${ti+1}${j}${j}`,team:t,name:`APELLIDO${ti}${j} ÚÑEZ, Nombre${j}`,part:2,bolos:380+ti*3+j,max:200})));
const RES=`<style>td{white-space:nowrap;padding:0 4px}</style><p>XXXIX LIGA NACIONAL BOWLING</p><p>1ª DIVISION MASCULINA</p><p>PRIMERA JORNADA</p><p>RESULTADOS 1º ENFRENTAMIENTO</p><table><tr><td>POS</td><td>CODG</td><td>CLUB</td><td>JUGADORES</td><td>PART</td><td>BOLOS</td><td>PROMD</td><td>MAX</td><td>MAXS</td></tr>${players.map((p,i)=>`<tr><td>${i+1}</td><td>${p.code}</td><td>${p.team}</td><td>${p.name}</td><td>${p.part}</td><td>${p.bolos}</td><td>${(p.bolos/2).toFixed(3).replace('.',',')}</td><td>${p.max}</td><td>${p.max*2}</td></tr>`).join('')}</table>`;
const fgbDir='/mnt/user-data/uploads',FGB=fs.existsSync(fgbDir)?fs.readdirSync(fgbDir).filter(f=>/PAREJAS_2026_2027_RESUMEN|DISTRIBUCION_DE_SERIES/.test(f)).map(f=>path.join(fgbDir,f)):[];
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base=`http://localhost:${srv.address().port}/`;const b=await chromium.launch();
 try{const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'imp-'));const gen=await b.newPage();
  const mk=async(name,html,land)=>{await gen.setContent('<meta charset=utf-8><body style="font-family:Arial;font-size:10px">'+html);const f=path.join(tmp,name);await gen.pdf({path:f,format:'A4',landscape:!!land});return f};
  const cuadro=await mk('cuadro.pdf',F1),res=await mk('resultados.pdf',RES,true),otro=await mk('receta.pdf','<h1>Receta de empanada gallega</h1><p>Harina, agua, aceite y sal. Mezclar y hornear durante cuarenta minutos.</p>');
  await gen.setContent('<canvas id=c width=600 height=200></canvas><script>const x=c.getContext("2d");x.font="20px Arial";x.fillText("HALCONES A - CELTA XUNTA B",10,50)</script>');const img=await gen.locator('#c').screenshot();
  await gen.setContent(`<img src="data:image/png;base64,${img.toString('base64')}">`);const scan=path.join(tmp,'escaneado.pdf');await gen.pdf({path:scan});
  const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
  await p.goto(base);await p.waitForFunction(()=>typeof go==='function'&&!!window.MiBowlingEscritura&&!!window.MiBowlingImportador,null,{timeout:30000});
  // Acceso desde Inicio
  await p.evaluate(()=>go('inicio'));assert.equal(await p.locator('.imp-entry').count(),0,'no está en Inicio');await p.evaluate(()=>go('calendario'));await p.click('.cal-head-actions button:has-text("Importar PDF")');assert.equal(await p.evaluate(()=>tab),'importar');
  const before=await p.evaluate(()=>JSON.stringify(liga32));
  // Varios a la vez, sin «Mi equipo»
  await p.setInputFiles('input[type=file][onchange^="impPick"]',[res,cuadro,scan,otro,...FGB]);
  await p.waitForFunction(()=>!impBusy&&impItems.length&&impItems.every(x=>x.state==='listo'),null,{timeout:60000});
  const kinds=await p.evaluate(()=>impItems.map(x=>[x.name,x.kind,x.ok,x.needsTeam||false]));
  const k=n=>kinds.find(x=>x[0]===n);
  assert.deepEqual(k('resultados.pdf').slice(1),['feb-resultados',true,false]);
  assert.deepEqual(k('cuadro.pdf').slice(1),['cuadro',true,true]);
  assert.deepEqual(k('escaneado.pdf').slice(1,3),['imagen',false]);
  assert.deepEqual(k('receta.pdf').slice(1,3),['desconocido',false]);
  for(const f of FGB)assert.equal(k(path.basename(f))[1],'fgb',path.basename(f));
  assert.equal(await p.evaluate(()=>JSON.stringify(liga32)),before,'nada se guarda al reconocer');
  assert.match(await p.textContent('.imp-list'),/1\.ª jornada · 1\.º enfrentamiento/);
  await p.screenshot({path:'/tmp/imp-lista.png',fullPage:true});
  // Abrir resultados → vista previa en la Liga (sin «Mi equipo» avisa)
  await p.click('.imp-item:has-text("resultados.pdf") button');await p.waitForFunction(()=>tab==='liga'&&!!ligaResPreview,null,{timeout:30000});
  assert.match(await p.evaluate(()=>ligaResPreview.error||''),/Mi equipo/);
  // Con «Mi equipo», el cuadro se reconoce con el orden y abre su vista previa
  await p.evaluate(()=>{ligaResPreview=null;ligaSetMyTeam('CELTA XUNTA "B"');impItems=[];go('importar')});
  await p.setInputFiles('input[type=file][onchange^="impPick"]',cuadro);
  await p.waitForFunction(()=>tab==='liga'&&!!ligaCuadroPreview,null,{timeout:30000});
  assert(await p.evaluate(()=>ligaCuadroPreview.plan?.length>0),'plan del cuadro');
  await p.waitForTimeout(300);const top=await p.evaluate(()=>[...document.querySelectorAll('#app h2')].find(x=>x.textContent.trim()==='Cuadro de enfrentamientos').closest('.card').getBoundingClientRect().top);assert(top<200,'vista previa a la vista: '+top);await p.screenshot({path:'/tmp/imp-cuadro.png'});
  // FGB: se revisan juntos en Federación
  if(FGB.length){await p.evaluate(()=>{impItems=[];go('importar')});await p.setInputFiles('input[type=file][onchange^="impPick"]',FGB);
   if(FGB.length>1){await p.waitForFunction(()=>!impBusy&&impItems.every(x=>x.state==='listo'),null,{timeout:60000});await p.click('.imp-item >> nth=0 >> button')}
   await p.waitForFunction(n=>tab==='federacion'&&Array.isArray(fbPreview)&&fbPreview.length===n,FGB.length,{timeout:60000});
   assert.equal(await p.evaluate(()=>fbPreview.filter(x=>x.doc).length),FGB.length)}
  // 375 px: sin desbordamiento
  await p.setViewportSize({width:375,height:667});await p.evaluate(()=>go('importar'));
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=375),'sin scroll horizontal');
  assert.deepEqual(errs,[]);console.log('IMPORTADOR UNICO PASS · FEB resultados, cuadro (con y sin equipo), '+FGB.length+' FGB, escaneado, desconocido, sin guardar hasta confirmar');
 }finally{await b.close();srv.close()}})().catch(e=>{console.error(e);process.exit(1)});
