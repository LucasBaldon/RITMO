// Executar da raiz após python build.py. Seletores isolados, sem perfil salvo.
const fs=require('fs'),src=fs.readFileSync('src/alimentacao.js','utf8'),html=fs.readFileSync('dist/Ritmo_Local.html','utf8');
const assert=require('node:assert/strict');
assert(html.includes(src));
let descanso=false,posLiquido=false,filters=[],fields={dietaTipo:{},atividade:{value:1.55}};
const $=id=>fields[id]??={options:[],set textContent(s){this.options=[];this.value=''},add(o){this.options.push(o);if(!this.value)this.value=o.value}},val=id=>$(id).value,restricoes=()=>filters;
function Option(t,value){this.value=value}
const core=src.slice(0,src.indexOf('let descanso'))+src.slice(src.indexOf('const tabela'),src.indexOf('function mostrarMenu'))+src.slice(src.indexOf('function referenciaMacros'),src.indexOf('function alimentacao()'));
eval(core+'\n('+run.toString()+')()');
function run(){
const seen=new Set();
function check(items,m){
 const v=[0,0,0,0,0];
 for(const [id,g] of items)for(let i=0;i<5;i++)v[i]+=g/100*tabela[id][i+1];
 assert(v.every((x,i)=>Math.abs(x-m[i])<1e-7));
 assert(Math.abs(energiaMenu(m)-v[3])<1e-7)
}
assert.equal(somaMenu([['arroz',100],['frango',100]])[3],287);
assert(Math.abs(somaMenu([['whey',30]])[3]-122)<1e-7);
assert.equal(somaMenu([['soja',300]])[3],327);
for(const id of Object.keys(tabela))for(const g of [1,37,100,150])check([[id,g]],somaMenu([[id,g]]));
for(const geral of [true,false]){
const results=[];
for(const dieta of ['livre','vegetariana','vegana'])for(const gluten of [false,true]){
 fields.dietaTipo.value=dieta;filters=gluten?['gluten']:[];const {evitar}=opcoesMenu();
 for(const {value:b} of [...$('basePrato').options])for(const {value:p} of [...$('fonte').options])
 for(const kcal of geral?[1600,2000,2800,3600,4500]:[2000,2400,2800,3200,3600])for(const tipo of ['descanso','sólido','líquido']){
 $('basePrato').value=b;$('fonte').value=p;posLiquido=tipo==='líquido';
 const {meta}=geral?referenciaMacros({idade:25},kcal):painelMacros(kcal,70,{proteina_kg:2});
 const {pratos,pos,total}=montarMenu(meta,tipo==='descanso'?null:650,kcal);
 assert(pratos.length>=4&&pratos.length<=6);assert(pratos.every(([nome,itens])=>itens.length&&!nome.includes("extra")&&!(itens.some(([k])=>k==="uva")&&itens.some(([k])=>["frango","peixe","carne"].includes(k)))));
 assert.equal(pos.length===0,tipo==='descanso');
 for(const itens of [pos,...pratos.map(x=>x[1])]){
 assert(itens.reduce((s,x)=>s+x[1],0)<=650);
 for(const [k,g] of itens)assert(g>0&&Number.isInteger(g)&&g<=tetos[k]&&!evitar.has(k));
 }
 const itens=pratos.flatMap(a=>a[1]).concat(pos);check(itens,total);itens.forEach(([id])=>seen.add(id));
 const delta=meta.map((v,i)=>total[i]-v),d=total[3]-kcal;
 results.push({dieta,gluten,b,p,kcal,tipo,meta,total,delta,d,energia:total[3],itens})
 }}
assert.equal(results.length,945);
assert(results.every(a=>Math.abs(a.d)<=25),"desvio de energia");
assert(results.every(a=>a.delta.every((v,i)=>Math.abs(v)<=a.meta[i]*.10)),"desvio de macros");
if(process.argv[2])fs.writeFileSync(process.argv[2]+(geral?'geral':'individual')+'.json',JSON.stringify(results));
console.log(geral?'Geral':'Individual',results.length,seen.size,results.filter(a=>Math.abs(a.d)>25).length,results.filter(a=>a.delta.some((v,i)=>Math.abs(v)>a.meta[i]*.1)).length,Math.max(...results.map(a=>Math.abs(a.d))));
}
assert.equal(seen.size,Object.keys(tabela).length);
}
