const principalDia=nome=>nome==='Almoço'||nome==='Jantar';
const principaisProteicas=['frango','carne','peixe','soja','tofu','firme'];
function pisoPrato(nome,k){
 if(!principalDia(nome))return 0;
 if(k==='ovo')return 50;
 if(['cenoura','brocolis',...principaisProteicas].includes(k))return 80;
 if(['lentilha','feijao'].includes(k))return 65;
 return 0;
}
// Compara possibilidades mantendo as metas, a fonte principal e as restrições.
function calibrarMenu(menu,meta,energia){
 if(menu.indisponivel)return menu;
 const alvo=[...meta,energia];
 const erro=t=>Math.max(...alvo.map((v,i)=>Math.abs(t[i]-v)/(i===3?25:v*.1)));
 const custo=t=>Math.max(0,erro(t)-1)*20+erro(t)+Math.max(0,t[4]/(energia*.021)-1)*4;
 let melhor=menu;
 if(erro(menu.total)<=1&&menu.total[4]<=energia*.021)return menu;
 const excesso=menu.total[0]>meta[0]*1.08;
 const {evitar,proteina}=opcoesMenu();
 const pratos=menu.pratos.map(([nome,itens])=>[nome,itens.map(x=>x.slice())]);
 let pos=menu.pos;
 function tentar(peso){
   const copia=pratos.map(([nome,itens])=>[nome,itens.map(x=>x.slice())]);
   const total=ajustarPorcoes(copia,pos,alvo,peso);
   if(custo(total)<custo(melhor.total)&&(!dentroDoPlano(melhor.total,meta,energia)||dentroDoPlano(total,meta,energia)))
     melhor={pos,pratos:copia,total};
   return dentroDoPlano(melhor.total,meta,energia)&&melhor.total[4]<=energia*.021;
 }
 if(tentar(.11))return melhor;
 if(excesso){
   for(const [nome,itens] of pratos){
     if(principalDia(nome))continue;
     for(let i=itens.length-1;i>=0;i--)if([...principaisProteicas,'ovo'].includes(itens[i][0])&&itens.length>2)itens.splice(i,1);
     if(itens.some(([k])=>k==='milho')&&itens.length===2&&itens.some(([k])=>k==='azeite'))itens.push(['cenoura',70]);
   }
   if(tentar(.12))return melhor;
   // Quando a proteína já está coberta, redistribuir o pós sólido.
   if(menu.pos.length===2&&menu.pos[1][0]===proteina&&menu.pos[1][1]>65){
     const [[base,g],[fonte,q]]=menu.pos;
     const resto=(q-65)*tabela[fonte][4]/100;
     const baseNova=Math.min(tetos[base],g+Math.round(resto*100/tabela[base][4]));
     const fruta=Math.round((resto-(baseNova-g)*tabela[base][4]/100)*100/tabela.banana[4]);
     pos=[[base,baseNova],[fonte,65]];
     if(fruta>=30)pos.push(['banana',Math.min(fruta,tetos.banana)]);
     if(tentar(.18))return melhor;
   }
   const jantar=pratos.find(([n])=>n==='Jantar')[1];
   const item=jantar.find(([k])=>k===proteina);
   if(item)for(const id of ['ovo','tofu']){
     if(evitar.has(id)||jantar.some(x=>x[0]===id))continue;
     item[0]=id;item[1]=90;
     if(tentar(.18))return melhor;
   }
 }
 if(melhor.total[4]>energia*.021||excesso){
   for(const [nome,itens] of pratos){
     if(principalDia(nome))continue;
     for(const item of itens){
       const troca=({pao:'mandioca',aveia:'milho',abacate:'castanha'})[item[0]];
       if(troca&&!evitar.has(troca)&&!itens.some(([id])=>id===troca))item[0]=troca;
     }
   }
   if(tentar(.22))return melhor;
 }
 if(melhor.total[4]>energia*.021)tentar(.55);
 return melhor;
}
