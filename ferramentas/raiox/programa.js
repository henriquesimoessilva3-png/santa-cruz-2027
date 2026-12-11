/* ───────── Programa (Santa Cruz, 10/12/2026) ─────────
   Jogador marcado com "P" na lista do time (passar o mouse no jogador) entra no Programa.
   O botão "📋 Programa" (ao lado de Fontes e listas) abre a tela com todos eles juntos, por posição:
   filtro por Série A / Série B e por time; ✕ tira, ↺ inclui de novo; dá para incluir buscando pelo nome.
   Grava em selecoes/<time>/programa/<pid> = {por, em, nome, pos, dn, nasc, contrato} (a cópia dos dados serve
   para o jogador continuar aparecendo mesmo se um dia sair do elenco carregado). */
let PRG_ON=false, PRG_TIRADOS={}, PRG_BUSCA='';
let PRG_F=(()=>{ try{ return JSON.parse(localStorage.getItem('sc_rx_prg_f'))||{}; }catch(e){ return {}; } })();
PRG_F.ser=PRG_F.ser||{A:true,B:true}; PRG_F.fora=PRG_F.fora||{};
const prgSalvaF=()=>{ try{ localStorage.setItem('sc_rx_prg_f',JSON.stringify(PRG_F)); }catch(e){} };
const rxNoProg=(s,pid)=>!!(s&&s.programa&&s.programa[pid]);
function prgJog(k,pid){ const s=(D.selecoes||{})[k]||{}; const c=(s.convocados||{})[pid]; const g=(s.programa||{})[pid]||{}; return Object.assign({pid},g,c||{}); }
function togProg(k,pid){
  const s=D.selecoes[k]; const on=!rxNoProg(s,pid);
  if(on){ const c=(s.convocados||{})[pid]||PRG_TIRADOS[k+'|'+pid]||{};
    gravar(`selecoes/${k}/programa/${pid}`,{por:EU||'',em:new Date().toISOString(),nome:c.nome||'',pos:c.pos||'',posD:c.posD||'',dn:c.dn||'',nasc:c.nasc||'',contrato:c.contrato||''});
    delete PRG_TIRADOS[k+'|'+pid]; }
  else { PRG_TIRADOS[k+'|'+pid]=Object.assign({k,em:Date.now()},prgJog(k,pid)); gravar(`selecoes/${k}/programa/${pid}`,null); }
}
function abrirPrograma(){ PRG_ON=true; PRG_TIRADOS={}; document.getElementById('prgOv').classList.add('on'); document.body.style.overflow='hidden'; prgRender(); }
function fecharPrograma(){ PRG_ON=false; document.getElementById('prgOv').classList.remove('on'); document.body.style.overflow=''; render(); }
function prgSer(x){ PRG_F.ser[x]=!PRG_F.ser[x]; prgSalvaF(); prgRender(); }
function prgTime(k){ if(PRG_F.fora[k]) delete PRG_F.fora[k]; else PRG_F.fora[k]=1; prgSalvaF(); prgRender(); }
function prgTodos(on){ const S=D.selecoes||{}; Object.keys(S).forEach(k=>{ if(on) delete PRG_F.fora[k]; else PRG_F.fora[k]=1; }); prgSalvaF(); prgRender(); }
function prgSerieDe(s){ return /B$/.test(s.grupo||'')?'B':'A'; }
function prgIdade(c){ const m=String(c.dn||'').match(/(\d{2})\/(\d{2})\/(\d{4})/); if(!m) return c.nasc?(2026-(+c.nasc))+'':''; const h=new Date(), n=new Date(+m[3],+m[2]-1,+m[1]); let a=h.getFullYear()-n.getFullYear(); if(h<new Date(h.getFullYear(),n.getMonth(),n.getDate())) a--; return a; }
function prgCard(k,c,tirado){
  const s=D.selecoes[k]||{}, id=prgIdade(c);
  return `<div class="pgc${tirado?' fora':''}" title="${esc(c.nome)} · ${esc(s.nome||'')}">
    <div class="pgt"><img src="${esc(s.escudo||'')}" alt="" onerror="this.style.visibility='hidden'"><span class="pgtm">${esc(s.nome||'')}</span><span class="pgps">${esc(POS_PT[c.pos]||c.pos||'')}${c.posD?' · '+esc(c.posD):''}</span></div>
    <div class="pgn">${esc(c.nome||'—')}</div>
    <div class="pgi">${id!==''?`<b>${id}</b> anos`:''}${c.dn?` · ${esc(c.dn)}`:''}</div>
    <div class="pgi">${c.contrato?(c.fl&&c.fl.emprestado?'Empréstimo até ':'Contrato até ')+'<b>'+esc(c.contrato)+'</b>':'Contrato: —'}</div>
    <div class="pgb2">${tirado?`<button class="inc" onclick="togProg('${k}','${c.pid}')">↺ Incluir de novo</button>`:`<button class="tir" onclick="togProg('${k}','${c.pid}')" title="Tirar do Programa">✕ Tirar</button>`}<button class="ver" onclick="fecharPrograma();abrirSel('${k}')" title="Abrir o time">Ver time</button></div>
  </div>`;
}
function prgRender(){
  const el=document.getElementById('prgC'); if(!el||!D) return;
  const S=D.selecoes||{}, ord=ordemSel();
  const vis=k=>PRG_F.ser[prgSerieDe(S[k])]&&!PRG_F.fora[k];
  const todos=[]; ord.forEach(k=>Object.keys(S[k].programa||{}).forEach(pid=>todos.push({k,c:prgJog(k,pid)})));
  const tirados=Object.values(PRG_TIRADOS).filter(t=>!rxNoProg(S[t.k],t.pid)).map(t=>({k:t.k,c:t,tirado:true}));
  const lista=todos.concat(tirados).filter(x=>vis(x.k));
  const nPorTime={}; todos.forEach(x=>nPorTime[x.k]=(nPorTime[x.k]||0)+1);
  const chips=ser=>ord.filter(k=>prgSerieDe(S[k])===ser).map(k=>`<span class="pgch${PRG_F.fora[k]?'':' on'}" onclick="prgTime('${k}')"><img src="${esc(S[k].escudo||'')}" alt="" onerror="this.style.display='none'">${esc(S[k].nome)}${nPorTime[k]?` <b>${nPorTime[k]}</b>`:''}</span>`).join('');
  const blocoSer=ser=>PRG_F.ser[ser]?`<div class="pgser"><h4>SÉRIE ${ser}</h4><div class="pgchs">${chips(ser)}</div></div>`:'';
  const grupos=GRUPOS_POS.map(([p,t])=>{ const l=lista.filter(x=>x.c.pos===p); return l.length?`<h3>${t} <small>${l.filter(x=>!x.tirado).length}</small></h3><div class="pgg">${l.map(x=>prgCard(x.k,x.c,x.tirado)).join('')}</div>`:''; }).join('');
  const outros=lista.filter(x=>!GRUPOS_POS.some(g=>g[0]===x.c.pos));
  const nVis=lista.filter(x=>!x.tirado).length;
  // busca para incluir
  let res='';
  const q=PRG_BUSCA.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  if(q.length>=3){ const r=[]; ord.forEach(k=>Object.values(S[k].convocados||{}).forEach(c=>{ if(r.length<30&&String(c.nome||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').includes(q)) r.push({k,c}); }));
    res=`<div class="pgres">${r.length?r.map(({k,c})=>`<div class="pgr"><span><b>${esc(c.nome)}</b> · ${esc(S[k].nome)} · ${esc(POS_PT[c.pos]||'')}${c.dn?' · '+esc(c.dn):''}</span>${rxNoProg(S[k],c.pid)?'<i>já está no Programa</i>':`<button onclick="togProg('${k}','${c.pid}')">＋ Incluir</button>`}</div>`).join(''):'<div class="pgr">Ninguém com esse nome nos elencos.</div>'}</div>`; }
  el.innerHTML=`<div class="pghd"><h2>📋 Programa</h2><span class="pgtot"><b>${nVis}</b> jogador${nVis===1?'':'es'} na tela · <b>${todos.length}</b> no total</span>
      <label class="pgck"><input type="checkbox" ${PRG_F.ser.A?'checked':''} onchange="prgSer('A')"> Série A</label>
      <label class="pgck"><input type="checkbox" ${PRG_F.ser.B?'checked':''} onchange="prgSer('B')"> Série B</label>
      <button class="cz" onclick="prgTodos(true)">Marcar todos os times</button><button class="cz" onclick="prgTodos(false)">Desmarcar todos</button>
      <span class="esp"></span><button class="ouro" onclick="fecharPrograma()">✕ Fechar</button></div>
    <div class="pgfil">${blocoSer('A')}${blocoSer('B')}</div>
    <div class="pgbus"><input id="prgQ" placeholder="Incluir jogador: digite o nome (3 letras ou mais)" value="${esc(PRG_BUSCA)}" oninput="PRG_BUSCA=this.value;prgRender();const e=document.getElementById('prgQ');e.focus();e.setSelectionRange(e.value.length,e.value.length)">${res}</div>
    ${grupos}${outros.length?`<h3>OUTROS</h3><div class="pgg">${outros.map(x=>prgCard(x.k,x.c,x.tirado)).join('')}</div>`:''}
    ${!lista.length?`<div class="vazio">${todos.length?'Nenhum jogador do Programa nos times marcados.':'Ninguém no Programa ainda. Na lista do time, passe o mouse no jogador e clique em <b>P</b>, ou busque o nome acima.'}</div>`:''}`;
}
(function(){ const r0=render; render=function(){ r0.apply(this,arguments); if(PRG_ON) prgRender(); }; })();
/* Fim de contrato na lista do time (10/12/2026): selo pequeno no canto de baixo do card, "DEZ/29", com uma barrinha
   colorida à esquerda (vermelho até dez/2026, amarelo em 2027, verde-água depois). Empréstimo: barrinha tracejada. */
const RX_MES=['JAN','FEV','MAR','ABR','MAI','JUN','JUL','AGO','SET','OUT','NOV','DEZ'];
// idade do jogador, entre parenteses, para o card da lista (pela data de nascimento; sem ela, pelo ano)
function rxIdade(c){ const m=String(c.dn||'').match(/(\d{2})\/(\d{2})\/(\d{4})/), h=new Date(); let i=null;
  if(m){ i=h.getFullYear()-(+m[3]); if(h.getMonth()+1<+m[2]||(h.getMonth()+1===+m[2]&&h.getDate()<+m[1])) i--; }
  else if(+c.nasc>1900) i=h.getFullYear()-(+c.nasc);
  return i!=null&&i>10&&i<60?`<span class="id">(${i})</span>`:''; }
function rxCtLinha(c){
  const m=String(c.contrato||'').match(/(\d{2})\/(\d{2})\/(\d{4})/);
  if(!m) return '';
  const a=+m[3], cls=a<=2026?' vence':a===2027?' perto':'', emp=c.fl&&c.fl.emprestado;
  return `<span class="ct${cls}${emp?' emp':''}" title="${emp?'Empréstimo':'Contrato'} até ${esc(c.contrato)}">${RX_MES[+m[2]-1]||m[2]}/${m[3].slice(2)}</span>`;
}
