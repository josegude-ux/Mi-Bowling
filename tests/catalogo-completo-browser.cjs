'use strict';
/* 3.3.40 · Catálogo completo (datos simulados; la nube se sustituye por un doble con la misma interfaz). */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let rel=decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/^\/+/,'');if(!rel||rel.endsWith('/'))rel+='index.html';fs.readFile(path.join(root,rel),(e,v)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(rel)]||'application/octet-stream'});r.end(v)})});
const marcas=['Storm','Roto Grip','Motiv','Hammer','900 Global'],cov=['Solid Reactive','Pearl Reactive','Hybrid Reactive','Urethane','Polyester'];
const DATA=Array.from({length:150},(_,i)=>({slug:'b'+i,marca:marcas[i%5],marca_slug:'m',nombre:(i===7?'Phaze Zeta':'Modelo '+i),lanzamiento:`${2010+(i%16)}-0${1+(i%9)}-01`,cobertura:cov[i%5],acabado:'3000 Grit',nucleo:'Núcleo '+i,rg:(2.46+(i%10)/100).toFixed(3),diferencial:(0.03+(i%20)/1000).toFixed(3),dif_intermedio:'0.010',estado:i%4===0?'Discontinued':'Available',foto:'b'+i+'.png',extra:{}}));
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const b=await chromium.launch();
 try{const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();const errs=[],dialogs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>{dialogs.push(d.message());d.accept()});
  await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForFunction(()=>typeof go==='function'&&!!window.MiBowlingEscritura,null,{timeout:30000});
  await p.evaluate(DATA=>{const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';window.__d=0;window.__lista=[];
   window.MiBowlingNube={...window.MiBowlingNube,catalogo:{activo:()=>true,lista:async()=>window.__lista,foto:async()=>png,fotoBlob:async()=>(await fetch(png)).blob(),descargar:async(on)=>{for(let pg=0;pg<2;pg++){on({page:pg,last:1,filas:75*(pg+1),fotos:75*(pg+1)});await new Promise(r=>setTimeout(r,50))}window.__lista=DATA;window.__d++;return {page:1,last:1,filas:150,fotos:150,error:''}}}}},DATA);
  // Entrada desde Mis bolas → Catálogo
  await p.evaluate(()=>{go('bolas')});await p.click('main button:text-is("Catálogo")');await p.click('.cc-entry');await p.waitForSelector('button:text-is("Descargar catálogo")');
  await p.click('button:text-is("Descargar catálogo")');await p.waitForSelector('#cc-res',{timeout:10000});assert.equal(await p.evaluate(()=>window.__d),1);
  let txt=await p.textContent('#cc-res');assert.match(txt,/150 bolas/);assert.equal(await p.locator('#cc-res li').count(),40);
  await p.click('button:has-text("Ver más")');assert.equal(await p.locator('#cc-res li').count(),100);
  await p.fill('#cc-q','phaze zeta');assert.equal(await p.locator('#cc-res li').count(),1);assert.equal(await p.evaluate(()=>document.activeElement.id),'cc-q','foco');
  await p.fill('#cc-q','');await p.selectOption('.cc-filters select >> nth=0','Storm');txt=await p.textContent('#cc-res');assert.match(txt,/30 bolas/);await p.selectOption('.cc-filters select >> nth=1','Sólida');
  txt=await p.textContent('#cc-res');assert.match(txt,/30 bolas/);
  await p.selectOption('.cc-filters select >> nth=2','desc');txt=await p.textContent('#cc-res');assert.match(txt,/bolas/);
  await p.selectOption('.cc-filters select >> nth=1','');await p.selectOption('.cc-filters select >> nth=2','');await p.selectOption('.cc-filters select >> nth=0','');
  await p.waitForFunction(()=>[...document.querySelectorAll('#cc-res img')].slice(0,3).every(i=>i.src.startsWith('data:image/png')),null,{timeout:5000});
  await p.screenshot({path:'/tmp/cc-list.png'});
  // Ficha y añadir a Mis bolas
  await p.fill('#cc-q','phaze');await p.click('#cc-res li');await p.waitForSelector('.cc-ficha');const f=await p.textContent('.cc-ficha');for(const s of ['RG','Diferencial','Cobertura','Núcleo','Datos: bowwwl.com'])assert(f.includes(s),s);
  await p.screenshot({path:'/tmp/cc-ficha.png'});
  const n0=await p.evaluate(()=>db.balls.length);await p.click('button:text-is("＋ Añadir a Mis bolas")');await p.waitForFunction(n=>db.balls.length===n+1,n0);
  const ball=await p.evaluate(()=>db.balls.at(-1));assert.equal(ball.brand,'Motiv');assert.equal(ball.model,'Phaze Zeta');assert.match(ball.notes,/RG/);assert(ball.photo.startsWith('data:image/'));assert.equal(ball.catalogoCompleto.slug,'b7');
  assert.equal(await p.evaluate(()=>tab),'bolas');
  // Persistencia tras recargar
  await p.reload();await p.waitForFunction(()=>typeof go==='function'&&!!window.MiBowlingEscritura,null,{timeout:30000});assert(await p.evaluate(()=>db.balls.some(b=>b.catalogoCompleto?.slug==='b7')));
  assert.deepEqual(errs,[]);console.log('CATALOGO COMPLETO PASS · descarga, 40/100, búsqueda con foco, filtros, fotos, ficha, añadir con foto y datos, persistencia');
 }finally{await b.close();srv.close()}})().catch(e=>{console.error(e);process.exit(1)});
