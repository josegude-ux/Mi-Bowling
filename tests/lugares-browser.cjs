'use strict';
/* 3.3.44 · Lugares: bolera y alojamiento por competición, enlaces a Google Maps / Apple Mapas / Waze, ubicación actual, persistencia. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let rel=decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/^\/+/,'');if(!rel||rel.endsWith('/'))rel+='index.html';fs.readFile(path.join(root,rel),(e,v)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(rel)]||'application/octet-stream'});r.end(v)})});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const b=await chromium.launch();
 try{const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',geolocation:{latitude:42.2406,longitude:-8.7207,accuracy:12},permissions:['geolocation']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
  await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForFunction(()=>typeof go==='function'&&!!window.MiBowlingEscritura&&!!window.MiBowlingLugares,null,{timeout:30000});
  const ev=await p.evaluate(()=>{const e=officialCalendarEvents().find(x=>x.venue&&x.start>=today())||officialCalendarEvents().find(x=>x.venue);calendarMonth=e.start.slice(0,7);calendarSelected=e.start;calendarScope='todos';go('calendario');return e});
  await p.click(`.calendar-official:has-text(${JSON.stringify(ev.title)}) .lg-open`);assert.equal(await p.evaluate(()=>tab),'lugares');
  // Nueva bolera con el nombre de la sede y enlace de Google Maps con coordenadas
  await p.click('button:has-text("＋ Nueva bolera")');assert.equal(await p.inputValue('#lg-form [name=name]'),ev.venue);
  await p.fill('#lg-form [name=url]','Mira: https://www.google.com/maps/place/Bolera/@42.2314,-8.7124,17z/data=!3d42.2315!4d-8.7126 ');
  assert.match(await p.textContent('#lg-url-hint'),/42\.2315, -8\.7126/);await p.click('#lg-form button[type=submit]');
  await p.waitForSelector('.lg-card:has-text("Bolera") .lg-waze');
  assert.equal(await p.getAttribute('.lg-card:has-text("Bolera") .lg-waze','href'),'https://waze.com/ul?ll=42.2315%2C-8.7126&navigate=yes');
  assert.match(await p.getAttribute('.lg-card:has-text("Bolera") .lg-btn >> nth=0','href'),/google\.com\/maps\/place/);
  // Alojamiento con la ubicación actual
  await p.click('button:has-text("＋ Nuevo alojamiento")');await p.fill('#lg-form [name=name]','Hotel Bahía');await p.fill('#lg-form [name=phone]','+34 986 000 000');
  await p.click('button:has-text("Usar mi ubicación actual")');await p.waitForFunction(()=>/42\.2406/.test(document.getElementById('lg-geo').textContent));
  await p.click('#lg-form button[type=submit]');await p.waitForSelector('.lg-card:has-text("Alojamiento") .lg-waze');
  assert.match(await p.getAttribute('.lg-card:has-text("Alojamiento") .lg-waze','href'),/ll=42\.2406%2C-8\.7207/);
  assert.equal(await p.getAttribute('.lg-tel','href'),'tel:+34986000000');
  await p.fill('.lg-stay-grid input[type=date] >> nth=0',ev.start);await p.fill('.lg-stay-grid input[type=date] >> nth=1',ev.end);await p.fill('.lg-stay-grid input >> nth=2','RES-77');await p.press('.lg-stay-grid input >> nth=2','Tab');
  await p.fill('.lg-text','Salimos a las 7:00 desde Vigo');await p.press('.lg-text','Tab');
  await p.screenshot({path:'/tmp/lg-evento.png',fullPage:true});
  // Otro sitio
  await p.click('button:has-text("＋ Nuevo sitio")');await p.fill('#lg-form [name=name]','Pizzería Roma');await p.fill('#lg-form [name=address]','Rúa do Príncipe 3, Vigo');await p.click('#lg-form button[type=submit]');
  await p.waitForSelector('.lg-card:has-text("Otros sitios") .lg-waze');assert.match(await p.getAttribute('.lg-card:has-text("Otros sitios") .lg-waze','href'),/q=Pizzer%C3%ADa%20Roma%2C%20R%C3%BAa/);
  // Calendario: resumen con enlaces y reserva
  await p.click('button:text-is("Volver")');await p.waitForSelector(`.calendar-official:has-text(${JSON.stringify(ev.title)}) .lg-cal .lg-waze`);
  const cal=await p.textContent(`.calendar-official:has-text(${JSON.stringify(ev.title)}) .lg-cal`);assert.match(cal,/Hotel Bahía/);assert.match(cal,/Reserva RES-77/);assert.match(cal,/Ubicaciones, notas y gastos/);
  await p.screenshot({path:'/tmp/lg-cal.png',fullPage:true});
  // Persistencia
  await p.reload();await p.waitForFunction(()=>typeof go==='function'&&!!window.MiBowlingEscritura,null,{timeout:30000});
  const st=await p.evaluate(id=>{const S=liga32.lugares,E=S.events[id];return {n:S.places.length,notas:E.notas,res:E.hotelInfo.reserva,otros:E.otros.length,fed:!!liga32.matches}},ev.id);
  assert.deepEqual(st,{n:3,notas:'Salimos a las 7:00 desde Vigo',res:'RES-77',otros:1,fed:true});
  // Biblioteca y eliminar
  await p.evaluate(()=>{lgEvent='';go('lugares')});const lib=await p.textContent('#app');assert.match(lib,/Boleras/);assert.match(lib,/Alojamientos/);assert(lib.includes(ev.title),'muestra dónde se usa');
  await p.screenshot({path:'/tmp/lg-lib.png',fullPage:true});
  await p.click('.lg-place:has-text("Hotel Bahía") button:text-is("Editar")');await p.click('.lg-del');
  assert.equal(await p.evaluate(id=>liga32.lugares.events[id].hotel,ev.id),'');
  await p.setViewportSize({width:375,height:667});await p.evaluate(id=>lgOpenEvent(id),ev.id);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=375),'sin scroll horizontal');
  assert.deepEqual(errs,[]);console.log('LUGARES PASS · bolera con enlace Maps, alojamiento con ubicación actual, reserva, notas, otros sitios, calendario, persistencia, biblioteca, eliminar');
 }finally{await b.close();srv.close()}})().catch(e=>{console.error(e);process.exit(1)});
