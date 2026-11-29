'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),M=require('../integracion/pocket-entrada-real.js');
const r=(frame,ball,pins,extra={})=>({frame,ball,pins,ballId:'x',foul:false,...extra});
const all=[1,2,3,4,5,6,7,8,9,10];
assert.equal(M.pocketSide('diestro'),'1-3');
assert.equal(M.crossSide('diestro'),'1-2');
assert.equal(M.pocketSide('zurdo'),'1-2');
assert.equal(M.crossSide('zurdo'),'1-3');
assert.equal(M.clean('1-2'),'1-2');assert.equal(M.clean('unknown'),null);
const shots=[
 r(1,1,all), // sin marca: por petición del usuario, pocket supuesto
 r(2,1,[1,3],{impactSide:'1-2'}), // derriba 1 y 3 pero entró por 1-2: NO pocket
 r(3,1,[2,4,5]), // 3.3.38: bolo 1 en pie → nunca pocket (decisión del usuario)
 r(4,2,all), // segunda bola: no contar
 r(5,1,all,{foul:true}), // foul: no cuenta
 r(6,1,[]), // 3.3.38: canal → nunca pocket
 r(7,1,[],{count:6,pinDetail:'count'}), // por cantidad, sin canal: se mantiene la suposición
 r(8,1,[],{count:0,pinDetail:'count'}) // por cantidad, canal: nunca pocket
];
const result=M.analyze(shots,'diestro');
assert.deepEqual({hit:result.hit,total:result.total,cross:result.cross,assumed:result.assumed,excluded:result.excluded,legacyHits:result.legacyHits,rate:result.rate},
 {hit:2,total:6,cross:1,assumed:2,excluded:3,legacyHits:2,rate:33});
const left=M.analyze([r(1,1,all),r(2,1,all,{impactSide:'1-3'})],'zurdo');
assert.equal(left.hit,1);assert.equal(left.cross,1);assert.equal(left.rate,50);
assert.equal(M.analyze([], 'diestro').rate,null);
// 3.3.45 · Plenos pasados
{const no10=all.filter(x=>x!==10),pl=M.analyze([r(1,1,all),r(2,1,all),r(3,1,no10),r(4,1,no10),r(5,1,all,{impactSide:'1-2'}),r(6,1,[1,2,4,7],{impactSide:'1-2'}),r(7,1,[]),r(8,1,[],{pinDetail:'count',count:10})],'diestro');
 assert.deepEqual([pl.hit,pl.cross,pl.excluded,pl.pocketStrikes,pl.crossStrikes,pl.strikes,pl.crossShare,pl.effective,pl.effectiveRate,pl.pocketStrikeRate,pl.crossStrikeRate],[5,2,1,3,1,4,25,6,75,60,50],'plenos pasados');
 assert.deepEqual(pl.leaves,[{pins:'10',n:2}],'bolos que quedan tras pocket');
 const z=M.analyze([r(1,1,all,{impactSide:'1-3'})],'zurdo');assert.deepEqual([z.cross,z.crossStrikes,z.pocketStrikes],[1,1,0],'zurdo: pleno pasado por 1-3')}
const app=fs.readFileSync(path.join(root,'releases/catalogo-local-f1-fotos1/app.js'),'utf8');
const compact=fs.readFileSync(path.join(root,'integracion/registro-compacto.js'),'utf8');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert(index.includes('integracion/pocket-entrada-real.js'));
assert(app.includes("r.ball===1&&['1-3','1-2'].includes(r.impactSide)"),'migración v2 conserva la trayectoria marcada');
assert(app.includes('setPocketCross(el)'),'edición retrospectiva sin rehacer lanzamientos');
assert(app.includes("Pocket 1–'+pocketStats(a).flank+' (estimado)"),'estadística etiquetada como estimación');
assert(compact.includes('id="rc-cross-first"'),'control de una casilla en marcador compacto');
assert(compact.includes('pendingPocketCross'),'retener selección durante renderizado');
assert(app.includes('window.MiBowlingEscritura.write(KEY,JSON.stringify(copy))'),'edición retrospectiva usa escritor existente');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8'),m=sw.match(/const HASHES=(\{[\s\S]*?\});/);
assert(m,'SW hashes presentes');const hashes=JSON.parse(m[1]);
for(const p of ['index.html','integracion/pocket-entrada-real.js','integracion/registro-compacto.js','releases/catalogo-local-f1-fotos1/app.js']){
 const actual=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
 assert.equal(hashes['./'+p],actual,'SHA256 '+p);
}
assert.equal(hashes['./'],hashes['./index.html']);
console.log('POCKET-REAL-DOMAIN PASS: sin marca asume 1-3, cruce 1-2 excluido aunque caigan 1+3, zurdos, 4 SHA y migración.');
