/* 14/12/2026 — FICHA DO GOLEIRO no campograma (pedido do Henrique: "ao clicar nos goleiros, a amostragem dos indicadores
   específicos de goleiro, com o mesmo conceito de vermelho, amarelo, verde e azul; sem a parte física, só técnica").
   Indicadores = os do radar de goleiro dele: gols evitados /90 (o FOCO), % de defesas, saídas /90, passes certos %,
   passes longos certos %, % de duelos aéreos ganhos e jogos sem sofrer gol /90 — mais os 4 de duelo (regra dele para
   todas as posições).
   RÉGUA (verde) = média do goleiro (900+ min) dos times que SUBIRAM na Brasil B 2022–2026 (estudo Goleiros do Scout
   Center, 25 goleiros que sobem × 27 que caem). Amarelo = até 10% abaixo dela; em gols evitados, entre 0 e a régua
   (abaixo de zero ele deixa passar mais do que o xG manda). Vermelho = abaixo. Azul = o melhor da Brasil B atual.
   Média e melhor = goleiros da Brasil B com 900+ min (dez26) — ou da liga dele, quando o botão troca para a liga.
   Dados: os do próprio app (Wyscout dez26): gk_def, gk_evi, gk_sai, gk_pas, cs/min do cadastro; passes longos, aéreos
   e duelos do TEC_ATUAL (recorte dez26) ou, sem ele, dos indicadores da posição. */
(function () {
  const REF = {   /* estudo Goleiros (Plataforma Nova/estudos/goleiros/_fonte/goleiros.py), Brasil B 2022–2026, 900+ min: média de quem sobe e de quem cai */
    evit: { sobe: 0.074, cai: -0.043 }, def: { sobe: 76.8, cai: 70.3 }, sai: { sobe: 1.56, cai: 1.49 }, pas: { sobe: 84.1, cai: 82.2 },
    lon: { sobe: 59.7, cai: 59.1 }, aer: { sobe: 93.1, cai: 87.0 }, cs: { sobe: 0.365, cai: 0.198 },
  };
  const TA = { lon: 9, aer: 33, d90: 28, dg: 29, ddg: 31, dog: 26, pas: 1 };
  const KP = { lon: 'Passes longos %', aer: 'Aéreos %', d90: 'Duelos /90', dg: 'Duelos %', ddg: 'Duelos def. %', pas: 'Passes certos %' };
  const IND = [
    { k: 'evit', rot: 'Gols evitados /90', casas: 2, foco: 1, dica: 'gols que ele evitou além do esperado pelo xG das finalizações no gol (positivo = defende mais do que devia)' },
    { k: 'def', rot: '% de defesas', casas: 1, dica: 'defesas ÷ finalizações no gol' },
    { k: 'aer', rot: '% duelos aéreos ganhos', casas: 1 },
    { k: 'pas', rot: 'Passes certos %', casas: 1 },
    { k: 'sai', rot: 'Saídas /90', casas: 2, estilo: 1, dica: 'saídas do gol para cortar a bola — no estudo quase não separa quem sobe de quem cai: é estilo' },
    { k: 'lon', rot: 'Passes longos certos %', casas: 1, estilo: 1, dica: 'no estudo quase não separa quem sobe de quem cai: é estilo, a escolher pelo modelo de jogo' },
  ];
  const TIME = [{ time: 1, k: 'cs', rot: 'Jogos sem sofrer gol /90', casas: 2, dica: 'depende muito da defesa do time, não só do goleiro' }];
  const DUE = [
    { k: 'd90', rot: 'Duelos /90', casas: 2 }, { k: 'dg', rot: 'Duelos ganhos %', casas: 1 },
    { k: 'ddg', rot: 'Duelos def. ganhos %', casas: 1 }, { k: 'dog', rot: 'Duelos ofens. ganhos %', casas: 1 },
  ];
  const PERTO = 0.10;
  const n = (v, c) => (typeof v === 'number' && isFinite(v)) ? v.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c }) : '—';
  const sinal = (v, c) => (typeof v === 'number' && v > 0 ? '+' : '') + n(v, c);
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const pk = j => (typeof primaryKey === 'function' ? primaryKey(j) : j.n + ' - ' + j.t + ' - ' + j.l);
  function tec(j) { try { return (window.TEC_ATUAL && window.TEC_ATUAL.jog[pk(j)]) || null; } catch (e) { return null; } }
  function valores(j, dados) {
    const o = {}, t = tec(j), kp = {};
    if (dados && dados.ok) dados.linhas.forEach(l => { const nm = dados.nomes[l[0]]; if (nm && typeof l[1] === 'number') kp[nm[1]] = l[1]; });
    const num = x => (typeof x === 'number' && isFinite(x)) ? x : null;
    o.evit = num(j.gk_evi); o.def = num(j.gk_def); o.sai = num(j.gk_sai); o.pas = num(j.gk_pas);
    Object.keys(TA).forEach(k => { if (o[k] == null) o[k] = t ? num(t[TA[k]]) : null; if (o[k] == null && KP[k]) o[k] = num(kp[KP[k]]); });
    o.cs = (typeof j.cs === 'number' && j.min > 0) ? j.cs / j.min * 90 : null;
    return o;
  }
  /* média e melhor de cada indicador na coorte (Brasil B ou a liga dele), goleiros com 900+ min */
  const cache = {};
  function coorte(liga) {
    if (cache[liga]) return cache[liga];
    const gs = (typeof BASE !== 'undefined' ? BASE : []).filter(x => x.p === 'GOL' && x.l === liga && (x.min || 0) >= 900);
    const out = { n: gs.length };
    [...IND, ...TIME, ...DUE].forEach(i => {
      const vs = gs.map(x => valores(x, null)[i.k]).filter(v => v != null);
      out[i.k] = vs.length >= 5 ? { med: vs.reduce((a, b) => a + b, 0) / vs.length, best: Math.max(...vs), n: vs.length } : null;
    });
    return cache[liga] = out;
  }
  function cor(i, v, c) {
    if (v == null) return '';
    const r = REF[i.k] && REF[i.k].sobe, best = c && c.best;
    if (best != null && v >= best) return 'b';
    const s = r != null ? r : (c ? c.med : null); if (s == null) return '';
    if (v >= s) return 'v';
    if (i.k === 'evit') return v >= 0 ? 'a' : 'r';
    return v >= s * (1 - PERTO) - 1e-9 ? 'a' : 'r';
  }
  function linha(i, v, c) {
    const r = REF[i.k] ? REF[i.k].sobe : null, m = c ? c.med : null, b = c ? c.best : null, cl = cor(i, v, c);
    const cand = [v, r, m, b].filter(x => typeof x === 'number');
    const lo = Math.min(0, ...cand), hi = Math.max(...cand, 1e-6), w = x => Math.max(0, Math.min(100, (x - lo) / (hi - lo || 1) * 100)).toFixed(1);
    const rg = r != null ? r : m;
    const t = i.rot + ': ' + (v == null ? 'sem dado' : n(v, i.casas)) + (r != null ? ' · RÉGUA: média do goleiro dos times que subiram (Brasil B 2022–26) ' + n(r, i.casas) + ' · quem cai ' + n(REF[i.k].cai, i.casas) : '') +
      (m != null ? ' · média ' + n(m, i.casas) + ' · melhor ' + n(b, i.casas) + ' (' + c.n + ' goleiros)' : '') + (i.dica ? ' · ' + i.dica : '');
    return '<div class="fi-linha sf sf6 ' + ({ b: 'lider', v: 'acima', a: 'perto', r: 'abaixo' }[cl] || 'neutro') + (!i.estilo && REF[i.k] && !i.time ? ' fund' : '') + '" title="' + E(t) + '">' +
      '<span class="rot">' + (!i.estilo && !i.time && REF[i.k] ? '<i class="sf-f" title="conta na contagem do topo (nível de quem sobe)">●</i>' : '') + E(i.rot) + (i.foco ? ' <small class="gk-foco">foco</small>' : '') + (i.estilo ? ' <small class="gk-est">estilo</small>' : '') + '</span>' +
      '<span class="val">' + (v == null ? '—' : (i.k === 'evit' ? sinal(v, i.casas) : n(v, i.casas))) + '</span>' +
      '<span class="fi-barra">' + (v == null ? '' : '<i style="width:' + w(v) + '%"></i>') + (rg != null ? '<span class="marca' + (r != null ? ' sobe' : '') + '" style="left:' + w(rg) + '%"></span>' : '') + '</span>' +
      '<span class="sf-sobe">' + (r != null ? (i.k === 'evit' ? sinal(r, i.casas) : n(r, i.casas)) : '') + '</span><span class="med">' + (m != null ? n(m, i.casas) : '—') + '</span><span class="mx">' + (b != null ? n(b, i.casas) : '—') + '</span></div>';
  }
  const cab = '<div class="fi-linha sf sf6 cab"><span class="rot">indicador</span><span class="val">goleiro</span><span></span><span class="sf-sobe">sobe</span><span class="med">média</span><span class="mx">melhor</span></div>';
  const grupo = (tit, cls, lst, vals, co, extra) => '<div class="fi-grupo"><h4 class="sf-gh ' + cls + '">' + tit + (extra || '') + '</h4>' + cab + lst.map(i => linha(i, vals[i.k], co[i.k])).join('') + '</div>';

  /* devolve o corpo da ficha (HTML) ou '' se não for goleiro */
  window.golFicha = function (j, dados, op) {
    try {
      if (!j || j.p !== 'GOL') return '';
      op = op || {};
      const liga = op.liga && j.l ? j.l : 'Brasil B', co = coorte(liga), v = valores(j, dados);
      const medidos = IND.filter(i => v[i.k] != null && !i.estilo);
      const nv = medidos.filter(i => ['v', 'b'].includes(cor(i, v[i.k], co[i.k]))).length;
      const ev = v.evit, cEv = cor(IND[0], ev, co.evit);
      const seta = ev == null ? 'n' : cEv === 'b' || cEv === 'v' ? 'v' : cEv === 'a' ? 'a' : 'r';
      const leitura = { v: 'evita gols como o goleiro de quem sobe (ou mais)', a: 'evita gols, mas menos que o goleiro de quem sobe', r: 'deixa passar mais do que o xG manda — nível do goleiro de quem cai', n: 'sem gols evitados no Wyscout' }[seta];
      const mil = x => (Number(x) || 0).toLocaleString('pt-BR');
      const t = tec(j), meta = (window.TEC_ATUAL && window.TEC_ATUAL.meta && window.TEC_ATUAL.meta[pk(j)]) || null;
      const temp = /^(Brasil|Argentina|Chile|Col[oô]mbia|Equador|Paraguai|Peru|Uruguai|Venezuela|Bol[ií]via|Su[eé]cia|Noruega|Finl[aâ]ndia|Jap[aã]o|Coreia|China|EUA|MLS)/i.test(j.l || '') ? 'temporada 2026' : 'temporada 2026/27';
      const per = 'Período: ' + temp + ' da ' + (j.l || 'liga') + ', até ' + (meta ? String(meta[2]).replace(/^([a-z]{3})(\d{2})$/, '$1/20$2') : 'dez/2026') + ' (Wyscout)' + (meta ? ' · ' + meta[1] + ' jogos · ' + mil(meta[0]) + ' min' : (j.tec_rec || 'base do ranking') + (j.min ? ' · ' + mil(j.min) + ' min' : ''));
      const curto = (j.min || 0) < 900 ? ' <span class="gk-curto">só ' + mil(j.min) + ' min · amostra curta</span>' : '';
      const resumo = '<div class="fi-resumo gk-resumo">' +
        '<div class="fi-res"><span class="fi-res-l sel-' + seta + (cEv === 'b' ? ' sel-top' : '') + '">' + ({ v: '▲', a: '↔', r: '▼', n: '?' })[seta] + '</span><div><b>Gols evitados /90: <i>' + (ev == null ? '—' : sinal(ev, 2)) + '</i> — o foco</b><small>' + leitura +
        ' · régua: quem sobe <strong>' + sinal(REF.evit.sobe, 2) + '</strong>, quem cai <strong>' + sinal(REF.evit.cai, 2) + '</strong>' + curto + '</small><small class="fi-per">' + E(per) + '</small></div></div>' +
        '<div class="fi-res"><span class="fi-res-l sf-res-pct sel-' + (!medidos.length ? 'n' : nv / medidos.length >= 0.6 ? 'v' : nv / medidos.length >= 0.35 ? 'a' : 'r') + '">' + nv + '/' + medidos.length + '</span><div><b>Indicadores do goleiro no nível de quem sobe ou acima</b><small>os 4 marcados com ● (gols evitados, % de defesas, % aéreos, passes certos) · saídas e passe longo ficam fora (estilo: não separam quem sobe de quem cai) · ' +
        (liga === 'Brasil B' ? 'média e melhor = goleiros da Brasil B com 900+ min (' + co.n + ')' : 'média e melhor = goleiros da ' + E(liga) + ' com 900+ min (' + co.n + ')' + (co.n < 8 ? ' — amostra curta' : '')) + '</small></div></div></div>';
      const leg = '<div class="fi-leg"><span><i class="v"></i>no nível do goleiro de quem sobe ou acima</span><span><i class="am"></i>até 10% abaixo (gols evitados: entre 0 e a régua)</span><span><i class="r"></i>abaixo</span><span><i class="az"></i>o melhor da ' + (liga === 'Brasil B' ? 'Brasil B' : E(liga)) + '</span>' +
        '<span><strong>Régua (traço):</strong> média do goleiro (900+ min) dos times que subiram na Brasil B 2022–26 · duelos: média da coorte</span><span><b class="sf-f">●</b> conta na contagem do topo (os 4 que separam quem sobe de quem cai)</span><span>estilo = não separa quem sobe de quem cai; a escolher pelo modelo de jogo</span><span>goleiro não tem físico (o SkillCorner não rastreia)</span></div>';
      return resumo + '<div class="gk-grid">' +
        grupo('Goleiro', 'g-ofe', IND, v, co, ' <b class="sf-cont" title="no nível de quem sobe ou acima (sem os de estilo)">' + nv + '/' + medidos.length + '</b>') +
        '<div class="gk-col2">' + grupo('Jogo da equipe', 'gk-neu', TIME, v, co) + grupo('Duelos', 'gk-neu', DUE, v, co) + '</div></div>' + leg;
    } catch (e) { console.warn('golFicha', e); return ''; }
  };
})();
