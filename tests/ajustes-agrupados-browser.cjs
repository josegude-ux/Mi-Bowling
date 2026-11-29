'use strict';
/* 3.3.43 · Ajustes agrupados en cuatro bloques plegables con resumen. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{let rel=decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/^\/+/,'');if(!rel||rel.endsWith('/'))rel+='index.html';fs.readFile(path.join(root,rel),(e,v)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':mime[path.extname(rel)]||'application/octet-stream'});r.end(v)})});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const b=await chromium.launch();
 try{const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForFunction(()=>typeof go==='function'&&!!window.MiBowlingEscritura,null,{timeout:30000});
  await p.evaluate(()=>go('ajustes'));
  const g=await p.evaluate(()=>[...document.querySelectorAll('.set-group')].map(d=>[d.dataset.set,d.open,d.querySelector('.set-sum strong').textContent,d.querySelector('.set-sum small').textContent]));
  assert.deepEqual(g.map(x=>x[0]),['juego','copias','bolas','app']);assert(g.every(x=>!x[1]),'plegados');
  assert.match(g[0][3],/Diestra · pregunta al empezar/);assert.match(g[1][3],/Sin copia en la nube/);assert.match(g[3][3],/Versión 3\.3\.44/);
  const h=await p.evaluate(()=>document.documentElement.scrollHeight);assert(h<1000,'pantalla corta: '+h);
  await p.screenshot({path:'/tmp/aj-plegado.png'});
  // Abrir «Mi juego», cambiar la mano: el grupo sigue abierto y el resumen cambia
  await p.click('.set-group[data-set=juego] summary');await p.selectOption('#mano-bowling','zurdo');
  await p.waitForFunction(()=>document.querySelector('.set-group[data-set=juego]').open&&/Zurda/.test(document.querySelector('.set-group[data-set=juego] small').textContent));
  await p.screenshot({path:'/tmp/aj-juego.png'});
  // Todos los controles siguen ahí
  for(const s of ['#nube-card','.mb-retired-settings','button:has-text("Exportar copia")','button:has-text("Comprobar actualizaciones")','button:has-text("Abrir biblioteca")'])assert.equal(await p.locator(s).count()>0,true,s);
  // Contraste: títulos claros sobre fondo oscuro
  const c=await p.evaluate(()=>getComputedStyle(document.querySelector('.set-sum strong')).color);assert.match(c,/245, 245, 247/);
  await p.setViewportSize({width:375,height:667});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=375));
  assert.deepEqual(errs,[]);console.log('AJUSTES AGRUPADOS PASS · 4 grupos plegados, resúmenes, sigue abierto al cambiar, controles presentes');
 }finally{await b.close();srv.close()}})().catch(e=>{console.error(e);process.exit(1)});
