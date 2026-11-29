'use strict';
/* 3.3.41 · Fotos del catálogo completo en el catálogo local (la nube se sustituye por un doble).  */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let rel=decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/^\/+/,'');if(!rel||rel.endsWith('/'))rel+='index.html';fs.readFile(path.join(root,rel),(e,v)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(rel)]||'application/octet-stream'});r.end(v)})});
const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';
const LISTA=[['Storm Bowling','EquinoX'],['Brunswick Bowling','C•(System) 4.5'],['Brunswick Bowling','Purple Rhino Pro (1992)'],['Brunswick Bowling','Purple Rhino Pro'],['Track Bowling','Theorem Delta'],['DV8 Bowling','Outsider'],['Hammer Bowling','Black Widow 3.0 Dynasty']].map(([marca,nombre],i)=>({slug:'s'+i,marca,nombre,foto:'f'+i+'.png'}));
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const b=await chromium.launch();
 try{const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForFunction(()=>typeof go==='function'&&!!window.MiBowlingEscritura&&!!window.MiBowlingArsenalView,null,{timeout:30000});
  await p.evaluate(([L,png])=>{window.__pedidas=[];window.MiBowlingNube={...window.MiBowlingNube,catalogo:{activo:()=>true,lista:async()=>L,foto:async f=>{window.__pedidas.push(f);return png},fotoBlob:async()=>null,descargar:async()=>({})}}},[LISTA,png]);
  const V=await p.evaluate(()=>{const f=window.MiBowlingArsenalView._ccFind,L=[{marca:'Brunswick Bowling',nombre:'Purple Rhino Pro (1992)',foto:'a'},{marca:'Brunswick Bowling',nombre:'Purple Rhino Pro',foto:'b'},{marca:'Brunswick Bowling',nombre:'C•(System) 4.5',foto:'c'},{marca:'Storm Bowling',nombre:'EquinoX',foto:'d'}];
   return [f(L,'Brunswick','Purple Rhino Pro')?.foto,f(L,'Brunswick','C-System 4.5')?.foto,f(L,'Storm','Equinox')?.foto,f(L,'Storm','Bully'),f(L,'Hammer','Purple Rhino Pro')]});
  assert.deepEqual(V,['b','c','d',null,null],'emparejado marca+modelo');
  await p.evaluate(()=>go('bolas'));await p.click('main button:text-is("Catálogo")');
  await p.waitForFunction(()=>document.querySelectorAll('.arsenal-catalog-card img.arsenal-cc-photo').length>=6,null,{timeout:8000});
  const r=await p.evaluate(()=>({fotos:document.querySelectorAll('.arsenal-catalog-card img.arsenal-cc-photo').length,huecos:document.querySelectorAll('.arsenal-catalog-card .arsenal-placeholder').length,pedidas:[...new Set(window.__pedidas)].sort()}));
  assert.equal(r.fotos,6,'6 modelos con foto');assert.deepEqual(r.pedidas,['f0.png','f1.png','f3.png','f4.png','f5.png','f6.png']);
  assert(!r.pedidas.includes('f2.png'),'no usa la versión de 1992');assert(r.huecos>0,'los que no están siguen con marcador');
  await p.screenshot({path:'/tmp/cl-fotos.png'});
  // Ficha de un modelo histórico con foto del catálogo
  await p.fill('#arsenal-catalog-search','C-System 4.5');await p.click('.arsenal-catalog-card:visible .arsenal-card-target');
  await p.waitForSelector('.arsenal-detail-image.arsenal-cc-slot img',{timeout:8000});assert.equal(await p.isVisible('.arsenal-detail-image.arsenal-cc-slot'),true);
  // Mis bolas: bola manual sin foto toma la del catálogo; la de foto propia no cambia
  await p.evaluate(()=>{db.balls.push({id:'m1',brand:'Storm',model:'Equinox',weight:'15 lb',kind:'Reactiva',notes:'',photo:'',retired:false},{id:'m2',brand:'DV8',model:'Outsider',weight:'',kind:'',notes:'',photo:'data:image/gif;base64,R0lGODlhAQABAAAAACw=',retired:false});save();setArsenalPanel('list');render()});
  await p.waitForSelector('.ball-card img.arsenal-cc-photo',{timeout:8000});
  const mb=await p.evaluate(()=>({cc:document.querySelectorAll('.ball-card img.arsenal-cc-photo').length,own:[...document.querySelectorAll('.ball-card img')].some(i=>i.src.startsWith('data:image/gif')),stored:db.balls.find(b=>b.id==='m1').photo}));
  assert.equal(mb.cc,1);assert(mb.own,'conserva su foto');assert.equal(mb.stored,'','no se guarda en el móvil');
  // Sin nube: no rompe nada
  await p.evaluate(()=>{window.MiBowlingNube={...window.MiBowlingNube,catalogo:undefined};setArsenalPanel('catalog');render()});
  assert.equal(await p.locator('.arsenal-catalog-card img.arsenal-cc-photo').count(),0);
  assert.deepEqual(errs,[]);console.log('CATALOGO LOCAL FOTOS PASS · emparejado, 6 fotos, sin 1992, ficha, Mis bolas, sin nube');
 }finally{await b.close();srv.close()}})().catch(e=>{console.error(e);process.exit(1)});
