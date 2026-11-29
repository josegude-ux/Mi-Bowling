'use strict';
/* 3.3.47 · Gastos por competición: propio, club y adelanto; cobrado; resumen de temporada; persistencia. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let rel=decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/^\/+/,'');if(!rel||rel.endsWith('/'))rel+='index.html';fs.readFile(path.join(root,rel),(e,v)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(rel)]||'application/octet-stream'});r.end(v)})});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const b=await chromium.launch();
 try{const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
  await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForFunction(()=>typeof go==='function'&&!!window.MiBowlingEscritura&&!!window.MiBowlingGastos,null,{timeout:30000});
  const ev=await p.evaluate(()=>{const e=officialCalendarEvents().find(x=>x.venue&&x.start>=today())||officialCalendarEvents()[0];calendarMonth=e.start.slice(0,7);calendarSelected=e.start;calendarScope='todos';go('calendario');return e});
  await p.click(`.calendar-official:has-text(${JSON.stringify(ev.title)}) .lg-open`);
  const add=async(cat,imp,concepto,paga)=>{await p.click('.g-card button:has-text("Añadir gasto")');await p.selectOption('#g-form [name=cat]',cat);await p.fill('#g-form [name=importe]',imp);await p.fill('#g-form [name=concepto]',concepto);await p.check(`#g-form [name=paga][value=${paga}]`);await p.click('#g-form button[type=submit]');await p.waitForSelector('#g-form',{state:'detached'})};
  // importe no válido
  await p.click('.g-card button:has-text("Añadir gasto")');await p.fill('#g-form [name=importe]','abc');await p.click('#g-form button[type=submit]');assert.match(await p.textContent('#g-err'),/importe válido/);await p.click('#g-form button:text-is("Cancelar")');
  await add('hotel','120','Hotel 2 noches','yo');await add('gasolina','45,50','Gasolina ida y vuelta','adelanto');await add('inscripcion','30','Inscripción','club');await add('comida','18,00','Comida sábado','adelanto');
  let t=await p.textContent('.g-card');assert.match(t,/213,50/);assert.match(t,/Me cuesta\s*/);assert.match(t,/120,00/);assert.match(t,/Por cobrar/);assert.match(t,/63,50/);
  // marcar cobrado uno y editar otro
  await p.check('.g-row:has-text("Comida sábado") .g-cobro input');await p.waitForFunction(()=>/45,50/.test(document.querySelector('.g-pend')?.textContent||''));
  await p.click('.g-row:has-text("Hotel 2 noches") .g-main');assert.equal(await p.inputValue('#g-form [name=importe]'),'120,00');await p.fill('#g-form [name=importe]','130');await p.click('#g-form button[type=submit]');
  await p.waitForFunction(()=>/223,50/.test(document.querySelector('.g-sum').textContent));
  await p.screenshot({path:'/tmp/g-evento.png',fullPage:true});
  // calendario
  await p.click('button:text-is("Volver")');const cal=await p.textContent(`.calendar-official:has-text(${JSON.stringify(ev.title)}) .lg-cal`);assert.match(cal,/Gastos 223,50/);assert.match(cal,/pendiente del club 45,50/);
  // persistencia
  await p.reload();await p.waitForFunction(()=>typeof go==='function'&&!!window.MiBowlingEscritura&&!!window.MiBowlingGastos,null,{timeout:30000});
  const st=await p.evaluate(id=>{const G=liga32.lugares.events[id].gastos;return [G.length,G.map(g=>g.cents).reduce((a,b)=>a+b,0),G.filter(g=>g.cobrado).length]},ev.id);assert.deepEqual(st,[4,22350,1]);
  // temporada
  await p.evaluate(()=>{gSeason='';go('gastos')});t=await p.textContent('#app');assert.match(t,/Me cuesta/);assert.match(t,/130,00/);assert.match(t,/Paga el club/);assert.match(t,/93,50/);assert.match(t,/Pendiente de cobrar al club/);assert(t.includes(ev.title));
  await p.screenshot({path:'/tmp/g-temporada.png',fullPage:true});
  await p.click('.g-card:has-text("Pendiente de cobrar") .g-cobro input');await p.waitForFunction(()=>!/Pendiente de cobrar al club/.test(document.querySelector('#app').textContent));
  // eliminar
  await p.click(`.g-comp:has-text(${JSON.stringify(ev.title)})`);await p.click('.g-row:has-text("Inscripción") .g-main');await p.click('#g-form button:text-is("Eliminar")');
  assert.equal(await p.evaluate(id=>liga32.lugares.events[id].gastos.length,ev.id),3);
  await p.setViewportSize({width:375,height:667});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=375),'sin scroll horizontal');
  assert.deepEqual(errs,[]);console.log('GASTOS PASS · validación, propio/adelanto/club, cobrado, editar, calendario, persistencia, temporada, eliminar');
 }finally{await b.close();srv.close()}})().catch(e=>{console.error(e);process.exit(1)});
