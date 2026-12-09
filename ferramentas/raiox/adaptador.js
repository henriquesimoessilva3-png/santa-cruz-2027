/* Santa Cruz (09/12/2026): o Raio X grava no Firestore do projeto do Santa Cruz, não no Firebase do Scout System.
   Fica na coleção `cenarios` (a única liberada pelo firestore.rules, só para os e-mails da lista), em documentos
   que começam com "~" — a lista de grupos do app não lê esses:
     ~raiox_lista            a lista (o nome do Raio X)
     ~raiox_br2026           o resto do relatório (fontes...)
     ~raiox_br2026_t_<time>  um documento por time (elenco, destaques, fichas, posições)
   A camada abaixo imita o pedaço do Realtime Database que a página usa (ref, on, off, once, set, update),
   para o resto do código continuar igual ao do Scout System. */
const FS={db:null};
const RXDOC={lista:'~raiox_lista', meta:c=>'~raiox_'+c, prefT:c=>'~raiox_'+c+'_t_', time:(c,k)=>'~raiox_'+c+'_t_'+k};
const fsCol=()=>FS.db.collection('cenarios');
const copia=v=>v==null?null:JSON.parse(JSON.stringify(v));
// como o Realtime Database: null e undefined somem dos objetos
function rxLimpa(v){
  if(v===undefined||v===null) return null;
  if(Array.isArray(v)) return v.map(x=>rxLimpa(x));
  if(typeof v==='object'){ const o={}; for(const [k,x] of Object.entries(v)){ const y=rxLimpa(x); if(y!==null) o[k]=y; } return o; }
  return v;
}
function rxMapa(path){
  const s=String(path).split('/').filter(Boolean); if(s[0]===RAIZ) s.shift();
  if(s[0]==='lista') return {doc:RXDOC.lista,f:s.slice(1)};
  if(s[0]==='dados'&&s[1]){ const c=s[1];
    if(s.length===2) return {agg:'dados',c};
    if(s[2]==='selecoes'){ if(s.length===3) return {agg:'sel',c}; return {doc:RXDOC.time(c,s[3]),f:s.slice(4)}; }
    return {doc:RXDOC.meta(c),f:s.slice(2)}; }
  throw new Error('caminho fora do Raio X: '+path);
}
const rxPega=(o,f)=>{ for(const k of f){ if(o==null||typeof o!=='object') return null; o=o[k]; } return o===undefined?null:o; };
function rxTimesQ(c){ const p=RXDOC.prefT(c), FP=firebase.firestore.FieldPath; return fsCol().where(FP.documentId(),'>=',p).where(FP.documentId(),'<',p+''); }
const rxJunta=(meta,sel)=>{ const o=Object.assign({},meta||{}); if(Object.keys(sel).length) o.selecoes=sel; return Object.keys(o).length?o:null; };
async function rxLer(path){
  const m=rxMapa(path);
  if(m.agg){ const sel={}; (await rxTimesQ(m.c).get()).forEach(d=>{ sel[d.id.slice(RXDOC.prefT(m.c).length)]=d.data(); });
    if(m.agg==='sel') return Object.keys(sel).length?sel:null;
    const md=await fsCol().doc(RXDOC.meta(m.c)).get(); return rxJunta(md.exists?md.data():{},sel); }
  const d=await fsCol().doc(m.doc).get(); return d.exists?copia(rxPega(d.data(),m.f)):null;
}
// uma gravação vira [{doc, f (campos), v}]
function rxExpande(path,v){
  const m=rxMapa(path);
  if(m.agg==='sel') return Object.entries(v||{}).map(([k,x])=>({doc:RXDOC.time(m.c,k),f:[],v:x}));
  if(m.agg==='dados') return Object.entries(v||{}).flatMap(([k,x])=>rxExpande(path.replace(/\/+$/,'')+'/'+k,x));
  return [{doc:m.doc,f:m.f,v}];
}
async function rxAplica(muds){
  const FP=firebase.firestore.FieldPath, FV=firebase.firestore.FieldValue, por={};
  muds.forEach(x=>(por[x.doc]=por[x.doc]||[]).push(x));
  await Promise.all(Object.entries(por).map(async([doc,L])=>{
    const ref=fsCol().doc(doc);
    const inteiro=L.filter(x=>!x.f.length).pop();
    if(inteiro){ const v=rxLimpa(inteiro.v); if(v==null||typeof v!=='object') await ref.delete(); else await ref.set(v); L=L.filter(x=>x.f.length); if(!L.length) return; }
    const args=[]; L.forEach(x=>{ const v=rxLimpa(x.v); args.push(new FP(...x.f), v==null?FV.delete():v); });
    try{ await ref.update(...args); }
    catch(e){ if(e.code!=='not-found') throw e;
      const o={}; L.forEach(x=>{ const v=rxLimpa(x.v); if(v==null) return; let p=o; x.f.slice(0,-1).forEach(k=>{ p=p[k]=(p[k]&&typeof p[k]==='object')?p[k]:{}; }); p[x.f[x.f.length-1]]=v; });
      await ref.set(o,{merge:true}); }
  }));
}
function rxRef(path){
  const snap=v=>({val:()=>copia(v)});
  return {
    _u:[],
    on(ev,cb){ const m=rxMapa(path);
      if(m.agg){ let meta=null, sel=null; const vai=()=>{ if(meta===null||sel===null) return; cb(snap(m.agg==='sel'?(Object.keys(sel).length?sel:null):rxJunta(meta,sel))); };
        if(m.agg==='dados') this._u.push(fsCol().doc(RXDOC.meta(m.c)).onSnapshot(d=>{ meta=d.exists?d.data():{}; vai(); },e=>rxErro(e)));
        else meta={};
        this._u.push(rxTimesQ(m.c).onSnapshot(q=>{ sel={}; q.forEach(d=>{ sel[d.id.slice(RXDOC.prefT(m.c).length)]=d.data(); }); vai(); },e=>rxErro(e)));
      } else this._u.push(fsCol().doc(m.doc).onSnapshot(d=>cb(snap(d.exists?rxPega(d.data(),m.f):null)),e=>rxErro(e)));
      return this; },
    off(){ this._u.forEach(u=>{ try{u()}catch(e){} }); this._u=[]; },
    async once(){ return snap(await rxLer(path)); },
    set(v){ return rxAplica(rxExpande(path,v)); },
    update(obj){ const base=String(path).replace(/\/+$/,''); return rxAplica(Object.entries(obj||{}).flatMap(([k,v])=>rxExpande(base+'/'+k,v))); }
  };
}
function rxErro(e){
  const st=document.getElementById('stBanco');
  if(st) st.textContent=(e&&e.code)==='permission-denied'?'sem permissão: seu e-mail não está liberado':'sem conexão: '+((e&&e.message)||e);
}
function rxTelaLogin(msg){
  document.getElementById('stBanco').textContent='sem login';
  document.getElementById('princ').innerHTML=`<div class="vazio" style="max-width:520px;margin:60px auto;text-align:center;line-height:1.5">
    ${msg||'O Raio X é da equipe do Santa Cruz: entre com o Google (o mesmo e-mail liberado no app).'}<br><br>
    <button class="ouro" onclick="rxEntrar()">Entrar com o Google</button></div>`;
}
async function rxEntrar(){
  try{ await firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider()); location.reload(); }
  catch(e){ if(!/popup-closed|cancelled-popup/.test((e&&e.code)||'')) alert('Não deu para entrar: '+((e&&e.message)||e)); }
}
async function iniciar(){
  montarSelEu(); checarExtensao();
  try{
    const cfg=await (await fetch('../../dados/firebase.json',{cache:'no-cache'})).json();
    if(!firebase.apps.length) firebase.initializeApp(cfg);
    const u=await new Promise(ok=>{ const off=firebase.auth().onAuthStateChanged(x=>{ off(); ok(x); }); });
    if(!u) return rxTelaLogin();
    FS.db=firebase.firestore(); db={ref:rxRef}; storage=null;
    try{ await rxGarantir(); }
    catch(e){ if((e&&e.code)==='permission-denied') return rxTelaLogin('O e-mail <b>'+esc(u.email||'')+'</b> não está liberado no Santa Cruz. Peça para incluir no firestore.rules, ou entre com outro.'); throw e; }
    db.ref(RAIZ+'/lista').on('value',s=>{ LISTA=s.val()||{}; montarSelComp(); if(!CID||!LISTA[CID]||LISTA[CID].apagada){ const k=Object.keys(LISTA).filter(k=>!LISTA[k].apagada).sort((a,b)=>(LISTA[b].criado||'').localeCompare(LISTA[a].criado||''))[0]; if(k) trocarComp(k); else render(); } else if(!_ouvindo) trocarComp(CID); });
    document.getElementById('stBanco').textContent='● salvo · '+(u.email||'');
  }catch(e){ document.getElementById('stBanco').textContent='sem conexão: '+((e&&e.message)||e); render(); }
}
