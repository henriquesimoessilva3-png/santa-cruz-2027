/* Santa Cruz 2027 - Montagem de Elenco */
'use strict';

/* ---------------- configuracao das posicoes ---------------- */
const VAGAS_PADRAO = 3;
/* As siglas na TELA sao as internacionais (GK, RCB, LB, DM, CM, AM, LW, CF...).
   O codigo interno segue o portugues (GOL, ZD, LE...) porque e a chave da base, dos
   KPIs em dados/kpis/<POS>.json e dos cenarios ja gravados — trocar a chave exigiria
   migrar tudo isso. `sig` e so a etiqueta; `c` continua sendo a chave. */
const POSICOES = [
  { c:'GOL', sig:'GK',  nome:'Goleiro',           setor:'gol',    faixa:'gol' },
  { c:'LE',  sig:'LB',  nome:'Lateral Esquerdo',  setor:'defesa', faixa:'defesa' },
  { c:'ZE',  sig:'LCB', nome:'Zagueiro Esquerdo', setor:'defesa', faixa:'defesa' },
  { c:'ZD',  sig:'RCB', nome:'Zagueiro Direito',  setor:'defesa', faixa:'defesa' },
  { c:'LD',  sig:'RB',  nome:'Lateral Direito',   setor:'defesa', faixa:'defesa' },
  { c:'VOL', sig:'DM',  nome:'Volante',           setor:'meio',   faixa:'meio' },
  { c:'MED', sig:'CM',  nome:'Médio',             setor:'meio',   faixa:'meio' },
  { c:'MEI', sig:'AM',  nome:'Meia',              setor:'meio',   faixa:'meia' },
  { c:'EE',  sig:'LW',  nome:'Extremo Esquerdo',  setor:'ataque', faixa:'ataque' },
  { c:'CA',  sig:'CF',  nome:'Atacante',          setor:'ataque', faixa:'ataque' },
  { c:'ED',  sig:'RW',  nome:'Extremo Direito',   setor:'ataque', faixa:'ataque' },
];
/* codigo interno -> etiqueta de tela */
const SIGLA_POS = {};
POSICOES.forEach(p => { SIGLA_POS[p.c] = p.sig; });
function sig(cod) { return SIGLA_POS[cod] || cod; }
/* Layout do campograma. No campo deitado cada coluna empilha as suas posicoes e o
   conjunto fica centrado na vertical; no campo em pe cada linha distribui as posicoes
   na horizontal. As alturas saem dos cards de verdade — nao sobra vao nem falta espaco. */
const LAYOUT = {
  /* Campo deitado: os laterais ficam a frente dos zagueiros e abertos nas pontas
     (espalhar), e os extremos a frente do meia, tambem abertos. */
  horizontal: [
    /* as colunas centradas ficam igualmente espacadas de 10% a 90%: sao elas que
       disputam a faixa do meio, e esse vao define o tamanho do card. As abertas
       entram no meio do caminho, sem brigar por espaco (ficam no topo e na base). */
    { x: 8,  pos: ['GOL'] },
    { x: 29, pos: ['ZE', 'ZD'] },
    { x: 40, pos: ['LE', 'LD'], espalhar: true },
    { x: 50, pos: ['VOL', 'MED'] },
    { x: 71, pos: ['MEI'] },
    { x: 81, pos: ['EE', 'ED'], espalhar: true },
    { x: 92, pos: ['CA'] },
  ],
  vertical: [
    { pos: ['EE', 'CA', 'ED'], xs: [14, 50, 86] },
    { pos: ['MEI'], xs: [50] },
    { pos: ['VOL', 'MED'], xs: [30, 70] },
    { pos: ['LE', 'LD'], xs: [8, 92] },
    { pos: ['ZE', 'ZD'], xs: [34, 66] },
    { pos: ['GOL'], xs: [50] },
  ],
};
const GAP_CARD = 18;      /* respiro entre cards empilhados */
const MARGEM_CAMPO = 12;  /* respiro para as linhas do gramado */
const SETORES = [
  { c:'gol',    nome:'Goleiros', cor:'#f5a524' },
  { c:'defesa', nome:'Defesa',   cor:'#3b82f6' },
  { c:'meio',   nome:'Meio',     cor:'#a855f7' },
  { c:'ataque', nome:'Ataque',   cor:'#22c55e' },
];
const STATUS = ['alvo','negociando','fechado','elenco','encerrada'];   /* 21/10/2026: + negociação encerrada (vermelho) */
const STATUS_ROT = { alvo:'Alvo', negociando:'Negociando', fechado:'Fechado', elenco:'Elenco atual', encerrada:'Negociação encerrada', sem:'Sem status de negociação' };

const GRUPOS_LIGA = {
  brasil:    ['Brasil A','Brasil B','Brasil C'],
  brasilbc:  ['Brasil B','Brasil C'],
  sulamerica:['Argentina A','Argentina B','Argentina RESERVAS','Uruguai','Paraguai','Chile',
              'Bolivia','Peru','Equador A','Equador B','Colombia A','Colombia B','Venezuela'],
  europa:    ['Portugal A','Portugal B','Portugal C','Espanha A','Espanha B','Espanha C',
              'Italia A','Italia B','Italia C','Inglaterra A','Inglaterra B','Alemanha A','Alemanha B',
              'França A','França B','Holanda','Belgica A','Belgica B','Suiça','Austria','Grecia',
              'Polonia','Tcheca','Croacia','Servia','Romenia','Bulgaria','Hungria','Eslovaquia',
              'Dinamarca','Noruega','Suecia','Escocia','Turquia','Ucrania','Russia'],
};
/* Rotulos dos botoes de regiao e modos de nacionalidade, fora de montarChips e do HTML
   para que outras telas (proto_c.js) usem os MESMOS grupos e textos em vez de copiar.
   A ordem aqui e a ordem dos botoes. 'todas' nao tem lista em GRUPOS_LIGA de proposito:
   significa nao filtrar por liga.
   NACAO_MODOS: os valores sao os que passaNacao entende; o select #fNacao e montado
   daqui em ligar(), entao mudar um texto aqui muda a janela de busca junto.
   Quem le estas const de outro script precisa ler DENTRO de funcao chamada depois
   que app.js carregou: const de nivel de cima nao existe antes disso. */
const GRUPOS_LIGA_ROTULOS = [
  { c:'brasil', r:'Brasil A/B/C' }, { c:'brasilbc', r:'Brasil B+C' },
  { c:'sulamerica', r:'América do Sul' }, { c:'europa', r:'Europa' },
  { c:'todas', r:'Todas as ligas' },
];
const NACAO_MODOS = [
  { v:'',      r:'Qualquer nacionalidade' },
  { v:'br',    r:'Só brasileiros' },
  { v:'sul',   r:'Só sul-americanos (com Brasil)' },
  { v:'sulex', r:'Sul-americanos estrangeiros' },
  { v:'ex',    r:'Só estrangeiros' },
];

/* nome do pais -> sigla curta para o selo no card */
const SIGLA_PAIS = {
  Argentina:'ARG', Uruguay:'URU', Colombia:'COL', Chile:'CHI', Paraguay:'PAR',
  Peru:'PER', Ecuador:'EQU', Bolivia:'BOL', Venezuela:'VEN', Portugal:'POR',
  Spain:'ESP', Italy:'ITA', France:'FRA', Germany:'ALE', England:'ING',
  Netherlands:'HOL', Belgium:'BEL', Nigeria:'NGA', Ghana:'GAN', Japan:'JAP',
  'Korea Republic':'COR', Mexico:'MEX', 'United States':'EUA', Angola:'ANG',
  'Cape Verde':'CPV', Senegal:'SEN', Morocco:'MAR', Ukraine:'UCR', Russia:'RUS',
  Serbia:'SER', Croatia:'CRO', Poland:'POL', Romania:'ROM', Sweden:'SUE',
  Norway:'NOR', Denmark:'DIN', Switzerland:'SUI', Austria:'AUT', Greece:'GRE',
  Turkey:'TUR', Israel:'ISR', Australia:'AUS', Canada:'CAN', Guinea:'GUI',
  'Ivory Coast':'CIV', Cameroon:'CAM', Mali:'MAL', Algeria:'ARG.', Tunisia:'TUN',
};

/* ---------------- estado ---------------- */
const CHAVE_LOCAL = 'sc2027_estado';
const VERSAO = 6;  /* v2: campo deitado · v3: compacto · v4: limite de 9 estrangeiros
                      · v5: Main = titular, nível gravado para quem já era titular
                      · v6: orçamento de R$ 31,9 MM no ano (saem teto 2,8 MM e fator 1,25) */
/* Orcamento (decisao do Henrique, 14/09/2026), a mesma conta da planilha
   "Squad and Budget.xlsx": o custo anual dos JOGADORES e R$ 31.900.000 (soma por status:
   6,4 + 16 + 5,5 + 2,4 + 1,6 MM), apropriado em 13 periodos => teto mensal de
   R$ 2.453.846. A massa salarial e R$ 26.000.000 / 13 = R$ 2.000.000, e o fator e o
   da celula M17 da planilha: 31,9 / 26 = 1,2269. A comissao tecnica NAO esta nos 31,9 MM,
   entao parte de zero no teto; o que for lancado no modal Orcamento sai da massa salarial.
   Guardados como FRACAO, e nao arredondados, para o disponivel dar 2.000.000 e o ano dar
   31.900.000 cravados — o 1,2269 digitado a mao da R$ 2.000.038. */
const TETO_PADRAO = 31900000 / 13;
const FATOR_PADRAO = 31900000 / 26000000;
const COMISSAO_PADRAO = 0;
let BASE = [];
/* Historico de tres temporadas (dados/historico.json, gerado por preparar_historico.py),
   indexado pela primary_key da temporada corrente. Vem em arquivo separado porque so
   ~18 mil dos 40 mil jogadores da base tem passagem pelo Wyscout. */
let HIST = { temporadas: [], jogadores: {} };
const MIN_TEMPORADA = 3400;   /* ~38 jogos x 90: a referencia de "temporada inteira" */
const JOGOS_TEMPORADA = 38;   /* a mesma referencia, quando so ha jogos (oGol) */
/* Quantos gols numa temporada ja a tornam "goleadora" para a conta de recorrencia.
   Fica aqui em cima, e nao junto de RANGES_FC, porque FC_COLUNAS le esta constante
   ao ser montada — `const` mais abaixo no arquivo daria erro de TDZ e derrubaria a
   tela inteira (ja aconteceu com a VERSAO). */
const GOLS_TEMPORADA = 5;

/* As tres temporadas do jogador, sempre com o mesmo tamanho da lista de temporadas
   (posicoes sem dado vem nulas), ou null quando ele nao tem historico nenhum. */
function hist(pk) {
  return (pk && HIST.jogadores[pk]) || null;
}
function histDoElenco(j) {
  return hist(j && j.pk);
}
/* Somas e recorrencia. `golsMin` e o que conta como "temporada goleadora". */
function histResumo(pk, golsMin) {
  const h = hist(pk);
  if (!h) return null;
  const soma = k => h.reduce((s, x) => s + ((x && x[k]) || 0), 0);
  const atual = h[h.length - 1] || null;
  return {
    temporadas: h.filter(Boolean).length,
    /* minutos so do Wyscout; jogos das duas fontes */
    min: soma('min'), jogos: soma('j'), gols: soma('g'), assist: soma('a'), cabeca: soma('gc'),
    soOgol: h.some(x => x && x.fonte === 'ogol'),
    /* em quantas temporadas ele fez pelo menos `golsMin` gols */
    goleadoras: h.filter(x => x && (x.g || 0) >= (golsMin || 5)).length,
    /* cobrancas por 90 na temporada corrente: escanteio + falta, mesma escala */
    cobrancas: atual ? Math.round(((atual.esc || 0) + (atual.fal || 0)) * 100) / 100 : null,
    penaltis: soma('pen'),
  };
}
let estado = novoEstado();
let posAtual = null;
let ordem = { campo:'ov', desc:true };
let filtroGrupo = 'brasil';
let resultado = [];

function novoEstado() {
  const el = {};
  POSICOES.forEach(p => { el[p.c] = []; });
  return {
    id: null, nome: 'Grupo 1',
    teto: (() => { try { const d = parseFloat(localStorage.getItem('sc_dispPadrao')); if (d > 0) return Math.round(d * FATOR_PADRAO + COMISSAO_PADRAO); } catch (e) {} return TETO_PADRAO; })(),  // custo total mensal maximo (19/10: o disponível digitado vira o padrão)
    comissao: COMISSAO_PADRAO, // custo mensal da comissao tecnica (fora dos 31,9 MM)
    fator: FATOR_PADRAO, // custo do clube = salario do jogador x fator
    limiteEstrangeiros: 9,
    cotacaoEuro: 6.3,
    ct: { detalhar: false, encargos: true, itens: [] },
    orientacao: 'horizontal', denso: true, tema: 'escuro', ajustar: true, zoom: 'caber', v: VERSAO,
    metas: { gol:8, defesa:27, meio:30, ataque:35 },
    alvoAtletas: {}, elenco: el,
    emp: {}, empExtra: [],   /* aba Empresários: dados por jogador e nomes de fora */
    indicados: [],           /* aba Indicados: a fila do que chega de fora */
  };
}

/* ---------------- utilidades ---------------- */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));

/* O formato curto tinha uma casa só, a dos milhares: R$ 2.000.000 saía "R$ 2000k", que é
   longo e ainda obriga a converter de cabeça. Ganhou a casa dos milhões — 20/09. */
function brl(n, curto) {
  n = Number(n) || 0;
  if (curto && Math.abs(n) >= 1e6) {
    return 'R$ ' + (n / 1e6).toFixed(Math.abs(n) >= 1e7 ? 1 : 2).replace('.', ',') + ' mi';
  }
  if (curto && Math.abs(n) >= 1000) {
    return 'R$ ' + (n / 1000).toFixed(Math.abs(n) >= 100000 ? 0 : 1).replace('.', ',') + 'k';
  }
  return 'R$ ' + n.toLocaleString('pt-BR', { maximumFractionDigits: 0 });
}
/* 22/10/2026 — versão dos dados: sobe quando dados são colados, quando chegam os indicadores
   de uma posição ou muda a base de cadastrados à mão. As abas pesadas (Tipo físico) guardam o que calcularam por versão e
   só refazem quando ela muda — antes recalculavam ~2.400 linhas a cada abertura (1 a 4 s). */
window.DADOS_VER = 1;
function dadosMudaram() { window.DADOS_VER = (window.DADOS_VER || 0) + 1; }
function milhar(n) { return (Number(n) || 0).toLocaleString('pt-BR', { maximumFractionDigits: 0 }); }
/* o fator e 31,9/26: sem o corte, a tela escreveria 1,226923076923077 */
function fmtFator(f) { return (Number(f) || 0).toLocaleString('pt-BR', { maximumFractionDigits: 4 }); }

function paraDecimal(txt) {
  const n = parseFloat(String(txt == null ? '' : txt).replace(',', '.').replace(/[^\d.]/g, ''));
  return isNaN(n) ? 0 : n;
}
function paraNumero(txt) {
  if (txt === null || txt === undefined) return 0;
  let s = String(txt).toLowerCase().trim().replace(/r\$/g, '').replace(/\s/g, '');
  let mult = 1;
  if (/mil$/.test(s)) { mult = 1000; s = s.replace(/mil$/, ''); }
  else if (/k$/.test(s)) { mult = 1000; s = s.replace(/k$/, ''); }
  else if (/(mm|mi|milhao|milhões|milhoes)$/.test(s)) { mult = 1e6; s = s.replace(/(mm|mi|milhao|milhões|milhoes)$/, ''); }
  s = s.replace(/\.(?=\d{3}\b)/g, '').replace(',', '.');
  const n = parseFloat(s.replace(/[^\d.-]/g, ''));
  return isNaN(n) ? 0 : Math.round(n * mult);
}
function uid() { return Math.random().toString(36).slice(2, 10); }

/* Quantos caracteres cabem no nome. Medido em pixels: o que nao e nome (salario,
   botoes e respiro) ocupa ~118px, e a estrela de titular e o selo de estrangeiro
   comem 9 e 29px. Antes a conta era por caractere e superestimava. */
let larguraCardPx = 190, larguraCardAberto = 190;
const NAO_NOME = 137, PX_SELO = 29, PX_CHAR = 5.4;

function limiteNome(j, cod) {
  const fz = parseFloat(($('#campo') && $('#campo').style.getPropertyValue('--fz')) || 1) || 1;
  const larg = COLUNA_ABERTA.has(cod) ? larguraCardAberto : larguraCardPx;
  /* visão nova (18/10): o painel do farol (4 quadrados) fica antes do nome e come ~75px a mais que o raio */
  const util = larg - (NAO_NOME + (window.VISAO_NOVA ? 75 : 0)) * fz -
               (j && j.estrangeiro ? PX_SELO : 0);   /* a estrela saiu: o nome ganhou a folga */
  return Math.max(6, Math.floor(util / (PX_CHAR * fz)));
}

/* Nome curto para o card: abrevia o primeiro nome quando o inteiro nao cabe numa
   linha — "Matheus Trindade" vira "M. Trindade", como na sumula. */
function nomeCurto(nome, limite) {
  const n = String(nome || '').trim();
  if (n.length <= (limite || 14)) return n;
  const partes = n.split(/\s+/);
  if (partes.length < 2) return n;
  const resto = partes.slice(1).join(' ');
  const abrev = partes[0][0].toUpperCase() + '. ' + resto;
  if (abrev.length <= (limite || 14)) return abrev;
  /* ainda longo: mantem o primeiro e o ultimo sobrenome */
  return partes[0][0].toUpperCase() + '. ' + partes[partes.length - 1];
}

let tToast;
function toast(msg, tipo) {
  const t = $('#toast');
  t.textContent = msg;
  t.className = 'toast on' + (tipo ? ' ' + tipo : '');
  clearTimeout(tToast);
  tToast = setTimeout(() => { t.className = 'toast' + (tipo ? ' ' + tipo : ''); }, 2600);
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c =>
    ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

/* ---------------- estrangeiros ---------------- */
/* estrangeiro = nao nasceu no Brasil e nao tem passaporte brasileiro.
   quem tem passaporte BR nao ocupa vaga de estrangeiro na inscricao. */
function ehEstrangeiroBase(j) {
  const nac = (j.nac || '').trim();
  const psp = (j.psp || '');
  if (!nac) return false;
  if (nac === 'Brazil') return false;
  if (/Brazil/i.test(psp)) return false;
  return true;
}
function sigla(pais) {
  if (!pais) return 'EX';
  return SIGLA_PAIS[pais] || pais.slice(0, 3).toUpperCase();
}
function contaEstrangeiros() { return todosJogadores().filter(j => j.estrangeiro).length; }

/* ---------------- calculos de orcamento ---------------- */
/* teto = custo total do clube com futebol (jogadores + comissao, ja com encargos)
   dispSalarios = quanto sobra para pagar de salario liquido aos jogadores    */
/* ---------------- comissao tecnica ---------------- */
const CT_PADRAO = [
  ['Técnico', 120000], ['Auxiliar técnico', 25000], ['Preparador físico', 22000],
  ['Auxiliar de preparação física', 9000], ['Preparador de goleiros', 12000],
  ['Analista de desempenho', 11000], ['Auxiliar de análise', 6000],
  ['Médico', 18000], ['Fisioterapeuta', 11000], ['Fisioterapeuta 2', 8000],
  ['Massagista', 5000], ['Nutricionista', 6000], ['Roupeiro', 4000],
];
function ctItens() {
  if (!estado.ct) estado.ct = { detalhar: false, encargos: true, itens: [] };
  if (!Array.isArray(estado.ct.itens)) estado.ct.itens = [];
  return estado.ct.itens;
}
function ctSalarios() { return ctItens().reduce((s, i) => s + (Number(i.salario) || 0), 0); }
function ctCusto() {
  return ctSalarios() * (estado.ct && estado.ct.encargos ? (estado.fator || 1) : 1);
}
function aplicarCT() {
  if (estado.ct && estado.ct.detalhar) estado.comissao = Math.round(ctCusto());
}

/* Grupo gravado com o orcamento antigo (teto 2,8 MM + fator 1,25 + comissao 300 mil, os
   padroes de antes) passa para o de 14/09/2026. So troca quando teto e fator ainda sao os
   antigos: quem ja tinha mexido no orcamento na mao fica com o que escolheu. A comissao
   so zera se ainda for a padrao e nao estiver detalhada por cargo. */
function orcAtualizar(c) {
  if (Number(c.teto) === 2800000 && Number(c.fator) === 1.25) {
    c.teto = TETO_PADRAO;
    c.fator = FATOR_PADRAO;
    if (Number(c.comissao) === 300000 && !(c.ct && c.ct.detalhar)) c.comissao = COMISSAO_PADRAO;
  }
  return c;
}

function dispSalarios() {
  const f = estado.fator || 1;
  return Math.max(0, ((estado.teto || 0) - (estado.comissao || 0)) / f);
}
function totalPos(cod) {
  return (estado.elenco[cod] || []).reduce((s, j) => s + (Number(j.salario) || 0), 0);
}
function totalSetor(setor) {
  return POSICOES.filter(p => p.setor === setor).reduce((s, p) => s + totalPos(p.c), 0);
}
function totalGeral() { return POSICOES.reduce((s, p) => s + totalPos(p.c), 0); }
function custoElenco() { return totalGeral() * (estado.fator || 1); }
function custoTotal() { return custoElenco() + (estado.comissao || 0); }

function todosJogadores() {
  const out = [];
  POSICOES.forEach(p => (estado.elenco[p.c] || []).forEach(j => out.push({ ...j, pos: p.c, posNome: p.nome })));
  return out;
}
function metaPos(cod) {
  const v = estado.alvoAtletas[cod];
  return v === undefined || v === null ? VAGAS_PADRAO : v;
}

/* ---------------- render: campo ---------------- */
function renderCampo() {
  const campo = $('#campo');
  campo.className = 'campo ' + estado.orientacao + (estado.denso ? ' denso' : '');
  campo.innerHTML = '<div class="marcacoes">' +
    '<span class="linha-meio"></span><span class="circulo"></span><span class="ponto"></span>' +
    '<span class="area a1"></span><span class="area a2"></span>' +
    '<span class="peq p1"></span><span class="peq p2"></span></div>';
  POSICOES.forEach(p => campo.appendChild(cardPos(p.c)));
  /* versão celular: atalhos para cada posição no topo da lista */
  marcarCelular();
  if (ehCelular()) {
    const nav = document.createElement('nav'); nav.className = 'cel-atalhos'; nav.setAttribute('aria-label', 'Ir para a posição');
    nav.innerHTML = CEL_ORDEM.map(c => '<button type="button" data-cel-ir="' + c + '">' + sig(c) + '</button>').join('');
    campo.prepend(nav);
  }
  ajustarCampo();
}

const ESCALA_MIN = 0.72;   /* abaixo disso nao encolhe mais: passa a rolar */
const FONTE_MAX = 1.18;    /* teto do aumento compensatorio de fonte */

/* Altura util da area do campograma (descontando o respiro). */
function alturaDisponivel() {
  const area = $('.campo-area');
  /* 28px cobrem o padding da area mais uma folga: sem ela, o campo passa por
     um ou dois pixels e o navegador desenha a barra de rolagem a toa */
  return area ? Math.max(0, area.clientHeight - 28) : 0;
}

/* ESCALA DE REFERENCIA (01/10). No modo "caber na tela" a escala saia do tamanho do
   elenco: com 95 jogadores o campo ficava em 80%, com a largura do layout em 125% e a
   fonte compensada — cards largos, nomes inteiros. Com 55 ficava em 98%: sem espaco
   extra na largura e sem compensar a fonte, os cards saiam estreitos e os nomes
   abreviados ("Gabriel..."). Agora o campo nunca passa da escala que o grupo Rapha teria na mesma tela: elenco
   pequeno ganha a mesma largura de layout e a mesma fonte do grande, e o que sobra de
   altura vira espaco entre os cards. alturaLayout() e a altura que o layout deve
   preencher (a da tela dividida pela escala forcada). */
let K_FORCADO = 1;
function alturaLayout() { return alturaDisponivel() / K_FORCADO; }
/* A referência é o grupo Rapha (95 atletas): o campo de qualquer grupo usa a escala que o
   Rapha teria NESTA tela. Um número fixo (0,80) só batia na tela grande; no notebook o Rapha
   cai para ~61% e o grupo menor ficava com cards maiores que os dele. Aqui a altura do Rapha
   é simulada com os cards reais: cada posição conta com max(atletas no grupo, atletas no Rapha). */
const REF_VAGAS = { GOL: 4, LE: 8, ZE: 3, ZD: 6, LD: 6, VOL: 8, MED: 18, MEI: 8, EE: 11, CA: 14, ED: 9 };
function escalaReferencia(campo, disp) {
  const cards = {}; let linha = 0, nl = 0;
  POSICOES.forEach(p => {
    const el = campo.querySelector('.pos[data-pos="' + p.c + '"]');
    if (!el) return;
    const js = el.querySelectorAll('.jog');
    cards[p.c] = { h: el.offsetHeight, n: js.length };
    if (js.length >= 2) { linha += (js[js.length - 1].offsetTop - js[0].offsetTop); nl += js.length - 1; }
  });
  const lh = nl ? linha / nl : 26;
  const altPos = c => { const k = cards[c]; if (!k) return 0;
    return k.h + Math.max(0, (REF_VAGAS[c] || 0) - k.n) * lh; };
  let alt = 0;
  (estado.orientacao === 'horizontal' ? LAYOUT.horizontal : LAYOUT.vertical.map(l => ({ pos: l.pos, linha: true }))).forEach(c => {
    if (c.linha) return;
    const hs = c.pos.map(altPos).filter(h => h > 0);
    const h = hs.reduce((a, b) => a + b, 0) + (c.espalhar ? 46 : GAP_CARD) * Math.max(0, hs.length - 1);
    alt = Math.max(alt, h);
  });
  if (estado.orientacao !== 'horizontal') {
    alt = LAYOUT.vertical.reduce((s, l) => s + Math.max.apply(null, l.pos.map(altPos).concat([0])), 0) + GAP_CARD * (LAYOUT.vertical.length - 1);
  }
  alt += MARGEM_CAMPO * 2;
  return alt > 0 ? Math.min(1, disp / alt) : 1;
}

/* Posiciona todos os cards e devolve a altura que o campo precisa ter. */
const FOLGA_COLUNA = 16;   /* espaco livre garantido entre duas colunas vizinhas */
/* Laterais e extremos ficam no topo e na base da coluna, enquanto as colunas
   vizinhas ficam centradas — entao esses cards podem ser mais largos sem encostar. */
const COLUNA_ABERTA = new Set(['LE', 'LD', 'EE', 'ED']);

/* Zoom de uma posicao: a coluna sai do campo e vem para o meio da tela, grande. O DOM
   e o MESMO — nada e clonado —, entao arrastar, editar salario, ⋯, ×, + e a ficha
   continuam funcionando exatamente como no campo. O campograma inteiro cabe na tela ao
   custo de cards minusculos; isto devolve o tamanho quando se quer trabalhar numa
   posicao so. Clique na barra do topo abre e fecha; Esc e o fundo tambem fecham. */
/* NAO e um flutuante por cima do campo. A primeira tentativa foi assim e nao podia dar
   certo: o #campo leva `transform:scale()` para caber na tela, e dentro de elemento
   transformado o `position:fixed` se ancora NELE, nao na janela — a coluna saiu na
   escala do campo, recortada pelo `overflow:hidden` e por baixo do veu.
   Agora e mais simples e nao tem armadilha: as outras colunas somem, o campo para de
   escalar e a escolhida fica sozinha no meio, em tamanho normal. Mesmo elemento, mesmo
   lugar no DOM — arrastar, editar, ⋯, × e a ficha seguem funcionando. */
/* VERSÃO CELULAR (12/12/2026, pedido do Henrique). Tela de até 760 px: o gramado escalado deixava os cards
   minúsculos e sobrava campo vazio. No celular as posições viram uma lista, uma embaixo da outra, em tamanho de
   leitura (do goleiro ao ataque), com atalhos no topo. É o MESMO DOM do campo — arrastar, salário, ⋯, × e ficha
   seguem iguais; só o CSS (body.celular) e o ajustarCampo mudam. No computador nada muda. */
const CEL_ORDEM = ['GOL', 'ZD', 'ZE', 'LD', 'LE', 'VOL', 'MED', 'MEI', 'ED', 'EE', 'CA'];
/* tela estreita OU aparelho de toque com tela pequena (o celular às vezes abre a página com largura de computador) */
function ehCelular() { return window.matchMedia('(max-width: 760px)').matches ||
  (window.matchMedia('(pointer: coarse)').matches && Math.min(screen.width || 9999, screen.height || 9999) <= 760); }
function marcarCelular() { document.body.classList.toggle('celular', ehCelular()); }
(function () {
  const mq = window.matchMedia('(max-width: 760px)'); let antes = mq.matches;
  const troca = () => { if (mq.matches === antes) return; antes = mq.matches; marcarCelular(); if (document.getElementById('campo')) renderCampo(); };
  if (mq.addEventListener) mq.addEventListener('change', troca); else if (mq.addListener) mq.addListener(troca);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-cel-ir]'); if (!b) return;
    const el = document.querySelector('#campo .pos[data-pos="' + b.dataset.celIr + '"]');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
let POS_ZOOM = null;
function posZoom(cod) {
  if (ehCelular()) return;   /* no celular a lista já mostra cada posição em tamanho de leitura */
  POS_ZOOM = POS_ZOOM === cod ? null : cod;
  document.body.classList.toggle('com-zoom', !!POS_ZOOM);
  renderCampo();
  /* rolagem de lado que tenha sobrado do campo deixaria o card fora da vista */
  const area = $('.campo-area');
  if (area) { area.scrollLeft = 0; area.scrollTop = 0; }
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && POS_ZOOM) posZoom(POS_ZOOM);
});
/* clicar no gramado vazio ao lado da coluna tambem fecha */
document.addEventListener('click', e => {
  if (POS_ZOOM && (e.target.id === 'campo' || e.target.classList.contains('marcacoes'))) {
    posZoom(POS_ZOOM);
  }
});

/* Alturas das caixas de posicao: as reais e as de REFERENCIA. A referencia e cada
   posicao com exatamente as vagas previstas (metaPos), com o card medio do campo.
   E dela que sai a largura do card — por isso a largura nao muda quando entram mais
   jogadores do que as vagas: o pedido foi "mantenha sempre o tamanho do card". */
function medirAlturas(campo) {
  const reais = {}, ref = {}, cromos = [];
  let somaJog = 0, nJog = 0, gap = 4;
  POSICOES.forEach(p => {
    const el = campo.querySelector('.pos[data-pos="' + p.c + '"]');
    reais[p.c] = el ? el.offsetHeight : 0;
    if (!el) return;
    const jogs = el.querySelectorAll('.jog');
    let soma = 0;
    jogs.forEach(j => { soma += j.offsetHeight; });
    somaJog += soma; nJog += jogs.length;
    if (jogs.length >= 2) gap = Math.max(0, jogs[1].offsetTop - jogs[0].offsetTop - jogs[0].offsetHeight);
    if (jogs.length) cromos.push(reais[p.c] - soma - (jogs.length - 1) * gap);
  });
  const hJog = nJog ? somaJog / nJog : 44;
  const cromoMedio = cromos.length ? cromos.reduce((a, v) => a + v, 0) / cromos.length : 0;
  POSICOES.forEach(p => {
    const el = campo.querySelector('.pos[data-pos="' + p.c + '"]');
    if (!el) { ref[p.c] = 0; return; }
    const n = el.querySelectorAll('.jog').length;
    const cromo = n ? reais[p.c] - [...el.querySelectorAll('.jog')].reduce((a, j) => a + j.offsetHeight, 0) - (n - 1) * gap
                    : (cromos.length ? cromoMedio : reais[p.c]);
    const meta = Math.max(1, metaPos(p.c));
    ref[p.c] = Math.round(cromo + meta * hJog + (meta - 1) * gap);
  });
  return { reais, ref };
}

/* Simula o desenho "entrelacado" (colunas nas posicoes fixas do LAYOUT, laterais e
   extremos abertos nas pontas) com uma largura w e devolve se nenhum par de cards
   se encosta e a altura que o campo precisa. A altura de cada card nao depende da
   largura (o nome cabe sempre numa linha), entao da para simular sem desenhar. */
function simulaEntrelacado(w, alturas, larg) {
  const cols = LAYOUT.horizontal.map(c => {
    const els = c.pos.filter(k => alturas[k]);
    const soma = els.reduce((s, k) => s + alturas[k], 0);
    const gap = c.espalhar ? 46 : GAP_CARD;
    return { x: c.x, els, soma, h: soma + gap * (els.length - 1), espalhar: !!c.espalhar };
  });
  let paraPontas = 0;
  cols.forEach(c => {
    if (!c.espalhar || c.els.length < 2) return;
    const topo = alturas[c.els[0]] || 0;
    const base = alturas[c.els[c.els.length - 1]] || 0;
    const vizinha = Math.max.apply(null, cols
      .filter(o => !o.espalhar && Math.abs(o.x - c.x) <= 12)
      .map(o => o.h).concat([0]));
    paraPontas = Math.max(paraPontas, topo + base + vizinha + MARGEM_CAMPO * 2 + GAP_CARD * 2);
  });
  const alt = Math.max(
    Math.max.apply(null, cols.map(c => c.h)) + MARGEM_CAMPO * 2,
    paraPontas, alturaLayout());

  const caixas = [];
  cols.forEach(c => {
    const meia = w / 2 + 10;
    const cx = Math.min(larg - meia, Math.max(meia, c.x / 100 * larg));
    let y;
    if (c.espalhar && c.els.length > 1) {
      const passo = (alt - MARGEM_CAMPO * 2 - c.soma) / (c.els.length - 1);
      y = MARGEM_CAMPO;
      c.els.forEach(k => { caixas.push([cx - w / 2, cx + w / 2, y, y + alturas[k]]);
                           y += alturas[k] + passo; });
    } else {
      y = (alt - c.h) / 2;
      c.els.forEach(k => { caixas.push([cx - w / 2, cx + w / 2, y, y + alturas[k]]);
                           y += alturas[k] + GAP_CARD; });
    }
  });
  for (let i = 0; i < caixas.length; i++) {
    for (let j = i + 1; j < caixas.length; j++) {
      const a = caixas[i], b = caixas[j];
      /* Na horizontal exige FOLGA_COLUNA de respiro entre dois cards, nao apenas
         que nao se toquem. Na vertical continua 2px porque o empilhamento dentro
         da coluna ja soma GAP_CARD ao posicionar. */
      if (a[0] < b[1] + FOLGA_COLUNA && a[1] + FOLGA_COLUNA > b[0] &&
          a[2] < b[3] - 2 && a[3] - 2 > b[2]) return { cabe: false, alt };
    }
  }
  return { cabe: true, alt };
}

/* Desenho "reto": as sete colunas lado a lado, espalhadas pela largura toda, sem
   nenhuma sobreposicao horizontal. Entra quando o elenco cresce alem das vagas e o
   entrelacado so caberia encolhendo tudo — assim o card fica do mesmo tamanho e o
   que cresce e a coluna. */
function simulaReto(w, alturas, larg) {
  const cols = LAYOUT.horizontal.map(c => {
    const els = c.pos.filter(k => alturas[k]);
    return { h: els.reduce((s, k) => s + alturas[k], 0) + GAP_CARD * (els.length - 1) };
  });
  const alt = Math.max(Math.max.apply(null, cols.map(c => c.h)) + MARGEM_CAMPO * 2, alturaLayout());
  const n = cols.length;
  const vao = Math.max(FOLGA_COLUNA, (larg - MARGEM_CAMPO * 2 - n * w) / (n - 1));
  const cx = cols.map((c, i) => MARGEM_CAMPO + w / 2 + i * (w + vao));
  return { alt, cx };
}

/* Maior largura em que a REFERENCIA (vagas previstas em cada posicao) cabe no
   desenho entrelacado. Teto generoso; a simulacao e quem decide. */
function larguraReferencia(larg, alturasRef) {
  const teto = Math.min(460, Math.floor(larg / 3.9));
  for (let w = teto; w >= 150; w -= 6) if (simulaEntrelacado(w, alturasRef, larg).cabe) return w;
  return 150;
}

/* Escolhe largura e desenho. A largura e sempre a da referencia. O desenho e o
   entrelacado (o de sempre) enquanto ele couber sem encolher mais do que o reto
   precisaria; senao, o reto — com a mesma largura quando a tela permite e, em tela
   estreita, com a maior que couber lado a lado. O criterio e o tamanho VISUAL do
   card (largura x escala), que e o que o usuario enxerga. */
function planejarHorizontal(campo, larg) {
  const { reais, ref } = medirAlturas(campo);
  const w = larguraReferencia(larg, ref);
  const disp = alturaDisponivel();
  const escala = alt => (estado.ajustar && disp > 0 ? Math.min(1, disp / alt) : 1);
  const A = simulaEntrelacado(w, reais, larg);
  const wB = Math.max(150, Math.min(w, Math.floor((larg - MARGEM_CAMPO * 2 - FOLGA_COLUNA * 6) / 7)));
  const B = simulaReto(wB, reais, larg);
  const visualA = A.cabe ? w * escala(A.alt) : 0;
  const visualB = wB * escala(B.alt);
  if (A.cabe && visualA >= visualB - 4) return { w, reto: false };
  return { w: wB, reto: true, cx: B.cx };
}

function distribuir() {
  const campo = $('#campo');
  const larg = campo.clientWidth || 1;
  const carta = {};
  POSICOES.forEach(p => { carta[p.c] = campo.querySelector('.pos[data-pos="' + p.c + '"]'); });

  /* Largura unica para todos, escolhida por conta e nao por tentativa: a altura de
     cada card ja e conhecida, entao da para simular as posicoes e ver qual e a maior
     largura em que nenhum par se encosta — na referencia de vagas por posicao. */
  let plano = null;
  if (estado.orientacao === 'horizontal') {
    plano = planejarHorizontal(campo, larg);
    campo.style.setProperty('--pos-max', plano.w + 'px');
    campo.style.setProperty('--pos-max-aberto', plano.w + 'px');
    campo.classList.toggle('reto', plano.reto);
    const um = campo.querySelector('.pos');
    if (um) { larguraCardPx = um.offsetWidth; larguraCardAberto = larguraCardPx; }
    /* Os nomes NAO sao refeitos daqui. distribuir() roda mais de uma vez por ajuste
       (fonte 1, depois fonte compensada), com alturas diferentes e larguras diferentes
       — 294 e 265 no rastro do tremor. Refazer os cards a cada diferenca reabria o
       ciclo. Quem abrevia os nomes e atualizarNomes(), depois que o layout assentou,
       mexendo so no texto: nada de reconstruir card, nada de mudar altura. */
  } else {
    campo.classList.remove('reto');
    campo.style.setProperty('--pos-max', Math.max(140, Math.floor(larg * 0.22)) + 'px');
  }

  const posX = (el, x) => {
    const meia = 100 * (el.offsetWidth / 2 + 10) / larg;
    el.style.left = Math.min(100 - meia, Math.max(meia, x)) + '%';
  };

  if (estado.orientacao === 'horizontal') {
    const VAO_ABERTO = 46;   /* respiro entre os cards abertos nas pontas */
    const alturas = {};
    POSICOES.forEach(p => {
      const el = carta[p.c];
      alturas[p.c] = el ? el.offsetHeight : 0;
    });
    const cols = LAYOUT.horizontal.map((c, i) => {
      const codigos = c.pos.filter(k => carta[k]);
      const els = codigos.map(k => carta[k]);
      const soma = els.reduce((s, e) => s + e.offsetHeight, 0);
      const h = soma + (c.espalhar ? VAO_ABERTO : GAP_CARD) * (els.length - 1);
      const x = plano.reto ? plano.cx[i] / larg * 100 : c.x;
      return { x, codigos, els, h, soma, espalhar: !!c.espalhar };
    });
    const necessaria = Math.max.apply(null, cols.map(c => c.h)) + MARGEM_CAMPO * 2;
    /* No entrelacado, uma coluna aberta precisa caber acima e abaixo da coluna
       centrada vizinha, senao elas se cruzam. No reto nao ha vizinha sobreposta. */
    let paraPontas = 0;
    if (!plano.reto) cols.forEach(c => {
      if (!c.espalhar || c.codigos.length < 2) return;
      const topo = alturas[c.codigos[0]] || 0;
      const base = alturas[c.codigos[c.codigos.length - 1]] || 0;
      const vizinha = Math.max.apply(null, cols
        .filter(o => !o.espalhar && Math.abs(o.x - c.x) <= 12)
        .map(o => o.h).concat([0]));
      paraPontas = Math.max(paraPontas, topo + base + vizinha + MARGEM_CAMPO * 2 + GAP_CARD * 2);
    });
    const alt = Math.max(necessaria, paraPontas, alturaLayout());
    cols.forEach(c => {
      if (c.espalhar && c.els.length > 1) {
        /* abre nas pontas: o primeiro encosta em cima, o ultimo embaixo */
        const passo = (alt - MARGEM_CAMPO * 2 - c.soma) / (c.els.length - 1);
        let y = MARGEM_CAMPO;
        c.els.forEach(el => {
          el.style.top = (y / alt * 100).toFixed(3) + '%';
          posX(el, c.x);
          y += el.offsetHeight + passo;
        });
        return;
      }
      let y = (alt - c.h) / 2;                    /* as demais ficam centradas */
      c.els.forEach(el => {
        el.style.top = (y / alt * 100).toFixed(3) + '%';
        posX(el, c.x);
        y += el.offsetHeight + GAP_CARD;
      });
    });
    return Math.ceil(alt);
  }

  const linhas = LAYOUT.vertical.map(l => {
    const els = l.pos.map(k => carta[k]).filter(Boolean);
    return { xs: l.xs, els, h: Math.max.apply(null, els.map(e => e.offsetHeight)) };
  });
  const soma = linhas.reduce((s, l) => s + l.h, 0);
  const necessaria = soma + GAP_CARD * (linhas.length - 1) + MARGEM_CAMPO * 2;
  const alt = Math.max(necessaria, alturaLayout());
  /* sobrando altura, o vao entre as linhas cresce junto em vez de sobrar espaco no fim */
  const vao = (alt - MARGEM_CAMPO * 2 - soma) / Math.max(1, linhas.length - 1);
  let y = MARGEM_CAMPO;
  linhas.forEach(l => {
    l.els.forEach((el, i) => {
      el.style.top = (y / alt * 100).toFixed(3) + '%';
      posX(el, l.xs[i]);
    });
    y += l.h + vao;
  });
  return Math.ceil(alt);
}

/* O transform:scale nao encolhe a caixa no fluxo — sem descontar as margens, sobra
   espaco embaixo/à direita e aparece barra de rolagem à toa. */
function compensarEscala(campo, k, alt) {
  if (!k || k >= 1) {
    campo.style.marginBottom = '';
    campo.style.marginRight = '';
    return;
  }
  campo.style.marginBottom = -Math.round(alt * (1 - k)) + 'px';
  campo.style.marginRight = -Math.round(campo.offsetWidth * (1 - k)) + 'px';
}

/* Cadeado: enquanto o ajuste corre, os OBSERVADORES de tamanho ficam calados
   (quem le a flag e o `talvezAjustar`). E o proprio ajuste que mexe na largura e
   na altura do campo, entao sem isso eles se realimentavam e a tela tremia.

   O ajustarCampo NAO se recusa a rodar por causa do cadeado: quem chama direto
   — renderCampo, troca de aba, entrar/sair jogador — tem de ser sempre atendido.
   Ja custou o campograma inteiro embolado num canto: o distribuir() reagenda um
   renderCampo() no frame seguinte quando a largura do card muda mais de 12px, e
   esse frame caia dentro do cadeado; o ajuste era engolido e os cards ficavam
   sem posicao. */
let ajustando = false;

/* Grava cada ajuste com as medidas do momento. Passando de 8 num intervalo de 2s,
   manda o rastro para o servidor (dados/diagnostico.log) — e assim da para ver o
   ciclo acontecendo na maquina de quem usa, sem depender de reproduzir aqui. */
const diagHist = [];
let diagEnviado = 0;
function diagRegistrar(campo, area) {
  const agora = Date.now();
  const card = campo.querySelector('.pos');
  diagHist.push({
    t: agora,
    areaW: area.clientWidth, areaH: area.clientHeight,
    campoH: campo.offsetHeight, campoW: campo.offsetWidth,
    card: card ? card.offsetWidth : 0,
    escala: campo.style.transform || '',
    fz: campo.style.getPropertyValue('--fz') || '',
    modo: estado.ajustar ? 'caber' : 'real',
    atletas: todosJogadores().length,
  });
  if (diagHist.length > 40) diagHist.shift();

  const recentes = diagHist.filter(d => agora - d.t < 2000);
  if (recentes.length > 8 && agora - diagEnviado > 20000) {
    diagEnviado = agora;
    console.warn('campograma tremendo — rastro enviado para dados/diagnostico.log');
    try {
      if (ESTATICO) return;
      fetch('api/diagnostico', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tela: window.innerWidth + 'x' + window.innerHeight,
          dpr: window.devicePixelRatio,
          zoom: Math.round((window.outerWidth / window.innerWidth) * 100) / 100,
          ua: navigator.userAgent.slice(0, 120),
          eventos: recentes,
        }),
      });
    } catch (e) {}
  }
}
let soltarCadeado = 0;

/* Abrevia (ou desabrevia) os nomes para a largura final do card, trocando apenas o
   texto do <span>. Nao reconstroi nada, entao a altura nao muda e nenhum observador
   e acordado. Chamada uma vez, ao fim do ajuste. */
function atualizarNomes() {
  $$('.jog').forEach(el => {
    const nm = el.querySelector('.nm');
    if (!nm || !el.dataset.nome) return;
    const ref = { titular: el.classList.contains('titular'),
                  estrangeiro: el.classList.contains('estrangeiro') };
    const novo = nomeCurto(el.dataset.nome, limiteNome(ref, el.dataset.pos));
    if (nm.textContent !== novo) nm.textContent = novo;
  });
}

/* ---------------- escala do campo: tres modos numa volta só ----------------
   Os dois modos antigos CABIAM na tela por definição — `k = Math.min(1, disp/alt)` nunca
   deixa passar de 1, então o campo só encolhia. Com 118 atletas, cada card virava um
   carimbo ilegível. O terceiro modo inverte a regra: o campo fica MAIOR que a tela e
   quem rola é a área, nos dois sentidos.

   Por que `transform: scale` e não aumentar a largura do card: `--fz` mexe só nas fontes
   (a largura de `.pos` é fixa em 224px), e `distribuir()` calcula as posições a partir
   das medidas reais. Escalar por transform mantém a conta de layout intacta — é o mesmo
   caminho já usado para encolher, só que para o outro lado. */
/* Os DOIS PRIMEIROS sao os modos ORIGINAIS e ficam como sempre foram: os dois CABEM na
   tela, e a diferenca entre eles e so a fonte. Ver o elenco inteiro num campo so e a
   leitura principal do app — nao se troca isso por outra coisa. Os de baixo foram
   ACRESCENTADOS, para quando a queixa e o tamanho do card e nao faz mal rolar.
   (Houve uma versao em que "tamanho real" virou 100% com rolagem. Era troca, nao
   acrescimo, e quebrou a visao que o usuario usava. Fica o registro: modo que ja existe
   nao muda de comportamento porque um novo chegou.) */
const ESCALAS = [
  { z: 'caber', rot: 'caber na tela' },   /* original: cabe, fonte compensada */
  { z: 'real',  rot: 'tamanho real' },    /* original: cabe, fonte normal */
  { z: 1.25,    rot: 'ampliado 125%' },
  { z: 1.5,     rot: 'ampliado 150%' },
  { z: 2,       rot: 'ampliado 200%' },
];
function escalaAtual() {
  /* grupos salvos antes disto só têm `ajustar`: booleano vira o modo equivalente */
  if (estado.zoom == null) return estado.ajustar ? 'caber' : 'real';
  if (estado.zoom === 1) return 'real';   /* veio da versão que trocou o significado */
  return estado.zoom;
}
function rotuloEscala() {
  const z = escalaAtual();
  const e = ESCALAS.find(x => x.z === z);
  return e ? e.rot : 'ampliado ' + Math.round(Number(z) * 100) + '%';
}
function escalaProxima() {
  const z = escalaAtual();
  const i = ESCALAS.findIndex(x => x.z === z);
  const prox = ESCALAS[(i + 1) % ESCALAS.length];
  estado.zoom = prox.z;
  estado.ajustar = prox.z === 'caber';   /* mantido: o PDF e a impressão ainda leem */
}

function zoomManual() {
  const v = Number(estado.zoomManual);
  return v >= 0.2 && v <= 2 ? v : 0;
}
/* clique no "campo em X%" abre um campo para digitar o zoom; Enter aplica, vazio = automático */
function editarZoom() {
  const info = $('#abasInfo');
  if (!info || info.querySelector('input')) return;
  const atual = zoomManual() || (parseFloat((info.textContent.match(/(\d+)%/) || [])[1]) / 100) || 0.8;
  info.innerHTML = 'campo em <input type="number" min="20" max="200" step="5" class="zoom-ed" value="' +
    Math.round(atual * 100) + '">% <a href="#" class="zoom-auto">automático</a>';
  const inp = info.querySelector('input');
  inp.focus(); inp.select();
  let feito = false;
  const fechar = valor => {
    if (feito) return; feito = true;
    estado.zoomManual = valor;
    try { salvarLocal(); } catch (e) {}
    info.innerHTML = '';
    ajustarCampo();
  };
  inp.onkeydown = e => {
    if (e.key === 'Enter') { const v = parseFloat(inp.value); fechar(v >= 20 && v <= 200 ? v / 100 : null); }
    if (e.key === 'Escape') fechar(estado.zoomManual || null);
  };
  inp.onblur = () => setTimeout(() => { const v = parseFloat(inp.value); fechar(v >= 20 && v <= 200 ? v / 100 : null); }, 150);
  info.querySelector('.zoom-auto').onmousedown = e => { e.preventDefault(); fechar(null); };
}

function escreverInfo(info, k, alt, disp, zFator) {
  if (!info) return;
  if (info.querySelector('input')) return;   /* editando: não sobrescreve */
  info.title = 'Clique para digitar o zoom do campo';
  info.style.cursor = 'pointer';
  if (!info.dataset.ligado) { info.dataset.ligado = '1'; info.addEventListener('click', editarZoom); }
  const z = zFator || 1;
  if (zoomManual() && z <= 1) {
    const cabe = alt * k <= disp + 2;
    info.textContent = 'campo em ' + Math.round(k * 100) + '% (manual) ✎' + (cabe ? '' : ' — role para ver o resto');
    return;
  }
  if (z > 1) {
    info.textContent = 'ampliado ' + Math.round(z * 100) + '% — role para ver o resto';
    return;
  }
  const cabe = alt * k <= disp + 2;
  info.textContent = k < 1
    ? 'campo em ' + Math.round(k * 100) + '% ✎' + (cabe ? ' — cabe tudo na tela' : '')
    : 'campo em 100% ✎';
}

function ajustarCampo() {
  const campo = $('#campo'), area = $('.campo-area');
  if (!campo || !area) return;
  /* com uma posicao ampliada nao ha o que distribuir nem o que escalar: as outras
     colunas estao escondidas e a escolhida fica no fluxo, centralizada pelo CSS */
  if (POS_ZOOM) { campo.style.transform = ''; campo.style.width = ''; return; }
  marcarCelular();
  if (ehCelular()) {   /* versão celular: lista, sem distribuir nem escalar */
    campo.style.transform = ''; campo.style.width = ''; campo.style.minHeight = ''; campo.style.height = '';
    campo.style.marginRight = ''; campo.style.marginBottom = ''; campo.style.setProperty('--fz', '1.1');
    area.classList.remove('ajustado', 'ampliado');
    /* nome inteiro: no celular o nome ganha a linha dele, embaixo dos quadradinhos */
    $$('#campo .jog').forEach(el => { const nm = el.querySelector('.nm'); if (nm && el.dataset.nome && nm.textContent !== el.dataset.nome) nm.textContent = el.dataset.nome; });
    const inf = $('#abasInfo'); if (inf) inf.textContent = 'versão celular · toque na sigla para ir à posição';
    return;
  }
  const info = $('#abasInfo');
  const zoom = escalaAtual();

  /* AMPLIAR = pegar a visão boa e magnificar, NÃO replanejar o campo.
     A primeira tentativa refazia o layout do zero com a escala fixa, e o resultado foi o
     oposto do pedido: o planejador, sem a largura compensada que o modo normal usa, caía
     nos cards de 194px em vez de 343px, e 61 nomes passavam a aparecer abreviados contra
     12. Ampliar comia o conteúdo do card.

     Agora a ampliação é um FATOR aplicado por cima da mesma conta de sempre: o layout é
     idêntico ao de "tamanho real" — mesma largura de card, mesmos nomes inteiros — e só
     a escala final é multiplicada. Quem não couber na tela rola. */
  const zFator = (zoom !== 'caber' && zoom !== 'real') ? (Number(zoom) || 1) : 1;
  const ampliado = zFator > 1;
  area.classList.toggle('ampliado', ampliado);
  /* ORIGEM NO CANTO, SEMPRE. O CSS só punha `transform-origin:top left` em
     `.campo-area.ajustado`, isto é, no modo "caber na tela" — "tamanho real" escalava a
     partir do CENTRO. E a compensação (`compensarEscala`) usa margem negativa à direita
     e embaixo, que só fecha a conta se o encolhimento andar para o canto superior
     esquerdo. Com origem central o campo encolhe para dentro e sobra folga de todos os
     lados: medi 250px à esquerda e 136px acima, com o campo jogado para baixo e para a
     direita. O defeito era antigo e discreto; aumentar a fonte do card deixou `k` menor
     e a folga grande o bastante para saltar aos olhos. */
  campo.style.transformOrigin = 'top left';
  /* `ajustado` esconde a rolagem; ampliado precisa dela, então nunca os dois juntos */
  area.classList.toggle('ajustado', zoom === 'caber' && !ampliado);

  /* Area sem altura util: a aba esta escondida, a janela colapsada ou o layout
     ainda nao assentou. Medir aqui daria k=0 e o campo sumiria em scale(0) —
     melhor nao mexer e esperar o proximo gatilho. */
  const disp = alturaDisponivel();
  if (!(disp > 0)) return;

  /* --- rastro do tremor: so observa, nao muda nada --- */
  diagRegistrar(campo, area);

  ajustando = true;
  /* Rede de seguranca do cadeado: em aba escondida o requestAnimationFrame nao
     roda, e sem isto o cadeado ficaria preso para sempre — o campo congelaria na
     ultima escala e nenhum resize voltaria a ajusta-lo. */
  clearTimeout(soltarCadeado);
  soltarCadeado = setTimeout(() => { ajustando = false; }, 400);

  /* Os dois modos originais cabem na tela; a diferenca e so a fonte. Em "caber na tela"
     ela sobe para compensar a reducao; em "tamanho real" fica como esta. */
  const fzMax = zoom === 'caber' ? FONTE_MAX : 1;

  campo.style.setProperty('--fz', 1);
  campo.style.transform = '';
  campo.style.width = '';
  compensarEscala(campo, 1, 0);
  campo.style.minHeight = '0px';
  K_FORCADO = 1;

  let alt = distribuir();
  let k = Math.min(1, disp / alt);

  if (fzMax > 1) {
    const fz = Math.min(fzMax, 1 / Math.max(k, ESCALA_MIN));
    if (fz > 1.02) {
      campo.style.setProperty('--fz', fz.toFixed(3));
      alt = distribuir();
      k = Math.min(1, disp / alt);
    }
  }

  /* ZOOM MANUAL (01/10): o "campo em X%" da barra é editável. Com um valor digitado, ele
     manda — inclusive acima do que cabe (aí a área rola). Vazio volta ao automático. */
  const man = (zoom === 'caber' || zoom === 'real') ? zoomManual() : 0;
  let kFixo = 0;
  if (man) {
    K_FORCADO = man;
    if (fzMax > 1) campo.style.setProperty('--fz', Math.min(fzMax, 1 / Math.max(man, ESCALA_MIN)).toFixed(3));
    campo.style.width = man < 1 ? (100 / man).toFixed(3) + '%' : '';
    alt = distribuir();
    kFixo = man;
    k = man;
  }
  /* elenco pequeno: mesma escala, largura de layout e fonte de um elenco cheio */
  else if (zoom === 'caber' || zoom === 'real') {
    let kRef = escalaReferencia(campo, disp);
    if (k > kRef + 0.005) {
      /* a fonte segue a escala da referência (como no Rapha) e muda a altura dos cards:
         mede de novo com ela antes de fixar */
      if (fzMax > 1) {
        campo.style.setProperty('--fz', Math.min(fzMax, 1 / Math.max(kRef, ESCALA_MIN)).toFixed(3));
        kRef = escalaReferencia(campo, disp);
      }
      K_FORCADO = kRef;
      campo.style.width = (100 / kRef).toFixed(3) + '%';
      alt = distribuir();
      k = Math.min(1, disp / alt);
    }
  }

  /* sem piso aqui: o campo tem de caber, e no modo "caber na tela" a fonte ja
     compensou a reducao. O piso vale so para decidir o quanto a fonte sobe. */
  const aplicar = (altura, escala) => {
    const efetiva = escala * zFator;
    campo.style.minHeight = altura + 'px';
    /* a LARGURA continua saindo da escala de caber: é ela que dá ao layout o espaço para
       o card largo. A ampliação entra só no transform, e o excedente vira rolagem. */
    campo.style.width = escala < 1 ? (100 / escala).toFixed(3) + '%' : '';
    campo.style.transform = efetiva !== 1 ? 'scale(' + efetiva.toFixed(4) + ')' : '';
    /* no ampliado não se compensa nada: a margem negativa existe para o campo encolhido
       não deixar buraco, e aqui o transbordo é justamente o que se quer */
    compensarEscala(campo, ampliado ? 1 : escala, altura);
  };
  area.classList.toggle('ajustado', zoom === 'caber' && !ampliado && !(kFixo && alt * kFixo > disp + 2));
  aplicar(alt, k);
  /* Texto do rodape JA, sem esperar o rAF. Ele so era escrito la dentro, e quando o rAF
     nao roda (aba escondida, ou um rAF de outro modo chegou antes e o guarda barrou) o
     rodape ficava com a frase do modo ANTERIOR: dizia "campo em 200%" com o campo em 72%.
     O rAF continua refinando com a medida assentada; aqui so garante que nunca minta. */
  escreverInfo(info, k, alt, disp, zFator);

  /* A largura util muda com a escala: remede e reaplica, agora com o valor certo.
     O `escalaAtual() !== zoom` nao e zelo: este rAF ficou agendado no modo "caber", e se
     a pessoa trocar para 150% antes de ele rodar, ele reaplica o scale(0,77) por cima do
     scale(1,5) que acabou de ser posto — o campo volta ao tamanho antigo e o rotulo do
     botao diz 150%, uma discordancia que so aparece se alguem medir. Cada rAF confere
     se o modo ainda e o dele antes de tocar em qualquer coisa. */
  requestAnimationFrame(() => {
    if (escalaAtual() !== zoom) return;
    const alt2 = distribuir();
    const k2 = kFixo || Math.min(1, disp / alt2);
    aplicar(alt2, k2);
    atualizarNomes();
    escreverInfo(info, k2, alt2, disp, zFator);
    /* Solta o cadeado so depois que o layout assentou, e ja registra a medida
       resultante como base. Sem isso o proprio ajuste acorda os observadores
       (mudou largura/altura do campo -> mudou a area) e o ciclo nao para. */
    requestAnimationFrame(() => {
      if (escalaAtual() !== zoom) return;
      clearTimeout(soltarCadeado);
      ultimaArea = area.clientWidth + 'x' + area.clientHeight;
      ajustando = false;
    });
  });
}

function cardPos(cod) {
  const p = POSICOES.find(x => x.c === cod);
  const lista = estado.elenco[cod] || [];
  const tot = totalPos(cod);
  const meta = metaPos(cod);
  const disp = dispSalarios();
  const pct = disp ? (tot / disp * 100) : 0;
  const nEstr = lista.filter(j => j.estrangeiro).length;

  const el = document.createElement('div');
  el.className = 'pos' + (lista.length === 0 ? ' vazia' : '') +
                 (COLUNA_ABERTA.has(cod) ? ' aberto' : '') +
                 (POS_ZOOM === cod ? ' zoom' : '');
  el.dataset.pos = cod;

  const falta = lista.length < meta;
  el.innerHTML =
    '<div class="pos-topo">' +
      '<span class="sigla" title="' + esc(p.nome) + '">' + sig(cod) + '</span>' +
      '<span class="pos-nome">' + esc(p.nome) + '</span>' +
      (nEstr ? '<span class="pos-estr" title="' + nEstr + ' estrangeiro(s) nesta posição">' + nEstr + '⚑</span>' : '') +
      '<span class="pos-qtd' + (falta ? ' falta' : '') + '" title="atletas / vagas (clique para mudar)">' +
        '<b>' + lista.length + '</b>/' + meta + '</span>' +
      '<button class="pos-lupa" title="' + (POS_ZOOM === cod ? 'Voltar ao campo (Esc)' : 'Ampliar esta posição') +
        '">' + (POS_ZOOM === cod ? '⤡' : '⤢') + '</button>' +
      '<button class="add-mini" title="Adicionar jogador">+</button>' +
    '</div>' +
    '<div class="jogs"></div>' +
    '<button class="pos-add">+ adicionar</button>' +
    '<div class="pos-pe"><span class="pct">' + pct.toFixed(1).replace('.', ',') + '% da massa</span>' +
      /* Valor de mercado da posição, ao lado da folha. São moedas diferentes — € e R$ — e
         por isso ficam visivelmente separados: somar os dois seria erro de conta. */
      ((v => v.com === 0 ? '' :
        '<span class="tot-vm" title="Valor de mercado do ELENCO nesta posição: ' + eur(v.eur) +
        ', de ' + v.com + ' dos ' + v.de + ' marcados como Main, Squad ou Youth' +
        (v.nWy ? ' (' + v.nWy + ' vindos do Wyscout, que é outra data)' : '') + '.\n' +
        'Somando as onze posições dá o total da barra de cima — os dois contam a mesma gente.\n' +
        'Com os alvos desta caixa junto seriam ' + eur(v.eurTudo) + ' (' + v.comTudo +
        ' de ' + v.naCaixa + ' com ficha), mas alvo não é elenco.">' +
        eur(v.eur, true) + '</span>'
       )(valorDaPosicao(cod))) +
      '<span class="tot">' + brl(tot) + '</span></div>';

  const jogs = el.querySelector('.jogs');
  lista.forEach(j => jogs.appendChild(cardJog(cod, j)));



  el.querySelector('.pos-add').onclick = () => abrirBusca(cod);
  el.querySelector('.add-mini').onclick = () => abrirBusca(cod);
  /* a barra inteira amplia, menos os controles que ja tem dono */
  el.querySelector('.pos-topo').onclick = e => {
    if (e.target.closest('.pos-qtd, .add-mini')) return;
    posZoom(cod);
  };
  el.querySelector('.pos-qtd').onclick = () => {
    const v = prompt('Quantas vagas em ' + p.nome + '?', meta);
    if (v !== null) { estado.alvoAtletas[cod] = Math.max(0, parseInt(v) || 0); salvarLocal(); render(); }
  };
  return el;
}

/* Tres barrinhas com a minutagem das ultimas temporadas, do tamanho de um texto.
   Altura proporcional a uma temporada inteira; temporada sem dado fica vazia. Cabe
   na linha de metadados do card sem mudar a altura dele — o que mudaria a altura
   reabriria a conta de largura do campograma. */
function barraMinutos(h) {
  if (!h || !h.some(Boolean)) return '';
  /* Duas fontes na mesma barra: o Wyscout da MINUTOS, o oGol da JOGOS. Nao se converte
     um no outro — seria inventar minutagem. A barra do oGol e vazada e o balao diz de
     onde veio cada temporada. */
  const txt = h.map((x, i) => (HIST.temporadas[i] || '?') + ': ' +
    (!x ? 'sem dado'
     : x.fonte === 'ogol' ? (x.j || 0) + ' jogos (oGol, sem minutos) · ' + (x.tm || '')
     : milhar(x.min || 0) + ' min em ' + (x.j || 0) + ' jogos · ' + x.l)).join(' · ');
  /* trilho + preenchimento: sozinha, a barra so compara as tres entre si; com o
     trilho da para ver quanto de uma temporada inteira cada ano representa */
  return '<span class="m-min" title="Minutagem por temporada — ' + esc(txt) + '">' +
    h.map(x => {
      if (!x) return '<i class="sem"></i>';
      const pct = x.fonte === 'ogol'
        ? Math.max(6, Math.min(100, (x.j || 0) / JOGOS_TEMPORADA * 100))
        : Math.max(6, Math.min(100, (x.min || 0) / MIN_TEMPORADA * 100));
      return '<i' + (x.fonte === 'ogol' ? ' class="ogol"' : '') +
        '><b style="height:' + pct.toFixed(0) + '%"></b></i>';
    }).join('') + '</span>';
}

/* uid do card sendo editado; null quando o modal esta criando um novo */
let manualEditando = null;

/* O mesmo modal cria e edita. Jogador de fora da base nao tem ficha para abrir —
   editar e o que faz sentido no lugar dela. */
function abrirManual(j) {
  manualEditando = j ? j.uid : null;
  $('#mnTitulo').textContent = j ? 'Editar ' + j.nome : 'Jogador fora da base';
  $('#btManualOk').textContent = j ? 'Salvar' : 'Adicionar';
  if ($('#btManualDados')) $('#btManualDados').style.display = j ? 'none' : '';
  if ($('#btManualBusca')) $('#btManualBusca').style.display = j ? 'none' : '';
  $('#mnNome').value = j ? j.nome : '';
  $('#mnClube').value = j ? (j.clube === 'sem clube' ? '' : j.clube) : '';
  $('#mnIdade').value = j && j.idade ? j.idade : '';
  $('#mnSalario').value = j && j.salario ? milhar(j.salario) : '';
  $('#mnContrato').value = j && j.contrato ? j.contrato.slice(0, 7) : '';
  $('#mnEstrangeiro').checked = !!(j && j.estrangeiro);
  $('#mnPais').value = j && j.estrangeiro ? (j.nac || '') : '';
  $('#modalManual').classList.add('aberto');
  setTimeout(() => $('#mnNome').focus(), 60);
}

/* ============================ VALOR DE MERCADO (20/09) ============================
   Vem do Transfermarkt, por `static/valor_mercado.js` (gerado por gerar_valor_mercado.py),
   e em EURO. NÃO somar com salário, que é em R$.

   Por que não o `j.mv` que a base já tinha: ele vem da coluna "Market value" do Wyscout e
   é o retrato do dia da exportação. Nos 61 jogadores presentes nas duas fontes a razão
   mediana é 1,33 — não é câmbio (euro para real daria ~6), são datas diferentes do mesmo
   número em euro. E a cobertura é pior: 258 dos 1.136 da Série B, contra 488 de 637.

   A busca é por nome + clube; nome sozinho só vale quando ele é ÚNICO na temporada, e o
   gerador já descartou os 24 ambíguos. Homônimo não é adivinhado. */
const VM = (typeof VALOR_MERCADO !== 'undefined') ? VALOR_MERCADO : null;

function normVM(t) {
  return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/-/g, ' ').split(/\s+/).filter(Boolean).join(' ');
}

/* O euro do Transfermarkt, ou null. Null é "não sei", nunca zero: somar zero por quem não
   tem ficha faria o elenco parecer mais barato do que é, e essa era a armadilha que o
   gerar_prototipo.py já tinha registrado. */
/* DUAS FONTES, e a tela tem de dizer qual é qual — 20/09.

   O arquivo do Transfermarkt cobre só a Série B 2026, e o elenco montado tem gente de todo
   lado: dos 120 atletas de um cenário real, 68 são de outras ligas (Brasil A, Brasil C,
   Portugal, México). Para eles existe o `mv` do Wyscout, que a base do app já carrega para
   as 40 mil linhas.

   Elas NÃO são o mesmo número: nos 61 jogadores presentes nas duas, a razão mediana é 1,33,
   porque são datas diferentes. Misturar sem dizer faria a soma do elenco parecer uma conta
   só. Então a função devolve o VALOR e a FONTE, e quem mostra escreve de onde veio. */
/* ---- valor editado à mão (16/10/2026, pedido do Henrique): o número do Transfermarkt vem da coleta, mas cada jogador
   pode ter o seu valor corrigido no card (clique no €). O editado vale em todo o app — card, caixa, barra do elenco e
   ranking de valor — e fica neste navegador e na nuvem (cenarios/_vmman), como os dados colados. Vazio = volta ao coletado. */
const VMAN_DOC = '_vmman', VMAN_LOCAL = 'sc_vmman_v1';
let VMAN = (() => { try { const o = JSON.parse(localStorage.getItem(VMAN_LOCAL)); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } })();
function vmChave(j) { return !j ? '' : (j.pk || (normVM(j.nome || j.n) + '|' + normVM(j.clube || j.t))); }
function vmManual(j) { const k = vmChave(j); return k && VMAN[k] && VMAN[k].v != null ? VMAN[k] : null; }
async function vmGravar() {
  try { localStorage.setItem(VMAN_LOCAL, JSON.stringify(VMAN)); } catch (e) {}
  if (typeof FB !== 'undefined' && FB.pronto && FB.usuario && !FB.erro) {
    try { await FB.db.collection(FB_COLECAO).doc(VMAN_DOC).set({ vm: JSON.parse(JSON.stringify(VMAN)), atualizado: new Date().toISOString(), porEmail: FB.usuario.email || '' }); }
    catch (e) { console.warn('vmman: nuvem indisponível', e); }
  }
}
async function vmCarregar() {
  if (typeof FB === 'undefined' || !FB.pronto || !FB.usuario) return;
  try {
    const snap = await FB.db.collection(FB_COLECAO).doc(VMAN_DOC).get();
    const n = snap.exists && snap.data().vm;
    if (n) Object.keys(n).forEach(k => { const a = VMAN[k], b = n[k]; if (!a || String(b.em || '') >= String(a.em || '')) VMAN[k] = b; });
    try { localStorage.setItem(VMAN_LOCAL, JSON.stringify(VMAN)); } catch (e) {}
  } catch (e) { console.warn('vmman: nuvem indisponível', e); }
}
/* "1,5 mi", "800 mil", "800k", "€ 750.000", "750000" → euros */
function vmLer(t) {
  t = String(t || '').toLowerCase().replace(/€|eur/g, '').trim(); if (!t) return null;
  const mult = /milh/.test(t) ? 1e6 : /mil|k\b/.test(t) ? 1e3 : /mi|m\b/.test(t) ? 1e6 : 1;
  let n = t.replace(/[^0-9,.]/g, '');
  if (mult > 1) n = n.includes(',') ? n.replace(/\./g, '').replace(',', '.') : n;
  else n = n.replace(/[.,](?=\d{3}(\D|$))/g, '').replace(',', '.');
  const v = parseFloat(n); return isFinite(v) ? Math.round(v * mult) : NaN;
}
function vmEditar(span) {
  const k = span.dataset.vmk; if (!k) return;
  const atual = VMAN[k] && VMAN[k].v != null ? VMAN[k].v : (span.dataset.vmv ? Number(span.dataset.vmv) : null);
  const inp = document.createElement('input');
  inp.className = 'vm-edit'; inp.placeholder = 'ex.: 800 mil'; inp.value = atual != null ? eur(atual, true).replace('€ ', '') : '';
  inp.title = 'Valor de mercado em euro (ex.: 800 mil, 1,2 mi). Enter grava; vazio volta ao valor coletado; Esc cancela.';
  span.replaceWith(inp); inp.focus(); inp.select();
  let feito = false;
  const fim = salvar => {
    if (feito) return; feito = true;
    if (salvar) {
      const v = vmLer(inp.value);
      if (v === null) delete VMAN[k];
      else if (isFinite(v) && v >= 0) VMAN[k] = { v, em: new Date().toISOString(), por: (typeof FB !== 'undefined' && FB.usuario && FB.usuario.email) || '' };
      vmGravar();
    }
    try { render(); } catch (e) { try { renderCampo(); } catch (e2) {} }
  };
  inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') fim(true); else if (e.key === 'Escape') fim(false); });
  inp.addEventListener('blur', () => fim(true));
  ['click', 'mousedown', 'dblclick', 'pointerdown'].forEach(ev => inp.addEventListener(ev, e => e.stopPropagation()));
}
document.addEventListener('click', e => {
  const s = e.target.closest && e.target.closest('.m-vm[data-vmk]'); if (!s) return;
  e.preventDefault(); e.stopPropagation(); vmEditar(s);
}, true);

function valorMercado(j) {
  if (!j) return null;
  const man = vmManual(j); if (man) return man.v;
  if (VM) {
    const nome = normVM(j.nome), clube = normVM(j.clube);
    const v = VM.jogadores[nome + '|' + clube];
    if (v != null) return v;
    const so = VM.por_nome[nome];
    if (so != null) return so;
  }
  const w = mvWyscout(j);
  return w == null ? null : w;
}

/* A fonte do número que valorMercado() devolveu: 'tm' (Transfermarkt, Série B 2026) ou
   'wy' (Wyscout, o retrato do dia da exportação da base). */
function fonteValor(j) {
  if (!j) return null;
  { const m = vmManual(j); if (m) return m.src === 'tm' ? 'tm' : 'man'; }
  if (VM) {
    const nome = normVM(j.nome), clube = normVM(j.clube);
    if (VM.jogadores[nome + '|' + clube] != null || VM.por_nome[nome] != null) return 'tm';
  }
  return mvWyscout(j) == null ? null : 'wy';
}

function mvWyscout(j) {
  if (typeof BASE === 'undefined' || !BASE) return null;
  /* pk primeiro: sobrevive a regeracao da base; o id nao */
  const alvo = (j.pk ? BASE.find(x => primaryKey(x) === j.pk) : null) ||
               (j.jid != null ? BASE.find(x => x.id === j.jid && x.n === j.nome) : null);
  return alvo && alvo.mv ? alvo.mv : null;
}

function eur(n, curto) {
  n = Number(n) || 0;
  if (curto && Math.abs(n) >= 1e6) return '€ ' + (n / 1e6).toFixed(1).replace('.', ',') + ' mi';
  if (curto && Math.abs(n) >= 1000) return '€ ' + Math.round(n / 1000) + ' mil';
  return '€ ' + n.toLocaleString('pt-BR', { maximumFractionDigits: 0 });
}

/* Os três níveis que o usuário mandou contar: Main (titular), Squad (o "backup" do elenco
   principal) e Youth. Quem não tem nível gravado fica de fora — é alvo, não elenco. */
const NIVEIS_NA_CONTA = ['Main', 'Squad', 'Youth', 'Empréstimo'];

/* O valor de mercado de UMA posição — e ele conta os MESMOS jogadores que a barra de cima:
   Main, Squad e Youth. Quem está na caixa sem nível é ALVO, não elenco.

   A primeira versão somava todo mundo da caixa, e o resultado foi duas somas em euro na
   mesma tela que não fechavam: € 52,5 mi no pé das caixas contra € 2,8 mi na barra, 19
   vezes de diferença. As duas estavam certas e respondiam perguntas diferentes — mas quem
   olha a tela não lê tooltip antes de comparar dois números iguais em aparência. Agora a
   soma das onze caixas dá exatamente o número da barra, e isso é conferível de cabeça.

   O total COM os alvos continua existindo, no title: é informação boa para quem está
   escolhendo, só não pode disputar a leitura com o número do elenco. */
function valorDaPosicao(cod) {
  const lista = estado.elenco[cod] || [];
  let eurTot = 0, com = 0, nWy = 0, noElenco = 0, eurTudo = 0, comTudo = 0;
  lista.forEach(j => {
    const v = valorMercado(j);
    const dentro = NIVEIS_NA_CONTA.indexOf(empDados(empChave(j)).status) >= 0;
    if (dentro) noElenco += 1;
    if (v == null) return;
    eurTudo += v; comTudo += 1;
    if (!dentro) return;
    eurTot += v; com += 1;
    if (fonteValor(j) === 'wy') nWy += 1;
  });
  return { eur: eurTot, com, de: noElenco, nWy, eurTudo, comTudo, naCaixa: lista.length };
}

function valorDoElenco() {
  const jg = todosJogadores();
  const dentro = jg.filter(j => NIVEIS_NA_CONTA.indexOf(empDados(empChave(j)).status) >= 0);
  let eurTot = 0, comValor = 0, doTm = 0, doWy = 0, nTm = 0, nWy = 0;
  const porNivel = { Main: 0, Squad: 0, Youth: 0 };
  dentro.forEach(j => {
    const v = valorMercado(j);
    if (v == null) return;
    eurTot += v; comValor += 1;
    porNivel[empDados(empChave(j)).status] += v;
    if (fonteValor(j) === 'tm') { doTm += v; nTm += 1; } else { doWy += v; nWy += 1; }
  });
  return { eur: eurTot, n: dentro.length, comValor, porNivel, doTm, doWy, nTm, nWy };
}

/* Em que posição o elenco montado entraria na lista de valor dos clubes da Série B. */
function postoDeValor(eurTot) {
  if (!VM || !VM.por_clube || !VM.por_clube.length) return null;
  const acima = VM.por_clube.filter(c => c.eur > eurTot).length;
  /* A lista de comparação passa a ter 21: os 20 clubes MAIS o time montado. Dizer
     "21º entre os 20" é contradição na cara do leitor. */
  return { posto: acima + 1, de: VM.por_clube.length + 1, clubes: VM.por_clube.length,
           maior: VM.por_clube[0], menor: VM.por_clube[VM.por_clube.length - 1] };
}

/* 24/10 (Ricardo Ryller: card "sem clube", ficha "Al-Zulfi SFC"): o card guarda o clube de quando entrou no elenco.
   Se ali está "sem clube"/"livre" e a busca automática (Wyscout) ou o banco do Transfermarkt (o mesmo da ficha: nome + idade)
   acham clube, o card mostra esse — a ficha e o card dizem a mesma coisa. O cadastro (e a chave do jogador) não muda. */
let PERFIL_P = null, PERFIL_PEDIDO = false;
const SEM_CLUBE_RE = /^(sem clube|livre|sem time|without club|free agent)$/i;
function clubeCard(j) {
  const t = j.clube || '';
  if (t && !SEM_CLUBE_RE.test(t.trim())) return t;
  try {
    const b = j.pk && typeof fsJogadorPk === 'function' ? fsJogadorPk(j.pk) : null;
    const au = (b && b.dados && b.dados.auto) || (j.dados && j.dados.auto);
    if (au && au.wy_clube && !SEM_CLUBE_RE.test(au.wy_clube)) return au.wy_clube;
    if (!PERFIL_P) {
      if (!PERFIL_PEDIDO) { PERFIL_PEDIDO = true; perfilExtraDe({ n: '' }).then(() => PERFIL_EXTRA).then(P => { PERFIL_P = P || {}; try { if (typeof render === 'function') render(); } catch (e) {} }); }
      return t;
    }
    const nk = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    const c = (PERFIL_P.tm && PERFIL_P.tm[nk(j.nome || (b && (b.nc || b.n)))]) || [];
    const id = j.idade || (b && b.id_);
    const ok = c.filter(x => id && x[1] && Math.abs(x[1] - id) <= 1 && x[0] && !SEM_CLUBE_RE.test(x[0]) && !/retired|aposentad|unknown|desconhecid/i.test(x[0]));
    if (ok.length === 1) return ok[0][0];
  } catch (e) {}
  return t;
}
function cardJog(cod, j) {
  const el = document.createElement('div');
  /* O NÍVEL pinta o card: verde o Main, amarelo o Squad, azul claro o Youth. Era a
     etiqueta SQUAD/YOUTH na linha do meta, e o usuário preferiu a cor — num campo com
     cem cards a cor se lê de longe e a etiqueta exige parar e ler.
     A classe `estrangeiro` NÃO pinta mais nada: o selo do país já diz isso, e duas cores
     de fundo disputando o mesmo card faziam o nível sumir no estrangeiro. */
  const nivel = empDados(empChave(j)).status;
  el.className = 'jog st-' + (j.status || 'alvo') +
                 (j.titular ? ' titular' : '') +
                 (nivel ? ' niv-' + nivCls(nivel) : '') +
                 (j.estrangeiro ? ' estrangeiro' : '');
  el.dataset.uid = j.uid;
  el.dataset.pos = cod;
  el.dataset.nome = j.nome;
  el.title = STATUS_ROT[j.status || 'alvo'] +
             (j.estrangeiro ? ' · ESTRANGEIRO (' + (j.nac || '?') + ')' : '') +
             ' · arraste para reordenar · ⋯ abre as ações · × tira do elenco';

  /* O contrato deixou de ser texto ("até 2026") e virou card, como nas listas de
     escolha: ambar cheio para quem vence a tempo da temporada 2027, discreto para o
     resto. Num campo com cem cards, quem esta acabando tem de saltar sem ser procurado. */
  const ct = (j.contrato || '').slice(0, 7);
  const meta =
    (j.idade ? '<span class="m-idade" title="idade">' + j.idade + 'a</span>' : '') +
    (clubeCard(j) ? '<span class="m-clube">' + esc(clubeCard(j)) + '</span>' : '') +
    (ct ? '<span class="m-ct' + (ct <= FS_LIVRE_ATE ? ' livre' : '') + '" title="contrato até ' +
            esc(j.contrato) + (ct <= FS_LIVRE_ATE ? ' — vence a tempo da temporada 2027' : '') +
            '">' + esc(mesAnoCurto(j.contrato)) + '</span>'
         : '<span class="m-ct sem" title="contrato não informado">sem contrato</span>') +
    (j.ov ? '<span class="m-ovr">OVR ' + j.ov + '</span>' : '') +
    /* Valor de mercado do Transfermarkt, em EURO. Quem não tem ficha NÃO ganha um zero:
       fica sem a etiqueta, porque "não sei" e "não vale nada" são coisas diferentes. */
    ((v => (fnt => '<span class="m-vm' + (fnt === 'wy' ? ' vm-wy' : '') + (fnt === 'man' ? ' vm-man' : '') + (v == null ? ' vm-vazio' : '') +
      '" data-vmk="' + esc(vmChave(j)) + '" data-vmv="' + (v == null ? '' : v) + '" title="' + (fnt === 'man'
        ? 'Valor editado à mão: ' + eur(v) + ' (' + esc(String((vmManual(j) || {}).em || '').slice(0, 10)) + '). Clique para mudar; apague para voltar ao coletado.'
        : fnt === 'tm'
        ? 'Valor de mercado no Transfermarkt (' + esc((vmManual(j) ? 'atualizado em ' + String(vmManual(j).em || '').slice(0, 10) : (VM && VM.coletado_em) || '')) + '): ' + eur(v) + '. Clique para editar.'
        : fnt === 'wy'
        ? 'Valor de mercado do Wyscout: ' + eur(v) + ' — este jogador não está no elenco da ' +
          'Série B ' + esc((VM && VM.temporada) || '') + ', que é o que a coleta do Transfermarkt ' +
          'cobre. É o retrato do dia da exportação da base, e não da mesma data do outro. Clique para editar.'
        : 'Sem valor de mercado. Clique para informar.') +
      '">' + (v == null ? '€ ?' : eur(v, true)) + (fnt === 'wy' ? '<i class="vm-fnt">w</i>' : fnt === 'man' ? '<i class="vm-fnt">✎</i>' : '') + '</span>'
     )(fonteValor(j)))(valorMercado(j))) +
    barraMinutos(histDoElenco(j)) +
    (j.posOrig && j.posOrig !== cod ? '<span class="m-pos" title="posição de origem">' +
      sig(j.posOrig) + '</span>' : '');

  el.innerHTML =
    '<div class="jog-nome' + (j.jid != null ? ' clicavel' : '') + '" title="' +
      esc(j.nomeCompleto || j.nome) + (j.jid != null ? ' — clique para ver a ficha' : '') + '">' +
      /* A estrela saiu. Ela dizia "este é o Main", e desde que o NÍVEL passou a pintar o
         card inteiro isso virou repetição — a mesma informação em dois lugares, gastando
         espaço do nome no card mais disputado da tela. Quem define o nível é o menu ⋯,
         em Status. */
      raioIcone(j.pk, j, undefined, cod) +
      (j.estrangeiro ? '<span class="selo-ex" title="Estrangeiro — ' + esc(j.nac || '') + '">' + esc(sigla(j.nac)) + '</span>' : '') +
      /* a estrela de titular e o selo de estrangeiro comem espaco: o limite cai junto */
      '<span class="nm">' + esc(nomeCurto(j.nome, limiteNome(j, cod))) + '</span>' + '</div>' +
    '<div class="jog-meta">' + meta + '</div>' +
    '<div class="jog-sal">' +
      '<input value="' + milhar(j.salario) + '" class="' + (!j.salario ? 'zero' : (j.sugerido ? 'sugerido' : '')) +
        '" inputmode="numeric" title="Salário mensal do jogador (sem encargos)' +
        (j.sugerido ? ' — sugerido pelo TransferRoom' : '') + '">' +
    '</div>' +
    (j.jid != null ? '<button class="jog-mais" title="Ver os detalhes do jogador">+</button>'
     : j.manual ? '<button class="jog-mais editar" title="Editar este jogador">✎</button>'
     : '<span class="jog-mais vazio"></span>') +
    (() => {
      /* Atalho para a linha do jogador na aba Empresários. O botao muda de cor quando
         ja ha empresario anotado: e a diferenca entre "ainda tenho de descobrir quem
         cuida dele" e "ja sei", visivel no proprio campograma, sem trocar de aba. */
      const d = (estado.emp || {})[empChave(j)] || {};
      const tem = !!d.empresario;
      return '<button class="jog-emp' + (tem ? ' tem' : '') + '" title="' +
        (tem ? esc('Empresário: ' + d.empresario + (d.empresa ? ' · ' + d.empresa : '')) +
               ' — abrir na aba Empresários'
             : 'Sem empresário anotado — abrir na aba Empresários') + '">☎</button>';
    })() +
    '<button class="jog-menu" title="Ações do jogador">⋯</button>' +
    '<button class="jog-x" title="Tirar ' + esc(j.nome) + ' do elenco">×</button>';

  el.querySelector('.jog-emp').onclick = e => {
    e.stopPropagation();
    empFicha(empChave(j), j.nome,
      [j.clube, j.idade ? j.idade + ' anos' : '', j.contrato ? 'até ' + mesAnoCurto(j.contrato) : '']
        .filter(Boolean).join(' · '));
  };

  el.querySelector('.jog-x').onclick = e => {
    e.stopPropagation();
    estado.elenco[cod] = estado.elenco[cod].filter(x => x.uid !== j.uid);
    salvarLocal(); render();
    toast(j.nome + ' saiu de ' + cod);
  };

  const nomeEl = el.querySelector('.jog-nome');
  if (j.jid != null) nomeEl.onclick = e => { if (!e.defaultPrevented) abrirFicha(j); };
  else if (j.manual) {
    nomeEl.classList.add('clicavel');
    nomeEl.title = j.nome + ' — jogador fora da base; clique para editar';
    nomeEl.onclick = e => { if (!e.defaultPrevented) abrirManual(j); };
  }

  const inp = el.querySelector('input');
  inp.draggable = false;
  inp.onfocus = () => inp.select();
  const aplicar = () => {
    const v = paraNumero(inp.value);
    if (v === j.salario) { inp.value = milhar(v); return; }
    j.salario = v; j.sugerido = 0; salvarLocal(); render();
  };
  inp.onblur = aplicar;
  inp.onchange = aplicar;
  inp.onkeydown = e => {
    if (e.key === 'Enter') { e.preventDefault(); aplicar(); }
    else if (e.key === 'Escape') { inp.value = milhar(j.salario); inp.blur(); }
  };

  el.querySelector('.jog-menu').onclick = e => {
    e.stopPropagation();
    abrirMenuJogador(e.currentTarget, cod, j);
  };
  const bEditar = el.querySelector('button.jog-mais.editar');
  if (bEditar) bEditar.onclick = e => { e.stopPropagation(); abrirManual(j); };
  const bMais = el.querySelector('button.jog-mais:not(.editar)');
  if (bMais) bMais.onclick = e => { e.stopPropagation(); abrirFicha(j); };

  /* arrastar: ver iniciarArrasto(). Nao usamos o drag nativo porque o campo tem
     transform:scale e o HTML5 drag se perde dentro dele. */
  el.addEventListener('pointerdown', e => iniciarArrasto(e, el, cod, j));

  return el;
}

/* ---------------- arrastar e soltar (por ponteiro) ---------------- */
let arrastando = null;

function iniciarArrasto(ev, el, cod, j) {
  if (ev.button !== 0) return;
  if (ev.target.closest('input,.jog-menu')) return;   /* salário e menu seguem normais */

  const x0 = ev.clientX, y0 = ev.clientY;
  let ativo = false, fantasma = null, ultimo = null;

  const limpar = () => {
    $$('.jog.alvo-cima,.jog.alvo-baixo').forEach(x => x.classList.remove('alvo-cima', 'alvo-baixo'));
    $$('.pos.alvo').forEach(x => x.classList.remove('alvo'));
  };

  const mover = e => {
    if (!ativo) {
      if (Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) < 5) return;
      ativo = true;
      arrastando = { pos: cod, uid: j.uid };
      el.classList.add('arrastando');
      document.body.classList.add('arrastando-jogador');
      fantasma = el.cloneNode(true);
      fantasma.className = 'jog fantasma';
      fantasma.style.width = el.offsetWidth + 'px';
      document.body.appendChild(fantasma);
    }
    fantasma.style.left = (e.clientX + 12) + 'px';
    fantasma.style.top = (e.clientY - 10) + 'px';

    limpar();
    if (fantasma) fantasma.style.display = 'none';
    const sob = document.elementFromPoint(e.clientX, e.clientY);
    if (fantasma) fantasma.style.display = '';
    ultimo = null;
    if (!sob) return;

    const alvoJog = sob.closest('.jog');
    const alvoPos = sob.closest('.pos');
    if (alvoJog && alvoJog !== el && !alvoJog.classList.contains('fantasma')) {
      const r = alvoJog.getBoundingClientRect();
      const antes = (e.clientY - r.top) < r.height / 2;
      alvoJog.classList.add(antes ? 'alvo-cima' : 'alvo-baixo');
      ultimo = { pos: alvoJog.dataset.pos, uid: alvoJog.dataset.uid, antes };
    } else if (alvoPos) {
      alvoPos.classList.add('alvo');
      ultimo = { pos: alvoPos.dataset.pos, uid: null, antes: false };
    }
  };

  const soltar = () => {
    document.removeEventListener('pointermove', mover);
    document.removeEventListener('pointerup', soltar);
    document.body.classList.remove('arrastando-jogador');
    el.classList.remove('arrastando');
    if (fantasma) fantasma.remove();
    limpar();
    if (ativo && ultimo && arrastando) {
      moverJogador(arrastando, ultimo.pos, ultimo.uid, ultimo.antes);
    }
    arrastando = null;
  };

  document.addEventListener('pointermove', mover);
  document.addEventListener('pointerup', soltar);
}

function moverJogador(origem, posDestino, uidAlvo, antes) {
  const lo = estado.elenco[origem.pos];
  const i = lo.findIndex(x => x.uid === origem.uid);
  if (i < 0) return;
  const [j] = lo.splice(i, 1);

  const ld = estado.elenco[posDestino];
  let k = ld.length;
  if (uidAlvo) {
    const p = ld.findIndex(x => x.uid === uidAlvo);
    if (p >= 0) k = antes ? p : p + 1;
  }
  ld.splice(k, 0, j);

  /* mudou de posição: a origem perde o titular se era ele, e o destino ganha um se faltava */
  if (origem.pos !== posDestino) {
    if (j.titular) j.titular = false;
    if (lo.length && !lo.some(x => x.titular)) lo[0].titular = true;
    if (!ld.some(x => x.titular)) ld[0].titular = true;
    toast(j.nome + ' movido para ' + posDestino);
  }
  salvarLocal(); render();
}

/* ---------------- menu de ações do jogador ---------------- */
function abrirMenuJogador(botao, cod, j) {
  $$('.menu-jog').forEach(m => m.remove());
  const m = document.createElement('div');
  m.className = 'menu menu-jog aberto';
  m.innerHTML =
    (j.jid != null ? '<button data-a="ficha">Ver ficha do jogador</button>' : '') +
    (j.manual ? '<button data-a="editar">Editar dados do jogador</button>' : '') +
    '<button data-a="dados">Físico e técnico' + (j.dados ? ' <i class="menu-nota">colados à mão' + (j.dados.em ? ' em ' + j.dados.em : '') + '</i>' : ' <i class="menu-nota">colar SkillCorner / Wyscout</i>') + '</button>' +
    '<button data-a="empresario">Empresário e contato</button>' +
    '<button data-a="estrangeiro">' + (j.estrangeiro ? 'Marcar como brasileiro' : 'Marcar como estrangeiro') + '</button>' +
    /* DOIS status, e os nomes precisam separa-los: "Status" e o nivel do atleta no elenco
       (Main/Squad/Youth) e "Status negociacao" e onde a conversa esta (Alvo, Negociando…).
       Sao perguntas diferentes e um jogador tem as duas ao mesmo tempo. O nivel e o MESMO
       campo da aba Empresarios — mesma pergunta nao pode ter duas respostas guardadas em
       lugares diferentes. */
    '<div class="menu-sep">Status</div>' +
    EMP_STATUS.filter(Boolean).map(st => '<button data-a="niv:' + st + '"' +
      (empDados(empChave(j)).status === st ? ' class="atual"' : '') + '>' + st +
      '<i class="menu-nota">' + EMP_STATUS_NOTA[st] + '</i></button>').join('') +
    (empDados(empChave(j)).status
      ? '<button data-a="niv:" class="apagar">tirar o status</button>' : '') +
    '<div class="menu-sep">Status negociação</div>' +
    STATUS.map(st => '<button data-a="st:' + st + '"' +
      ((j.status || 'alvo') === st ? ' class="atual"' : '') + '>' + STATUS_ROT[st] + '</button>').join('') +
    ((j.status || 'alvo') !== 'sem' ? '<button data-a="st:sem" class="apagar">tirar o status</button>' : '') +
    '<button data-a="clonar">Copiar para outro campograma <i class="menu-nota">escolhe o grupo e a posição</i></button>' +
    '<div class="menu-sep">Mover para</div>' +
    '<div class="menu-pos">' + POSICOES.filter(p => p.c !== cod).map(p =>
      '<button data-a="mv:' + p.c + '" title="' + esc(p.nome) + '">' + p.sig + '</button>').join('') + '</div>' +
    '<button data-a="remover" class="perigo">Tirar do elenco</button>';

  document.body.appendChild(m);
  const r = botao.getBoundingClientRect();
  m.style.position = 'fixed';
  m.style.top = Math.min(window.innerHeight - m.offsetHeight - 8, r.bottom + 4) + 'px';
  m.style.left = Math.min(window.innerWidth - m.offsetWidth - 8, r.left - 120) + 'px';

  m.onclick = e => {
    const bt = e.target.closest('button');
    if (!bt) return;
    const a = bt.dataset.a;
    m.remove();
    if (a === 'ficha') return abrirFicha(j);
    if (a === 'empresario') return empIrPara(empChave(j));
    if (a && a.startsWith('niv:')) {
      definirNivel(cod, j, a.slice(4));
    } else if (a === 'estrangeiro') {
      j.estrangeiro = !j.estrangeiro;
      if (j.estrangeiro && !j.nac) {
        const pais = prompt('País de origem de ' + j.nome, '');
        if (pais) j.nac = pais.trim();
      }
    } else if (a && a.startsWith('st:')) {
      j.status = a.slice(3);
    } else if (a && a.startsWith('mv:')) {
      return moverJogador({ pos: cod, uid: j.uid }, a.slice(3), null, false);
    } else if (a === 'editar') {
      m.remove(); abrirManual(j); return;
    } else if (a === 'dados') {
      m.remove(); abrirDados(cod, j.uid); return;
    } else if (a === 'clonar') {
      m.remove(); abrirClonar(cod, j); return;
    } else if (a === 'remover') {
      estado.elenco[cod] = estado.elenco[cod].filter(x => x.uid !== j.uid);
    }
    salvarLocal(); render();
  };
  setTimeout(() => document.addEventListener('click', function fecha() {
    m.remove(); document.removeEventListener('click', fecha);
  }, { once: true }), 0);
}

/* ---------------- render: orcamento ---------------- */
function renderOrc() {
  const disp = dispSalarios(), tot = totalGeral();
  const n = todosJogadores().length;
  const foco = document.activeElement;

  if ($('#inTeto') && foco !== $('#inTeto')) $('#inTeto').value = milhar(estado.teto);
  if ($('#inComissao') && foco !== $('#inComissao')) $('#inComissao').value = milhar(estado.comissao);
  if ($('#inFator') && foco !== $('#inFator')) $('#inFator').value = fmtFator(estado.fator);
  if ($('#inEuro') && foco !== $('#inEuro')) $('#inEuro').value = String(estado.cotacaoEuro).replace('.', ',');

  /* Os quatro tiles de dinheiro passam a usar o formato curto — 20/09. A barra ficou
     embolada quando o valor de mercado entrou, e "R$ 2.000.000" gasta doze caracteres para
     dizer o que "R$ 2,00 mi" diz em nove. O valor CHEIO não se perde: vai no title de cada
     um, porque quem confere orçamento precisa do centavo. */
  const cheio = (el, v) => { el.title = brl(v); };
  const kD = $('#kDisp'), kA = $('#kAlocado');
  kD.textContent = brl(disp, true); cheio(kD, disp);
  kA.textContent = brl(tot, true); cheio(kA, tot);

  const saldo = disp - tot;
  const kS = $('#kSaldo');
  kS.textContent = brl(saldo, true); cheio(kS, saldo);
  kS.className = 'v ' + (saldo < 0 ? 'estouro' : saldo < disp * 0.05 ? 'alerta' : 'ok');

  const ct = custoTotal();
  const kCT = $('#kCustoTotal');
  kCT.textContent = brl(ct, true); cheio(kCT, ct);
  kCT.className = 'v ' + (ct > estado.teto ? 'estouro' : 'ok');
  $('#kTeto').textContent = 'de ' + brl(estado.teto, true);
  $('#kAtletas').textContent = n;

  /* ---- valor de mercado do elenco montado, e onde ele entraria na Série B (20/09) ----
     Conta Main + Squad + Youth, como o usuário pediu. Quem está no campo sem nível gravado
     é ALVO, não elenco, e fica de fora.

     A ressalva vai no title, e ela não é detalhe: a cobertura do Transfermarkt não é cheia,
     então tanto esta soma quanto a de cada clube da Série B são PISO. O posto compara piso
     com piso, o que é honesto, mas um clube com mais fichas preenchidas parece mais caro. */
  const vm = valorDoElenco();
  const pst = postoDeValor(vm.eur);
  const kVm = $('#kVm');
  kVm.textContent = vm.eur ? eur(vm.eur, true) : '€ 0';
  $('#kVmPosto').textContent = pst && vm.eur ? 'seria o ' + pst.posto + 'º de ' + pst.de : '';
  kVm.title = !VM ? 'valor de mercado não carregou' : (
    'Soma do valor de mercado (Transfermarkt, ' + (VM.coletado_em || '') + ') dos ' +
    vm.n + ' atletas marcados como Main, Squad ou Youth — ' + vm.comValor + ' deles têm ficha.\n' +
    'Main ' + eur(vm.porNivel.Main, true) + ' · Squad ' + eur(vm.porNivel.Squad, true) +
    ' · Youth ' + eur(vm.porNivel.Youth, true) + '\n' +
    /* As duas fontes aparecem separadas de propósito: elas NÃO são a mesma data, e a razão
       mediana entre elas nos jogadores em comum é 1,33. Somar sem dizer esconderia isso. */
    'Fontes: Transfermarkt ' + eur(vm.doTm, true) + ' (' + vm.nTm + ' atletas) · ' +
    'Wyscout ' + eur(vm.doWy, true) + ' (' + vm.nWy + ', de fora da Série B — outra data)\n' +
    (pst ? 'Com este valor o time entraria em ' + pst.posto + 'º numa lista de ' + pst.de +
           ' — os ' + pst.clubes + ' clubes da Série B ' + VM.temporada + ' mais ele (do ' +
           pst.maior.clube + ', ' +
           eur(pst.maior.eur, true) + ', ao ' + pst.menor.clube + ', ' +
           eur(pst.menor.eur, true) + ').\n' : '') +
    'RESSALVA: a cobertura do Transfermarkt é de ' + (VM.cobertura ? VM.cobertura.pct : '?') +
    '% dos jogadores, então esta soma e a de cada clube são um PISO — e clube com mais ' +
    'fichas preenchidas parece mais caro. Valor em EURO; não somar com salário, que é em R$.');

  const nE = contaEstrangeiros(), lim = estado.limiteEstrangeiros || 0;
  const kE = $('#kEstr');
  kE.textContent = nE;
  kE.className = 'v ' + (lim && nE > lim ? 'estouro' : lim && nE === lim ? 'alerta' : '');
  kE.title = lim ? nE + ' de ' + lim + ' vagas de estrangeiro usadas' : nE + ' estrangeiros';
  $('#kEstrLim').textContent = lim ? 'de ' + lim : '';
  /* Salario medio e a media de QUEM TEM SALARIO, nao da folha dividida pelo elenco.
     Dividir por todos mistura zeros de quem ainda nao foi precificado: com 97 de 118 sem
     valor lancado, o tile dizia R$ 16,2k quando a media de quem tem era R$ 91,2k — 5,6
     vezes menor, e e um numero que alguem repete numa reuniao. O rotulo mostra a base
     ("de 21") quando nem todos tem salario, no mesmo molde do "de 9" dos estrangeiros. */
  const comSal = todosJogadores().filter(j => j.salario).length;
  $('#kMedia').textContent = brl(comSal ? tot / comSal : 0, true);
  const kmb = $('#kMediaBase');
  if (kmb) {
    kmb.textContent = comSal && comSal < n ? 'de ' + comSal : '';
    kmb.parentElement.parentElement.title = comSal
      ? 'Média dos ' + comSal + ' com salário lançado' +
        (comSal < n ? ' — os outros ' + (n - comSal) + ' ainda não entram na conta' : '')
      : 'Nenhum salário lançado ainda';
  }
  if (document.activeElement !== $('#marcaSub')) $('#marcaSub').value = estado.nome;

  const barra = $('#barra');
  barra.innerHTML = '';
  const escala = Math.max(tot, disp) || 1;
  SETORES.forEach(sx => {
    const v = totalSetor(sx.c);
    if (!v) return;
    const i = document.createElement('i');
    i.style.width = (v / escala * 100) + '%';
    i.style.background = sx.cor;
    i.title = sx.nome + ': ' + brl(v) + '  ·  ' + Math.round(v / (tot || 1) * 100) + '% da massa';
    barra.appendChild(i);
  });
  if (tot > disp && disp) {
    const m = document.createElement('span');
    m.className = 'marca-teto';
    m.style.left = (disp / escala * 100) + '%';
    m.title = 'Massa salarial disponível: ' + brl(disp);
    barra.appendChild(m);
  }
  /* A LEGENDA CURTA E DE PROPOSITO. Antes ela escrevia os seis setores com a porcentagem
     ("Gol 7% · Zag 21% · ..."), uns 230px de texto num espaco que a faixa do topo comprime
     ate 80px — o resultado era a legenda cortada no meio da palavra, embolada com a barra.
     A porcentagem nao sumiu: foi para o `title` de cada pedaco da barra, onde nao disputa
     espaco com nada. */
  $('#barraInfo').textContent = 'massa salarial por setor';
  $('#barraInfo').title = SETORES.map(sx =>
    sx.nome + ' ' + (tot ? Math.round(totalSetor(sx.c) / tot * 100) : 0) + '%').join('  ·  ');

  const conta = $('#orcConta');
  if (conta) {
    conta.innerHTML =
      '<div class="l"><span>custo total máximo</span><b>' + brl(estado.teto) + '</b></div>' +
      '<div class="l"><span>− comissão técnica</span><b>' + brl(estado.comissao) + '</b></div>' +
      '<div class="l"><span>÷ encargos ×' + fmtFator(estado.fator) + '</span><b></b></div>' +
      '<div class="l tot"><span>massa salarial para os jogadores</span><b>' + brl(disp) + '</b></div>';
  }
}

/* ---------------- render: painel ---------------- */
function renderPainel() {
  const tot = totalGeral(), disp = dispSalarios();

  $('#setores').innerHTML = SETORES.map(s => {
    const v = totalSetor(s.c);
    const pct = tot ? v / tot * 100 : 0;
    const meta = estado.metas[s.c] || 0;
    const dif = pct - meta;
    const qtd = POSICOES.filter(p => p.setor === s.c)
      .reduce((a, p) => a + (estado.elenco[p.c] || []).length, 0);
    return '<div class="setor" data-setor="' + s.c + '">' +
      '<div class="setor-l1"><span class="nome" style="color:' + s.cor + '">' + s.nome + '</span>' +
        '<span style="font-size:10px;color:var(--tinta3)">' + qtd + ' atl.</span>' +
        '<span class="v">' + brl(v, true) + '</span>' +
        '<span class="p">' + pct.toFixed(0) + '%</span></div>' +
      '<div class="setor-barra"><i style="width:' + Math.min(100, pct) + '%;background:' + s.cor + '"></i>' +
        '<span class="meta" style="left:' + meta + '%"></span></div>' +
      '<div class="setor-obs"><span>meta <b class="meta-ed" style="cursor:pointer;text-decoration:underline dotted">' + meta + '%</b>' +
        ' · ' + brl(disp * meta / 100, true) + '</span>' +
        '<span class="' + (Math.abs(dif) < 2 ? '' : dif > 0 ? 'acima' : 'abaixo') + '">' +
          (tot ? (dif > 0 ? '+' : '') + dif.toFixed(0) + ' p.p.' : '—') + '</span></div>' +
    '</div>';
  }).join('');

  $$('#setores .meta-ed').forEach(b => {
    b.onclick = () => {
      const s = b.closest('.setor').dataset.setor;
      const v = prompt('Meta de % da massa salarial para ' + SETORES.find(x => x.c === s).nome, estado.metas[s]);
      if (v !== null) { estado.metas[s] = Math.max(0, paraDecimal(v)); salvarLocal(); render(); }
    };
  });

  /* ---- estrangeiros ---- */
  const estrangeiros = todosJogadores().filter(j => j.estrangeiro);
  const lim = estado.limiteEstrangeiros || 0;
  const nE = estrangeiros.length;
  const jg = todosJogadores();
  $('#estrangeiros').innerHTML =
    '<div class="estr-topo">' +
      '<span class="estr-num' + (lim && nE > lim ? ' estouro' : '') + '">' + nE + '</span>' +
      '<span class="estr-txt">estrangeiro' + (nE === 1 ? '' : 's') + ' no elenco<br>' +
        '<b>' + (jg.length - nE) + '</b> brasileiro' + (jg.length - nE === 1 ? '' : 's') + ' · limite ' +
        '<b class="lim-ed" style="cursor:pointer;text-decoration:underline dotted">' + lim + '</b></span>' +
    '</div>' +
    (nE ? '<div class="estr-lista">' + estrangeiros
        .sort((a, b) => (b.salario || 0) - (a.salario || 0))
        .map(j => '<div class="estr-item jog-mv" data-pos="' + j.pos + '" data-uid="' + j.uid + '"' +
          ' title="' + esc(j.nome + ' · ' + nomePos(j.pos) + ' — clique para mover de posição') + '">' +
          '<span class="pos-tag">' + j.pos + '</span>' +
          '<span class="selo-ex">' + esc(sigla(j.nac)) + '</span>' +
          '<span class="nm">' + esc(nomeCurto(j.nome, estado.denso ? 14 : 17)) + '</span>' +
          '<span class="vl">' + brl(j.salario, true) + '</span></div>').join('') + '</div>'
      : '<div style="font-size:11px;color:var(--tinta3)">Nenhum estrangeiro entre as escolhas.</div>') +
    (nE ? '<div class="estr-pe">Folha dos estrangeiros: <b>' +
        brl(estrangeiros.reduce((s, j) => s + (j.salario || 0), 0)) + '</b>' +
        (tot ? ' · ' + (estrangeiros.reduce((s, j) => s + (j.salario || 0), 0) / tot * 100).toFixed(0) + '% da massa' : '') +
        '</div>' : '');

  const le = $('#estrangeiros .lim-ed');
  if (le) le.onclick = () => {
    const v = prompt('Limite de estrangeiros inscritos', lim);
    if (v !== null) { estado.limiteEstrangeiros = Math.max(0, parseInt(v) || 0); salvarLocal(); render(); }
  };

  /* ---- alertas ---- */
  const al = [];
  const ct = custoTotal();
  if (ct > estado.teto) {
    al.push({ t:'erro', ic:'!', txt:'Custo total <b>' + brl(ct) + '</b> passa o máximo em <b>' +
      brl(ct - estado.teto) + '</b>.' });
  } else if (disp && tot > disp * 0.95) {
    al.push({ t:'', ic:'▲', txt:'Restam <b>' + brl(disp - tot) + '</b> de massa salarial.' });
  }
  if (lim && nE > lim) {
    al.push({ t:'erro', ic:'⬤', txt:'<b>' + nE + '</b> estrangeiros — ' + (nE - lim) + ' acima do limite de ' + lim + '.' });
  }
  const nAtl = jg.length;
  if (nAtl && (nAtl < 26 || nAtl > 30)) {
    al.push({ t:'', ic:'#', txt:'Elenco com <b>' + nAtl + '</b> atletas (alvo: 26 a 30).' });
  }
  const vazias = POSICOES.filter(p => (estado.elenco[p.c] || []).length === 0);
  if (vazias.length) al.push({ t:'', ic:'○', txt:'Sem ninguém em: <b>' + vazias.map(p => p.c).join(', ') + '</b>' });
  const faltando = POSICOES.filter(p => (estado.elenco[p.c] || []).length > 0 && (estado.elenco[p.c] || []).length < metaPos(p.c));
  if (faltando.length) al.push({ t:'', ic:'↑', txt:'Vagas em aberto: <b>' + faltando.map(p => p.c).join(', ') + '</b>' });
  const semSal = jg.filter(j => !j.salario);
  if (semSal.length) al.push({ t:'', ic:'$', txt:'<b>' + semSal.length + '</b> atleta(s) sem salário definido.' });
  const semTit = POSICOES.filter(p => (estado.elenco[p.c] || []).length > 0 && !(estado.elenco[p.c] || []).some(j => j.titular));
  if (semTit.length) al.push({ t:'', ic:'★', txt:'Sem titular marcado: <b>' + semTit.map(p => p.c).join(', ') + '</b>' });
  if (!al.length) al.push({ t:'ok', ic:'✓', txt:'Elenco completo e dentro do custo máximo.' });

  $('#alertas').innerHTML = al.map(a =>
    '<div class="alerta ' + a.t + '"><span class="ic">' + a.ic + '</span><span>' + a.txt + '</span></div>').join('');

  /* ---- maiores salarios ---- */
  const top = jg.filter(j => j.salario).sort((a, b) => b.salario - a.salario).slice(0, 8);
  $('#topSal').innerHTML = top.length ? top.map(j =>
    '<div class="top-sal jog-mv" data-pos="' + j.pos + '" data-uid="' + j.uid + '"' +
    ' title="' + esc(j.nome + ' · ' + nomePos(j.pos) + ' — clique para mover de posição') + '">' +
    '<span class="pos-tag">' + j.pos + '</span>' +
    (j.estrangeiro ? '<span class="selo-ex">' + esc(sigla(j.nac)) + '</span>' : '') +
    '<span class="nm">' + esc(j.nome) + '</span>' +
    '<span class="vl">' + brl(j.salario, true) + '</span></div>').join('')
    : '<div style="font-size:11px;color:var(--tinta3)">Nenhum salário lançado ainda.</div>';

  /* ---- resumo ---- */
  const comIdade = jg.filter(j => j.idade);
  const idadeMed = comIdade.length ? comIdade.reduce((s, j) => s + Number(j.idade), 0) / comIdade.length : 0;
  const titulares = jg.filter(j => j.titular);
  const folhaTit = titulares.reduce((s, j) => s + (j.salario || 0), 0);
  const porStatus = STATUS.map(s => ({ s, n: jg.filter(j => (j.status || 'alvo') === s).length })).filter(x => x.n);
  const maior = jg.length ? Math.max(...jg.map(j => j.salario || 0)) : 0;
  const vagas = POSICOES.reduce((s, p) => s + metaPos(p.c), 0);

  $('#resumo').innerHTML =
    linhaKpi('Atletas / vagas', jg.length + ' / ' + vagas) +
    linhaKpi('Idade média', idadeMed ? idadeMed.toFixed(1).replace('.', ',') + ' anos' : '—') +
    linhaKpi('Folha dos 11 titulares', brl(folhaTit)) +
    linhaKpi('Custo dos titulares', brl(folhaTit * (estado.fator || 1))) +
    linhaKpi('Titulares definidos', titulares.length + '/11') +
    linhaKpi('Maior salário', brl(maior)) +
    linhaKpi('Peso do maior salário', tot ? (maior / tot * 100).toFixed(1).replace('.', ',') + '%' : '—') +
    linhaKpi('Custo anual (13 meses)', brl(custoTotal() * 13)) +
    porStatus.map(x => linhaKpi(STATUS_ROT[x.s], x.n)).join('');
}
function linhaKpi(r, v) {
  return '<div class="linha-kpi"><span>' + r + '</span><span class="v">' + v + '</span></div>';
}

function render() {
  /* guarda a rolagem: sem isso a tela pula toda vez que um card muda de tamanho */
  const fichaDe = fichaAtual && !$('#ficha').classList.contains('oculta') ? fichaAtual.id : null;
  const area = $('.campo-area');
  const top = area ? area.scrollTop : 0, left = area ? area.scrollLeft : 0;
  renderCampo(); renderOrc(); renderPainel();
  if (fichaDe != null) marcarFichaAberta(fichaDe);
  if (area) { area.scrollTop = top; area.scrollLeft = left; }
}

/* ---------------- modal da comissao tecnica ---------------- */
function abrirCT() {
  if (!ctItens().length) {
    estado.ct.itens = CT_PADRAO.map(([cargo, salario]) => ({ uid: uid(), cargo, salario }));
  }
  $('#ctDetalhar').checked = !!estado.ct.detalhar;
  $('#ctEncargos').checked = !!estado.ct.encargos;
  renderCT();
  $('#modalCT').classList.add('aberto');
}

function renderCT() {
  const det = !!estado.ct.detalhar;
  $('#ctLista').innerHTML = ctItens().map(i =>
    '<div class="ct-item" data-uid="' + i.uid + '">' +
      '<input class="ct-cargo" value="' + esc(i.cargo) + '" placeholder="cargo">' +
      '<input class="ct-sal" value="' + milhar(i.salario) + '" inputmode="numeric">' +
      '<button class="ct-rm" title="Remover">✕</button>' +
    '</div>').join('');

  $$('#ctLista .ct-item').forEach(el => {
    const it = ctItens().find(x => x.uid === el.dataset.uid);
    const cargo = el.querySelector('.ct-cargo'), sal = el.querySelector('.ct-sal');
    cargo.onchange = () => { it.cargo = cargo.value; salvarLocal(); };
    const aplicar = () => {
      const v = paraNumero(sal.value);
      if (v === it.salario) { sal.value = milhar(v); return; }
      it.salario = v; aplicarCT(); salvarLocal(); renderCT(); renderOrc(); renderPainel();
    };
    sal.onfocus = () => sal.select();
    sal.onblur = aplicar; sal.onchange = aplicar;
    sal.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); aplicar(); } };
    el.querySelector('.ct-rm').onclick = () => {
      estado.ct.itens = ctItens().filter(x => x.uid !== it.uid);
      aplicarCT(); salvarLocal(); renderCT(); renderOrc(); renderPainel();
    };
  });

  const sal = ctSalarios(), custo = ctCusto();
  $('#ctResumo').innerHTML =
    '<div class="ct-linha"><span>' + ctItens().length + ' profissionais · salários</span>' +
      '<b>' + brl(sal) + '</b></div>' +
    (estado.ct.encargos
      ? '<div class="ct-linha"><span>encargos ×' + fmtFator(estado.fator) + '</span>' +
        '<b>' + brl(custo - sal) + '</b></div>' : '') +
    '<div class="ct-linha total"><span>custo mensal da comissão</span><b>' + brl(custo) + '</b></div>' +
    (det ? '<div class="ct-obs">Este valor está sendo usado no custo total. Sobra para os jogadores: <b>' +
        brl(dispSalarios()) + '</b> de massa salarial.</div>'
         : '<div class="ct-obs">Ligue "montar cargo a cargo" para usar este total no lugar do valor digitado (' +
        brl(estado.comissao) + ').</div>');
}

/* ---------------- busca na base ---------------- */
function abrirBusca(cod) {
  renderTabela.ver = null;   /* 09/11: linhas guardadas valem só dentro da mesma abertura da janela */
  posAtual = cod;
  const p = POSICOES.find(x => x.c === cod);
  $('#mbTitulo').textContent = 'Escolher jogador · ' + p.nome;
  $('#mbSub').textContent = '(' + (estado.elenco[cod] || []).length + ' de ' + metaPos(cod) + ' vagas preenchidas)';
  $('#fPos').value = cod;
  $('#fTexto').value = '';   /* a busca abre limpa: o nome digitado na vaga anterior não fica guardado */
  $('#modalBusca').classList.add('aberto');
  renderTabela();
  setTimeout(() => $('#fTexto').focus(), 60);
}

function ligasDoGrupo() {
  if (filtroGrupo === 'todas') return null;
  return new Set(GRUPOS_LIGA[filtroGrupo] || []);
}

function filtrar() {
  const txt = fsNorm($('#fTexto').value.trim());   /* sem acento: 'andre' acha 'André' */
  const pos = $('#fPos').value;
  const idMin = parseFloat($('#fIdadeMin').value) || 0;
  const idMax = parseFloat($('#fIdadeMax').value) || 99;
  const ovMin = parseFloat($('#fOvMin').value) || 0;
  const minMin = parseFloat($('#fMinMin').value) || 0;
  const ctAte = $('#fContrato').value;   /* formato AAAA-MM */
  const nacao = $('#fNacao').value;
  const ligaUnica = $('#fLiga').value;
  const ligas = ligaUnica ? null : ligasDoGrupo();
  const fTipo = ($('#fTipo') || {}).value || '', fAer = ($('#fAereo') || {}).value || '', fCob = ($('#fCobrador') || {}).value || '';
  const fSelo = ($('#fSelo') || {}).value || '';
  const comSinal = fTipo || fAer || fCob || fSelo;

  return BASE.filter(j => {
    if (pos && j.p !== pos) return false;
    if (j.manual) { /* jogador cadastrado à mão: aparece em qualquer grupo de ligas */ }
    else if (ligaUnica) { if (j.l !== ligaUnica) return false; }
    else if (ligas && !ligas.has(j.l)) return false;
    if (nacao && !passaNacao(j, nacao)) return false;
    if (txt && !((j._fsN != null ? j._fsN : (j._fsN = fsNorm(j.n) + '\u0001' + fsNorm(j.t))).includes(txt))) return false;
    if (!passaIdade(j.id_, idMin, idMax)) return false;
    if (ovMin && (Number(j.ov) || 0) < ovMin) return false;
    if (minMin && (Number(j.min) || 0) < minMin) return false;
    if (ctAte) {
      if (!j.ct || j.ct.slice(0, 7) > ctAte) return false;
    }
    if (comSinal) {
      let jr = j; try { const od = objDoRaio(primaryKey(j), null, j); jr = comPosCampo(od.obj || fsJogadorPk(od.pk) || j) || j; } catch (e) { jr = registroComDados(j); }
      const s = sinaisDe(jr);
      if (fTipo === 'Ap') { if (!s.mais) return false; }
      else if (fTipo && s.letra !== fTipo) return false;
      if (fSelo === 'top') { let h = ''; try { h = window.subidaSelo ? window.subidaSelo(jr) || '' : ''; } catch (e) {} if (!/sb-top/.test(h)) return false; }   /* 28/11: só a seta azul (80%+) */
      else if (fSelo) { const c = seloClasse(jr); if (fSelo === 'va' ? !(c === 'v' || c === 'a') : c !== fSelo) return false; }
      if (fAer === 'def' && !s.def) return false;
      if (fAer === 'fin' && !s.aer) return false;
      if (fAer === 'ambos' && !(s.def && s.aer)) return false;
      if (fCob && !s.cob) return false;
    }
    return true;
  });
}

/* Faixa de idade da janela de busca. Quem NAO tem idade (vazio ou 0) passa em qualquer
   faixa: a idade do Wyscout falha, e sumir com o jogador por falta do dado seria pior.
   min/max vazios (null, '', 0, NaN) valem 0 e 99, como nos campos da janela. */
function passaIdade(idade, min, max) {
  const id = Number(idade) || 0;
  if (!id) return true;
  const lo = Number(min) || 0;
  const hi = Number(max) || 99;
  return !(id < lo || id > hi);
}

const PAISES_SUL = new Set(['Brazil','Argentina','Uruguay','Paraguay','Chile','Bolivia',
  'Peru','Ecuador','Colombia','Venezuela','Guyana','Suriname','French Guiana']);
function ehSulAmericano(j) {
  const nac = (j.nac || '').trim();
  if (PAISES_SUL.has(nac)) return true;
  return (j.psp || '').split(',').some(p => PAISES_SUL.has(p.trim()));
}
function passaNacao(j, modo) {
  const ex = ehEstrangeiroBase(j);
  if (modo === 'br') return !ex;
  if (modo === 'ex') return ex;
  if (modo === 'sul') return ehSulAmericano(j);
  if (modo === 'sulex') return ex && ehSulAmericano(j);
  return true;
}

/* As colunas da busca ficam num lugar so: cabecalho, larguras e celulas saem daqui.
   Antes o <thead> vivia no HTML e as <td> no JS, e bastava uma coluna nova para
   tudo desalinhar. */
const COLUNAS = [
  { c: 'n',   r: 'Jogador',  w: 23,  cel: j => raioIcone(primaryKey(j), null, j) + '<b>' + esc(j.n) + '</b>' +
      (ehEstrangeiroBase(j) ? ' <span class="selo-ex">' + esc(sigla(j.nac)) + '</span>' : '') +
      (j.rk_ok ? '' : ' <span class="sem-ind" title="sem indicadores: minutagem baixa">·</span>') +
      ' <button class="ver-ficha" title="Ver o detalhe do jogador">+</button>' },
  { c: 't',   r: 'Clube',    w: 14,  cel: j => esc(j.t) },
  { c: 'l',   r: 'Liga',     w: 11,  cel: j => '<span class="fraco">' + esc(j.l) + '</span>' },
  { c: 'p',   r: 'Pos.',     w: 5,   cel: j => sig(j.p), tit: j => 'Wyscout: ' + (j.pw || '—') },
  { c: 'id_', r: 'Idade',    w: 5.5, num: 1, cel: j => j.id_ ?? '—' },
  { c: 'ov',  r: 'Overall',  w: 7.5, num: 1, cel: j => {
      const cl = !j.ov ? 'x' : j.ov >= 65 ? 'a' : j.ov >= 55 ? 'b' : j.ov >= 45 ? 'c' : 'd';
      return '<span class="ov ' + cl + '">' + (j.ov ?? '—') + '</span>'; } },
  { c: 'sal', r: 'Salário',  w: 8.5, num: 1, cel: j => {
      const f = faixaSalarioTR(j);
      return f ? brl(f.min, true) : '<span class="fraco">—</span>'; },
    tit: j => { const f = faixaSalarioTR(j);
      return f ? 'TransferRoom: ' + f.txt + '/ano · ' + brl(f.min) + ' a ' + brl(f.max) + ' por mês'
               : 'sem estimativa de salário'; } },
  { c: 'ofe', r: 'Of.',      w: 5,   num: 1, cel: j => '<span class="fraco">' + (j.ofe ?? '—') + '</span>' },
  { c: 'def', r: 'Def.',     w: 5,   num: 1, cel: j => '<span class="fraco">' + (j.def ?? '—') + '</span>' },
  { c: 'fis', r: 'Fís.',     w: 5,   num: 1, cel: j => '<span class="fraco">' + (j.fis ?? '—') + '</span>' },
  { c: 'min', r: 'Min.',     w: 5.5, num: 1, cel: j => '<span class="fraco">' + (j.min ? milhar(j.min) : '—') + '</span>' },
  { c: 'ct',  r: 'Contrato', w: 10,  cel: j => (j.ct ? (j.ct.slice(0, 7) <= FS_LIVRE_ATE ? '<span class="ct-livre-t">' + mesAno(j.ct) + '</span>' : mesAno(j.ct)) : '<span class="fraco">—</span>'),
    tit: j => j.ct ? 'até ' + j.ct + (j.ctc ? ' · ' + j.ctc : '') : 'contrato não informado' },
];

function renderCabecalho() {
  const th = $('#thead');
  if (!th || th.dataset.pronto) return;
  th.innerHTML = '<tr>' + COLUNAS.map(col =>
    '<th data-ord="' + col.c + '"' + (col.num ? ' class="num-c"' : '') +
    ' style="width:' + col.w + '%">' + col.r + '</th>').join('') + '</tr>';
  th.dataset.pronto = '1';
  th.querySelectorAll('th').forEach(el => {
    el.onclick = () => {
      const c = el.dataset.ord;
      if (ordem.campo === c) ordem.desc = !ordem.desc;
      else { ordem.campo = c; ordem.desc = !['n', 't', 'l', 'ct', 'p'].includes(c); }
      th.querySelectorAll('.set').forEach(x => x.remove());
      el.insertAdjacentHTML('beforeend', '<span class="set">' + (ordem.desc ? '▼' : '▲') + '</span>');
      renderTabela();
    };
  });
}

function renderTabela() {
  resultado = filtrar();
  const camp = ordem.campo, desc = ordem.desc;
  const valorOrd = (j, c) => {
    if (c !== 'sal') return j[c];
    const f = faixaSalarioTR(j);
    return f ? f.min : null;
  };
  resultado.sort((a, b) => {
    let x = valorOrd(a, camp), y = valorOrd(b, camp);
    if (typeof x === 'string' || typeof y === 'string') {
      x = String(x || ''); y = String(y || '');
      return desc ? y.localeCompare(x) : x.localeCompare(y);
    }
    x = Number(x) || 0; y = Number(y) || 0;
    return desc ? y - x : x - y;
  });

  const LIM = Infinity;   /* 07/11: mostra todos (pedido do Henrique); as linhas já entram em lotes, sem travar */
  const jaNaPos = new Set((estado.elenco[posAtual] || []).map(j => j.jid).filter(v => v != null));
  const linhas = resultado.slice(0, LIM);

  renderCabecalho();
  /* 19/10 ("tá demorando demais"): o ícone de raio de cada linha calcula a letra e a seta do jogador (~2 ms cada na
     primeira vez) — 400 linhas davam 1 a 4 s com a janela travada. Agora as 60 primeiras saem na hora e o resto entra
     em lotes, sem travar; os cliques vão por delegação no tbody (vale para as linhas que chegam depois). */
  /* 07/11: sem indicador na base e sem dado colado → botão ↻ que puxa Wyscout + SkillCorner (busca automática) e salva para todos */
  const semDado = j => { if (j.rk_ok) return false; try { const pk = primaryKey(j); return !(typeof dadosColados === 'function' && dadosColados(pk, null)); } catch (e) { return true; } };
  const btPuxar = j => (typeof window.buscaAutoAbrir === 'function' && semDado(j)) ? ' <button class="bt mini bt-puxar" type="button" title="Sem dados na base: puxar do Wyscout e do SkillCorner (você confere e salva; fica para todos)">↻ puxar</button>' : '';
  const linhaHtml = j => '<tr data-id="' + j.id + '"' + (jaNaPos.has(j.id) ? ' class="ja"' : '') + '>' +
    COLUNAS.map((col, i) => '<td' + (col.num ? ' class="num-c"' : '') +
      (col.tit ? ' title="' + esc(col.tit(j)) + '"' : '') + '>' + col.cel(j) + (i === 0 ? btPuxar(j) : '') + '</td>').join('') + '</tr>';
  /* 09/11 (Henrique: "a pesquisa está muito lenta"): com "Todas as ligas" e o nome vazio, a lista de extremos tinha 2.984
     linhas e TODAS eram desenhadas em segundo plano — ~4,7 s de tela travada em blocos, bem na hora de digitar. Agora só sai
     o que está na tela (80 linhas) e o resto entra quando a rolagem chega perto do fim (todos continuam acessíveis). A linha
     pronta fica guardada enquanto os dados e a posição não mudam, e quem já foi desenhado não é recalculado. */
  const ver = (window.DADOS_VER || 0) + '|' + posAtual;
  if (renderTabela.ver !== ver) { renderTabela.ver = ver; renderTabela.memo = new Map(); }
  const memo = renderTabela.memo;
  const linhaMemo = j => { const k = j.id + (jaNaPos.has(j.id) ? '|j' : ''); let h = memo.get(k); if (h == null) { h = linhaHtml(j); memo.set(k, h); } return h; };
  const tb = $('#tbody'), lote = ++renderTabela.lote, PRIM = 80, PASSO = 120;
  if (renderTabela.obs) { renderTabela.obs.disconnect(); renderTabela.obs = null; }
  let feito = Math.min(PRIM, linhas.length);
  tb.innerHTML = linhas.slice(0, feito).map(linhaMemo).join('') + (feito < linhas.length ? '<tr class="mb-mais"><td colspan="' + COLUNAS.length + '" style="text-align:center;opacity:.6;padding:10px">carregando mais…</td></tr>' : '');
  const sent = tb.querySelector('tr.mb-mais');
  if (sent && 'IntersectionObserver' in window) {
    const obs = new IntersectionObserver(es => {
      if (lote !== renderTabela.lote) { obs.disconnect(); return; }
      if (!es.some(e => e.isIntersecting)) return;
      const fim = Math.min(feito + PASSO, linhas.length);
      sent.insertAdjacentHTML('beforebegin', linhas.slice(feito, fim).map(linhaMemo).join(''));
      feito = fim;
      if (feito >= linhas.length) { obs.disconnect(); sent.remove(); }
    }, { rootMargin: '600px 0px' });
    obs.observe(sent); renderTabela.obs = obs;
  } else if (sent) {
    sent.remove(); tb.insertAdjacentHTML('beforeend', linhas.slice(feito).map(linhaMemo).join(''));
  }
  if (!tb.dataset.deleg) {
    tb.dataset.deleg = '1';
    tb.addEventListener('click', e => {
      const tr = e.target.closest('tr[data-id]'); if (!tr) return;
      if (e.target.closest('.ver-ficha')) { e.stopPropagation(); alternarDetalhe(tr, idDeLinha(tr.dataset.id)); return; }
      if (e.target.closest('.bt-puxar')) { e.stopPropagation(); const jj = acharNaBase(idDeLinha(tr.dataset.id)); if (jj && window.buscaAutoAbrir) window.buscaAutoAbrir(jj); return; }
      if (e.target.closest('tr.detalhe')) return;
      adicionarDaBase(idDeLinha(tr.dataset.id));
    });
  }

  $('#semResultado').style.display = linhas.length ? 'none' : 'block';
  const nEx = resultado.filter(ehEstrangeiroBase).length;
  $('#mbContagem').innerHTML = '<b>' + milhar(resultado.length) + '</b> jogadores' +
    (nEx ? ' · <b>' + nEx + '</b> estrangeiros' : '') +
    (resultado.length > LIM ? ' · exibindo os ' + LIM + ' primeiros' : '') +
    ' · clique para adicionar em <b>' + sig(posAtual) + '</b>';

}
renderTabela.lote = 0;

/* ---------------- duplicatas conferidas na base ----------------
   A Série B de dados/jogadores.json tem 12 pares de mesmo nome e mesma idade. Conferidos um a um
   contra fonte externa em 20/09/2026, OITO são a mesma pessoa — transferência gravada duas vezes,
   e a assinatura é posição igual ou vizinha com a MESMA data de fim de contrato. Os outros quatro
   (Caio, Pablo, Gabriel, João Vitor) são pessoas diferentes de verdade, com o registro na CBF a
   provar, e por isso NÃO entram aqui: marcá-los seria o erro oposto.

   O app MARCA e não funde. Fundir junta dois atletas reais sem que ninguém perceba; marcar põe a
   decisão na tela, que é onde ela pode ser tomada de olho. O detalhe caso a caso está na seção de
   armadilhas do _fonte/CONTEXTO.md. */
const DUPLICATAS = new Set([
  'guilherme mariano|26', 'pablo roberto|26', 'moraes|28', 'lucas mineiro|30',
  'derek|28', 'allanzinho|26', 'marco antonio|26', 'gege|32',
]);
function chaveDuplicata(j) { return norma(j && (j.n || j.nome)) + '|' + (j && (j.id_ != null ? j.id_ : j.idade)); }
function ehDuplicata(j) { return DUPLICATAS.has(chaveDuplicata(j)); }

function adicionarDaBase(id) {
  const j = BASE.find(x => x.id === id);
  if (!j) return;
  const lista = estado.elenco[posAtual];
  if (lista.some(x => x.jid === id)) { toast('Esse jogador já está em ' + sig(posAtual), 'ruim'); return; }
  /* O mesmo jogador aparece duas vezes na base, em dois clubes. Sem este aviso ele entra duas
     vezes no elenco, com dois salários e ocupando duas vagas, e nada na tela denuncia. */
  if (ehDuplicata(j)) {
    const gemeo = todosJogadores().find(x => x.jid !== id && chaveDuplicata(x) === chaveDuplicata(j));
    if (gemeo && !confirm('"' + j.n + '" já está no elenco, por ' + (gemeo.clube || 'outro clube') +
        '.\n\nA base guarda este jogador duas vezes, em dois clubes — é o mesmo atleta, ' +
        'conferido em 20/09. Adicionar assim conta dois salários e duas vagas.\n\nAdicionar mesmo assim?')) {
      return;
    }
  }
  /* Sem salario sugerido: o jogador entra com 0 (ambar) e o usuario define. A faixa
     do TransferRoom continua visivel na ficha e na aba Fim de contrato, so nao
     preenche o card — foi pedido explicito. */
  lista.push({
    uid: uid(), jid: j.id, pk: primaryKey(j), nome: j.n, nomeCompleto: j.nc || '',
    clube: j.t, liga: j.l, idade: j.id_,
    ov: j.ov, contrato: j.ct, posOrig: j.p,
    salario: 0,
    sugerido: 0,
    nac: j.nac || '', psp: j.psp || '', estrangeiro: ehEstrangeiroBase(j),
    status: 'alvo', titular: lista.length === 0,
    /* cadastrado à mão: o card continua editável e os dados colados seguem no registro geral */
    ...(j.manual ? { manual: 1, muid: j.muid, salario: 0 } : {}),
  });
  salvarLocal(); render();
  $('#mbSub').textContent = '(' + lista.length + ' de ' + metaPos(posAtual) + ' vagas preenchidas)';
  renderTabela();
  toast(j.n + ' adicionado em ' + sig(posAtual) + ' — defina o salário', 'bom');
}

/* ---------------- cenarios ---------------- */
function salvarLocal() {
  try { localStorage.setItem(CHAVE_LOCAL, JSON.stringify(estado)); } catch (e) {}
}
function migrar() {
  if ((estado.v || 1) < 2) { estado.orientacao = 'horizontal'; }
  if ((estado.v || 1) < 3) { estado.denso = true; estado.ajustar = true; }
  /* o limite de estrangeiros nasceu 5 e passou a 9: corrige quem ficou com o antigo */
  if ((estado.v || 1) < 4 && estado.limiteEstrangeiros === 5) estado.limiteEstrangeiros = 9;
  if ((estado.v || 1) < 4) estado.ajustar = true;
  /* Main passou a SER o titular. Quem já era titular antes disso tem a estrela mas
     nenhum nível gravado — a tela mostraria estrela de Main com o Status em branco, que
     é a contradição que a unificação veio evitar. Marca os existentes como Main. */
  if ((estado.v || 1) < 5) {
    POSICOES.forEach(p => (estado.elenco[p.c] || []).forEach(j => {
      if (!j.titular) return;
      const ch = empChave(j);
      if (!empDados(ch).status) empGravar(ch).status = 'Main';
    }));
  }
  if ((estado.v || 1) < 6) { orcAtualizar(estado); aplicarCT(); }
  estado.v = VERSAO;
}

/* Os jogadores gravados antes da base ampliada guardaram so o id, que mudou.
   Reancora cada um pela primary_key assim que a base carrega. */
/* Religa cada card do elenco ao registro da base. O `id` muda a cada regeração; a
   `pk` ("Nome - Time - Liga") sobrevive, mas tambem quebra quando o jogador troca de
   clube e a base e refeita.

   Quem perdeu a ancora e reavaliado A CADA carregamento. Antes havia um
   `if (j.jid == null) return;` logo na entrada: bastava uma regeração em que o
   casamento falhasse para o jogador ficar sem `jid` PARA SEMPRE — sem o "+" da ficha,
   sem historico, sem fisico, mesmo depois de a base voltar a te-lo. Foi o que
   aconteceu com o Maurício e o Maykon. So os cards criados a mão (`manual`) ficam
   de fora, porque esses nunca tiveram registro na base. */
function reancorar() {
  let ajustados = 0, perdidos = 0, recuperados = 0;
  const chave = t => norma(t);
  /* nome normalizado -> registros, para o ultimo recurso */
  const porNome = {};
  BASE.forEach(x => { (porNome[chave(x.n)] = porNome[chave(x.n)] || []).push(x); });

  POSICOES.forEach(p => (estado.elenco[p.c] || []).forEach(j => {
    if (j.manual) return;
    const tinha = j.jid != null;
    /* pk ainda existe: o jogador e o mesmo, mas o `id` pode ter mudado na regeracao da base
       (23/09: os ids do Cenario 1 apontavam para outros atletas — o valor de mercado lido
       por id vinha do jogador errado). Atualiza o id pela pk. */
    if (j.pk) {
      const pelaPk = BASE.find(x => primaryKey(x) === j.pk);
      if (pelaPk) { if (j.jid !== pelaPk.id) { j.jid = pelaPk.id; ajustados++; } return; }
    }

    const mesmos = porNome[chave(j.nome)] || [];
    const achado =
      mesmos.find(x => chave(x.t) === chave(j.clube)) ||
      mesmos.find(x => x.p === (j.posOrig || p.c)) ||
      (mesmos.length === 1 ? mesmos[0] : null);

    if (achado) {
      j.jid = achado.id;
      j.pk = primaryKey(achado);
      if (tinha) ajustados++; else recuperados++;
    } else if (tinha) {
      j.jid = null; j.pk = null; perdidos++;
    }
  }));
  if (ajustados || perdidos || recuperados) {
    salvarLocal(); render();
    console.log('reancorados:', ajustados, '| recuperados:', recuperados,
                '| sem correspondência:', perdidos);
  }
}

function carregarLocal() {
  try {
    const s = localStorage.getItem(CHAVE_LOCAL);
    if (s) {
      estado = Object.assign(novoEstado(), JSON.parse(s));
      POSICOES.forEach(p => { if (!Array.isArray(estado.elenco[p.c])) estado.elenco[p.c] = []; });
    }
  } catch (e) {}
  migrar();
}

/* Sem servidor, esconde o que dependia dele e avisa — melhor do que o usuario
   descobrir que clicou em Salvar e nada foi guardado. */
function prepararEstatico() {
  /* So o EXCEL sai de cena agora: e o servidor que monta o xlsx (openpyxl). O comparativo
     voltou, porque a conta dele e pura e os grupos ja estao no navegador — ver
     `comparativoLocal()`. Salvar, trocar, renomear e excluir tambem funcionam aqui.

     ATENCAO ao mexer nesta lista: ela esconde por ID, e ID errado nao da erro nenhum.
     Aqui havia '#btComparativo', que NUNCA existiu — o botao real e '#btComparar', e
     mora dentro do menu Grupo. Resultado: durante todo o tempo em que o comparativo
     "estava fora" do site, o botao continuou la, visivel e clicavel, so que buscando um
     `api/comparativo` que no Pages e 404 — clicar nao fazia absolutamente nada, sem aviso.
     Se acrescentar um seletor aqui, confira que ele casa com algo. */
  ['#btExcel'].forEach(sel => { const e = $(sel); if (e) e.style.display = 'none'; });
  const info = $('#abasInfo');
  if (info) info.insertAdjacentHTML('beforebegin',
    '<span class="fb-conta" id="fbConta"></span>' +
    '<span class="aviso-estatico" id="avisoEstatico"></span>');
  fbBotao();
}

/* O botao e o aviso dizem a MESMA coisa por caminhos diferentes: onde o Salvar vai
   parar. Foi justamente isso que faltou — o usuario salvou na web esperando que todos
   vissem, e o texto de antes ("salva no seu navegador") estava no balao, escondido.
   Agora o estado fica na barra, escrito, sem precisar passar o mouse. */
function fbBotao() {
  const el = $('#fbConta'), av = $('#avisoEstatico');
  /* 22/11: faixa no topo, larga e verde, enquanto a pessoa não entrou — o botão da barra ficava fora da tela
     em computador com a janela estreita e o Danilo não achava onde entrar */
  let fx = document.getElementById('fbFaixa');
  if (!fx && document.body) {
    fx = document.createElement('div'); fx.id = 'fbFaixa'; fx.className = 'fb-faixa';
    fx.innerHTML = '<span>Para ver e salvar os cenários compartilhados, entre com a sua conta Google.</span>' +
      '<button type="button" class="fb-faixa-bt">Entrar com Google</button>';
    fx.querySelector('button').onclick = () => fbEntrar();
    document.body.insertBefore(fx, document.body.firstChild);
  }
  if (fx) fx.style.display = (FB.pronto && !FB.usuario) ? '' : 'none';
  if (!el) return;
  const base = 'Esta é a versão publicada. A exportação em Excel sai de cena (é o servidor ' +
               'que monta o arquivo); PNG, PDF e o comparativo entre grupos continuam.';
  if (FB.usuario) {
    const email = FB.usuario.email || 'você';
    /* SEM ACESSO e "salvando para todos" nao podem aparecer juntos — apareceram, numa
       tela real, e as duas frases se contradizem: entrou, mas o e-mail nao esta nas
       regras, entao nada vai para a nuvem. Dizer que esta salvando para todos nesse
       estado e prometer o que nao acontece, e o pior tipo de erro de interface: o
       usuario so descobre quando o outro nao ve o grupo. */
    const semAcesso = !!FB.erro;
    el.innerHTML = '<b class="fb-on' + (semAcesso ? ' bloq' : '') + '" title="' + esc(email) +
      (semAcesso ? ' — entrou, mas este e-mail não está liberado nas regras do Firestore'
                 : ' — o que você salvar fica visível para todos') + '">✓ ' + esc(email) + '</b>' +
      '<button class="fb-bt" id="fbSair">sair</button>';
    $('#fbSair').onclick = fbSair;
    if (av) {
      av.textContent = semAcesso ? 'sem acesso — salva só neste navegador' : 'salvando para todos';
      av.title = semAcesso
        ? 'Seu e-mail não está na lista das regras do Firestore, então os grupos ' +
          'compartilhados não carregam e o Salvar fica só neste navegador. ' + base
        : base;
    }
  } else if (FB.pronto) {
    el.innerHTML = '<button class="fb-bt entrar" id="fbEntrar" title="Entrar com o Google. ' +
      'Sem entrar, o que você salvar fica só neste navegador; entrando, fica visível para ' +
      'todos que têm acesso.">Entrar para compartilhar</button>';
    $('#fbEntrar').onclick = fbEntrar;
    if (av) { av.textContent = 'salva só neste navegador'; av.title = base; }
  } else {
    /* nuvem desligada (config vazia) ou biblioteca fora do ar: e o site de sempre, e o
       aviso tem de continuar dizendo a verdade antiga, nao prometer compartilhamento */
    el.innerHTML = FB.erro
      ? '<b class="fb-off" title="' + esc(FB.erro) + '">nuvem fora do ar</b>' : '';
    if (av) { av.textContent = 'salva só neste navegador'; av.title = base; }
  }
  if (FB.erro && FB.usuario) {
    el.insertAdjacentHTML('beforeend',
      '<b class="fb-off" title="' + esc(FB.erro) +
      ' — peça para incluírem seu e-mail nas regras do Firestore">⚠ sem acesso</b>');
  }
}

/* ---------------- cenarios sem servidor ----------------
   No site publicado nao ha api/cenarios. Dois lugares fazem o papel dela:
     - dados/cenarios_publicados.json: os grupos gravados no app na hora de publicar. Sao
       so LEITURA — modelos de partida, iguais para todo mundo que abre o site.
     - localStorage (CHAVE_CEN_LOCAL): o que a pessoa salva no navegador dela. Vence o
       publicado quando tem o mesmo id (editou um modelo e salvou por cima).
   Quem chama listar/salvar/abrir/excluir nao precisa saber qual dos dois respondeu. */
const CHAVE_CEN_LOCAL = 'sc2027_cenarios';
let CEN_PUBLICADOS = null;

/* ---------------- terceiro backend: a NUVEM (Firestore) ----------------
   O localStorage resolve "guardar", nao resolve "compartilhar": o que a pessoa salva no
   site fica no aparelho dela e mais ninguem ve. Para um grupo salvo na web valer para
   TODOS e preciso um lugar fora do navegador, e o GitHub Pages nao tem servidor. O
   Firestore entra exatamente nesse buraco — o navegador fala direto com ele.

   Projeto PROPRIO do Santa Cruz, separado do `ranking-botafogo`: sao clubes diferentes,
   e o do Botafogo grava sem login nenhum (regras abertas), o que aqui seria inaceitavel.
   O motivo do login nao e cerimonia: este site e PUBLICO e os grupos carregam a folha
   salarial. Sem login, quem achasse o endereco leria os salarios e reescreveria o
   planejamento. Quem autoriza sao as regras do servidor (`firestore.rules`), nunca o
   codigo daqui — a config e publica por desenho e so identifica o projeto.

   Quatro estados, e a tela diz em qual esta:
     - sem config preenchida -> a nuvem nem carrega; o site e o de hoje;
     - com config, sem SDK ou sem rede -> idem, e o botao avisa;
     - com SDK e sem login -> navegador + publicados, com o botao "Entrar";
     - com login -> aparece o bloco "Compartilhados", e Salvar grava la. */
const FB_COLECAO = 'cenarios';
let FB = { cfg: null, pronto: false, db: null, auth: null, usuario: null, erro: '' };

async function fbConfig() {
  if (FB.cfg !== null) return FB.cfg;
  try {
    const v = window.__verDados ? '?v=' + window.__verDados : '';
    const r = await fetch('dados/firebase.json' + v);
    const c = r.ok ? await r.json() : null;
    /* `projectId` vazio = nuvem desligada de proposito. E o estado em que o arquivo
       nasce, para o site nunca depender de algo que ainda nao existe. */
    FB.cfg = (c && c.projectId) ? c : false;
  } catch (e) { FB.cfg = false; }
  return FB.cfg;
}

async function fbIniciar() {
  if (!ESTATICO || FB.pronto) return false;
  const cfg = await fbConfig();
  if (!cfg) return false;
  if (typeof firebase === 'undefined' || !firebase.initializeApp) {
    FB.erro = 'a biblioteca do Firebase não carregou';
    return false;
  }
  try {
    if (!firebase.apps || !firebase.apps.length) firebase.initializeApp(cfg);
    FB.db = firebase.firestore();
    FB.auth = firebase.auth();
    FB.pronto = true;
    /* dispara tambem na volta de um login antigo: e o que faz a pessoa continuar
       logada ao reabrir o site, sem precisar clicar em Entrar de novo */
    /* volta do login por redirecionamento (celular): mostra o erro, se houver */
    FB.auth.getRedirectResult().catch(e => toast('Não deu para entrar: ' + ((e && e.code) === 'auth/unauthorized-domain'
      ? 'falta autorizar ' + location.hostname + ' no Firebase' : ((e && e.message) || e)), 'ruim'));
    FB.auth.onAuthStateChanged(u => {
      FB.usuario = u || null;
      FB.erro = '';
      fbBotao();
      listarCenarios();
      manuaisCarregar();
      if (u) nuvemConferirAberto();
      if (u) abrirGrupoPadrao();
    });
    return true;
  } catch (e) { FB.erro = String((e && e.message) || e); return false; }
}

async function fbEntrar() {
  if (!FB.pronto) { toast('A nuvem não está ligada neste site', 'ruim'); return; }
  const prov = new firebase.auth.GoogleAuthProvider();
  /* no celular a janelinha (popup) costuma ser bloqueada ou abrir numa aba solta que não devolve o login:
     lá o login vai por redirecionamento (a página sai e volta já logada) */
  const celular = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || window.matchMedia('(pointer:coarse)').matches;
  try {
    /* 22/11/2026: no celular o redirecionamento voltava SEM login (o Chrome/Safari bloqueiam o armazenamento entre
       o github.io e o firebaseapp.com, onde o Google devolve a sessão) — o Henrique saiu e não conseguiu entrar de novo.
       Agora a janelinha vem primeiro também no celular (abre numa aba e volta logado); redirecionamento só se ela for bloqueada. */
    void celular;
    await FB.auth.signInWithPopup(prov);
  } catch (e) {
    /* fechar a janelinha do Google e desistencia, nao erro: nao merece toast vermelho */
    const c = (e && e.code) || '';
    if (c === 'auth/popup-blocked' || c === 'auth/operation-not-supported-in-this-environment') {
      try { await FB.auth.signInWithRedirect(prov); return; } catch (e2) { /* segue para a mensagem */ }
    }
    if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return;
    /* `unauthorized-domain` e o tropeco numero 1 de quem liga o Firebase num site que nao
       e do proprio Firebase: por padrao so `localhost` e os dominios `*.firebaseapp.com` /
       `*.web.app` valem, e o github.io NAO esta na lista. A mensagem crua nao diz onde
       resolver, entao ela e trocada pela instrucao. */
    if (c === 'auth/unauthorized-domain') {
      toast('Falta autorizar o domínio ' + location.hostname + ' no Firebase ' +
            '(Authentication → Settings → Authorized domains)', 'ruim');
      return;
    }
    if (c === 'auth/operation-not-allowed') {
      toast('O login com Google não está ligado no Firebase ' +
            '(Authentication → Sign-in method → Google)', 'ruim');
      return;
    }
    toast('Não deu para entrar: ' + ((e && e.message) || c), 'ruim');
  }
}

async function fbSair() {
  if (!FB.pronto) return;
  await FB.auth.signOut();
  toast('Saiu — os grupos compartilhados saíram da lista');
}

/* Estes tres sao os unicos que tocam o Firestore. Todos devolvem "vazio" quando nao ha
   login, para quem chama nao ter de perguntar antes. */
async function cenNuvemLer() {
  if (!FB.pronto || !FB.usuario) return [];
  try {
    /* 09/12: os documentos "~raiox…" (aba Raio X, um por time) ficam de fora da busca — não são grupos e pesam */
    const FPid = firebase.firestore.FieldPath.documentId(), col = FB.db.collection(FB_COLECAO);
    const [q1, q2] = await Promise.all([col.where(FPid, '<', '~').get(), col.where(FPid, '>', '~\uf8ff').get()]);
    const q = { docs: q1.docs.concat(q2.docs) };
    return q.docs.filter(d => !String(d.id).startsWith('_') && !String(d.id).startsWith('~')).map(   /* _manuais, _dadosjog, _indicados: cadastros gerais, não são grupos */
      d => Object.assign({}, d.data(), { id: d.id }));
  } catch (e) {
    /* `permission-denied` aqui quer dizer "entrou, mas o e-mail nao esta na lista das
       regras" — o erro mais provavel de todos, e o que mais confunde se ficar mudo */
    FB.erro = ((e && e.code) === 'permission-denied')
      ? 'seu e-mail não está liberado nas regras' : String((e && e.message) || e);
    fbBotao();
    return [];
  }
}

/* 18/10/2026 — AO ABRIR O SITE a tela mostrava a copia do navegador (localStorage) do grupo, e a nuvem
   so' era lida quando a pessoa reabria o grupo no seletor. Quem salvou por ultimo em OUTRO aparelho
   (ou outro navegador) via aqui uma lista velha sem aviso. Agora, assim que o login volta: se o grupo
   da tela e' da nuvem e la' existe uma gravacao mais nova que a ultima conhecida por este navegador,
   a nuvem manda — recarrega o grupo e diz quem gravou e quando. Roda uma vez por abertura. */
let nuvemConferido = false;
/* 20/12/2026 (Henrique): quem entra já cai no campograma do clube, sem precisar achar o grupo no seletor.
   Só abre sozinho quando a tela ainda não está num grupo salvo (quem já trabalha num grupo continua nele) e
   uma vez por navegador — se a pessoa trocar de grupo depois, o app não a puxa de volta. */
const GRUPO_PADRAO = 'SANTA CRUZ 2027', CHAVE_PADRAO = 'sc2027_padrao_aberto';
async function abrirGrupoPadrao() {
  try {
    if (estado.id || localStorage.getItem(CHAVE_PADRAO)) return;
    const norm = t => String(t || '').trim().toUpperCase();
    const g = (await cenNuvemLer()).filter(c => norm(c.nome) === GRUPO_PADRAO)
      .sort((x, y) => String(y.atualizado || '').localeCompare(String(x.atualizado || '')))[0];
    if (!g) return;
    localStorage.setItem(CHAVE_PADRAO, '1');
    await abrirCenario(g.id);
    if (BASE.length) reancorar();
    $('#selCenario').value = g.id;
  } catch (e) {}
}

async function nuvemConferirAberto() {
  if (nuvemConferido || !FB.pronto || !FB.usuario || !estado.id || !String(estado.id).startsWith('nuv-')) return;
  nuvemConferido = true;
  try {
    const snap = await FB.db.collection(FB_COLECAO).doc(estado.id).get();
    if (!snap.exists) return;
    const r = snap.data() || {};
    const conhecida = [estado.baseNuvem || '', estado.atualizado || ''].sort().pop();
    if (!r.atualizado || (conhecida && r.atualizado <= conhecida)) return;
    await abrirCenario(estado.id);
    if (BASE.length) reancorar();
    toast('Nuvem mais nova: "' + (estado.nome || 'grupo') + '" recarregado — salvo por ' + (r.porEmail || 'alguém') +
          ' em ' + new Date(r.atualizado).toLocaleString('pt-BR'), 'bom');
  } catch (e) {}
}

/* Confere se o documento na nuvem mudou depois que este grupo foi aberto. Devolve o dado de
   quem gravou, ou null quando esta tudo em ordem. Nao decide nada: quem decide e' o humano. */
async function cenNuvemMaisNovo(cen) {
  if (!FB.pronto || !FB.usuario || !cen.id) return null;
  try {
    const snap = await FB.db.collection(FB_COLECAO).doc(cen.id).get();
    if (!snap.exists) return null;
    const r = snap.data() || {};
    const base = cen.baseNuvem || '';
    if (!r.atualizado || !base || r.atualizado <= base) return null;
    return { atualizado: r.atualizado, por: r.porEmail || 'alguém',
             atletas: Object.values(r.elenco || {}).reduce((a, v) => a + (v ? v.length : 0), 0) };
  } catch (e) { return null; }      /* sem rede nao se bloqueia o salvar */
}

async function cenNuvemGravar(cen) {
  if (!FB.pronto || !FB.usuario) return false;
  /* AVISO ANTES DE ATROPELAR. O grupo compartilhado e' um documento so', e o Salvar grava por
     cima dele inteiro — nao existe fusao de mudancas. Sem esta conferencia, duas pessoas
     editando o mesmo grupo se apagam em silencio, e a que perdeu o trabalho nao fica sabendo.
     Aqui ela FICA: o app diz quem gravou, quando, e com quantos atletas, e so' segue se a
     pessoa confirmar. */
  const outro = await cenNuvemMaisNovo(cen);
  if (outro) {
    const quando = new Date(outro.atualizado).toLocaleString('pt-BR');
    const meus = Object.values(cen.elenco || {}).reduce((a, v) => a + (v ? v.length : 0), 0);
    const ok = confirm(
      'ATENÇÃO — alguém salvou este grupo depois que você o abriu.\n\n' +
      'Na nuvem agora: ' + outro.atletas + ' atletas, salvo por ' + outro.por + '\n' +
      'em ' + quando + '.\n\n' +
      'O seu: ' + meus + ' atletas.\n\n' +
      'Salvar vai APAGAR a versão dessa pessoa — não há como juntar as duas.\n' +
      'Para não perder nenhuma das duas, cancele e use “Salvar como novo grupo…”.\n\n' +
      'Gravar por cima mesmo assim?');
    if (!ok) { toast('Nada foi gravado — o grupo da nuvem continua como estava'); return false; }
  }
  try {
    const doc = JSON.parse(JSON.stringify(cen));
    delete doc.origem;
    doc.id = cen.id;
    doc.porEmail = (FB.usuario && FB.usuario.email) || '';
    await FB.db.collection(FB_COLECAO).doc(cen.id).set(doc);
    cen.baseNuvem = doc.atualizado || '';   /* a partir daqui, e' esta a versao conhecida */
    return true;
  } catch (e) {
    toast(((e && e.code) === 'permission-denied')
      ? 'Seu e-mail não está liberado para gravar — veja firestore.rules'
      : 'Não deu para gravar na nuvem: ' + ((e && e.message) || e), 'ruim');
    return false;
  }
}

async function cenNuvemApagar(id) {
  if (!FB.pronto || !FB.usuario) return false;
  try { await FB.db.collection(FB_COLECAO).doc(id).delete(); return true; }
  catch (e) { toast('Não deu para excluir na nuvem: ' + ((e && e.message) || e), 'ruim'); return false; }
}

function cenLocalLer() {
  try { const l = JSON.parse(localStorage.getItem(CHAVE_CEN_LOCAL)); return Array.isArray(l) ? l : []; }
  catch (e) { return []; }
}
function cenLocalGravar(lista) {
  try { localStorage.setItem(CHAVE_CEN_LOCAL, JSON.stringify(lista)); return true; }
  catch (e) { toast('O navegador não deixou gravar (espaço cheio ou modo privado)', 'ruim'); return false; }
}
async function cenPublicados() {
  if (CEN_PUBLICADOS) return CEN_PUBLICADOS;
  try {
    const v = window.__verDados ? '?v=' + window.__verDados : '';
    const r = await fetch('dados/cenarios_publicados.json' + v);
    CEN_PUBLICADOS = r.ok ? await r.json() : [];
  } catch (e) { CEN_PUBLICADOS = []; }
  return CEN_PUBLICADOS;
}
/* Lista unida das tres origens, e a ORDEM DE PRECEDENCIA importa:
     nuvem > navegador > publicado.
   A nuvem vem primeiro porque e a unica compartilhada — se um grupo existe la, e ele que
   todo mundo tem que ver, senao duas pessoas olhariam numeros diferentes com o mesmo
   nome na tela. O navegador vence o publicado pelo mesmo motivo de sempre (editou um
   modelo e salvou por cima). Um id so aparece uma vez, na origem de maior precedencia. */
async function cenTodos() {
  const nuvem = await cenNuvemLer();
  const vistos = new Set(nuvem.map(c => c.id));
  const locais = cenLocalLer().filter(c => !vistos.has(c.id));
  locais.forEach(c => vistos.add(c.id));
  const pub = (await cenPublicados()).filter(c => !vistos.has(c.id));
  return nuvem.map(c => Object.assign({ origem: 'nuvem' }, c))
    .concat(locais.map(c => Object.assign({ origem: 'navegador' }, c)))
    .concat(pub.map(c => Object.assign({ origem: 'publicado' }, c)));
}

async function listarCenarios() {
  try {
    let lista;
    if (ESTATICO) lista = await cenTodos();
    else { const r = await fetch('api/cenarios'); lista = await r.json(); }
    const sel = $('#selCenario');
    const opt = c => '<option value="' + esc(c.id) + '">' + esc(c.nome) + ' · ' + brl(c.total, true) +
      ' · ' + c.atletas + ' atl.' + (c.origem === 'publicado' ? ' · publicado' : '') + '</option>';
    if (ESTATICO) {
      const nuv = lista.filter(c => c.origem === 'nuvem');
      const meus = lista.filter(c => c.origem === 'navegador');
      const pub = lista.filter(c => c.origem === 'publicado');
      /* sem login os compartilhados não aparecem — e isso precisa estar escrito, senão parece que sumiram (celular, 30/09) */
      const aviso = (FB.pronto && !FB.usuario) ? '<optgroup label="Compartilhados: entre com o Google (botão “Entrar para compartilhar”) para ver"></optgroup>'
                  : (FB.erro ? '<optgroup label="Compartilhados: este e-mail não está liberado"></optgroup>' : '');
      sel.innerHTML = '<option value="">— grupo não salvo —</option>' + aviso +
        (nuv.length ? '<optgroup label="Compartilhados (todos veem)">' + nuv.map(opt).join('') + '</optgroup>' : '') +
        (meus.length ? '<optgroup label="Salvos só neste navegador">' + meus.map(opt).join('') + '</optgroup>' : '') +
        (pub.length ? '<optgroup label="Publicados (ponto de partida)">' + pub.map(opt).join('') + '</optgroup>' : '');
    } else {
      sel.innerHTML = '<option value="">— grupo não salvo —</option>' + lista.map(opt).join('');
    }
    if (estado.id) sel.value = estado.id;
  } catch (e) {}
}

/* SALVAR GRAVA POR CIMA. Se o grupo já existe (tem `id`), o Salvar sobrescreve ele e
   pronto — sem perguntar nada. Para criar outro existe o "Salvar como novo grupo".

   Quando NÃO havia id o Salvar criava um grupo novo em silêncio, e isso mordia num caso
   comum: o elenco de partida do site publicado entra com `id: null` de propósito (para
   ninguém sobrescrever o modelo sem querer), então o primeiro Salvar de quem abria o site
   criava um grupo novo em vez de atualizar o que estava na tela. Agora, sem id, o app
   PERGUNTA o nome — fica explícito que está nascendo um grupo, em vez de aparecer um
   duplicado na lista. */
async function salvarCenario(comoNovo) {
  if (comoNovo || !estado.id) {
    const sugerido = comoNovo ? (estado.nome || 'Grupo') + ' (cópia)' : (estado.nome || 'Grupo 1');
    const nome = prompt(comoNovo ? 'Nome do novo grupo:' : 'Este grupo ainda não foi salvo. Nome:', sugerido);
    if (nome === null) return;                 /* cancelou: não salva nada */
    if (nome.trim()) estado.nome = nome.trim();
    estado.id = null;                          /* força id novo abaixo */
  }
  return gravarCenario();
}

/* A gravação em si, sem perguntar nada. Separada porque o "Duplicar grupo" já pediu o
   nome antes de chamar — sem isto, ele perguntaria duas vezes seguidas. */
async function gravarCenario() {
  estado.total = totalGeral();
  estado.atletas = todosJogadores().length;
  let id, ondeFoi = '';
  if (ESTATICO) {
    id = estado.id || ((FB.usuario ? 'nuv-' : 'nav-') + Date.now().toString(36));
    estado.id = id;
    /* A base da conferencia, antes de carimbar por cima. Quem abriu o grupo pelo seletor ja'
       tem `baseNuvem`; quem apenas reabriu o site e continuou de onde parou, nao — e' a
       brecha por onde o atropelo passaria sem aviso. Para esses, a base e' o carimbo da
       ultima gravacao conhecida, que serve igual: se a nuvem estiver mais nova que ela,
       alguem gravou no meio do caminho. */
    if (!estado.baseNuvem) estado.baseNuvem = estado.atualizado || '';
    estado.atualizado = new Date().toISOString();
    /* COM LOGIN a nuvem manda: e o unico jeito de "salvou, todos veem". Se a gravacao
       falhar (regra, rede), NAO cai calado para o localStorage — isso seria o pior dos
       mundos, a pessoa acreditando que compartilhou quando so guardou no proprio
       aparelho. O cenNuvemGravar ja explicou o motivo num toast; aqui so paramos. */
    if (FB.usuario && !FB.erro) {
      if (!await cenNuvemGravar(estado)) return;
      ondeFoi = ' — todos veem';
    } else {
      /* sem login: como sempre foi, no navegador de quem salvou. Grava por cima se ja
         tem id (inclusive de um publicado: a copia local passa a valer para essa pessoa) */
      const lista = cenLocalLer().filter(c => c.id !== id);
      lista.unshift(JSON.parse(JSON.stringify(estado)));
      if (!cenLocalGravar(lista)) return;
      ondeFoi = ' neste navegador';
    }
  } else {
    const r = await fetch('api/cenarios', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(estado),
    });
    const j = await r.json();
    id = j.id;
    estado.id = id;
  }
  salvarLocal();
  await listarCenarios();
  $('#selCenario').value = id;
  sincronizarBotoes();
  toast('Grupo "' + estado.nome + '" salvo' + (ESTATICO ? ondeFoi : ''), 'bom');
}

function aplicarTema() {
  const claro = estado.tema === 'claro';
  document.body.classList.toggle('claro', claro);
  const b = $('#btTema');
  if (b) b.innerHTML = 'Tema: <b>' + (claro ? 'claro' : 'escuro') + '</b>';
  /* o mesmo controle, a um clique na barra: o menu Visual escondia demais */
  const bt = $('#btTemaTopo');
  if (bt) {
    bt.textContent = claro ? '☾' : '☀';
    bt.title = claro ? 'Passar para o modo escuro' : 'Passar para o modo claro';
  }
}

function sincronizarBotoes() {
  aplicarTema();
  /* O botão tem de dizer o que vai acontecer ANTES do clique: gravar por cima de um grupo
     e criar um grupo novo são coisas diferentes, e a diferença não pode estar só no
     resultado. */
  const bS = $('#btSalvar');
  if (bS) bS.title = estado.id
    ? 'Grava por cima de "' + (estado.nome || 'este grupo') + '" (Ctrl+S)'
    : 'Este grupo ainda não foi salvo — vai pedir um nome (Ctrl+S)';
  const bA = $('#btAjustar');
  if (bA) bA.innerHTML = 'Escala: <b>' + rotuloEscala() + '</b>';
  const det = !!(estado.ct && estado.ct.detalhar);
  $('#inComissao').readOnly = det;
  $('#inComissao').classList.toggle('travado', det);
  $('#btOrient').innerHTML = 'Campo: <b>' + (estado.orientacao === 'vertical' ? 'em pé' : 'deitado') + '</b>';
  $('#btDenso').innerHTML = 'Cards: <b>' + (estado.denso ? 'compactos' : 'completos') + '</b>';
}

async function abrirCenario(id) {
  if (!id) return;
  let dados;
  if (ESTATICO) {
    dados = (await cenTodos()).find(c => c.id === id);
    if (!dados) { toast('Grupo não encontrado', 'ruim'); return; }
    dados = JSON.parse(JSON.stringify(dados)); delete dados.origem;
  } else {
    const r = await fetch('api/cenario/' + id);
    if (!r.ok) { toast('Grupo não encontrado', 'ruim'); return; }
    dados = await r.json();
  }
  estado = Object.assign(novoEstado(), dados);
  if (BASE.length) manuaisSincronizarElenco();
  /* O CARIMBO COM QUE ESTE GRUPO FOI ABERTO. E' o que permite, na hora de salvar, saber se
     alguem gravou por cima enquanto voce trabalhava. Em 22/09 isso aconteceu de verdade: uma
     lista de 343 atletas virou uma de 120, salva por outra pessoa, sem aviso nenhum para
     ninguem — e so' se descobriu porque o numero na tela nao batia. */
  estado.baseNuvem = dados.atualizado || '';
  POSICOES.forEach(p => { if (!Array.isArray(estado.elenco[p.c])) estado.elenco[p.c] = []; });
  migrar();
  salvarLocal(); render(); sincronizarBotoes();
  toast('Grupo "' + estado.nome + '" carregado');
}

/* ---------------- comparar grupos ----------------
   O resumo de cada grupo era conta do servidor (`api/comparativo`) e por isso a tela
   ficava de fora do site publicado. Mas a conta e pura — soma salario, aplica o fator,
   junta por setor — e no site os grupos JA estao no navegador (publicados + localStorage).
   Entao a mesma conta roda dos dois lados: o Flask continua respondendo para o app local,
   e `comparativoLocal()` responde no site. Tem que dar o MESMO resultado, entao os campos
   e a ordem sao os do endpoint, um a um; mexer num lado sem o outro e o jeito de fazer
   dois numeros diferentes para a mesma pergunta. */
const COMP_SETOR = { gol: ['GOL'], defesa: ['LD', 'LE', 'ZD', 'ZE'],
                     meio: ['VOL', 'MED', 'MEI'], ataque: ['EE', 'ED', 'CA'] };
async function comparativoLocal() {
  const num = v => Number(v) || 0;
  const saida = (await cenTodos()).map(c0 => {
    /* grupo que ainda nao foi aberto desde a v6 vem com o orcamento antigo gravado */
    const c = (Number(c0.v) || 1) < 6 ? orcAtualizar(Object.assign({}, c0)) : c0;
    const elenco = c.elenco || {};
    const atletas = Object.values(elenco).flat();
    const folha = atletas.reduce((t, j) => t + num(j.salario), 0);
    const fator = num(c.fator) || 1;
    const comissao = num(c.comissao), teto = num(c.teto);
    const idades = atletas.map(j => Number(j.idade)).filter(x => x);
    const setores = {};
    Object.entries(COMP_SETOR).forEach(([se, poss]) => {
      setores[se] = poss.reduce((t, p) =>
        t + (elenco[p] || []).reduce((u, j) => u + num(j.salario), 0), 0);
    });
    return {
      id: c.id, nome: c.nome || 'sem nome', atualizado: c.atualizado || '',
      origem: c.origem,
      atletas: atletas.length,
      estrangeiros: atletas.filter(j => j.estrangeiro).length,
      folha, fator, comissao, teto,
      custoElenco: folha * fator,
      custoTotal: folha * fator + comissao,
      sobra: teto - (folha * fator + comissao),
      /* mesma definicao do tile do cabecalho: media de quem TEM salario */
      media: atletas.filter(j => j.salario).length
        ? folha / atletas.filter(j => j.salario).length : 0,
      maior: atletas.length ? Math.max(...atletas.map(j => num(j.salario))) : 0,
      idadeMedia: idades.length ? idades.reduce((t, x) => t + x, 0) / idades.length : 0,
      semSalario: atletas.filter(j => !j.salario).length,
      setores,
    };
  });
  saida.sort((a, b) => String(b.atualizado).localeCompare(String(a.atualizado)));
  return saida;
}

async function abrirComparativo() {
  let gs;
  if (ESTATICO) gs = await comparativoLocal();
  else { const r = await fetch('api/comparativo'); gs = await r.json(); }
  $('#compSub').textContent = gs.length + (gs.length === 1 ? ' grupo salvo' : ' grupos salvos');

  if (!gs.length) {
    $('#compCorpo').innerHTML = '<div class="vazio">Nenhum grupo salvo ainda. ' +
      'Monte as opções e clique em <b>Salvar</b>.</div>';
    $('#modalComp').classList.add('aberto');
    return;
  }

  const linhas = [
    ['Atletas',                g => g.atletas,                    g => g.atletas],
    ['Estrangeiros',           g => g.estrangeiros,               g => g.estrangeiros],
    ['Folha salarial',         g => brl(g.folha),                 g => g.folha],
    ['Custo do elenco',        g => brl(g.custoElenco),           g => g.custoElenco],
    ['Comissão técnica',       g => brl(g.comissao),              g => g.comissao],
    ['Custo total',            g => brl(g.custoTotal),            g => g.custoTotal],
    ['Sobra sobre o máximo',   g => brl(g.sobra),                 g => g.sobra],
    ['Salário médio',          g => brl(g.media),                 g => g.media],
    ['Maior salário',          g => brl(g.maior),                 g => g.maior],
    ['Idade média',            g => g.idadeMedia ? g.idadeMedia.toFixed(1).replace('.', ',') : '—', g => g.idadeMedia],
    ['Goleiros',               g => brl(g.setores.gol, true),     g => g.setores.gol],
    ['Defesa',                 g => brl(g.setores.defesa, true),  g => g.setores.defesa],
    ['Meio',                   g => brl(g.setores.meio, true),    g => g.setores.meio],
    ['Ataque',                 g => brl(g.setores.ataque, true),  g => g.setores.ataque],
    ['Sem salário definido',   g => g.semSalario || '—',          g => g.semSalario],
  ];

  let html = '<table class="comp"><thead><tr><th>Indicador</th>' +
    gs.map(g => '<th class="num-c grupo-col" data-id="' + g.id + '">' + esc(g.nome) +
      '<span class="quando">' + esc(g.atualizado) +
      (g.origem === 'publicado' ? ' · publicado' : '') + '</span></th>').join('') +
    '</tr></thead><tbody>';

  linhas.forEach(([rot, fmt, val]) => {
    const vals = gs.map(val);
    const max = Math.max(...vals), min = Math.min(...vals);
    html += '<tr><td class="ind">' + rot + '</td>' + gs.map((g, i) => {
      let cl = '';
      if (max !== min && vals[i] !== null) {
        if (vals[i] === max) cl = ' alto';
        else if (vals[i] === min) cl = ' baixo';
      }
      if (rot === 'Sobra sobre o máximo' && vals[i] < 0) cl = ' ruim';
      return '<td class="num-c' + cl + '">' + fmt(g) + '</td>';
    }).join('') + '</tr>';
  });
  html += '</tbody></table>';
  $('#compCorpo').innerHTML = html;

  $$('#compCorpo .grupo-col').forEach(th => {
    th.onclick = async () => {
      $('#modalComp').classList.remove('aberto');
      await abrirCenario(th.dataset.id);
      $('#selCenario').value = th.dataset.id;
    };
  });
  $('#modalComp').classList.add('aberto');
}

/* ---------------- exportar ---------------- */
async function exportarExcel() {
  const f = estado.fator || 1;
  const linhas = todosJogadores().map(j => ({
    posicao: sig(j.pos) + ' · ' + j.posNome, nome: j.nome, clube: j.clube, liga: j.liga,
    idade: j.idade, overall: j.ov, contrato: j.contrato,
    nacionalidade: j.nac || (j.estrangeiro ? 'estrangeiro' : 'Brazil'),
    estrangeiro: j.estrangeiro ? 'SIM' : 'não',
    status: STATUS_ROT[j.status || 'alvo'] + (j.titular ? ' (titular)' : ''),
    salario: j.salario || 0, custo: (j.salario || 0) * f,
  }));
  if (!linhas.length) { toast('Elenco vazio', 'ruim'); return; }
  const r = await fetch('api/exportar', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      nome: estado.nome, teto: estado.teto, comissao: estado.comissao,
      fator: f, disponivel: dispSalarios(), linhas,
    }),
  });
  const blob = await r.blob();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = estado.nome.replace(/[^\w\s-]/g, '') + '.xlsx';
  a.click();
  URL.revokeObjectURL(a.href);
  toast('Planilha exportada', 'bom');
}

/* ---------------- PNG: pelo motor do navegador, não pelo html2canvas ----------------
   O html2canvas redesenha o HTML por conta própria e **não implementa CSS Grid**. O card
   do jogador É uma grade (`grid-template-columns: 1fr auto 20px…`), então a coluna do
   nome colapsava: a imagem saía com os cards deslocados, só a parte da direita desenhada
   e NENHUM nome — foi exatamente a queixa.

   Aqui o desenho é feito pelo próprio navegador: o campo vai inteiro para dentro de um
   `<foreignObject>` de SVG, com o CSS do app embutido, e o SVG é rasterizado. Grade,
   flex, variáveis e tudo o mais saem idênticos ao que está na tela, porque é o mesmo
   motor que desenha as duas coisas.

   Três detalhes que o clone exige:
     - a ESCALA da tela sai antes (o `transform` reduz o campo; a imagem tem de sair no
       tamanho natural), e volta depois;
     - `<input>` não leva o texto digitado no clone do HTML — o salário sumiria. O valor
       é copiado para o atributo, um a um;
     - o CSS precisa ser escapado para XML, senão um `&` ou um `<` dentro de uma regra
       quebra o documento inteiro e a imagem não carrega. */
async function campoComoCanvas(escala) {
  const campo = $('#campo');
  const guarda = {
    transform: campo.style.transform,
    marginBottom: campo.style.marginBottom,
    marginRight: campo.style.marginRight,
  };
  /* Duas coisas saem antes de capturar, e as duas por motivos diferentes:
       1. A ESCALA. O html2canvas desenha a caixa de layout e não entende `transform`;
          com o campo reduzido, a imagem saía cortada e fora de lugar.
       2. A GRADE. O card é `display:grid`, e o html2canvas NÃO implementa CSS Grid — a
          coluna `1fr` do nome colapsava e a imagem saía sem nenhum nome, que foi a
          queixa. A classe `exportando` troca o card para bloco com o salário posicionado
          à direita: mesmo resultado visual, com caixas que ele sabe desenhar.
     (Tentei antes desenhar via `<foreignObject>` de SVG, que usaria o próprio motor do
      navegador e sairia idêntico. O Chrome "suja" o canvas nesse caso e proíbe exportar —
      `Tainted canvases may not be exported` —, então não serve para gerar arquivo.) */
  campo.classList.add('exportando');
  campo.style.transform = '';
  campo.style.marginBottom = '';
  campo.style.marginRight = '';
  /* Dois quadros para o layout assentar, MAS com saída por tempo: `requestAnimationFrame`
     não dispara em aba escondida, e quem exportasse e trocasse de aba ficaria esperando
     para sempre — a exportação travava sem erro e sem imagem. */
  await new Promise(r => {
    let feito = false;
    const pronto = () => { if (!feito) { feito = true; r(); } };
    requestAnimationFrame(() => requestAnimationFrame(pronto));
    setTimeout(pronto, 150);
  });
  const larg = campo.offsetWidth, alt = campo.offsetHeight;
  try {
    return await html2canvas(campo, {
      backgroundColor: '#0d0f13', scale: escala || 2, logging: false,
      width: larg, height: alt, windowWidth: larg, windowHeight: alt,
      scrollX: 0, scrollY: 0,
    });
  } finally {
    campo.classList.remove('exportando');
    Object.assign(campo.style, guarda);
    ajustarCampo();
  }
}


async function exportarPng() {
  if (window.__semPng || typeof html2canvas === 'undefined') {
    toast('Gerador de imagem indisponível — use o botão PDF', 'ruim'); return;
  }
  toast('Gerando imagem…');
  try {
    const cv = await campoComoCanvas(2);
    const a = document.createElement('a');
    a.href = cv.toDataURL('image/png');      /* lança se o canvas tiver sido "sujo" */
    a.download = 'campograma-' + (estado.nome || 'grupo').replace(/[^\w\s-]/g, '') + '.png';
    a.click();
    toast('Imagem salva', 'bom');
  } catch (e) {
    toast('Não deu para gerar a imagem: ' + ((e && e.message) || e) + ' — use o botão PDF', 'ruim');
  }
}


/* ---------------- ficha do jogador (mesma leitura do Ranking) ---------------- */
const GRUPOS_FICHA = ['Defesa', 'Ataque', 'Passe', 'Decisão (DGP)'];

/* Fisico do SkillCorner: [campo, rotulo, casas] — a media e o melhor saem da coorte */
const FISICO = [
  ['psv',    'PSV-99',            1],
  ['vmax',   'Vel. máxima',       1],
  ['vmax3',  'Vel. máx. TOP3',    1],
  ['mmin',   'M/min',             1],
  ['dist',   'Distância /90',     0],
  ['hi',     'Alta intens. /90',  0],
  ['hsr',    'KM 15–20 /90',      0],
  ['spr_km', 'KM +20 (sprint)',   0],
  ['spr_n',  'Sprints /90',       1],
  ['acel',   'Acel. fortes /90',  1],
  ['desa',   'Desac. fortes /90', 1],
  ['cod',    'Mudanças dir. /90', 1],
];
let fichaAtual = null;
/* 18/10 — visão nova: o físico da ficha em DOIS grupos empilhados, contra a média da Série B na posição (gêmeas juntas).
   ◆ = os 6 que formam a letra (tipoEixos): explosão = PSV-99, sprints, ações de alta intensidade, arrancadas explosivas;
   volume = distância e corridas sem bola. */
const FIS_GRUPOS = [
  ['Velocidade e explosão', [['psv', 'PSV-99 (km/h)', 1, 1], ['spr_n', 'Sprints /90', 1, 1], ['hi_n', 'Ações de alta intensidade /90', 0, 1], ['expl', 'Arrancadas explosivas /90', 2, 1],
    ['psv5', 'PSV-99, média dos 5 melhores', 1], ['vmax', 'Velocidade de pico', 1], ['spr_km', 'Distância em sprint /90 (>25 km/h)', 0], ['hsr_n', 'Corridas HSR /90 (20–25 km/h)', 1],
    ['hsr', 'Distância HSR /90', 0], ['hi', 'Distância em alta intensidade /90', 0], ['acel', 'Acelerações fortes /90', 1], ['acel_m', 'Acelerações médias /90', 1],
    ['desa', 'Desacelerações fortes /90', 1], ['cod', 'Mudanças de direção /90', 1]]],
  ['Volume', [['dist', 'Distância /90 (m)', 0, 1], ['obr', 'Corridas sem bola /30 min de posse', 1],
    ['mmin', 'Metros por minuto', 1], ['run', 'Distância em corrida /90 (15–20 km/h)', 0], ['desa_m', 'Desacelerações médias /90', 1], ['obr_area', 'Corridas para a área /30 min de posse', 2]]]
];
/* 04/11 (Henrique): cada nome do SkillCorner vem com a explicação e a faixa de velocidade, logo abaixo do nome na ficha.
   Faixas do SkillCorner: corrida 15–20 km/h · HSR 20–25 km/h · sprint acima de 25 km/h · alta intensidade = acima de 20 km/h
   (HSR + sprint) · aceleração/freada média 1,5–3 m/s², forte acima de 3 m/s² · arrancada explosiva = aceleração forte que sai
   de parado/andando (abaixo de 9 km/h) e chega a 20 km/h ou mais — a letra usa a arrancada até o sprint, 25 km/h. */
const FIS_EXPL = {
  psv: 'velocidade máxima (o pico das corridas mais rápidas)', psv5: 'média das 5 partidas mais rápidas', vmax: 'maior velocidade registrada',
  spr_n: 'corridas acima de 25 km/h', hi_n: 'corridas acima de 20 km/h (HSR + sprint)',
  expl: 'sai de parado/andando (abaixo de 9 km/h) e chega ao sprint (25 km/h)',
  spr_km: 'metros correndo acima de 25 km/h', hsr_n: 'corridas entre 20 e 25 km/h', hsr: 'metros entre 20 e 25 km/h', hi: 'metros acima de 20 km/h',
  acel: 'acelerações acima de 3 m/s²', acel_m: 'acelerações de 1,5 a 3 m/s²', desa: 'freadas acima de 3 m/s²', desa_m: 'freadas de 1,5 a 3 m/s²',
  cod: 'mudanças bruscas de direção',
  dist: 'distância total percorrida', mmin: 'distância ÷ minutos em campo', run: 'metros entre 15 e 20 km/h',
  obr: 'corridas de ataque sem a bola, a cada 30 min de posse', obr_area: 'corridas sem bola para dentro da área, a cada 30 min de posse',
};
window.FIS_EXPL = FIS_EXPL;
/* 04/11 (Henrique: "só do lado do nome, ex.: Distância em sprint (+25 km/h), sem texto abaixo"): a faixa vai entre parênteses
   ao lado do nome; a explicação inteira fica no passe o mouse da linha */
const FIS_FAIXA = {
  psv: '', psv5: '', vmax: '(maior vel.)',
  spr_n: '(+25 km/h)', hi_n: '(+20 km/h)', expl: '(<9 → +25 km/h)',
  spr_km: '(+25 km/h)', hsr_n: '(20–25 km/h)', hsr: '(20–25 km/h)', hi: '(+20 km/h)',
  acel: '(+3 m/s²)', acel_m: '(1,5–3 m/s²)', desa: '(+3 m/s²)', desa_m: '(1,5–3 m/s²)',
  run: '(15–20 km/h)', mmin: '(dist. ÷ min)',
};
window.FIS_FAIXA = FIS_FAIXA;
const FIS_GEMEAS = { LD: ['LD', 'LE'], LE: ['LD', 'LE'], ZD: ['ZD', 'ZE'], ZE: ['ZD', 'ZE'], ED: ['ED', 'EE'], EE: ['ED', 'EE'] };
/* 18/10 — perfil que falta no cadastro (static/perfil_extra.json, gerar_perfil_js.py): card manual pelo levantamento;
   os demais pelo banco do Transfermarkt, casando o nome e conferindo clube ou idade (±1) — nome repetido sem conferência fica de fora */
/* 20/10 (Henrique): data de nascimento sempre ao lado da idade — "aaaa-mm-dd", "dd/mm/aaaa" ou "Mon d, aaaa" → dd/mm/aaaa */
function dataNascBR(v) {
  if (!v) return '';
  const s = String(v).trim(); let m;
  if ((m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s))) return m[3] + '/' + m[2] + '/' + m[1];
  if ((m = /^(\d{1,2})[./](\d{1,2})[./](\d{4})/.exec(s))) return m[1].padStart(2, '0') + '/' + m[2].padStart(2, '0') + '/' + m[3];
  const d = new Date(s); return isNaN(d) ? '' : String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
}
let PERFIL_EXTRA = null;
async function perfilExtraDe(j) {
  try {
    if (!PERFIL_EXTRA) PERFIL_EXTRA = fetch('static/perfil_extra.json' + (window.__verDados ? '?v=' + window.__verDados : '')).then(r => (r.ok ? r.json() : null)).catch(() => null);
    const P = await PERFIL_EXTRA; if (!P || !j) return null;
    const pk = primaryKey(j);
    const pkM = (j.n || '') + ' - ' + (j.t || '') + ' - Manual';
    if (P.manual && (P.manual[pk] || P.manual[pkM])) { const m = P.manual[pk] || P.manual[pkM]; return { alt: m.alt, pe: m.pe, valor: m.valor, contrato: m.contrato, nasc: m.nasc, fonte: 'levantamento' + (m.fonte ? ' · ' + m.fonte : '') }; }
    const k = String(j.nc || j.n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    let c = (P.tm && (P.tm[k] || (j.nc && P.tm[String(j.n).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()]))) || [];
    const porClube = c.filter(x => typeof clubeParecido === 'function' && (clubeParecido(x[0], j.t) || (P.emp && P.emp[x[6]] && clubeParecido(P.emp[x[6]].de, j.t))));   /* 21/10: emprestado — o cadastro pode estar no clube dono (caso Raul, Athletico → Cuiabá) */
    const porIdade = c.filter(x => j.id_ && x[1] && Math.abs(x[1] - j.id_) <= 1);
    /* 07/11: mesmo clube mas idade muito diferente é outro jogador (dois Luiz Otávio no Ceará); e o vínculo manual (tmx) vence tudo */
    const porClubeIdade = porClube.filter(x => !(j.id_ && x[1] && Math.abs(x[1] - j.id_) > 2));
    const x = (P.tmx && (P.tmx[pk] || P.tmx[pkM])) || (porClubeIdade.length === 1 ? porClubeIdade[0] : porIdade.length === 1 ? porIdade[0] : null);
    let r = x ? { alt: x[2], pe: x[3], valor: x[4], contrato: x[5], tm: x[6], foto: x[7], nac: x[8], clubeId: x[9], clube: x[0], nasc: x[10], emp: (P.emp && P.emp[x[6]]) || null, fonte: 'Transfermarkt' } : null;
    /* 22/10: altura informada pelo Henrique (dados/alturas_manuais.csv) vale por cima do Transfermarkt */
    const ax = P.altx && (P.altx[pk] || P.altx[pkM]);
    if (ax) r = Object.assign(r || { fonte: 'levantamento' }, { alt: ax });
    return r;
  } catch (e) { return null; }
}
/* 18/10 — embaixo do técnico: minutagem dos três anos e bola parada */
function painelMinutagem(j) {
  const pk = j && (j.pk || primaryKey(j)), h = histDe(j, pk);
  const mi = minutagemDe(j), T = (typeof HIST !== 'undefined' && HIST && HIST.temporadas) || [];
  const f = n => (typeof n === 'number' ? milhar(n) : '—');
  const nota = '% = minutos dele ÷ minutos do time na temporada (jogos do time na liga × um jogo inteiro no Wyscout, ~100 min com acréscimos; 2026 até o recorte de dez/26). Ano sem o total do time fica fora da conta. Verde 60%+ · amarelo 30% a 60% · vermelho abaixo de 30%.';
  if (!h || !mi) return '<div class="sf-painel"><div class="fi-res" title="' + esc(nota) + '"><span class="fi-res-l sel-n">?</span><div><b>Minutagem: sem histórico</b><small>' +
    (h ? 'falta o total do time nos anos registrados' : 'sem minutos nas bases para este jogador') + '</small></div></div></div>';
  let sj = 0, stj = 0, sm = 0, stm = 0, sg = 0, sa = 0, temGA = false;
  /* 20/10 (Henrique): gols e assistências do ano (Wyscout, todas as competições oficiais), depois do % do time */
  const GA = (() => { try { return window.bpWyRegistro ? window.bpWyRegistro(j) : null; } catch (e) { return null; } })();
  const ga = t => (GA && GA.a && GA.a[t]) || null;
  const ls = h.map((x, i) => {
    const a = mi.anos[i] || {}, ma = minutagemAno(x);
    if (!x || !(x.min || x.j)) return '<tr class="vazio"><td>' + (T[i] || '') + '</td><td colspan="6">sem registro</td></tr>';
    if (ma) { sj += x.j || 0; stj += x.tj || Math.round(ma.tot / 90); sm += ma.m; stm += ma.tot; }
    const pc = a.p != null ? Math.round(a.p * 100) : null, c = pc == null ? '' : pc >= 60 ? 'v' : pc >= 30 ? 'a' : 'r';
    const fonte = x.fonte === 'wyscout' ? '' : x.fonte === 'ogol' ? ' · oGol' : x.fonte === 'complemento' || x.fonte === 'levantamento' ? ' · ' + esc(x.src || 'levantamento') : '';
    return '<tr' + (ma ? '' : ' class="falta"') + '><td>' + esc(T[i] || x.t) + '</td><td class="mt-clube" title="' + esc((x.tm || '') + (x.fonte === 'wyscout' ? ' · Wyscout, todas as competições oficiais' : '')) + '">' + esc(x.tm || '') + '<small>' + (x.l ? ' ' + esc(x.l) : '') + fonte + '</small></td>' +
      '<td class="n">' + f(x.j) + '<small> de ' + (ma ? f(x.tj || Math.round(ma.tot / 90)) : '?') + '</small></td>' +
      '<td class="n">' + (x.min ? f(x.min) : '—') + (ma ? '<small> de ' + f(ma.tot) + '</small>' : '') + '</td>' +
      /* time com menos de 8 jogos no Wyscout no ano (cobertura curta, ex.: Coreia B 2024 com 1 jogo): o % sai cinza e avisado */
      '<td class="n">' + (pc == null ? '<small>falta o time</small>' : (x.tj && x.tj < 8 && x.fonte !== 'ogol') ? '<b class="mp mp-curto" title="só ' + x.tj + ' jogo(s) do time no Wyscout neste ano — amostra curta, o % não diz muito">' + pc + '%*</b>' : '<b class="mp mp-' + c + '">' + pc + '%</b>') + '</td>' +
      /* 23/10 (Juninho Rocha sem gols e assistências): o registro de bola parada do Wyscout (_bpwy) só existe para parte dos
         jogadores — sem ele, os gols e as assistências vêm do próprio histórico (match_stats do Wyscout, mesmo ano) */
      (() => { const g = ga(T[i] || x.t) || (x.g != null || x.a != null ? { g: x.g || 0, a: x.a || 0 } : null); if (!g) return '<td class="n">—</td><td class="n">—</td>'; temGA = true; sg += g.g || 0; sa += g.a || 0; return '<td class="n"><b>' + (g.g || 0) + '</b></td><td class="n"><b>' + (g.a || 0) + '</b></td>'; })() + '</tr>' +
      (x.pass ? x.pass.map(q => '<tr class="pass"><td></td><td>↳ ' + esc(q.tm) + (q.de || q.ate ? '<small> ' + esc(q.de || '') + (q.ate ? ' a ' + esc(q.ate) : ' em diante') + '</small>' : '') + '</td>' +
        '<td class="n">' + f(q.j) + '<small> de ' + f(q.tj) + '</small></td><td class="n">' + f(q.min) + (q.tj ? '<small> de ' + f(q.tmin || q.tj * 90) + '</small>' : '') + '</td>' +
        '<td class="n"><small>' + (q.min != null && q.tj ? Math.round(q.min / (q.tmin || q.tj * 90) * 100) + '%' : '') + '</small></td><td></td><td></td></tr>').join('') : '');
  }).join('');
  const pt = Math.round(mi.pct * 100);
  const resumo = mi.anos.map(a => a.t + ' ' + (a.p == null ? (a.falta ? 'falta o time' : '—') : Math.round(a.p * 100) + '%')).join(' · ');
  return '<div class="sf-painel"><div class="fi-res" title="' + esc(mi.txt + '\n' + nota) + '"><span class="fi-res-l sel-' + mi.c + ' sf-res-pct">' + pt + '%</span><div><b>Minutagem: ' + pt + '% dos minutos do time</b><small>' +
    esc(resumo) + ' · ' + f(sm) + ' de ' + f(stm) + ' min</small></div></div>' +
    '<table class="sf-tab"><thead><tr><th>Ano</th><th>Clube</th><th class="n">Jogos</th><th class="n">Minutos</th><th class="n" title="% dos minutos do time">%</th><th class="n" title="gols no ano (Wyscout, todas as competições oficiais)">Gols</th><th class="n" title="assistências no ano (Wyscout, todas as competições oficiais)">Ast.</th></tr></thead><tbody>' + ls + '</tbody>' +
    '<tfoot><tr><td colspan="2">Total</td><td class="n">' + f(sj) + '<small> de ' + f(stj) + '</small></td><td class="n">' + f(sm) + '<small> de ' + f(stm) + '</small></td><td class="n"><b class="mp mp-' + mi.c + '">' + pt + '%</b></td><td class="n"><b>' + (temGA ? sg : '—') + '</b></td><td class="n"><b>' + (temGA ? sa : '—') + '</b></td></tr></tfoot></table></div>';
}
function painelBolaParada(j) {
  /* 18/10 (23h) — dois grupos lado a lado: COBRADOR (escanteios e faltas cobrados, assistências de bola parada) e
     FINALIZADOR (gols de bola parada). Cobranças = Wyscout; gols e assistências de bola parada = Sofascore jogo a jogo. */
  const pk = j && (j.pk || primaryKey(j)), h = histDe(j, pk) || [];
  const T = (typeof HIST !== 'undefined' && HIST && HIST.temporadas) || ['2024', '2025', '2026'];
  let x = null; try { x = csRegistro(j); } catch (e) {}
  const BJ = window.BP_JOGO && (window.BP_JOGO[pk] || window.BP_JOGO[primaryKey(j)] || (j._eqDe && window.BP_JOGO[j._eqDe])) || null;
  const R = v => (typeof v === 'number' ? Math.round(v).toLocaleString('pt-BR') : '—');
  const det = (a, b, c) => [a ? a + ' de escanteio' : '', b ? b + ' de falta' : '', c ? c + ' de lateral' : ''].filter(Boolean).join(', ');
  const tot = { esc: 0, fal: 0, abp: 0, gbp: 0, gcab: 0, gfd: 0, gout: 0 }, tem = { wy: false, sf: false };
  const anos = T.map((t, i) => {
    const y = h[i] && h[i].min && (h[i].esc != null || h[i].fal != null) ? h[i] : null, z = BJ && BJ[t];
    const o = { t, esc: y ? (y.esc || 0) * (y.min_l || y.min) / 90 : null, fal: y ? (y.fal || 0) * (y.min_l || y.min) / 90 : null,   /* min_l: minutos da liga (o por-90 é da liga) quando a minutagem é de todas as competições */
      abp: z ? (z.ae || 0) + (z.af || 0) + (z.al || 0) : null, gbp: z ? (z.ge || 0) + (z.gf || 0) + (z.gl || 0) : null,
      dA: z ? det(z.ae, z.af, z.al) : '', dG: z ? det(z.ge, z.gf, z.gl) : '',
      gcab: z ? (z.gc || 0) : null, gfd: z ? (z.gf || 0) : null };
    if (z) { o.gout = Math.max(0, o.gbp - o.gcab - o.gfd); }
    if (y) { tem.wy = true; tot.esc += o.esc; tot.fal += o.fal; }
    if (z) { tem.sf = true; tot.abp += o.abp; tot.gbp += o.gbp; tot.gcab += o.gcab; tot.gfd += o.gfd; tot.gout += o.gout; }
    return o;
  });
  const td = (v, d, forte) => '<td class="n"' + (d ? ' title="' + esc(d) + '"' : '') + '>' + (forte ? '<b>' + R(v) + '</b>' : R(v)) + '</td>';
  const corP = v => (v == null ? 'n' : v >= 80 ? 'v' : v >= 65 ? 'a' : 'n');
  /* cobrador */
  const cob = x && x.cob;
  const cardC = '<div class="fi-res" title="' + esc('Percentil de cobrador na liga dele, temporada atual (escanteios e faltas cobrados por 90 pesam 3; faltas diretas, no alvo %, xA e cruzamento certo pesam 1). Cobranças = Wyscout; assistências de bola parada = Sofascore jogo a jogo.') + '">' +
    '<span class="fi-res-l sel-' + corP(cob) + ' sf-res-pct">' + (cob == null ? '⚑' : '⚑' + cob) + '</span><div><b>Cobrador' + (cob == null ? '' : ': melhor que ' + cob + '% da liga') + '</b><small>' +
    (tem.wy || tem.sf ? '3 anos: ' + (tem.wy ? R(tot.esc) + ' escanteios · ' + R(tot.fal) + ' faltas' : '') + (tem.wy && tem.sf ? ' · ' : '') + (tem.sf ? R(tot.abp) + ' assistências de bola parada' : '') : 'sem histórico') + '</small></div></div>';
  const tabC = (tem.wy || tem.sf) ? '<table class="sf-tab"><thead><tr><th>Ano</th><th class="n">Escanteios</th><th class="n">Faltas</th><th class="n">Assist. de bola parada</th></tr></thead><tbody>' +
    anos.map(o => '<tr><td>' + o.t + '</td>' + td(o.esc) + td(o.fal) + td(o.abp, o.dA, true) + '</tr>').join('') + '</tbody>' +
    '<tfoot><tr><td>Total</td><td class="n">' + (tem.wy ? R(tot.esc) : '—') + '</td><td class="n">' + (tem.wy ? R(tot.fal) : '—') + '</td><td class="n">' + (tem.sf ? R(tot.abp) : '—') + '</td></tr></tfoot></table>' : '';
  /* finalizador */
  const aer = x && x.aer;
  const cardF = '<div class="fi-res" title="' + esc('Gols de bola parada = gols que saíram de escanteio, falta ou lateral (Sofascore jogo a jogo, pelo mapa de finalizações; pênalti fora). Jogo aéreo no ataque = percentil na liga (duelos aéreos ganhos e gols de cabeça).' + (x && x.aer_dp != null ? ' Duelo aéreo: ' + x.aer_dp + '.' : '')) + '">' +
    '<span class="fi-res-l sel-' + (tem.sf && tot.gbp >= 3 ? 'v' : tem.sf && tot.gbp >= 1 ? 'a' : 'n') + ' sf-res-pct">' + (tem.sf ? R(tot.gbp) : '—') + '</span><div><b>Finalizador: ' + (tem.sf ? R(tot.gbp) + (tot.gbp === 1 ? ' gol' : ' gols') + ' de bola parada em 3 anos' : 'sem dado de gols de bola parada') + '</b><small>' +
    (tem.sf && tot.gbp ? [tot.gcab ? R(tot.gcab) + ' de cabeça' : '', tot.gfd ? R(tot.gfd) + ' de falta direta' : '', tot.gout ? R(tot.gout) + ' de pé (outros)' : ''].filter(Boolean).join(' · ') + ' · ' : '') +
    (aer != null ? 'jogo aéreo no ataque: melhor que ' + aer + '% da liga' : 'sem índice de jogo aéreo') + '</small></div></div>';
  /* 18/10 (23h55): de que foi o gol — de cabeça, falta direta ou outro chute de pé (rebote de escanteio, lateral) */
  const tabF = tem.sf ? '<table class="sf-tab"><thead><tr><th>Ano</th><th class="n">De cabeça</th><th class="n">Falta direta</th><th class="n" title="de pé, após escanteio, falta lateral ou lateral (rebote, segunda bola)">Outros de pé</th><th class="n">Total</th></tr></thead><tbody>' +
    anos.map(o => o.gbp == null ? '<tr class="vazio"><td>' + o.t + '</td><td colspan="4">sem dado</td></tr>' : '<tr><td>' + o.t + '</td>' + td(o.gcab) + td(o.gfd) + td(o.gout) + td(o.gbp, o.dG, true) + '</tr>').join('') + '</tbody>' +
    '<tfoot><tr><td>Total</td><td class="n">' + R(tot.gcab) + '</td><td class="n">' + R(tot.gfd) + '</td><td class="n">' + R(tot.gout) + '</td><td class="n">' + R(tot.gbp) + '</td></tr></tfoot></table>' : '';
  return '<div class="sf-painel bp-2"><div class="bp-g">' + cardC + tabC + '</div><div class="bp-g">' + cardF + tabF + '</div></div>';
}
function fisicoSerieBHtml(j) {
  const ps = FIS_GEMEAS[j.p] || [j.p], lista = BASE.filter(x => x.l === 'Brasil B' && ps.includes(x.p)).map(x => { try { return comFisicoDoEstudo(x) || x; } catch (e) { return x; } });
  const f = (n, c) => (typeof n === 'number' ? n.toLocaleString('pt-BR', { minimumFractionDigits: c, maximumFractionDigits: c }) : '—');
  let nL = 0, okL = 0, totL = 0;
  const SOBE = (typeof window.subidaSobeFis === 'function' && window.subidaSobeFis(j.p)) || {};
  const grupo = ([nome, inds]) => {
    const ls = inds.map(([campo, rot, casas, letra]) => {
      const vs = lista.map(x => x[campo]).filter(v => typeof v === 'number' && isFinite(v));
      if (vs.length < 5) return '';
      const med = vs.reduce((a, b) => a + b, 0) / vs.length, best = Math.max.apply(null, vs), v = typeof j[campo] === 'number' ? j[campo] : null;
      const rs = letra && typeof SOBE[campo] === 'number' ? SOBE[campo] : null, rg = rs != null ? rs : med;
      const c = v == null ? 'neutro' : v >= best ? 'lider' : v >= rg ? 'acima' : v >= rg * 0.9 ? 'perto' : 'abaixo';
      if (letra) totL++;
      if (letra && v != null) { nL++; if (c === 'acima' || c === 'lider') okL++; }
      const alvo = Math.max(v || 0, best, rs || 0, 1e-6), w = x => Math.max(0, Math.min(100, x / alvo * 100)).toFixed(1);
      return '<div class="fi-linha sf sf6 ' + c + (letra ? ' fund' : '') + '" title="' + esc(rot + (FIS_EXPL[campo] ? ' (' + FIS_EXPL[campo] + ')' : '') + ': ' + (v == null ? 'sem dado' : f(v, casas)) + (rs != null ? ' · RÉGUA: média dos titulares dos times que subiram (Série B 2022–25) ' + f(rs, casas) : '') + ' · média da Série B ' + f(med, casas) + ' · melhor ' + f(best, casas) + ' (' + vs.length + ' jogadores)' + (letra ? ' · entra na LETRA física' : '')) + '">' +
        '<span class="rot">' + (letra ? '<i class="sf-f">◆</i>' : '') + esc(window.abrevInd ? window.abrevInd(rot) : rot) + (FIS_FAIXA[campo] ? ' <span class="sf-faixa">' + esc(FIS_FAIXA[campo]) + '</span>' : '') + '</span><span class="val">' + f(v, casas) + '</span>' +
        '<span class="fi-barra">' + (v == null ? '' : '<i style="width:' + w(v) + '%"></i>') + '<span class="marca' + (rs != null ? ' sobe' : '') + '" style="left:' + w(rg) + '%"></span></span>' +
        '<span class="sf-sobe">' + (rs != null ? f(rs, casas) : '') + '</span><span class="med">' + f(med, casas) + '</span><span class="mx">' + f(best, casas) + '</span></div>';
    }).join('');
    if (!ls) return '';
    /* conta só os da letra (◆): 4 em velocidade e explosão, 2 em volume (18/10) */
    const nOk = (ls.match(/fi-linha sf sf6 (acima|lider) fund/g) || []).length, nMed = (ls.match(/fi-linha sf sf6 (acima|lider|perto|abaixo) fund/g) || []).length, nTot = inds.filter(x => x[3]).length;
    return '<div class="sf-sub"><span>' + esc(nome) + '</span><b title="indicadores da letra (◆) deste grupo no nível de quem sobe ou acima">' + nOk + '/' + nTot + (nMed < nTot ? ' <small>· ' + (nTot - nMed) + ' sem dado</small>' : '') + '</b></div>' + ls;
  };
  const corpo = FIS_GRUPOS.map(grupo).join('');
  if (!corpo) return '';
  return '<div class="fi-grupo"><h4 class="sf-gh g-fis">Físico' + (totL ? ' <b class="sf-cont" title="os indicadores da letra (◆) no nível de quem sobe (média dos titulares dos times que subiram) ou acima">' + okL + '/' + totL + (nL < totL ? ' <small>· ' + (totL - nL) + ' sem dado</small>' : '') + '</b>' : '') + '</h4>' +
    (j._estudo ? '<div class="fi-src">físico do estudo: ' + esc(j._estudo) + '</div>' : '') + (j.fis_src ? '<div class="fi-src">físico de ' + esc(j.fis_src) + (j.sc_n ? ' · ' + j.sc_n + ' jogos' : '') + '</div>' : '') +
    '<div class="fi-linha sf sf6 cab"><span class="rot">indicador</span><span class="val">jogador</span><span></span><span class="sf-sobe">sobe</span><span class="med">média</span><span class="mx">melhor</span></div>' + corpo + '</div>' +
    (typeof window.segTempoHtml === 'function' ? window.segTempoHtml(j) : '');   /* 30/10: 2º tempo, logo abaixo do físico */
}

function primaryKey(j) { return j.n + ' - ' + j.t + ' - ' + j.l; }

/* texto comparavel: sem acento, sem caixa, sem espaco sobrando */
function norma(t) {
  return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().trim().replace(/\s+/g, ' ');
}

/* O TransferRoom da a faixa salarial ANUAL em euros, tipo "25K - 38K".
   Converte para uma faixa mensal em reais, com a cotacao que estiver no orçamento. */
function faixaSalarioTR(j) {
  if (!j.sal) return null;
  const partes = String(j.sal).split('-').map(t => t.trim());
  const val = t => {
    const m = String(t).match(/([\d.,]+)\s*([KkMm]?)/);
    if (!m) return null;
    let v = parseFloat(m[1].replace(/\./g, '').replace(',', '.'));
    if (/[Kk]/.test(m[2])) v *= 1e3;
    else if (/[Mm]/.test(m[2])) v *= 1e6;
    return v;
  };
  const a = val(partes[0]), b = val(partes[1] || partes[0]);
  if (!a) return null;
  const cot = estado.cotacaoEuro || 6.3;
  return { txt: j.sal, min: a / 12 * cot, max: (b || a) / 12 * cot };
}

/* 'dez/26' — a forma curta, para os cards apertados */
function mesAnoCurto(iso) {
  if (!iso || iso.length < 7) return '';
  const M = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  return M[parseInt(iso.slice(5, 7), 10) - 1] + '/' + iso.slice(2, 4);
}
function mesAno(iso) {
  if (!iso || iso.length < 7) return '';
  const M = ['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
  return M[parseInt(iso.slice(5, 7), 10) - 1] + '/' + iso.slice(0, 4);
}

/* Acha o jogador na base. O id muda quando a base e regerada, entao a primary_key
   (nome - time - liga) manda; o id fica so como atalho. */
/* id da base: número, ou 'm:…' para o jogador cadastrado à mão */
function idDeLinha(v) { return typeof v === 'string' && v.startsWith('m:') ? v : parseInt(v); }
function acharNaBase(ref) {
  if (!ref) return null;
  if (typeof ref === 'number' || (typeof ref === 'string' && ref.startsWith('m:'))) return BASE.find(x => x.id === ref) || null;
  if (ref.pk) {
    const porPk = BASE.find(x => primaryKey(x) === ref.pk);
    if (porPk) return porPk;
  }
  if (ref.nome) {
    const porNome = BASE.find(x => x.n === ref.nome && x.t === ref.clube);
    if (porNome) return porNome;
  }
  if (ref.jid != null) {
    const porId = BASE.find(x => x.id === ref.jid);
    /* so aceita o id se o nome bater: senao e resto de uma base antiga */
    if (porId && porId.n === ref.nome) return porId;
  }
  return null;
}

async function abrirFicha(ref) {
  const j = acharNaBase(ref);
  const jid = j ? j.id : null;
  if (!j) { toast('Não achei esse jogador na base atual', 'ruim'); return; }
  if (fichaAtual && fichaAtual.id === jid && !$('#ficha').classList.contains('oculta')) {
    return fecharFicha();                 /* clicar de novo no mesmo + fecha */
  }
  fichaAtual = j;
  marcarFichaAberta(jid);
  /* liga com menos de 30 na posição: a régua vira a Série B (a liga que interessa); quem mexer no seletor manda */
  const sel = $('#fiBase');
  if (sel) {
    if (coorte(comPosCampo(j), 'posliga').length < 30 && j.l !== 'Brasil B') { if (sel.value === 'posliga' || sel.dataset.auto) { sel.value = 'posb'; sel.dataset.auto = '1'; } }
    else if (sel.dataset.auto) { sel.value = 'posliga'; delete sel.dataset.auto; }
  }
  $('#ficha').classList.remove('oculta');
  /* Enquanto a ficha esta aberta ela fica com a tela inteira: presa aos 56vh de
     antes, sobrava metade da altura para o campo e a ficha rolava. O campo volta
     ao fechar. */
  $('#pgCampo').classList.add('com-ficha');
  $('#fiCorpo').innerHTML = '<div class="fi-sem" style="padding:14px">carregando indicadores…</div>';
  let bt = $('#fiDados');
  if (!bt) { bt = document.createElement('button'); bt.id = 'fiDados'; bt.className = 'bt mini'; $('#fiBase').insertAdjacentElement('afterend', bt); }
  rotuloFiDados(j);
  bt.title = 'Colar o físico (CSV do SkillCorner) e o técnico (xlsx/csv do Wyscout) deste jogador — vale no campograma e na busca (raio, letra A/B/C, ▲ △ ⚑)';
  bt.onclick = () => abrirDadosBase(j);
  if (window.buscaAutoFicha) buscaAutoFicha(j);   /* 24/10: ↻ Wyscout + SkillCorner */
  botaoFichaComp();
  await renderFicha();
  ajustarCampo();
  $('#ficha').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/* visão nova (18/10): a ficha compara, de saída, com quem sobe × quem cai; o botão troca para a liga (o seletor de coorte) */
/* 18/10 (23h55): o estado fica numa variável — o localStorage do app costuma estar cheio (cadastros salvos) e o setItem falhava
   calado, então o botão "comparar com a liga dele" não mudava nada */
let FICHA_COMP = null;
function fichaComp() { if (FICHA_COMP) return FICHA_COMP; try { return localStorage.getItem('sc_fichaComp') === 'liga' ? 'liga' : 'sobe'; } catch (e) { return 'sobe'; } }
function botaoFichaComp() {
  const base = $('#fiBase'); if (!base) return;
  let b = $('#fiComp');
  if (!window.VISAO_NOVA) { if (b) b.remove(); base.style.display = ''; return; }
  if (!b) { b = document.createElement('button'); b.id = 'fiComp'; b.className = 'bt mini'; const ref = $('#fiDados') || base; ref.insertAdjacentElement('afterend', b);
    b.onclick = () => { FICHA_COMP = fichaComp() === 'sobe' ? 'liga' : 'sobe'; try { localStorage.setItem('sc_fichaComp', FICHA_COMP); } catch (e) {} botaoFichaComp(); renderFicha(); }; }
  const sobe = fichaComp() === 'sobe';
  b.textContent = sobe ? '⇄ comparar com a liga dele' : '⇄ voltar à Série B';
  b.title = sobe ? 'Hoje: contra a média da Série B. Clique para comparar com a liga dele (o seletor ao lado)' : 'Hoje: contra a liga dele. Clique para voltar à Série B';
  base.style.display = sobe ? 'none' : '';
  let et = $('#fiCompRot');
  if (!et) { et = document.createElement('span'); et.id = 'fiCompRot'; et.className = 'fi-comp-rot'; base.insertAdjacentElement('beforebegin', et); }
  et.textContent = sobe ? 'vs. média da Série B' : ''; et.style.display = sobe ? '' : 'none';
}
function rotuloFiDados(j) {
  const bt = $('#fiDados'); if (!bt || !j) return;
  bt.textContent = dadosColados(primaryKey(j), null) ? '✎ físico/técnico colados' : '+ físico/técnico';
}

function fecharFicha() {
  $('#ficha').classList.add('oculta');
  $('#pgCampo').classList.remove('com-ficha');
  requestAnimationFrame(ajustarCampo);
  fichaAtual = null;
  marcarFichaAberta(null);
  ajustarCampo();
  /* 19/10: ficha aberta a partir de uma lista (Mercado, Estudo…) volta para a lista ao fechar */
  if (window.__fichaVolta) { const v = window.__fichaVolta; window.__fichaVolta = null; irParaAba(v); }
}

function marcarFichaAberta(jid) {
  $$('.jog').forEach(el => el.classList.remove('com-ficha'));
  if (jid == null) return;
  const alvo = BASE.find(x => x.id === jid);
  const pkAlvo = alvo ? primaryKey(alvo) : null;
  POSICOES.forEach(p => (estado.elenco[p.c] || []).forEach(j => {
    if ((j.pk && j.pk === pkAlvo) || (!j.pk && j.jid === jid)) {
      const el = document.querySelector('.jog[data-uid="' + j.uid + '"]');
      if (el) el.classList.add('com-ficha');
    }
  }));
}

/* Os indicadores vivem num arquivo por posicao (0,1 a 2,6 MB). Busca so o da
   posicao aberta e guarda em memoria — no servidor nao fica nada carregado. */
const cachePosKpis = {};
/* rótulo da ficha → nome da coluna no export do Wyscout (inverso do ROTULO de preparar_kpis.py) */
const KPI_EN = {"Duelos /90": "Duels per 90", "Duelos ganhos /90": "Duels won per 90", "Duelos %": "Duels won, %", "Duelos def. /90": "Defensive duels won per 90", "Duelos def. %": "Defensive duels won, %", "Aéreos ganhos /90": "Aerial duels won per 90", "Aéreos %": "Aerial duels won, %", "Interceptações (PAdj)": "PAdj Interceptions", "Amarelos /90": "Yellow cards per 90", "Ações ofensivas /90": "Successful attacking actions per 90", "Remates /90": "Shots per 90", "Remates no alvo %": "Shots on target, %", "Remates no alvo": "Accurate shots on target", "Dribles certos /90": "Successful dribbles per 90", "Dribles %": "Successful dribbles, %", "Duelos ofens. /90": "Ofensive duels won per 90", "Toques na área /90": "Touches in box per 90", "Corridas prog. /90": "Progressive runs per 90", "Acelerações /90": "Accelerations per 90", "Passes recebidos /90": "Received passes per 90", "Deep completions /90": "Deep completions per 90", "Faltas sofridas /90": "Fouls suffered per 90", "Passes /90": "Passes per 90", "Passes certos": "Accurate passes", "Passes certos %": "Accurate passes, %", "Passes à frente": "Accurate forward passes", "Passes longos %": "Accurate long passes, %", "Smart passes": "Accurate smart passes", "Passes em profundidade": "Accurate through passes", "Cruzamentos certos": "Accurate crosses", "Cruzamentos %": "Accurate crosses, %", "Passes ao último terço": "Accurate passes to final third", "Passes à área": "Accurate passes to penalty area", "Passes progressivos": "Accurate progressive passes", "Gols /90": "Goals per 90", "Gols s/ pênalti /90": "Non-penalty goals per 90", "xG /90": "xG per 90", "Conversão %": "Goal conversion, %", "Assistências /90": "Assists per 90", "xA /90": "xA per 90", "2ª assistência /90": "Second assists per 90", "3ª assistência /90": "Third assists per 90"};
/* liga do app a partir do nome usado na régua do estudo (CONSULTA.q) */
function ligaApp(l) { return ({ 'Série B': 'Brasil B', 'Série A': 'Brasil A', 'Série C': 'Brasil C' })[l] || l; }
async function kpisDe(j, modo) {
  if (!j || !j.p) return null;
  const dc = dadosColados(primaryKey(j), null) || j._dadosFicha;
  if (dc && dc.tec_raw) return kpisColados(j, dc, modo);
  const carrega = pos => (cachePosKpis[pos] || (cachePosKpis[pos] = fetch('dados/kpis/' + pos + '.json' + (window.__verDados ? '?v=' + window.__verDados : ''))
      .then(r => (r.ok ? r.json() : null)).catch(() => null)));
  const base = await carrega(j.p);
  if (!base) return null;
  /* posição do campograma diferente da do cadastro: os números do jogador vêm do arquivo da posição do cadastro (é lá que
     ele está) e a média/melhor saem da posição do campograma — na liga dele (posliga) ou na coorte escolhida */
  if (j._posBase && j._posBase !== j.p) {
    const fonte = await carrega(j._posBase); const ls = fonte && fonte.jogadores[primaryKey(j)];
    if (!ls) return null;
    let ref = null;
    if (!modo || modo === 'posliga') {
      const acc = {}, suf = ' - ' + j.l;
      for (const pk in base.jogadores) { if (!pk.endsWith(suf)) continue; base.jogadores[pk].forEach(([id, v]) => { if (typeof v !== 'number') return; const a = acc[id] || (acc[id] = [0, 0, -Infinity]); a[0] += v; a[1]++; if (v > a[2]) a[2] = v; }); }
      ref = {}; Object.keys(acc).forEach(id => { ref[id] = [acc[id][0] / acc[id][1], acc[id][2]]; });
      const linhas = ls.map(([id, v, med, mx]) => ref[id] ? [id, v, ref[id][0], Math.max(ref[id][1], v)] : [id, v, null, null]);
      return { ok: true, periodo: kpiPeriodo(fonte, j), nomes: base.kpis, linhas };
    }
    return { ok: true, periodo: kpiPeriodo(fonte, j), nomes: base.kpis, linhas: kpisRecoorte(base, ls, modo) };
  }
  const linhas0 = base.jogadores[primaryKey(j)];
  if (!linhas0) return null;
  const linhas = (modo && modo !== 'posliga') ? kpisRecoorte(base, linhas0, modo) : linhas0;
  return { ok: true, periodo: kpiPeriodo(base, j), nomes: base.kpis, linhas };
}
/* 05/12/2026: os indicadores da ficha passaram a ter recorte por jogador (dados/kpis/<POS>.json traz `rec`: chave -> recorte, de
   atualizar_ranking_recorte.py); quem não está em `rec` é do período do arquivo (ago26). */
function kpiPeriodo(arq, j) { try { const r = arq && arq.rec && arq.rec[primaryKey(j)]; return r || (arq && arq.periodo) || ''; } catch (e) { return (arq && arq.periodo) || ''; } }

/* média e melhor de cada indicador recalculados na coorte escolhida (Série B, Brasil A/B/C, todas as ligas) —
   o arquivo do ranking traz média e melhor só da liga do jogador, que em liga pequena (Coreia B: 14) não diz nada */
/* cache por ARQUIVO de posição (antes a chave era só período + coorte, e a média de uma posição era reaproveitada
   na ficha de outra posição ao trocar o seletor — corrigido em 12/10) */
const cacheRecoorteW = new WeakMap();
function kpisRecoorte(base, linhas, modo) {
  const cacheRecoorte = cacheRecoorteW.get(base) || (cacheRecoorteW.set(base, {}), cacheRecoorteW.get(base));
  const ch = base.periodo + '|' + modo;
  let ref = cacheRecoorte[ch];
  if (!ref) {
    const ok = modo === 'posb' ? (pk => pk.endsWith(' - Brasil B')) : modo === 'posbr' ? (pk => / - Brasil [ABC]$/.test(pk)) : (() => true);
    const acc = {};
    for (const pk in base.jogadores) { if (!ok(pk)) continue; base.jogadores[pk].forEach(([id, v]) => { if (typeof v !== 'number') return; const a = acc[id] || (acc[id] = [0, 0, -Infinity]); a[0] += v; a[1]++; if (v > a[2]) a[2] = v; }); }
    ref = {}; Object.keys(acc).forEach(id => { const a = acc[id]; ref[id] = [a[0] / a[1], a[2]]; });
    cacheRecoorte[ch] = ref;
  }
  return linhas.map(([id, v, med, mx]) => ref[id] ? [id, v, ref[id][0], Math.max(ref[id][1], v)] : [id, v, med, mx]);
}

/* indicadores do export colado: valor do jogador; média e melhor da mesma liga × posição (tirados de quem já está no kpis) */
async function kpisColados(j, dc, modo) {
  if (!cachePosKpis[j.p]) cachePosKpis[j.p] = fetch('dados/kpis/' + j.p + '.json' + (window.__verDados ? '?v=' + window.__verDados : '')).then(r => (r.ok ? r.json() : null)).catch(() => null);
  const base = await cachePosKpis[j.p]; if (!base) return null;
  const nk = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').replace(/golos/g, 'gols').replace(/golo/g, 'gol').replace(/accoes/g, 'acoes').trim();   /* mantém o % ("Accurate passes" ≠ "Accurate passes, %"); PT de Portugal = PT do Brasil */
  const raw = {}; Object.keys(dc.tec_raw).forEach(k => raw[nk(k)] = dc.tec_raw[k]);
  const G = (...ns) => { for (const n of ns) { const v = raw[nk(n)]; const x = typeof v === 'number' ? v : parseFloat(String(v ?? '').replace(',', '.')); if (isFinite(x)) return x; } return null; };
  const X = (a, b) => (a != null && b != null) ? Math.round(a * b) / 100 : null;   /* volume/90 × % certos = certos/90 (como o Portal) */
  const liga = ligaApp(dc.liga || j.l);
  const ref = {};   /* id → [média, melhor] da liga */
  for (const pk in base.jogadores) { if (!pk.endsWith(' - ' + liga)) continue; base.jogadores[pk].forEach(([id, v, med, mx]) => { if (!ref[id]) ref[id] = [med, mx]; }); if (Object.keys(ref).length >= base.kpis.length) break; }
  const linhas = [];
  /* cada indicador da ficha a partir do export colado — inglês ou português, e os "certos /90"
     que o Portal deriva (volume × %); antes só batia nome inglês exato e o técnico em PT não aparecia */
  const C = {
    'Duelos /90': () => G('Duels per 90', 'Duelos/90'),
    'Duelos ganhos /90': () => G('Duels won per 90') ?? X(G('Duels per 90', 'Duelos/90'), G('Duels won, %', 'Duelos ganhos, %')),
    'Duelos %': () => G('Duels won, %', 'Duelos ganhos, %'),
    'Duelos def. /90': () => G('Defensive duels won per 90') ?? X(G('Defensive duels per 90', 'Duelos defensivos/90'), G('Defensive duels won, %', 'Duelos defensivos ganhos, %')),
    'Duelos def. %': () => G('Defensive duels won, %', 'Duelos defensivos ganhos, %'),
    'Aéreos ganhos /90': () => G('Aerial duels won per 90') ?? X(G('Aerial duels per 90', 'Duelos aéreos/90'), G('Aerial duels won, %', 'Duelos aéreos ganhos, %')),
    'Aéreos %': () => G('Aerial duels won, %', 'Duelos aéreos ganhos, %'),
    'Interceptações (PAdj)': () => G('PAdj Interceptions', 'Interceções ajust. à posse', 'Interceptações ajust. à posse'),
    'Amarelos /90': () => G('Yellow cards per 90', 'Cartões amarelos/90'),
    'Ações ofensivas /90': () => G('Successful attacking actions per 90', 'Acções atacantes com sucesso/90', 'Ações atacantes com sucesso/90'),
    'Remates /90': () => G('Shots per 90', 'Remates/90', 'Finalizações/90'),
    'Remates no alvo %': () => G('Shots on target, %', 'Remates à baliza, %', 'Finalizações no alvo, %'),
    'Remates no alvo': () => G('Accurate shots on target') ?? X(G('Shots per 90', 'Remates/90', 'Finalizações/90'), G('Shots on target, %', 'Remates à baliza, %', 'Finalizações no alvo, %')),
    'Dribles certos /90': () => G('Successful dribbles per 90') ?? X(G('Dribbles per 90', 'Dribles/90'), G('Successful dribbles, %', 'Dribles com sucesso, %')),
    'Dribles %': () => G('Successful dribbles, %', 'Dribles com sucesso, %'),
    'Duelos ofens. /90': () => G('Ofensive duels won per 90', 'Offensive duels won per 90') ?? X(G('Offensive duels per 90', 'Duelos ofensivos/90'), G('Offensive duels won, %', 'Duelos ofensivos ganhos, %')),
    'Toques na área /90': () => G('Touches in box per 90', 'Toques na área/90'),
    'Corridas prog. /90': () => G('Progressive runs per 90', 'Corridas progressivas/90'),
    'Acelerações /90': () => G('Accelerations per 90', 'Acelerações/90'),
    'Passes recebidos /90': () => G('Received passes per 90', 'Passes recebidos/90'),
    'Deep completions /90': () => G('Deep completions per 90'),
    'Faltas sofridas /90': () => G('Fouls suffered per 90', 'Faltas sofridas/90'),
    'Passes /90': () => G('Passes per 90', 'Passes/90'),
    'Passes certos': () => X(G('Passes per 90', 'Passes/90'), G('Accurate passes, %', 'Passes certos, %')),
    'Passes certos %': () => G('Accurate passes, %', 'Passes certos, %'),
    'Passes à frente': () => X(G('Forward passes per 90', 'Passes para a frente/90'), G('Accurate forward passes, %', 'Passes para a frente certos, %')),
    'Passes longos %': () => G('Accurate long passes, %', 'Passes longos certos, %'),
    'Smart passes': () => X(G('Smart passes per 90', 'Passes inteligentes/90'), G('Accurate smart passes, %', 'Passes inteligentes certos, %')),
    'Passes em profundidade': () => X(G('Through passes per 90', 'Passes em profundidade/90'), G('Accurate through passes, %', 'Passes em profundidade certos, %')),
    'Cruzamentos certos': () => X(G('Crosses per 90', 'Cruzamentos/90'), G('Accurate crosses, %', 'Cruzamentos certos, %')),
    'Cruzamentos %': () => G('Accurate crosses, %', 'Cruzamentos certos, %'),
    'Passes ao último terço': () => X(G('Passes to final third per 90', 'Passes para terço final/90', 'Passes para o terço final/90'), G('Accurate passes to final third, %', 'Passes certos para terço final, %', 'Passes certos para o terço final, %')),
    'Passes à área': () => X(G('Passes to penalty area per 90', 'Passes para a área de penálti/90', 'Passes para a área/90'), G('Accurate passes to penalty area, %', 'Passes precisos para a área de penálti, %', 'Passes certos para a área, %')),
    'Passes progressivos': () => X(G('Progressive passes per 90', 'Passes progressivos/90'), G('Accurate progressive passes, %', 'Passes progressivos certos, %')),
    'Gols /90': () => G('Goals per 90', 'Golos/90'),
    'Gols s/ pênalti /90': () => G('Non-penalty goals per 90', 'Golos sem ser por penálti/90', 'Gols sem pênalti/90'),
    'xG /90': () => G('xG per 90', 'Golos esperados/90'),
    'Conversão %': () => G('Goal conversion, %', 'Golos marcados, %'),
    'Assistências /90': () => G('Assists per 90', 'Assistências/90'),
    'xA /90': () => G('xA per 90', 'Assistências esperadas/90'),
    '2ª assistência /90': () => G('Second assists per 90', 'Segundas assistências/90'),
    '3ª assistência /90': () => G('Third assists per 90', 'Terceiras assistências/90'),
  };
  base.kpis.forEach(([g, rot], id) => {
    const en = KPI_EN[rot] || rot;
    let v = C[rot] ? C[rot]() : null;
    if (v == null) v = G(en, rot);
    if (v == null) return;
    const r = ref[id] || [null, null];
    linhas.push([id, v, r[0], r[1] != null ? Math.max(r[1], v) : v]);
  });
  if (!linhas.length) return null;
  /* a régua escolhida no seletor vale também para o colado; na "liga dele", o que faltar
     (liga fora do ranking, como o Paraguai) vem da Série B */
  const semRef = linhas.some(l => l[2] == null);
  const out = (modo && modo !== 'posliga') ? kpisRecoorte(base, linhas, modo)
    : semRef ? kpisRecoorte(base, linhas, 'posb').map((l, i) => linhas[i][2] == null ? l : linhas[i]) : linhas;
  /* só os indicadores que a posição usa no ranking (os que têm média na coorte), como na ficha de quem está na base */
  const usadas = out.filter(l => l[2] != null);
  return { ok: true, periodo: 'colado ' + (dc.em || ''), nomes: base.kpis, linhas: usadas.length ? usadas : out, colado: true };
}

/* coorte para os indicadores que nao vem do kpis (notas e fisico) */
const cacheCoorte = {};
function coorte(j, modo) {
  const ch = modo + '|' + j.p + '|' + (modo === 'posliga' ? j.l : '');
  if (cacheCoorte[ch]) return cacheCoorte[ch];
  let lista = BASE.filter(x => x.p === j.p);
  if (modo === 'posbr') lista = lista.filter(x => x.l.startsWith('Brasil'));
  else if (modo === 'posb') lista = lista.filter(x => x.l === 'Brasil B');
  else if (modo === 'posliga') lista = lista.filter(x => x.l === j.l);
  cacheCoorte[ch] = lista;
  return lista;
}
function estat(lista, campo) {
  const vs = lista.map(x => x[campo]).filter(v => typeof v === 'number' && !isNaN(v));
  if (!vs.length) return null;
  const soma = vs.reduce((s, v) => s + v, 0);
  return { media: soma / vs.length, max: Math.max.apply(null, vs) };
}

/* Uma linha da ficha, na mesma leitura do Ranking:
   rotulo · valor · barra de 0 ao melhor da coorte · media · melhor.
   Verde acima da media, vermelho abaixo, azul quando o jogador e o lider. */
/* indicadores em que MENOS é melhor (faltas cometidas, cartões): o "melhor" do arquivo é o máximo da coorte, então a
   cor e o radar se invertem — fazer mais falta que a média é vermelho, não verde (07/10) */
const menorMelhorInd = rot => /^(fouls per 90|faltas \/90|faltas por 90|faltas\/90|amarelos|yellow cards|cartões|red cards|vermelhos)/i.test(String(rot || '').trim());
/* visão nova (18/10): amarelo = até 10% abaixo da média; ● = fundamental da posição (conta na seta do card) */
let FUND_FICHA = null;
const fundMarca = rot => (FUND_FICHA && FUND_FICHA.has(String(rot).replace(/ ↓$/, '')) ? '<i class="sf-f" title="Fundamental: conta na seta do card">●</i>' : '');
function linhaInd(rot, valor, media, melhor, casas) {
  if (typeof valor !== 'number' || isNaN(valor)) return '';
  const VN = !!window.VISAO_NOVA;
  if (menorMelhorInd(rot)) {
    const alvo = Math.max(melhor || 0, valor, 0.0001), f = n => (typeof n === 'number' ? n.toFixed(casas).replace('.', ',') : '—');
    const classe = media == null ? 'acima' : valor <= media ? 'acima' : (VN && valor <= media * 1.1) ? 'perto' : 'abaixo';
    return '<div class="fi-linha ' + classe + '" title="' + esc(rot) + ': ' + f(valor) + ' · média ' + f(media) + ' · aqui MENOS é melhor (maior da coorte ' + f(melhor) + ')">' +
      '<span class="rot">' + fundMarca(rot) + esc(rot) + ' ↓</span><span class="val">' + f(valor) + '</span>' +
      '<span class="fi-barra"><i style="width:' + Math.max(0, Math.min(100, valor / alvo * 100)).toFixed(1) + '%"></i>' +
      (media != null ? '<span class="marca" style="left:' + Math.max(0, Math.min(100, media / alvo * 100)).toFixed(1) + '%"></span>' : '') + '</span>' +
      '<span class="med">' + f(media) + '</span><span class="mx">—</span></div>';
  }
  const alvo = Math.max(melhor || 0, valor, 0.0001);
  const pct = Math.max(0, Math.min(100, valor / alvo * 100));
  const pctMed = Math.max(0, Math.min(100, (media || 0) / alvo * 100));
  const lider = melhor != null && melhor > 0 && valor >= melhor - 1e-9;
  const classe = lider ? 'lider' : (media == null || valor >= media) ? 'acima' : (VN && valor >= media * 0.9) ? 'perto' : 'abaixo';
  const f = n => (typeof n === 'number' ? n.toFixed(casas).replace('.', ',') : '—');
  return '<div class="fi-linha ' + classe + '" title="' + esc(rot) + ': ' + f(valor) +
      ' · média ' + f(media) + ' · melhor ' + f(melhor) + '">' +
    '<span class="rot">' + fundMarca(rot) + esc(rot) + '</span>' +
    '<span class="val">' + f(valor) + '</span>' +
    '<span class="fi-barra"><i style="width:' + pct.toFixed(1) + '%"></i>' +
      (media != null ? '<span class="marca" style="left:' + pctMed.toFixed(1) + '%"></span>' : '') +
    '</span>' +
    '<span class="med">' + f(media) + '</span>' +
    '<span class="mx">' + f(melhor) + '</span>' +
  '</div>';
}

/* Monta as tres partes da ficha (cabecalho, indicadores, rodape) para quem quiser
   exibir: o painel abaixo do campo ou a linha expandida dentro da busca. */
/* ---------------- radar da ficha, na leitura do Ranking ----------------
   Um eixo por grupo de indicadores. O valor do eixo e a media, dentro do grupo, da
   posicao de cada indicador entre 0 e o melhor da coorte — a mesma conta que a
   barrinha de `linhaInd` ja desenha, so que resumida. Dois poligonos: o jogador e a
   media da coorte, como no radar do Ranking. */
const RADAR_EIXOS = ['Defesa', 'Ataque', 'Passe', 'Decisão (DGP)', 'Físico'];
const RADAR_ROT = { 'Decisão (DGP)': 'DGP', 'Físico': 'Físico' };

function radarSVG(eixos, tam) {
  /* a caixa e mais larga que alta de proposito: os rotulos laterais ("Físico",
     "Passe") saem para fora do circulo e, num viewBox quadrado, o da esquerda
     aparecia cortado como "ísico" */
  const larg = tam + 76;
  const cx = larg / 2, cy = tam / 2, R = tam / 2 - 26, N = eixos.length;
  const ang = i => -Math.PI / 2 + i * 2 * Math.PI / N;
  const pt = (i, r) => [cx + r * Math.cos(ang(i)), cy + r * Math.sin(ang(i))];
  const pol = (f, extra) => '<polygon points="' + eixos.map((_, i) =>
    pt(i, R * f).map(v => v.toFixed(1)).join(',')).join(' ') + '" ' + extra + '/>';

  let g = '';
  [0.25, 0.5, 0.75, 1].forEach(f => { g += pol(f, 'fill="none" class="rd-grade"'); });
  eixos.forEach((e, i) => {
    const [x, y] = pt(i, R);
    g += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' +
         y.toFixed(1) + '" class="rd-grade"/>';
    const [lx, ly] = pt(i, R + 15);
    const anc = Math.abs(lx - cx) < 6 ? 'middle' : (lx < cx ? 'end' : 'start');
    g += '<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="' + anc +
         '" dominant-baseline="middle" class="rd-rot">' + esc(e.rot) + '</text>';
  });
  const area = (chave, cls) => '<polygon points="' + eixos.map((e, i) =>
    pt(i, R * Math.max(0, Math.min(100, e[chave] || 0)) / 100).map(v => v.toFixed(1)).join(',')
    ).join(' ') + '" class="' + cls + '"/>';
  return '<svg viewBox="0 0 ' + larg + ' ' + tam + '" class="rd-svg">' + g +
    area('med', 'rd-coorte') + area('val', 'rd-jog') + '</svg>';
}

/* porGrupo: grupo -> [[rotulo, valor, media, melhor], ...] */
function radarDaFicha(porGrupo, nomeJog) {
  const eixos = [];
  RADAR_EIXOS.forEach(g => {
    const linhas = porGrupo[g];
    if (!linhas || !linhas.length) return;
    const rel = (k) => {
      const vs = linhas.map(l => {
        const mx = l[3];
        if (typeof l[k] !== 'number' || typeof mx !== 'number' || mx <= 0) return null;
        const x = Math.max(0, Math.min(100, l[k] / mx * 100));
        return menorMelhorInd(l[0]) ? 100 - x : x;   /* faltas/cartões: menos é melhor */
      }).filter(v => v != null);
      return vs.length ? vs.reduce((a, v) => a + v, 0) / vs.length : null;
    };
    const val = rel(1), med = rel(2);
    if (val == null) return;
    eixos.push({ rot: RADAR_ROT[g] || g, val, med: med == null ? 0 : med, n: linhas.length });
  });
  if (eixos.length < 3) return '';
  const tabela = eixos.map(e =>
    '<div class="rd-linha"><span class="r">' + esc(e.rot) + '</span>' +
    '<span class="a">' + Math.round(e.val) + '</span>' +
    '<span class="b">' + Math.round(e.med) + '</span>' +
    '<span class="d ' + (e.val >= e.med ? 'mais' : 'menos') + '">' +
      (e.val >= e.med ? '+' : '') + Math.round(e.val - e.med) + '</span></div>').join('');
  return '<div class="fi-grupo fi-radar"><h4>Radar</h4>' +
    radarSVG(eixos, 172) +
    '<div class="rd-leg">' +
      '<span><i class="jog"></i>' + esc(nomeJog) + '</span>' +
      '<span><i class="coorte"></i>média da coorte</span></div>' +
    '<div class="rd-tab"><div class="rd-linha cab"><span class="r">eixo</span>' +
      '<span class="a">ele</span><span class="b">média</span><span class="d">dif.</span></div>' +
      tabela + '</div>' +
    '<div class="rd-nota">Cada eixo é a média do grupo entre 0 e o melhor da coorte — ' +
      'a mesma escala das barras ao lado.</div></div>';
}

async function montarFicha(j, modo) {
  j = comPosCampo(registroComDados(j));
  /* físico colado à mão (card, estado.dadosJog ou registro manual) entra na ficha no lugar do da base */
  const dc = dadosColados(primaryKey(j), null);
  if (dc && (dc.fis || dc.tec_raw)) {
    const o = Object.assign({}, j);
    if (dc.fis) { Object.keys(dc.fis).forEach(k => { if (dc.fis[k] != null && k !== 'min') o[k] = dc.fis[k]; }); o.fis_src = null; o._colado = dc.em || 'sim'; }
    const mt = dc.tec && dc.tec.min; if (mt) o.min = mt; else if (dc.fis && dc.fis.min) o.min = dc.fis.min;
    if (dc.fis && dc.fis.sc_n && !o.jog) o.jog = dc.fis.sc_n;
    if (o.manual) o.l = ligaApp(o.l);
    if (dc.tec_raw) { o.rk_ok = true; if (dc.tec_raw.Height && !o.alt) o.alt = dc.tec_raw.Height; }
    o._dadosFicha = dc; j = o;
  }
  j = comFisicoDoEstudo(j);
  const lista = coorte(j, modo);
  const ex = ehEstrangeiroBase(j);
  const fx = faixaSalarioTR(j);
  const CONF = { alta: 'confirmado', baixa: 'fonte única', conflito: 'fontes divergem',
                 contestada: 'contestado', sem_fonte: 'sem fonte', manual: 'manual' };

  const titulo = esc(j.nc || j.n) +
    (j.nc && j.nc !== j.n ? ' <span class="apelido">' + esc(j.n) + '</span>' : '') +
    (ex ? ' <span class="selo-ex">' + esc(sigla(j.nac)) + '</span>' : '') +
    (j.emp ? ' <span class="selo-emp" title="emprestado">emprestado</span>' : '');
  /* 18/10 (23h55): time, liga, posição e idade vão para o perfil (junto do nome); aqui ficam só as observações */
  const sub = [(j._eqDe ? 'dados do cadastro ' + j._eqNome + ' (mesmo jogador)' : ''), (j._posBase ? 'comparado como ' + sig(j.p) + ', a posição no campograma (cadastro: ' + sig(j._posBase) + ')' : ''),
    (j.pw ? j.pw : ''), (j.rk && !j._posBase ? '#' + j.rk + ' da liga na posição' : ''), (j.rk_ok ? '' : 'sem indicadores (minutagem baixa)')].filter(Boolean).join(' · ');

  /* 18/10 — altura, pé, valor e contrato que faltam no cadastro: banco do Transfermarkt e levantamento dos cards manuais */
  const pf = await perfilExtraDe(j);
  /* 18/10 (23h55) — perfil no topo: foto (Transfermarkt), nome e, colado embaixo, time · liga · posição · idade */
  const POS_NOME = { GOL: 'Goleiro', LD: 'Lateral-direito', LE: 'Lateral-esquerdo', ZD: 'Zagueiro (dir.)', ZE: 'Zagueiro (esq.)', VOL: 'Volante', MED: 'Meio-campista', MEI: 'Meia', ED: 'Ponta-direita', EE: 'Ponta-esquerda', CA: 'Centroavante' };
  const ini = String(j.nc || j.n || '?').split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const perfil = '<div class="fi-perfil">' +
    (pf && pf.foto ? '<img class="fi-foto" src="' + esc(pf.foto) + '" alt="" referrerpolicy="no-referrer" onerror="this.outerHTML=\'<span class=&quot;fi-foto vazia&quot;>' + esc(ini) + '</span>\'">' : '<span class="fi-foto vazia">' + esc(ini) + '</span>') +
    '<div class="fi-pdados"><div class="fi-pnome">' + titulo + '</div><div class="fi-pinfo">' +
    [(pf && pf.clubeId ? '<img class="fi-escudo" src="https://tmssl.akamaized.net/images/wappen/normquad/' + esc(pf.clubeId) + '.png" alt="" referrerpolicy="no-referrer" onerror="this.remove()">' : '') + (pf && pf.clube && pf.clubeId ? esc(pf.clube) + (tipoNorm(pf.clube) !== tipoNorm(j.t || '') && j.t ? ' <small class="fi-antes" title="clube no cadastro do app">(no cadastro: ' + esc(j.t) + ')</small>' : '') : esc(j.t || '—')), esc(j.l || ''), esc(POS_NOME[j.p] || sig(j.p)), j.id_ ? '<b>' + j.id_ + '</b> anos' + (dataNascBR(pf && pf.nasc) ? ' <small class="fi-nasc" title="data de nascimento (' + esc(pf.fonte || '') + ')">· nasc. ' + dataNascBR(pf.nasc) + '</small>' : '') : (dataNascBR(pf && pf.nasc) ? 'nasc. ' + dataNascBR(pf.nasc) : '')].filter(Boolean).join(' <i>·</i> ') + '</div></div></div>';
  /* 20/10/2026 — emprestado (Transfermarkt): dois contratos, o do empréstimo e o vínculo com o clube dono (pedido do Henrique) */
  const brIso = t => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(t || '').trim()); return m ? m[3] + '-' + m[2] + '-' + m[1] : ''; };
  const EMP = pf && pf.emp && pf.emp.de ? pf.emp : null;
  const empIni = EMP ? brIso(EMP.ct) : '', empDono = EMP ? brIso(EMP.cta) : '';
  const cabeca = [
    ...(EMP ? [
      ['Empréstimo até', mesAno(empIni) || '—', 'no ' + (EMP.cl || j.t || '') + ' · depois volta ao ' + EMP.de + ' · Transfermarkt', ''],
      ['Contrato com o ' + EMP.de, mesAno(empDono) || '—', (empDono && empDono.slice(0, 7) <= FS_LIVRE_ATE ? 'termina até jan/2027 · pode vir livre · ' : '') + 'clube dono do vínculo · Transfermarkt', empDono && empDono.slice(0, 7) <= FS_LIVRE_ATE ? ' ct-livre' : ''],
    ] : []),
  ].concat(EMP ? [] : [
    ['Contrato', mesAno(j.ct) || (pf && pf.contrato && !/^(livre|sem clube)/i.test(j.t || '') ? mesAno(pf.contrato) : '') || (/^(livre|sem clube)/i.test(j.t || '') ? 'livre' : '—'), ((j.ct || (pf && pf.contrato && !/^(livre|sem clube)/i.test(j.t || '') ? pf.contrato : '') || '').slice(0, 7) <= FS_LIVRE_ATE && (j.ct || (pf && pf.contrato)) ? 'termina até jan/2027 · pode vir livre · ' : '') + (j.ctc ? (CONF[j.ctc] || j.ctc) +
      (j.ctf && j.ctf.length ? ' · ' + j.ctf.join(', ') : '') : ''),
     /* 20/10/2026 — contrato que termina até jan/2027 ganha destaque verde (pedido do Henrique) */
     (((j.ct || (pf && pf.contrato && !/^(livre|sem clube)/i.test(j.t || '') ? pf.contrato : '') || '').slice(0, 7)) || 'z') <= FS_LIVRE_ATE || /^(livre|sem clube)/i.test(j.t || '') ? ' ct-livre' : ''],
  ]).concat([
    /* 18/10 (23h50): saem salário estimado e jogos · minutos (pedido do Henrique) */
    ['Altura', (j.alt || (pf && pf.alt)) ? (j.alt || pf.alt) + ' cm' : '—', !j.alt && pf && pf.alt ? pf.fonte : ''],
    ['Pé', j.pe || (pf && pf.pe) || '—', !j.pe && pf && pf.pe ? pf.fonte : ''],
    ['Nacionalidade', (pf && pf.nac) || j.nac || '—', ''],
    /* O valor de mercado é em EURO, e esta linha imprimia com brl() — rotulava euro como
       real. Agora mostra o do Transfermarkt quando existe (mais novo e mais coberto) e,
       abaixo, o do Wyscout como segunda fonte, os dois com €. */
    ['Valor de mercado',
     (vmFicha => vmFicha != null ? eur(vmFicha, true) : (j.mv ? eur(j.mv, true) : (pf && pf.valor ? eur(pf.valor, true) : '—')))(
        valorMercado({ nome: j.n || j.nome, clube: j.t || j.clube })),
     (j.mv ? 'Wyscout ' + eur(j.mv, true) : '') + (j.xtv ? ' · xTV ' + eur(j.xtv, true) : '')],
  ]).map(([r, v, obs, cls]) => '<div class="fi-dado' + (cls || '') + '"><div class="r">' + r + '</div>' +
    '<div class="v' + (String(v).length > 9 ? ' pq' : '') + '">' + esc(v) + '</div>' +
    (obs ? '<div class="o">' + esc(obs) + '</div>' : '') + '</div>').join('');

  const dados = await kpisDe(j, modo);
  try { const pc0 = posNoCampograma(j._eqDe || primaryKey(j), j._eqDe ? j._eqId : j.id), p0 = (pc0 && pc0 !== 'GOL' && j.p !== 'GOL') ? pc0 : j.p;
    FUND_FICHA = (window.VISAO_NOVA && typeof window.subidaFundRots === 'function') ? window.subidaFundRots(p0) : null; } catch (e) { FUND_FICHA = null; }
  let colunas = '';
  const porGrupo = {};
  if (dados && dados.ok) {
    dados.linhas.forEach(([id, v, med, mx]) => {
      const [grupo, rot] = dados.nomes[id];
      (porGrupo[grupo] = porGrupo[grupo] || []).push([rot, v, med, mx]);
    });
    GRUPOS_FICHA.forEach(g => {
      const linhas = porGrupo[g];
      if (!linhas || !linhas.length) return;
      const casas = g === 'Decisão (DGP)' ? 2 : 1;
      colunas += '<div class="fi-grupo"><h4>' + g + '</h4>' +
        linhas.map(([rot, v, med, mx]) => linhaInd(rot, v, med, mx, casas)).join('') + '</div>';
    });
  }
  /* 18/10 — os indicadores que o ranking não usa nesta posição, à parte (base da aba Subida, Wyscout ≥ 900 min):
     dá para ver o jogador inteiro, sem misturar com os do ranking da posição */
  let outrosFicha = '';
  try {
    const ou = typeof window.subidaOutros === 'function' ? window.subidaOutros(j, dados, modo) : [];
    if (ou.length) {
      outrosFicha = '<details class="fi-outros" open><summary>Outros indicadores <b>' + ou.length + '</b> <small>fora do ranking da posição · Wyscout, temporada da base (≥ 900 min) · mesma coorte da ficha</small></summary><div class="fi-outros-g">' +
        GRUPOS_FICHA.map(g => { const ls = ou.filter(x => x.grupo === g); return ls.length ? '<div class="fi-grupo"><h4>' + g + '</h4>' + ls.map(x => linhaInd(x.rot + (x.nm ? ' ~' : ''), x.v, x.med, x.mx, x.casas)).join('') + '</div>' : ''; }).join('') + '</div></details>';
    }
  } catch (e) { outrosFicha = ''; }
  if (dados && dados.ok) { /* nada: as colunas já foram montadas acima */
  } else {
    const dcF = j._dadosFicha;
    const msg = dcF && dcF.tec_raw
      ? 'o técnico colado não trouxe nenhuma coluna reconhecida (' + esc(Object.keys(dcF.tec_raw).slice(0, 6).join(', ')) + '…). Envie o export de jogadores do Wyscout (xlsx ou csv) em “✎ físico/técnico colados”.'
      : dcF
        ? 'só o físico foi colado. Para os indicadores técnicos, envie o export do Wyscout (xlsx ou csv) em “✎ físico/técnico colados”.'
        : 'este jogador não tem indicadores no ranking — o cadastro vem do levantamento de fim de contrato (Transfermarkt). Envie o técnico do Wyscout em “+ físico/técnico”.';
    colunas += '<div class="fi-grupo"><h4>Indicadores</h4><div class="fi-sem">' + msg + '</div></div>';
  }

  /* 5a coluna: fisico do SkillCorner, comparado com a mesma coorte */
  let colFis = '';
  /* físico vindo da Série B (outra temporada, fis_src) é comparado com a Série B, não com a liga atual dele */
  const listaFis = (j.fis_src && modo === 'posliga') ? coorte(j, 'posb') : lista;
  FISICO.forEach(([campo, rot, casas]) => {
    if (typeof j[campo] !== 'number') return;
    const e = estat(listaFis, campo);
    if (!e) return;
    colFis += linhaInd(rot, j[campo], e.media, e.max, casas);
    (porGrupo['Físico'] = porGrupo['Físico'] || []).push([rot, j[campo], e.media, e.max]);
  });
  /* fis_src: o fisico veio da base do estudo V2 (Serie B de outra temporada), preenchido
     pelo preparar_base.py — nao e do clube atual, e a ficha diz isso em cima dos numeros */
  colunas += '<div class="fi-grupo"><h4>Físico (SkillCorner)</h4>' +
    (j._estudo ? '<div class="fi-src" title="O cadastro deste jogador não tem físico na base do app; estes números são os do estudo (SkillCorner da Série B), casados pelo nome, clube, posição e idade">físico do estudo: ' + esc(j._estudo) + '</div>' : '') +
    (j._colado ? '<div class="fi-src" title="Físico colado à mão (SkillCorner), não o da base">físico colado à mão' + (j._colado !== 'sim' ? ' em ' + esc(j._colado) : '') + (j.sc_n ? ' · ' + j.sc_n + ' jogos' : '') + '</div>' : '') +
    (j.fis_src && colFis ? '<div class="fi-src" title="Preenchido pela base do estudo Santa Cruz V2: ' +
      'é o físico de outra temporada e de outro clube, não do atual">físico de ' + esc(j.fis_src) +
      (j.sc_n ? ' · ' + j.sc_n + ' jogos' : '') + '</div>' : '') +
    (colFis || '<div class="fi-sem">sem tracking para este jogador</div>') + '</div>';

  /* o radar entra na frente das colunas: e o resumo delas */
  const radar = radarDaFicha(porGrupo, j.n);

  const VN = !!window.VISAO_NOVA;
  let corpo = '<div class="fi-grid">' + radar + colunas + '</div>' + (VN ? '' : outrosFicha) +
    '<div class="fi-leg">' +
      '<span><i class="v"></i>acima da média</span>' +
      (VN ? '<span><i class="am"></i>até 10% abaixo</span>' : '') +
      '<span><i class="r"></i>abaixo</span>' +
      (VN ? '<span><b class="sf-f">●</b> fundamental — conta na seta do card</span>' : '') +
      '<span><i class="a"></i>líder da coorte</span>' +
      '<span><i class="m"></i>média da coorte</span>' +
      '<span class="num-leg">média</span>' +
      '<span class="num-leg forte">melhor</span>' +
    '</div>';
  /* quadro "Quem sobe × quem cai" (static/subida.js): os indicadores da posição contra a régua do estudo */
  const posCampoF = posNoCampograma(j._eqDe || primaryKey(j), j._eqDe ? j._eqId : j.id);
  const jSub = (posCampoF && posCampoF !== 'GOL' && j.p && j.p !== 'GOL' && posCampoF !== j.p) ? Object.assign({}, j, { p: posCampoF, _posBase: j.p }) : j;
  const compSobe = VN && fichaComp() === 'sobe';
  const quadroSubida = VN ? '' : (typeof window.subidaQuadro === 'function') ? window.subidaQuadro(jSub, dados) : '';
  if (compSobe && typeof window.subidaFicha === 'function') { const q = window.subidaFicha(jSub, dados, { fisico: fisicoSerieBHtml(jSub) }); if (q) corpo = q; }

  const rodape = compSobe ? 'Comparado com a média e o melhor da Série B na posição (' + sig(jSub.p) + '). Fundamentais (●) = os que separam quem sobe de quem cai na Série B 2022–2025; ◆ = os da letra física. O botão ao lado de “físico/técnico” troca para a liga dele.' : 'Comparado com ' + milhar(lista.length) + ' jogadores de ' + sig(j.p) +
    (modo === 'posbr' ? ' nas ligas brasileiras' : modo === 'posb' ? ' da Série B' : modo === 'posliga' ? ' da ' + j.l : ' de todas as ligas') +
    ' · período ' + (dados && dados.periodo ? dados.periodo : 'ago26');

  /* AMOSTRA CURTA. A ficha inteira — barra, média, melhor, radar — e lida contra a coorte
     da posicao na liga do jogador. Em liga pequena essa coorte encolhe: das 724 combinacoes
     liga×posicao da base, 39 tem 20 jogadores ou menos e uma tem 4. Ai "acima da media" quer
     dizer "acima de outros seis", e um unico nome puxa o "melhor" da regua para onde quiser.
     O numero sempre esteve no rodape, mas em letra miuda, no pe, depois de toda a leitura —
     tarde demais para mudar a conclusao de quem ja leu. O aviso sobe para o topo, junto do
     seletor de com-quem-comparar, que e justamente o que resolve: trocar para Brasil A/B/C
     ou para todas as ligas devolve uma regua com gente suficiente. */
  const nCo = lista.length;
  const aviso = nCo >= 30 ? '' :
    '<span class="fi-amostra ' + (nCo < 12 ? 'grave' : '') + '"' +
    ' title="' + esc('Toda a leitura desta ficha (barra, média, melhor e radar) sai desta coorte. ' +
      'Com ' + nCo + ' jogador' + (nCo === 1 ? '' : 'es') + ', um nome sozinho move a média e o melhor. ' +
      'Troque o comparativo acima para Série B, Brasil A/B/C ou todas as ligas.') + '">' +
    (nCo < 12 ? '⚠ amostra de ' + nCo : 'amostra curta · ' + nCo) + '</span>';

  /* faixa de resumo no topo da ficha: letra do tipo físico (A/B/C) e selo de subida com a contagem */
  let resumoF = '', resFis = '', resTec = '';
  try {
    const jl = jSub.p !== 'GOL' ? jSub : null;
    if (jl) {
      const L0 = tipoLetra(jl), Lm = L0 && tipoMais(jl), L = L0 ? (Lm ? 'A+' : L0) : null, tx = L0 ? { tipo: tipoNome(jl) } : null;
      const pref = (window.CONSULTA && CONSULTA.pref && CONSULTA.pref[jl.p]) || [];
      const s = (typeof window.subidaSeloInfo === 'function') ? window.subidaSeloInfo(jl, dados) : null;
      const leit = { v: 'acima — atende 60% ou mais', a: 'médio — atende de 35% a 60%', r: 'abaixo — atende menos de 35%', n: 'faltam dados' };
      resFis =
        '<div class="fi-res"><span class="fi-res-l tipo-' + (Lm ? 'Ap' : (L || 'nd')) + '">' + (L || '?') + '</span><div><b>Tipo físico ' + (L || 'sem letra') + '</b><small>' +
          (tx && tx.tipo ? esc(tx.tipo) + (Lm ? ' — A com volume (o perfil completo)' : L0 === 'A' ? ' — o tipo A da posição' : ' — o A da posição é ' + esc(jl.p === 'MED' ? 'o motor de volume' : pref.join(' / '))) : 'sem rastreio físico suficiente (5 jogos)') + '</small></div></div>';
        resTec = (s && s.conta ? '<div class="fi-res" title="' + esc(s.html ? (s.html.match(/title="([^"]*)"/) || [])[1] || '' : '') + '"><span class="fi-res-l sel-' + s.c + (s.top ? ' sel-top' : '') + '">' + ({ v: '▲', a: '↔', r: '▼', n: '?' })[s.c] + '</span><div><b>Técnico: ' + (s.c === 'n' ? 'faltam dados' : '<i>' + s.verde + '</i> de <i>' + s.com + '</i> fundamentais no nível de quem sobe ou acima') + '</b><small>' +
          '<span class="sf-n v">' + s.verde + '</span> no nível · <span class="sf-n a">' + s.amarelo + '</span> até 10% abaixo · <span class="sf-n r">' + s.vermelho + '</span> abaixo' + (s.com < s.n ? ' · ' + (s.n - s.com) + ' sem dado' : '') + ' · ' + ({ v: 'no nível de quem sobe', a: 'entre quem sobe e quem cai', r: 'no nível de quem cai', n: '' })[s.c] + '</small></div></div>'
        : s && s.nova ? '<div class="fi-res"><span class="fi-res-l sel-' + s.c + (s.top ? ' sel-top' : '') + '">' + ({ v: '▲', a: '↔', r: '▼', n: '?' })[s.c] + '</span><div><b>Técnico: ' + (s.c === 'n' ? 'faltam dados' : 'nota <i>' + (s.nota > 0 ? '+' : '') + s.nota.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</i> — ' + ({ v: 'no nível de quem sobe', a: 'entre quem sobe e quem cai', r: 'no nível de quem cai' })[s.c]) + '</b><small>' +
          s.grupos.map(g => esc(g.g) + ' ' + (g.z == null ? '—' : (g.z > 0 ? '+' : '') + g.z.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })) + ' (' + Math.round(100 * g.w / s.pesoTot) + '%)').join(' · ') +
          (s.com < s.n ? ' · ' + (s.n - s.com) + ' de ' + s.n + ' sem dado' : '') + ' · régua ' + esc(s.regua) + '</small></div></div>'
        : s ? '<div class="fi-res"><span class="fi-res-l sel-' + s.c + (s.top ? ' sel-top' : '') + '">' + ({ v: '▲', a: '↔', r: '▼', n: '?' })[s.c] + '</span><div><b>Subida: ' + (s.c === 'n' ? 'faltam dados' : 'atende <i>' + s.ok + '</i> de <i>' + s.com + '</i> fundamentais' + (s.com ? ' (' + Math.round(s.ok / s.com * 100) + '%)' : '')) + '</b><small>' +
          leit[s.c] + (s.c !== 'n' && s.com < s.n ? ' · ' + (s.n - s.com) + ' sem dado' : '') + ' · régua de ' + esc(s.posNome) + '</small></div></div>' : '');
      /* 24/10 (Henrique: "deixar claro de onde vêm o físico e o técnico e qual é o período, sempre"): uma linha embaixo do
         tipo físico e outra embaixo da seta técnica, com a fonte e o recorte */
      const br = iso => iso ? String(iso).slice(8, 10) + '/' + String(iso).slice(5, 7) + '/' + String(iso).slice(0, 4) : '';
      const mil = v => (Number(v) || 0).toLocaleString('pt-BR');
      const au = (dc && dc.auto) || null;
      let pFis = '', pTec = '';
      if (dc && dc.fis && au && au.sc_desde) pFis = 'SkillCorner · desde ' + br(au.sc_desde) + (au.sc_jogos ? ' · ' + au.sc_jogos + ' jogos com 60+ min' : '') + ' · buscado em ' + br(au.em);
      else if (dc && dc.fis) pFis = 'SkillCorner · colado à mão' + (dc.fis_em || dc.em ? ' em ' + br(dc.fis_em || dc.em) : '') + (dc.fis.sc_n ? ' · ' + dc.fis.sc_n + ' jogos' : '');
      else if (j.fis_rec) pFis = 'SkillCorner · ' + (/^[a-z]{3}\d{2}$/.test(j.fis_rec) ? 'recorte de ' + j.fis_rec.replace(/^([a-z]{3})(\d{2})$/, '$1/$2') + ' (temporada atual da liga)' : j.fis_rec) + (j.sc_n ? ' · ' + j.sc_n + ' jogos' : '') + (j.sc_min ? ' · ' + mil(j.sc_min) + ' min por jogo' : '');   /* 27/11: atualizar_fisico_nov26.py / atualizar_fisico_banco.py */
      else if (j.fis_src) pFis = 'SkillCorner · ' + j.fis_src + ' (outra temporada)' + (j.sc_n ? ' · ' + j.sc_n + ' jogos' : '');
      else if (j._estudo) pFis = 'SkillCorner · estudo Série B 2022–25 (' + j._estudo + ')';
      else if (typeof j.psv === 'number') pFis = 'SkillCorner · base do ranking (recorte de jun/26)' + (j.sc_n ? ' · ' + j.sc_n + ' jogos' : '') + (j.sc_min ? ' · ' + mil(j.sc_min) + ' min por jogo' : '');
      if (pFis && j.obr_gi && j.obr_gi.ed) pFis += ' · corridas sem bola: ' + j.obr_gi.ed + (j.obr_gi.j ? ' (' + j.obr_gi.j + ' jogos)' : '');  /* 24/10: static/obr_sc.js */
      else if (pFis && dc && au && au.obr_ed) pFis += ' · corridas sem bola: ' + au.obr_ed + (au.obr_jogos ? ' (' + au.obr_jogos + ' jogos)' : '');
      if (dc && dc.tec_raw && au && au.wy_periodo) pTec = 'Wyscout · ' + au.wy_periodo + (au.wy_jogos ? ' · ' + au.wy_jogos + ' jogos' : '') + (au.wy_min ? ' · ' + mil(au.wy_min) + ' min' : '') + ' · buscado em ' + br(au.em);
      else if (dc && dc.tec_raw) pTec = 'Wyscout · export colado à mão' + (dc.tec_em || dc.em ? ' em ' + br(dc.tec_em || dc.em) : '') + (dc.tec && dc.tec.min ? ' · ' + mil(dc.tec.min) + ' min' : '');
      else if (j.tec_rec && window.TEC_ATUAL && window.TEC_ATUAL.jog[primaryKey(j)]) pTec = 'Wyscout · recorte de ' + String(j.tec_rec).replace(/^([a-z]{3})(\d{2})$/, '$1/$2') + ' (temporada atual da liga)' + (j.jog ? ' · ' + j.jog + ' jogos' : '') + (j.min ? ' · ' + mil(j.min) + ' min' : '');   /* 27/11: atualizar_tecnico_nov26.py */
      else if (dados && dados.ok) pTec = 'Wyscout · base do ranking ' + esc(String(dados.periodo || '').replace(/^([a-z]{3})(\d{2})$/, '$1/$2')) + ' (temporada atual da liga)' + (j.min ? ' · ' + mil(j.min) + ' min' : '');
      if (dc && dc._de) {   /* 30/10: levantado no cadastro de outra lista (mesmo jogador) */
        const de = ' · levantado em ' + String(dc._de).split(' - ').slice(1).join(' · ');
        if (pFis && dc.fis && !(j.fis_src || j._estudo)) pFis += de;
        if (pTec && dc.tec_raw) pTec += de;
      }
      const comPer = (h, t) => !h || !t ? h : h.replace(/<\/div><\/div>$/, '<small class="fi-per" title="de onde vem e qual é o recorte">' + esc(t) + '</small></div></div>');
      resFis = comPer(resFis, pFis); resTec = comPer(resTec, pTec);
      resumoF = '<div class="fi-resumo">' + resFis + resTec + '</div>';
    }
  } catch (e) { resumoF = ''; }
  /* 14/12/2026 — goleiro: ficha própria só com o técnico de goleiro (static/goleiro_ficha.js), cores contra o goleiro de quem sobe */
  if (jSub.p === 'GOL' && typeof window.golFicha === 'function') {
    const gkLiga = VN && fichaComp() === 'liga';
    const h = window.golFicha(j, dados, { liga: gkLiga });
    if (h) return { titulo, perfil, sub, cabeca, corpo: h, aviso: '',
      rodape: 'Goleiro: indicadores do radar de goleiro (Wyscout). Régua = média do goleiro dos times que subiram na Brasil B 2022–26 (estudo Goleiros); média e melhor = ' + (gkLiga ? 'goleiros da ' + (j.l || 'liga dele') : 'goleiros da Brasil B') + ' com 900+ min. O botão ao lado troca a média e o melhor para a liga dele.' };
  }
  /* 18/10 (16h30) — visão nova, Série B: 5 colunas — Físico (com o tipo físico em cima) e, sob uma linha só, as 4 do técnico
     (Defensivo · Ofensivo · Passe · Participação em gols) com a seta técnica em cima */
  if (compSobe && typeof window.subidaFicha === 'function') {
    const g = window.subidaFicha(jSub, dados, { porGrupo: true });
    if (g && g.cols) {
      const fis = fisicoSerieBHtml(jSub);
      const layout = '<div class="sf-layout"><div class="sf-col-fis">' + resFis + (fis || '<div class="fi-sem">sem tracking para este jogador</div>') + '</div>' +
        '<div class="sf-col-tec">' + resTec + '<div class="sf-tec-linha"><span>Técnico</span></div><div class="sf-tec-grid">' + g.cols + '</div>' +
        '<div class="sf-extra">' + painelMinutagem(jSub) + painelBolaParada(jSub) + '</div></div></div>' + g.leg;
      return { titulo, perfil, sub, cabeca, corpo: layout, rodape, aviso };
    }
  }
  return { titulo, perfil, sub, cabeca, corpo: resumoF + corpo + quadroSubida, rodape, aviso };
}

async function renderFicha() {
  const j = fichaAtual;
  if (!j) return;
  const modo = $('#fiBase').value || 'posliga';
  const f = await montarFicha(j, modo);
  $('#fiNome').innerHTML = f.perfil || f.titulo;
  $('#fiSub').textContent = f.sub;
  $('#fiCabeca').innerHTML = f.cabeca;
  $('#fiCorpo').innerHTML = f.corpo;
  $('#fiRodape').textContent = f.rodape;
  const av = $('#fiAviso'); if (av) av.innerHTML = f.aviso;
  caberFicha();
}
/* 19/10 ("não quero barra de rolagem"): a ficha encolhe para caber inteira na área dela — sem rolar para o lado nem
   para baixo. Só abaixo de 55% volta a rolar (letra pequena demais para ler). */
function caberFicha() {
  const box = document.querySelector('#ficha .ficha-rolagem'), el = $('#fiCorpo'); if (!box || !el) return;
  el.style.zoom = 1; box.style.overflow = 'hidden';
  requestAnimationFrame(() => {
    const ch = box.clientHeight, cw = box.clientWidth, sh = el.scrollHeight, sw = el.scrollWidth;
    if (!ch || !cw) return;
    let z = Math.min(1, ch / sh, cw / sw);
    if (z < 0.55) { z = Math.max(0.55, Math.min(1, cw / sw)); box.style.overflow = 'auto'; }
    el.style.zoom = z.toFixed(3);
  });
}
window.addEventListener('resize', () => { if (fichaAtual && !$('#ficha').classList.contains('oculta')) caberFicha(); });

/* ---- detalhe aberto dentro da lista de busca, na própria linha ---- */
async function alternarDetalhe(tr, jid) {
  const aberto = tr.nextElementSibling && tr.nextElementSibling.classList.contains('detalhe');
  $$('#tbody tr.detalhe').forEach(x => x.remove());
  $$('#tbody .ver-ficha').forEach(b => b.textContent = '+');
  if (aberto) return;

  const j = BASE.find(x => x.id === jid);
  if (!j) return;
  const linha = document.createElement('tr');
  linha.className = 'detalhe';
  linha.innerHTML = '<td colspan="' + COLUNAS.length + '">' +
    '<div class="det-carregando">carregando indicadores…</div></td>';
  tr.after(linha);
  tr.querySelector('.ver-ficha').textContent = '−';

  const f = await montarFicha(j, ($('#fiBase') && $('#fiBase').value) || 'posliga');
  linha.querySelector('td').innerHTML =
    '<div class="det"><div class="det-topo">' + (f.perfil || '<b>' + f.titulo + '</b>') +
      '<span class="sub">' + esc(f.sub) + '</span>' + f.aviso +
      '<button class="bt mini det-add">+ adicionar em ' + sig(posAtual) + '</button></div>' +
      '<div class="det-cabeca">' + f.cabeca + '</div>' + f.corpo +
      '<div class="det-pe">' + esc(f.rodape) + '</div></div>';
  const add = linha.querySelector('.det-add');
  if (add) add.onclick = e => { e.stopPropagation(); adicionarDaBase(jid); };
}

/* ---------------- aba: fim de contrato ---------------- */
/* Mesma leitura da Base de Fontes do portal de fim de contrato: uma coluna por
   fonte, celula = a data que aquela fonte informa. Verde = igual ao consenso,
   ambar = diverge, vazia = a fonte nao tem o jogador. */
const FC_FONTES = [
  ['wyscout', 'Wyscout'], ['transfermarkt', 'TMarkt'], ['transferroom', 'TRoom'],
  ['sofascore', 'SofaScore'], ['capology', 'Capology'], ['fotmob', 'FotMob'],
];
const FC_CONF = { alta: ['ok', 'confirmado por mais de uma fonte'],
                  baixa: ['duvida', 'fonte única'],
                  conflito: ['erro', 'fontes divergem'],
                  contestada: ['erro', 'contestado'],
                  sem_fonte: ['nulo', 'sem fonte'],
                  manual: ['ok', 'ajustado à mão'] };

function fcData(iso) {
  if (!iso || iso.length < 10) return '';
  return iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(2, 4);
}

/* ---------------- os 40 do Estudo Série B na aba Fim de contrato ----------------
   O estudo (J06) afunilou a Série B de 2026 até quem tem contrato vencendo na virada, com as
   duas fontes concordando na data, e minutagem regular pelo corte de cada posição: 40 nomes.
   Eles aparecem aqui porque é aqui que se decide contratação de fim de contrato — e daqui o
   botão "levar p/" já manda o jogador ao campograma, onde ele entra com status "alvo".

   NÃO É LISTA DE ALVOS, e a coluna diz isso: o backtest da §8.6 não autorizou nome nenhum, e a
   ficha de perfil do J05 descreve quem subiu sem prometer quem vai subir. O que a coluna mostra
   é o que a base sustenta — roda — e, ao lado, quantos pisos da ficha o jogador não atinge.

   A CHAVE. O jogador é reencontrado pela `primaryKey` do app, que o próprio estudo já resolve e
   grava em `pk_app` (scripts/J06_livres.py). Casar aqui por nome ou por id do Transfermarkt não
   funcionaria: dos 1.136 jogadores da Série B na base, só 31 têm `tm`, e o mesmo clube aparece
   escrito de três jeitos ("Botafogo-SP", "Botafogo SP", "Botafogo FC"). */
const ESTUDO_LIVRES = (() => {
  const mapa = new Map();
  try {
    const L = (typeof ESTUDO_SERIEB !== 'undefined') && ESTUDO_SERIEB.elenco_livre;
    if (!L) return mapa;
    (L.por_posicao || []).forEach(b => (b.jogadores || []).forEach(j => {
      if (j.pk_app) mapa.set(j.pk_app, j);
    }));
  } catch (e) { /* sem o dado do estudo a coluna fica vazia, e o resto da aba segue igual */ }
  return mapa;
})();

function estudoLivre(j) { return ESTUDO_LIVRES.get(primaryKey(j)) || null; }

/* A lista por POSIÇÃO, ordenada por aderência à ficha (scripts/J06_ranking.py). 240 jogadores da
   Série B com dois ou mais critérios medidos — não só os livres. A ficha é uma conjunção de 4 a 6
   pisos, e exigir todos responde "quem é perfeito" escondendo quem está perto; aqui vem a nota
   contínua, que é a que serve para montar elenco.

   ATENÇÃO ao ler: isto mede SEMELHANÇA COM O PASSADO — o quanto o jogador se parece com o titular
   de quem subiu —, não chance de dar certo. O J05 diz na manchete que o perfil descreve quem
   subiu e não promete quem vai subir. */
const ESTUDO_RANKING = (() => {
  const mapa = new Map();
  try {
    const K = (typeof ESTUDO_SERIEB !== 'undefined') && ESTUDO_SERIEB.ranking;
    if (!K) return mapa;
    (K.serie_b || []).forEach(b => (b.jogadores || []).forEach((j, i) => {
      if (j.pk_app) mapa.set(j.pk_app, { ...j, posicao: b.posicao, posto: i + 1,
                                         de: b.quantos, criterios: b.criterios_da_ficha });
    }));
  } catch (e) { /* sem o dado do estudo a coluna fica vazia e o resto da aba segue igual */ }
  return mapa;
})();

function estudoNota(j) { return ESTUDO_RANKING.get(primaryKey(j)) || null; }

const FC_COLUNAS = [
  { c: 'n', r: 'Jogador', w: 15, cel: j =>
      '<div class="fc-nome"><b>' + esc(j.n) + '</b>' +
      (ehDuplicata(j) ? ' <span class="fc-dup" title="A base guarda este jogador duas vezes, ' +
        'em dois clubes — conferido em 20/09, é o mesmo atleta. Leve só um dos dois.">2x</span>' : '') +
      (ehEstrangeiroBase(j) ? ' <span class="selo-ex">' + esc(sigla(j.nac)) + '</span>' : '') +
      (j.ov ? ' <span class="fc-ovr">' + j.ov + '</span>' : '') +
      '<span class="fc-clube">' + esc(j.t) + ' · ' + esc(j.l) + '</span></div>' },
  { c: 'p',   r: 'Pos.',  w: 4,  cel: j => sig(j.p) },
  { c: 'id_', r: 'Idade', w: 4,  num: 1, cel: j => j.id_ ?? '—' },
  { c: 'min3', r: 'Minutos · 3 temp.', w: 9,
    t: 'Minutos das últimas três temporadas (Wyscout). Cada barra é um ano, cheia quando ' +
       'ele jogou uma temporada inteira; o número é a soma das três.',
    num: 1, cel: j => {
      const pk = primaryKey(j), r = histResumo(pk);
      if (!r) return '<span class="fc-vazia">–</span>';
      /* sem minutos do Wyscout, o que ha sao os jogos do oGol — dito com todas as
         letras, para ninguem ler o numero como minutagem */
      const numero = r.min
        ? '<b class="fc-min">' + milhar(r.min) + '</b>'
        : '<b class="fc-min jogos" title="sem minutos; o oGol dá jogos">' +
          milhar(r.jogos) + '<i>j</i></b>';
      return '<div class="fc-carr">' + barraMinutos(hist(pk)) + numero + '</div>'; } },
  { c: 'g3', r: 'Gols · assist.', w: 8,
    t: 'Gols e assistências nas últimas três temporadas. O selo mostra em quantas delas ' +
       'fez ' + GOLS_TEMPORADA + ' gols ou mais.',
    num: 1, cel: j => {
      const pk = primaryKey(j), r = histResumo(pk, GOLS_TEMPORADA);
      if (!r) return '<span class="fc-vazia">–</span>';
      return '<div class="fc-carr">' +
        '<b class="fc-gols' + (r.gols ? '' : ' zero') + '" title="gols">' + r.gols + '</b>' +
        '<span class="fc-ass' + (r.assist ? '' : ' zero') + '" title="assistências">' +
          r.assist + 'a</span>' +
        (r.goleadoras >= 2 ? '<span class="fc-rec" title="' + r.goleadoras + ' temporadas com ' +
          GOLS_TEMPORADA + '+ gols">' + r.goleadoras + '/3</span>' : '') + '</div>'; } },
  { c: 'cob', r: 'Bola parada', w: 7,
    t: 'Cobranças por 90 na temporada atual (escanteios + faltas) e gols de cabeça nas três ' +
       'temporadas. O Wyscout não marca a origem do gol: são os dois lados possíveis da ' +
       'bola parada — quem cobra e quem cabeceia.',
    num: 1, cel: j => {
      const pk = primaryKey(j), r = histResumo(pk);
      if (!r || (!r.cobrancas && !r.cabeca)) return '<span class="fc-vazia">–</span>';
      return '<div class="fc-bp">' +
        (r.cobrancas ? '<b title="escanteios + faltas por 90">' + fsFmt(r.cobrancas, 2) + '</b>' : '') +
        (r.cabeca ? '<span class="fc-cab" title="' + r.cabeca + ' gols de cabeça nas três temporadas">' +
          r.cabeca + ' cab.</span>' : '') +
        (r.penaltis ? '<span class="fc-pen" title="pênaltis cobrados nas três temporadas">' +
          r.penaltis + ' pên.</span>' : '') + '</div>'; } },
];
FC_FONTES.forEach(([k, rot]) => {
  FC_COLUNAS.push({ c: 'src_' + k, r: rot, w: 7, num: 1, fonte: k, cel: j => {
    const v = (j.src || {})[k];
    if (!v) return '<span class="fc-vazia">–</span>';
    const igual = j.ct && v.slice(0, 10) === j.ct.slice(0, 10);
    return '<span class="fc-fonte ' + (igual ? 'igual' : 'diverge') + '">' + fcData(v) + '</span>';
  } });
});
FC_COLUNAS.push(
  { c: 'ct', r: 'Consenso', w: 9, num: 1, cel: j => {
      const [cl, tit] = FC_CONF[j.ctc] || ['nulo', 'sem fonte'];
      return '<b class="fc-consenso">' + (fcData(j.ct) || '—') + '</b>' +
             '<span class="fc-luz ' + cl + '" title="' + tit +
             (j.ctf && j.ctf.length ? ': ' + j.ctf.join(', ') : '') + '"></span>'; } },
  { c: 'sal', r: 'Salário', w: 8, num: 1, cel: j => {
      const f = faixaSalarioTR(j);
      return f ? '<span title="TransferRoom: ' + esc(f.txt) + '/ano">' + brl(f.min, true) +
                 '<span class="fc-ast">*</span></span>'
               : '<span class="fc-vazia">–</span>'; } },
  { c: 'est', r: 'Estudo', w: 10, num: 1,
    t: 'Aderência à ficha da posição (Estudo Série B, J05/J06): quantos critérios o jogador ' +
       'cruza, de quantos foram medidos, e a média do percentil dele nesses critérios, de 0 a ' +
       '100. Mede SEMELHANÇA COM O TITULAR DE QUEM SUBIU — não é chance de dar certo, e o ' +
       'próprio estudo diz que o perfil descreve quem subiu sem prometer quem vai subir. ' +
       'A ordem é: quantos critérios ele cruza primeiro, a nota só para desempatar — senão quem ' +
       'foi medido em 2 critérios subiria acima de quem foi medido em 4.',
    cel: j => {
      const n = estudoNota(j), e = estudoLivre(j);
      if (!n) {
        return e ? '<span class="fc-est-roda" title="minutagem regular · ' + esc(e.setor) +
                   '">roda</span>' : '<span class="fc-vazia">–</span>';
      }
      const cheio = n.atende === n.com_dado ? ' fc-est-ok' : '';
      return '<b class="fc-est-nota' + cheio + '" title="' + esc(n.posicao) + ': ' + n.posto +
        'º de ' + n.de + ' · ' + esc(n.detalhe || '') + '">' +
        Number(n.aderencia).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) +
        '</b><span class="fc-est-frac">' + n.atende + '/' + n.com_dado + '</span>' +
        (e ? ' <span class="fc-est-roda" title="minutagem regular">roda</span>' : '');
    } },
  { c: '_', r: '', w: 11, cel: j => '<button class="fc-add" title="Escolher a posição — a dele é ' +
      esc(sig(j.p)) + '">levar p/ ' + sig(j.p) + ' ▾</button>' +
      '<button class="ver-ficha" title="Ver detalhe">+</button>' },
);

let fcOrdem = { campo: 'ct', desc: false };   /* vencendo primeiro */

/* ---------------- painel de filtros no formato do Ranking ----------------
   Campinho clicavel para a posicao, combos de multi-selecao com abas de regiao,
   botoes "no exterior" e sliders duplos — o mesmo desenho do Ranking do hub.
   O "Contrato ate" fica como esta (seletor de mes): e o Ranking que vai migrar
   para esse modelo, nao o contrario. */
const MSELS = {};
function mselInit(id, itens, op) {
  const el = $('#' + id);
  if (!el) return;
  const rotuloTodos = op.rotuloTodos || 'Todas';
  MSELS[id] = { itens, rotuloTodos, masc: !!op.masc, aoMudar: op.aoMudar || (() => {}) };
  const busca = itens.length > 25;
  el.innerHTML =
    '<div class="msel-bt" title="Clique escolhe só um · Cmd/Ctrl/Shift+clique combina vários"></div>' +
    '<div class="msel-drop">' +
      (busca ? '<div class="msel-busca"><input type="text" placeholder="Filtrar…" autocomplete="off"></div>' : '') +
      '<div class="msel-dica">clique = só este · Cmd/Ctrl/Shift = combina</div>' +
      '<div class="msel-item todos"><input type="checkbox" tabindex="-1"> ' + esc(rotuloTodos) + '</div>' +
      itens.map(it => '<div class="msel-item" data-v="' + esc(it) + '"><input type="checkbox" value="' +
        esc(it) + '" checked tabindex="-1"> ' + esc(it) + '</div>').join('') +
    '</div>';
  el.querySelector('.msel-bt').onclick = e => { e.stopPropagation(); mselAbrir(id); };
  el.querySelector('.msel-drop').onclick = e => e.stopPropagation();
  el.querySelector('.msel-item.todos').onclick = () => mselMarcar(id, null);
  el.querySelectorAll('.msel-item[data-v]').forEach(it => {
    it.onclick = e => {
      const v = it.dataset.v;
      const cbs = [...el.querySelectorAll('.msel-drop input[value]')];
      if (e.shiftKey || e.metaKey || e.ctrlKey) {
        /* com todos marcados, o primeiro Cmd+clique comeca uma selecao nova */
        if (cbs.every(c => c.checked)) cbs.forEach(c => { c.checked = c.value === v; });
        else {
          const cb = cbs.find(c => c.value === v);
          cb.checked = !cb.checked;
          if (!cbs.some(c => c.checked)) cbs.forEach(c => { c.checked = true; });
        }
      } else {
        const marcados = cbs.filter(c => c.checked);
        const soEste = marcados.length === 1 && marcados[0].value === v;
        cbs.forEach(c => { c.checked = soEste ? true : c.value === v; });
      }
      mselAtualizar(id);
      MSELS[id].aoMudar();
    };
  });
  if (busca) {
    const inp = el.querySelector('.msel-busca input');
    inp.oninput = () => {
      const t = fsNorm(inp.value);
      el.querySelectorAll('.msel-item[data-v]').forEach(it => {
        it.style.display = !t || fsNorm(it.dataset.v).includes(t) ? '' : 'none';
      });
    };
    inp.onclick = e => e.stopPropagation();
  }
  mselAtualizar(id);
}
function mselAbrir(id) {
  const drop = $('#' + id + ' .msel-drop');
  if (!drop) return;
  const aberto = drop.classList.contains('aberto');
  $$('.msel-drop.aberto').forEach(d => d.classList.remove('aberto'));
  if (aberto) return;
  drop.classList.add('aberto');
  const b = drop.querySelector('.msel-busca input');
  if (b) { b.value = ''; b.oninput(); b.focus(); }
}
document.addEventListener('click', () => $$('.msel-drop.aberto').forEach(d => d.classList.remove('aberto')));
/* marca um conjunto (null = todos). `quieto` nao dispara o aoMudar. */
function mselMarcar(id, conjunto, quieto) {
  const el = $('#' + id);
  if (!el) return;
  const cbs = [...el.querySelectorAll('.msel-drop input[value]')];
  cbs.forEach(c => { c.checked = !conjunto || conjunto.has(c.value); });
  if (!cbs.some(c => c.checked)) cbs.forEach(c => { c.checked = true; });
  mselAtualizar(id);
  if (!quieto) MSELS[id].aoMudar();
}
function mselAtualizar(id) {
  const el = $('#' + id), m = MSELS[id];
  if (!el || !m) return;
  const cbs = [...el.querySelectorAll('.msel-drop input[value]')];
  const sel = cbs.filter(c => c.checked);
  const todos = el.querySelector('.msel-item.todos input');
  if (todos) todos.checked = sel.length === cbs.length;
  const bt = el.querySelector('.msel-bt');
  const parcial = sel.length && sel.length !== cbs.length;
  bt.textContent = !parcial ? m.rotuloTodos
                 : sel.length <= 3 ? sel.map(c => c.value).join(', ')
                 : sel.length + (m.masc ? ' selecionados' : ' selecionadas');
  bt.title = parcial ? sel.map(c => c.value).join(', ') : 'Clique escolhe só um · Cmd/Ctrl/Shift+clique combina vários';
  bt.classList.toggle('ativo', !!parcial);
}
/* null = todos marcados (sem filtro) */
function mselSelecionados(id) {
  const el = $('#' + id);
  if (!el) return null;
  const cbs = [...el.querySelectorAll('.msel-drop input[value]')];
  const sel = cbs.filter(c => c.checked).map(c => c.value);
  return (!sel.length || sel.length === cbs.length) ? null : new Set(sel);
}

/* campinho: zonas em % da caixa, mesmo desenho do Ranking (esquerda em cima) */
const ZONAS_CAMPO = [
  { c: 'GOL', x: 0,  y: 32, w: 8,  h: 36 },
  { c: 'ZE',  x: 8,  y: 18, w: 14, h: 28 }, { c: 'ZD',  x: 8,  y: 54, w: 14, h: 28 },
  { c: 'LE',  x: 20, y: 2,  w: 12, h: 22 }, { c: 'LD',  x: 20, y: 76, w: 12, h: 22 },
  { c: 'VOL', x: 34, y: 28, w: 12, h: 44 },
  { c: 'MED', x: 48, y: 20, w: 12, h: 26 }, { c: 'MEI', x: 48, y: 54, w: 12, h: 26 },
  { c: 'EE',  x: 64, y: 2,  w: 14, h: 22 }, { c: 'ED',  x: 64, y: 76, w: 14, h: 22 },
  { c: 'CA',  x: 80, y: 26, w: 16, h: 48 },
];
function nomePos(c) { const p = POSICOES.find(x => x.c === c); return p ? p.nome : c; }
function campinhoInit(idCampo, aoMudar, unica) {
  const campo = $('#' + idCampo);
  if (!campo) return;
  campo.innerHTML = '<div class="rk-area-esq"></div><div class="rk-area-dir"></div>' +
    ZONAS_CAMPO.map(z => '<div class="rk-zona" data-pos="' + z.c + '" style="left:' + z.x + '%;top:' + z.y +
      '%;width:' + z.w + '%;height:' + z.h + '%" title="' + esc(nomePos(z.c)) + '">' + sig(z.c) + '</div>').join('') +
    '<span class="rk-pos-nome"></span>';
  campo.querySelectorAll('.rk-zona').forEach(z => {
    z.onclick = e => {
      const ativas = [...campo.querySelectorAll('.rk-zona.on')];
      if (!unica && (e.metaKey || e.ctrlKey || e.shiftKey)) z.classList.toggle('on');
      else {
        const eraUnica = ativas.length === 1 && ativas[0] === z;
        ativas.forEach(a => a.classList.remove('on'));
        if (!eraUnica || unica) z.classList.add('on');
      }
      campinhoRotulo(campo);
      aoMudar();
    };
  });
  campinhoRotulo(campo);
}
function campinhoRotulo(campo) {
  const on = [...campo.querySelectorAll('.rk-zona.on')];
  campo.querySelector('.rk-pos-nome').textContent =
    !on.length ? 'Todas' : on.length === 1 ? nomePos(on[0].dataset.pos) : on.map(z => sig(z.dataset.pos)).join(' + ');
}
function campinhoSelecao(idCampo) {
  return new Set($$('#' + idCampo + ' .rk-zona.on').map(z => z.dataset.pos));
}
function campinhoDefinir(idCampo, lista) {
  const s = new Set(lista || []);
  $$('#' + idCampo + ' .rk-zona').forEach(z => z.classList.toggle('on', s.has(z.dataset.pos)));
  campinhoRotulo($('#' + idCampo));
}

/* sliders duplos: dois <input type=range> sobrepostos, com a faixa pintada entre eles */
function rangesInit(idCont, defs, aoMudar) {
  const cont = $('#' + idCont);
  if (!cont) return;
  cont.innerHTML = defs.map(d =>
    '<div class="rk-range" data-k="' + d.k + '" data-min="' + d.min + '" data-max="' + d.max + '">' +
      '<label>' + d.r + '</label>' +
      '<div class="vals"><span class="lo"></span><span class="hi"></span></div>' +
      '<div class="rk-range-wrap"><div class="rk-trilho"></div><div class="rk-cheio"></div>' +
        '<input type="range" class="lo" min="' + d.min + '" max="' + d.max + '" step="' + d.passo + '" value="' + d.min + '">' +
        '<input type="range" class="hi" min="' + d.min + '" max="' + d.max + '" step="' + d.passo + '" value="' + d.max + '">' +
      '</div></div>').join('');
  defs.forEach(d => {
    const f = cont.querySelector('.rk-range[data-k="' + d.k + '"]');
    const lo = f.querySelector('input.lo'), hi = f.querySelector('input.hi');
    const fmt = d.fmt || (v => String(v));
    const atualizar = (disparar) => {
      if (+lo.value > +hi.value) { const t = lo.value; lo.value = hi.value; hi.value = t; }
      f.querySelector('.vals .lo').textContent = fmt(+lo.value);
      f.querySelector('.vals .hi').textContent = fmt(+hi.value);
      const pLo = (lo.value - d.min) / (d.max - d.min) * 100, pHi = (hi.value - d.min) / (d.max - d.min) * 100;
      const cheio = f.querySelector('.rk-cheio');
      cheio.style.left = pLo + '%'; cheio.style.width = (pHi - pLo) + '%';
      f.classList.toggle('ativo', +lo.value > d.min || +hi.value < d.max);
      if (disparar) aoMudar();
    };
    lo.oninput = hi.oninput = () => atualizar(true);
    f._reset = () => { lo.value = d.min; hi.value = d.max; atualizar(false); };
    atualizar(false);
  });
}
/* null quando o slider esta aberto de ponta a ponta (sem filtro) */
function rangeValor(idCont, k) {
  const f = $('#' + idCont + ' .rk-range[data-k="' + k + '"]');
  if (!f) return null;
  const lo = +f.querySelector('input.lo').value, hi = +f.querySelector('input.hi').value;
  return (lo <= +f.dataset.min && hi >= +f.dataset.max) ? null : { lo, hi };
}
/* Move as pontas de um slider por codigo (atalhos). null = deixa a ponta onde esta. */
function rangeDefinir(idCont, k, lo, hi) {
  const f = $('#' + idCont + ' .rk-range[data-k="' + k + '"]');
  if (!f) return;
  const eLo = f.querySelector('input.lo'), eHi = f.querySelector('input.hi');
  if (lo != null) eLo.value = lo;
  if (hi != null) eHi.value = hi;
  eLo.dispatchEvent(new Event('input'));
}

function rangesReset(idCont) { $$('#' + idCont + ' .rk-range').forEach(f => f._reset && f._reset()); }

function fmtMilhoes(v) {
  return v >= 1e6 ? (v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + 'M'
       : v >= 1e3 ? Math.round(v / 1e3) + 'K' : String(v);
}
/* `val` le do historico de tres temporadas; sem `val`, le direto o campo da base.
   Quem nao tem o dado sai da lista quando a faixa e mexida — e o que se espera de
   um filtro por gols: sem numero, nao passa. */
const RANGES_FC = [
  { k: 'alt', r: 'Altura (cm)',   min: 150, max: 210,       passo: 1 },
  { k: 'id_', r: 'Idade',         min: 15,  max: 45,        passo: 1 },
  { k: 'mv',  r: 'Valor mercado', min: 0,   max: 120000000, passo: 500000, fmt: fmtMilhoes },
  { k: 'ov',  r: 'Overall',       min: 0,   max: 100,       passo: 1 },
  { k: 'min', r: 'Minutos',       min: 0,   max: 5000,      passo: 50 },
  { k: 'g3',  r: 'Gols · 3 temp.', min: 0, max: 60, passo: 1,
    val: j => { const r = histResumo(primaryKey(j)); return r ? r.gols : null; } },
  { k: 'cob', r: 'Bola parada /90', min: 0, max: 8, passo: 0.25,
    val: j => { const r = histResumo(primaryKey(j)); return r ? r.cobrancas : null; } },
];
const PES = ['Direito', 'Esquerdo', 'Ambos', 'Desconhecido'];
function rotuloPe(v) {
  return v === 'direito' ? 'Direito' : v === 'esquerdo' ? 'Esquerdo' : v === 'ambos' ? 'Ambos' : 'Desconhecido';
}
function classLiga(l) {
  if (!l) return 'demais';
  if (l.startsWith('Brasil')) return 'brasil';
  if (GRUPOS_LIGA.sulamerica.includes(l)) return 'sulamerica';
  if (GRUPOS_LIGA.europa.includes(l)) return 'europa';
  return 'demais';
}
function classPais(nac) {
  if (nac === 'Brazil') return 'br';
  if (PAISES_SUL.has(nac)) return 'sa';
  return 'demais';
}

function fcFiltrar() {
  const ate = $('#fcAte').value;
  const soConf = $('#fcSoConf').checked;
  const txt = fsNorm($('#fcTexto').value.trim());
  const poss = campinhoSelecao('fcCampo');
  const ligas = mselSelecionados('fcLigaSel');
  const paises = mselSelecionados('fcPaisSel');
  const times = mselSelecionados('fcTimeSel');
  const pes = mselSelecionados('fcPeSel');
  const faixas = RANGES_FC.map(d => [d, rangeValor('fcRanges', d.k)]).filter(x => x[1]);
  const recorrente = $('#fcRecorrente').checked;
  const soEstudo = ($('#fcSoEstudo') || {}).checked;

  return BASE.filter(j => {
    if (!j.ct) return false;
    if (ate && j.ct.slice(0, 7) > ate) return false;
    if (soConf && j.ctc !== 'alta') return false;
    if (poss.size && !poss.has(j.p)) return false;
    if (ligas && !ligas.has(j.l)) return false;
    if (paises && !paises.has(j.nac || '')) return false;
    if (times && !times.has(j.t)) return false;
    if (pes && !pes.has(rotuloPe(j.pe))) return false;
    for (const [d, f] of faixas) {
      const v = d.val ? d.val(j) : j[d.k];
      if (typeof v !== 'number' || isNaN(v) || v < f.lo || v > f.hi) return false;
    }
    if (recorrente) {
      const r = histResumo(primaryKey(j), GOLS_TEMPORADA);
      if (!r || r.goleadoras < 2) return false;
    }
    if (soEstudo && !estudoLivre(j) && !estudoNota(j)) return false;
    if (txt && !fsNorm(j.n + ' ' + j.t).includes(txt)) return false;
    return true;
  });
}

function fcRender() {
  if (!BASE.length) return;
  const th = $('#fcThead');
  if (!th.dataset.pronto) {
    th.innerHTML = '<tr>' + FC_COLUNAS.map(c =>
      '<th data-ord="' + c.c + '"' + (c.num ? ' class="num-c"' : '') +
      ' style="width:' + c.w + '%">' + c.r + '</th>').join('') + '</tr>';
    th.dataset.pronto = '1';
    th.querySelectorAll('th').forEach(el => {
      el.onclick = () => {
        const c = el.dataset.ord;
        if (c === '_') return;
        if (fcOrdem.campo === c) fcOrdem.desc = !fcOrdem.desc;
        else {
          fcOrdem.campo = c;
          fcOrdem.desc = !(c === 'n' || c === 'p' || c === 'ct' || c.startsWith('src_'));
        }
        th.querySelectorAll('.set').forEach(x => x.remove());
        el.insertAdjacentHTML('beforeend', '<span class="set">' + (fcOrdem.desc ? '▼' : '▲') + '</span>');
        fcRender();
      };
    });
  }

  const lista = fcFiltrar();
  const camp = fcOrdem.campo, desc = fcOrdem.desc;
  /* A ordem da coluna Estudo é a MESMA da aba do estudo: quantos critérios ele cruza primeiro,
     aderência só para desempatar. Ordenar só pela nota poria quem foi medido em 2 critérios acima
     de quem foi medido em 4 — quem é medido em menos coisa erra menos, e o topo da tabela viraria
     artefato de denominador pequeno. */
  const valor = (j) => camp === 'est' ? (() => {
                         const n = estudoNota(j);
                         return n ? n.atende * 1000 + (n.aderencia || 0) : null;
                       })()
                     : camp === 'sal' ? (faixaSalarioTR(j) || {}).min
                     : camp.startsWith('src_') ? ((j.src || {})[camp.slice(4)] || '')
                     : camp === 'min3' ? ((histResumo(primaryKey(j)) || {}).min)
                     : camp === 'g3' ? ((histResumo(primaryKey(j), GOLS_TEMPORADA) || {}).gols)
                     : camp === 'cob' ? ((histResumo(primaryKey(j)) || {}).cobrancas)
                     : j[camp];
  lista.sort((a, b) => {
    let x = valor(a), y = valor(b);
    if (typeof x === 'string' || typeof y === 'string') {
      x = String(x || ''); y = String(y || '');
      return desc ? y.localeCompare(x) : x.localeCompare(y);
    }
    x = Number(x) || 0; y = Number(y) || 0;
    return desc ? y - x : x - y;
  });

  const LIM = 300;
  const jaNoElenco = new Set(todosJogadores().map(j => j.pk).filter(Boolean));
  const linhas = lista.slice(0, LIM);
  $('#fcTbody').innerHTML = linhas.map(j =>
    '<tr data-id="' + j.id + '"' + (jaNoElenco.has(primaryKey(j)) ? ' class="ja"' : '') + '>' +
    FC_COLUNAS.map(c => '<td' + (c.num ? ' class="num-c"' : '') + '>' + c.cel(j) + '</td>').join('') +
    '</tr>').join('');
  $('#fcVazio').style.display = linhas.length ? 'none' : 'block';
  /* Com o filtro do estudo ligado, dizer QUANTOS DOS 40 estão aparecendo: os filtros de data e
     de confirmação desta aba são mais estreitos que os do estudo (com "até dez/2026" e "só
     confirmado" passam 26 dos 40), e quem visse 26 sem explicação leria a lista como sendo 26. */
  /* O total é o do ESTUDO (51), não o do mapa (49): dois dos 51 não têm par único nesta base e
     ficam sem linha aqui. Dizer "de 49" faria a aba contradizer a aba do estudo, que publica 51 —
     e a diferença é justamente o que precisa ficar visível. */
  const totalEstudo = ((typeof ESTUDO_SERIEB !== 'undefined' && ESTUDO_SERIEB.elenco_livre)
    ? ESTUDO_SERIEB.elenco_livre.total : ESTUDO_LIVRES.size) || 0;
  const semPar = Math.max(0, totalEstudo - ESTUDO_LIVRES.size);
  const doEstudo = ESTUDO_LIVRES.size
    ? ' · <b>' + lista.filter(estudoLivre).length + ' dos ' + totalEstudo +
      '</b> que rodam no estudo' + (($('#fcSoEstudo') || {}).checked
        ? ' (os outros não passam nos filtros de data e de contrato acima' +
          (semPar ? ', e ' + semPar + ' não têm par nesta base' : '') + ')' : '')
    : '';
  const comNota = ESTUDO_RANKING.size
    ? ' · <b>' + lista.filter(estudoNota).length + '</b> com nota de aderência à ficha ' +
      '(ordene pela coluna Estudo)'
    : '';
  $('#fcContagem').innerHTML = '<b>' + milhar(lista.length) + '</b> jogadores com contrato ' +
    'até ' + (mesAno($('#fcAte').value + '-01') || '—') +
    (lista.length > LIM ? ' · exibindo os ' + LIM + ' primeiros' : '') + doEstudo + comNota +
    ' · clique na linha para levar ao campograma, escolhendo a posição';

  $$('#fcTbody tr').forEach(tr => {
    const id = idDeLinha(tr.dataset.id);
    /* Mesmo menu da aba Fisico: a posicao do jogador vem marcada, mas da para mandar
       para outra sem ter que mover o card depois. Ancorado no que foi clicado — a
       linha inteira ou o botao. `fcRender` depois, para a linha ganhar a marca de
       "ja esta no elenco". */
    const levar = (e, ancora) => {
      const j = BASE.find(x => x.id === id);
      if (!j) return;
      menuLevar(e, primaryKey(j), fcRender, ancora);
    };
    /* a linha inteira abre o menu, ancorado na celula clicada (fica perto do ponteiro,
       em vez de na ponta esquerda de uma linha que ocupa a tela toda) */
    tr.onclick = e => levar(e, e.target.closest('td') || tr);
    tr.querySelector('.fc-add').onclick = e => levar(e);
    tr.querySelector('.ver-ficha').onclick = e => { e.stopPropagation(); abrirFicha(id); irParaAba('campo'); };
  });
}

function fcAbasMarcar(idAbas, r) {
  $$('#' + idAbas + ' button').forEach(b => b.classList.toggle('on', b.dataset.r === r));
}
function fcExtMarcar(tipo) {
  $$('#fcExt button').forEach(b => b.classList.toggle('on', b.dataset.e === tipo));
}
function fcSetLiga(r, quieto) {
  mselMarcar('fcLigaSel', r === 'todos' ? null : new Set(GRUPOS_LIGA[r] || []), true);
  fcAbasMarcar('fcLigaAbas', r);
  fcExtMarcar(null);
  if (!quieto) fcRender();
}
function fcSetPais(r) {
  const todos = MSELS.fcPaisSel ? MSELS.fcPaisSel.itens : [];
  mselMarcar('fcPaisSel', r === 'todos' ? null : new Set(todos.filter(n => classPais(n) === r)), true);
  fcAbasMarcar('fcPaisAbas', r);
  fcExtMarcar(null);
  fcRender();
}
/* "No exterior": brasileiros = pais Brasil + ligas nao brasileiras;
   sul-americanos = paises SA (sem Brasil) + ligas fora da America do Sul */
function fcSetExterior(tipo) {
  const paises = MSELS.fcPaisSel ? MSELS.fcPaisSel.itens : [];
  const ligas = MSELS.fcLigaSel ? MSELS.fcLigaSel.itens : [];
  if (!tipo) {
    mselMarcar('fcPaisSel', null, true); mselMarcar('fcLigaSel', null, true);
    fcAbasMarcar('fcPaisAbas', 'todos'); fcAbasMarcar('fcLigaAbas', 'todos');
  } else if (tipo === 'br_ext') {
    mselMarcar('fcPaisSel', new Set(['Brazil']), true);
    mselMarcar('fcLigaSel', new Set(ligas.filter(l => classLiga(l) !== 'brasil')), true);
    fcAbasMarcar('fcPaisAbas', null); fcAbasMarcar('fcLigaAbas', null);
  } else {
    mselMarcar('fcPaisSel', new Set(paises.filter(n => classPais(n) === 'sa')), true);
    mselMarcar('fcLigaSel', new Set(ligas.filter(l => classLiga(l) !== 'brasil' && classLiga(l) !== 'sulamerica')), true);
    fcAbasMarcar('fcPaisAbas', null); fcAbasMarcar('fcLigaAbas', null);
  }
  fcExtMarcar(tipo);
  fcRender();
}
/* Atalhos para os dois perfis que o usuario pediu por nome. Cada um so mexe no que
   lhe diz respeito — o resto dos filtros fica como estava. */
function fcAtalho(qual) {
  if (qual === 'artilheiros') {
    campinhoDefinir('fcCampo', ['EE', 'ED', 'CA']);
    rangeDefinir('fcRanges', 'g3', 12, null);
    $('#fcRecorrente').checked = true;
    fcOrdem = { campo: 'g3', desc: true };
  } else if (qual === 'bolaparada') {
    rangeDefinir('fcRanges', 'cob', 2, null);
    $('#fcRecorrente').checked = false;
    fcOrdem = { campo: 'cob', desc: true };
  }
  fcRender();
}

function fcLimpar() {
  campinhoDefinir('fcCampo', []);
  $('#fcRecorrente').checked = false;
  fcOrdem = { campo: 'ct', desc: false };
  fcSetLiga('brasil', true);
  mselMarcar('fcPaisSel', null, true); fcAbasMarcar('fcPaisAbas', 'todos');
  mselMarcar('fcTimeSel', null, true); mselMarcar('fcPeSel', null, true);
  rangesReset('fcRanges');
  $('#fcAte').value = '2026-12'; $('#fcSoConf').checked = true; $('#fcTexto').value = '';
  if ($('#fcSoEstudo')) $('#fcSoEstudo').checked = false;
  fcRender();
}

function fcMontarFiltros() {
  const comCt = BASE.filter(j => j.ct);
  const distintos = f => {
    const c = {};
    comCt.forEach(j => { const v = f(j); if (v) c[v] = 1; });
    return Object.keys(c).sort((a, b) => a.localeCompare(b));
  };
  campinhoInit('fcCampo', fcRender);
  mselInit('fcLigaSel', distintos(j => j.l), { rotuloTodos: 'Todas as ligas',
    aoMudar: () => { fcAbasMarcar('fcLigaAbas', null); fcExtMarcar(null); fcRender(); } });
  mselInit('fcPaisSel', distintos(j => j.nac), { rotuloTodos: 'Todos os países', masc: true,
    aoMudar: () => { fcAbasMarcar('fcPaisAbas', null); fcExtMarcar(null); fcRender(); } });
  mselInit('fcTimeSel', distintos(j => j.t), { rotuloTodos: 'Todos os times', masc: true, aoMudar: fcRender });
  mselInit('fcPeSel', PES, { rotuloTodos: 'Todos os pés', masc: true, aoMudar: fcRender });
  rangesInit('fcRanges', RANGES_FC, debounce(fcRender, 150));
  $$('#fcLigaAbas button').forEach(b => { b.onclick = () => fcSetLiga(b.dataset.r); });
  $$('#fcPaisAbas button').forEach(b => { b.onclick = () => fcSetPais(b.dataset.r); });
  $$('#fcExt button').forEach(b => { b.onclick = () => fcSetExterior(b.classList.contains('on') ? null : b.dataset.e); });
  ['#fcAte', '#fcSoConf', '#fcRecorrente', '#fcSoEstudo'].forEach(sel => {
    const el = $(sel); if (el) el.onchange = fcRender;
  });
  $$('#fcAtalhos button').forEach(b => { b.onclick = () => fcAtalho(b.dataset.a); });
  $('#fcTexto').oninput = debounce(fcRender, 200);
  $('#fcLimpar').onclick = fcLimpar;
  fcSetLiga('brasil', true);
}

/* ---------------- aba Físico (SkillCorner), na leitura do estudo Montoro ----------------
   Uma matriz: linhas sao os indicadores, separados em cinco grupos (velocidade, uso da
   velocidade, volume, arranque e frenagem, giro); colunas sao jogadores. A regua de
   tudo e a coorte da posicao escolhida nas Series A e B: cada celula traz a barrinha
   do percentil do jogador nessa coorte (verde no topo, vermelho no fim) e o valor.
   Por padrao entram os 5 melhores de cada serie pelo indice fisico geral, mais as
   medias da Serie A e da Serie B. Quem quiser compara qualquer um da base (ou do
   campograma) contra essa regua. */
const FS_GRUPOS = [
  /* os dois picos primeiro, depois as duas medias de pico: pico de 3 jogos, pico de
     1 jogo, PSV-99 dos 5 melhores, PSV-99 por partida */
  { t: 'Velocidade', d: 'O teto: quão rápido chega.', m: [
    ['vmax3', 'Top 3 Peak Velocity',          'km/h',  2],
    ['vmax',  'Peak Velocity',                'km/h',  2],
    ['psv5',  'PSV-99, 5 melhores partidas',  'km/h',  2],
    ['psv',   'PSV-99 por partida',           'km/h',  2] ] },
  { t: 'Uso da velocidade', d: 'Quanto vai buscar essa faixa por 90 minutos.', m: [
    ['spr_km', 'Metros em sprint',            'm/90',  0],
    ['spr_n',  'Número de sprints',           'por 90', 1],
    ['hsr',    'Metros em corrida rápida',    'm/90',  0],
    ['hsr_n',  'Corridas rápidas',            'por 90', 1],
    ['hi',     'Metros em alta intensidade',  'm/90',  0],
    ['hi_n',   'Ações de alta intensidade',   'por 90', 1] ] },
  { t: 'Volume', d: 'Quanto terreno cobre numa partida inteira.', m: [
    ['dist',   'Distância percorrida',        'm/90',  0],
    ['mmin',   'Metros por minuto',           'm/min', 1],
    ['run',    'Distância em corrida',        'm/90',  0],
    ['acel_m', 'Acelerações médias',          'por 90', 1],
    ['desa_m', 'Desacelerações médias',       'por 90', 1] ] },
  { t: 'Arranque e frenagem', d: 'Explosão do parado e capacidade de frear.', m: [
    ['expl',  'Arranques até o sprint',       'por 90', 2],
    ['acel',  'Acelerações fortes',           'por 90', 1],
    ['desa',  'Frenagens fortes',             'por 90', 1],
    ['t_spr', 'Tempo até o sprint',           's · menor é melhor', 2, true],
    ['t_hsr', 'Tempo até a corrida rápida',   's · menor é melhor', 2, true] ] },
  { t: 'Giro e mudança de direção', d: 'Quanto muda de direção e quanto tempo perde nisso.', m: [
    ['cod',       'Mudanças de direção',              'por 90', 1],
    ['t505_90',   'Giro de 90° (teste 505)',          's · menor é melhor', 2, true],
    ['t505_180',  'Giro de 180° (teste 505)',         's · menor é melhor', 2, true],
    ['t_spr_cod', 'Tempo até o sprint após girar',    's · menor é melhor', 2, true],
    ['t_hsr_cod', 'Tempo até a corrida rápida após girar', 's · menor é melhor', 2, true] ] },
  /* REGUA DIFERENTE DOS GRUPOS DE CIMA. Tudo acima e por 90 minutos de jogo; estes dois
     grupos sao por 30 MINUTOS DE CADA FASE, que e como a API entrega (ela nao divide a
     fase por 90). Comparar um `p30tip` com um `p90` direto e o erro classico da casa —
     por isso a regua esta escrita no subtitulo de cada grupo, e nao so aqui. */
  { fora: true, t: 'Com a bola e sem a bola', d: 'Por 30 min de cada fase — não compare com os grupos acima, só entre si.', m: [
    ['mm_c',  'Metros por minuto, com a bola',        'm/min · 30 TIP',  1],
    ['mm_s',  'Metros por minuto, sem a bola',        'm/min · 30 OTIP', 1],
    ['hi_c',  'Alta intensidade, com a bola',         'm · 30 TIP',      0],
    ['hi_s',  'Alta intensidade, sem a bola',         'm · 30 OTIP',     0],
    ['spn_c', 'Sprints, com a bola',                  'por 30 TIP',      2],
    ['spn_s', 'Sprints, sem a bola',                  'por 30 OTIP',     2] ] },
  /* "Corridas sem bola" NAO e o mesmo que o "sem a bola" do grupo de cima. Ali o time esta
     sem a posse (fase defensiva); aqui o TIME TEM a bola e o JOGADOR nao — ataque da
     profundidade, apoio, sobreposicao. Por isso sao todas medidas por 30 min COM posse.
     Cobertura menor que o resto (28,8% no ago26): fora do Brasil, Argentina e das copas
     sul-americanas, a celula vem vazia. Vazia, nao zero. */
  { fora: true, t: 'Corridas sem bola', d: 'Off Ball Runs · o time com a bola e o jogador sem ela. Nem toda liga tem.', m: [
    ['obr',      'Corridas sem bola',                 'por 30 TIP', 2],
    ['obr_hsr',  '...acima da corrida rápida',        'por 30 TIP', 2],
    ['obr_area', '...que entram na área',             'por 30 TIP', 2],
    ['obr_per',  '...que quebram linha',              'por 30 TIP', 2],
    ['obr_rec',  '...que receberam a bola',           'por 30 TIP', 2],
    ['obr_rem',  '...que viraram remate em 10s',      'por 30 TIP', 2] ] },
];
const FS_TODAS = FS_GRUPOS.flatMap(g => g.m);
const FS_CORES = ['#2f7fe0', '#e5562a', '#22a558', '#c9971a', '#8d5be0', '#d63e7c', '#1aa3a3', '#e07a1a', '#6aa628', '#5a6ce0',
                  '#b8412f', '#2f9c8a'];
/* Nao ha colunas vazias de reserva. Tinha duas, com um "+" cada, mas o clique nao
   podia preencher AQUELA coluna: a ordem das colunas e calculada (extras, depois os
   tops, depois o filtro), entao o jogador escolhido aparecia no comeco e a vaga
   continuava vazia — parecia quebrado. Um botao so, no canto, que leva ao campo de
   busca; a coluna entra na frente. */
const FS_VAGAS = 0;
const FS_ROTULO = 188;    /* largura da coluna dos rotulos das linhas */
const FS_COL_MIN = 92;    /* largura confortavel: o nome do jogador cabe inteiro */
/* Piso de verdade. Com dez jogadores mais as duas medias e as duas referencias, em tela
   de 1440px nao cabe todo mundo a 92px e o navegador desenhava a barra de rolagem
   horizontal. Espremer ate 70 e melhor do que rolar de lado: o nome corta com
   reticencias (esta inteiro no balao) e a matriz continua sendo lida de uma vez. */
const FS_COL_ABS = 70;
let fsPos = 'MEI';
let fsLigaLista = '';     /* campeonato escolhido para a lista por liga */
const TODOS_CAMP = '*';   /* opcao "todos os campeonatos" dessa mesma lista */
const SUL_CAMP = '@sul';  /* opcao "sul-americanos, sem o Brasil" — GRUPOS_LIGA.sulamerica */

/* ---------------- resumo primeiro, detalhe ao clicar ----------------
   Vinte e cinco indicadores por quinze colunas sao quase quatrocentas celulas, quase
   todas marcadas — e quando tudo se destaca nada se destaca. A matriz abre com SEIS
   linhas: o indice geral e o de cada grupo. Clicar num grupo abre os indicadores dele.
   Nada se perdeu; o que mudou e quem decide o que aparece. O estado fica no navegador,
   entao a tela volta como voce deixou. */
/* ---------------- forma de ver ----------------
   'matriz' e a tabela de sempre. As outras tres vem de static/fs_visoes.js e recebem o
   pacote de fsPacote(). A escolha fica no navegador. */
let FS_VISAO = 'matriz';
try { FS_VISAO = localStorage.getItem('sc2027_fs_visao') || 'matriz'; } catch (e) {}
const FS_VISAO_ROT = { matriz: 'Matriz', mapa: 'Mapa', reguas: 'Réguas', tiras: 'Tiras', onze: 'Onze físico' };
function fsTrocarVisao(v) {
  FS_VISAO = FS_VISAO_ROT[v] ? v : 'matriz';
  try { localStorage.setItem('sc2027_fs_visao', FS_VISAO); } catch (e) {}
  $$('#fsVisao button').forEach(b => b.classList.toggle('on', b.dataset.v === FS_VISAO));
  fsRender();
}

/* O pacote que os layouts alternativos leem. Mesmo formato do arquivo de propostas
   (dados-meia.json), so que montado ao vivo a partir da aba: a coorte da posicao nas
   Series A e B, os comparados (que podem vir de qualquer liga), as medias e as duas
   referencias, tudo com percentil e indice na regua de sempre. */
function fsPacote(co, colunas) {
  const grupos = FS_GRUPOS.map(g => ({ t: g.t, d: g.d,
    m: g.m.map(([k, rot, un, casas, menor]) => ({ k, rot, un, casas, menor: !!menor })) }));
  const ind = grupos.flatMap(g => g.m);
  const jogo = j => ({
    pk: primaryKey(j),
    n: j.n, t: j.t, l: j.l, idade: j.id_, nac: j.nac, ct: j.ct, sc_n: j.sc_n,
    idx: fsIndices(co, j),
    v: Object.fromEntries(ind.map(i => [i.k, typeof j[i.k] === 'number' ? j[i.k] : null])),
    p: Object.fromEntries(ind.map(i => [i.k, fsPct(co, i.k, j[i.k], i.menor)])),
  });
  /* populacao = coorte + comparados de fora dela, sem repetir */
  const vistos = new Set();
  const jogadores = [];
  co.lista.concat(colunas.map(c => c.j)).forEach(j => {
    const pk = primaryKey(j);
    if (vistos.has(pk)) return;
    vistos.add(pk);
    const x = jogo(j);
    if (x.idx.geral != null) jogadores.push(x);
  });
  jogadores.sort((a, b) => b.idx.geral - a.idx.geral);
  const refs = (RAIO && RAIO.refs && RAIO.refs[fsPos]) || {};
  const ref = g => (g && g.valores) ? {
    nomes: g.nomes, v: g.valores, idx: fsIndices(co, g.valores),
    p: Object.fromEntries(ind.map(i => [i.k, fsPct(co, i.k, g.valores[i.k], i.menor)])),
  } : null;
  const naCoorte = new Set(co.lista.map(primaryKey));
  return {
    pos: nomePos(fsPos), sig: sig(fsPos), n: co.lista.length,
    /* comparados de fora da coorte (outra liga): entram em `jogadores` mas nao sao
       populacao — os layouts contam "42 + 1 de fora", nao "43" */
    nFora: jogadores.filter(j => !naCoorte.has(j.pk)).length,
    grupos, indicadores: ind, jogadores,
    /* NOMES sao rotulo; a identidade e a chave. Casar destaque por nome destacava o
       homonimo errado (dois Vitinho, dois Juninho na mesma posicao). */
    destaque: colunas.map(c => c.j.n),
    destaquePks: colunas.map(c => primaryKey(c.j)),
    mediaA: co.A.m, mediaB: co.B.m,
    refBR: ref(refs.brasil), refMU: ref(refs.mundo),
    refSobe: ref(refs.sobe), refCai: ref(refs.cai),
  };
}

/* Tirar alguem nao pode chamar o proximo da fila. "Top 5 da Serie A" e uma receita que
   devolve 5 sempre: excluido um, o sexto entrava no lugar e a coluna parecia so ter
   trocado de nome. No primeiro x a lista da tela vira escolha explicita e as receitas
   se desligam; dai em diante tirar e tirar. Devolve se congelou, para o aviso. */
function fsTirar(pk) {
  const congelou = fsCongelar();
  fsExtras = fsExtras.filter(x => x !== pk);
  fsOcultos.add(pk);
  fsRender();
  return congelou;
}

/* Tirar + o aviso do congelamento. Existia so no × do cabecalho da matriz; agora que o
   mesmo gesto aparece no menu do ↗ (e nas formas que escondem o cabecalho), o aviso
   precisa vir junto em todos — senao a lista para de repor e o usuario nao sabe por que. */
function fsTirarAviso(pk) {
  const congelou = fsTirar(pk);
  if (congelou) toast('Comparação fixada nos que estavam na tela — ' +
                      'agora tirar não chama o próximo da fila');
}

/* O que o menu do ↗ recebe para poder tirar da comparacao. */
function fsTirarCfg(pk) {
  return { rotulo: 'tirar da comparação', acao: () => fsTirarAviso(pk) };
}

/* O pacote da ultima forma desenhada: o balao e o clique nos pontos leem daqui. */
let FS_D = null;

/* Chips dos comparados, acima do palco. Nas formas alternativas o cabecalho da matriz
   (onde ficava o x de cada um) esta escondido — sem isto nao havia como tirar alguem. */
function fsChips(colunas) {
  const el = $('#fsChips');
  if (!el) return;
  el.innerHTML = colunas.length
    ? '<span class="fs-chips-rot">Na comparação</span>' + colunas.map(c => {
        const pk = primaryKey(c.j);
        return '<span class="fs-chip" data-pk="' + esc(pk) + '" title="' + esc(c.j.t + ' · ' + c.j.l) +
          '">' + raioIcone(pk) + esc(c.j.n) +
          '<b class="fs-chip-levar" title="Levar para o campograma — escolha a posição (dele: ' + esc(sig(c.j.p)) + ')">↗</b>' +
          '<b class="fs-chip-x" title="Tirar da comparação">×</b></span>';
      }).join('') + '<span class="fs-chips-dica">↗ leva para o campograma · clique num ponto cinza para trazer alguém</span>'
    : '<span class="fs-chips-dica">Ninguém na comparação — clique num ponto cinza ou use "Adicionar jogador".</span>';
  el.querySelectorAll('.fs-chip-x').forEach(x => {
    x.onclick = e => {
      e.stopPropagation();
      const congelou = fsTirar(x.parentElement.dataset.pk);
      if (congelou) toast('Comparação fixada nos que estavam na tela — agora tirar não chama o próximo da fila');
    };
  });
  el.querySelectorAll('.fs-chip-levar').forEach(b => {
    const pkC = b.parentElement.dataset.pk;
    b.onclick = e => menuLevar(e, pkC, null, null, fsTirarCfg(pkC));
  });
}

/* ---------------- foco: um jogador aberto no topo ----------------
   Clicar num jogador no grafico (qualquer das tres formas) faz tres coisas: traz para a
   comparacao se ainda nao esta, destaca o ponto dele no desenho e abre este painel
   ACIMA do grafico com a analise miuda — os cinco grupos contra as duas referencias e
   os 25 indicadores com valor, percentil e de quem ele passa. Fica aberto ate fechar
   ou clicar em outro; muda de posicao, fecha. */
let FS_FOCO_PK = null;
function fsFocar(pk) {
  FS_FOCO_PK = pk || null;
  fsFocoRender();
  fsMarcarFoco();
}
function fsMarcarFoco() {
  const palco = $('#fsPalco');
  if (!palco) return;
  palco.querySelectorAll('[data-pk].foco').forEach(e => e.classList.remove('foco'));
  if (FS_FOCO_PK) palco.querySelectorAll('[data-pk="' + CSS.escape(FS_FOCO_PK) + '"]')
    .forEach(e => e.classList.add('foco'));
}
function fsFocoRender() {
  const el = $('#fsFoco');
  if (!el) return;
  const j = FS_FOCO_PK && FS_D ? FS_D.jogadores.find(x => x.pk === FS_FOCO_PK) : null;
  if (!j) { el.hidden = true; el.innerHTML = ''; return; }
  const D = FS_D, BR = D.refBR, MU = D.refMU;
  const fmt = (v, c) => typeof v === 'number' ? v.toFixed(c).replace('.', ',') : '–';
  const acima = (v, r, menor) => typeof v === 'number' && typeof r === 'number' && (menor ? v < r : v > r);
  /* contagens gerais */
  let nBR = 0, nMU = 0, nTot = 0;
  D.indicadores.forEach(i => {
    const v = j.v[i.k]; if (typeof v !== 'number') return;
    nTot++;
    if (BR && acima(v, BR.v[i.k], i.menor)) nBR++;
    if (MU && acima(v, MU.v[i.k], i.menor)) nMU++;
  });
  /* grupos: indice do jogador e das referencias numa regua 0-100 */
  const grupos = D.grupos.map((g, gi) => {
    const ij = j.idx.grupos[gi], ib = BR ? BR.idx.grupos[gi] : null, im = MU ? MU.idx.grupos[gi] : null;
    let aB = 0, aM = 0, n = 0;
    g.m.forEach(i => { const v = j.v[i.k]; if (typeof v !== 'number') return; n++;
      if (BR && acima(v, BR.v[i.k], i.menor)) aB++; if (MU && acima(v, MU.v[i.k], i.menor)) aM++; });
    const marca = (x, cls, tit) => x == null ? '' : '<i class="' + cls + '" style="left:' + x + '%" title="' + esc(tit + ' ' + x) + '"></i>';
    return '<div class="fs-foco-g"><div class="fs-foco-g-cab"><b>' + esc(g.t) + '</b>' +
      '<span class="fs-foco-g-idx">' + (ij == null ? '–' : ij) + '</span>' +
      '<span class="fs-foco-g-cont"><em class="br">' + aB + '/' + n + '</em><em class="mu">' + aM + '/' + n + '</em></span></div>' +
      '<div class="fs-foco-regua">' + marca(ib, 'br', 'ref. Brasil') + marca(im, 'mu', 'ref. mundo') +
      (ij == null ? '' : '<b style="left:' + ij + '%"></b>') + '</div>' +
      '<div class="fs-foco-ind">' + g.m.map(i => {
        const v = j.v[i.k], p = j.p[i.k];
        const b = BR ? acima(v, BR.v[i.k], i.menor) : false, m = MU ? acima(v, MU.v[i.k], i.menor) : false;
        return '<div class="fs-foco-i' + (m ? ' mu' : b ? ' br' : '') + '" title="' + esc(i.rot + ' · ' + i.un +
            (BR ? ' · ref. Brasil ' + fmt(BR.v[i.k], i.casas) : '') + (MU ? ' · ref. mundo ' + fmt(MU.v[i.k], i.casas) : '') +
            (p != null ? ' · percentil ' + p : '')) + '">' +
          '<span class="r">' + esc(i.rot) + '</span><span class="v">' + fmt(v, i.casas) + '</span>' +
          '<span class="p">' + (p == null ? '' : 'p' + p) + '</span>' +
          '<span class="t"><i class="' + (m ? 'on' : '') + ' mu"></i><i class="' + (b ? 'on' : '') + ' br"></i></span></div>';
      }).join('') + '</div></div>';
  }).join('');
  const naComp = D.destaquePk.has(j.pk);
  el.innerHTML =
    '<div class="fs-foco-topo">' + raioIcone(j.pk) + '<b class="fs-foco-nome">' + esc(j.n) + '</b>' +
      '<span class="fs-foco-sub">' + esc(j.t) + ' · ' + esc(j.l) + (j.idade ? ' · ' + j.idade + 'a' : '') +
      (j.ct ? ' · até ' + esc(mesAnoCurto(j.ct)) : '') + (j.sc_n ? ' · ' + j.sc_n + ' jogos rastreados' : '') + '</span>' +
      '<span class="fs-foco-geral">índice <b>' + (j.idx.geral == null ? '–' : j.idx.geral) + '</b></span>' +
      '<span class="fs-foco-placar"><em class="br" title="indicadores acima da referência do Brasil">Brasil <b>' + nBR + '</b>/' + nTot + '</em>' +
      '<em class="mu" title="indicadores acima da referência do mundo">mundo <b>' + nMU + '</b>/' + nTot + '</em></span>' +
      (naComp ? '' : '<button class="fs-foco-bt" id="fsFocoAdd">+ comparar</button>') +
      '<button class="fs-foco-bt levar" id="fsFocoLevar" title="Levar para o campograma — escolha a posição">↗ campograma</button>' +
      '<button class="fs-foco-x" id="fsFocoX" title="Fechar">×</button></div>' +
    '<div class="fs-foco-grupos">' + grupos + '</div>';
  el.hidden = false;
  $('#fsFocoX').onclick = () => fsFocar(null);
  const add = $('#fsFocoAdd'); if (add) add.onclick = () => fsAdicionar(j.pk);
  $('#fsFocoLevar').onclick = e => menuLevar(e, j.pk, null, null,
    { rotulo: 'tirar da comparação', acao: () => { fsTirarAviso(j.pk); fsFocar(null); } });
}

/* Balao e clique, iguais nas tres formas. Os renderizadores marcam cada jogador com
   data-pk; daqui a gente resolve quem e, mostra o balao e, no clique, traz para a
   comparacao. Delegado no palco, entao vale para o que cada forma desenhar. */
function fsLigarPalco() {
  const palco = $('#fsPalco'), dica = $('#fsDica');
  if (!palco || !dica || palco.dataset.ligado) return;
  palco.dataset.ligado = '1';
  const acha = t => { const e = t && t.closest ? t.closest('[data-pk]') : null; return e && e.dataset.pk ? e : null; };
  const jog = pk => (FS_D && FS_D.jogadores.find(j => j.pk === pk)) || null;
  /* Dois baloes para o mesmo ponto e ruido: se o layout ja abriu o dele (as reguas e
     as tiras tem balao proprio, com o valor no ponto e a diferenca contra cada
     referencia), o generico fica quieto. O do layout abre antes — ele escuta no
     proprio elemento, este escuta no palco, e o evento sobe. */
  const balaoProprio = () => [...palco.querySelectorAll('[class*="-tip"], [class*="-dica"]')]
    .some(t => t.offsetParent !== null && getComputedStyle(t).display !== 'none' &&
               getComputedStyle(t).visibility !== 'hidden' && t.textContent.trim());
  /* O generico cede ao balao do layout SEMPRE que ele existir — nao importa quem abre
     primeiro. Desligar por forma nao servia: nas reguas so os nomes tem balao proprio,
     e os tracos da populacao ficavam mudos. Um observador no palco ve o balao do layout
     aparecer (no mousemove, depois deste mouseover) e esconde o generico na hora. */
  new MutationObserver(() => { if (!dica.hidden && balaoProprio()) dica.hidden = true; })
    .observe(palco, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'class'] });
  /* fase de CAPTURA: as reguas chamam stopPropagation no hover do traco, e o listener
     de borbulha no palco nunca chegava a rodar — a populacao ficava muda */
  palco.addEventListener('mouseover', e => {
    const el = acha(e.target); if (!el) return;
    if (el.closest('[data-tirar]') || el.matches('.fs-chip')) return;   /* chips: sem balao */
    const j = jog(el.dataset.pk); if (!j) return;
    if (balaoProprio()) { dica.hidden = true; return; }
    const naComp = FS_D.destaquePk.has(j.pk);
    const gr = FS_D.grupos.map((g, i) => '<span>' + esc(g.t.split(' ')[0]) + ' <b>' +
      (j.idx.grupos[i] == null ? '–' : j.idx.grupos[i]) + '</b></span>').join('');
    dica.innerHTML = '<div class="fs-dica-nome">' + raioIcone(j.pk) + '<b>' + esc(j.n) + '</b>' +
      (naComp ? '' : '<i class="fs-dica-add">clique para comparar</i>') + '</div>' +
      '<div class="fs-dica-sub">' + esc(j.t) + ' · ' + esc(j.l) + (j.idade ? ' · ' + j.idade + 'a' : '') +
      (j.sc_n ? ' · ' + j.sc_n + ' jogos' : '') + '</div>' +
      '<div class="fs-dica-idx"><span>Índice <b>' + (j.idx.geral == null ? '–' : j.idx.geral) + '</b></span>' + gr + '</div>';
    dica.hidden = false;
  }, true);
  palco.addEventListener('mousemove', e => {
    if (dica.hidden) return;
    if (balaoProprio()) { dica.hidden = true; return; }   /* o do layout chegou depois: cede */
    const r = dica.offsetParent ? dica.offsetParent.getBoundingClientRect() : palco.getBoundingClientRect();
    let x = e.clientX - r.left + 14, y = e.clientY - r.top + 14;
    if (x + dica.offsetWidth > r.width - 8) x = e.clientX - r.left - dica.offsetWidth - 14;
    dica.style.left = Math.max(0, x) + 'px'; dica.style.top = y + 'px';
  });
  palco.addEventListener('mouseout', e => { if (!acha(e.relatedTarget)) dica.hidden = true; }, true);
  palco.addEventListener('click', e => {
    /* x para tirar da comparacao: os layouts emitem <b data-tirar="pk">×</b> nos chips
       dos comparados; o app resolve aqui, igual ao x da matriz */
    const x = e.target.closest ? e.target.closest('[data-tirar]') : null;
    if (x) {
      e.stopPropagation(); e.preventDefault();
      dica.hidden = true;
      if (FS_FOCO_PK === x.dataset.tirar) FS_FOCO_PK = null;
      const congelou = fsTirar(x.dataset.tirar);
      if (congelou) toast('Comparação fixada nos que estavam na tela — agora tirar não chama o próximo da fila');
      return;
    }
    const el = acha(e.target); if (!el) return;
    const pk = el.dataset.pk;
    dica.hidden = true;
    FS_FOCO_PK = pk;
    if (FS_D && FS_D.destaquePk.has(pk)) { fsFocar(pk); return; }   /* ja comparado: so abre */
    fsAdicionar(pk);                                                 /* redesenha e o foco vem junto */
  }, true);
}

/* Desenha a forma escolhida. A matriz ja foi montada (e o que alimenta a contagem do
   rodape e os botoes das colunas); aqui so se decide o que fica visivel. */
function fsDesenharVisao(co, colunas) {
  const tab = $('#fsMatriz'), palco = $('#fsPalco'), chips = $('#fsChips');
  if (!palco) return;
  /* O Onze fisico nao depende da posicao escolhida nem das referencias do raio: le o
     cenario aberto no campograma. Por isso e desenhado antes de tudo o resto. */
  if (FS_VISAO === 'onze') {
    tab.style.display = 'none';
    palco.hidden = false;
    if (chips) chips.hidden = true;
    palco.className = 'fs-palco fs-vis-onze';
    const dica0 = $('#fsDica'); if (dica0) dica0.hidden = true;
    const foco0 = $('#fsFoco'); if (foco0) foco0.hidden = true;
    fsOnzeFisico(palco);
    return;
  }
  const alt = FS_VISAO !== 'matriz' && window.FS_VISOES && FS_VISOES[FS_VISAO];
  tab.style.display = alt ? 'none' : '';
  palco.hidden = !alt;
  if (chips) chips.hidden = !alt;
  palco.className = 'fs-palco' + (alt ? ' fs-vis-' + FS_VISAO : '');
  const dica = $('#fsDica'); if (dica) dica.hidden = true;
  const foco = $('#fsFoco'); if (foco) foco.hidden = true;
  if (!alt) return;
  fsChips(colunas);
  fsLigarPalco();
  if (!RAIO) {
    /* o raio_ref.json chega logo depois da base; sem ele nao ha referencia. A mensagem
       de "goleiro" aqui seria mentira — e o aviso some sozinho: iniciar() redesenha a
       aba quando o arquivo chega. */
    palco.innerHTML = '<div class="fs-palco-aviso">' + (RAIO_FALHOU
      ? 'As referências físicas (dados/raio_ref.json) não carregaram — sem elas esta forma de ver não existe. Use a Matriz.'
      : 'Carregando as referências físicas…') + '</div>';
    return;
  }
  const D = fsPacote(co, colunas);
  D.destaquePk = new Set(D.destaquePks);
  FS_D = D;
  if (!D.refBR || !D.refMU) {
    palco.innerHTML = '<div class="fs-palco-aviso">Sem referência física para ' +
      esc(nomePos(fsPos).toLowerCase()) + ' — a régua do raio é de jogador de linha. ' +
      'Esta forma de ver precisa das duas referências; use a Matriz.</div>';
    return;
  }
  try { FS_VISOES[FS_VISAO](D, palco); fsMarcarFoco(); fsFocoRender(); }
  catch (e) {
    console.error('visão ' + FS_VISAO + ' quebrou:', e);
    palco.innerHTML = '<div class="fs-palco-aviso">Esta forma de ver quebrou ao desenhar: ' +
      esc(String(e)) + '</div>';
  }
}

/* ---------------- ONZE FISICO (estudo V2, B1.md, conclusao 2) ----------------
   O achado mais forte do Bloco 1 nao e sobre um jogador, e sobre o ONZE: o que rende e nao
   ter jogador lento, nao ter o mais rapido. A distancia em km/h entre o mais rapido e o mais
   lento dos titulares anda contra o rendimento nas cinco temporadas; o quartil mais estreito
   (2,7 km/h) fez 55 pontos, e quem cai tem 4,0 a 4,35 km/h. O elo lento costuma ser meia ou
   volante. Esta forma de ver pega os 10 titulares de linha (estrela) do cenario aberto e
   mostra exatamente isso: quem esta abaixo de 27 km/h, a amplitude, e quanto ela cai sem o
   elo lento. Quem nao tem rastreio aparece como "fisico nao verificado" — nunca como zero. */
let FS_PK_TUDO = null;
function fsJogadorPk(pk) {
  if (!FS_PK_TUDO || !FS_PK_TUDO.size) FS_PK_TUDO = new Map(BASE.map(j => [primaryKey(j), j]));   /* não guarda mapa vazio: a base pode chegar depois */
  return FS_PK_TUDO.get(pk) || null;
}
function fsOnzeFisico(palco) {
  const piso = (FICHA && FICHA.piso) || { passa: 27, limite: 26.5 };
  const amp = (FICHA && FICHA.amplitude) || { boa: 2.7, cai: 4.0 };
  const tit = [];
  POSICOES.forEach(p => {
    if (p.c === 'GOL') return;
    (estado.elenco[p.c] || []).forEach(e => { if (e && e.titular) tit.push({ pos: p.c, e }); });
  });
  const com = [], sem = [];
  tit.forEach(t => {
    const j = t.e.pk ? fsJogadorPk(t.e.pk) : null;
    const v = j && typeof j.psv === 'number' ? j.psv : null;
    (v == null ? sem : com).push({ pos: t.pos, nome: t.e.nome || (j && j.n) || '?', v,
                                   src: j && j.fis_src, sc_n: j && j.sc_n });
  });
  if (!tit.length) {
    palco.innerHTML = '<div class="fs-palco-aviso">O cenário aberto não tem titular marcado (★) ' +
      'no campograma — marque os onze para ver a velocidade do onze.</div>';
    return;
  }
  com.sort((a, b) => a.v - b.v);
  const vs = com.map(x => x.v);
  const ampl = vs.length >= 2 ? Math.max(...vs) - Math.min(...vs) : null;
  const lento = com[0] || null;
  const semLento = vs.length >= 3 ? Math.max(...vs) - vs[1] : null;
  const lo = Math.min(25.5, (vs.length ? Math.min(...vs) : 27) - 0.5);
  const hi = Math.max(31.5, (vs.length ? Math.max(...vs) : 30) + 0.3);
  const x = v => ((v - lo) / (hi - lo) * 100).toFixed(1);
  /* 23/09: o numero principal e o PISO do onze, nao a amplitude. No B1 (conclusao 2) quem
     carrega o efeito e o mais lento (r +0,21) e a media (+0,22); o teto nao anda com nada
     (−0,09) — a amplitude punia ter um jogador muito rapido. Fica como leitura secundaria. */
  const lentoRef = (FICHA && FICHA.onze && FICHA.onze.lento_ref) || 27.4;
  const abaixo = com.filter(c => c.v < piso.passa);
  const media = vs.length ? vs.reduce((a, v) => a + v, 0) / vs.length : null;
  const classe = !vs.length ? '' : abaixo.length ? 'rep' : Math.min(...vs) >= lentoRef ? 'ok' : 'lim';
  const fmt = v => v == null ? '—' : v.toFixed(1).replace('.', ',');
  const barras = com.map(c => {
    const cl = c.v >= piso.passa ? 'ok' : c.v >= piso.limite ? 'lim' : 'rep';
    return '<div class="fo-l' + (c.v < lentoRef ? ' lento' : '') + '">' +
      '<span class="fo-pos">' + esc(c.pos) + '</span>' +
      '<span class="fo-nome" title="' + esc(c.nome + (c.sc_n ? ' · ' + c.sc_n + ' jogos rastreados' : '') +
        (c.src ? ' · físico de ' + c.src : '')) + '">' + esc(c.nome) +
        (c.src ? ' <small class="fo-src">' + esc(c.src) + '</small>' : '') + '</span>' +
      '<span class="fo-trilho"><i class="fo-barra ' + cl + '" style="width:' + x(c.v) + '%"></i>' +
        '<i class="fo-piso" style="left:' + x(piso.passa) + '%"></i></span>' +
      '<span class="fo-v">' + fmt(c.v) + ' km/h</span></div>';
  }).join('');
  palco.innerHTML = '<div class="fo">' +
    '<h3>Onze físico · ' + esc(estado.nome || 'cenário aberto') + '</h3>' +
    '<p class="fo-d">Os titulares de linha (★) do campograma pela velocidade de pico (PSV-99). ' +
      'A linha é o piso de ' + fmt(piso.passa) + ' km/h. O que rende não é ter o mais rápido: é não ter ' +
      'jogador lento — Santa Cruz V2, B1.md, conclusão 2.</p>' +
    '<div class="fo-resumo ' + classe + '"><div><b>' + abaixo.length + ' de ' + com.length + '</b>' +
      '<small>titulares abaixo de ' + fmt(piso.passa) + ' km/h' +
        (abaixo.length ? ': ' + abaixo.map(a => esc(a.nome) + ' (' + esc(a.pos) + ')').join(', ') : '') + '</small></div>' +
      (lento ? '<div><b>' + fmt(lento.v) + ' km/h</b><small>o mais lento · ' + esc(lento.nome) + ' (' +
        esc(lento.pos) + ') — no quartil que mais pontuou, o mais lento tinha ' + fmt(lentoRef) + '</small></div>' : '') +
      '<div><b>' + fmt(media) + ' km/h</b><small>média do onze</small></div>' +
      '<div class="fo-sec"><b>' + (ampl == null ? '—' : fmt(ampl) + ' km/h') + '</b><small>amplitude (leitura ' +
        'secundária: ' + fmt(amp.boa) + ' no quartil que mais pontuou, ' + fmt(amp.cai) + '+ em quem cai' +
        (semLento != null ? '; sem o mais lento, ' + fmt(semLento) : '') + ')</small></div>' + '</div>' +
    '<div class="fo-barras">' + (barras || '<p class="fo-d">Nenhum titular com rastreio.</p>') + '</div>' +
    (sem.length ? '<div class="fo-sem"><b>Físico não verificado (' + sem.length + ')</b> — sem rastreio do ' +
      'SkillCorner: ' + sem.map(s => esc(s.nome) + ' (' + esc(s.pos) + ')').join(', ') +
      '. Os números acima são só de quem tem dado.</div>' : '') +
    '</div>';
}

let FS_ABERTOS = new Set();
const CHAVE_FS_ABERTOS = 'sc2027_fs_abertos';
try {
  const g = JSON.parse(localStorage.getItem(CHAVE_FS_ABERTOS));
  if (Array.isArray(g)) FS_ABERTOS = new Set(g);
} catch (e) {}
function fsAlternarGrupo(id) {
  if (FS_ABERTOS.has(id)) FS_ABERTOS.delete(id); else FS_ABERTOS.add(id);
  try { localStorage.setItem(CHAVE_FS_ABERTOS, JSON.stringify([...FS_ABERTOS])); } catch (e) {}
  fsRender();
}
function fsChip(v, tit) {
  if (v == null) return '<td></td>';
  return '<td><span class="fs-idx ' + (v >= 67 ? 'a' : v >= 40 ? 'm' : 'b') +
    '" title="' + esc(tit || 'Índice: média dos percentis na posição') + '">' + v + '</span></td>';
}

/* Bandeira por campeonato: a liga vem como "Argentina A", "Brasil B", "Espanha C" —
   o pais e o prefixo. Serve so para o olho achar o campeonato mais rapido numa lista
   de cinquenta. */
const BANDEIRA = {
  Brasil:'🇧🇷', Argentina:'🇦🇷', Uruguai:'🇺🇾', Paraguai:'🇵🇾', Chile:'🇨🇱', Bolivia:'🇧🇴',
  Peru:'🇵🇪', Equador:'🇪🇨', Colombia:'🇨🇴', Venezuela:'🇻🇪',
  Portugal:'🇵🇹', Espanha:'🇪🇸', Italia:'🇮🇹', Inglaterra:'🏴󠁧󠁢󠁥󠁮󠁧󠁿', Alemanha:'🇩🇪', França:'🇫🇷',
  Holanda:'🇳🇱', Belgica:'🇧🇪', Suiça:'🇨🇭', Austria:'🇦🇹', Grecia:'🇬🇷', Polonia:'🇵🇱',
  Tcheca:'🇨🇿', Croacia:'🇭🇷', Servia:'🇷🇸', Romenia:'🇷🇴', Bulgaria:'🇧🇬', Hungria:'🇭🇺',
  Eslovaquia:'🇸🇰', Dinamarca:'🇩🇰', Noruega:'🇳🇴', Suecia:'🇸🇪', Escocia:'🏴󠁧󠁢󠁳󠁣󠁴󠁿', Turquia:'🇹🇷',
  Ucrania:'🇺🇦', Russia:'🇷🇺', EUA:'🇺🇸', Mexico:'🇲🇽', Japao:'🇯🇵', Coreia:'🇰🇷', China:'🇨🇳',
  Israel:'🇮🇱', Marrocos:'🇲🇦', Catar:'🇶🇦', Emirados:'🇦🇪', Bahrain:'🇧🇭',
  'Arabia Saudita':'🇸🇦',
};
function bandeira(liga) {
  const nome = String(liga || '');
  const chave = Object.keys(BANDEIRA).find(k => nome.startsWith(k));
  return chave ? BANDEIRA[chave] + ' ' : '';
}
let fsExtras = [];             /* pks acrescentados a mao */
let fsOcultos = new Set();     /* pks tirados das listas automaticas */
let fsBaseCache = null;
let fsMapaPk = null;

function fsBase() {
  if (!fsBaseCache) {
    fsBaseCache = BASE.filter(j => FISICO.some(([c]) => typeof j[c] === 'number'));
    fsMapaPk = new Map(fsBaseCache.map(j => [primaryKey(j), j]));
  }
  return fsBaseCache;
}
function fsNorm(t) {
  return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}
function fsFmt(v, casas) {
  return typeof v === 'number' ? v.toFixed(casas).replace('.', ',') : '—';
}
function fsMinJogos() { return parseInt($('#fsMin').value) || 0; }

/* coorte da posicao nas Series A e B: a regua de todos os percentis */
function fsCoorteAB() {
  const min = fsMinJogos();
  /* quem tem fisico de OUTRA temporada (fis_src, base do estudo V2) nao entra na regua: a
     coorte e a foto atual das Series A e B, e misturar anos deslocaria os percentis */
  const lista = fsBase().filter(j => j.p === fsPos && (j.l === 'Brasil A' || j.l === 'Brasil B') &&
                                     !j.fis_src && (Number(j.sc_n) || 0) >= min);
  const ord = {};
  FS_TODAS.forEach(([k]) => {
    ord[k] = lista.map(j => j[k]).filter(v => typeof v === 'number' && !isNaN(v)).sort((a, b) => a - b);
  });
  const media = liga => {
    const sub = lista.filter(j => j.l === liga);
    const m = {};
    FS_TODAS.forEach(([k]) => {
      const vs = sub.map(j => j[k]).filter(v => typeof v === 'number' && !isNaN(v));
      m[k] = vs.length ? vs.reduce((a, v) => a + v, 0) / vs.length : null;
    });
    return { n: sub.length, m };
  };
  return { lista, ord, A: media('Brasil A'), B: media('Brasil B') };
}
/* percentil (0-100) do valor na coorte; nos tempos, menor e melhor */
function fsPct(co, k, v, menor) {
  const o = co.ord[k];
  if (!o || o.length < 2 || typeof v !== 'number' || isNaN(v)) return null;
  let lo = 0, hi = o.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (o[m] < v) lo = m + 1; else hi = m; }
  const p = lo / (o.length - 1) * 100;
  return Math.round(Math.max(0, Math.min(100, menor ? 100 - p : p)));
}
/* indice por grupo = media dos percentis do grupo; geral = media dos grupos */
function fsIndices(co, j) {
  const grupos = FS_GRUPOS.map(g => {
    const ps = g.m.map(([k, , , , menor]) => fsPct(co, k, j[k], menor)).filter(p => p != null);
    return ps.length ? Math.round(ps.reduce((a, v) => a + v, 0) / ps.length) : null;
  });
  /* GRUPO `fora` NAO ENTRA NO INDICE GERAL, e por dois motivos independentes:

     1. REGUA DIFERENTE. "Com a bola e sem a bola" e por 30 min de cada fase, nao por 90.
        Media de percentil de reguas diferentes nao quer dizer nada — e a mesma razao pela
        qual o TIP/OTIP nunca entrou em score nenhum nos portais.
     2. COBERTURA DESIGUAL. "Corridas sem bola" existe para ~27% dos jogadores. Se entrasse,
        o indice de quem TEM o dado seria a media de 7 grupos e o de quem NAO tem, de 5 —
        dois numeros com o mesmo nome medindo coisas diferentes, lado a lado na mesma
        coluna. Pior que faltar: parece comparavel e nao e.

     Os dois grupos seguem aparecendo na matriz com seu proprio percentil por linha. O que
     nao acontece e virarem media com o resto. */
  const ok = grupos.filter((v, i) => v != null && !FS_GRUPOS[i].fora);
  return { grupos, geral: ok.length >= 3 ? Math.round(ok.reduce((a, v) => a + v, 0) / ok.length) : null };
}
/* Quantos grupos entram de fato no indice. Existe para o rotulo nao mentir: estava escrito
   "media dos cinco grupos" em dois lugares e, no dia em que o sexto grupo entrou, os dois
   continuaram dizendo cinco. */
const FS_N_IDX = FS_GRUPOS.filter(g => !g.fora).length;
const FS_ROT_IDX = 'média dos ' + ['zero','um','dois','três','quatro','cinco','seis','sete','oito']
  [FS_N_IDX] + ' grupos da régua por 90';
/* ---------------- FICHA FISICA V2 (estudo Santa Cruz V2, Bloco 1) ----------------
   Substitui o "Indice fisico geral" como linha de cima da matriz. O indice geral era a media
   de oito grupos, com volume, aceleracoes e giro dentro — e no meia dava 46 para quem subiu e
   54 para quem caiu: ordenava ao contrario. O estudo V2 concluiu (B1.md):
     - PISO: nenhum titular de linha abaixo de ~27 km/h de PSV-99 (conclusao 2, a mais forte);
     - INTENSIDADE acima da mediana: sprints e acoes de alta intensidade (conclusao 1, B1_perfis §3);
     - TRACO DA POSICAO: arrancadas e corridas para a area (conclusao 3; faixas em
       resultados/b1/posicao_faixas.csv, convertidas para a definicao do app por
       gerar_ficha_fisica.py, que diz qual caminho cada indicador tomou);
     - distancia, aceleracoes, giro e returno nao rendem ponto (conclusoes 1 e 5).
   A NOTA (so para ordenar) = 50% traco + 50% intensidade, em percentil na coorte. O piso nao
   entra na nota: e selo a parte, e quem reprova fica marcado, nao some. Goleiro fica fora
   (SkillCorner nao rastreia), e jogador com menos de 5 jogos rastreados tambem. */
let FICHA = null;
/* Onde o valor cai na faixa dos titulares de referencia: 0 abaixo do P25, 1 entre P25 e P50,
   2 entre P50 e P75, 3 acima do P75. */
function fichaDegrau(v, f) {
  if (typeof v !== 'number' || !f || f.p25 == null) return null;
  return v < f.p25 ? 0 : v < f.p50 ? 1 : v < f.p75 ? 2 : 3;
}
function fichaV2(co, j, pos, ehObjeto) {
  if (!FICHA || !j) return null;
  pos = pos || j.p || fsPos;
  const P = FICHA.posicoes[pos];
  if (!P) return null;                                        /* goleiro */
  if (!ehObjeto && (Number(j.sc_n) || 0) < (FICHA.min_jogos || 5)) return null;
  /* 23/09 (revisao no Cowork): a regua da ficha e a posicao na SERIE B — o estudo fala em
     "acima da mediana da Serie B", e e a liga que o Santa Cruz vai jogar. A coorte da matriz
     (Series A e B) segue valendo para as outras linhas; a ficha ignora o `co` que recebe. */
  co = fichaCoorte(pos);
  const psv = typeof j.psv === 'number' ? j.psv : null;
  const piso = psv == null ? null : psv >= FICHA.piso.passa ? 'passa'
             : psv >= FICHA.piso.limite ? 'limite' : 'reprova';
  const med = a => { const x = a.filter(v => v != null); return x.length ? x.reduce((s, v) => s + v, 0) / x.length : null; };
  /* MEI, ED e EE: o titular dos times que rendem sprinta MENOS (B1_perfis.md §2) — ali a
     intensidade nao entra. MEI tambem nao tem traco: o fisico dele e so o piso. */
  const inten = P.intensidade === false ? null : med(FICHA.intensidade.campos.map(k => fsPct(co, k, j[k])));
  const tr = P.traco.map(t => ({ k: t.k, rot: t.rot, v: typeof j[t.k] === 'number' ? j[t.k] : null,
                                 p: fsPct(co, t.k, j[t.k]), d: fichaDegrau(j[t.k], t), f: t }));
  const traco = med(tr.map(t => t.p));
  const degrau = med(tr.map(t => t.d));
  const nota = traco == null && inten == null ? null
             : traco == null ? inten : inten == null ? traco : 0.5 * traco + 0.5 * inten;
  return { psv, piso, soPiso: !P.traco.length && P.intensidade === false,
           int: inten == null ? null : Math.round(inten),
           traco: traco == null ? null : Math.round(traco), degrau, tr,
           nota: nota == null ? null : Math.round(nota) };
}
/* Ordem das listas automaticas: a nota da ficha; no MEI (so piso) a propria velocidade;
   sem ficha, o indice geral antigo. */
function fsOrdem(x) {
  if (x.f) return x.f.nota != null ? x.f.nota : (x.f.soPiso && x.f.psv != null ? x.f.psv : null);
  return x.idx.geral;
}
function fichaLegendaPos(pos) {
  const P = FICHA.posicoes[pos]; if (!P) return '<p>Goleiro: sem ficha física (o SkillCorner não rastreia).</p>';
  const rp = (RAIO && RAIO.refs && RAIO.refs[pos]) || {};
  const so = (rp.sobe || {}).valores || {}, ca = (rp.cai || {}).valores || {};
  const f1 = (v, c) => typeof v === 'number' ? v.toFixed(c).replace('.', ',') : '—';
  const sc = (k, c) => ' — quem subiu ' + f1(so[k], c) + ', quem caiu ' + f1(ca[k], c) +
    ' (média dos jogadores da posição nos clubes 1º–4º e 17º–20º, 2022–25)';
  const it = [];
  it.push('<b>Piso de velocidade:</b> PSV-99 de pelo menos ' + f1(FICHA.piso.passa, 1) + ' km/h (26,5–27 fica no limite)' + sc('psv', 1) +
    '. É o critério mais forte do estudo e vale para toda posição de linha.');
  const fx = (FICHA.intensidade_faixas || {})[P.setor] || {};
  if (P.intensidade === false) {
    it.push('<b>Intensidade:</b> não entra na nota desta posição — o titular dos times que rendem acima do dinheiro ' +
      (pos === 'MEI' ? 'no meia' : 'no extremo') + ' sprinta <i>menos</i> que os demais (B1_perfis §2). Sprints/90' + sc('spr_n', 1) + '.');
  } else {
    const r = (k, n) => fx[k] ? n + ' ' + f1(fx[k].p25, 1) + '–' + f1(fx[k].p75, 1) + ' (mediana ' + f1(fx[k].p50, 1) + '; demais titulares ' + f1(fx[k].demais, 1) + ')' : '';
    it.push('<b>Intensidade</b> = sprints/90 e ações de alta intensidade/90, em percentil na Série B da posição. Faixa do titular dos times que rendem (' +
      esc(P.setor.toLowerCase()) + '): ' + r('spr_n', 'sprints') + '; ' + r('hi_n', 'ações de alta intensidade') + '. Mínimo de referência = o primeiro número (P25). Sprints/90' + sc('spr_n', 1) + '.');
  }
  if (P.traco.length) {
    it.push('<b>Traço da posição:</b> ' + P.traco.map(t => esc(t.rot) + ' ' + (t.p25 != null ? f1(t.p25, 2) + '–' + f1(t.p75, 2) : 'sem faixa')).join('; ') +
      ' (faixa P25–P75 do titular dos times que rendem).');
  } else it.push('<b>Traço da posição:</b> nenhum — no meia o físico é só o piso; o que decide é o técnico.');
  it.push('<b>Não rende ponto:</b> distância, acelerações, giro e "aguentar o returno" (ficam no bloco recolhido lá embaixo).');
  it.push('<span style="opacity:.75">Os números "percentil 60–68 de quem sobe" do estudo são do <b>time</b> (média dos onze), não de um jogador: por isso não batem com as colunas Quem sobe / Quem cai de cada posição.</span>');
  return '<ol>' + it.map(t => '<li>' + t + '</li>').join('') + '</ol>';
}
function fichaSelo(piso) {
  return piso === 'passa' ? '<span class="fv-selo ok" title="PSV-99 ≥ 27 km/h: passa o piso">passa</span>'
       : piso === 'limite' ? '<span class="fv-selo lim" title="PSV-99 entre 26,5 e 27 km/h: no limite">no limite</span>'
       : piso === 'reprova' ? '<span class="fv-selo rep" title="PSV-99 abaixo de 26,5 km/h: reprova o piso (fica marcado, não some)">reprova</span>'
       : '<span class="fv-selo nd" title="sem PSV-99 rastreado">—</span>';
}
function fichaDegrauRot(d) {
  if (d == null) return 'sem dado';
  return d < 1 ? 'abaixo do P25 da referência' : d < 2 ? 'entre P25 e P50' : d < 3 ? 'entre P50 e P75' : 'acima do P75';
}

/* A COR do preenchimento e a MESMA pergunta do contorno: em que nivel o jogador joga
   contra as medias das duas series. Antes era a faixa de percentil, e a celula dizia
   duas coisas ao mesmo tempo — o Bruninho batia as duas medias (contorno azul) com a
   barra cinza, porque estava no percentil 73 e o verde comecava em 75. O COMPRIMENTO da
   barra continua sendo o percentil: quanto ele vale dentro da posicao. */
/* O PREENCHIMENTO da barra do jogador volta a ser verde/ambar contra as medias da liga:
   bonina e roxo sao as cores das COLUNAS de referencia, e usa-las tambem no miolo das
   celulas dos jogadores fazia a matriz inteira parecer bonina e roxa — nao dava para
   achar as colunas de referencia no meio. O CONTORNO segue com os quatro niveis. */
function fsCorBarra(v, mA, mB, menor) {
  if (typeof v !== 'number' || isNaN(v) ||
      typeof mA !== 'number' || typeof mB !== 'number') return '';
  const forte = menor ? Math.min(mA, mB) : Math.max(mA, mB);
  const fraca = menor ? Math.max(mA, mB) : Math.min(mA, mB);
  if (melhorQue(v, forte, menor)) return ' cor-duas';
  if (melhorQue(v, fraca, menor)) return ' cor-uma';
  return '';
}

/* Melhor e maior, MENOS nos tempos (`menor`), onde melhor e menor. Toda comparacao
   com media tem de passar por aqui — foi errando isso que o estudo quase disse que a
   serie mais lenta era a melhor. */
function melhorQue(v, m, menor) { return menor ? v < m : v > m; }

/* Contorno da celula: verde quando o jogador bate as DUAS medias (Serie A e B), ambar
   quando bate so a mais fraca das duas. E a pergunta que se faz montando elenco —
   "ele joga em que nivel?" — respondida sem precisar comparar numero a numero. */
/* Nivel contra as MEDIAS da liga — decide a cor do preenchimento da barra. */
function fsGanho(v, mA, mB, menor) {
  if (typeof v !== 'number' || isNaN(v) || typeof mA !== 'number' || typeof mB !== 'number') return '';
  const forte = menor ? Math.min(mA, mB) : Math.max(mA, mB);
  const fraca = menor ? Math.max(mA, mB) : Math.min(mA, mB);
  if (melhorQue(v, forte, menor)) return ' bate-duas';
  if (melhorQue(v, fraca, menor)) return ' bate-uma';
  return '';
}

/* Contra as REFERENCIAS: duas perguntas INDEPENDENTES, nao uma escada.
   A versao anterior contornava a celula inteira com a cor do nivel mais alto — e como
   quase todo mundo bate alguma coisa, quase toda celula ficava com moldura e nada
   sobressaia. Pior: quem batia o mundo mostrava so roxo, e nao dava para ver que
   tambem tinha batido o Brasil.
   Agora e uma tarja fina na BORDA ESQUERDA da celula, partida ao meio: metade de cima
   roxa quando esta acima da referencia do mundo, metade de baixo bonina quando esta
   acima da referencia do Brasil. As duas acendem juntas quando as duas foram batidas, a
   celula que nao bate nada fica limpa, e o custo de espaco e zero. */
function fsMarcaRef(v, menor, rBR, rMU) {
  if (typeof v !== 'number' || isNaN(v)) return { cls: '', nota: '' };
  const br = typeof rBR === 'number' && melhorQue(v, rBR, menor);
  const mu = typeof rMU === 'number' && melhorQue(v, rMU, menor);
  return {
    cls: (br ? ' acima-br' : '') + (mu ? ' acima-mu' : ''),
    nota: br && mu ? ' · ACIMA das duas referências (Brasil e mundo)'
        : mu ? ' · acima da referência do mundo'
        : br ? ' · acima da referência do Brasil' : '',
  };
}

/* ---------- a barra: uma escala so para a linha inteira ----------
   Duas tentativas antes desta, as duas ruins por motivos opostos:
   1) PERCENTIL na coorte — satura. Qualquer valor acima do melhor brasileiro virava
      100%, e a Ref. Mundo (quase sempre fora da faixa daqui) ficava do tamanho de um
      jogador bom qualquer.
   2) PROPORCIONAL AO MAIOR (v ÷ máx) — nao discrimina. Velocidade de pico vai de 31 a
      33 km/h: todas as barras davam 95%, porque a escala comecava no zero e o zero nao
      diz nada aqui.
   A que vale: a linha define o seu proprio intervalo (do pior ao melhor entre TUDO que
   ela desenha — medias, referencias e jogadores) e a barra e a posicao dentro dele. Nos
   tempos (`menor`) a leitura inverte. Um piso de 8% garante que o ultimo ainda apareca.
   O percentil na coorte nao se perdeu: segue no balao de cada celula. */
let FS_ESCALA = null;   /* { max, min } da linha que esta sendo desenhada */
function fsLarg(v, menor) {
  const e = FS_ESCALA;
  if (!e || typeof v !== 'number' || isNaN(v)) return 8;
  const faixa = e.max - e.min;
  if (!(faixa > 0)) return 100;
  const r = menor ? (e.max - v) / faixa : (v - e.min) / faixa;
  return 8 + Math.max(0, Math.min(1, r)) * 92;
}

function fsCelula(co, k, v, casas, menor, lider, tit, mA, mB, rBR, rMU) {
  if (typeof v !== 'number' || isNaN(v)) return '<td class="fs-c vazio"><div class="fs-cl"><span class="v">–</span></div></td>';
  const p = fsPct(co, k, v, menor);
  const cor = fsCorBarra(v, mA, mB, menor);
  const mk = fsMarcaRef(v, menor, rBR, rMU);
  const nota = (cor === ' cor-duas' ? ' · acima das médias da Série A e da B'
              : cor === ' cor-uma' ? ' · acima da média mais fraca das duas'
              : ' · abaixo das duas médias') + mk.nota;
  return '<td class="fs-c' + cor + mk.cls +
    (lider ? ' lider' : '') + '" title="' + esc(tit) +
    (p != null ? ' · percentil ' + p : '') + nota + '"><div class="fs-cl">' +
    '<i class="fs-bar"><b style="width:' + fsLarg(v, menor).toFixed(1) + '%"></b></i>' +
    '<span class="v">' + fsFmt(v, casas) + '</span></div></td>';
}


/* Celula de media, agora na frente da matriz. `venc` marca qual das duas ganha. */
function fsCelulaMedia(co, k, v, casas, menor, venc) {
  if (typeof v !== 'number' || isNaN(v))
    return '<td class="fs-c media vazio"><div class="fs-cl"><span class="v">–</span></div></td>';
  const p = fsPct(co, k, v, menor);
  return '<td class="fs-c media' + (venc ? ' venceu' : '') + '" title="' +
    esc(fsFmt(v, casas) + (p != null ? ' · percentil ' + p + ' na posição' : '')) +
    '"><div class="fs-cl">' +
    '<i class="fs-bar"><b style="width:' + fsLarg(v, menor).toFixed(1) + '%"></b></i>' +
    '<span class="v">' + fsFmt(v, casas) + '</span></div></td>';
}
function fsQuemGanha(mA, mB, menor) {
  if (typeof mA !== 'number' || typeof mB !== 'number' || mA === mB)
    return '<td class="fs-ganha"><span class="e">=</span></td>';
  const a = melhorQue(mA, mB, menor);
  return '<td class="fs-ganha"><span class="' + (a ? 'a' : 'b') + '" title="Série ' +
    (a ? 'A' : 'B') + ' leva vantagem neste indicador">' + (a ? 'A' : 'B') + '</span></td>';
}

/* Fim de contrato na coluna, com bolinha para quem vence ate dezembro de 2026 —
   sao esses que dao para levar sem pagar clube nenhum, e e a primeira coisa que se
   procura ao montar elenco. */
/* Janeiro de 2027 e nao dezembro de 2026: a Serie B de 2027 comeca em abril, entao
   quem vence em janeiro esta tao livre quanto quem vence em dezembro. Uma data so,
   valendo para a bolinha da coluna e para o selo das listas. */
const FS_LIVRE_ATE = '2027-01';
function fsLivre(j) { return !!j.ct && j.ct.slice(0, 7) <= FS_LIVRE_ATE; }
/* `curto` e a versao de UMA linha, para o cabecalho da matriz: vira <span>, mes/ano
   abreviado e sem a bolinha — o verde cheio ja e a marca. */
function fsContrato(j, curto) {
  if (!j.ct) {
    return curto ? '<span class="fs-ct sem" title="contrato não informado">sem</span>'
                 : '<div class="fs-ct sem" title="contrato não informado">sem contrato</div>';
  }
  const livre = fsLivre(j);
  const tit = 'contrato até ' + j.ct + (livre ? ' — vence a tempo da temporada 2027' : '');
  if (curto) {
    return '<span class="fs-ct' + (livre ? ' livre' : '') + '" title="' + esc(tit) + '">' +
      esc(mesAnoCurto(j.ct)) + '</span>';
  }
  return '<div class="fs-ct' + (livre ? ' livre' : '') + '" title="' + esc(tit) + '">' +
    (livre ? '<i></i>' : '') + esc(mesAno(j.ct) || '—') + '</div>';
}

function fsCabecalho(c) {
  const j = c.j;
  /* De que serie ele e: e a informacao que o olho precisa achar primeiro numa matriz
     com dez colunas misturadas. Vai em dois lugares — o selo ao lado do indice e a
     tarja no topo da coluna, que atravessa a largura toda. */
  const serie = j.l === 'Brasil A' ? 'a' : j.l === 'Brasil B' ? 'b' : 'x';
  const rotSerie = j.l === 'Brasil A' ? 'Série A' : j.l === 'Brasil B' ? 'Série B' : j.l;
  const tag = '<span class="fs-serie ' + serie + '" title="' + esc(j.l) +
    (c.tipo === 'A' || c.tipo === 'B'
      ? ' · um dos 5 melhores da série pelo índice físico'
      : c.tipo === 'filtro' ? ' · veio do filtro' : '') + '">' +
    (c.tipo === 'A' || c.tipo === 'B' ? '★ ' : '') + esc(rotSerie) + '</span>';
  /* Clube, liga e amostra saem do cabecalho e vao para o balao: com dez colunas,
     quatro linhas de texto por coluna empurravam a matriz inteira para fora da tela. */
  const ficha = [j.t, j.l + (j.p !== fsPos ? ' · ' + sig(j.p) : ''),
                 j.sc_n ? j.sc_n + ' jogos rastreados · ' + fsFmt(j.sc_min, 0) + ' min por jogo' : '']
                .filter(Boolean).join(' · ');
  return '<th class="fs-col serie-' + serie + '" style="--cor:' + c.cor + '" data-pk="' +
    esc(primaryKey(j)) + '" data-id="' + j.id + '"' +
    ' title="' + esc(j.n + ' — ' + ficha) + '">' +
    '<div class="fs-nome">' + raioIcone(primaryKey(j)) + '<b>' + esc(j.n) + '</b>' +
      (ehEstrangeiroBase(j) ? ' <span class="selo-ex">' + esc(sigla(j.nac)) + '</span>' : '') + '</div>' +
    /* clube, idade e contrato numa LINHA so: em coluna de 130px cada um tomava uma
       linha propria e o cabecalho comia meia tela. O clube corta com reticencias (o
       nome inteiro esta no balao do <th>); idade e contrato nunca cortam. */
    '<div class="fs-meta"><span class="fs-clube">' + esc(j.t) + '</span>' +
      (j.id_ ? '<b class="fs-idade">' + j.id_ + 'a</b>' : '') +
      fsContrato(j, true) + '</div>' +
    '<div class="fs-idx-linha">' +
      (c.idx.geral != null ? '<span class="fs-idx ' + (c.idx.geral >= 67 ? 'a' : c.idx.geral >= 40 ? 'm' : 'b') +
        '" title="Índice físico geral: ' + FS_ROT_IDX + '">' + c.idx.geral + '</span>' : '') +
      tag + '</div>' +
    '<div class="fs-hd-bts">' +
      '<button class="fs-ficha" title="Ver a ficha">+</button>' +
      '<button class="fs-levar" title="Levar para o campograma — escolha a posição (dele: ' + esc(sig(j.p)) + ')">↗</button>' +
      '<button class="fs-x" title="Tirar da comparação">×</button>' +
    '</div></th>';
}

/* Linhas do bloco "Temporadas": minutagem, gols e bola parada das ultimas tres
   temporadas (dados/historico.json). Nao sao percentis do SkillCorner — a leitura
   aqui e contra a MEDIA da coorte (mesma posicao nas Series A e B), que e a mesma
   regua do resto da matriz. `ref` e a escala da barrinha quando existe um teto
   natural (uma temporada inteira = 3.400 min). */
function fsLinhasTemporada() {
  const T = HIST.temporadas || [];
  const soma = k => h => (h ? h.reduce((s, x) => s + ((x && x[k]) || 0), 0) : null);
  const linhas = [];
  T.forEach((ano, i) => linhas.push({
    id: 'min' + i, rot: 'Minutos ' + ano, un: 'minutos', casas: 0, ref: MIN_TEMPORADA,
    val: h => (h && h[i] && h[i].fonte !== 'ogol' ? (h[i].min || 0) : null),
    nota: h => (!h || !h[i] ? 'sem dado'
                : h[i].fonte === 'ogol'
                  ? (h[i].j || 0) + ' jogos pelo oGol, que não tem minutos · ' + (h[i].tm || '')
                  : (h[i].j || 0) + ' jogos · ' + h[i].tm + ' · ' + h[i].l),
  }));
  linhas.push({ id: 'min3', rot: 'Minutos nas três', un: 'soma', casas: 0, forte: 1,
                ref: MIN_TEMPORADA * 3, val: soma('min') });
  T.forEach((ano, i) => linhas.push({
    id: 'g' + i, rot: 'Gols ' + ano, un: 'gols', casas: 0,
    val: h => (h && h[i] ? (h[i].g || 0) : null),
    nota: h => (h && h[i] ? (h[i].a || 0) + ' assistências · ' + h[i].l : 'sem dado'),
  }));
  linhas.push({ id: 'g3', rot: 'Gols nas três', un: 'soma', casas: 0, forte: 1, val: soma('g') });
  T.forEach((ano, i) => linhas.push({
    id: 'a' + i, rot: 'Assistências ' + ano, un: 'assistências', casas: 0,
    val: h => (h && h[i] ? (h[i].a || 0) : null),
  }));
  linhas.push({ id: 'a3', rot: 'Assistências nas três', un: 'soma', casas: 0, forte: 1, val: soma('a') });
  linhas.push({ id: 'gc3', rot: 'Gols de cabeça nas três', un: 'soma', casas: 0, val: soma('gc') });
  linhas.push({
    id: 'cob', rot: 'Cobranças de bola parada', un: 'escanteio + falta /90', casas: 2,
    val: h => {
      const a = h && h[h.length - 1];
      return a ? Math.round((((a.esc || 0) + (a.fal || 0)) * 100)) / 100 : null;
    },
  });
  return linhas;
}

/* Media de cada linha de temporada na coorte — geral (a regua da cor) e por serie. */
function fsMediasTemporada(co, linhas) {
  const hs = co.lista.map(j => hist(primaryKey(j)));
  const media = (sel, fn) => {
    const v = [];
    co.lista.forEach((j, i) => {
      if (!sel(j)) return;
      const x = fn(hs[i]);
      if (typeof x === 'number' && !isNaN(x)) v.push(x);
    });
    return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
  };
  const r = { todos: {}, A: {}, B: {} };
  linhas.forEach(l => {
    r.todos[l.id] = media(() => true, l.val);
    r.A[l.id] = media(j => j.l === 'Brasil A', l.val);
    r.B[l.id] = media(j => j.l === 'Brasil B', l.val);
  });
  return r;
}

/* Materializa quem esta na tela como escolha explicita e desliga o que traria gente
   nova. Devolve true se realmente havia alguma receita ligada. */
function fsCongelar() {
  const automatico = $('#fsTopA').checked || $('#fsTopB').checked ||
                     (parseInt($('#fsTopFiltro').value) || 0) > 0;
  if (!automatico) return false;
  fsExtras = $$('#fsMatriz th.fs-col').map(th => th.dataset.pk);
  $('#fsTopA').checked = false;
  $('#fsTopB').checked = false;
  $('#fsTopFiltro').value = 0;
  return true;
}

let fsPintarRecolher = null;
function fsRender() {
  fsPerfilNota();
  fsAteNota();
  if (fsPintarRecolher) fsPintarRecolher();
  if (!BASE.length || !$('#fsMatriz')) return;
  const co = fsCoorteAB();
  /* A legenda da ficha V2: as quatro conclusoes do B1, uma linha cada, no topo da matriz */
  const leg = $('#fsLegendaV2');
  /* recolhida por padrao (23/09) e POR POSICAO (25/09): o texto geral misturava o percentil do
     TIME com o numero do jogador e confundia — no meia, "intensidade de quem sobe" aparecia menor
     que a de quem cai. Agora diz o que vale na posicao escolhida, em unidade de jogo. */
  if (leg) {
    const aberto = !!(leg.querySelector('details') || {}).open;
    leg.innerHTML = FICHA ? '<details' + (aberto ? ' open' : '') + '><summary><b>Ficha física V2 · ' + esc(sig(fsPos)) +
      '</b> · o que a régua mede nesta posição (estudo V2, Bloco 1)</summary>' + fichaLegendaPos(fsPos) + '</details>' : '';
  }
  const extras = fsExtras.map(pk => fsMapaPk.get(pk)).filter(Boolean);
  const extraSet = new Set(fsExtras);
  const top = liga => co.lista
    .filter(j => j.l === liga && !fsOcultos.has(primaryKey(j)) && !extraSet.has(primaryKey(j)))
    .map(j => ({ j, idx: fsIndices(co, j), f: fichaV2(co, j, fsPos, false) }))
    .filter(x => fsOrdem(x) != null)
    /* pela NOTA DA FICHA V2 quando ela existe: o indice geral ordenava o meia ao contrario */
    .sort((a, b) => fsOrdem(b) - fsOrdem(a)).slice(0, 5);

  const colunas = extras.map(j => ({ j, tipo: 'extra' }));
  if ($('#fsTopA').checked) top('Brasil A').forEach(x => colunas.push({ j: x.j, tipo: 'A' }));
  if ($('#fsTopB').checked) top('Brasil B').forEach(x => colunas.push({ j: x.j, tipo: 'B' }));
  /* os melhores do que o filtro deixou passar — e por aqui que entram jogadores de
     qualquer liga, lidos na mesma regua das Series A e B */
  const quantosFiltro = parseInt($('#fsTopFiltro').value) || 0;
  const pool = fsPool();
  if (quantosFiltro) {
    const jaTem = new Set(colunas.map(c => primaryKey(c.j)));
    pool.filter(j => !jaTem.has(primaryKey(j)) && !fsOcultos.has(primaryKey(j)))
      .map(j => ({ j, idx: fsIndices(co, j), f: fichaV2(co, j, fsPos, false) }))
      .filter(x => fsOrdem(x) != null)
      .sort((a, b) => fsOrdem(b) - fsOrdem(a))
      .slice(0, quantosFiltro)
      .forEach(x => colunas.push({ j: x.j, tipo: 'filtro' }));
  }
  colunas.forEach((c, i) => { c.idx = fsIndices(co, c.j); c.cor = FS_CORES[i % FS_CORES.length];
                              c.h = hist(primaryKey(c.j)); });
  const medias = $('#fsMedias').checked
    ? [{ rot: 'Média Série A', d: co.A }, { rot: 'Média Série B', d: co.B }] : [];
  /* As duas MEDIAS DE REFERENCIA da posicao: Brasil (lista curada) e Mundo (elite
     mundial). Sao a barra — e e contra a do BRASIL que o raio julga. Media de grupo, e
     nao um jogador so: com um unico nome a regua virava refem do outlier. */
  const refPos = (RAIO && RAIO.refs && RAIO.refs[fsPos]) || {};
  /* As duas referencias da Serie B respondem outra pergunta que as de Brasil e Mundo: nao
     "ele e bom no padrao da elite", e sim "ele esta no nivel fisico de quem SOBE da Serie
     B, ou no de quem CAI". Sao medias do SkillCorner das quatro temporadas completas,
     por posicao, geradas por gerar_raio_serieb.py. Vem desligadas: sao quatro colunas de
     referencia com as outras duas, e a tela ja e larga. */
  const refCols = [
    ...($('#fsRefs') && $('#fsRefs').checked ? [
      { k: 'brasil', rot: 'Ref. Brasil', cls: 'ref-br', d: refPos.brasil },
      { k: 'mundo',  rot: 'Ref. Mundo',  cls: 'ref-mu', d: refPos.mundo },
    ] : []),
    ...($('#fsRefSB') && $('#fsRefSB').checked ? [
      { k: 'sobe', rot: 'Quem SOBE', cls: 'ref-sb', d: refPos.sobe },
      { k: 'cai',  rot: 'Quem CAI',  cls: 'ref-cai', d: refPos.cai },
    ] : []),
  ].filter(r => r.d && r.d.valores);
  const refVazio = '<td class="fs-c media ref vazio"><div class="fs-cl"><span class="v">–</span></div></td>';
  const refTdVazio = refCols.map(() => refVazio).join('');
  const refTd = (k, casas, menor) => refCols.map(r => {
    const v = r.d.valores[k];
    if (typeof v !== 'number') return refVazio;
    const p = fsPct(co, k, v, menor);
    return '<td class="fs-c media ref ' + r.cls + '" title="' + esc(r.rot + ': ' +
      fsFmt(v, casas) + (p != null ? ' · percentil ' + p + ' na posição' : '') +
      ' — média de ' + r.d.n + ': ' + r.d.nomes.join(', ')) +
      '"><div class="fs-cl"><i class="fs-bar"><b style="width:' +
      fsLarg(v, menor).toFixed(1) + '%"></b></i>' +
      '<span class="v">' + fsFmt(v, casas) + '</span></div></td>';
  }).join('');
  /* colunas vazias no fim: dao onde encaixar mais um jogador sem ter que caçar o
     campo de busca la em cima */
  const vagas = Array.from({ length: FS_VAGAS });
  const tdVagas = vagas.map(() => '<td class="fs-vaga-c"></td>').join('');

  let h = '<thead><tr><th class="fs-canto"><span>' + esc(nomePos(fsPos)) + '</span>' +
    '<small>' + co.lista.length + ' com tracking na Série A + B' +
    (fsMinJogos() ? ' (≥ ' + fsMinJogos() + ' jogos)' : '') + '</small>' +
    '<button class="fs-add-bt" title="Escolher um jogador para entrar na comparação">' +
      '+ adicionar jogador</button></th>' +
    /* "Média A" em vez de "Média Série A": em coluna de 90px o nome inteiro, em caixa
       alta e com letter-spacing, cortava no "SÉRIE" e a serie sumia — justamente a
       informacao. A serie vai para a linha de baixo, junto da amostra. */
    medias.map(m => {
      const serie = m.rot.replace('Média ', '');          /* 'Série A' */
      /* `fs-sa`/`fs-sb`, nao `sa`/`sb`: `.sb` e o container da aba Serie B na folha
         global (max-width, display:flex, gap:30px, padding:22px 4px 60px) e pegava este
         <th> de carona — so a coluna B, porque `.sa` global nao existe. As colunas de
         referencia ao lado ja usavam nome hifenizado e por isso escaparam. */
      return '<th class="fs-media ' + (serie.endsWith('A') ? 'fs-sa' : 'fs-sb') +
        '" title="Média dos ' + m.d.n + ' ' + esc(nomePos(fsPos)) +
        (m.d.n === 1 ? '' : 's') + ' da ' + esc(serie) + ' que entram na régua">' +
        '<b>Média ' + esc(serie.slice(-1)) + '</b><small>' + esc(serie) + '<br>' + m.d.n + ' na régua</small></th>';
    }).join('') +
    (medias.length === 2 ? '<th class="fs-ganha-cab" title="Qual das duas séries leva ' +
      'vantagem no indicador">ganha</th>' : '') +
    refCols.map(r => '<th class="fs-media ' + r.cls + '" title="' + esc(r.rot +
      ' — média de ' + r.d.n + ' jogadores referência: ' + r.d.nomes.join(', ')) +
      '"><b>' + esc(r.rot) + '</b><small>' + r.d.n + (r.d.n === 1 ? ' jogador' : ' jogadores') +
      '</small></th>').join('') +
    colunas.map(fsCabecalho).join('') +
    vagas.map(() => '<th class="fs-vaga" title="Clique para escolher um jogador">' +
      '<button class="fs-vaga-bt">+</button><small>adicionar</small></th>').join('') +
    '</tr></thead>';

  let b = '<tbody>';

  /* bloco das temporadas: vem antes do fisico porque e o retrato de carreira —
     quanto jogou e quanto produziu — que contextualiza todo o resto */
  const linhasT = fsLinhasTemporada();
  if (linhasT.length && Object.keys(HIST.jogadores).length) {
    const mt = fsMediasTemporada(co, linhasT);
    const comHist = colunas.filter(c => c.h).length;
    /* fechado, o bloco mostra o numero que resume os tres anos: minutos somados. E o
       que se procura primeiro num jogador — quanto ele joga — e evita uma linha de
       resumo vazia so por causa do triangulo. */
    const lMin3 = linhasT.find(l => l.id === 'min3');
    const abertoT = FS_ABERTOS.has('t');
    const resumoT = c => {
      if (!c.h) return '<td><span class="fs-sem">sem histórico</span></td>';
      const v = lMin3 ? lMin3.val(c.h) : null;
      return '<td>' + (v == null ? '' : '<span class="fs-min3" title="minutos somados nas ' +
        'três temporadas">' + milhar(v) + '</span>') + '</td>';
    };
    b += '<tr class="fs-grupo abrivel' + (abertoT ? ' aberto' : '') + '" data-g="t"' +
      ' title="Minutagem, gols e bola parada do Wyscout nas temporadas ' +
      (HIST.temporadas || []).join(', ') + '"><td><i class="fs-seta">▸</i>' +
      '<b>Temporadas</b><span>' + (abertoT ? 'Wyscout · ' + (HIST.temporadas[0] || '') + '–' +
      (HIST.temporadas[HIST.temporadas.length - 1] || '') : 'minutos nas três') + '</span></td>' +
      medias.map(m => '<td>' + (lMin3 && mt.todos ? '' : '') + '</td>').join('') +
      (medias.length === 2 ? '<td></td>' : '') +
      refCols.map(() => '<td></td>').join('') +
      colunas.map(resumoT).join('') + tdVagas + '</tr>';
    if (abertoT) linhasT.forEach(l => {
      const vals = colunas.map(c => l.val(c.h));
      const validos = vals.filter(v => v != null);
      const melhor = validos.length ? Math.max.apply(null, validos) : null;
      const alvo = Math.max(l.ref || 0, melhor || 0, 0.0001);
      const med = mt.todos[l.id];
      const mA = mt.A[l.id], mB = mt.B[l.id];
      const medTd = medias.map(m => {
        const v = (m.rot.endsWith('A') ? mt.A : mt.B)[l.id];
        if (v == null) return '<td class="fs-c media vazio"><div class="fs-cl"><span class="v">–</span></div></td>';
        const venc = medias.length === 2 && mA != null && mB != null && mA !== mB &&
                     ((m.rot.endsWith('A')) === (mA > mB));
        return '<td class="fs-c media' + (venc ? ' venceu' : '') + '"><div class="fs-cl">' +
          '<i class="fs-bar"><b style="width:' +
            Math.max(2, Math.min(100, v / alvo * 100)).toFixed(0) + '%"></b></i>' +
          '<span class="v">' +
          (l.casas ? fsFmt(v, l.casas) : milhar(Math.round(v))) + '</span></div></td>';
      }).join('') + (medias.length === 2 ? fsQuemGanha(mA, mB, false) : '') + refTdVazio;

      b += '<tr' + (l.forte ? ' class="fs-soma"' : '') + '><td class="fs-rot" title="' +
        esc(l.rot + ' · ' + l.un) + '">' + esc(l.rot) +
        '<small>' + esc(l.un) + '</small></td>' + medTd +
        colunas.map((c, i) => {
          const v = vals[i];
          if (v == null) return '<td class="fs-c vazio"><div class="fs-cl"><span class="v">–</span></div></td>';
          const lider = melhor != null && v === melhor && validos.length > 1 && v > 0;
          const ganho = '';   /* temporadas nao tem referencia: so a cor da barra */
          const tit = l.rot + ': ' + fsFmt(v, l.casas) +
            (med != null ? ' · média da coorte ' + fsFmt(med, l.casas) : '') +
            (l.nota ? ' · ' + l.nota(c.h) : '');
          return '<td class="fs-c' + ganho + fsCorBarra(v, mA, mB, false) +
            (lider ? ' lider' : '') + '" title="' + esc(tit) +
            '"><div class="fs-cl">' +
            '<i class="fs-bar"><b style="width:' +
              Math.max(2, Math.min(100, v / alvo * 100)).toFixed(0) + '%"></b></i>' +
            '<span class="v">' + (l.casas ? fsFmt(v, l.casas) : milhar(v)) + '</span></div></td>';
        }).join('') + tdVagas + '</tr>';
    });
    if (abertoT && comHist < colunas.length) {
      b += '<tr class="fs-aviso"><td colspan="' + (2 + colunas.length + vagas.length + medias.length + refCols.length) + '">' +
        (colunas.length - comHist) + ' de ' + colunas.length + ' sem histórico do Wyscout: ' +
        'o cruzamento entre temporadas é por nome e idade, e nomes ambíguos ficam de fora ' +
        'em vez de mostrar a temporada de outra pessoa.</td></tr>';
    }
  }

  /* Medias e referencias tambem tem indice: sao mapas indicador->valor, que e
     exatamente o que fsIndices() le. Sem isso a linha de resumo falaria so dos jogadores
     e nao daria contra o que comparar. */
  const idxDe = obj => (obj ? fsIndices(co, obj) : null);
  const idxMedias = medias.map(m => idxDe(m.d.m));
  const idxRefs = refCols.map(r => idxDe(r.d.valores));
  const linhaResumo = (rot, sub, pegar, id, nota) => {
    const aberto = id != null && FS_ABERTOS.has(id);
    const tit = (obj, base) => rot + ': ' + (base == null ? '—' : base) +
      ' (média dos percentis na posição)' + (nota ? nota(obj) : '');
    return '<tr class="fs-grupo' + (id != null ? ' abrivel' : ' geral') +
      (aberto ? ' aberto' : '') + '"' + (id != null ? ' data-g="' + esc(id) + '"' : '') +
      '><td title="' + esc(rot + (sub ? ' — ' + sub : '') +
        (id != null ? ' · clique para abrir os indicadores' : '')) + '">' +
      (id != null ? '<i class="fs-seta">▸</i>' : '') +
      '<b>' + esc(rot) + '</b>' + (sub ? '<span>' + esc(sub) + '</span>' : '') + '</td>' +
      idxMedias.map((x, i) => fsChip(pegar(x), tit(medias[i].d.m, pegar(x)))).join('') +
      (medias.length === 2 ? '<td></td>' : '') +
      idxRefs.map((x, i) => fsChip(pegar(x), tit(refCols[i].d.valores, pegar(x)))).join('') +
      colunas.map(c => fsChip(pegar(c.idx), tit(c.j, pegar(c.idx)))).join('') +
      tdVagas + '</tr>';
  };

  /* Em quantos indicadores do grupo o jogador passa de cada referencia. E a mesma
     pergunta da tarja, respondida no nivel do grupo — sem abrir, ja da para ver quem
     bate a referencia em quatro de seis e quem bate em um. */
  const contaRef = (obj, ms) => {
    if (!obj) return null;
    let br = 0, mu = 0, n = 0;
    ms.forEach(([k, , , , menor]) => {
      const v = obj[k];
      if (typeof v !== 'number' || isNaN(v)) return;
      n++;
      const rb = refPos.brasil && refPos.brasil.valores[k];
      const rm = refPos.mundo && refPos.mundo.valores[k];
      if (typeof rb === 'number' && melhorQue(v, rb, menor)) br++;
      if (typeof rm === 'number' && melhorQue(v, rm, menor)) mu++;
    });
    return n ? { br, mu, n } : null;
  };
  const notaRef = c => {
    if (!c) return '';
    return ' · passa da ref. Brasil em ' + c.br + ' de ' + c.n +
           ' e da ref. mundo em ' + c.mu + ' de ' + c.n;
  };

  /* Uma linha de indicador, igual para qualquer grupo. Saiu de dentro do laco dos grupos
     porque a ficha V2 desenha as mesmas linhas (PSV-99, sprints, traco) fora dele. */
  const linhaInd = (k, rot, un, casas, menor, extra) => {
    const vals = colunas.map(c => (typeof c.j[k] === 'number' ? c.j[k] : null));
    const validos = vals.filter(v => v != null);
    const melhor = validos.length ? (menor ? Math.min.apply(null, validos) : Math.max.apply(null, validos)) : null;
    const mA = co.A.m[k], mB = co.B.m[k];
    const rBR = refPos.brasil && refPos.brasil.valores[k];
    const rMU = refPos.mundo && refPos.mundo.valores[k];
    /* a escala da linha inclui TUDO o que sera desenhado nela — medias, referencias e
       jogadores —, senao cada bloco teria a sua regua e a comparacao visual mentiria */
    const naLinha = validos.concat([mA, mB, rBR, rMU]
      .filter(x => typeof x === 'number' && !isNaN(x)));
    FS_ESCALA = naLinha.length
      ? { max: Math.max.apply(null, naLinha), min: Math.min.apply(null, naLinha) } : null;
    const medTd = medias.map(m => {
      const venc = medias.length === 2 && typeof mA === 'number' && typeof mB === 'number' &&
                   mA !== mB && ((m.rot.endsWith('A')) === melhorQue(mA, mB, menor));
      return fsCelulaMedia(co, k, m.d.m[k], casas, menor, venc);
    }).join('') + (medias.length === 2 ? fsQuemGanha(mA, mB, menor) : '') +
      refTd(k, casas, menor);
    return '<tr' + (extra && extra.cls ? ' class="' + extra.cls + '"' : '') +
      '><td class="fs-rot" title="' + esc(rot + ' · ' + un + (extra && extra.tit ? ' · ' + extra.tit : '')) +
      '">' + esc(rot) + '<small>' + esc(un) + (extra && extra.sub ? ' · ' + esc(extra.sub) : '') +
      '</small></td>' + medTd +
      colunas.map((c, i) => fsCelula(co, k, vals[i], casas, menor,
        melhor != null && vals[i] === melhor && validos.length > 1,
        rot + ': ' + fsFmt(vals[i], casas) + ' · média A ' + fsFmt(mA, casas) +
        ' · média B ' + fsFmt(mB, casas) +
        (typeof rBR === 'number' ? ' · ref. Brasil ' + fsFmt(rBR, casas) : '') +
        (typeof rMU === 'number' ? ' · ref. Mundo ' + fsFmt(rMU, casas) : '') +
        (extra && extra.cel ? extra.cel(vals[i]) : ''),
        mA, mB, rBR, rMU)).join('') +
      tdVagas + '</tr>';
  };
  const grupoAberto = (g, gi) => {
    let x = linhaResumo(g.t, g.d, o => o && o.grupos[gi], 'g' + gi, o => notaRef(contaRef(o, g.m)));
    if (FS_ABERTOS.has('g' + gi)) g.m.forEach(([k, rot, un, casas, menor]) => { x += linhaInd(k, rot, un, casas, menor); });
    return x;
  };

  /* ---------- FICHA FISICA V2 — as tres linhas de cima, sempre abertas ----------
     Medias e referencias tambem ganham ficha: sao mapas indicador->valor, e e contra a
     coluna "Quem SOBE" x "Quem CAI" que a ficha foi validada (gerar_ficha_fisica.py). */
  if (FICHA && FICHA.posicoes[fsPos]) {
    const fcol = colunas.map(c => fichaV2(co, c.j, fsPos, false));
    const fmed = medias.map(m => fichaV2(co, m.d.m, fsPos, true));
    const fref = refCols.map(r => fichaV2(co, r.d.valores, fsPos, true));
    const linhaV2 = (rot, sub, pegar, tit) =>
      '<tr class="fs-grupo geral fv-linha"><td title="' + esc(rot + ' — ' + sub) + '"><b>' + esc(rot) +
      '</b><span>' + esc(sub) + '</span></td>' +
      fmed.map(f => fsChip(pegar(f), tit(f))).join('') + (medias.length === 2 ? '<td></td>' : '') +
      fref.map(f => fsChip(pegar(f), tit(f))).join('') +
      fcol.map(f => (f ? fsChip(pegar(f), tit(f))
                       : '<td><span class="fs-sem" title="goleiro, ou menos de ' +
                         (FICHA.min_jogos || 5) + ' jogos rastreados">sem ficha</span></td>')).join('') +
      tdVagas + '</tr>';
    const PF = FICHA.posicoes[fsPos];
    b += linhaV2('Nota da ficha física',
                 !PF.traco.length && PF.intensidade === false
                   ? 'meia: sem nota — o físico do MEI é só o piso (B1_perfis §2)'
                   : PF.intensidade === false ? 'só o traço da posição (extremo: intensidade não entra) · Série B'
                   : '50% traço + 50% intensidade · percentil na Série B',
                 f => f && f.nota,
                 f => 'Nota da ficha: ' + (f && f.nota != null ? f.nota : '—') + ' · traço ' +
                      (f && f.traco != null ? f.traco : '—') + ' · intensidade ' +
                      (f && f.int != null ? f.int : '—') + ' (percentil na Série B da posição). O piso não entra na nota.');
    /* PISO: selo por coluna + a linha do PSV-99 */
    const seloTd = f => '<td class="fv-piso-c">' + fichaSelo(f && f.piso) + '</td>';
    b += '<tr class="fs-grupo geral fv-linha"><td title="Piso de velocidade — B1.md, conclusão 2"><b>Piso</b>' +
      '<span>PSV-99 ≥ 27 km/h · 26,5–27 no limite</span></td>' +
      fmed.map(seloTd).join('') + (medias.length === 2 ? '<td></td>' : '') +
      fref.map(seloTd).join('') + fcol.map(seloTd).join('') + tdVagas + '</tr>';
    b += linhaInd('psv', 'PSV-99 por partida', 'km/h', 2, false,
                  { cls: 'fv-sub', cel: v => (typeof v === 'number' ? (v >= 27 ? ' · passa o piso'
                    : v >= 26.5 ? ' · no limite do piso' : ' · REPROVA o piso de 27 km/h') : '') });
    /* INTENSIDADE */
    b += linhaV2('Intensidade', PF.intensidade === false
                   ? 'não entra na nota nesta posição (B1_perfis §2)'
                   : 'sprints e ações de alta intensidade · percentil na Série B',
                 f => f && f.int, f => 'Intensidade: ' + (f && f.int != null ? f.int : '—') +
                 ' — quem sobe fica no percentil 60–68, quem cai no 33–41 (B1_perfis.md §3)');
    b += linhaInd('spr_n', 'Número de sprints', 'por 90', 1, false, { cls: 'fv-sub' });
    b += linhaInd('hi_n', 'Ações de alta intensidade', 'por 90', 1, false, { cls: 'fv-sub' });
    /* TRACO DA POSICAO, com a faixa dos titulares de referencia na propria linha */
    b += linhaV2('Traço da posição', 'o que o titular dos times que rendem tem a mais',
                 f => f && f.traco, f => 'Traço: ' + (f && f.traco != null ? f.traco : '—') +
                 ' (percentil na posição) · ' + fichaDegrauRot(f && f.degrau) + ' — B1.md, conclusão 3');
    FICHA.posicoes[fsPos].traco.forEach(t => {
      const def = FS_TODAS.find(m => m[0] === t.k) || [t.k, t.rot, '', 2];
      const faixa = t.p25 != null ? 'ref. ' + fsFmt(t.p25, def[3]) + ' · ' + fsFmt(t.p50, def[3]) +
                    ' · ' + fsFmt(t.p75, def[3]) : 'sem faixa';
      b += linhaInd(t.k, def[1], def[2], def[3], false, {
        cls: 'fv-sub', sub: faixa,
        tit: 'faixa P25/P50/P75 dos titulares de referência (' + t.n_ref + ') — caminho: ' + t.caminho,
        cel: v => ' · ' + fichaDegrauRot(fichaDegrau(v, t)),
      });
    });
  } else {
    b += linhaResumo('Índice físico geral', FS_ROT_IDX, x => x && x.geral, null,
                     o => notaRef(contaRef(o, FS_TODAS)));
  }

  /* Os grupos que o estudo V2 nao descarta ficam como estavam: Velocidade, Uso da
     velocidade e Corridas sem bola. */
  [0, 1, 6].forEach(gi => { if (FS_GRUPOS[gi]) b += grupoAberto(FS_GRUPOS[gi], gi); });

  /* DETALHE — NAO RENDE PONTO. Volume, arranque e frenagem, giro e com/sem bola: o B1
     mediu que nao rendem ponto (conclusoes 1 e 5). Nada foi apagado: estao aqui, fechados,
     junto com o indice geral antigo, para quem quiser conferir. */
  if (FICHA) {
    const abertoDet = FS_ABERTOS.has('det');
    b += '<tr class="fs-grupo abrivel fv-det' + (abertoDet ? ' aberto' : '') + '" data-g="det"><td ' +
      'title="Volume, arranque e frenagem, giro e com/sem bola — o estudo V2 (B1) mediu que não rendem ponto">' +
      '<i class="fs-seta">▸</i><b>Detalhe — não rende ponto</b><span>estudo V2, B1 · clique para abrir</span></td>' +
      '<td colspan="' + (medias.length + (medias.length === 2 ? 1 : 0) + refCols.length + colunas.length +
      vagas.length) + '"></td></tr>';
    if (abertoDet) {
      b += linhaResumo('Índice físico geral (antigo)', FS_ROT_IDX, x => x && x.geral, null,
                       o => notaRef(contaRef(o, FS_TODAS)));
      [2, 3, 4, 5].forEach(gi => { if (FS_GRUPOS[gi]) b += grupoAberto(FS_GRUPOS[gi], gi); });
    }
  } else {
    [2, 3, 4, 5].forEach(gi => { if (FS_GRUPOS[gi]) b += grupoAberto(FS_GRUPOS[gi], gi); });
  }
  b += '</tbody>';
  const tab = $('#fsMatriz');
  tab.innerHTML = h + b;
  /* Todas as colunas com a MESMA largura: divide o espaco que sobra depois da coluna
     dos rotulos. Com um minimo, para que muitas colunas encolham ate certo ponto e so
     entao a matriz role para o lado. */
  /* as colunas de referencia entram na conta: sem elas a largura sobrava por duas
     colunas e o navegador desenhava a barra de rolagem horizontal */
  const nCols = colunas.length + medias.length + refCols.length + vagas.length;
  if (nCols) {
    /* Folga: cada coluna tem um fio de 1px a esquerda, e com `border-collapse:separate`
       esses fios SOMAM na largura. Sem descontar um pixel por coluna (mais uma folga
       de 8), a soma passava a area por poucos pixels e o navegador desenhava a barra
       de rolagem horizontal a toa. */
    const wrap = $('.fs-matriz-wrap');
    /* a coluna "ganha" tem largura propria e tambem come espaco */
    const ganha = medias.length === 2 ? 38 : 0;
    const disp = (wrap.clientWidth || 1200) - FS_ROTULO - ganha - nCols - 8;
    const cabe = Math.floor(disp / nCols);
    let w = Math.max(FS_COL_ABS, Math.min(FS_COL_MIN, cabe));
    if (cabe > FS_COL_MIN) w = cabe;
    tab.style.setProperty('--fs-col', w + 'px');
    /* Uma correcao, nao um laco: a conta acima erra por poucos pixels (fios, sticky,
       arredondamento do table-layout). Em vez de adivinhar a formula exata, mede o que
       sobrou e desconta de uma vez. Passada unica de proposito — foi um laco desses
       que fez o campograma tremer. */
    /* mede a ROLAGEM, nao a largura da tabela: com width:100% a tabela relata a
       largura da area mesmo quando o conteudo passa dela */
    const sobra = wrap.scrollWidth - wrap.clientWidth;
    if (sobra > 0 && w > FS_COL_ABS) {
      w = Math.max(FS_COL_ABS, w - Math.ceil(sobra / nCols));
      tab.style.setProperty('--fs-col', w + 'px');
    }
  }
  $('#fsVazio').style.display = colunas.length || medias.length ? 'none' : 'block';
  fsDesenharVisao(co, colunas);
  if (FS_VISAO !== 'matriz') $('#fsVazio').style.display = 'none';

  $('#fsContagem').innerHTML = '<b>' + colunas.length + '</b> jogador' + (colunas.length === 1 ? '' : 'es') +
    ' na comparação · <b>' + milhar(pool.length) + '</b> passam no filtro · régua: ' +
    co.lista.length + ' ' + esc(sig(fsPos)) + ' das Séries A e B (' + co.A.n + ' e ' + co.B.n + ')' +
    ' · jogadores de outras ligas entram na mesma régua';

  $$('#fsMatriz tr.fs-grupo.abrivel').forEach(tr => {
    tr.onclick = () => fsAlternarGrupo(tr.dataset.g);
  });

  const btAdd = $('#fsMatriz .fs-add-bt');
  if (btAdd) btAdd.onclick = () => { const c = $('#fsBusca'); c.focus(); c.select(); };
  $$('#fsMatriz th.fs-col').forEach(th => {
    const id = parseInt(th.dataset.id), pk = th.dataset.pk;
    th.querySelector('.fs-ficha').onclick = () => { abrirFicha(id); irParaAba('campo'); };
    th.querySelector('.fs-levar').onclick = e => menuLevar(e, pk, null, null, fsTirarCfg(pk));
    th.querySelector('.fs-x').onclick = () => fsTirarAviso(pk);
  });
  fsMontarElenco();
  fsMontarSeries(co, colunas);
}

/* ---------------- listas de escolha, desenhadas a mao ----------------
   Eram <select> nativos, e num <option> nao entra HTML: o fim de contrato so cabia como
   texto solto atras do nome (⏳ dez/26) e se perdia no meio da linha. Aqui cada item e
   um div — colocacao, indice, nome, clube e o CARD da data — e as datas caem todas na
   MESMA coluna, encostadas a direita. E o alinhamento que deixa varrer a lista de cima
   a baixo atras de quem vence, sem ler nome nenhum. */
function fspData(j) {
  const ct = (j && (j.ct || j.contrato)) || '';
  if (!ct) return '<span class="fsp-ct sem" title="contrato não informado">—</span>';
  const livre = ct.slice(0, 7) <= FS_LIVRE_ATE;
  return '<span class="fsp-ct' + (livre ? ' livre' : '') + '" title="contrato até ' + esc(ct) +
    (livre ? ' — vence a tempo da temporada 2027' : '') + '">' + mesAnoCurto(ct) + '</span>';
}
/* `itens`: { pk, j, idx, band, ja, motivo }. `pk` vazio = linha desabilitada. */
function fspPreencher(el, rotulo, itens, aoEscolher) {
  if (!el) return;
  const busca = itens.length > 18;
  el.innerHTML =
    '<div class="fsp-bt" tabindex="0">' + rotulo + ' · ' + itens.length + '</div>' +
    '<div class="msel-drop fsp-drop">' +
      (busca ? '<div class="msel-busca"><input type="text" placeholder="Filtrar…" autocomplete="off"></div>' : '') +
      (itens.length ? itens.map((x, i) =>
        '<div class="msel-item fsp-item' + (x.pk && !x.ja ? '' : ' off') + '"' +
          (x.pk && !x.ja ? ' data-pk="' + esc(x.pk) + '"' : '') +
          ' data-b="' + esc(fsNorm(x.j.n + ' ' + x.j.t)) + '">' +
        '<span class="fsp-p">' + (x.pos ? esc(x.pos) : (i + 1) + 'º') + '</span>' +
        (x.idx == null ? '' : '<span class="fsp-i ' +
          (x.idx >= 67 ? 'a' : x.idx >= 40 ? 'm' : 'b') +
          '" title="índice físico geral">' + x.idx + '</span>') +
        raioIcone(x.pkRaio || x.pk) +
        '<b class="fsp-nome">' + (x.band || '') + esc(x.j.n) + '</b>' +
        '<span class="fsp-time">' + esc(x.j.t || '') + '</span>' +
        (x.motivo ? '<span class="fsp-ja">' + esc(x.motivo) + '</span>' : '') +
        fspData(x.j) + '</div>').join('')
        : '<div class="msel-dica">ninguém nesta lista</div>') +
    '</div>';
  const bt = el.querySelector('.fsp-bt');
  const drop = el.querySelector('.fsp-drop');
  bt.onclick = e => { e.stopPropagation(); fspAbrir(el); };
  bt.onkeydown = e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fspAbrir(el); }
    if (e.key === 'Escape') drop.classList.remove('aberto');
  };
  drop.onclick = e => e.stopPropagation();
  drop.querySelectorAll('.fsp-item[data-pk]').forEach(it => {
    it.onclick = () => { drop.classList.remove('aberto'); aoEscolher(it.dataset.pk); };
  });
  if (busca) {
    const inp = drop.querySelector('.msel-busca input');
    inp.oninput = () => {
      const t = fsNorm(inp.value);
      drop.querySelectorAll('.fsp-item').forEach(it => {
        it.style.display = !t || it.dataset.b.includes(t) ? '' : 'none';
      });
    };
    inp.onclick = e => e.stopPropagation();
  }
}
function fspAbrir(el) {
  const drop = el.querySelector('.fsp-drop');
  if (!drop) return;
  const aberto = drop.classList.contains('aberto');
  $$('.msel-drop.aberto').forEach(d => d.classList.remove('aberto'));
  if (aberto) return;
  drop.classList.add('aberto');
  const b = drop.querySelector('.msel-busca input');
  if (b) { b.value = ''; b.oninput(); b.focus(); }
}

/* Uma lista por serie, na posicao escolhida, do melhor indice fisico para o pior.
   Sai da MESMA coorte que a matriz usa como regua — entao a ordem aqui e a mesma
   que decide os "top 5" — e quem ja esta na comparacao aparece marcado, para nao
   escolher duas vezes o mesmo. A regua e sempre a coorte das Series A e B, mesmo para
   jogador de fora: e o que permite comparar campeonatos diferentes com o mesmo metro. */
function fsOpcoesLista(el, lista, rotulo, co, jaTem, comBandeira) {
  if (!el) return;
  const ord = lista.map(j => ({ j, idx: fsIndices(co, j).geral }))
    .filter(x => x.idx != null).sort((a, b) => b.idx - a.idx)
    .map(x => {
      const pk = primaryKey(x.j);
      return { pk, j: x.j, idx: x.idx, band: comBandeira ? bandeira(x.j.l) : '',
               ja: jaTem.has(pk), motivo: jaTem.has(pk) ? 'já está' : '' };
    });
  fspPreencher(el, rotulo, ord, fsAdicionar);
}

function fsMontarSeries(co, colunas) {
  const jaTem = new Set(colunas.map(c => primaryKey(c.j)));
  /* AS LISTAS OBEDECEM AOS FILTROS DO PAINEL (menos o de liga — cada lista ja e de um
     campeonato). Antes nao obedeciam: dava para marcar "cumpre o perfil", ver "68 de 511
     passam" escrito na tela e a lista da Serie A continuar oferecendo os mesmos 25 nomes,
     sem dizer quais deles passavam. O numero no rotulo ("Serie A · 25") e o tamanho da
     lista, entao ele encolhe junto e vira o aviso de que o filtro esta pegando.
     A COORTE `co` NAO e filtrada: ela e a regua dos percentis. */
  const ctx = fsCtxFiltros();
  const passa = j => fsPassaFiltros(j, ctx, { liga: 1 });
  fsOpcoesLista($('#fsSerieA'), co.lista.filter(j => j.l === 'Brasil A' && passa(j)), '🇧🇷 Série A', co, jaTem);
  fsOpcoesLista($('#fsSerieB'), co.lista.filter(j => j.l === 'Brasil B' && passa(j)), '🇧🇷 Série B', co, jaTem);
  /* rotulos curtos de proposito: o combo tem ~160px e o nome longo virava reticencias */

  /* Sul-americanos no exterior: nascidos na America do Sul (sem Brasil) jogando fora
     dela. Mesma definicao do botao "No exterior" dos filtros — uma regra so. */
  const fora = fsBase().filter(j => j.p === fsPos && passa(j) &&
    classPais(j.nac || '') === 'sa' && classLiga(j.l) !== 'sulamerica' && classLiga(j.l) !== 'brasil');
  fsOpcoesLista($('#fsSulExt'), fora, '🌎 SA no exterior', co, jaTem, true);

  /* Terceira lista: qualquer campeonato com tracking na posicao escolhida. Sul-americanos
     primeiro porque e de onde o Santa Cruz contrata. */
  const doPosto = fsBase().filter(j => j.p === fsPos && passa(j));
  const cont = {};
  doPosto.forEach(j => { cont[j.l] = (cont[j.l] || 0) + 1; });
  const ordem = l => GRUPOS_LIGA.sulamerica.includes(l) ? 0
                   : l.startsWith('Brasil') ? 1
                   : GRUPOS_LIGA.europa.includes(l) ? 2 : 3;
  const ligas = Object.keys(cont).sort((a, b) => ordem(a) - ordem(b) || a.localeCompare(b));
  /* Os sul-americanos numa opcao so. O Brasil fica de fora porque e a base de comparacao,
     nao mercado de fora — quem olha esta lista quer ver quem esta na Argentina, no Uruguai,
     no Chile, no Equador e na Colombia ao mesmo tempo, que campeonato a campeonato da duas
     ou tres linhas cada e nao deixa comparar. So aparece com dois ou mais campeonatos na
     posicao: com um so, seria a mesma coisa que a linha dele. */
  const ligasSul = ligas.filter(l => GRUPOS_LIGA.sulamerica.includes(l));
  const nSul = ligasSul.reduce((a, l) => a + cont[l], 0);
  const selL = $('#fsLigaEscolha');
  if (selL) {
    /* '*' = todos os campeonatos com tracking na posicao, numa lista so, ordenada pelo
       indice fisico. E a pergunta "quem sao os melhores do mundo nesta posicao?", que
       campeonato a campeonato nao da para responder. */
    if (fsLigaLista !== TODOS_CAMP && !(fsLigaLista === SUL_CAMP && ligasSul.length > 1) &&
        !ligas.includes(fsLigaLista)) {
      fsLigaLista = ligas.find(l => ordem(l) === 0) || ligas[0] || '';
    }
    selL.innerHTML = '<option value="">escolher campeonato…</option>' +
      '<option value="' + TODOS_CAMP + '"' + (fsLigaLista === TODOS_CAMP ? ' selected' : '') +
        '>🌐 todos os campeonatos (' + doPosto.length + ')</option>' +
      (ligasSul.length > 1
        ? '<option value="' + SUL_CAMP + '"' + (fsLigaLista === SUL_CAMP ? ' selected' : '') +
          '>🌎 Sul-américa, sem Brasil (' + nSul + ')</option>'
        : '') +
      ligas.map(l =>
        '<option value="' + esc(l) + '"' + (l === fsLigaLista ? ' selected' : '') + '>' +
        bandeira(l) + esc(l) + ' (' + cont[l] + ')</option>').join('');
  }
  const todos = fsLigaLista === TODOS_CAMP;
  const sul = fsLigaLista === SUL_CAMP && ligasSul.length > 1;
  const dentro = j => todos ? true : sul ? ligasSul.includes(j.l) : j.l === fsLigaLista;
  fsOpcoesLista($('#fsListaLiga'), todos ? doPosto : doPosto.filter(dentro),
                todos ? '＋ 🌐 todos os campeonatos'
                      : sul ? '＋ 🌎 Sul-américa, sem Brasil'
                      : '＋ ' + bandeira(fsLigaLista) + (fsLigaLista || 'campeonato'),
                co, jaTem, true);
}

/* busca de qualquer jogador com tracking, em qualquer liga */
function fsBuscar() {
  const t = fsNorm($('#fsBusca').value.trim());
  const lista = $('#fsBuscaLista');
  if (t.length < 2) { lista.classList.remove('aberto'); return; }
  const achados = fsBase().filter(j => fsNorm(j.n + ' ' + j.t).includes(t))
    .sort((a, b) => (a.p === fsPos ? 0 : 1) - (b.p === fsPos ? 0 : 1) || a.n.localeCompare(b.n)).slice(0, 14);
  lista.innerHTML = achados.length
    ? achados.map(j => '<div class="msel-item fsp-item" data-pk="' + esc(primaryKey(j)) + '">' +
        '<span class="fsp-p">' + esc(sig(j.p)) + '</span>' + raioIcone(primaryKey(j)) +
        '<b class="fsp-nome">' + esc(j.n) + '</b>' +
        '<span class="fsp-time">' + esc(j.t) + ' · ' + esc(j.l) + '</span>' +
        fspData(j) + '</div>').join('')
    : '<div class="msel-dica">ninguém com tracking com esse nome</div>';
  lista.classList.add('aberto');
  lista.querySelectorAll('.msel-item').forEach(it => {
    it.onclick = e => {
      e.stopPropagation();
      fsAdicionar(it.dataset.pk);
      $('#fsBusca').value = '';
      lista.classList.remove('aberto');
    };
  });
}
function fsAdicionar(pk) {
  if (!pk || !fsMapaPk.get(pk)) { toast('Esse jogador não tem tracking do SkillCorner', 'ruim'); return; }
  if (!fsExtras.includes(pk)) fsExtras.push(pk);
  fsOcultos.delete(pk);
  fsRender();
}

/* Levar para o campograma — o MESMO gesto em tres lugares: o ↗ do cabecalho da matriz,
   o ↗ de cada chip da comparacao e o do painel de foco. Estava so no cabecalho da
   matriz, que Mapa, Reguas e Tiras escondem: nessas tres formas nao havia como subir
   alguem sem voltar para a matriz. Casa por CHAVE, nao por nome — homonimo na mesma
   posicao subiria o jogador errado, que e o jeito mais silencioso de errar.
   A posicao entra pela do jogador na base (as 11 da base sao as 11 do campograma) e o
   adicionarDaBase() e quem recusa repetido e avisa. */
/* ---------------- levar ao campograma, de qualquer aba ----------------
   Servem a aba Fisico (chip, cabecalho da matriz, painel de foco) E a Fim de contrato
   (a linha e o botao "levar p/"). Nao sao mais "fs": o prefixo errado e o comeco de
   alguem duplicar a funcao na outra aba. */
function basePorPk(pk) {
  /* fsMapaPk so tem os ~9 mil COM tracking, e a Fim de contrato lista a base inteira
     (contrato nao depende de tracking): a varredura na BASE nao e enfeite, e o unico
     caminho para a maioria dos jogadores daquela aba. */
  return pk ? ((fsMapaPk && fsMapaPk.get(pk)) || BASE.find(x => primaryKey(x) === pk)) : null;
}

/* Leva DIRETO para uma posicao escolhida. `cod` vazio = a posicao do jogador na base. */
function levarAoCampograma(pk, cod) {
  const j = basePorPk(pk);
  if (!j) { toast('Esse jogador não está na base', 'ruim'); return; }
  posAtual = cod || j.p;
  adicionarDaBase(j.id);
}

/* Menu de posicao, aberto pelo ↗. Antes o ↗ jogava direto na posicao que o jogador tem
   na base — e um CF que voce quer experimentar de EE ia para o lugar errado e so dava
   para arrumar depois, no menu do card. Aqui a escolha e na hora: a posicao dele vem
   marcada com ✓, e cada uma das outras dez diz quantas vagas ja estao tomadas. Mesmo
   desenho do "Mover para" do card, para nao inventar um segundo jeito de fazer a
   mesma coisa. */
/* A grade em si. Dois usos, porque as abas fazem coisas diferentes com ela:
     - LEVAR (Físico, Fim de contrato): o jogador esta na base e entra no campograma;
     - MOVER (Análise do elenco): o jogador JA esta no elenco e troca de posicao.
   O desenho e um so de proposito — quem aprende a grade numa aba a usa nas outras.
   `cfg`: { verbo, nome, pos, bloqueada(cod), escolher(cod), ancora, depois }. */
function menuPosicao(ev, cfg) {
  /* Recebe o EVENTO, nao o botao, de proposito: existe um fechador global de menus no
     clique do documento (linha `$$('.menu').forEach(m => m.classList.remove('aberto'))`).
     Quem abrisse sem barrar a propagacao veria o proprio clique apagar o `aberto` do
     menu recem-criado — ele nasce montado, com os 11 botoes, e INVISIVEL. Ja aconteceu
     em tres dos quatro pontos de entrada; barrar aqui dentro e o que impede o quinto. */
  if (ev && ev.stopPropagation) ev.stopPropagation();
  /* `tirar` aceita uma acao ou varias: o ↗ da aba Fisica manda duas (tirar da comparacao e
     tirar do campograma) e o da Fim de contrato pode mandar so a segunda. */
  const acoes = [].concat(cfg.tirar || []).filter(Boolean);
  const botao = cfg.ancora || (ev && ev.currentTarget) || document.body;
  $$('.menu-jog').forEach(m => m.remove());
  const m = document.createElement('div');
  m.className = 'menu menu-jog menu-levar aberto';
  m.innerHTML =
    '<div class="menu-sep">' + esc(cfg.verbo + ' ' + cfg.nome) + ' para</div>' +
    '<div class="menu-pos">' + POSICOES.map(p => {
      /* quantos JA estao na posicao, nao "n de m vagas": o alvo por posicao costuma
         estar vazio (cai no padrao 3) e num grupo de 118 sairia "19 de 3 vagas". */
      const n = (estado.elenco[p.c] || []).length;
      const bloq = cfg.bloqueada ? cfg.bloqueada(p.c) : '';
      return '<button data-p="' + p.c + '"' +
        (p.c === cfg.pos ? ' class="atual"' : '') + (bloq ? ' disabled' : '') +
        /* o motivo do bloqueio manda no texto: senao a posicao atual, no modo Mover,
           saia com "é a posição dele · já é a posição dele" */
        ' title="' + esc(p.nome + ' · ' + n + ' no campograma' +
          (bloq ? ' · ' + bloq : p.c === cfg.pos ? ' · é a posição dele' : '')) + '">' +
        p.sig + '</button>';
    }).join('') + '</div>' +
    /* Tirar da comparacao no MESMO menu do ↗. O × do cabecalho da matriz continua onde
       estava, mas Mapa, Reguas e Tiras escondem esse cabecalho — e ali o ↗ do chip era o
       unico gesto que sobrava. Vem separado da grade e em tinta apagada: e a unica acao
       destrutiva do menu, e nao pode competir com as 11 posicoes. */
    (acoes.length ? '<div class="menu-tirar-sep"></div>' + acoes.map((a, i) =>
      '<button class="menu-tirar" data-tirar="' + i + '">× ' + esc(a.rotulo) + '</button>').join('') : '');
  document.body.appendChild(m);
  const r = botao.getBoundingClientRect();
  m.style.position = 'fixed';
  m.style.top = Math.min(window.innerHeight - m.offsetHeight - 8, r.bottom + 4) + 'px';
  m.style.left = Math.max(8, Math.min(window.innerWidth - m.offsetWidth - 8, r.left - 60)) + 'px';
  m.onclick = e => {
    const btT = e.target.closest('button[data-tirar]');
    if (btT) { m.remove(); acoes[+btT.dataset.tirar].acao(); return; }
    const bt = e.target.closest('button[data-p]');
    if (!bt || bt.disabled) return;
    m.remove();
    cfg.escolher(bt.dataset.p);
    if (cfg.depois) cfg.depois();
  };
  setTimeout(() => document.addEventListener('click', function fecha() {
    m.remove(); document.removeEventListener('click', fecha);
  }, { once: true }), 0);
}

/* LEVAR: da base para o campograma (aba Física e aba Fim de contrato). */
/* `tirar` e opcional: so as tres entradas da aba Fisico mandam (la o jogador ESTA na
   comparacao). A Fim de contrato chama sem ele — nao ha lista de onde tirar. */
function menuLevar(ev, pk, depois, ancora, tirar) {
  const j = basePorPk(pk);
  if (!j) { toast('Esse jogador não está na base', 'ruim'); return; }
  const pkJ = primaryKey(j);
  const mesmo = x => x.pk ? x.pk === pkJ : x.jid === j.id;
  /* Em que posicoes do campograma ele ja esta. E lista, nao posicao unica: o mesmo atleta
     pode ocupar duas (um volante escalado tambem como zagueiro, por exemplo), e tirar so de
     uma deixaria a outra para tras sem avisar. */
  const noCampo = POSICOES.filter(pp => (estado.elenco[pp.c] || []).some(mesmo));
  const tirarDoCampo = noCampo.length ? {
    rotulo: 'tirar do campograma (' + noCampo.map(pp => pp.sig).join(', ') + ')',
    acao: () => {
      noCampo.forEach(pp => {
        estado.elenco[pp.c] = (estado.elenco[pp.c] || []).filter(x => !mesmo(x));
      });
      salvarLocal(); render();
      toast(j.n + ' saiu de ' + noCampo.map(pp => pp.sig).join(' e '));
    },
  } : null;
  menuPosicao(ev, {
    verbo: 'Levar', nome: j.n, pos: j.p, ancora, depois,
    tirar: [].concat(tirar || []).concat(tirarDoCampo || []),
    bloqueada: c => (estado.elenco[c] || []).some(x => (x.pk ? x.pk === pkJ : x.jid === j.id))
      ? 'ele já está aqui' : '',
    escolher: cod => levarAoCampograma(pk, cod),
  });
}

/* MOVER: troca de posicao quem JA esta no elenco (aba Análise do elenco). A posicao
   atual fica apagada — mover para onde ja esta e um clique que nao faz nada. */
function menuMover(ev, pos, uid, ancora, depois) {
  const j = (estado.elenco[pos] || []).find(x => x.uid === uid);
  if (!j) { toast('Esse jogador saiu do elenco', 'ruim'); return; }
  menuPosicao(ev, {
    verbo: 'Mover', nome: j.nome, pos, ancora, depois,
    bloqueada: c => c === pos ? 'já é a posição dele' : '',
    escolher: cod => moverJogador({ pos, uid }, cod, null, false),
  });
}
/* jogadores do campograma que tem tracking, a posicao escolhida primeiro */
function fsMontarElenco() {
  const sel = $('#fsElenco');
  if (!sel) return;
  fsBase();
  /* Todos entram na lista, inclusive quem NAO tem tracking — antes eles sumiam sem
     explicacao e parecia defeito ("por que o Gustavo Medina esta no campograma e nao
     aqui?"). Quem nao tem fica desabilitado, dizendo o motivo. */
  const itens = todosJogadores().map(j => ({ j, b: j.pk ? fsMapaPk.get(j.pk) : null }))
    .sort((a, b) => {
      const pa = (a.b || a.j).p || a.j.posOrig || '', pb = (b.b || b.j).p || b.j.posOrig || '';
      return (!!b.b) - (!!a.b) || (pa === fsPos ? 0 : 1) - (pb === fsPos ? 0 : 1) ||
             String(pa).localeCompare(String(pb));
    });
  /* aqui a colocacao seria enganosa (o elenco nao esta ordenado por indice), entao o
     lugar do numero fica com a posicao do jogador */
  fspPreencher(sel, '＋ do campograma', itens.map(x => {
    const pk = x.b ? primaryKey(x.b) : '';
    const ja = !!pk && fsExtras.includes(pk);
    return {
      pk: ja ? '' : pk,
      pkRaio: pk,
      idx: null,
      pos: sig((x.b || {}).p || x.j.posOrig || ''),
      j: { n: (x.b || {}).n || x.j.nome,
           t: (x.b || {}).t || x.j.clube || '',
           ct: (x.b || {}).ct || x.j.contrato || '' },
      ja,
      motivo: !x.b ? 'sem tracking' : ja ? 'já está' : '',
    };
  }), fsAdicionar);
}

/* Faixas do Fisico: as mesmas do Fim de contrato, sem as que nao fazem sentido aqui. */
const RANGES_FS = [
  { k: 'alt', r: 'Altura (cm)',   min: 150, max: 210,       passo: 1 },
  { k: 'id_', r: 'Idade',         min: 15,  max: 45,        passo: 1 },
  { k: 'mv',  r: 'Valor mercado', min: 0,   max: 120000000, passo: 500000, fmt: fmtMilhoes },
  { k: 'min', r: 'Minutos',       min: 0,   max: 5000,      passo: 50 },
];
/* SAIRAM DAQUI, e por motivos diferentes:
   - `sc_n` (Jogos c/ tracking) era DUPLICATA: o "Jogos rastreados >=" do rodape filtra o
     mesmo campo, e dois controles para o mesmo filtro so criam a duvida de qual manda.
   - `ov` (Overall) saiu por ESPACO, nao por ser ruim — tem 99,7% de cobertura e funcionava.
     Foi troca consciente: o lugar dele virou o "Quem aparece". Devolver e acrescentar uma
     linha aqui, mas ai algo tem de sair da fileira, que tem sete colunas. */

/* Quem o filtro deixa passar, dentro da posicao escolhida. E de onde saem os "melhores
   do filtro" — a regua continua sendo a posicao nas Series A e B, sempre. */
/* ---------- o filtro "cumpre o perfil de quem sobe" ----------

   A pergunta que ele responde: este jogador bate, nos indicadores que DE FATO separam
   quem sobe de quem cai na posicao dele, a media de quem subiu na Serie B de 2022 a 2025?

   Tres decisoes que fazem o filtro valer alguma coisa:

   1. OS INDICADORES SAO POR SETOR, NAO POR LADO. Partir zagueiro direito de esquerdo corta
      a amostra ao meio e o resultado vira ruido — medido, dava 3 fundamentais de um lado e
      26 do outro, sem futebol que explicasse. Juntando, os quatro setores ficam entre 10 e
      15 fundamentais com 56 a 140 atletas de cada lado.
   2. A LISTA E CALCULADA, NAO ESCOLHIDA A DEDO. Entra o indicador com t >= 1,96 entre a
      media de quem sobe e a de quem cai. "A maior diferenca" sem teste deixaria entrar
      indicador de variancia alta por acaso.
   3. TEMPO E AO CONTRARIO. Nos seis indicadores de tempo (`menor: true` no gerador) cumprir
      e ser MAIS RAPIDO que a media, nao mais lento. Errar o sinal aqui premiaria justamente
      o mais lento, e o erro passaria despercebido porque o filtro continuaria "funcionando".

   Quem nao tem dado do indicador nao leva falta por isso: o placar conta so o que da para
   medir, e o jogador so e julgado se der para medir 60% da lista. Exigir cobertura cheia
   reprovaria por ausencia de dado, que e diferente de reprovar por desempenho. */
const FS_SETOR = { ZD: 'zaga', ZE: 'zaga', LD: 'lateral', LE: 'lateral',
                   VOL: 'meio', MED: 'meio', MEI: 'meio',
                   ED: 'ataque', EE: 'ataque', CA: 'ataque' };

function fsFundamentais() {
  const setor = FS_SETOR[fsPos];
  const f = RAIO && RAIO.fundamentais && RAIO.fundamentais[setor];
  return (f && f.itens && f.itens.length) ? f : null;
}

/* Placar do jogador: quantos fundamentais ele cumpre, de quantos deu para medir. */
function fsPlacarPerfil(j, f) {
  let ok = 0, medidos = 0;
  f.itens.forEach(it => {
    const v = j[it.k];
    if (typeof v !== 'number' || isNaN(v)) return;
    medidos++;
    if (it.menor ? v <= it.barra : v >= it.barra) ok++;
  });
  return { ok, medidos, total: f.itens.length,
           pct: medidos ? ok / medidos * 100 : null,
           /* sem 60% da lista medida nao da para julgar — nem a favor nem contra */
           julgavel: medidos >= f.itens.length * 0.6 };
}

/* Diz em texto o que o campo de contrato esta fazendo. Vazio ele avisa que esta desligado
   — sem isso, "todos" e indistinguivel de "o filtro nao funciona". */
function fsAteNota() {
  const el = $('#fsAteNota'), inp = $('#fsAte');
  if (!el || !inp) return;
  if (!inp.value) { el.textContent = 'vazio: todos os contratos'; return; }
  const com = fsPool().length;
  const sem = fsPool({ contrato: 1 }).length;
  el.textContent = com + ' de ' + sem + ' na posição';
}

function fsPerfilLigado() {
  const c = $('#fsPerfil');
  return c && c.checked && fsFundamentais() ? (parseInt($('#fsPerfilPct').value) || 100) : null;
}

/* A nota embaixo do controle: diz quantos indicadores sao e quantos passam AGORA. Sem
   isso o filtro e uma caixa preta — a pessoa mexe na barra e nao sabe o que mudou. */
function fsPerfilNota() {
  const el = $('#fsPerfilNota');
  if (!el) return;
  const f = fsFundamentais();
  if (!f) { el.textContent = 'sem referência para esta posição'; return; }
  const alvo = parseInt($('#fsPerfilPct').value) || 100;
  const pool = fsPool({ perfil: 1 });
  const passam = pool.filter(j => {
    const p = fsPlacarPerfil(j, f);
    return p.julgavel && p.pct >= alvo;
  }).length;
  el.textContent = f.itens.length + ' indicadores · ' + passam + ' de ' + pool.length +
    ' passam · barra de quem subiu (' + f.n_sobe + ' atletas)';
  /* a nota nao aparece mais embaixo (tomava 3 linhas): vira o balao do bloco */
  const campo = $('#fsPerfilCampo'); if (campo) campo.title = el.textContent;
}

/* `pular` desliga filtros por nome — `{perfil:1}` ou `{contrato:1}`. Era um booleano
   `semPerfil`, e com dois filtros opcionais isso vira armadilha na hora: `fsPool(true)`
   nao diz QUAL dos dois esta sendo pulado, e a nota do contrato acabou comparando a coisa
   errada por causa disso. Nome explicito nao tem esse problema. */
/* O TESTE DE UM JOGADOR, separado do laco que monta o pool. Existe separado porque as
   LISTAS de campeonato (Serie A, Serie B, SA no exterior, a liga escolhida) precisam do
   mesmo teste: marcar "cumpre o perfil" e ver a lista da Serie A continuar com os mesmos 25
   nomes e incoerente — o painel inteiro diz uma coisa e a lista diz outra.

   `pular.liga` existe para elas: cada lista JA e de um campeonato, entao aplicar por cima o
   filtro de liga do painel ou seria redundante ou esvaziaria a lista inteira ("Serie A"
   filtrada por "so Argentina" da zero, e o zero nao ensina nada).

   O QUE ELE NAO TOCA e a COORTE (`co`), que e a regua de todos os percentis. Filtrar a
   regua mudaria o significado de cada numero da tela: o percentil passaria a ser "entre os
   que sobraram do filtro", nao "entre os da posicao nas Series A e B". A lista encolhe, a
   regua fica. */
function fsPassaFiltros(j, ctx, pular) {
  pular = pular || {};
  if ((Number(j.sc_n) || 0) < ctx.min) return false;
  if (!pular.liga && ctx.ligas && !ctx.ligas.has(j.l)) return false;
  if (ctx.paises && !ctx.paises.has(j.nac || '')) return false;
  if (ctx.times && !ctx.times.has(j.t)) return false;
  if (ctx.pes && !ctx.pes.has(rotuloPe(j.pe))) return false;
  for (const [d, f] of ctx.faixas) {
    const v = j[d.k];
    if (typeof v !== 'number' || isNaN(v) || v < f.lo || v > f.hi) return false;
  }
  if (ctx.ate) {
    if (!j.ct || j.ct.slice(0, 7) > ctx.ate) return false;
    if (ctx.soConf && j.ctc !== 'alta') return false;
  }
  if (ctx.fund) {
    const p = fsPlacarPerfil(j, ctx.fund);
    if (!p.julgavel || p.pct < ctx.perfil) return false;
  }
  return true;
}

/* Le os controles uma vez so. Chamar `mselSelecionados` dentro do filtro de cada jogador
   custaria caro nas listas, que rodam sobre a base inteira. */
function fsCtxFiltros(pular) {
  pular = pular || {};
  const perfil = pular.perfil ? null : fsPerfilLigado();
  return {
    min: fsMinJogos(),
    ligas: mselSelecionados('fsLigaSel'),
    paises: mselSelecionados('fsPaisSel'),
    times: mselSelecionados('fsTimeSel'),
    pes: mselSelecionados('fsPeSel'),
    faixas: RANGES_FS.map(d => [d, rangeValor('fsRanges', d.k)]).filter(x => x[1]),
    ate: pular.contrato ? '' : (($('#fsAte') || {}).value || ''),
    soConf: !!($('#fsSoConf') || {}).checked,
    perfil,
    fund: perfil != null ? fsFundamentais() : null,
  };
}

function fsPool(pular) {
  const ctx = fsCtxFiltros(pular);
  return fsBase().filter(j => j.p === fsPos && fsPassaFiltros(j, ctx, pular));
}

function fsAbasMarcar(idAbas, r) {
  $$('#' + idAbas + ' button').forEach(b => b.classList.toggle('on', b.dataset.r === r));
}
function fsSetLiga(r, quieto) {
  mselMarcar('fsLigaSel', r === 'todos' ? null : new Set(GRUPOS_LIGA[r] || []), true);
  fsAbasMarcar('fsLigaAbas', r);
  $$('#fsExt button').forEach(b => b.classList.remove('on'));
  if (!quieto) fsRender();
}
function fsSetPais(r) {
  const todos = MSELS.fsPaisSel ? MSELS.fsPaisSel.itens : [];
  mselMarcar('fsPaisSel', r === 'todos' ? null : new Set(todos.filter(n => classPais(n) === r)), true);
  fsAbasMarcar('fsPaisAbas', r);
  $$('#fsExt button').forEach(b => b.classList.remove('on'));
  fsRender();
}
function fsSetExterior(tipo) {
  const paises = MSELS.fsPaisSel ? MSELS.fsPaisSel.itens : [];
  const ligas = MSELS.fsLigaSel ? MSELS.fsLigaSel.itens : [];
  if (!tipo) {
    mselMarcar('fsPaisSel', null, true); mselMarcar('fsLigaSel', null, true);
    fsAbasMarcar('fsPaisAbas', 'todos'); fsAbasMarcar('fsLigaAbas', 'todos');
  } else if (tipo === 'br_ext') {
    mselMarcar('fsPaisSel', new Set(['Brazil']), true);
    mselMarcar('fsLigaSel', new Set(ligas.filter(l => classLiga(l) !== 'brasil')), true);
    fsAbasMarcar('fsPaisAbas', null); fsAbasMarcar('fsLigaAbas', null);
  } else {
    mselMarcar('fsPaisSel', new Set(paises.filter(n => classPais(n) === 'sa')), true);
    mselMarcar('fsLigaSel', new Set(ligas.filter(l => classLiga(l) !== 'brasil' && classLiga(l) !== 'sulamerica')), true);
    fsAbasMarcar('fsPaisAbas', null); fsAbasMarcar('fsLigaAbas', null);
  }
  $$('#fsExt button').forEach(b => b.classList.toggle('on', b.dataset.e === tipo));
  fsRender();
}

/* ---------------- estudo: Serie A x Serie B, indicador por indicador ----------------
   Para cada posicao e cada indicador do SkillCorner, a media dos jogadores com tracking
   de cada serie, a diferenca e quem lidera. Nos tempos (`menor`), liderar e ter o
   numero MENOR — sem essa inversao o estudo diria que a serie mais lenta e a melhor. */
function estudoAB(minJogos) {
  const base = fsBase().filter(j => (Number(j.sc_n) || 0) >= (minJogos || 0));
  return POSICOES.map(p => {
    const A = base.filter(j => j.p === p.c && j.l === 'Brasil A');
    const B = base.filter(j => j.p === p.c && j.l === 'Brasil B');
    const media = (lista, k) => {
      const v = lista.map(j => j[k]).filter(x => typeof x === 'number' && !isNaN(x));
      return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
    };
    const linhas = FS_TODAS.map(([k, rot, un, casas, menor]) => {
      const a = media(A, k), b = media(B, k);
      if (a == null || b == null) return null;
      const dif = a - b;
      const pct = b !== 0 ? dif / Math.abs(b) * 100 : 0;
      /* quem esta melhor: nos tempos, o menor */
      const lider = Math.abs(pct) < 0.5 ? '=' : ((dif > 0) !== !!menor ? 'A' : 'B');
      return { k, rot, un, casas, menor, a, b, dif, pct, lider };
    }).filter(Boolean);
    return { pos: p, nA: A.length, nB: B.length, linhas };
  }).filter(x => x.linhas.length && x.nA >= 3 && x.nB >= 3);
}

let estudoSel = null;      /* posicao aberta no estudo; null = todas */

/* ---------- modal "Quem sobe x quem cai", por posicao ----------

   A pergunta: dos ~34 indicadores fisicos, quais REALMENTE separam o atleta de um clube que
   subiu do de um clube que caiu, na posicao dele? O dado sai do `sobecai` do raio_ref.json,
   escrito por gerar_raio_serieb.py sobre o SkillCorner das quatro temporadas completas.

   Tres decisoes que esta tela toma, e o motivo de cada uma:

   1. ORDENA POR TAMANHO DE EFEITO (d de Cohen), NAO POR t NEM POR p. O t cresce com a
      amostra: com 110 atletas de um lado e 140 do outro, diferenca minuscula passa de 1,96
      sem querer dizer nada em campo. O d responde "de que tamanho e a diferenca", que e a
      pergunta de quem vai contratar.
   2. MOSTRA O QUE NAO SEPARA. Sao ~34 linhas por setor e a maioria nao separa nada — e isso
      e resposta, nao sobra. Some da tela e o leitor conclui que tudo o que foi medido
      importa. Apagado, mas presente.
   3. DIZ A FAMILIA INTEIRA NO TOPO. Sao 137 testes contra o mesmo alvo; a 5%, ~7 passam por
      acaso. Sem Benjamini-Hochberg esta tela repetiria exatamente o erro que a revisao
      encontrou no painel fisico da aba Serie B.

   Por SETOR e nao por lado (zagueiro esquerdo junto com o direito): partir por lado corta a
   amostra ao meio e o resultado vira ruido — medido, dava 3 fundamentais de um lado e 26 do
   outro, sem futebol que explicasse. O motivo esta escrito na tela, nao so aqui. */
const SC_SETORES = [
  { k: 'zaga',    nome: 'Zagueiros',  pos: 'LCB · RCB' },
  { k: 'lateral', nome: 'Laterais',   pos: 'LB · RB' },
  { k: 'meio',    nome: 'Meio-campo', pos: 'DM · CM · AM' },
  { k: 'ataque',  nome: 'Ataque',     pos: 'LW · RW · CF' },
];
const SC_ROT = {};
FS_GRUPOS.forEach(g => g.m.forEach(m => {
  SC_ROT[m[0]] = { rot: m[1], un: m[2], casas: m[3], menor: !!m[4], grupo: g.t };
}));

function scFmt(v, casas) { return fsFmt(v, casas == null ? 2 : casas); }

function sobeCaiRender() {
  const el = $('#scCorpo');
  const D = RAIO && RAIO.sobecai;
  if (!D || !D.setores) {
    el.innerHTML = '<p class="sc-aviso">Esta versão do <code>raio_ref.json</code> não traz o ' +
      'bloco <code>sobecai</code>. Rode <code>python3 gerar_raio_serieb.py</code> e recarregue.</p>';
    return;
  }
  const F = D.familia;

  /* a moldura primeiro: sem ela, 47 linhas acesas parecem 47 achados */
  let html = '<div class="sc-topo">' +
    '<p class="sc-lead">Cada indicador compara a <b>média dos atletas</b> dos clubes que ' +
    'terminaram entre 1º e 4º com a dos que terminaram entre 17º e 20º, nas quatro temporadas ' +
    'completas. A ordem é por <b>tamanho do efeito</b>, não por significância: com essas ' +
    'amostras, diferença minúscula passa no teste sem querer dizer nada em campo.</p>' +
    '<div class="sc-familia">' +
      '<div><b>' + F.testes + '</b><span>testes ao todo<br>(4 setores × ~34 indicadores)</span></div>' +
      '<div><b>' + scFmt(F.esperados_5pct, 1) + '</b><span>passariam a 5%<br>ainda que nada separasse</span></div>' +
      '<div><b>' + F.passam5 + '</b><span>passam a 5%<br>de fato</span></div>' +
      '<div class="forte"><b>' + F.bh5 + '</b><span>sobrevivem à correção<br>Benjamini-Hochberg a 5%</span></div>' +
    '</div>' +
    '<p class="sc-nota">Só as <b>' + F.bh5 + '</b> da última coluna são achado. As outras ' +
    (F.passam5 - F.bh5) + ' que acendem a 5% são pista de onde olhar — nessa quantidade de ' +
    'testes, é esperado que várias acendam sozinhas.</p></div>';

  SC_SETORES.forEach(S => {
    const v = D.setores[S.k];
    if (!v) return;
    const passam = v.itens.filter(i => i.p <= 0.05).length;
    const bh = v.itens.filter(i => i.bh).length;
    html += '<div class="sc-setor">' +
      '<div class="sc-cab"><h3>' + esc(S.nome) + ' <span class="sc-pos">' + esc(S.pos) + '</span></h3>' +
      '<span class="sc-n"><b>' + v.n_sobe + '</b> atletas de quem subiu · <b>' + v.n_cai +
        '</b> de quem caiu · <b>' + bh + '</b> de ' + v.itens.length + ' sobrevivem à correção</span></div>';
    html += '<div class="sc-rolo"><table class="sc-tab"><thead><tr>' +
      '<th>Indicador</th><th>Quem sobe</th><th>Quem cai</th><th>Diferença</th>' +
      '<th title="d de Cohen: de que tamanho é a diferença, em desvios-padrão. Não cresce com a amostra.">Tamanho</th>' +
      '<th>Separa?</th></tr></thead><tbody>';
    v.itens.forEach(it => {
      const r = SC_ROT[it.k] || { rot: it.k, un: '', casas: 2 };
      /* Seis rotulos comecam com "..." porque no painel eles vivem sob o cabecalho do
         grupo ("Corridas sem bola" > "...que entram na area"). Aqui nao ha cabecalho de
         grupo, e sozinho o rotulo fica sem referente: "...que receberam a bola" o que? */
      const rot = r.rot.startsWith('...') ? r.grupo + ' · ' + r.rot.slice(3) : r.rot;
      const dif = it.m_sobe - it.m_cai;
      const pct = it.m_cai ? dif / Math.abs(it.m_cai) * 100 : 0;
      /* o sinal do que e MELHOR, e nao o da subtracao: nos tempos o bom e o menor, e ler
         pelo sinal da diferenca premiaria o mais lento */
      const favor = it.d > 0 ? 'sobe' : 'cai';
      const cls = it.bh ? 'sc-bh' : (it.p <= 0.05 ? 'sc-5' : 'sc-nao');
      const larg = Math.min(100, Math.abs(it.d) / 0.65 * 100);
      html += '<tr class="' + cls + '">' +
        '<td class="sc-ind"><b>' + esc(rot) + '</b><small>' + esc(r.un || '') + '</small></td>' +
        '<td class="sc-v">' + scFmt(it.m_sobe, r.casas) + '</td>' +
        '<td class="sc-v">' + scFmt(it.m_cai, r.casas) + '</td>' +
        '<td class="sc-v sc-dif ' + favor + '">' + (dif > 0 ? '+' : '') + scFmt(dif, r.casas) +
          '<small>' + (pct > 0 ? '+' : '') + scFmt(pct, 1) + '%</small></td>' +
        '<td class="sc-d"><span class="sc-barra ' + favor + '" style="width:' + larg.toFixed(0) + '%"></span>' +
          '<i>' + scFmt(Math.abs(it.d), 2) + '</i></td>' +
        '<td class="sc-ver">' + (it.bh ? '<b>sim</b>' : it.p <= 0.05 ? 'acende a 5%' : '—') + '</td></tr>';
    });
    html += '</tbody></table></div></div>';
  });

  html += '<div class="sc-pe">' +
    '<h4>O que ler nisto</h4>' +
    '<p><b>Sem a bola é o que mais separa.</b> Nos quatro setores, os indicadores de fase ' +
    'defensiva (alta intensidade e sprints sem a posse) estão no topo. Isso é a assinatura ' +
    'física de pressionar alto — e pressão é escolha do time, não qualidade do atleta: o ' +
    'mesmo jogador num time que pressiona menos corre menos sem a bola. <b>Leia como retrato ' +
    'de onde ele jogou, não como teto do que ele é.</b></p>' +
    '<p><b>Velocidade de pico separa onde o campo é aberto.</b> O PSV-99 aparece na zaga e ' +
    'no lateral, e não no ataque — onde todo mundo já é rápido e a diferença se dá no volume ' +
    'sem a bola.</p>' +
    '<h4>As ressalvas, que valem para cada linha acima</h4>' +
    '<ul>' +
    '<li><b>É por setor, não por lado.</b> Zagueiro esquerdo entra junto com o direito, e ' +
    'lateral idem. Partir por lado corta a amostra ao meio: medido, dava 3 indicadores de um ' +
    'lado e 26 do outro, sem futebol que explicasse.</li>' +
    '<li><b>Goleiro não entra:</b> o SkillCorner não rastreia goleiro.</li>' +
    '<li><b>É amostra dentro de amostra.</b> O SkillCorner cobre cerca de 15 partidas por ' +
    'atleta na temporada, não as 38.</li>' +
    '<li><b>As corridas sem bola (Off Ball Runs) têm cobertura menor</b> que o resto: fora do ' +
    'Brasil, da Argentina e das copas sul-americanas a célula vem vazia — e vazia não é zero. ' +
    'Entram só os indicadores medidos em pelo menos 60% de cada grupo.</li>' +
    '<li><b>Isto descreve quem subiu, não uma receita.</b> São médias de quem subiu contra ' +
    'médias de quem caiu, e nenhuma delas foi testada como causa.</li>' +
    '</ul></div>';

  el.innerHTML = html;
}

function estudoRender() {
  const min = fsMinJogos();
  const dados = estudoAB(min);
  const fmt = (v, c) => fsFmt(v, c);

  /* resumo: em quantos indicadores cada serie lidera, por posicao */
  const resumo = '<table class="es-resumo"><thead><tr>' +
    '<th class="c-pos">Posição</th>' +
    '<th title="Jogadores da Série A com tracking nessa posição">Jogadores A</th>' +
    '<th title="Jogadores da Série B com tracking nessa posição">Jogadores B</th>' +
    '<th title="Em quantos indicadores a Série A leva vantagem">A lidera</th>' +
    '<th title="Em quantos indicadores a Série B leva vantagem">B lidera</th>' +
    '<th class="c-dif">Maior diferença</th></tr></thead><tbody>' +
    dados.map(d => {
      const a = d.linhas.filter(l => l.lider === 'A').length;
      const b = d.linhas.filter(l => l.lider === 'B').length;
      const maior = d.linhas.slice().sort((x, y) => Math.abs(y.pct) - Math.abs(x.pct))[0];
      return '<tr class="es-linha' + (estudoSel === d.pos.c ? ' on' : '') + '" data-pos="' +
        d.pos.c + '" title="Ver os indicadores de ' + esc(d.pos.nome) + '">' +
        '<td class="es-pos"><b>' + p_sig(d.pos) + '</b> ' + esc(d.pos.nome) + '</td>' +
        '<td>' + d.nA + '</td><td>' + d.nB + '</td>' +
        '<td><span class="es-conta a">' + a + '</span></td>' +
        '<td><span class="es-conta b">' + b + '</span></td>' +
        '<td class="c-dif">' + esc(maior.rot) + ' <span class="es-dif ' +
          (maior.lider === 'A' ? 'a' : 'b') + '">' +
          (maior.pct > 0 ? '+' : '') + fmt(maior.pct, 1) + '%</span></td></tr>';
    }).join('') + '</tbody></table>';

  const blocos = dados.filter(d => !estudoSel || d.pos.c === estudoSel).map(d => {
    let corpo = '';
    FS_GRUPOS.forEach(g => {
      const chaves = new Set(g.m.map(m => m[0]));
      const linhas = d.linhas.filter(l => chaves.has(l.k));
      if (!linhas.length) return;
      corpo += '<tr class="es-grupo"><td colspan="6"><b>' + esc(g.t) + '</b>' +
        '<span>' + esc(g.d) + '</span></td></tr>';
      corpo += linhas.map(l => {
        const larg = Math.min(100, Math.abs(l.pct) * 4);
        /* quem ganha fica dito com todas as letras, e nao so pela cor: nos tempos o
           vencedor e o numero MENOR, e ler isso pelo sinal da diferenca engana */
        const ganha = l.lider === '=' ? '<span class="es-ganha e">=</span>'
          : '<span class="es-ganha ' + l.lider.toLowerCase() + '">' + l.lider + '</span>';
        return '<tr><td class="es-rot" title="' + esc(l.rot + ' · ' + l.un) + '">' +
          esc(l.rot) + '<small>' + esc(l.un) + '</small></td>' +
          '<td class="num-c' + (l.lider === 'A' ? ' forte' : '') + '">' + fmt(l.a, l.casas) + '</td>' +
          '<td class="num-c' + (l.lider === 'B' ? ' forte' : '') + '">' + fmt(l.b, l.casas) + '</td>' +
          '<td class="num-c es-pct ' + (l.lider === 'A' ? 'a' : l.lider === 'B' ? 'b' : '') + '">' +
            (l.pct > 0 ? '+' : '') + fmt(l.pct, 1) + '%</td>' +
          '<td class="es-barra"><i class="' + (l.lider === 'A' ? 'a' : l.lider === 'B' ? 'b' : '') +
            '" style="width:' + larg.toFixed(0) + '%"></i></td>' +
          '<td class="es-ganha-c">' + ganha + '</td></tr>';
      }).join('');
    });
    return '<section class="es-bloco"><h3>' + p_sig(d.pos) + ' · ' + esc(d.pos.nome) +
      '<span>' + d.nA + ' na Série A · ' + d.nB + ' na Série B</span></h3>' +
      '<table class="es-tab"><thead><tr><th>Indicador</th><th class="num-c">Série A</th>' +
      '<th class="num-c">Série B</th><th class="num-c">Dif.</th><th></th>' +
      '<th class="es-ganha-c">Ganha</th></tr></thead>' +
      '<tbody>' + corpo + '</tbody></table></section>';
  }).join('');

  const voltar = estudoSel
    ? '<button class="bt mini" id="esTodas">← todas as posições</button>' : '';
  $('#esCorpo').innerHTML =
    '<p class="es-intro">Média de cada indicador do SkillCorner entre os jogadores com ' +
    'tracking de cada série, posição por posição. Só entram posições com pelo menos três ' +
    'de cada lado' + (min ? ', e só quem tem ' + min + ' jogos rastreados ou mais' : '') +
    '. A diferença é sobre a Série B: <b class="c-a">positiva</b> quando a Série A tem o ' +
    'número maior. Nos tempos, quem lidera é quem tem o número <b>menor</b> — por isso a ' +
    'cor não segue o sinal. <b>Clique numa posição</b> para ver só os indicadores dela.</p>' +
    resumo + '<div class="es-acoes">' + voltar + '</div>' +
    '<div class="es-blocos' + (estudoSel ? ' uma' : '') + '">' + blocos + '</div>';

  $$('#esCorpo .es-linha').forEach(tr => {
    tr.onclick = () => {
      estudoSel = estudoSel === tr.dataset.pos ? null : tr.dataset.pos;
      estudoRender();
      const bloco = $('#esCorpo .es-bloco');
      if (estudoSel && bloco) bloco.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
  });
  const bt = $('#esTodas');
  if (bt) bt.onclick = () => { estudoSel = null; estudoRender(); };
}
function p_sig(p) { return p.sig || p.c; }

/* ---------------- comparativos gravados, por posicao ----------------
   O que se grava e a LISTA RESOLVIDA de quem estava na tela, nao a receita que a
   produziu. Guardar "top 5 da Serie A + filtro X" faria o comparativo mudar sozinho
   quando a base fosse regerada — e a graca de gravar e justamente poder voltar ao
   mesmo quadro depois. Os excluidos vao junto porque tirar alguem da comparacao e
   uma decisao tao deliberada quanto incluir. */
const CHAVE_COMP = 'sc2027_comparativos';

function compCarregar() {
  try { return JSON.parse(localStorage.getItem(CHAVE_COMP)) || []; } catch (e) { return []; }
}
function compGravarTodos(lista) {
  try { localStorage.setItem(CHAVE_COMP, JSON.stringify(lista)); } catch (e) {}
}

/* O rotulo de um comparativo na lista. Leva a HORA, nao so a data: gravar duas vezes no
   mesmo dia dava duas linhas identicas ("Volante — 11/09/2026 · 6 atletas") e nem
   manualmente dava para saber qual era qual. */
function compRotulo(c) {
  const t = c.atualizado || c.criado;
  const q = t ? new Date(t) : null;
  const quando = q ? q.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) +
    ' ' + q.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '';
  return c.nome + ' · ' + c.incluidos.length + ' atletas' + (quando ? ' · ' + quando : '');
}

/* `selecionar` existe por uma ordem que da errado silenciosamente: atribuir `sel.value` a
   um id cuja <option> AINDA NAO FOI CRIADA nao faz nada e nao avisa — o combo fica vazio e
   o botao continua dizendo "Gravar" logo depois de gravar. Quem monta as opcoes tem de ser
   quem escolhe. */
function compMontarLista(selecionar) {
  const sel = $('#fsComp');
  if (!sel) return;
  const antes = selecionar !== undefined ? selecionar : sel.value;
  const todos = compCarregar();
  const daPos = todos.filter(c => c.pos === fsPos);
  const outros = todos.filter(c => c.pos !== fsPos);
  sel.innerHTML = '<option value="">— comparativo gravado —</option>' +
    (daPos.length ? '<optgroup label="' + esc(nomePos(fsPos)) + '">' + daPos.map(c =>
      '<option value="' + esc(c.id) + '">' + esc(compRotulo(c)) + '</option>').join('') +
      '</optgroup>' : '') +
    (outros.length ? '<optgroup label="outras posições">' + outros.map(c =>
      '<option value="' + esc(c.id) + '">' + esc(sig(c.pos)) + ' · ' + esc(compRotulo(c)) +
      '</option>').join('') + '</optgroup>' : '');
  /* devolve a selecao: sem isso, gravar por cima deixava o combo voltando para o vazio e
     parecia que a gravacao tinha se perdido.
     MAS so quando o comparativo e DESTA posicao. Um comparativo de outra posicao aparece na
     lista para poder ser ABERTO (abrir troca a posicao junto), e nao para ficar aberto aqui:
     com ele selecionado o botao virava "Regravar" e gravava a selecao da posicao ATUAL por
     cima dele, mantendo o `pos` antigo — o trabalho sumia da posicao em que foi feito e
     reaparecia em "outras posicoes", por cima de um comparativo que ninguem pediu para
     mexer. Fora de posicao, o combo volta ao vazio e o botao volta a dizer "Gravar". */
  const volta = antes && todos.find(c => c.id === antes);
  if (volta && volta.pos === fsPos) sel.value = antes;
  $('#fsCompApagar').style.display = sel.value ? '' : 'none';
  const g = $('#fsCompGravar');
  if (g) {
    const aberto = todos.find(c => c.id === sel.value);
    /* o botao DIZ o que vai fazer. "Gravar" com um comparativo aberto e ambiguo: cria outro
       ou escreve por cima? Agora ele avisa antes do clique. */
    g.textContent = aberto ? 'Regravar' : 'Gravar';
    g.title = aberto ? 'Escrever por cima de "' + aberto.nome + '" com quem está na tela agora'
                     : 'Gravar quem está na comparação agora, com os incluídos e os excluídos';
  }
}

/* GRAVAR POR CIMA E O CAMINHO NORMAL, nao o excepcional. Antes todo `Gravar` criava uma
   entrada nova, e ajustar um comparativo tres vezes num dia deixava tres linhas com o mesmo
   nome e a mesma data na lista — impossivel saber qual era a boa, e apagar as velhas virava
   faxina manual. Agora:

   - com um comparativo ABERTO, o botao vira "Regravar" e o nome ja vem preenchido com o
     dele: confirmar escreve por cima, mantendo o mesmo id (quem abriu por link nao perde
     a referencia);
   - mudar o nome no meio do caminho cria um novo, que e o jeito de dizer "salvar como";
   - e se o nome digitado bater com outro JA existente da mesma posicao, pergunta antes de
     sobrescrever, em vez de criar o homonimo silenciosamente. */
function compGravar() {
  const incluidos = $$('#fsMatriz th.fs-col').map(th => th.dataset.pk);
  if (!incluidos.length) { toast('Não há ninguém na comparação', 'ruim'); return; }
  const lista = compCarregar();
  /* `pos === fsPos` de novo aqui, e nao so na montagem da lista: este e o ponto em que o
     dado e escrito, e nenhum caminho ate ele pode acabar gravando numa posicao alheia. */
  const aberto = lista.find(c => c.id === $('#fsComp').value && c.pos === fsPos);
  const sugerido = aberto ? aberto.nome
    : nomePos(fsPos) + ' — ' + new Date().toLocaleDateString('pt-BR');
  const nome = (prompt(aberto ? 'Regravar por cima de:' : 'Nome do comparativo:', sugerido) || '').trim();
  if (!nome) return;

  /* Alvo: o aberto, se o nome nao mudou; senao um homonimo da mesma posicao; senao nada. */
  let alvo = aberto && aberto.nome === nome ? aberto
           : lista.find(c => c.pos === fsPos && c.nome === nome);
  if (alvo && alvo !== aberto &&
      !confirm('Já existe "' + nome + '" nesta posição. Escrever por cima?')) return;

  if (alvo) {
    alvo.nome = nome; alvo.pos = fsPos; alvo.incluidos = incluidos; alvo.ocultos = [...fsOcultos];
    alvo.atualizado = Date.now();
  } else {
    alvo = { id: 'c' + Date.now(), nome, pos: fsPos, incluidos, ocultos: [...fsOcultos],
             criado: Date.now(), atualizado: Date.now() };
    lista.unshift(alvo);
  }
  compGravarTodos(lista);
  compMontarLista(alvo.id);
  toast('Comparativo "' + nome + '" ' + (alvo === aberto ? 'regravado' : 'gravado'), 'bom');
}

function compAbrir(id) {
  const c = compCarregar().find(x => x.id === id);
  if (!c) return;
  fsPos = c.pos;
  campinhoDefinir('fsCampo', [fsPos]);
  fsExtras = c.incluidos.slice();
  fsOcultos = new Set(c.ocultos || []);
  /* desliga o que traria gente de fora: o comparativo gravado e exatamente aquele */
  $('#fsTopA').checked = false;
  $('#fsTopB').checked = false;
  $('#fsTopFiltro').value = 0;
  fsRender();
  toast('Comparativo "' + c.nome + '" aberto', 'bom');
}

function compApagar() {
  const id = $('#fsComp').value;
  const c = compCarregar().find(x => x.id === id);
  if (!c || !confirm('Apagar o comparativo "' + c.nome + '"?')) return;
  compGravarTodos(compCarregar().filter(x => x.id !== id));
  compMontarLista();
  toast('Comparativo apagado');
}

function fsMontarFiltros() {
  campinhoInit('fsCampo', () => {
    const s = campinhoSelecao('fsCampo');
    const antes = fsPos;
    if (s.size) fsPos = [...s][0];
    campinhoDefinir('fsCampo', [fsPos]);
    /* Trocar de posicao recomeca a comparacao. Os escolhidos a mao (fsExtras) e os
       tirados (fsOcultos) sao de OUTRA posicao — carrega-los adiante mostrava volantes
       na regua de medio. E o `fsCongelar()`, que desliga os Top 5 quando se tira alguem
       da tela, deixava a lista travada nos antigos: sem religar, a nova posicao abria
       vazia ou com os de antes. */
    if (fsPos !== antes) {
      FS_FOCO_PK = null;
      fsExtras = [];
      fsOcultos = new Set();
      ['#fsTopA', '#fsTopB'].forEach(id => { if ($(id)) $(id).checked = true; });
      if ($('#fsTopFiltro')) $('#fsTopFiltro').value = 0;
    }
    compMontarLista();
    fsRender();
  }, true);
  campinhoDefinir('fsCampo', [fsPos]);
  const comTracking = fsBase();
  const distintos = f => {
    const c = {};
    comTracking.forEach(j => { const v = f(j); if (v) c[v] = 1; });
    return Object.keys(c).sort((a, b) => a.localeCompare(b));
  };
  mselInit('fsLigaSel', distintos(j => j.l), { rotuloTodos: 'Todas as ligas',
    aoMudar: () => { fsAbasMarcar('fsLigaAbas', null); fsRender(); } });
  mselInit('fsPaisSel', distintos(j => j.nac), { rotuloTodos: 'Todos os países', masc: true,
    aoMudar: () => { fsAbasMarcar('fsPaisAbas', null); fsRender(); } });
  mselInit('fsTimeSel', distintos(j => j.t), { rotuloTodos: 'Todos os times', masc: true, aoMudar: fsRender });
  mselInit('fsPeSel', PES, { rotuloTodos: 'Todos os pés', masc: true, aoMudar: fsRender });
  rangesInit('fsRanges', RANGES_FS, debounce(fsRender, 150));
  $$('#fsLigaAbas button').forEach(b => { b.onclick = () => fsSetLiga(b.dataset.r); });
  $$('#fsPaisAbas button').forEach(b => { b.onclick = () => fsSetPais(b.dataset.r); });
  $$('#fsExt button').forEach(b => {
    b.onclick = () => fsSetExterior(b.classList.contains('on') ? null : b.dataset.e);
  });
  $('#fsTopFiltro').oninput = debounce(fsRender, 200);
  /* o filtro de perfil. A barra so fica ativa com a caixa marcada — barra viva com filtro
     desligado convida a arrastar e nao ver nada acontecer. */
  ['#fsAte', '#fsSoConf'].forEach(sel => { $(sel).onchange = fsRender; });
  $('#fsPerfil').onchange = () => {
    $('#fsPerfilPct').disabled = !$('#fsPerfil').checked;
    fsRender();
  };
  $('#fsPerfilPct').oninput = () => {
    $('#fsPerfilRot').textContent = $('#fsPerfilPct').value + '%';
    fsRender();
  };
  $('#fsEstudo').onclick = () => { estudoRender(); $('#modalEstudo').classList.add('aberto'); };
  $('#fsSobeCai').onclick = () => { sobeCaiRender(); $('#modalSobeCai').classList.add('aberto'); };
  $('#fsCompGravar').onclick = compGravar;
  $('#fsCompApagar').onclick = compApagar;
  $('#fsComp').onchange = () => {
    if ($('#fsComp').value) compAbrir($('#fsComp').value);
    /* remonta para o botao virar "Regravar" JA na selecao, nao so depois de gravar —
       senao a pessoa so descobre o que o botao faz depois de aperta-lo */
    compMontarLista();
  };
  compMontarLista();
  fsAbasMarcar('fsLigaAbas', 'todos');

  $('#fsBusca').oninput = debounce(fsBuscar, 150);
  $('#fsBusca').onclick = e => { e.stopPropagation(); if ($('#fsBusca').value.trim().length >= 2) fsBuscar(); };
  /* as listas de jogador sao fspPreencher(): ja saem com o clique ligado */
  $('#fsLigaEscolha').onchange = () => { fsLigaLista = $('#fsLigaEscolha').value; fsRender(); };
  $('#fsMin').oninput = debounce(fsRender, 200);
  ['#fsTopA', '#fsTopB', '#fsMedias', '#fsRefs', '#fsRefSB'].forEach(id => {
    const el = $(id);
    if (el) el.onchange = fsRender;     /* o `if` protege quem abrir uma versao antiga do HTML */
  });
  /* Recolher o painel. Fica gravado porque e preferencia de como olhar, nao filtro: quem
     gosta da matriz cheia quer ela cheia sempre, e ter de recolher a cada carregamento
     seria o tipo de atrito que faz o botao nao ser usado. */
  const rec = $('#fsRecolher');
  if (rec) {
    /* `.rk-filtros` e nao `.rk-col`: a legenda da TARJA vive na COLUNA IRMA (a do campinho),
       e sozinha ela tem 99px — quase o tamanho do campinho. Com a classe no `.rk-col` o
       painel encolhia e a linha continuava alta, porque quem mandava na altura era a coluna
       da esquerda. Foi exatamente o que aconteceu: recolher ganhava 25px de 254. */
    const col = rec.closest('.rk-filtros') || rec.closest('.rk-col');
    const pintar = () => {
      const on = col.classList.contains('fs-recolhido');
      /* recolhido, o botao CONTA o que os filtros estao fazendo. Sem isso a pessoa esquece
         que deixou filtro ligado e le a matriz achando que e a base inteira. */
      const n = on ? fsPool().length : 0;
      rec.innerHTML = on ? 'filtros <b>' + n + '</b>' : 'filtros';
      rec.title = on ? 'Mostrar os filtros de novo · ' + n + ' jogadores passam agora'
                     : 'Esconder os filtros e devolver a altura para a matriz';
    };
    if (localStorage.getItem('fsRecolhido') === '1') col.classList.add('fs-recolhido');
    pintar();
    rec.onclick = () => {
      const on = col.classList.toggle('fs-recolhido');
      localStorage.setItem('fsRecolhido', on ? '1' : '0');
      pintar();
    };
    fsPintarRecolher = pintar;
  }
  $$('#fsVisao button').forEach(b => {
    b.classList.toggle('on', b.dataset.v === FS_VISAO);
    b.onclick = () => fsTrocarVisao(b.dataset.v);
  });
  $('#fsLimpar').onclick = () => {
    fsExtras = []; fsOcultos = new Set();
    $('#fsMin').value = 5; $('#fsTopFiltro').value = 0; $('#fsBusca').value = '';
    mselMarcar('fsLigaSel', null, true); mselMarcar('fsPaisSel', null, true);
    mselMarcar('fsTimeSel', null, true); mselMarcar('fsPeSel', null, true);
    fsAbasMarcar('fsLigaAbas', 'todos'); fsAbasMarcar('fsPaisAbas', 'todos');
    $$('#fsExt button').forEach(b => b.classList.remove('on'));
    rangesReset('fsRanges');
    fsRender();
  };
}

/* ---------------- aba Financeiro: estrutura salarial ----------------
   O campograma responde "quem"; esta aba responde "quanto custa de verdade, e quanto o
   atleta leva para casa". Sao numeros diferentes e e ai que mora a confusao de todo
   planejamento de elenco: o clube fala em CUSTO EFETIVO, o empresario fala em LIQUIDO.

   A conta, por faixa salarial do campograma:
     custo efetivo  = o que esta no card (o que o clube gasta por mes com o atleta)
     pacote bruto   = custo efetivo ÷ (1 + encargos)      — encargos sobre a carteira
     carteira/imagem= divisao do pacote bruto (padrao 60/40)
     liquido no mes = carteira × (1 − IR/INSS) + imagem × (1 − alíquota da PJ)
     custo no periodo = custo efetivo × fator de encargos do Orcamento × 13 (12 meses +
                        13º), proporcional se o contrato
                        comecar no meio do ano
     liquido total  = liquido × meses + 13º e 1/3 de ferias sobre a parcela em carteira

   As DUAS aliquotas sao editaveis e ficam gravadas com o cenario. Sao elas que decidem
   as colunas de liquido, e nao ha uma resposta unica: depende do enquadramento da PJ e
   da faixa de IR do atleta. Os padroes (28% e 15%) sao ponto de partida, nao verdade. */
const FIN_PADRAO = { encargos: 6.95, carteira: 60, irCarteira: 28, aliqImagem: 15, meses: 12 };
function fin() {
  estado.fin = Object.assign({}, FIN_PADRAO, estado.fin || {});
  return estado.fin;
}
function finPeriodos(meses) { return meses * 13 / 12; }   /* 12 meses = 13 periodos */

function finFaixas() {
  const f = fin(), mapa = new Map();
  todosJogadores().forEach(j => {
    const sal = Number(j.salario) || 0;
    const k = String(sal);
    if (!mapa.has(k)) mapa.set(k, { sal, n: 0, nomes: [] });
    const g = mapa.get(k);
    g.n++; g.nomes.push(j.nome);
  });
  return [...mapa.values()].sort((a, b) => b.sal - a.sal).map(g => {
    const bruto = g.sal / (1 + f.encargos / 100);
    const carteira = bruto * f.carteira / 100;
    const imagem = bruto - carteira;
    const liqMes = carteira * (1 - f.irCarteira / 100) + imagem * (1 - f.aliqImagem / 100);
    /* o card e o salario do jogador; o custo do clube leva o fator do modal Orcamento,
       o mesmo do "Custo total" do topo (14/09/2026) */
    const custoPer = g.sal * (estado.fator || 1) * finPeriodos(f.meses);
    /* 13º e 1/3 de ferias incidem so na parcela em carteira */
    const extras = carteira * (1 - f.irCarteira / 100) * (1 + 1 / 3) * (f.meses / 12);
    const liqTotal = liqMes * f.meses + extras;
    return Object.assign(g, { bruto, carteira, imagem, liqMes, custoPer, liqTotal,
                              liqMedia: f.meses ? liqTotal / f.meses : 0 });
  });
}

function finRender() {
  const alvo = $('#finTabela');
  if (!alvo) return;
  const f = fin();
  const faixas = finFaixas();
  const comSal = faixas.filter(g => g.sal > 0);
  const semSal = faixas.find(g => g.sal === 0);
  const atletas = comSal.reduce((a, g) => a + g.n, 0);
  /* custoPer e POR ATLETA (ja com o fator) — o projetado tem de multiplicar pela
     quantidade da faixa. Sem o fator o projetado mostrava sobra enquanto o topo ja
     mostrava estouro; com ele, projetado = "Custo total" do topo × 13. */
  const custoAno = comSal.reduce((a, g) => a + g.custoPer * g.n, 0) +
                   (estado.comissao || 0) * finPeriodos(f.meses);
  const tetoAno = (estado.teto || 0) * finPeriodos(f.meses);

  $('#finKpis').innerHTML =
    finKpi('Orçamento anual', brl(tetoAno), 'teto de ' + brl(estado.teto) + ' × ' +
           finPeriodos(f.meses).toFixed(2).replace('.', ',') + ' períodos') +
    finKpi('Custo projetado', brl(custoAno),
           (custoAno > tetoAno ? 'acima do teto em ' + brl(custoAno - tetoAno)
                               : 'sobra ' + brl(tetoAno - custoAno)) +
           ' · encargos ×' + fmtFator(estado.fator) + ' e comissão inclusos',
           custoAno > tetoAno ? 'ruim' : 'bom') +
    finKpi('Elenco com salário', atletas + (atletas === 1 ? ' atleta' : ' atletas'),
           semSal ? semSal.n + ' ainda sem salário definido' : 'todos definidos');

  const linha = (g, semSalario) =>
    '<tr' + (semSalario ? ' class="fin-sem"' : '') + ' title="' +
      esc(g.nomes.slice(0, 12).join(', ') + (g.nomes.length > 12 ? '…' : '')) + '">' +
    '<td class="fin-faixa">' + (semSalario ? 'Sem salário' : brl(g.sal)) + '</td>' +
    '<td class="fin-n">' + g.n + '</td>' +
    '<td class="fin-per">' + f.meses + ' meses</td>' +
    (semSalario
      ? '<td colspan="6" class="fin-vazio">atletas no campograma sem valor definido — ' +
        'não entram na conta</td>'
      : '<td><b>' + brl(g.bruto) + '</b></td>' +
        '<td class="fin-split">' + brl(g.carteira) + '<span>+ ' + brl(g.imagem) + '</span></td>' +
        '<td>' + brl(g.liqMes) + '</td>' +
        '<td>' + brl(g.custoPer) + '</td>' +
        '<td>' + brl(g.liqTotal) + '</td>' +
        '<td class="fin-media">' + brl(g.liqMedia) + '</td>') +
    '</tr>';

  const total = comSal.reduce((a, g) => ({
    n: a.n + g.n, bruto: a.bruto + g.bruto * g.n, custo: a.custo + g.custoPer * g.n,
    liq: a.liq + g.liqTotal * g.n,
  }), { n: 0, bruto: 0, custo: 0, liq: 0 });

  alvo.innerHTML =
    '<thead><tr>' +
      '<th>Custo<br>efetivo</th><th>Nº</th><th>Período</th>' +
      '<th>Pacote bruto<br>mensal</th><th>Carteira ' + f.carteira + '%<br>+ imagem ' +
        (100 - f.carteira) + '%</th><th>Líquido no<br>mês normal</th>' +
      '<th>Custo do clube<br>por atleta · ×' + fmtFator(estado.fator) + '</th>' +
      '<th>Líquido total<br>por atleta</th>' +
      '<th>Média líquida<br>mensal</th>' +
    '</tr></thead><tbody>' +
    comSal.map(g => linha(g, false)).join('') +
    (semSal ? linha(semSal, true) : '') +
    '</tbody><tfoot><tr>' +
      '<td class="fin-faixa">Total</td><td class="fin-n">' + total.n + '</td><td></td>' +
      '<td><b>' + brl(total.bruto) + '</b></td><td></td><td></td>' +
      '<td>' + brl(total.custo) + '</td><td>' + brl(total.liq) + '</td><td></td>' +
    '</tr></tfoot>';

  ['encargos', 'carteira', 'irCarteira', 'aliqImagem', 'meses'].forEach(k => {
    const el = $('#fin_' + k);
    if (el && document.activeElement !== el) el.value = String(f[k]).replace('.', ',');
  });
}
function finKpi(rot, val, obs, cls) {
  return '<div class="fin-kpi' + (cls ? ' ' + cls : '') + '"><span>' + esc(rot) + '</span>' +
    '<b>' + val + '</b><i>' + esc(obs || '') + '</i></div>';
}
function finLigar() {
  ['encargos', 'carteira', 'irCarteira', 'aliqImagem', 'meses'].forEach(k => {
    const el = $('#fin_' + k);
    if (!el) return;
    el.oninput = () => {
      const v = parseFloat(String(el.value).replace(',', '.'));
      if (!isNaN(v)) { fin()[k] = v; salvarLocal(); finRender(); }
    };
  });
}

/* ---------------- correções de contrato (05/11/2026) ----------------
   Contrato conferido pelo Henrique numa fonte (ex.: João Victor, Mirassol: jun/2028 no Footlink, a base tinha jan/2027)
   fica escrito em dados/contrato_overrides.json e vale por cima do consenso — a base pode ser regerada sem perder. */
async function aplicarOverridesContrato() {
  let mapa;
  try { const v = window.__verDados ? '?v=' + window.__verDados : ''; const r = await fetch('dados/contrato_overrides.json' + v); if (!r.ok) return; mapa = (await r.json()).overrides || {}; } catch (e) { return; }
  const porPk = new Map(BASE.map(j => [primaryKey(j), j]));
  Object.entries(mapa).forEach(([pk, o]) => {
    const j = porPk.get(pk); if (!j || !o) return;
    if (o.alt) { j.alt = o.alt; j.alt_fonte = o.fonte || 'manual'; }   /* 05/11: altura conferida (Japa, Cruzeiro: 177 cm, a base tinha 186) */
    if (!o.ct) return;
    j.ct = o.ct; j.ctc = 'alta'; j.ctf = ['conferido: ' + (o.fonte || 'manual')]; j.src = Object.assign({}, j.src || {}, { manual: o.ct });
  });
}

/* ---------------- correções de posição ----------------
   A posicao vem do Wyscout pela PRIMEIRA sigla do campo Position, e as vezes ela nao e
   a que o jogador realmente faz — o F. Nicola do Atletico Tucuman entrava como Medio
   sendo centroavante. Em vez de corrigir na mao a cada vez que a base e regerada, a
   decisao fica escrita em dados/posicao_overrides.json, com a fonte.
   ATENCAO: a chave e a primary_key ('Nome - Clube - Liga'), entao ela muda quando o
   jogador troca de clube — e a correcao para de casar. O log avisa quando isso
   acontece, em vez de falhar em silencio. */
async function aplicarOverridesPosicao() {
  let mapa;
  try {
    const v = window.__verDados ? '?v=' + window.__verDados : '';
    const r = await fetch('dados/posicao_overrides.json' + v);
    mapa = (await r.json()).overrides || {};
  } catch (e) { return; }
  const chaves = Object.keys(mapa);
  if (!chaves.length) return;
  const porPk = new Map(BASE.map(j => [primaryKey(j), j]));
  let ok = 0;
  const perdidos = [];
  chaves.forEach(pk => {
    const j = porPk.get(pk);
    if (!j) { perdidos.push(pk); return; }
    j.p = mapa[pk].p;
    j.posOverride = true;
    ok++;
  });
  fsBaseCache = null;
  console.log('posições corrigidas:', ok, 'de', chaves.length,
              perdidos.length ? '· sem match (jogador mudou de clube?): ' + perdidos.join(' | ') : '');
}

/* ---------------- raio físico ⚡, a mesma régua do Ranking (:5053) ----------------
   O raio responde uma pergunta so: contra o JOGADOR-REFERENCIA da posicao, esse atleta
   e superior (verde), parecido (amarelo) ou abaixo (vermelho)? As referencias e os
   parametros sao os mesmos do Ranking (config/fisico_ref_posicao.json de la, copiados
   para dados/raio_ref.json), entao um jogador lido nos dois lugares conta a mesma
   historia — o que muda e a populacao que da o desvio-padrao, que aqui e a desta base.

   Conta: z de cada um dos 5 KPIs = (jogador - referencia) / desvio da posicao. Cada z e
   limitado a ±1 ANTES da media (um KPI extremo nao decide sozinho). Media >= +0,75 e
   verde, <= -0,75 e vermelho, o meio e amarelo. Fora disso ha dois atalhos, iguais aos
   de la: DOMINANCIA (mediana dos z >= 0,5, no maximo 2 eixos perdidos com folga e
   maioria dos eixos ganhos) puxa para verde mesmo com a media segurada pelo limite, e o
   espelho negativo puxa para vermelho. Goleiro fica de fora — o raio e de jogador de
   linha. */
let RAIO = null;          /* dados/raio_ref.json */
let RAIO_MAPA = null;     /* primary_key -> classificacao */

let RAIO_FALHOU = false;
async function raioCarregar() {
  try {
    const v = window.__verDados ? '?v=' + window.__verDados : '';
    const r = await fetch('dados/raio_ref.json' + v);
    if (!r.ok) throw new Error(r.status);
    RAIO = await r.json();
  } catch (e) { RAIO = null; RAIO_FALHOU = true; console.warn('raio_ref.json indisponível', e); }
  /* a ficha fisica V2 (gerar_ficha_fisica.py, a partir de Santa Cruz V2/resultados/b1/) */
  try {
    const v = window.__verDados ? '?v=' + window.__verDados : '';
    const r2 = await fetch('dados/ficha_fisica_v2.json' + v);
    FICHA = r2.ok ? await r2.json() : null;
  } catch (e) { FICHA = null; }
  RAIO_MAPA = null;
}

let RAIO_PCTL = {};        /* posicao -> percentil medio da referencia na populacao */
function raioMapa() {
  if (RAIO_MAPA) return RAIO_MAPA;
  RAIO_MAPA = new Map();
  RAIO_PCTL = {};
  if (!RAIO || !BASE.length) return RAIO_MAPA;
  const P = RAIO.params, KP = RAIO.kpis;
  Object.keys(RAIO.refs).forEach(pos => {
    /* A barra e a MEDIA DOS JOGADORES REFERENCIA DO BRASIL — decisao do usuario. Um
       jogador so deixava a regua refem do outlier: o Medina estava no percentil 91 dos
       medios e so 2,9% ficavam verdes; o Alex Telles, no 25 dos laterais, deixava 65%.
       Media de grupo achata isso. Cai para a media MUNDO quando nao ha lista Brasil. */
    /* set/26: a barra passou a ser a MEDIA DE QUEM SUBIU da Serie B na posicao (1o-4o,
       2022-2025, `sobe` do raio_ref.json, gerado por gerar_raio_serieb.py) — decisao do
       usuario. Cai para Brasil/Mundo so se a posicao nao tiver `sobe`. */
    const grupo = RAIO.refs[pos].sobe || RAIO.refs[pos].brasil || RAIO.refs[pos].mundo;
    if (!grupo || !grupo.valores) return;
    const rv = grupo.valores;
    if (!KP.every(k => typeof rv[k] === 'number')) return;
    /* populacao da posicao: quem tem os 5 KPIs e jogos fisicos suficientes */
    const pop = BASE.filter(j => j.p === pos && (Number(j.sc_n) || 0) >= P.min_perf &&
      KP.every(k => typeof j[k] === 'number' && !isNaN(j[k])));
    if (pop.length < 20) return;
    const sd = {};
    KP.forEach(k => {
      const m = pop.reduce((a, j) => a + j[k], 0) / pop.length;
      sd[k] = Math.sqrt(pop.reduce((a, j) => a + (j[k] - m) * (j[k] - m), 0) / pop.length) || 1;
    });
    pop.forEach(j => {
      const zs = KP.map(k => (j[k] - rv[k]) / sd[k]);
      const n = zs.length;
      const mz = zs.reduce((a, z) => a + Math.max(-P.zcap, Math.min(P.zcap, z)), 0) / n;
      const ord = zs.slice().sort((a, b) => a - b);
      const med = n % 2 ? ord[(n - 1) / 2] : (ord[n / 2 - 1] + ord[n / 2]) / 2;
      const perdas = zs.filter(z => z <= -0.5).length;
      const ganhos = zs.filter(z => z > 0).length;
      const npp = Number(j.sc_n) || 0;
      let dom = med >= P.med_verde && perdas <= P.dom_max_perdas &&
                ganhos > n / 2 && npp >= P.dom_min_npp;
      if (!dom && P.dom_elite_z != null) {
        dom = Math.max.apply(null, zs) >= P.dom_elite_z && med > 0 &&
              perdas <= P.dom_max_perdas && ganhos > n / 2 && npp >= P.dom_min_npp;
      }
      const domneg = med <= P.med_vermelho && ganhos <= P.dom_max_ganhos && npp >= P.dom_min_npp;
      const c = (mz >= P.banda || dom) ? 'sup' : (mz <= -P.banda || domneg) ? 'bax' : 'sim';
      RAIO_MAPA.set(primaryKey(j), { c, z: mz, med, w: ganhos, na: n, n: npp, dom, domneg, pos });
    });
    /* Quao alta e a barra: o percentil medio da REFERENCIA na propria posicao. Importa
       muito e nao e parelho entre posicoes — o Medina (medios) esta no percentil 91 e
       so 3% ficam verdes; o Alex Telles (lateral esquerdo) esta no 25 e 65% ficam. Sem
       isto no balao, o mesmo verde parece querer dizer a mesma coisa nas onze posicoes,
       e nao quer. */
    const ps = KP.map(k => {
      const col = pop.map(j => j[k]).sort((a, b) => a - b);
      return col.filter(v => v < rv[k]).length / col.length * 100;
    });
    RAIO_PCTL[pos] = Math.round(ps.reduce((a, v) => a + v, 0) / ps.length);
  });
  return RAIO_MAPA;
}

const RAIO_ROT = { sup: 'SUPERIOR', sim: 'SIMILAR', bax: 'ABAIXO' };
/* `pk` e a primary_key; devolve '' quando nao ha classificacao (goleiro, sem tracking,
   posicao sem referencia ou populacao pequena demais para um desvio confiavel). */
/* ---------------- raio ⚡ pela FICHA V2 (Santa Cruz V2, B1) ----------------
   Trocou a regua de 5 KPIs contra a media de quem subiu pela ficha fisica do estudo V2:
     vermelho = reprova o piso de 27 km/h (PSV-99 abaixo de 26,5 — B1.md, conclusao 2);
     amarelo  = no limite do piso (26,5–27) OU traco da posicao abaixo do P25 dos titulares
                de referencia (posicao_faixas.csv) — e tambem quem passa mas nao chega ao P50;
     verde    = passa o piso E o traco esta no P50 da referencia ou acima.
   Sem rastreio (ou com menos de 5 jogos rastreados): icone cinza "?", fisico nao verificado.
   A regua antiga (raioMapa) fica no codigo: e o que aparece se a ficha nao carregar. */
const FICHA_CO = {};
function fichaCoorte(pos) {
  if (FICHA_CO[pos]) return FICHA_CO[pos];
  const min = (FICHA && FICHA.min_jogos) || 5;
  /* a ficha mede contra a SERIE B da posicao (23/09; antes Series A e B) */
  const lista = fsBase().filter(j => j.p === pos && j.l === 'Brasil B' &&
                                     !j.fis_src && (Number(j.sc_n) || 0) >= min);
  const ord = {};
  FS_TODAS.forEach(([k]) => {
    ord[k] = lista.map(j => j[k]).filter(v => typeof v === 'number' && !isNaN(v)).sort((a, b) => a - b);
  });
  return (FICHA_CO[pos] = { lista, ord });
}
function raioIconeV2(pk, obj) {
  const j = obj || fsJogadorPk(pk);
  if (!j || j.p === 'GOL' || !FICHA.posicoes[j.p]) return '';
  const svg = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg>';
  const f = typeof j.psv === 'number' ? fichaV2(fichaCoorte(j.p), j, j.p, !!j._dados) : null;   /* colado à mão: vale mesmo com poucos jogos */
  if (!f || !f.piso) {
    const porque = typeof j.psv === 'number'
      ? 'só ' + (Number(j.sc_n) || 0) + ' jogos rastreados (a ficha pede ' + (FICHA.min_jogos || 5) + ')'
      : 'sem rastreio do SkillCorner';
    return '<span class="raio raio-nd" title="' + esc('Físico não verificado — ' + porque +
      '. A régua do raio é a ficha física V2: piso de 27 km/h e traço da posição.') + '">?</span>';
  }
  /* Sem dado NAO e abaixo (23/09): quem joga em liga sem "corridas para a area" nao ficava
     verde nunca. Passou o piso e o traco nao foi medido, decide a intensidade (quando a
     posicao a usa); no MEI, que so tem piso, passar o piso basta. */
  const km = f.psv.toFixed(1).replace('.', ',');
  let c, porque;
  if (f.piso === 'reprova') { c = 'bax'; porque = 'reprova o piso: PSV-99 de ' + km + ' km/h, abaixo de 26,5'; }
  else if (f.piso === 'limite') { c = 'sim'; porque = 'no limite do piso: PSV-99 de ' + km + ' km/h'; }
  else if (f.soPiso) { c = 'sup'; porque = 'passa o piso (' + km + ' km/h) — no meia o físico é só o piso (B1_perfis §2)'; }
  else if (f.degrau != null) {
    c = f.degrau >= 2 ? 'sup' : 'sim';
    porque = 'passa o piso (' + km + ' km/h)' + (c === 'sup' ? ' e' : ', mas') + ' o traço da posição está ' + fichaDegrauRot(f.degrau);
  } else if (f.int != null) {
    c = f.int >= 50 ? 'sup' : 'sim';
    porque = 'passa o piso (' + km + ' km/h); traço não medido nesta liga, intensidade no percentil ' + f.int + ' da Série B';
  } else { c = 'sup'; porque = 'passa o piso (' + km + ' km/h); traço não medido nesta liga'; }
  const t = (j._dados ? 'Físico colado à mão' + ((Number(j.sc_n) || 0) < (FICHA.min_jogos || 5) ? ' — amostra curta: ' + (Number(j.sc_n) || 0) + ' jogos' : '') + '. ' : '') + 'Ficha física V2: ' + porque + ' · nota ' + (f.nota != null ? f.nota : '—') +
    ' (traço ' + (f.traco != null ? f.traco : '—') + ', intensidade ' + (f.int != null ? f.int : '—') +
    ') — verde passa o piso de 27 km/h com traço no P50 da referência, vermelho reprova o piso.' +
    (j.fis_src ? ' Físico de ' + j.fis_src + ', não do clube atual.' : '');
  /* no card, quem tem fisico de outra temporada leva o ano ao lado do raio (ex.: B25) */
  /* a origem do físico (outra temporada) fica só no título do raio — o sobrescrito "B25" confundia (28/09) */
  return '<span class="raio raio-' + c + (j.fis_src ? ' raio-curto' : '') + '" title="' + esc(t) + '">' + svg + '</span>';
}

/* ---------------- tipo físico A/B/C ao lado do raio (Santa Cruz V2, F2-4) ----------------
   A (verde) = o tipo físico que quem sobe usa na posição; C (vermelho) = o tipo de quem cai;
   B (amarelo) = outro tipo, ou posição em que o físico não separa (ZD, MEI, ED). O tipo vem
   do dado da Consulta (static/consulta_dados.js, gerado por gerar_consulta_js.py); sem tipo
   (sem rastreio) não aparece nada. Passar o mouse mostra o tipo e a leitura. */
var TIPO_IDX = null;
function tipoNorm(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
function csRegistro(j, filtro) {
  /* o registro da Consulta (consulta_dados.js) deste jogador: nome + clube, ou nome quando é único */
  const D = window.CONSULTA; if (!D || !j) return null;
  if (j._dados && j._dados.tec) { const m = indicesManuais(j._card, j._dados); return m && (!filtro || filtro(m)) ? m : null; }
  if (!TIPO_IDX) {
    TIPO_IDX = { nc: new Map(), n: new Map() };
    D.jogadores.forEach(x => {
      const kn = tipoNorm(x.n);
      TIPO_IDX.nc.set(kn + '|' + tipoNorm(x.c), x);
      TIPO_IDX.n.set(kn, TIPO_IDX.n.has(kn) ? null : x);   /* nome só vale se for único */
    });
  }
  /* nome + clube; sem o clube igual (grafias diferentes entre as bases), só pelo nome quando ele é único E a posição bate —
     senão o Raul de um clube herdaria o aéreo e o cobrador de outro Raul */
  let so = TIPO_IDX.n.get(tipoNorm(j.n));
  /* homônimos NA BASE (04/10, Allan do Botafogo herdava a letra do Allan do Corinthians): se há mais de um
     jogador com esse nome na base, o registro único da Consulta só vale para quem tem o clube parecido */
  if (so && nomesNaBase(tipoNorm(j.n)) > 1 && !clubeParecido(j.t, so.c)) so = null;
  let x = TIPO_IDX.nc.get(tipoNorm(j.n) + '|' + tipoNorm(j.t)) || (so && so.p === j.p ? so : null);
  if (!x) x = csApelido(j);
  return x && (!filtro || filtro(x)) ? x : null;
}
/* O cadastro (fim de contrato) e o estudo (Wyscout) grafam o mesmo jogador de jeitos diferentes: "Maykon Jesus" × "Maykon",
   "Dudu Miraíma" × "Miraíma", "Marcelo Benevenuto" × "Benevenuto". Vale quando o clube é parecido, a posição é a mesma, a idade
   bate (±1), um nome contém as palavras do outro e só há UM candidato. (04/10) */
let CS_POS = null; const CS_APELIDO = new Map();
function csApelido(j) {
  const D = window.CONSULTA; if (!D || !j || !j.n || !j.t) return null;
  const ch = j.n + '|' + j.t + '|' + j.p;
  if (CS_APELIDO.has(ch)) return CS_APELIDO.get(ch);
  /* 22/10: as palavras do nome de cada registro da Consulta saem uma vez só (antes, tipoNorm de milhares de nomes a cada
     jogador novo: 12 milhões de chamadas na 1ª abertura do Tipo físico) */
  if (!CS_POS) { CS_POS = {}; D.jogadores.forEach(x => (CS_POS[x.p] = CS_POS[x.p] || []).push([x, tipoNorm(x.n).split(' ')])); }
  const tj = new Set(tipoNorm(j.n).split(' '));
  const c = (CS_POS[j.p] || []).filter(([x, tx]) => {
    if (!tx.length || !(tx.every(w => tj.has(w)) || [...tj].every(w => tx.includes(w)))) return false;
    if (j.id_ && x.i && Math.abs(x.i - j.id_) > 1) return false;
    return clubeParecido(j.t, x.c);
  });
  const r = c.length === 1 ? c[0][0] : null;
  CS_APELIDO.set(ch, r); return r;
}
/* quem está no estudo mas não tem físico na base do app (registro só de cadastro): o raio e a ficha usam o físico do estudo */
function comFisicoDoEstudo(j) {
  if (!j || typeof j.psv === 'number' || j._dados) return j;
  const x = csRegistro(j); if (!x || typeof x.psv !== 'number') return j;
  const o = Object.assign({}, j, { psv: x.psv, _estudo: x.n + ' · ' + x.c });
  if (x.spr != null) o.spr_n = x.spr; if (x.hi != null) o.hi_n = x.hi; if (x.expl != null) o.expl = x.expl;
  if (x.area != null) o.obr_area = x.area;
  if (!o.min && x.min) o.min = x.min;
  o.sc_n = Math.max(Number(o.sc_n) || 0, Math.round((x.min || 0) / 90));
  return o;
}
let NOMES_BASE = null, NOMES_BASE_N = -1;
function nomesNaBase(kn) {
  if (!NOMES_BASE || NOMES_BASE_N !== BASE.length) {
    NOMES_BASE = new Map(); NOMES_BASE_N = BASE.length;
    BASE.forEach(b => { const k = tipoNorm(b.n); NOMES_BASE.set(k, (NOMES_BASE.get(k) || 0) + 1); });
  }
  return NOMES_BASE.get(kn) || 0;
}
function clubeParecido(a, b) {
  /* "Sport" × "Sport Recife", "Atlético GO" × "Atlético-GO": um contém o outro, ou dividem uma palavra de 4+ letras que não seja genérica */
  const na = tipoNorm(a), nb = tipoNorm(b); if (!na || !nb) return false;
  if (na === nb || na.includes(nb) || nb.includes(na)) return true;
  const GEN = new Set(['club', 'clube', 'futebol', 'esporte', 'sport', 'atletico', 'athletic', 'real', 'deportivo', 'sportivo', 'united', 'city', 'santa', 'nacional']);
  const pa = String(a).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length >= 4 && !GEN.has(w));
  const pb = new Set(String(b).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length >= 4 && !GEN.has(w)));
  return pa.some(w => pb.has(w));
}
function tipoDe(j) { return csRegistro(j, x => !!x.tipo); }
/* jogo aéreo (T2): ▲ quando o índice do finalizador aéreo (percentil na liga: gols de cabeça, duelos aéreos
   ganhos, duelos/90, altura) é ≥ 80 — ganhar duelo aéreo e gol de bola parada estão entre o que faz subir */
function aereoBadge(j) {
  const x = csRegistro(j, x => x.aer != null); if (!x || x.aer < 80) return '';
  const t = 'Destaque no jogo aéreo: índice ' + x.aer + ' na liga (percentil entre jogadores de linha com ≥ 2,5 duelos aéreos/90) — ' +
    (x.aer_won != null ? x.aer_won + '% dos duelos aéreos ganhos, ' : '') + (x.aer_n != null ? x.aer_n + ' por jogo, ' : '') + (x.aer_g != null ? x.aer_g + ' gol(s) de cabeça' : '') +
    '. Ganhar duelo aéreo e gol de bola parada estão entre o que faz subir (T1, T2); ▲ = índice ≥ 80.';
  return '<span class="aer-badge" title="' + esc(t + (x.manual ? ' (dado colado à mão)' : '')) + '">▲</span>';
}
/* △ = ganha duelo aéreo: % de duelos aéreos ganhos no percentil ≥ 80 da liga (entre jogadores de linha com ≥ 2,5 duelos/90) */
function aereoDefBadge(j) {
  const x = csRegistro(j, x => x.aer_dp != null); if (!x || x.aer_dp < 80) return '';
  const t = 'Ganha duelo aéreo: ' + x.aer_won + '% dos duelos aéreos ganhos (' + x.aer_n + ' por jogo) — percentil ' + x.aer_dp + ' da liga entre jogadores de linha com ≥ 2,5 duelos/90. △ = percentil ≥ 80 (T1: ganhar duelo aéreo está entre o que faz subir).';
  return '<span class="aer-badge aer-def" title="' + esc(t + (x.manual ? ' (dado colado à mão)' : '')) + '">△</span>';
}
var TIPO_POSN = { LD: 'lateral direito', ZD: 'zagueiro pela direita', ZE: 'zagueiro pela esquerda', LE: 'lateral esquerdo', VOL: 'volante', MED: 'médio', MEI: 'meia', ED: 'extremo pela direita', EE: 'extremo pela esquerda', CA: 'centroavante' };
/* quem tem físico mas não está nas listas (Série A, ligas de fora do recorte, < 900 min): o tipo é
   calculado aqui, pelo centróide mais próximo do setor (os mesmos seis indicadores do F2, em z da Série B) */
const TIPO_SET = { ZD: 'Zaga', ZE: 'Zaga', LD: 'Lateral', LE: 'Lateral', VOL: 'Volante', MED: 'Meia', MEI: 'Meia', ED: 'Extremo', EE: 'Extremo', CA: 'Atacante' };
/* físico colado à mão vale em TODO lugar (regra do Henrique, 16/10/2026): campograma, ficha, busca — a letra sai dele.
   O card traz o colado em j._dados; a ficha, em j._dadosFicha. */
function fisColadoEm(j) { return !!(j && ((j._dados && j._dados.fis) || (j._dadosFicha && j._dadosFicha.fis))); }
function tipoCalc(j) {
  const C = window.CONSULTA && window.CONSULTA.cen; const s = C && C[TIPO_SET[j.p]]; if (!s) return null;
  if (typeof j.psv !== 'number' || (!fisColadoEm(j) && (Number(j.sc_n) || 0) < 5)) return null;
  const core = C._core, app = C._app;                     /* ex.: psv99 → psv */
  /* 18/10 (decisão do Henrique): a letra sai sem as corridas sem bola (o SkillCorner só entrega na América do Sul) —
     5 indicadores: 4 de explosão + distância no volume. Teste b23: separa sobe × cai igual ou melhor (13 × 11 pontos). */
  const z = core.map((c, i) => { if (c === 'runs_p30tip') return null; const v = Number(j[app[c]]); return isFinite(v) && j[app[c]] != null ? (v - s.media[i]) / s.desvio[i] : null; });
  if (z.filter(v => v != null).length < 3) return null;
  let melhor = null, dmin = Infinity;
  Object.entries(s.tipos).forEach(([t, c]) => { let d = 0; z.forEach((v, i) => { if (v != null) d += (c[i] - v) ** 2; }); if (d < dmin) { dmin = d; melhor = t; } });
  return melhor;
}
/* ⚑ = cobrador de bola parada: índice do cobrador (T2) ≥ 80 — percentil na liga em escanteios/90, faltas
   cobradas/90 (peso 3), faltas diretas/90, no alvo %, xA/90 e cruzamento certo % (1) */
function cobradorBadge(j) {
  const x = csRegistro(j, x => x.cob != null); if (!x || x.cob < 80) return '';
  const t = 'Cobrador de bola parada: índice ' + x.cob + ' na liga' + (x.cob_esc != null ? ' — ' + x.cob_esc + ' escanteios e ' + x.cob_fal + ' faltas cobradas na temporada' : '') +
    '. Escanteios/90 e faltas cobradas/90 pesam 3; faltas diretas, no alvo %, xA/90 e cruzamento certo % pesam 1 (T2). ⚑ = índice ≥ 80.';
  return '<span class="cob-badge" title="' + esc(t + (x.manual ? ' (dado colado à mão)' : '')) + '">⚑</span>';
}
/* a letra A/B/C de um jogador da base, como dado (a busca filtra por ela) */
/* o tipo que vale para a posição do APP: o do estudo só serve se for do mesmo setor (os tipos têm nomes por setor —
   "motor de volume" é de zaga/atacante, "mais intenso" é de volante); se o estudo o tem em outro setor (ex.: ZD no
   Wyscout, DM aqui), recalcula pelo centróide do setor da posição do app */
function tipoResolvido(j) {
  /* físico colado à mão: o tipo sai DELE (centróide), nunca do registro do estudo */
  if (j && fisColadoEm(j) && typeof j.psv === 'number') { const tc = tipoCalc(j); if (tc) return { tipo: tc, p: j.p, calc: true }; }
  /* 18/10: o tipo é recalculado sem as corridas sem bola sempre que há físico; o do estudo (feito com elas) fica de reserva */
  let jj = j; try { jj = (typeof comFisicoDoEstudo === 'function' ? comFisicoDoEstudo(j) : j) || j; } catch (e) {}
  if (jj && typeof jj.psv === 'number') { const tc = tipoCalc(jj); if (tc) return { tipo: tc, p: j.p, calc: true }; }
  const x = tipoDe(j);
  if (x && x.tipo && TIPO_SET[x.p] === TIPO_SET[j.p]) return x;
  const t = tipoCalc(j); return t ? { tipo: t, p: j.p, calc: true } : null;
}
/* explosão e volume do jogador em desvios da Série B do setor (os mesmos seis indicadores do tipo):
   explosão = velocidade máx., sprints, alta intensidade e arrancadas; volume = distância e corridas sem bola */
function tipoEixos(j) {
  const C = window.CONSULTA && window.CONSULTA.cen; const s = C && C[TIPO_SET[j && j.p]]; if (!s) return null;
  const jj = (typeof comFisicoDoEstudo === 'function' ? comFisicoDoEstudo(j) : j) || j;
  const z = C._core.map((c, i) => { if (c === 'runs_p30tip') return null; const v = Number(jj[C._app[c]]); return jj[C._app[c]] != null && isFinite(v) ? (v - s.media[i]) / s.desvio[i] : null; });
  const m = a => { const v = a.filter(x => x != null); return v.length ? v.reduce((p, q) => p + q, 0) / v.length : null; };
  const e = z.slice(0, 4), v = z.slice(4);
  if (e.filter(x => x != null).length < 3 || v[0] == null) return null;
  return { exp: m(e), vol: m(v) };
}
/* médio (MED) — revisão 11/10/2026 (teste em Claude outputs/_teste_medio.py): o médio que sobe é o de VOLUME
   (29% dos médios de quem subiu × 4% de quem caiu); o explosivo puro não separa e o completo (explosão + volume) fica neutro
   com amostra mínima — explosão a mais não tira a letra. A = volume acima de +0,5 desvio; C segue a baixa intensidade; o resto é B. */
const MED_VOLUME = 'Motor de volume (médio)';
/* 13/11/2026 (Henrique, caso Lucas Mineiro A × Matheus Trindade C: "não ficou legal desse jeito, ajusta para todos"): o A do
   médio pelo volume passa a ter piso de explosão — com explosão abaixo de −1,0 desvio da Série B do setor, o volume não dá A e vale a regra
   normal (baixa intensidade = C, o resto B). 13/11 (2ª): "não faz sentido o Lucas Mineiro ser B, já que o Trindade é C". Impacto na base: 82 dos 768 médios A deixam de ser A — quase todos viram C (3 da Série B: Miraíma, Lucas Mineiro ×2). */
/* 28/11/2026 (Henrique, caso João Vitor do Londrina: A com explosão −0,56 e 1 de 5 mínimos físicos): o piso sobe de −1,0 para −0,5.
   Medido antes no app: 142 dos 718 médios A deixam de ser A (114 viram B, 28 C); Série B 6; campograma 3 (L. Gil, Pepê, João Vitor). */
const MED_EXP_MIN = -0.5;
function tipoLetra(j) {
  if (!j || j.p === 'GOL' || !window.CONSULTA) return null;
  const x = tipoResolvido(j); if (!x) return null;
  const D = window.CONSULTA, pos = j.p, pref = (D.pref && D.pref[pos]) || [], cai = (D.cai && D.cai[pos]) || [];
  if (pos === 'MED') { const z = tipoEixos(j); if (z && z.vol > 0.5 && z.exp >= MED_EXP_MIN) return 'A'; return cai.includes(x.tipo) && !explosivoSemVolume(j, x) ? 'C' : 'B'; }
  return pref.includes(x.tipo) ? 'A' : cai.includes(x.tipo) && !explosivoSemVolume(j, x) ? 'C' : 'B';
}
/* 15/10/2026 — o C é de quem é fraco em explosão E em volume. Quem cai no tipo de baixa intensidade só pelo volume
   (distância/corridas), mas tem explosão acima de +0,25 desvio da Série B do setor, vira B ("explosivo, pouco volume").
   Caso que motivou: Gustavo Ferrareis (LD, Atlas), explosão +0,28 e distância −1,85. Impacto: 39 dos 941 C, nenhum da Série B. */
const EXPL_SEM_VOL = 0.25;
function explosivoSemVolume(j, x) {
  x = x || tipoResolvido(j); if (!x || !j || j.p === 'GOL') return false;
  const cai = (window.CONSULTA && CONSULTA.cai && CONSULTA.cai[j.p]) || [];
  if (!cai.includes(x.tipo)) return false;
  const z = tipoEixos(j); return !!(z && z.exp > EXPL_SEM_VOL);
}
/* A+ (azul) — 11/10/2026: tipo A que também tem volume E explosão acima de +0,5 desvio da Série B do setor.
   04/11 (Henrique): vale também no médio e no meia — "é melhor ser os dois do que ser só explosivo ou só volume", mesmo que
   no teste o completo não separe quem sobe. No médio o A é o de volume: A+ = volume E explosão acima de +0,5. */
function tipoMais(j) {
  if (!j || j.p === 'GOL') return false;
  if (tipoLetra(j) !== 'A') return false;
  const z = tipoEixos(j); return !!(z && z.vol > 0.5 && z.exp > 0.5);
}
function tipoNome(j) {
  const x = tipoResolvido(j); if (!x) return null;
  if (j.p === 'MED' && tipoLetra(j) === 'A') return MED_VOLUME + (tipoMais(j) ? ' + explosão' : '');
  if (explosivoSemVolume(j, x)) return 'Explosivo, pouco volume';
  return x.tipo + (tipoMais(j) ? ' + volume' : '');
}
function sinaisDe(j) {
  /* { letra, mais (A+), aer (▲), def (△), cob (⚑) } — o que a busca filtra */
  const x = csRegistro(j) || {};
  return { letra: tipoLetra(j), mais: tipoMais(j), aer: (x.aer || 0) >= 80, def: (x.aer_dp || 0) >= 80, cob: (x.cob || 0) >= 80 };
}
/* selo de subida como classe (v ▲ · a ↔ · r ▼ · n sem dado), para o filtro da busca; guardado por jogador */
const seloCache = new Map();
function seloClasse(j) {
  const k = primaryKey(j) + '|' + j.p;
  if (seloCache.has(k)) return seloCache.get(k);
  let c = 'n';
  try { const h = window.subidaSelo ? window.subidaSelo(j) : ''; const m = /sb-selo sb-([varn])/.exec(h || ''); if (m) c = m[1]; } catch (e) {}
  if (c !== 'n') seloCache.set(k, c);   /* "sem dado" pode virar seta quando o arquivo de indicadores da posição chega */
  return c;
}
/* ---------------- farol (18/10/2026, visão nova) ----------------
   O veredito que junta a letra (físico) e a seta (técnico) pela regra da posição:
   onde o físico pesa (LD, LE, EE, VOL, MED) precisa de A ou A+ e ▲; nas outras, ▲ e não ser C.
   verde = Validado · amarelo = Dúvida (falta uma das duas, ou falta dado) · vermelho = Alerta (▼ ou C). */
const FAROL_EXIGE = { LD: 1, LE: 1, EE: 1, VOL: 1, MED: 1 };
const FAROL_NOME = { v: 'Validado', a: 'Dúvida', r: 'Alerta' };
function farolDe(letra, selo, pos, minut) {
  if (!letra && (!selo || selo === 'n')) return null;
  if (selo === 'r' || letra === 'C') return 'r';
  const fisOk = letra ? (FAROL_EXIGE[pos] ? (letra === 'A' || letra === 'A+') : true) : false;
  /* minutagem baixa (18/10) não derruba, mas tira o Validado: quem não jogou é dúvida */
  return (selo === 'v' && fisOk && minut !== 'r') ? 'v' : 'a';
}
/* ---------------- minutagem e bola parada do card (18/10, visão nova) ----------------
   Minutagem (Henrique, 18/10, 3ª versão): PERCENTUAL DOS MINUTOS DO TIME nos últimos três anos (2024, 2025 e 2026), somados.
   SÓ NÚMERO REAL: minutos do time de cada ano = os de quem mais jogou pelo clube naquela liga (Wyscout), ou o total levantado
   (jogos do time × 90). Ano sem o total do time NÃO entra na conta (nada de temporada padrão) — a tabela diz "falta o total
   do time". Ano só com jogos (oGol) entra por jogos dele ÷ jogos do time, quando os jogos do time existem.
   verde ≥ 60% · amarelo 30% a 60% · vermelho < 30%. Bola parada: índice do cobrador na liga (T2) — ⚑ verde ≥ 80, amarelo 65 a 79. */
/* histórico do jogador: pela chave do card e, para card manual, também pela chave "Nome - Clube - Manual" do levantamento (18/10) */
function histDe(j, pk) {
  if (!j) return null;
  const temH = typeof HIST !== 'undefined' && HIST && HIST.jogadores;
  const h0 = temH ? (HIST.jogadores[pk] || HIST.jogadores[(j.n || '') + ' - ' + (j.t || '') + ' - Manual'] || (j.nc && HIST.jogadores[j.nc + ' - ' + (j.t || '') + ' - Manual']) || null) : null;
  /* 25/10: busca automática (Wyscout jogo a jogo) — o ano que ela trouxe vale por cima da base (é mais novo e tem o total do time) */
  let au = null; try { const dc = (j.dados && j.dados.auto) ? j.dados : (typeof dadosColados === 'function' ? dadosColados(pk, null) : null); au = dc && dc.auto && dc.auto.hist; } catch (e) {}
  if (!au || !Object.keys(au).length) return h0;
  const T = (temH && HIST.temporadas) || ['2024', '2025', '2026'];
  return T.map((t, i) => { const x = au[t]; return x ? { t, tm: x.tm, l: x.l, j: x.j, min: x.min, tj: x.tj, tmin: x.tmin, g: x.g, a: x.a, fonte: 'wyscout', src: 'Wyscout (busca automática)' } : (h0 ? h0[i] : null); });
}
function minutagemAno(x) {
  /* {m, tot, real} do ano, ou null quando falta o total do time */
  if (!x || !(x.min || x.j)) return null;
  if (x.min && x.fonte !== 'ogol') return x.tmin && x.tmin >= x.min ? { m: x.min, tot: x.tmin } : null;
  if (x.j && x.tj && x.tj >= x.j) return { m: x.j * 90, tot: x.tj * 90, porJogos: true };
  return null;
}
function minutagemDe(j) {
  const pk = j && (j.pk || (typeof primaryKey === 'function' ? primaryKey(j) : null));
  const h = histDe(j, pk);
  if (!h || !h.some(x => x && (x.min || x.j))) return null;
  const T = HIST.temporadas || [];
  let jogou = 0, possivel = 0, nAnos = 0, falta = 0;
  const anos = h.map((x, i) => {
    const t = T[i] || '?';
    if (!x || !(x.min || x.j)) return { t, p: null, txt: 'sem registro (fora da conta)' };
    const a = minutagemAno(x);
    if (!a) { falta++; return { t, p: null, falta: true, txt: (x.min ? milhar(x.min) + ' min' : x.j + ' jogos') + ' — falta o total do time (fora da conta)', tm: x.tm || '' }; }
    jogou += a.m; possivel += a.tot; nAnos++;
    return { t, p: a.m / a.tot, txt: a.porJogos ? x.j + ' de ' + x.tj + ' jogos do time (oGol, sem minutos)' : milhar(x.min) + ' de ' + milhar(a.tot) + ' min do time · ' + (x.j || 0) + (x.tj ? ' de ' + x.tj : '') + ' jogos', tm: x.tm || '' };
  });
  if (!possivel) return null;
  const pct = jogou / possivel;
  const c = pct >= 0.6 ? 'v' : pct >= 0.3 ? 'a' : 'r';
  const det = anos.map(a => a.t + ': ' + (a.p == null ? a.txt : Math.round(a.p * 100) + '% — ' + a.txt + (a.tm ? ' · ' + a.tm : ''))).join('\n');
  return { c, pct, anos, falta, txt: 'Minutagem: jogou ' + Math.round(pct * 100) + '% dos minutos do time' + (nAnos < anos.length ? ' nos ' + nAnos + ' anos com o total do time' : ' nos últimos ' + nAnos + ' anos') + '\n' + det +
    '\nMinutos do time = jogos do time na liga × um jogo inteiro no Wyscout (~100 min, com acréscimos); 2026 até o recorte de dez/26 do Wyscout. Verde 60%+ · amarelo 30% a 60% · vermelho abaixo de 30%.' };
}
function bolaParadaDe(j) {
  let x = null; try { x = csRegistro(j, r => r.cob != null); } catch (e) {}
  if (!x || x.cob == null) return null;
  const c = x.cob >= 80 ? 'v' : x.cob >= 65 ? 'a' : null;
  return { c, cob: x.cob, txt: 'Cobrador de bola parada: índice ' + x.cob + ' na liga' + (x.cob_esc != null ? ' — ' + x.cob_esc + ' escanteios e ' + x.cob_fal + ' faltas cobradas na temporada' : '') + '. ⚑ verde = índice 80 ou mais · amarelo = 65 a 79 (escanteios/90 e faltas/90 pesam 3; faltas diretas, no alvo %, xA/90 e cruzamento certo % pesam 1).' };
}
/* o painel do card: um retângulo na cor do farol com quatro quadrados — letra (físico), seta (técnico), minutagem, bola parada */
function painelCard(j, letraHtml, seloHtml) {
  let letra = null; try { letra = tipoLetra(j); if (letra === 'A' && tipoMais(j)) letra = 'A+'; } catch (e) {}
  let selo = 'n'; try { selo = seloClasse(j); } catch (e) {}
  const mi = minutagemDe(j), bp = bolaParadaDe(j);
  const c = farolDe(letra, selo, j.p, mi ? mi.c : null);
  const sinal = { v: '▲', a: '↔', r: '▼', n: '?' }[selo] || '?';
  const regra = FAROL_EXIGE[j.p] ? 'físico pesa: precisa de A ou A+ e ▲' : 'físico é piso: ▲ e não ser C';
  const tFarol = c ? 'Farol: ' + FAROL_NOME[c] + ' — letra ' + (letra || 'sem') + ', seta ' + sinal + (mi ? ', minutagem ' + Math.round(mi.pct * 100) + '%' : '') + '. Regra (' + regra + '). Verde = tudo ok · amarelo = falta uma coisa, falta dado ou minutagem baixa · vermelho = seta ▼ ou letra C.' : 'Farol: sem dado';
  const q = (cls, html, t) => '<span class="jq ' + cls + '" title="' + esc(t || '') + '">' + html + '</span>';
  return '<span class="jpainel' + (c ? ' farol-' + c : ' farol-n') + '" title="' + esc(tFarol) + '">' +
    q('jq-letra', letraHtml || '<i class="jq-vaz"></i>', '') +
    q('jq-seta', seloHtml || '<i class="jq-vaz"></i>', '') +
    q('jq-min' + (mi ? ' min-' + mi.c : ''), mi ? '<b>' + Math.round(mi.pct * 100) + '</b>' : '<i class="jq-vaz"></i>', mi ? mi.txt : 'Minutagem: sem histórico de minutos') +
    q('jq-bp' + (bp && bp.c ? ' bp-' + bp.c : ''), bp && bp.c ? '⚑' : '<i class="jq-vaz"></i>', bp ? bp.txt : 'Bola parada: sem índice de cobrador') +
    (typeof window.segTempoQuadrado === 'function' ? window.segTempoQuadrado(j) : '') +   /* 30/10: nota do 2º tempo (static/segundo_tempo.js) */
    '</span>';
}
function farolHtml(c, pos, letra, selo, comNome) {
  if (!c) return '';
  const sinal = { v: '▲', a: '↔', r: '▼', n: '?' }[selo] || '?';
  const regra = FAROL_EXIGE[pos] ? 'nesta posição o físico pesa: precisa de A ou A+ e ▲' : 'nesta posição o físico é só piso: precisa de ▲ e não ser C';
  const t = 'Farol: ' + FAROL_NOME[c] + ' — letra ' + (letra || 'sem') + ', seta ' + sinal + '. Regra: ' + regra + '. Verde = as duas ok · amarelo = falta uma (ou falta dado) · vermelho = seta ▼ ou letra C.';
  return '<span class="farol farol-' + c + (comNome ? '' : ' farol-barra') + '" title="' + esc(t) + '">' + (comNome ? '<b>' + FAROL_NOME[c] + '</b>' : '') + '</span>';
}
function farolDoJogador(j) {
  if (!j || j.p === 'GOL') return null;
  let letra = null; try { letra = tipoLetra(j); if (letra === 'A' && tipoMais(j)) letra = 'A+'; } catch (e) {}
  let selo = 'n'; try { selo = seloClasse(j); } catch (e) {}
  const mi = minutagemDe(j);
  const c = farolDe(letra, selo, j.p, mi ? mi.c : null);
  return c ? { c, letra, selo, html: farolHtml(c, j.p, letra, selo, false), htmlNome: farolHtml(c, j.p, letra, selo, true) } : null;
}
/* letra A/B/C + selo de subida (▲ ↔ ▼, static/subida.js): saem juntos em todo lugar que mostra a letra */
function tipoBadge(pk, obj) {
  let selo = '', farol = '';
  try { const js = comPosCampo(obj || (BASE.length ? fsJogadorPk(pk) : null)); if (js && typeof window.subidaSelo === 'function') selo = window.subidaSelo(js);
    if (js && window.VISAO_NOVA) { const f = farolDoJogador(js); if (f) farol = f.html; } } catch (e) {}
  /* o farol vem PRIMEIRO (18/10): é o veredito; a letra e a seta são o porquê */
  return farol + tipoBadgeLetra(pk, obj) + selo;
}
function tipoBadgeLetra(pk, obj) {
  if (!BASE.length || !window.CONSULTA) return '';
  const j = comPosCampo(obj || fsJogadorPk(pk)); if (!j || j.p === 'GOL') return '';
  const x = tipoResolvido(j); if (!x) return '';
  const D = window.CONSULTA, pos = j.p;   /* a posição é a do app (onde ele joga aqui), não a do estudo */
  const pref = (D.pref && D.pref[pos]) || [], cai = (D.cai && D.cai[pos]) || [];
  /* regra única do clube (06/10/2026): A = o tipo mais forte fisicamente do setor, B = o do meio, C = o de menor
     intensidade — vale em todas as posições (listas/PREFERENCIAS_CLUBE.csv), não é mais "o tipo de quem sobe" */
  const g0 = tipoLetra(j) || 'B', mais = tipoMais(j), g = mais ? 'A+' : g0;
  const posn = TIPO_POSN[pos] || pos;
  const doSetor = Object.keys(((D.cen || {})[TIPO_SET[pos]] || {}).tipos || {});
  const meio = doSetor.filter(tp => !pref.includes(tp) && !cai.includes(tp));
  const legenda = pos === 'MED'
    ? 'No médio: A = motor de volume (distância acima de +0,5 desvio); A+ (azul) = volume e explosão acima de +0,5; C = ' + (cai.join(' / ') || '—') + '; o resto é B. Revisão 11/10: o médio que sobe é o de volume.'
    : 'No ' + posn + ': A = ' + pref.join(' / ') + '; B = ' + (meio.join(' / ') || '—') + '; C = ' + (cai.join(' / ') || '—') + '. Regra do clube: A é o tipo mais forte fisicamente, C o de menor intensidade.' +
      ' Quem tem o tipo do C mas explosão acima de +0,25 desvio fica B (explosivo, pouco volume).' +
      ' A+ (azul) = A que também tem volume (explosão e distância acima de +0,5 desvio).';
  const t = 'Tipo físico deste jogador: ' + tipoNome(j) + ' → ' + g + '. ' + legenda + (x.calc ? ' Tipo calculado pelo físico do Portal (fora das listas do estudo).' : '');
  return '<span class="tipo-abc tipo-' + (mais ? 'Ap' : g) + '" title="' + esc(t) + '">' + g + '</span>';
}

/* ---------------- dados colados valem para TODO o sistema (12/10/2026) ----------------
   O que é colado num card ficava só naquele grupo (card.dados / estado.dadosJog). Agora vai também para um cadastro
   GERAL por jogador (DADOSJOG, chave = pk), gravado neste navegador e na nuvem (cenarios/_dadosjog), e todos os grupos,
   listas, buscas e abas leem dele. Ao abrir, os grupos salvos são varridos e o que já tinha sido colado entra no geral. */
const DJ_DOC = '_dadosjog', DJ_LOCAL = 'sc_dadosjog_v1';
let DADOSJOG = {};
function djLocalLer() { try { const o = JSON.parse(localStorage.getItem(DJ_LOCAL)); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
function djLocalGravar() { try { localStorage.setItem(DJ_LOCAL, JSON.stringify(DADOSJOG)); } catch (e) {} }
/* 20/10/2026 — físico e técnico são partes independentes: atualizar só um NÃO apaga o outro (caso do Japa). djCompletar
   mantém o registro principal e só preenche a parte que falta nele com a do outro. */
const DJ_PARTES = [['fis', 'fis_raw', 'fis_comp', 'fis_em'], ['tec', 'tec_raw', 'tec_em']];
function djCompletar(p, o) {
  if (!p) return o || null; if (!o || o === p) return p;
  let r = p;
  DJ_PARTES.forEach(ks => { if (p[ks[0]] == null && ks.some(k => p[k] != null) === false && ks.some(k => o[k] != null)) { if (r === p) r = Object.assign({}, p); ks.forEach(k => { if (o[k] != null) r[k] = o[k]; }); } });
  return r;
}
function djMaisNovo(a, b) { if (!a) return b; if (!b) return a; return String(b.em || '') >= String(a.em || '') ? djCompletar(b, a) : djCompletar(a, b); }
function djPor(pk) { return (pk && DADOSJOG[pk]) || null; }
/* 30/10/2026 — o cadastro geral passou do limite de entradas de índice do Firestore ("too many index entries for
   entity"): desde 27/10 a nuvem recusava a gravação e só aparecia um aviso no console. Agora vai como TEXTO (um campo
   string não gera uma entrada de índice por campo), em pedaços de até 900 mil caracteres: cenarios/_dadosjog guarda
   { v: 2, partes, atualizado } e cenarios/_dadosjog_1 … _n guardam { s }. A leitura ainda aceita o formato antigo ({ jog }). */
const DJ_PEDACO = 900000;
async function djNuvemGravar() {
  const s = JSON.stringify(DADOSJOG), partes = Math.max(1, Math.ceil(s.length / DJ_PEDACO)), agora = new Date().toISOString();
  for (let i = 0; i < partes; i++) await FB.db.collection(FB_COLECAO).doc(DJ_DOC + '_' + (i + 1)).set({ s: s.slice(i * DJ_PEDACO, (i + 1) * DJ_PEDACO), atualizado: agora });
  await FB.db.collection(FB_COLECAO).doc(DJ_DOC).set({ v: 2, partes, atualizado: agora, porEmail: FB.usuario.email || '' });
}
async function djNuvemLer() {
  const snap = await FB.db.collection(FB_COLECAO).doc(DJ_DOC).get(); if (!snap.exists) return null;
  const d = snap.data() || {};
  if (d.v === 2 && d.partes) {
    let s = '';
    for (let i = 0; i < d.partes; i++) { const p = await FB.db.collection(FB_COLECAO).doc(DJ_DOC + '_' + (i + 1)).get(); s += (p.exists && p.data().s) || ''; }
    try { return JSON.parse(s); } catch (e) { console.warn('dadosjog: pedaços incompletos na nuvem', e); return null; }
  }
  return d.jog || null;
}
async function djGravar() {
  djLocalGravar(); EQUIV_CACHE.clear();
  if (typeof FB !== 'undefined' && FB.pronto && FB.usuario && !FB.erro) {
    try { await djNuvemGravar(); }
    catch (e) { console.warn('dadosjog: nuvem indisponível', e); toast('Dados colados salvos só neste navegador (a nuvem recusou): ' + ((e && e.message) || e), 'ruim'); }
  }
}
function djGuardar(pk, d) { if (!pk) return;
  if (d) { const b = fsJogadorPk(pk); if (b) d._id = { n: b.n || '', nc: b.nc || '', id_: b.id_ != null ? b.id_ : null, p: b.p || '', nac: b.nac || '', t: b.t || '' }; DADOSJOG[pk] = d; } else delete DADOSJOG[pk]; djGravar(); try { coladosNaConsulta(); } catch (e) {} }
async function djCarregar(grupos) {
  let o = djLocalLer();
  if (typeof FB !== 'undefined' && FB.pronto && FB.usuario) {
    try { const n = await djNuvemLer(); if (n) Object.keys(n).forEach(k => { o[k] = djMaisNovo(o[k], n[k]); }); }
    catch (e) { console.warn('dadosjog: nuvem indisponível', e); }
  }
  DADOSJOG = o;
  /* varre os grupos (e o aberto): card com dados colados e dadosJog de cada grupo entram no geral */
  let novos = 0;
  const junta = (pk, d) => { if (!pk || !d || (!d.fis && !d.tec && !d.tec_raw)) return; const m = djMaisNovo(DADOSJOG[pk], d); if (m !== DADOSJOG[pk]) { DADOSJOG[pk] = m; novos++; } };
  (grupos || []).concat(estado ? [estado] : []).forEach(g => {
    Object.values((g && g.elenco) || {}).forEach(lista => (lista || []).forEach(c => { if (c && c.dados && c.pk && !String(c.jid || '').startsWith('m:')) junta(c.pk, c.dados); }));
    Object.entries((g && g.dadosJog) || {}).forEach(([pk, d]) => junta(pk, d));
  });
  if (novos) { await djGravar(); console.log('dadosjog: ' + novos + ' jogadores com dados colados reunidos dos grupos'); }
  EQUIV_CACHE.clear();
  coladosNaConsulta();
  await vmCarregar();
}
/* 16/10/2026 — o físico colado substitui o do ESTUDO também: o registro da Consulta (window.CONSULTA, que alimenta as
   abas Consulta de jogador, Tipo físico, listas e similares) passa a ter o físico e o tipo do colado. O original fica
   em x._estudo para voltar se o colado for apagado. */
function coladosNaConsulta() {
  dadosMudaram();
  const D = window.CONSULTA; if (!D || !BASE.length) return;
  D.jogadores.forEach(x => { if (x._estudo) { Object.assign(x, x._estudo); delete x._estudo; } });
  const pks = new Set(Object.keys(DADOSJOG || {}));
  try {   /* 30/10: e todos os outros cadastros do MESMO jogador (outro clube, outra liga, manual) */
    const I = djIndice(), ix = equivIndice();
    I.fontes.forEach(f => f.id.ns.forEach(n => (ix.get(n.split(' ')[0]) || []).forEach(e => { const k = primaryKey(e.x); if (!pks.has(k) && djMesmo(djIdent(k, null), f.id)) pks.add(k); })));
  } catch (e) { console.warn('mesmo jogador → consulta', e); }
  pks.forEach(pk => {
    try {
      const d = dadosColados(pk, null); if (!d || !d.fis || typeof d.fis.psv !== 'number') return;
      const b = fsJogadorPk(pk); if (!b || b.p === 'GOL') return;
      const x = csRegistro(Object.assign({}, b, { _dados: null })); if (!x || x._estudo) return;
      const j = dadosDoCard({ pk, dados: d }, b); if (!j) return;
      const r = tipoResolvido(j); if (!r || !r.tipo) return;
      const pref = (D.pref && D.pref[x.p]) || [];
      x._estudo = { tipo: x.tipo, tpref: x.tpref, psv: x.psv, spr: x.spr, hi: x.hi, expl: x.expl };
      Object.assign(x, { tipo: r.tipo, tpref: tipoLetra(j) === 'A' || pref.includes(r.tipo) && !explosivoSemVolume(j, r),
        psv: d.fis.psv, spr: d.fis.spr_n != null ? d.fis.spr_n : x.spr, hi: d.fis.hi_n != null ? d.fis.hi_n : x.hi, expl: d.fis.expl != null ? d.fis.expl : x.expl });
    } catch (e) { console.warn('colado → consulta', pk, e); }
  });
}
/* cadastro sem dado nenhum (card manual vazio, duplicata) → o cadastro do MESMO jogador que tem os dados:
   mesmo nome (ou um contido no outro: "Fernandinho" × "Fernandinho Conceição") e mesmo clube, ou mesmo nome com
   idade a ±1 e mesmo setor (o manual "André Luiz · Viettel" × o "André Luiz · Londrina" da base). Só quando há UM candidato. */
const EQUIV_CACHE = new Map();
let EQUIV_IDX = null;
function equivIndice() {   /* 1ª palavra do nome (normalizado) → registros da BASE; refeito quando a BASE muda */
  if (EQUIV_IDX && EQUIV_IDX.base === BASE && EQUIV_IDX.n === BASE.length) return EQUIV_IDX.m;
  const m = new Map();
  BASE.forEach(x => { const ns = [x.n, x.nc].filter(Boolean).map(tipoNorm), e = { x, ns };
    new Set(ns.map(t => t.split(' ')[0]).filter(Boolean)).forEach(w => { let l = m.get(w); if (!l) m.set(w, l = []); l.push(e); }); });
  EQUIV_IDX = { base: BASE, n: BASE.length, m };
  return m;
}
function temDados(j) { return !!j && (!!(j.dados && (j.dados.fis || j.dados.tec)) || typeof j.psv === 'number' || !!j.rk_ok || !!djPor(primaryKey(j))); }
function registroEquivalente(j) {
  if (!j || temDados(j) || !BASE.length) return null;
  const k = primaryKey(j); if (EQUIV_CACHE.has(k)) return EQUIV_CACHE.get(k);
  const nomes = [j.n, j.nc].filter(Boolean).map(tipoNorm);
  const mesmoNome = x => { const xs = [x.n, x.nc].filter(Boolean).map(tipoNorm); return nomes.some(a => xs.some(b => a === b || b.startsWith(a + ' ') || a.startsWith(b + ' '))); };
  /* 18/10 — o goleiro Pedro Rocha (Juventude) virava o Pedro centroavante do Flamengo: "Pedro" casava com "Pedro Rocha" pelo
     começo do nome e o goleiro não tinha conferência de posição. Agora: posição SEMPRE compatível (goleiro só com goleiro; os
     outros, mesma posição ou mesmo setor); nome parcial só vale com o clube conferindo; sem o clube, o nome tem de ser IGUAL. */
  const posOk = x => x.p === j.p || (j.p !== 'GOL' && x.p !== 'GOL' && TIPO_SET[j.p] && TIPO_SET[j.p] === TIPO_SET[x.p]);
  const igual = x => [x.n, x.nc].filter(Boolean).map(tipoNorm).some(b => nomes.includes(b));
  /* 22/10 (Henrique: "o app está demorando muito nas consultas"): varria a BASE inteira (~20 mil, com tipoNorm de cada nome)
     a cada jogador sem dado — 14 ms por jogador, 4,6 s no filtro de seta da busca. Agora só os de mesma 1ª palavra do nome
     (mesmoNome exige isso: igual, ou um nome começando pelo outro + espaço). Mesmo resultado. */
  /* (os nomes normalizados ficam no índice; temDados por último, é o teste mais caro) */
  const ix = equivIndice(), vistos = new Set(), c = [];
  nomes.forEach(a0 => (ix.get(a0.split(' ')[0]) || []).forEach(e => {
    const x = e.x; if (vistos.has(x)) return; vistos.add(x);
    if (x === j || !posOk(x)) return;
    if (!e.ns.some(b => nomes.some(a => a === b || b.startsWith(a + ' ') || a.startsWith(b + ' ')))) return;
    if (temDados(x)) c.push(x);
  }));
  let r = c.filter(x => clubeParecido(x.t, j.t));
  /* 02/11 (Henrique): sem o clube parecido, só vale nome RARO na base (até 3 cadastros) — o "João Victor · Atlético-GO"
     (cadastro velho, passou lá em 2020) herdava o João Victor do CSKA; o João Pedro do Londrina, o do Chelsea */
  if (r.length !== 1) r = c.filter(x => igual(x) && j.id_ != null && x.id_ != null && Math.abs(x.id_ - j.id_) <= 1 && (!j.nac || !x.nac || x.nac === j.nac) && nomesNaBase(tipoNorm(x.n)) <= 3);
  const out = r.length === 1 ? r[0] : null;
  EQUIV_CACHE.set(k, out); return out;
}
/* o registro que o sistema usa para medir o jogador: ele mesmo, ou o equivalente com dados (marcado em _eqDe) */
function registroComDados(j) {
  const e = registroEquivalente(j);
  return e ? Object.assign({}, e, { p: j.p || e.p, _eqDe: primaryKey(j), _eqId: j.id, _eqNome: e.t + ' · ' + e.l }) : j;
}
/* dados colados à mão: no card, no grupo aberto, no cadastro geral (DADOSJOG) ou no registro manual — e, se este
   cadastro está vazio, os do cadastro equivalente do mesmo jogador */
/* até 14/10/2026 o físico colado gravava o "TOP 5 PSV-99" do SkillCorner no campo vmax3 (que na base é o "Top 3 Peak
   Velocity") — a ficha mostrava 30,9 como "vel. máx. top 3" quando o pico era 33,5. Os colados antigos são acertados
   na leitura: o valor vai para psv5 e o vmax3 fica vazio até o físico ser colado de novo. */
function dadosCorrigir(d) {
  if (d && d.fis && d.fis.vmax3 != null && !d.fis._v3) { if (d.fis.psv5 == null) d.fis.psv5 = d.fis.vmax3; delete d.fis.vmax3; }
  if (d && d.fis) d.fis._v3 = 1;
  if (d && d.fis && d.fis_raw) {   /* 19/10: completa do CSV guardado o que o mapa antigo não lia */
    const guarda = mdFisRaw, cab = Object.keys(d.fis_raw), m = mdMapear(cab, cab.map(c => d.fis_raw[c]), MD_FIS) || {}; mdFisRaw = guarda;
    ['hsr_n', 'acel_m', 'desa_m', 'cod', 'run'].forEach(k => { if (d.fis[k] == null && m[k] != null) d.fis[k] = m[k]; });
  }
  return d;
}
function dadosColados(pk, card) { return dadosCorrigir(dadosColados0(pk, card)); }
/* 30/10/2026 — físico (e técnico) achado numa lista vale para o MESMO jogador em todas as listas e na busca (Henrique: "toda
   vez que eu achar os dados físicos de um jogador em alguma lista, ele tem que sensibilizar o material todo... quando pesquisar
   também"). Antes o colado valia só para a mesma chave (nome - clube - liga) e, nas outras chaves, só quando o cadastro estava
   vazio: o jogador que aparece com outro clube ou outra liga (Transfermarkt, temporada anterior, cadastro manual) ficava com o
   número antigo. Agora vale o colado MAIS NOVO de qualquer cadastro do mesmo jogador. Mesmo jogador = nome igual, idade a ±1,
   mesma nacionalidade e posição compatível (goleiro só com goleiro; zagueiro nunca com atacante); nome de uma palavra só
   (Max, Robinho) ou cadastro sem idade exige também o clube parecido; sem clube parecido, o nome tem de ser raro na base. */
let DJ_ID = null;
const DJ_GRUPO = { Zaga: 'D', Lateral: 'L', Volante: 'M', Meia: 'M', Extremo: 'A', Atacante: 'A' };
const djNac = s => { const t = tipoNorm(s); return t === 'brasil' ? 'brazil' : t; };
function djIdent(pk, d) {
  const b = pk && BASE.length ? fsJogadorPk(pk) : null, i = (d && d._id) || {}, ps = String(pk || '').split(' - ');
  const ns = [...new Set([b && b.n, b && b.nc, i.n, i.nc, b ? null : ps[0]].filter(Boolean).map(tipoNorm))].filter(Boolean);
  return { pk, ns, id_: b && b.id_ != null ? b.id_ : (i.id_ != null ? i.id_ : null), p: (b && b.p) || i.p || '', nac: (b && b.nac) || i.nac || '', t: (b && b.t) || i.t || ps[1] || '' };
}
function djPosOk(a, b) {
  if (!a || !b || a === b) return true;
  if (a === 'GOL' || b === 'GOL') return false;
  const ga = DJ_GRUPO[TIPO_SET[a]], gb = DJ_GRUPO[TIPO_SET[b]];
  return !((ga === 'D' && gb === 'A') || (ga === 'A' && gb === 'D'));
}
function djMesmo(a, b) {
  const comum = a.ns.filter(x => b.ns.includes(x)); if (!comum.length) return false;
  if (!djPosOk(a.p, b.p)) return false;
  if (a.nac && b.nac && djNac(a.nac) !== djNac(b.nac)) return false;
  const clube = clubeParecido(a.t, b.t);
  if (a.id_ != null && b.id_ != null) { if (Math.abs(a.id_ - b.id_) > 1) return false; }
  else if (!clube) return false;
  if (!clube && comum.every(x => !x.includes(' '))) return false;
  /* 02/11: sem o clube parecido, só vale nome RARO na base (até 3 cadastros com esse nome) — "João Pedro" do Brusque
     virava o João Pedro do Chelsea (mesma idade, brasileiro, mesma linha). O mesmo jogador aparece em 2–3 cadastros. */
  if (!clube && !comum.some(x => x.includes(' ') && typeof nomesNaBase === 'function' && nomesNaBase(x) <= 3)) return false;
  return true;
}
function djIndice() {   /* refeito quando os dados colados ou a base mudam */
  const ver = (window.DADOS_VER || 0) + '|' + BASE.length + '|' + Object.keys(DADOSJOG || {}).length;
  if (DJ_ID && DJ_ID.ver === ver) return DJ_ID;
  const m = new Map(), fontes = [];
  const add = (pk, d) => {
    if (!pk || !d || !(d.fis || d.tec || d.tec_raw)) return;
    const id = djIdent(pk, d); if (!id.ns.length) return;
    const f = { id, d }; fontes.push(f);
    new Set(id.ns.map(x => x.split(' ')[0])).forEach(w => { let l = m.get(w); if (!l) m.set(w, l = []); l.push(f); });
  };
  Object.keys(DADOSJOG || {}).forEach(pk => add(pk, DADOSJOG[pk]));
  (typeof MANUAIS !== 'undefined' ? MANUAIS : []).forEach(x => { if (x && x.dados) { try { add(primaryKey(manualRegistro(x)), x.dados); } catch (e) {} } });
  DJ_ID = { ver, m, fontes, cache: new Map() };
  return DJ_ID;
}
function djMesmoJogador(pk) {
  if (!pk) return null;
  const I = djIndice(); if (I.cache.has(pk)) return I.cache.get(pk);
  const alvo = djIdent(pk, null), vistos = new Set(); let r = null;
  alvo.ns.forEach(n => (I.m.get(n.split(' ')[0]) || []).forEach(f => {
    if (vistos.has(f) || f.id.pk === pk) return; vistos.add(f);
    if (!djMesmo(alvo, f.id)) return;
    if (!r || String(f.d.em || '') > String(r.d.em || '')) r = f;
  }));
  const out = r ? Object.assign({}, r.d, { _de: r.id.pk }) : null;
  I.cache.set(pk, out); return out;
}
function dadosColados0(pk, card) {
  const r = dadosColados00(pk, card);
  let m = null; try { m = djMesmoJogador(pk); } catch (e) { console.warn('mesmo jogador', pk, e); }
  if (!m) return r;
  if (!r) return m;
  return String(m.em || '') > String(r.em || '') ? djCompletar(m, r) : djCompletar(r, m);
}
function dadosColados00(pk, card) {
  const r = djCompletar(djCompletar((card && card.dados) || null, (pk && estado && estado.dadosJog && estado.dadosJog[pk]) || null), djPor(pk));
  if (r) return r;
  /* colado no card do campograma: a ficha e a busca chegam aqui só com o pk — sem isto a
     ficha aberta do card ignorava o que acabou de ser colado (01/10, L. Morales) */
  if (pk && estado && estado.elenco) {
    for (const cod in estado.elenco) { const c = (estado.elenco[cod] || []).find(x => x && x.pk === pk && x.dados); if (c) return c.dados; }
  }
  const b = pk && BASE.length ? fsJogadorPk(pk) : null;   /* jogador cadastrado à mão: os dados vivem no registro */
  if (b && b.dados) return b.dados;
  const e = b ? registroEquivalente(b) : null;
  if (e) { const pe = primaryKey(e); return (estado && estado.dadosJog && estado.dadosJog[pe]) || djPor(pe) || e.dados || null; }
  return null;
}
/* ---------------- jogadores cadastrados à mão: base geral, para todos os grupos ----------------
   Quem entra por "Jogador fora da base" vira um registro da base (id 'm:…', liga 'Manual'), com o físico e o
   técnico colados; fica em Firestore (cenarios/_manuais) quando há login, e neste navegador sempre — e por isso
   aparece na busca de qualquer grupo, com raio, letra e sinais. */
const MAN_DOC = '_manuais', MAN_LOCAL = 'sc_manuais_v1';
let MANUAIS = [];
function manuaisLocalLer() { try { const l = JSON.parse(localStorage.getItem(MAN_LOCAL)); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
function manuaisLocalGravar() { try { localStorage.setItem(MAN_LOCAL, JSON.stringify(MANUAIS)); } catch (e) {} }
function manualRegistro(m) {
  /* o registro que entra na BASE (mesmos campos que a busca e a ficha usam) */
  const r = { id: 'm:' + m.uid, n: m.nome, nc: m.nome, t: m.clube || 'sem clube', l: 'Manual', p: m.p || 'CA', pw: '', id_: m.idade || null, ct: m.contrato || '', nac: m.nac || 'Brazil',
              min: (m.dados && m.dados.fis && m.dados.fis.min) || null, ov: null, rk_ok: false, manual: 1, muid: m.uid, dados: m.dados || null };
  dadosCorrigir(m.dados);
  if (m.dados && m.dados.fis) Object.keys(m.dados.fis).forEach(k => { if (m.dados.fis[k] != null && k !== '_v3') r[k] = m.dados.fis[k]; });
  if (m.dados && m.dados.liga) r.l = ligaApp(m.dados.liga);   /* a liga de referência escolhida vira a liga do registro (nome do app: Brasil B…) */
  return r;
}
function manuaisAplicar() {
  BASE = BASE.filter(x => !x.manual).concat(MANUAIS.map(manualRegistro));
  FS_PK_TUDO = null; if (typeof EQUIV_CACHE !== 'undefined') EQUIV_CACHE.clear();
  dadosMudaram();
}
async function manuaisCarregar() {
  let lista = manuaisLocalLer();
  if (FB.pronto && FB.usuario) {
    try { const snap = await FB.db.collection(FB_COLECAO).doc(MAN_DOC).get(); if (snap.exists && Array.isArray(snap.data().lista)) lista = snap.data().lista; }
    catch (e) { console.warn('manuais: nuvem indisponível', e); }
  }
  MANUAIS = lista; manuaisLocalGravar();
  let grupos = [];
  try { grupos = (typeof cenTodos === 'function' ? await cenTodos() : []).concat(cenLocalLer()); } catch (e) {}
  try { await djCarregar(grupos); } catch (e) { console.warn('dadosjog', e); }
  try { await indCarregar(grupos); } catch (e) { console.warn('indicados', e); }
  if (BASE.length) { manuaisAplicar(); await manuaisVarrerGrupos(); manuaisSincronizarElenco(); render(); }
}
/* varre TODOS os grupos salvos (nuvem e navegador): todo card criado à mão em qualquer grupo entra no cadastro geral */
async function manuaisVarrerGrupos() {
  let grupos = [];
  try { grupos = typeof cenTodos === 'function' ? await cenTodos() : []; } catch (e) { grupos = []; }
  try { grupos = grupos.concat(cenLocalLer()); } catch (e) {}
  let novos = 0;
  grupos.forEach(g => Object.entries((g && g.elenco) || {}).forEach(([cod, lista]) => (lista || []).forEach(c => {
    if (!c || !c.manual || !c.nome) return;
    if (manualPorCard(c)) { const m = manualPorCard(c); if (c.dados && !m.dados) { m.dados = c.dados; novos++; } return; }
    MANUAIS.push({ uid: c.muid || c.uid, nome: c.nome, clube: c.clube, p: cod, idade: c.idade, contrato: c.contrato, nac: c.nac, dados: c.dados || null, em: new Date().toISOString().slice(0, 10) });
    novos++;
  })));
  if (novos) { await manuaisGravar(); console.log('manuais: ' + novos + ' cadastrados a partir dos grupos'); }
}
async function manuaisGravar() {
  manuaisLocalGravar();
  if (FB.pronto && FB.usuario && !FB.erro) {
    try { await FB.db.collection(FB_COLECAO).doc(MAN_DOC).set({ lista: JSON.parse(JSON.stringify(MANUAIS)), atualizado: new Date().toISOString(), porEmail: FB.usuario.email || '' }); }
    catch (e) { toast('Jogador manual salvo só neste navegador: ' + ((e && e.message) || e), 'ruim'); }
  }
  manuaisAplicar();
}
function manualPorCard(card) {
  return MANUAIS.find(m => m.uid === card.muid || (card.jid == null && tipoNorm(m.nome) === tipoNorm(card.nome) && tipoNorm(m.clube) === tipoNorm(card.clube))) || null;
}
async function manuaisRegistrar(card, cod) {
  /* card criado à mão → registro na base geral (uma vez); o card passa a apontar para ele */
  let m = manualPorCard(card);
  if (!m) { m = { uid: card.uid, nome: card.nome, clube: card.clube, p: cod || card.posOrig, idade: card.idade, contrato: card.contrato, nac: card.nac, dados: card.dados || null, em: new Date().toISOString().slice(0, 10) }; MANUAIS.push(m); }
  else { Object.assign(m, { nome: card.nome, clube: card.clube, idade: card.idade, contrato: card.contrato, nac: card.nac }); if (card.dados) m.dados = card.dados; }
  card.muid = m.uid; card.jid = 'm:' + m.uid;
  await manuaisGravar();
  card.pk = primaryKey(manualRegistro(m));
  return m;
}
function manuaisSincronizarElenco() {
  /* cards manuais de grupos antigos (sem registro) entram na base geral */
  let novos = 0;
  POSICOES.forEach(p => (estado.elenco[p.c] || []).forEach(c => { if (c.manual && !manualPorCard(c)) { MANUAIS.push({ uid: c.uid, nome: c.nome, clube: c.clube, p: p.c, idade: c.idade, contrato: c.contrato, nac: c.nac, dados: c.dados || null, em: new Date().toISOString().slice(0, 10) }); novos++; }
    const m = c.manual ? manualPorCard(c) : null; if (m) { c.muid = m.uid; c.jid = 'm:' + m.uid; c.pk = primaryKey(manualRegistro(m)); } }));
  if (novos) manuaisGravar();
}
/* posição em que o jogador está no campograma (a coluna do card), quando é outra que não a do cadastro */
function posNoCampograma(pk, jid) {
  if ((!pk && jid == null) || !estado || !estado.elenco) return null;
  /* card antigo pode não ter pk: vale também o id da base (jid) */
  for (const cod in estado.elenco) { if ((estado.elenco[cod] || []).some(x => x && ((pk && x.pk === pk) || (jid != null && x.jid === jid)))) return cod; }
  return null;
}
/* posição de comparação = a do campograma (12/10/2026, regra do Henrique): quem está no mapa numa posição diferente
   da do cadastro é comparado em TUDO (ficha técnica, físico, letra, selo, quadro de subida) como a posição do mapa */
function comPosCampo(j) {
  if (!j || j._posBase || !j.p || j.p === 'GOL') return j;
  const pc = posNoCampograma(j._eqDe || primaryKey(j), j._eqDe ? j._eqId : j.id);
  return (pc && pc !== 'GOL' && pc !== j.p) ? Object.assign({}, j, { p: pc, _posBase: j.p }) : j;
}
/* 27/10 (Henrique: filtro "A+" trazia Léo Naldi e Robinho, que aparecem B e A): a letra da linha vinha deste objeto
   (equivalente de outro clube, dados colados, físico do estudo e a posição do campograma) e o filtro usava só o registro
   da base. Agora os dois usam o mesmo objeto. */
function objDoRaio(pk, card, objBase) {
  if (!(card && card.dados) && BASE.length) { const b0 = objBase || fsJogadorPk(pk); const eq = b0 && registroEquivalente(b0); if (eq) { objBase = registroComDados(b0); pk = primaryKey(eq); } }
  const d = dadosColados(pk, card);
  let obj = d ? dadosDoCard(card || { pk, dados: d }, objBase) : (objBase || null);
  if (!d && BASE.length) { const b = obj || fsJogadorPk(pk); const e = comFisicoDoEstudo(b); if (e && e !== b) obj = e; }
  return { obj, pk };
}
function raioIcone(pk, card, objBase, posCampo) {
  /* `card` = o jogador do elenco (estado.elenco); `objBase` = o próprio registro da base (a busca passa a linha).
     Quando há dados colados à mão (no card ou em estado.dadosJog[pk]), o objeto montado por dadosDoCard
     substitui o da base no raio, na letra e nos sinais */
  const od = objDoRaio(pk, card, objBase); pk = od.pk;
  let obj = od.obj;
  /* trocou de posição no campograma: raio, letra A/B/C e selo de subida são refeitos pela régua da posição NOVA
     (o tipo físico é recalculado pelo centróide do setor novo; o selo usa os indicadores principais dela) */
  if (posCampo && posCampo !== 'GOL' && BASE.length) {
    const b = obj || fsJogadorPk(pk);
    if (b && b.p && b.p !== 'GOL' && b.p !== posCampo) obj = Object.assign({}, b, { p: posCampo, _posBase: b.p });
  }
  /* 18/10/2026 — na visão nova o card ganha o PAINEL: retângulo na cor do farol com letra, seta, minutagem e bola parada
     (o raio ⚡ e os selos de bola aérea saem — ficam na ficha) */
  if (window.VISAO_NOVA) {
    try {
      const j = obj || (BASE.length ? fsJogadorPk(pk) : null);
      if (!j) return '';
      const js = comPosCampo(j);
      let selo = ''; try { if (typeof window.subidaSelo === 'function') selo = window.subidaSelo(js); } catch (e) {}
      return painelCard(js, tipoBadgeLetra(pk, obj), selo);
    } catch (e) { console.warn('painelCard', e); return ''; }
  }
  const r = raioIconeBase(pk, obj);
  try { const j = obj || (BASE.length ? fsJogadorPk(pk) : null); return r + tipoBadge(pk, obj) + (j ? aereoBadge(j) + aereoDefBadge(j) + cobradorBadge(j) : ''); } catch (e) { console.warn('tipoBadge', e); return r; }
}
/* ---------------- físico e técnico colados à mão (card.dados) ----------------
   card.dados = { liga, fis: {psv, spr_n, hi_n, expl, dist, obr, obr_area, sc_n, min}, tec: {aer_won, aer_n, aer_g90, aer_g, alt,
   cor90, fk90, dfk90, dfk_on, xa90, cross_pct}, em: 'aaaa-mm-dd' }. O físico entra no objeto do jogador (raio, tipo); o técnico vira
   índice do jogo aéreo e do cobrador contra os quantis da liga (CONSULTA.q). */
function dadosDoCard(card, objBase) {
  const base = objBase || (card.pk && fsJogadorPk(card.pk)) || null;
  const o = Object.assign({}, base || { n: card.nome, t: card.clube || '', l: card.liga || (card.dados && card.dados.liga) || 'Série B', p: card.posOrig || card.pos || '', nac: card.nac || '' });
  if (!o.p && card.posOrig) o.p = card.posOrig;
  const d = dadosCorrigir(card.dados) || dadosColados(card.pk, null) || {};
  if (d.fis) { Object.keys(d.fis).forEach(k => { if (d.fis[k] != null) o[k] = d.fis[k]; }); o.fis_src = null; }
  if (d.liga) o.l = d.liga;
  o._card = card; o._dados = d;
  return o;
}
function pctQ(liga, ind, v) {
  /* percentil de v contra os quantis (0..100) da liga em CONSULTA.q; null se a liga/indicador não existe */
  const Q = window.CONSULTA && window.CONSULTA.q; const q = Q && (Q[liga] || Q['Série B']) && (Q[liga] || Q['Série B'])[ind];
  if (!q || v == null || !isFinite(v)) return null;
  let n = 0; for (const x of q) { if (x < v) n++; else break; }
  return Math.min(100, n);
}
function indicesManuais(card, dd) {
  /* os mesmos campos do registro da Consulta (aer, aer_dp, cob…), calculados do técnico colado */
  const d = dd || (card && card.dados), t = d && d.tec; if (!t) return null;
  const liga = d.liga || card.liga || 'Série B';
  const FIN = [['Head goals per 90', t.aer_g90, 3], ['Head goals', t.aer_g, 2], ['Aerial duels won, %', t.aer_won, 2], ['Aerial duels per 90', t.aer_n, 2], ['Height', t.alt, 1]];
  const COB = [['Corners per 90', t.cor90, 3], ['Free kicks per 90', t.fk90, 3], ['Direct free kicks per 90', t.dfk90, 1], ['Direct free kicks on target, %', t.dfk_on, 1], ['xA per 90', t.xa90, 1], ['Accurate crosses, %', t.cross_pct, 1]];
  const idx = lst => { let sw = 0, sv = 0, n = 0; lst.forEach(([ind, v, w]) => { const p = pctQ(liga, ind, v); if (p != null) { sv += p * w; sw += w; n++; } }); return n >= 2 ? Math.round(sv / sw) : null; };
  const aer = (t.aer_n != null && t.aer_n >= 2.5) ? idx(FIN) : null;
  const aer_dp = (t.aer_n != null && t.aer_n >= 2.5) ? pctQ(liga, 'won25', t.aer_won) : null;
  return { aer, aer_dp, aer_won: t.aer_won != null ? Math.round(t.aer_won) : null, aer_n: t.aer_n, aer_g: t.aer_g, cob: idx(COB), cob_esc: t.cor90 != null && t.min ? Math.round(t.cor90 * t.min / 90) : null, cob_fal: t.fk90 != null && t.min ? Math.round(t.fk90 * t.min / 90) : null, manual: true };
}
function raioIconeBase(pk, obj) {
  if (FICHA && BASE.length) return raioIconeV2(pk, obj);
  if (obj) return '';
  const o = raioMapa().get(pk);
  if (!o) return '';
  const rp = RAIO.refs[o.pos] || {};
  const g = rp.sobe || rp.brasil || rp.mundo || {};
  const ref = rp.sobe
    ? 'média de ' + (g.n || '?') + ' jogadores da posição nos times que SUBIRAM da Série B (1º–4º, 2022–2025)'
    : 'média de ' + (g.n || '?') + ' referências' + (rp.brasil ? ' do Brasil' : ' do mundo') +
      (g.nomes ? ': ' + g.nomes.join(', ') : '');
  const sinal = o.z > 0 ? '+' : '';
  const curto = o.n < RAIO.params.dom_min_npp;
  let t = 'Físico ' + RAIO_ROT[o.c] + ' à referência da posição (' + ref + ')' +
          ' — Δz méd ' + sinal + o.z.toFixed(2) +
          ' · mediana ' + (o.med > 0 ? '+' : '') + o.med.toFixed(2) +
          ' · ganha em ' + o.w + ' de ' + o.na + ' eixos';
  if (o.dom) t += ' · verde por DOMINÂNCIA (maioria dos eixos com margem)';
  if (o.domneg) t += ' · vermelho por DOMINÂNCIA NEGATIVA';
  if (curto) t += ' · AMOSTRA CURTA: só ' + o.n + ' jogos rastreados';
  if (RAIO_PCTL[o.pos] != null) {
    t += ' — a referência está no percentil ' + RAIO_PCTL[o.pos] + ' da posição' +
         (RAIO_PCTL[o.pos] >= 75 ? ': barra alta, verde é raro aqui'
          : RAIO_PCTL[o.pos] <= 35 ? ': barra baixa, verde é comum aqui' : '');
  }
  return '<span class="raio raio-' + o.c + (curto ? ' raio-curto' : '') + '" title="' + esc(t) +
    '"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h6l-1 8 9-12h-6z"/></svg></span>';
}

/* ---------------- premissas ----------------
   Ficam no servidor (dados/premissas.json, via /api/premissas) e nao no navegador:
   sao o combinado do trabalho, nao preferencia de tela — precisam sobreviver a troca
   de maquina e acompanhar o projeto. */
let PREMISSAS = [];

/* Na versao publicada (GitHub Pages) nao ha servidor: grupos e premissas passam a
   viver no navegador de quem abre. Cada visitante tem os seus. */
const ESTATICO = !!window.__estatico;
const CHAVE_PREM_LOCAL = 'sc2027_premissas';

async function prLer() {
  if (ESTATICO) {
    try {
      const guardadas = JSON.parse(localStorage.getItem(CHAVE_PREM_LOCAL));
      if (Array.isArray(guardadas) && guardadas.length) return guardadas;
    } catch (e) {}
  }
  try {
    const r = await fetch(ESTATICO ? 'dados/premissas.json' : 'api/premissas');
    return await r.json();
  } catch (e) { return []; }
}

function prEstado(txt, apagarEm) {
  const el = $('#anEstado');
  if (!el) return;
  el.textContent = txt;
  if (apagarEm) setTimeout(() => { if (el.textContent === txt) el.textContent = ''; }, apagarEm);
}
async function prGravar() {
  if (ESTATICO) {
    try { localStorage.setItem(CHAVE_PREM_LOCAL, JSON.stringify(PREMISSAS)); } catch (e) {}
    prEstado('guardado neste navegador', 2500);
    return;
  }
  prEstado('gravando…');
  try {
    const r = await fetch('api/premissas', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(PREMISSAS),
    });
    if (!r.ok) throw new Error(r.status);
    prEstado('gravado', 2000);
  } catch (e) {
    prEstado('falhou ao gravar');
    toast('Não consegui gravar as premissas', 'ruim');
  }
}

function prEditar(id) {
  const p = PREMISSAS.find(x => x.id === id);
  if (!p) return;
  const titulo = prompt('Título da premissa:', p.titulo);
  if (titulo === null) return;
  const texto = prompt('O que isso quer dizer na prática:', p.texto);
  if (texto === null) return;
  Object.assign(p, { titulo: titulo.trim(), texto: texto.trim() });
  anPremissasRender(); prGravar();
}

/* As premissas da MONTAGEM ficam no topo da Analise do elenco: e la que se decide onde
   gastar, e a decisao tem de estar ao lado do norte que a orienta. Havia tambem uma aba
   Premissas listando TODOS os grupos (montagem, orcamento, elenco, dados); ela saiu, por
   pedido — os grupos tecnicos continuam gravados em dados/premissas.json e valendo, so
   nao tem mais tela. */
const GRUPO_MONTAGEM = 'Montagem do elenco';

function anPremissasRender() {
  const alvo = $('#anPrLista');
  if (!alvo) return;
  const itens = PREMISSAS.filter(p => p.grupo === GRUPO_MONTAGEM);
  alvo.innerHTML = itens.length ? itens.map((p, i) =>
    '<article class="an-pr-item" data-id="' + esc(p.id) + '">' +
      '<span class="an-pr-n">' + (i + 1) + '</span>' +
      '<div><b>' + esc(p.titulo) + '</b><p>' + esc(p.texto) + '</p></div>' +
      '<button class="an-pr-ed" title="Editar">✎</button>' +
      '<button class="an-pr-x" title="Tirar esta premissa">×</button>' +
    '</article>').join('')
    : '<div class="dica">Nenhuma premissa de montagem ainda — use o ＋ acrescentar.</div>';

  $$('#anPrLista .an-pr-ed').forEach(b => {
    b.onclick = () => prEditar(b.closest('.an-pr-item').dataset.id);
  });
  $$('#anPrLista .an-pr-x').forEach(b => {
    b.onclick = () => {
      const id = b.closest('.an-pr-item').dataset.id;
      const p = PREMISSAS.find(x => x.id === id);
      if (!p || !confirm('Tirar a premissa "' + p.titulo + '"?')) return;
      PREMISSAS = PREMISSAS.filter(x => x.id !== id);
      anPremissasRender(); prGravar();
    };
  });
}

async function anPremissasCarregar() {
  if (!PREMISSAS.length) PREMISSAS = await prLer();
  anPremissasRender();
}

function anNovaPremissa() {
  const titulo = prompt('Premissa da montagem (ex.: "Time físico"):');
  if (!titulo || !titulo.trim()) return;
  const texto = prompt('O que isso quer dizer na prática:') || '';
  PREMISSAS.unshift({ id: 'u' + Date.now(), grupo: GRUPO_MONTAGEM,
                      titulo: titulo.trim(), texto: texto.trim(), fonte: 'usuario' });
  anPremissasRender();
  prGravar();
  toast('Premissa acrescentada');
}

function irParaAba(nome) {
  $$('.aba').forEach(b => b.classList.toggle('on', b.dataset.aba === nome));
  $('#pgCampo').classList.toggle('oculta', nome !== 'campo');
  $('#pgContrato').classList.toggle('oculta', nome !== 'contrato');
  $('#pgFisico').classList.toggle('oculta', nome !== 'fisico');
  $('#pgAnalise').classList.toggle('oculta', nome !== 'analise');
  $('#pgFinanceiro').classList.toggle('oculta', nome !== 'financeiro');
  $('#pgEmpresarios').classList.toggle('oculta', nome !== 'empresarios');
  $('#pgIndicados').classList.toggle('oculta', nome !== 'indicados');
  $('#pgSerieB').classList.toggle('oculta', nome !== 'serieb');
  $('#pgProto').classList.toggle('oculta', nome !== 'prototipo');
  if (nome === 'campo') requestAnimationFrame(ajustarCampo);
  if (nome === 'contrato') fcRender();
  if (nome === 'fisico') fsRender();
  if (nome === 'analise') anPremissasCarregar();
  if (nome === 'financeiro') finRender();
  if (nome === 'empresarios') empRender();
  if (nome === 'indicados') indRender();
  if (nome === 'serieb') sbRender();
  if (nome === 'prototipo') ptRender();
}

/* ---------------- impressao / PDF ---------------- */
function montarImpressao() {
  const hoje = new Date().toLocaleDateString('pt-BR');
  const jg = todosJogadores();
  const tot = totalGeral(), disp = dispSalarios(), ct = custoTotal();
  const nEstr = jg.filter(j => j.estrangeiro).length;

  $('#impTitulo').textContent = 'Santa Cruz · Montagem de Elenco — ' + estado.nome;
  $('#impSub').textContent = jg.length + ' atletas · ' + nEstr + ' estrangeiro' +
    (nEstr === 1 ? '' : 's') + ' · ' + POSICOES.reduce((a, p) => a + metaPos(p.c), 0) +
    ' vagas · gerado em ' + hoje;

  $('#impOrc').innerHTML =
    '<div>massa salarial<b>' + brl(tot) + '</b></div>' +
    '<div>custo do elenco<b>' + brl(custoElenco()) + '</b></div>' +
    '<div>comissão técnica<b>' + brl(estado.comissao) + '</b></div>' +
    '<div' + (ct > estado.teto ? ' class="estouro"' : '') + '>custo total (máx. ' +
      brl(estado.teto) + ')<b>' + brl(ct) + '</b></div>';

  /* escala o campograma para caber na folha A4 deitada (margem de 8mm) */
  const campo = $('#campo'), area = $('.campo-area');
  if (campo && area) {
    const LARG_FOLHA = 1050, ALT_UTIL = 640;   /* px uteis descontando cabecalho */
    const w = campo.offsetWidth || 1, h = campo.offsetHeight || 1;
    const k = Math.min(1, LARG_FOLHA / w, ALT_UTIL / h);
    campo.style.setProperty('--k-print', k.toFixed(4));
    area.style.setProperty('--h-print', Math.ceil(h * k));
  }

  let html = '<h2>Elenco por posição</h2><table class="imp"><thead><tr>' +
    '<th>Posição</th><th>Jogador</th><th>Clube</th><th>Liga</th>' +
    '<th class="num">Idade</th><th class="num">Overall</th><th>Contrato</th>' +
    '<th>Nacionalidade</th><th>Status</th>' +
    '<th class="num">Salário</th><th class="num">Custo c/ encargos</th>' +
    '</tr></thead><tbody>';

  POSICOES.forEach(p => {
    const lista = estado.elenco[p.c] || [];
    if (!lista.length) return;
    html += '<tr class="grupo"><td colspan="9">' + p.sig + ' · ' + esc(p.nome) +
      ' (' + lista.length + ')</td><td class="num">' + brl(totalPos(p.c)) +
      '</td><td class="num">' + brl(totalPos(p.c) * (estado.fator || 1)) + '</td></tr>';
    lista.forEach(j => {
      html += '<tr>' +
        '<td>' + p.sig + '</td>' +
        '<td>' + (j.titular ? '★ ' : '') + esc(j.nome) + '</td>' +
        '<td>' + esc(j.clube || '') + '</td>' +
        '<td>' + esc(j.liga || '') + '</td>' +
        '<td class="num">' + (j.idade || '') + '</td>' +
        '<td class="num">' + (j.ov || '') + '</td>' +
        '<td>' + esc(j.contrato || '') + '</td>' +
        '<td>' + esc(j.estrangeiro ? (j.nac || 'estrangeiro') : 'Brasil') + '</td>' +
        '<td>' + STATUS_ROT[j.status || 'alvo'] + '</td>' +
        '<td class="num">' + brl(j.salario) + '</td>' +
        '<td class="num">' + brl((j.salario || 0) * (estado.fator || 1)) + '</td>' +
      '</tr>';
    });
  });

  html += '<tr class="total"><td colspan="9">TOTAL · ' + jg.length + ' atletas' +
    ' · sobra de ' + brl(disp - tot) + ' na massa salarial</td>' +
    '<td class="num">' + brl(tot) + '</td>' +
    '<td class="num">' + brl(custoElenco()) + '</td></tr>';
  html += '</tbody></table>';
  $('#impTabela').innerHTML = html;
}

/* 04/11/2026 (Henrique: "quero o campograma do PDF exatamente igual ao da tela, com o campo verde e os cards do jeito
   que estão"): o campograma vai para o PDF como FOTO da tela (modern-screenshot, 2x), no tema que está aberto —
   gramado verde, cards com as cores de nível, selos e salários iguais. A tabela do elenco continua depois, em texto. */
async function fotoCampograma() {
  const campo = $('#campo');
  if (!campo || !window.modernScreenshot) return null;
  const w = campo.scrollWidth || campo.offsetWidth, h = campo.scrollHeight || campo.offsetHeight;
  return window.modernScreenshot.domToPng(campo, {
    scale: 2, width: w, height: h, style: { transform: 'none', margin: '0' },
    filter: n => !(n.classList && (n.classList.contains('pos-add') || n.classList.contains('add-mini'))),
    fetch: { requestInit: { mode: 'cors', cache: 'force-cache' }, placeholderImage: '' }, timeout: 20000,
  });
}
async function gerarPdf() {
  montarImpressao();
  let img = $('#impCampoImg');
  if (!img) { img = document.createElement('img'); img.id = 'impCampoImg'; img.alt = 'Campograma'; const imp = $('#impressao'); imp.insertBefore(img, imp.firstChild); }
  try { toast('Preparando o PDF do campograma…'); } catch (e) {}
  let ok = false;
  try { const url = await fotoCampograma(); if (url) { img.src = url; await img.decode(); ok = true; } } catch (e) { console.warn('pdf: foto do campograma', e); }
  document.body.classList.toggle('pdf-foto', ok);
  setTimeout(() => {
    window.print();
    setTimeout(() => document.body.classList.remove('pdf-foto'), 500);
  }, 80);
}

/* ---------------- ligacoes de tela ---------------- */
function montarChips() {
  $('#chipsLiga').innerHTML = GRUPOS_LIGA_ROTULOS.map(d =>
    '<button class="chip' + (d.c === filtroGrupo ? ' on' : '') + '" data-g="' + d.c + '">' + d.r + '</button>').join('');
  $$('#chipsLiga .chip').forEach(b => {
    b.onclick = () => {
      filtroGrupo = b.dataset.g;
      $$('#chipsLiga .chip').forEach(x => x.classList.toggle('on', x.dataset.g === filtroGrupo));
      renderTabela();
    };
  });
}

function focarSalarioPendente() {
  if (!posAtual) return;
  const card = document.querySelector('.pos[data-pos="' + posAtual + '"]');
  if (!card) return;
  const alvo = Array.from(card.querySelectorAll('.jog-sal input')).find(i => paraNumero(i.value) === 0);
  if (alvo) { alvo.focus({ preventScroll: true }); alvo.select(); }
}

function debounce(fn, ms) {
  let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}

function ligar() {
  $('#fPos').innerHTML = '<option value="">Todas as posições</option>' +
    POSICOES.map(p => '<option value="' + p.c + '">' + p.sig + ' · ' + p.nome + '</option>').join('');

  ['#fTexto','#fIdadeMin','#fIdadeMax','#fOvMin','#fMinMin','#fContrato'].forEach(s => {
    $(s).oninput = debounce(renderTabela, 180);
  });
  $('#fPos').onchange = renderTabela;
  $('#fNacao').innerHTML = NACAO_MODOS.map(m =>
    '<option value="' + m.v + '">' + esc(m.r) + '</option>').join('');
  $('#fNacao').onchange = renderTabela;
  ['#fTipo', '#fAereo', '#fCobrador', '#fSelo'].forEach(s => { if ($(s)) $(s).onchange = renderTabela; });
  /* o selo precisa do arquivo de indicadores da posição: quando ele chega, a lista filtrada por selo é refeita */
  window.addEventListener('subida-kpis', () => { if ((($('#fSelo') || {}).value || '') && typeof renderTabela === 'function') renderTabela(); });
  $('#fLiga').onchange = () => {
    /* liga específica manda: os atalhos de grupo ficam apagados */
    $$('#chipsLiga .chip').forEach(x => x.classList.toggle('apagado', !!$('#fLiga').value));
    renderTabela();
  };
  $('#fLimpar').onclick = () => {
    ['#fTexto','#fIdadeMin','#fIdadeMax','#fOvMin','#fMinMin','#fContrato'].forEach(s => { $(s).value = ''; });
    $('#fNacao').value = '';
    ['#fTipo', '#fAereo', '#fCobrador', '#fSelo'].forEach(s => { if ($(s)) $(s).value = ''; });
    $('#fLiga').value = '';
    $('#fPos').value = posAtual || '';
    renderTabela();
  };

  $$('[data-fechar]').forEach(b => {
    b.onclick = () => { b.closest('.modal').classList.remove('aberto'); focarSalarioPendente(); };
  });
  $$('.modal').forEach(m => {
    m.onclick = e => { if (e.target === m) m.classList.remove('aberto'); };
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const tinha = $$('.modal.aberto').length;
      $$('.modal').forEach(m => m.classList.remove('aberto'));
      if (tinha) focarSalarioPendente();
    }
    if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); salvarCenario(); }
  });

  const campoOrc = (sel, chave, decimal) => {
    $(sel).oninput = () => {
      if (chave === 'comissao' && estado.ct && estado.ct.detalhar) return;
      estado[chave] = decimal ? paraDecimal($(sel).value) : paraNumero($(sel).value);
      if (chave === 'fator') aplicarCT();
      renderOrc(); renderPainel(); salvarLocal();
    };
    $(sel).onblur = () => {
      $(sel).value = chave === 'fator' ? fmtFator(estado.fator)
                   : decimal ? String(estado[chave]).replace('.', ',') : milhar(estado[chave]);
      render();
    };
  };
  campoOrc('#inTeto', 'teto', false);
  campoOrc('#inComissao', 'comissao', false);
  /* 18/10/2026 — o "Disponível p/ salários" do cabecalho vira editavel: clique, digite, Enter. Ele e'
     uma conta ((teto − comissao) ÷ fator), entao o que muda por baixo e' o custo total maximo (teto),
     calculado para o disponivel ficar no valor digitado. Esc desiste. */
  const kDisp = $('#kDisp');
  if (kDisp) {
    kDisp.title = 'clique para editar o disponível (o custo total máximo acompanha)';
    kDisp.style.cursor = 'pointer';
    kDisp.onclick = () => {
      if (kDisp.querySelector('input')) return;
      const atual = dispSalarios();
      kDisp.innerHTML = '<input class="kpi-edit" inputmode="numeric" value="' + esc(milhar(atual)) + '" aria-label="Disponível para salários">';
      const inp = kDisp.querySelector('input'); inp.focus(); inp.select();
      const fecha = () => { renderOrc(); };
      const grava = () => {
        const v = paraNumero(inp.value);
        if (isFinite(v) && v >= 0) {
          estado.teto = Math.round(v * (estado.fator || 1) + (estado.comissao || 0));
          /* 19/10: o valor digitado passa a valer — grava no grupo (nuvem) na hora e vira o padrão dos grupos novos */
          try { localStorage.setItem('sc_dispPadrao', String(v)); } catch (e) {}
          salvarLocal(); render();
          if (estado.id && typeof gravarCenario === 'function') gravarCenario();
          toast('Disponível para salários: ' + brl(dispSalarios()) + ' (custo total máximo ' + brl(estado.teto) + ')');
        } else fecha();
      };
      inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); inp.onblur = null; grava(); } if (e.key === 'Escape') { inp.onblur = null; fecha(); } };
      inp.onblur = grava;
    };
  }
  campoOrc('#inFator', 'fator', true);
  campoOrc('#inEuro', 'cotacaoEuro', true);

  $('#btDetalharCT').onclick = abrirCT;
  $('#ctDetalhar').onchange = () => {
    estado.ct.detalhar = $('#ctDetalhar').checked;
    aplicarCT(); salvarLocal(); renderCT(); renderOrc(); renderPainel();
    $('#inComissao').readOnly = estado.ct.detalhar;
    $('#inComissao').classList.toggle('travado', estado.ct.detalhar);
  };
  $('#ctEncargos').onchange = () => {
    estado.ct.encargos = $('#ctEncargos').checked;
    aplicarCT(); salvarLocal(); renderCT(); renderOrc(); renderPainel();
  };
  $('#ctAdd').onclick = () => {
    ctItens().push({ uid: uid(), cargo: 'Novo cargo', salario: 0 });
    aplicarCT(); salvarLocal(); renderCT();
  };

  $('#btOrient').onclick = () => {
    estado.orientacao = estado.orientacao === 'vertical' ? 'horizontal' : 'vertical';
    sincronizarBotoes(); salvarLocal(); renderCampo();
  };
  $('#btDenso').onclick = () => {
    estado.denso = !estado.denso;
    sincronizarBotoes(); salvarLocal(); renderCampo();
  };
  $$('.aba').forEach(b => { b.onclick = () => irParaAba(b.dataset.aba); });
  $('#anNova').onclick = anNovaPremissa;
  finLigar();

  const menu = (btId, menuId) => {
    const bt = $(btId), mn = $(menuId);
    bt.onclick = e => {
      e.stopPropagation();
      const abrir = !mn.classList.contains('aberto');
      $$('.menu').forEach(m => m.classList.remove('aberto'));
      mn.classList.toggle('aberto', abrir);
    };
    mn.onclick = () => setTimeout(() => mn.classList.remove('aberto'), 0);
  };
  menu('#btMenuGrupo', '#menuGrupo');
  menu('#btMenuExp', '#menuExp');
  menu('#btMenuVis', '#menuVis');
  /* o menu Visual fica aberto para trocar várias opções seguidas */
  $('#menuVis').onclick = e => e.stopPropagation();
  document.addEventListener('click', () => $$('.menu').forEach(m => m.classList.remove('aberto')));

  /* Análise do elenco: as duas listas de jogadores (Maiores salários e Estrangeiros)
     abrem a mesma grade de posições das outras abas. Aqui o jogador JA esta no elenco,
     entao a acao e MOVER, nao levar. Delegado no `#pgAnalise` porque os dois blocos se
     redesenham a cada render — handler preso ao elemento morreria no primeiro redesenho.
     `render()` no fim para as listas (e o campograma) refletirem a troca. */
  $('#pgAnalise').addEventListener('click', e => {
    const el = e.target.closest('.jog-mv');
    if (!el) return;
    menuMover(e, el.dataset.pos, el.dataset.uid, el, render);
  });

  $('#btOrcamento').onclick = () => { renderOrc(); $('#modalOrc').classList.add('aberto'); };

  /* nome do grupo: edita no proprio cabecalho */
  const campoNome = $('#marcaSub');
  campoNome.onfocus = () => campoNome.select();
  const gravarNome = async () => {
    const n = campoNome.value.trim();
    if (!n) { campoNome.value = estado.nome; return; }
    if (n === estado.nome) return;
    estado.nome = n;
    salvarLocal();
    if (estado.id) { await salvarCenario(); }        /* já salvo: renomeia lá também */
    else { renderOrc(); toast('Nome do grupo: ' + n); }
  };
  campoNome.onblur = gravarNome;
  campoNome.onkeydown = e => {
    if (e.key === 'Enter') { e.preventDefault(); campoNome.blur(); }
    else if (e.key === 'Escape') { campoNome.value = estado.nome; campoNome.blur(); }
  };

  const trocarTema = () => {
    estado.tema = estado.tema === 'claro' ? 'escuro' : 'claro';
    aplicarTema(); salvarLocal();
  };
  $('#btTema').onclick = trocarTema;
  $('#btTemaTopo').onclick = trocarTema;

  const bq = $('#empBusca');
  if (bq) bq.oninput = () => { empFiltro = bq.value; empRender(); };
  const bf = $('#empSoFalta');
  if (bf) bf.onclick = () => {
    empSoFalta = !empSoFalta;
    bf.classList.toggle('on', empSoFalta);
    empRender();
  };
  const bn = $('#empNovo');
  if (bn) bn.onclick = () => {
    empExtras().unshift({ uid: uid(), nome: '', clube: '', idade: '', contrato: '', pos: 'CA' });
    salvarLocal(); empRender();
    /* foco no nome do que acabou de nascer: a linha vazia sem foco parece que nao criou */
    const p = $('#empCorpo .emp-nome-ed');
    if (p) { p.focus(); p.scrollIntoView({ block: 'center' }); }
  };
  const bc = $('#empCsv');
  if (bc) bc.onclick = empCsv;

  const ib = $('#indBusca');
  if (ib) ib.oninput = () => { indBusca = ib.value; indRender(); };
  const ia = $('#indFiltroAval');
  if (ia) ia.onchange = () => { indFiltroAval = ia.value; indRender(); };
  const ipo = $('#indFiltroPos'); if (ipo) ipo.onchange = () => { indFiltroPos = ipo.value; indRender(); };
  const imn = $('#indIdMin'), imx = $('#indIdMax');
  if (imn) imn.oninput = () => { indIdMin = imn.value.trim(); indRender(); };
  if (imx) imx.oninput = () => { indIdMax = imx.value.trim(); indRender(); };
  const iN = $('#indNovo'); if (iN) iN.onclick = indNovo;
  const iC = $('#indCsv');  if (iC) iC.onclick = indCsv;
  const iW = $('#indWhats'); if (iW) iW.onclick = indImportar;

  $('#btAjustar').onclick = () => {
    escalaProxima();
    sincronizarBotoes(); salvarLocal(); ajustarCampo();
  };
  $('#btSalvar').onclick = () => salvarCenario(false);
  const bSC = $('#btSalvarComo');
  if (bSC) bSC.onclick = () => salvarCenario(true);
  $('#btExcel').onclick = exportarExcel;
  $('#btPng').onclick = exportarPng;
  $('#btPdf').onclick = gerarPdf;
  window.onbeforeprint = montarImpressao;
  $('#selCenario').onchange = e => abrirCenario(e.target.value);
  $('#btComparar').onclick = abrirComparativo;
  $('#fiBase').onchange = () => { delete $('#fiBase').dataset.auto; renderFicha(); };
  $('#fiFechar').onclick = fecharFicha;

  $('#btNovo').onclick = () => {
    if (todosJogadores().length && !confirm('Começar um grupo novo em branco? O grupo atual continua salvo se você já clicou em Salvar.')) return;
    const nome = prompt('Nome do novo grupo de opções', 'Grupo ' + new Date().toLocaleDateString('pt-BR'));
    if (nome === null) return;
    estado = novoEstado();
    estado.nome = nome || 'Sem nome';
    salvarLocal(); render(); sincronizarBotoes(); listarCenarios();
    $('#selCenario').value = '';
  };
  $('#btDuplicar').onclick = async () => {
    const n = prompt('Nome do novo grupo (cópia deste)', estado.nome + ' (variação)');
    if (n === null) return;
    estado.id = null;
    estado.nome = n || estado.nome + ' (variação)';
    await gravarCenario();
  };
  $('#btRenomear').onclick = () => {
    const c = $('#marcaSub');
    c.focus(); c.select();
    toast('Digite o novo nome e tecle Enter');
  };
  $('#btExcluir').onclick = async () => {
    if (!estado.id) { toast('Este grupo ainda não foi salvo', 'ruim'); return; }
    if (ESTATICO && FB.usuario) {
      /* Aviso diferente de proposito: excluir um grupo compartilhado tira ele de TODO
         MUNDO, nao so da tela de quem clicou. A pergunta tem que dizer isso antes, nao
         depois. So chega aqui o que esta mesmo na nuvem — um grupo local, mesmo com a
         pessoa logada, cai no fluxo de baixo. */
      const naNuvem = (await cenNuvemLer()).some(c => c.id === estado.id);
      if (naNuvem) {
        if (!confirm('Excluir "' + estado.nome + '" para TODOS?\n\nEste grupo é compartilhado: ' +
                     'ele some para todo mundo que abre o site. Não dá para desfazer.')) return;
        if (!await cenNuvemApagar(estado.id)) return;
        estado.id = null; salvarLocal(); listarCenarios();
        toast('Grupo excluído para todos');
        return;
      }
    }
    if (!confirm('Excluir o grupo "' + estado.nome + '"? Não dá para desfazer.')) return;
    if (ESTATICO) {
      const antes = cenLocalLer();
      const depois = antes.filter(c => c.id !== estado.id);
      const eraPublicado = (await cenPublicados()).some(c => c.id === estado.id);
      cenLocalGravar(depois);
      estado.id = null; salvarLocal(); listarCenarios();
      toast(antes.length === depois.length && eraPublicado
        ? 'Esse grupo é publicado: não dá para excluí-lo, só a sua cópia — e você não tinha uma'
        : eraPublicado ? 'Sua cópia foi excluída; o publicado continua na lista' : 'Grupo excluído deste navegador');
      return;
    }
    await fetch('api/cenario/' + estado.id, { method: 'DELETE' });
    estado.id = null; salvarLocal(); listarCenarios();
    toast('Grupo excluído');
  };

  $('#btManual').onclick = () => abrirManual(null);
  ligarDados();
  $('#btManualOk').onclick = () => {
    const nome = $('#mnNome').value.trim();
    if (!nome) { toast('Informe o nome', 'ruim'); return; }
    const ex = $('#mnEstrangeiro').checked;
    const mes = $('#mnContrato').value;                 // 'aaaa-mm' -> ultimo dia util do mes
    const campos = {
      nome, clube: $('#mnClube').value.trim() || 'sem clube',
      idade: parseInt($('#mnIdade').value) || null,
      contrato: mes ? mes + '-28' : '',
      salario: paraNumero($('#mnSalario').value),
      nac: ex ? ($('#mnPais').value.trim() || '') : 'Brazil', estrangeiro: ex,
    };
    if (manualEditando) {
      /* tem de ser o objeto do estado. `todosJogadores()` devolve copias com a posicao
         anexada — mexer nelas nao muda nada e o card volta igual. */
      let j = null;
      POSICOES.forEach(p => (estado.elenco[p.c] || []).forEach(x => {
        if (x.uid === manualEditando) j = x;
      }));
      if (j) { Object.assign(j, campos); if (j.manual) manuaisRegistrar(j, null); }
      $('#modalManual').classList.remove('aberto');
      manualEditando = null;
      salvarLocal(); render();
      toast(nome + ' atualizado', 'bom');
      return;
    }
    const lista = estado.elenco[posAtual];
    const novoCard = Object.assign({
      uid: uid(), jid: null, manual: 1, liga: '', ov: null, posOrig: posAtual,
      psp: '', status: 'alvo', titular: lista.length === 0,
    }, campos);
    lista.push(novoCard);
    manuaisRegistrar(novoCard, posAtual).then(() => { salvarLocal(); render(); });
    $('#modalManual').classList.remove('aberto');
    salvarLocal(); render();
    toast(nome + ' adicionado em ' + sig(posAtual), 'bom');
  };
}

/* ---------------- copiar o jogador para outro campograma já gravado ----------------
   Abre o grupo de destino (nuvem ou navegador), põe uma cópia do card na posição escolhida e grava
   aquele grupo — o grupo aberto na tela não muda. Publicados (modelos) não recebem cópia. */
async function abrirClonar(cod, j) {
  let grupos = [];
  try { grupos = (await cenTodos()).filter(g => g.origem !== 'publicado' && g.id !== estado.id); } catch (e) {}
  if (!grupos.length) { toast('Não há outro grupo gravado' + (FB.usuario ? '' : ' — entre com o Google para ver os compartilhados'), 'ruim'); return; }
  let m = document.getElementById('modalClonar');
  if (!m) { m = document.createElement('div'); m.id = 'modalClonar'; m.className = 'modal'; document.body.appendChild(m); }
  m.innerHTML = '<div class="modal-cx" style="width:min(460px,100%)"><div class="modal-topo"><h2>Copiar ' + esc(j.nome) + ' para…</h2><button class="fechar" data-fc>×</button></div>' +
    '<div class="filtros" style="flex-direction:column;align-items:stretch;gap:10px;border:none">' +
    '<label style="flex-direction:column;align-items:stretch;gap:3px">Campograma (grupo gravado)<select id="clGrupo">' +
      grupos.map(g => '<option value="' + esc(g.id) + '">' + esc(g.nome) + ' · ' + (g.atletas || 0) + ' atl.' + (g.origem === 'navegador' ? ' · só neste navegador' : '') + '</option>').join('') + '</select></label>' +
    '<label style="flex-direction:column;align-items:stretch;gap:3px">Posição<select id="clPos">' +
      POSICOES.map(p => '<option value="' + p.c + '"' + (p.c === cod ? ' selected' : '') + '>' + p.sig + ' · ' + esc(p.nome) + '</option>').join('') + '</select></label>' +
    '<p class="fraco" style="margin:0">Vai com o status, o salário, os dados colados e as anotações do card. O grupo aberto na tela não muda.</p></div>' +
    '<div class="modal-pe"><div class="dir" style="margin-left:auto;display:flex;gap:8px"><button class="bt" data-fc>Cancelar</button><button class="bt primario" id="clOk">Copiar</button></div></div></div>';
  m.classList.add('aberto');
  m.querySelectorAll('[data-fc]').forEach(b => b.onclick = () => m.classList.remove('aberto'));
  m.onclick = e => { if (e.target === m) m.classList.remove('aberto'); };
  $('#clOk').onclick = async () => {
    const g = grupos.find(x => x.id === $('#clGrupo').value), pos = $('#clPos').value;
    if (!g) return;
    const alvo = JSON.parse(JSON.stringify(g)); delete alvo.origem;
    alvo.elenco = alvo.elenco || {}; POSICOES.forEach(p => { alvo.elenco[p.c] = alvo.elenco[p.c] || []; });
    const mesmo = x => (j.pk && x.pk === j.pk) || (tipoNorm(x.nome) === tipoNorm(j.nome) && tipoNorm(x.clube) === tipoNorm(j.clube));
    const onde = POSICOES.find(p => alvo.elenco[p.c].some(mesmo));
    if (onde && !confirm(j.nome + ' já está em "' + alvo.nome + '" (' + onde.sig + '). Copiar mesmo assim?')) return;
    const copia = JSON.parse(JSON.stringify(j)); copia.uid = uid(); copia.titular = alvo.elenco[pos].length === 0;
    alvo.elenco[pos].push(copia);
    alvo.baseNuvem = g.atualizado || ''; alvo.atualizado = new Date().toISOString();
    alvo.atletas = POSICOES.reduce((a, p) => a + alvo.elenco[p.c].length, 0);
    let ok = false;
    if (g.origem === 'nuvem') ok = await cenNuvemGravar(alvo);
    else { const lista = cenLocalLer().filter(c => c.id !== alvo.id); lista.unshift(alvo); ok = cenLocalGravar(lista); }
    if (!ok) return;
    m.classList.remove('aberto');
    await listarCenarios();
    toast(j.nome + ' copiado para "' + alvo.nome + '" (' + sig(pos) + ')', 'bom');
  };
}

/* ---------------- modal "Físico e técnico" (dados colados à mão) ---------------- */
let dadosEditando = null;   /* { cod, uid } */
const MD_FIS = { psv: ['PSV-99'], spr_n: ['Sprint Count P90'], hi_n: ['HI Count P90'], expl: ['Explosive Acceleration to Sprint Count P90'], dist: ['Distance P90'],
                 vmax3: ['TOP 3 Peak Velocity', 'Top 3 Peak Velocity'], vmax: ['Peak Velocity'], psv5: ['TOP 5 PSV-99'], mmin: ['M/min P90'], hi: ['HI Distance P90'], hsr: ['HSR Distance P90'], spr_km: ['Sprint Distance P90'],
                 acel: ['High Acceleration Count P90'], desa: ['High Deceleration Count P90'],
                 /* 19/10: faltavam na leitura do CSV do SkillCorner (Camilo) */ hsr_n: ['HSR Count P90'], acel_m: ['Medium Acceleration Count P90'], desa_m: ['Medium Deceleration Count P90'], cod: ['Change of Direction Count P90'], run: ['Running Distance P90'],
                 min: ['Minutes'], sc_n: ['Count Performances (Physical Check passed)', 'Count Performances'] };
const MD_TEC = { aer_won: ['Aerial duels won, %', 'Duelos aéreos ganhos, %'], aer_n: ['Aerial duels per 90', 'Duelos aéreos/90'], aer_g90: ['Head goals per 90', 'Golos de cabeça/90', 'Gols de cabeça/90'],
                 aer_g: ['Head goals', 'Golos de cabeça', 'Gols de cabeça'], alt: ['Height', 'Altura'], cor90: ['Corners per 90', 'Cantos/90', 'Escanteios/90'], fk90: ['Free kicks per 90', 'Livres/90', 'Faltas cobradas/90'],
                 dfk90: ['Direct free kicks per 90', 'Livres directos/90', 'Faltas diretas/90'], dfk_on: ['Direct free kicks on target, %', 'Pontapés livres directos à baliza, %', 'Faltas diretas no alvo, %'],
                 xa90: ['xA per 90', 'Assistências esperadas/90'], cross_pct: ['Accurate crosses, %', 'Cruzamentos certos, %'], min: ['Minutes played', 'Minutos jogados'] };
const MD_ROT = { hsr_n: 'corridas HSR', acel_m: 'acel. médias', desa_m: 'desac. médias', cod: 'mud. direção', run: 'dist. corrida', vmax3: 'pico top 3', vmax: 'pico', psv5: 'PSV-99 top 5', mmin: 'm/min', hi: 'dist. alta int.', hsr: 'dist. 15–20', spr_km: 'dist. sprint', acel: 'acel. fortes', desa: 'desac. fortes', psv: 'PSV-99', spr_n: 'sprints/90', hi_n: 'alta int./90', expl: 'arrancadas/90', dist: 'distância/90', min: 'min', sc_n: 'jogos', obr: 'corridas s/ bola', obr_area: 'p/ área',
                 aer_won: 'aéreos ganhos %', aer_n: 'aéreos/90', aer_g90: 'gols cabeça/90', aer_g: 'gols cabeça', alt: 'altura', cor90: 'escanteios/90', fk90: 'faltas/90', dfk90: 'diretas/90', dfk_on: 'diretas no alvo %', xa90: 'xA/90', cross_pct: 'cruz. certos %' };
let mdFis = null, mdTec = null;
function mdNum(v) { if (v == null) return null; const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; }
function mdLinhas(texto, sep) {
  /* CSV simples com aspas: devolve [[cabeçalho...], [linha...], ...] */
  const out = []; let campo = '', linha = [], q = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (q) { if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; } else if (c === '"') q = false; else campo += c; }
    else if (c === '"') q = true;
    else if (c === sep) { linha.push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && texto[i + 1] === '\n') i++; linha.push(campo); if (linha.some(x => x !== '')) out.push(linha); linha = []; campo = ''; }
    else campo += c;
  }
  linha.push(campo); if (linha.some(x => x !== '')) out.push(linha);
  return out;
}
function mdSep(texto) { const l = texto.split(/\r?\n/)[0] || ''; return (l.match(/;/g) || []).length >= (l.match(/,/g) || []).length ? ';' : ','; }
let mdTecRaw = null, mdFisRaw = null;
function mdBruto(cab, linha) {
  /* todas as colunas numéricas do export (nome original → valor): a ficha usa para os indicadores do ranking */
  const o = {}; cab.forEach((c, i) => { const v = mdNum(linha[i]); if (v != null && c) o[String(c).trim()] = v; }); return o;
}
function mdMapear(cab, linha, MAPA) {
  if (MAPA === MD_TEC) mdTecRaw = mdBruto(cab, linha);
  if (MAPA === MD_FIS) mdFisRaw = mdBruto(cab, linha);   /* 19/10: a linha inteira fica guardada — coluna nova no mapa passa a valer sem colar de novo */
  /* coluna repetida no export (o Wyscout traz "Duelos aérios/90" duas vezes, a 2ª é a do goleiro e vem vazia): fica a que tem número */
  const idx = {}; cab.forEach((c, i) => { const k = tipoNorm(c); if (idx[k] == null || mdNum(linha[idx[k]]) == null) idx[k] = i; });
  const o = {}; let n = 0;
  Object.entries(MAPA).forEach(([k, nomes]) => { for (const nm of nomes) { const i = idx[tipoNorm(nm)]; if (i != null) { const v = mdNum(linha[i]); if (v != null) { o[k] = v; n++; } break; } } });
  return n ? o : null;
}
function mdEscolherLinha(linhas, nome) {
  /* várias linhas: a do jogador (nome parecido), senão a primeira com números */
  if (linhas.length <= 1) return linhas[0] || null;
  const alvo = tipoNorm(nome || '');
  const achada = alvo ? linhas.find(l => l.some(c => tipoNorm(c) === alvo || (alvo.length > 6 && tipoNorm(c).includes(alvo)))) : null;
  return achada || linhas[0];
}
function mdPrevia(o, MAPA, el, rot) {
  if (!o) { el.innerHTML = '<span style="color:#e57373">não reconheci as colunas — confira o cabeçalho</span>'; return; }
  el.innerHTML = rot + ': ' + Object.keys(MAPA).filter(k => o[k] != null).map(k => '<b>' + esc(MD_ROT[k] || k) + '</b> ' + o[k]).join(' · ');
}
function mdLerFis(texto) {
  const L = mdLinhas(texto.trim(), mdSep(texto)); if (L.length < 2) return null;
  const linha = mdEscolherLinha(L.slice(1), $('#mdTitulo').dataset.nome);
  return mdMapear(L[0], linha, MD_FIS);
}
function mdLerTec(texto) {
  const L = mdLinhas(texto.trim(), mdSep(texto)); if (L.length < 2) return null;
  return mdMapear(L[0], mdEscolherLinha(L.slice(1), $('#mdTitulo').dataset.nome), MD_TEC);
}
async function mdXlsx(arq) {
  /* SheetJS carregado só quando alguém envia um .xlsx */
  if (!window.XLSX) await new Promise((ok, erro) => { const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; sc.onload = ok; sc.onerror = erro; document.head.appendChild(sc); });
  const buf = await arq.arrayBuffer(); const wb = XLSX.read(buf, { type: 'array' }); const ws = wb.Sheets[wb.SheetNames[0]];
  const A = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '' }).filter(l => l.some(x => x !== ''));
  if (A.length < 2) return null;
  return mdMapear(A[0].map(String), mdEscolherLinha(A.slice(1), $('#mdTitulo').dataset.nome).map(x => x == null ? '' : String(x)), MD_TEC);
}
function cardPor(cod, uid) { return (estado.elenco[cod] || []).find(x => x.uid === uid) || null; }
function alvoDados() {
  /* o objeto que recebe os dados: o card do elenco, ou um "card virtual" do jogador da base (estado.dadosJog[pk]) */
  if (!dadosEditando) return null;
  if (dadosEditando.uid) return cardPor(dadosEditando.cod, dadosEditando.uid);
  const b = fsJogadorPk(dadosEditando.pk); if (!b) return null;
  estado.dadosJog = estado.dadosJog || {};
  return { nome: b.n, clube: b.t, liga: b.l, pk: dadosEditando.pk, posOrig: b.p, get dados() { return estado.dadosJog[dadosEditando.pk]; }, set dados(v) { if (v) estado.dadosJog[dadosEditando.pk] = v; else delete estado.dadosJog[dadosEditando.pk]; } };
}
function abrirDadosBase(j) {
  /* da ficha: qualquer jogador da base, esteja ou não no elenco (se está, usa o card) */
  const pk = primaryKey(j); let achado = null;
  POSICOES.forEach(p => (estado.elenco[p.c] || []).forEach(x => { if (x.pk === pk) achado = { cod: p.c, uid: x.uid }; }));
  if (achado) return abrirDados(achado.cod, achado.uid);
  dadosEditando = { pk }; abrirDados();
}
function abrirDados(cod, uid) {
  if (cod) dadosEditando = { cod, uid };
  const j = alvoDados(); if (!j) return;
  mdFis = null; mdTec = null; mdTecRaw = null; mdFisRaw = null;
  const t = $('#mdTitulo'); t.textContent = 'Físico e técnico · ' + j.nome; t.dataset.nome = j.nome;
  if (window.buscaAutoReset) buscaAutoReset(j);   /* 24/10: busca automática Wyscout + SkillCorner (static/busca_auto.js) */
  const Q = (window.CONSULTA && window.CONSULTA.q) || {};
  const ligas = Object.keys(Q).sort((a, b) => a === 'Série B' ? -1 : b === 'Série B' ? 1 : a.localeCompare(b));
  const atual = (j.dados && j.dados.liga) || j.liga || 'Série B';
  $('#mdLiga').innerHTML = ligas.map(l => '<option value="' + esc(l) + '"' + (l === atual ? ' selected' : '') + '>' + esc(l) + '</option>').join('');
  if (!ligas.includes(atual)) $('#mdLiga').insertAdjacentHTML('afterbegin', '<option value="' + esc(atual) + '" selected>' + esc(atual) + '</option>');
  $('#mdFisCsv').value = ''; $('#mdFisArq').value = ''; $('#mdTecArq').value = ''; $('#mdFisPrev').innerHTML = ''; $('#mdTecPrev').innerHTML = '';
  $('#mdObr').value = j.dados && j.dados.fis && j.dados.fis.obr != null ? j.dados.fis.obr : ''; $('#mdObrArea').value = j.dados && j.dados.fis && j.dados.fis.obr_area != null ? j.dados.fis.obr_area : '';
  const d = j.dados;
  $('#mdAtual').innerHTML = d ? 'Hoje: dados colados em <b>' + esc(d.em || '?') + '</b>' + (d.fis ? ' · físico: ' + Object.keys(MD_FIS).concat(['obr', 'obr_area']).filter(k => d.fis[k] != null).map(k => (MD_ROT[k] || k) + ' ' + d.fis[k]).join(', ') : '') + (d.tec ? ' · técnico: ' + Object.keys(MD_TEC).filter(k => d.tec[k] != null).map(k => (MD_ROT[k] || k) + ' ' + d.tec[k]).join(', ') : '') + '. O que você colar agora substitui só a parte enviada.'
    : 'Hoje: ' + (j.pk && fsJogadorPk(j.pk) ? 'números da base (' + esc(j.clube || '') + ')' : 'sem físico e sem técnico — o card não tem raio nem letra') + '.';
  $('#mdLimpar').style.display = d ? '' : 'none';
  $('#modalDados').classList.add('aberto');
}
function ligarDados() {
  $('#mdFisCsv').oninput = () => { const v = $('#mdFisCsv').value; if (!v.trim()) { mdFis = null; $('#mdFisPrev').innerHTML = ''; return; } mdFis = mdLerFis(v); mdPrevia(mdFis, MD_FIS, $('#mdFisPrev'), 'Físico lido'); };
  $('#mdFisArq').onchange = async () => { const a = $('#mdFisArq').files[0]; if (!a) return; mdFis = mdLerFis(await a.text()); mdPrevia(mdFis, MD_FIS, $('#mdFisPrev'), 'Físico lido de ' + a.name); };
  $('#mdTecArq').onchange = async () => {
    const a = $('#mdTecArq').files[0]; if (!a) return;
    try { mdTec = /\.xlsx?$/i.test(a.name) ? await mdXlsx(a) : mdLerTec(await a.text()); }
    catch (e) { console.warn(e); mdTec = null; }
    mdPrevia(mdTec, MD_TEC, $('#mdTecPrev'), 'Técnico lido de ' + a.name);
  };
  $('#mdOk').onclick = () => {
    const j = alvoDados(); if (!j) return;
    const obr = mdNum($('#mdObr').value), obrA = mdNum($('#mdObrArea').value);
    if (!mdFis && !mdTec && obr == null && obrA == null) { toast('Cole o físico ou envie o técnico', 'ruim'); return; }
    const d = Object.assign({}, djMaisNovo(j.dados || null, j.pk ? djPor(j.pk) : null) || {});   /* a parte que não foi trocada fica como estava */
    d.liga = $('#mdLiga').value; d.em = new Date().toISOString().slice(0, 10);
    if (window.MD_AUTO) d.auto = window.MD_AUTO; else delete d.auto;   /* 24/10: de onde veio (período do Wyscout, data do SkillCorner) */
    if (d.fis && !d.fis._v3) dadosCorrigir(d);   /* colado antigo: acerta antes de juntar com o novo */
    if (mdFis) d.fis = Object.assign({}, d.fis || {}, mdFis, { _v3: 1 });
    if (obr != null || obrA != null) d.fis = Object.assign({}, d.fis || {}, obr != null ? { obr } : {}, obrA != null ? { obr_area: obrA } : {});
    if (mdFis && mdFis.min != null && mdFis.sc_n != null && mdFis.min <= 130) { d.fis.min_jogo = mdFis.min; d.fis.min = Math.round(mdFis.min * mdFis.sc_n); }   /* o CSV do SkillCorner traz minutos POR JOGO */
    if (d.fis && d.fis.sc_n == null && d.fis.min != null) d.fis.sc_n = Math.max(1, Math.round(d.fis.min / 90));
    if (mdFis || obr != null || obrA != null) d.fis_em = d.em;
    if (mdTec) { d.tec = Object.assign({}, d.tec || {}, mdTec); d.tec_em = d.em; }
    if (mdTec && mdTecRaw) d.tec_raw = mdTecRaw;
    if (mdFis && mdFisRaw) d.fis_raw = mdFisRaw;
    j.dados = d;
    if (j.pk && !String(j.jid || '').startsWith('m:') && !j.manual) djGuardar(j.pk, d);   /* vale em todos os grupos */
    if (j.manual) manuaisRegistrar(j, dadosEditando.cod || null);
    else if (j.jid && String(j.jid).startsWith('m:')) { const m = MANUAIS.find(x => 'm:' + x.uid === j.jid); if (m) { m.dados = d; manuaisGravar(); } }
    $('#modalDados').classList.remove('aberto'); dadosEditando = null;
    salvarLocal(); render();
    /* dado novo = comparativos de novo: a ficha aberta é refeita (indicadores contra a coorte,
       físico, radar) e o botão passa a dizer que há dados colados */
    if (fichaAtual) { rotuloFiDados(fichaAtual); renderFicha(); }
    toast(j.nome + ': físico/técnico atualizados — comparativos refeitos', 'bom');
  };
  $('#mdLimpar').onclick = () => {
    const j = alvoDados(); if (!j) return;
    if (j.uid) delete j.dados; else j.dados = null;
    if (j.pk && djPor(j.pk)) djGuardar(j.pk, null);
    $('#modalDados').classList.remove('aberto'); dadosEditando = null; salvarLocal(); render();
    if (fichaAtual) renderFicha();
    toast(j.nome + ': volta aos números da base', 'bom');
  };
  $('#btManualDados').onclick = () => {
    const antes = new Set((estado.elenco[posAtual] || []).map(x => x.uid)), cod = posAtual;
    $('#btManualOk').click();
    const novo = (estado.elenco[cod] || []).find(x => !antes.has(x.uid));
    if (novo) { $('#modalManual').classList.remove('aberto'); abrirDados(cod, novo.uid); }
  };
}

/* ---------------- inicio ---------------- */

/* No site publicado, quem chega pela primeira vez veria o campo vazio. Carrega o
   elenco que foi junto na publicacao — mas SO se o visitante ainda nao mexeu em
   nada: quem ja montou o seu nao pode perde-lo por causa disto. */
async function elencoDePartida() {
  if (!ESTATICO) return;
  if (localStorage.getItem(CHAVE_LOCAL)) return;
  try {
    const r = await fetch('dados/elenco_inicial.json');
    if (!r.ok) return;
    const c = await r.json();
    if (!c || !c.elenco) return;
    estado = Object.assign(novoEstado(), c, { id: null });
    POSICOES.forEach(p => { if (!Array.isArray(estado.elenco[p.c])) estado.elenco[p.c] = []; });
    estado.nome = c.nome || estado.nome;
    migrar();
    salvarLocal();
    console.log('elenco de partida:', c.nome, todosJogadores().length, 'atletas');
  } catch (e) {}
}
async function iniciar() {
  carregarLocal();
  await elencoDePartida();
  if (ESTATICO) prepararEstatico();
  /* sem `await`: a nuvem nao pode segurar a abertura da tela. Quando ela responder, o
     onAuthStateChanged chama fbBotao() e listarCenarios() de novo — se houver login
     guardado, os compartilhados entram na lista alguns instantes depois. */
  if (ESTATICO) fbIniciar().then(ok => { if (!ok) fbBotao(); });
  ligar();
  montarChips();
  render();
  sincronizarBotoes();
  observarArea();
  listarCenarios();
  try {
    const v = window.__verDados ? '?v=' + window.__verDados : '';
    /* os dois em paralelo: o historico e opcional e nao pode atrasar a base */
    const [r, rh] = await Promise.all([
      fetch('dados/jogadores.json' + v),
      fetch('dados/historico.json' + v).catch(() => null),
    ]);
    const d = await r.json();
    BASE = d.jogadores || [];
    if (rh && rh.ok) {
      try {
        HIST = await rh.json();
        console.log('histórico:', Object.keys(HIST.jogadores).length, 'jogadores ·',
                    (HIST.temporadas || []).join(', '));
      } catch (e) { console.warn('histórico indisponível', e); }
    }
    console.log('base carregada:', BASE.length, 'jogadores · período', d.periodo);
    await aplicarOverridesPosicao();
    await aplicarOverridesContrato();
    await manuaisCarregar();
    await raioCarregar();
    /* se a aba Fisico ja estava aberta numa forma alternativa, ela estava esperando
       as referencias — redesenha agora, em vez de esperar o usuario mexer */
    if ($('#pgFisico') && !$('#pgFisico').classList.contains('oculta')) fsRender();
    reancorar();
    /* o primeiro render() acontece antes deste fetch — sem redesenhar, os cards
       ficariam sem a minutagem ate a proxima mexida no elenco */
    render();
    const cont = {};
    BASE.forEach(j => { cont[j.l] = (cont[j.l] || 0) + 1; });
    fcMontarFiltros();
    fsMontarFiltros();
    $('#fLiga').innerHTML = '<option value="">Todas as ligas do grupo</option>' +
      Object.keys(cont).sort((a, b) => a.localeCompare(b)).map(l =>
        '<option value="' + esc(l) + '">' + esc(l) + ' (' + cont[l] + ')</option>').join('');
  } catch (e) {
    toast('Falha ao carregar a base de jogadores', 'ruim');
  }
}
/* Observa a area do campo em vez do evento de resize da janela: pega tambem
   abrir/fechar a ficha, trocar de aba e mudanca de zoom.

   Os TRES gatilhos (observador, resize da janela e a rede de seguranca) passam
   pelo mesmo `talvezAjustar`, com uma unica medida de referencia e tolerancia de
   2px. Antes cada um tinha a sua: o observador guardava `ultimo`, a rede guardava
   `ultimaArea`, e como o ajustarCampo() reescreve o campo, a largura da area
   alternava entre dois valores. Guarda de "e diferente do anterior" nao pega
   alternancia A-B-A-B — so pega repeticao — entao os tres se realimentavam e a
   tela tremia. */
let ultimaArea = '';
function areaMudou(area) {
  const [w, h] = (ultimaArea || 'x').split('x').map(Number);
  return !(Math.abs(area.clientWidth - w) <= 2 && Math.abs(area.clientHeight - h) <= 2);
}
function talvezAjustar() {
  const area = $('.campo-area');
  if (!area || ajustando || !document.querySelector('.pos')) return;
  if (!areaMudou(area)) return;
  ultimaArea = area.clientWidth + 'x' + area.clientHeight;
  ajustarCampo();
}

let observandoArea = false;
function observarArea() {
  const area = $('.campo-area');
  if (!area || observandoArea || typeof ResizeObserver === 'undefined') return;
  observandoArea = true;
  new ResizeObserver(debounce(talvezAjustar, 120)).observe(area);
}
window.addEventListener('resize', debounce(talvezAjustar, 120));

/* Rede de seguranca: alguns navegadores nao disparam resize/ResizeObserver quando
   a janela muda por fora (zoom, tela dividida). Uma conferida leve resolve. */
setInterval(talvezAjustar, 700);

iniciar();

/* ================= aba Empresários =================
   Quem negocia nao e o jogador, e quem cuida dele. Toda essa informacao vivia em
   conversa de WhatsApp e caderno: telefone do empresario, quanto ele ganha hoje, quanto
   esta pedindo. Aqui ela fica ao lado do elenco, na mesma tela, e acompanha o grupo —
   e gravada dentro do cenario, entao viaja junto no Salvar e no comparativo.

   CHAVE: `pk` (nome-clube-liga) quando existe, `uid:` + uid como reserva. A escolha
   importa — pk e estavel entre grupos, entao anotar o empresario do Fulano no Cenario 1
   aproveita no Cenario 2; uid e por linha do elenco e morreria na primeira troca. */
const EMP_STATUS = ['', 'Main', 'Squad', 'Youth', 'Empréstimo'];
/* O que cada nível quer dizer, nas palavras do usuário. Vale escrever: "Squad" e "Youth"
   não se explicam sozinhos para quem abre a tela pela primeira vez, e a decisão de que
   Main É o titular só existe aqui. */
const EMP_STATUS_NOTA = { Main: 'titular da posição (pode haver mais de um)', Squad: 'reserva', Youth: 'jovem', 'Empréstimo': 'emprestado / a emprestar' };
/* classe CSS de um nível (sem acento: "Empréstimo" → "emprestimo") */
function nivCls(n) { return String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
const EMP_CAMPOS = [
  /* Status vem PRIMEIRO: e a leitura que se faz varrendo a coluna de cima a baixo
     ("quem e Main nesta posicao?"), e nao um detalhe do contato. Fica colorido para
     dar para ler sem ler — verde Main, ambar Squad, azul Youth. */
  { k: 'status',     r: 'Status',          w: 84,  opcoes: EMP_STATUS },
  { k: 'empresario', r: 'Empresário',      w: 130 },
  { k: 'empresa',    r: 'Empresa',         w: 120 },
  { k: 'igEmpresa',  r: 'IG da empresa',   w: 110, ig: 1 },
  { k: 'igJogador',  r: 'IG do jogador',   w: 110, ig: 1 },
  /* DOIS telefones, e o rótulo tem de dizer de quem é cada um: falar com o jogador
     direto e falar com quem o representa são conversas diferentes, e trocar um pelo
     outro numa negociação é o tipo de erro que custa caro. */
  { k: 'tel',        r: 'Telefone empresário', w: 122 },
  { k: 'telJogador', r: 'Telefone jogador',    w: 118 },
  { k: 'salAtual',   r: 'Salário atual',   w: 92,  num: 1 },
  { k: 'pedida',     r: 'Pedida',          w: 92,  num: 1 },
  { k: 'faixa',      r: 'Faixa p/ clube',  w: 92,  num: 1 },
  /* Texto livre, por último e largo: é onde cabe o que não cabe em campo nenhum — "pai
     empresário", "só sai por empréstimo", "falei em jan e pediu 200". Na ficha do ☎ vira
     caixa de várias linhas, porque ali há espaço e é onde se escreve de verdade. */
  { k: 'obs',        r: 'Descrição',       w: 260, livre: 1 },
];
let empSoFalta = false;
let empFiltro = '';

function empChave(j) { return j.pk ? 'pk:' + j.pk : 'uid:' + j.uid; }

/* MAIN É O TITULAR. Os dois conceitos existiam separados — `j.titular` (a estrela, um por
   posição) e o status Main/Squad/Youth da aba Empresários — e o usuário disse que são a
   mesma coisa. Manter dois campos dizendo o mesmo é como garantir que um dia eles se
   contradigam, então esta função é o ÚNICO lugar que muda qualquer um dos dois.

   Consequências, todas escolhidas:
     - só um Main por posição, porque titular é um por posição;
     - quem era Main e perdeu o posto vira Squad, que é o que ele passou a ser — deixar
       em branco perderia a informação de que o jogador está no elenco principal;
     - tirar o Main tira a estrela, e vice-versa. */
function definirNivel(cod, j, nivel) {
  const lista = estado.elenco[cod] || [];
  if (nivel === 'Main') {
    /* 30/09: pode haver mais de um Main na posição — os outros não perdem o posto */
    j.titular = true;
    empGravar(empChave(j)).status = 'Main';
  } else {
    j.titular = false;
    const ch = empChave(j);
    if (nivel) { empGravar(ch).status = nivel; }
    else if (estado.emp && estado.emp[ch]) { delete estado.emp[ch].status; }
    empLimpar(ch);
  }
  salvarLocal();
}
/* LER nao cria. A versao anterior fazia `estado.emp[ch] = {}` aqui, e como a tela chama
   isto uma vez por jogador para desenhar, so ABRIR a aba enchia o cenario com 118
   objetos vazios — que iam para o Salvar, para a nuvem e para o cenarios.json, sem
   nada dentro. Quem grava e `empGravar()`, e so quando ha o que gravar. */
/* Devolve um objeto NOVO em vez de uma constante compartilhada, e o motivo é uma
   armadilha real: `const` não sobe como função sobe. A `migrar()` roda na carga, ANTES de
   o fim do arquivo ser avaliado, e chamava `empDados()` — que lia uma `const EMP_VAZIO`
   ainda na zona morta temporal. Resultado: `Cannot access 'EMP_VAZIO' before
   initialization` dentro de uma promise, a carga inteira abortava e o site abria com o
   campo VAZIO e tudo zerado. Não deu erro nos meus testes porque eu chamava `abrirCenario`
   à mão, depois de o arquivo já ter sido todo avaliado; só quebrava no caminho de
   inicialização com algo já gravado no navegador — o caminho do usuário. */
function empDados(ch) { return (estado.emp && estado.emp[ch]) || {}; }
function empGravar(ch) {
  if (!estado.emp) estado.emp = {};
  if (!estado.emp[ch]) estado.emp[ch] = {};
  return estado.emp[ch];
}
/* some com o registro que ficou sem nada: senao, digitar e apagar deixaria o entulho */
function empLimpar(ch) {
  const d = estado.emp && estado.emp[ch];
  if (d && !Object.values(d).some(v => v)) delete estado.emp[ch];
}
function empVazio(d) { return !EMP_CAMPOS.some(c => d[c.k]); }

/* Jogadores de FORA do campograma. Entram aqui porque a conversa com um empresario
   quase sempre traz nomes que ainda nao estao no elenco — e perder isso obrigaria a
   anotar num outro lugar, que e exatamente o que esta aba veio resolver. */
function empExtras() {
  if (!Array.isArray(estado.empExtra)) estado.empExtra = [];
  return estado.empExtra;
}

/* `@fulano` -> link do Instagram. Guarda-se o texto como a pessoa digitou; o link e so
   leitura, para dar um clique em vez de copiar e colar no navegador. */
function empIgUrl(v) {
  const t = String(v || '').trim().replace(/^@/, '');
  if (!t) return '';
  if (/^https?:\/\//i.test(t)) return t;
  return 'https://instagram.com/' + t.replace(/^instagram\.com\//i, '').replace(/\/+$/, '');
}

function empLinhas() {
  const linhas = [];
  POSICOES.forEach(p => {
    (estado.elenco[p.c] || []).forEach(j => linhas.push({
      pos: p.c, posNome: p.nome, ch: empChave(j),
      nome: j.nome, idade: j.idade, clube: j.clube, contrato: j.contrato,
      estrangeiro: j.estrangeiro, nac: j.nac, jid: j.jid, deFora: false,
    }));
  });
  empExtras().forEach(e => linhas.push({
    pos: e.pos || 'CA', posNome: nomePos(e.pos || 'CA'), ch: 'ext:' + e.uid,
    nome: e.nome, idade: e.idade, clube: e.clube, contrato: e.contrato,
    deFora: true, uid: e.uid,
  }));
  return linhas;
}

function empRender() {
  const alvo = $('#empCorpo');
  if (!alvo) return;
  const todas = empLinhas();
  const termo = empFiltro.trim().toLowerCase();
  const passa = l => {
    const d = empDados(l.ch);
    if (empSoFalta && !empVazio(d)) return false;
    if (!termo) return true;
    return [l.nome, l.clube, d.empresario, d.empresa].some(
      v => fsNorm(v).includes(fsNorm(termo)));
  };
  const lista = todas.filter(passa);

  $('#empSub').innerHTML = empResumoHtml(todas, lista.length);

  if (!lista.length) {
    alvo.innerHTML = '<div class="emp-vazio">' +
      (todas.length ? 'Nada com esse filtro.' :
       'Nenhum jogador no campograma ainda. Monte o elenco, ou use "＋ jogador de fora".') +
      '</div>';
    return;
  }

  /* agrupado pela posicao do campograma, na ordem do campo: e como o usuario pensa o
     elenco, e evita procurar o zagueiro no meio dos atacantes */
  const porPos = {};
  lista.forEach(l => { (porPos[l.pos] = porPos[l.pos] || []).push(l); });
  const ordem = POSICOES.map(p => p.c).filter(c => porPos[c]);

  const cab = '<div class="emp-cab">' +
    '<span class="emp-c-jog">Jogador</span>' +
    '<span class="emp-c-ct">Fim de contrato</span>' +
    /* `flex: peso 1 0` em vez de `width: Npx`: somadas, as larguras fixas passavam de
       1700px e a aba só cabia rolando de lado. Agora as colunas DIVIDEM o que há, com o
       peso mantendo a proporção de antes. */
    /* `title` no cabeçalho porque agora ele CORTA: com as colunas dividindo a largura,
       "Telefone empresário" vira "Telefone empre…" e sem o balão não há como saber de
       quem é o telefone — que é justamente a distinção que os dois campos existem para
       fazer. */
    EMP_CAMPOS.map(c => '<span title="' + esc(c.r) + '" style="flex:' + c.w +
      ' 1 0;min-width:0">' + esc(c.r) + '</span>').join('') +
    '<span class="emp-c-x"></span></div>';

  alvo.innerHTML = cab + ordem.map(cod => {
    const p = POSICOES.find(x => x.c === cod);
    return '<div class="emp-grupo"><div class="emp-grupo-cab">' +
      '<b>' + esc(p.sig) + '</b><span>' + esc(p.nome) + '</span>' +
      '<i>' + porPos[cod].length + '</i></div>' +
      porPos[cod].map(l => empLinhaHtml(l)).join('') + '</div>';
  }).join('');

  alvo.querySelectorAll('input[data-ch]').forEach(inp => {
    inp.oninput = () => {
      const c = EMP_CAMPOS.find(x => x.k === inp.dataset.k);
      const d = empGravar(inp.dataset.ch);
      d[inp.dataset.k] = c && c.num ? paraNumero(inp.value) : inp.value;
      empLimpar(inp.dataset.ch);
      salvarLocal();
      /* o link do IG acompanha o que foi digitado, sem refazer a tela: reconstruir a
         linha a cada tecla tiraria o foco do campo no meio da digitacao */
      const a = inp.parentElement.querySelector('a.emp-ig');
      if (a) {
        const u = empIgUrl(inp.value);
        a.href = u; a.style.visibility = u ? 'visible' : 'hidden';
      }
      /* a tarja ambar de "ainda nao preenchi" tem de apagar na hora: ela e a fila de
         trabalho, e fila que nao anda enquanto se digita deixa de ser util */
      const linha = inp.closest('.emp-linha');
      if (linha) linha.classList.toggle('falta', empVazio(d));
      empAtualizarResumo();
    };
    if (EMP_CAMPOS.find(x => x.k === inp.dataset.k && x.num)) {
      inp.onblur = () => { inp.value = milhar(empDados(inp.dataset.ch)[inp.dataset.k] || 0); };
    }
  });
  alvo.querySelectorAll('select.emp-st').forEach(sel => {
    sel.onchange = () => {
      const d = empGravar(sel.dataset.ch);
      d[sel.dataset.k] = sel.value;
      empLimpar(sel.dataset.ch);
      sel.className = 'emp-st st-' + nivCls(sel.value || 'sem');
      const linha = sel.closest('.emp-linha');
      if (linha) linha.classList.toggle('falta', empVazio(d));
      salvarLocal();
      empAtualizarResumo();
    };
  });
  alvo.querySelectorAll('input[data-ext]').forEach(inp => {
    inp.oninput = () => {
      const e = empExtras().find(x => x.uid === inp.dataset.ext);
      if (!e) return;
      e[inp.dataset.campo] = inp.value;
      salvarLocal();
    };
  });
  alvo.querySelectorAll('select[data-ext]').forEach(sel => {
    sel.onchange = () => {
      const e = empExtras().find(x => x.uid === sel.dataset.ext);
      if (!e) return;
      e.pos = sel.value; salvarLocal(); empRender();
    };
  });
  alvo.querySelectorAll('.emp-x').forEach(b => {
    b.onclick = () => {
      const e = empExtras().find(x => x.uid === b.dataset.ext);
      if (!e) return;
      if (!confirm('Tirar "' + (e.nome || 'sem nome') + '" da lista?')) return;
      estado.empExtra = empExtras().filter(x => x.uid !== b.dataset.ext);
      delete (estado.emp || {})['ext:' + b.dataset.ext];
      salvarLocal(); empRender();
    };
  });
  alvo.querySelectorAll('.emp-ficha').forEach(b => {
    b.onclick = () => { abrirFicha(parseInt(b.dataset.jid)); irParaAba('campo'); };
  });
}

/* só o cabeçalho, sem refazer a tabela — chamado a cada tecla */
function empResumoHtml(todas, mostrando) {
  const comEmp = todas.filter(l => empDados(l.ch).empresario).length;
  const cont = st => todas.filter(l => empDados(l.ch).status === st).length;
  const chips = ['Main', 'Squad', 'Youth', 'Empréstimo']
    .map(st => ({ st, n: cont(st) })).filter(x => x.n)
    .map(x => '<i class="emp-chip st-' + nivCls(x.st) + '">' + x.st + ' ' + x.n + '</i>').join('');
  return '<b>' + todas.length + '</b> jogador' + (todas.length === 1 ? '' : 'es') +
    ' · <b>' + comEmp + '</b> com empresário anotado' +
    (todas.length > comEmp ? ' · faltam <b>' + (todas.length - comEmp) + '</b>' : '') +
    (chips ? ' ' + chips : '') +
    (mostrando != null && mostrando !== todas.length ? ' · mostrando ' + mostrando : '');
}
function empAtualizarResumo() {
  const el = $('#empSub');
  if (el) el.innerHTML = empResumoHtml(empLinhas(), null);
}

function empLinhaHtml(l) {
  const d = empDados(l.ch);
  const campo = c => {
    const v = d[c.k];
    if (c.opcoes) {
      return '<span class="emp-campo" style="flex:' + c.w + ' 1 0;min-width:0">' +
        '<select class="emp-st st-' + esc(nivCls(v || 'sem')) + '"' +
        ' data-ch="' + esc(l.ch) + '" data-k="' + c.k + '">' +
        c.opcoes.map(o => '<option value="' + esc(o) + '"' +
          (String(v || '') === o ? ' selected' : '') + '>' + (o || '—') + '</option>').join('') +
        '</select></span>';
    }
    const val = c.num ? (v ? milhar(v) : '') : (v || '');
    return '<span class="emp-campo" style="flex:' + c.w + ' 1 0;min-width:0">' +
      '<input data-ch="' + esc(l.ch) + '" data-k="' + c.k + '" value="' + esc(val) + '"' +
      (c.num ? ' inputmode="numeric" class="num"' : '') +
      ' placeholder="' + (c.ig ? '@perfil' : c.num ? '0' : '') + '">' +
      (c.ig ? '<a class="emp-ig" target="_blank" rel="noopener" title="Abrir no Instagram"' +
              ' href="' + esc(empIgUrl(v)) + '"' +
              (empIgUrl(v) ? '' : ' style="visibility:hidden"') + '>↗</a>' : '') +
      '</span>';
  };
  const jog = l.deFora
    ? '<span class="emp-c-jog de-fora">' +
        '<input data-ext="' + l.uid + '" data-campo="nome" value="' + esc(l.nome || '') + '" placeholder="nome do jogador" class="emp-nome-ed">' +
        '<span class="emp-meta">' +
          '<input data-ext="' + l.uid + '" data-campo="clube" value="' + esc(l.clube || '') + '" placeholder="clube" class="emp-min">' +
          '<input data-ext="' + l.uid + '" data-campo="idade" value="' + esc(l.idade || '') + '" placeholder="idade" class="emp-min idade">' +
          '<select data-ext="' + l.uid + '">' + POSICOES.map(p =>
            '<option value="' + p.c + '"' + (p.c === l.pos ? ' selected' : '') + '>' + p.sig + '</option>').join('') +
          '</select>' +
        '</span></span>'
    : '<span class="emp-c-jog">' +
        '<span class="emp-nome-l">' +
          '<b title="' + esc(l.nome) + '">' + esc(l.nome) + '</b>' +
          (l.estrangeiro ? '<span class="selo-ex">' + esc(sigla(l.nac)) + '</span>' : '') +
          (l.jid != null ? '<button class="emp-ficha" data-jid="' + l.jid + '" title="Ver a ficha">+</button>' : '') +
        '</span>' +
        '<span class="emp-meta">' + esc(l.clube || '—') +
          (l.idade ? ' · ' + l.idade + 'a' : '') + '</span></span>';
  const ct = l.deFora
    ? '<span class="emp-c-ct"><input data-ext="' + l.uid + '" data-campo="contrato" value="' +
      esc(l.contrato || '') + '" placeholder="aaaa-mm" class="emp-min"></span>'
    : '<span class="emp-c-ct">' + (l.contrato ? fcData(l.contrato) : '—') + '</span>';
  return '<div class="emp-linha' + (empVazio(d) ? ' falta' : '') + '">' + jog + ct +
    EMP_CAMPOS.map(campo).join('') +
    '<span class="emp-c-x">' + (l.deFora
      ? '<button class="emp-x" data-ext="' + l.uid + '" title="Tirar da lista">×</button>' : '') +
    '</span></div>';
}

/* Ficha de UM jogador, aberta pelo ☎ do card. Mandar para a aba com 118 linhas para
   preencher um contato era desproporcional: a aba serve para varrer a lista, a ficha
   serve para preencher um. O botao "ver todos na aba" fica no rodape, para quem quiser
   o outro caminho. Grava no mesmo lugar — e a mesma informacao, so outra porta. */
function empFicha(ch, rotulo, sub) {
  const alvo = $('#meCampos');
  if (!alvo) return;
  $('#meTitulo').textContent = rotulo || 'Empresário';
  $('#meSub').textContent = sub || '';
  const d = empDados(ch);
  alvo.innerHTML = EMP_CAMPOS.map(c => {
    const v = d[c.k] || '';
    if (c.opcoes) {
      return '<label class="me-l"><span>' + esc(c.r) + '</span>' +
        '<select class="emp-st st-' + esc(nivCls(v || 'sem')) + '" data-k="' + c.k + '">' +
        c.opcoes.map(o => '<option value="' + esc(o) + '"' + (v === o ? ' selected' : '') +
          '>' + (o || '—') + '</option>').join('') + '</select></label>';
    }
    if (c.livre) {
      return '<label class="me-l me-largo"><span>' + esc(c.r) + '</span>' +
        '<textarea data-k="' + c.k + '" rows="3" placeholder="anotações livres sobre o ' +
        'jogador ou a negociação">' + esc(v) + '</textarea></label>';
    }
    return '<label class="me-l"><span>' + esc(c.r) + '</span>' +
      '<input data-k="' + c.k + '" value="' + esc(c.num ? (v ? milhar(v) : '') : v) + '"' +
      (c.num ? ' inputmode="numeric" class="num"' : '') +
      ' placeholder="' + (c.ig ? '@perfil' : c.num ? '0' : '') + '"></label>';
  }).join('');
  alvo.querySelectorAll('input[data-k],select[data-k],textarea[data-k]').forEach(el => {
    const ev = el.tagName === 'SELECT' ? 'onchange' : 'oninput';
    el[ev] = () => {
      const c = EMP_CAMPOS.find(x => x.k === el.dataset.k);
      const reg = empGravar(ch);
      reg[el.dataset.k] = c && c.num ? paraNumero(el.value) : el.value;
      if (el.tagName === 'SELECT') el.className = 'emp-st st-' + nivCls(el.value || 'sem');
      empLimpar(ch);
      salvarLocal();
      /* o ☎ do card acende na hora, sem fechar a ficha: o retorno tem de ser imediato */
      render();
    };
  });
  $('#meVerTudo').onclick = () => { $('#modalEmp').classList.remove('aberto'); empIrPara(ch); };
  $('#modalEmp').classList.add('aberto');
  const p = alvo.querySelector('input[data-k="empresario"]');
  if (p) p.focus();
}

/* Leva para a aba e DEIXA O JOGADOR NA MAO: limpa os filtros (senao a linha pode estar
   escondida por um filtro esquecido de antes), rola ate ela, acende por um instante e
   poe o cursor no campo do empresario — que e o que se vai digitar em 9 de 10 vezes. */
function empIrPara(ch) {
  empFiltro = '';
  empSoFalta = false;
  const bq = $('#empBusca'); if (bq) bq.value = '';
  const bf = $('#empSoFalta'); if (bf) bf.classList.remove('on');
  irParaAba('empresarios');
  requestAnimationFrame(() => {
    /* Nada de montar seletor com a chave dentro: ela e "pk:Paulo Vitor - Atletico GO -
       Brasil B", com acento, espaco e hifen. `CSS.escape` serve para IDENT, nao para o
       miolo de um valor entre aspas — escapando ali, o seletor deixa de casar e o foco
       simplesmente nao acontece, sem erro nenhum. Comparar o dataset e exato e imune. */
    const inp = $$('#empCorpo input[data-k="empresario"]').find(i => i.dataset.ch === ch);
    if (!inp) { toast('Esse jogador não está na lista', 'ruim'); return; }
    const linha = inp.closest('.emp-linha');
    if (linha) {
      linha.scrollIntoView({ block: 'center', behavior: 'smooth' });
      linha.classList.add('acende');
      setTimeout(() => linha.classList.remove('acende'), 1600);
    }
    inp.focus();
  });
}

function empCsv() {
  const linhas = empLinhas();
  if (!linhas.length) { toast('Nada para baixar', 'ruim'); return; }
  const cab = ['Posição', 'Jogador', 'Idade', 'Clube', 'Fim de contrato']
    .concat(EMP_CAMPOS.map(c => c.r));
  /* ; e BOM: e o que faz o Excel em portugues abrir o arquivo em colunas e nao
     embaralhar os acentos */
  const escapa = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const corpo = linhas.map(l => {
    const d = empDados(l.ch);
    return [sig(l.pos), l.nome, l.idade, l.clube, l.contrato]
      .concat(EMP_CAMPOS.map(c => d[c.k] || '')).map(escapa).join(';');
  });
  const txt = '﻿' + cab.map(escapa).join(';') + '\n' + corpo.join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([txt], { type: 'text/csv;charset=utf-8' }));
  a.download = 'empresarios-' + String(estado.nome || 'grupo').replace(/[^\w\s-]/g, '') + '.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast(linhas.length + ' linhas baixadas', 'bom');
}

/* ================= aba Indicados =================
   Mesma ideia do Indicados do Scout System: a fila do que chega de fora — empresario
   liga, manda nome, e aquilo precisa de um lugar antes de virar (ou nao virar) alvo.
   Sem isso a indicacao mora no WhatsApp e some.

   E uma LISTA PROPRIA, nao uma visao do elenco: o indicado normalmente nao esta no
   campograma — e justamente o candidato a entrar. Por isso cada linha e um registro
   solto, com uid, e nao uma chave de jogador como na aba Empresarios. */
const IND_AVALIACOES = [
  '', 'Aprovado Main', 'Aprovado Squad', 'Aprovado Youth', 'Aprovado sub20',
  'Em avaliação', 'Monitorar', 'Descartado',
];
/* classe CSS por avaliacao: verde para os aprovados, ambar para o que segue em aberto,
   coral para o descartado — a coluna tem de se ler de relance */
const IND_CLASSE = {
  'Aprovado Main': 'ok forte', 'Aprovado Squad': 'ok', 'Aprovado Youth': 'ok',
  'Aprovado sub20': 'ok', 'Em avaliação': 'meio', 'Monitorar': 'meio',
  'Descartado': 'nao',
};
const IND_COLUNAS = [
  { k: 'atleta',      r: 'Atleta',      w: 170, forte: 1 },
  { k: 'avaliacao',   r: 'Avaliação',   w: 132, opcoes: () => IND_AVALIACOES },
  { k: 'pos',         r: 'Posição',     w: 74,  opcoes: () => [''].concat(POSICOES.map(p => p.c)),
    rotulo: v => (v ? sig(v) : '—') },
  { k: 'geracao',     r: 'Geração',     w: 64,  ph: '2004', idade: 1 },
  { k: 'pais',        r: 'País',        w: 96,  ph: 'Brasil' },
  { k: 'clube',       r: 'Clube',       w: 140, ph: 'Flamengo' },
  { k: 'data',        r: 'Data',        w: 96,  tipo: 'date' },
  { k: 'responsavel', r: 'Responsável', w: 110, ph: 'quem avalia' },
  { k: 'recepcao',    r: 'Recepção',    w: 120, ph: 'quem recebeu' },
  { k: 'indicacao',   r: 'Indicação',   w: 130, ph: 'quem indicou' },
  { k: 'empresario',  r: 'Empresário',  w: 130, ph: 'quem agencia' },
  { k: 'obs',         r: 'Observações', w: 300, ph: 'comentários, status, custo' },
  { k: 'link',        r: 'Link',        w: 110, link: 1 },
];
let indBusca = '', indFiltroAval = '', indFiltroPos = '', indIdMin = '', indIdMax = '';
const indIdade = i => { const g = parseInt(i.geracao, 10); return g > 1900 ? new Date().getFullYear() - g : null; };

/* ---------------- Indicados: fila geral (navegador + nuvem cenarios/_indicados) ----------------
   Ao abrir, junta o que está no navegador, na nuvem e nos indicados de TODOS os grupos salvos (pelo uid; o mesmo atleta
   e clube não entra duas vezes). Toda edição grava no geral. */
const IND_DOC = '_indicados', IND_LOCAL = 'sc_indicados_v1';
let INDICADOS = null, indTimer = null;
function indLocalLer() { try { const l = JSON.parse(localStorage.getItem(IND_LOCAL)); return Array.isArray(l) ? l : null; } catch (e) { return null; } }
function indGravar() {
  try { localStorage.setItem(IND_LOCAL, JSON.stringify(INDICADOS || [])); } catch (e) {}
  clearTimeout(indTimer);
  indTimer = setTimeout(async () => {
    if (typeof FB !== 'undefined' && FB.pronto && FB.usuario && !FB.erro) {
      try { await FB.db.collection(FB_COLECAO).doc(IND_DOC).set({ lista: JSON.parse(JSON.stringify(INDICADOS || [])), atualizado: new Date().toISOString(), porEmail: FB.usuario.email || '' }); }
      catch (e) { toast('Indicados salvos só neste navegador: ' + ((e && e.message) || e), 'ruim'); }
    }
  }, 1200);
}
function indSalvar() { salvarLocal(); indGravar(); }
async function indCarregar(grupos) {
  const porUid = new Map(), chave = r => tipoNorm(r.atleta || '') + '|' + tipoNorm(r.clube || '');
  const vistos = new Set();
  const junta = lista => (lista || []).forEach(r => {
    if (!r || !r.uid) return;
    const k = chave(r);
    if (porUid.has(r.uid)) { const a = porUid.get(r.uid); Object.keys(r).forEach(c => { if ((a[c] == null || a[c] === '') && r[c] != null && r[c] !== '') a[c] = r[c]; }); return; }
    if (r.atleta && vistos.has(k)) return;
    porUid.set(r.uid, Object.assign({}, r)); if (r.atleta) vistos.add(k);
  });
  junta(INDICADOS); junta(indLocalLer());
  if (typeof FB !== 'undefined' && FB.pronto && FB.usuario) {
    try { const snap = await FB.db.collection(FB_COLECAO).doc(IND_DOC).get(); if (snap.exists) junta(snap.data().lista); } catch (e) { console.warn('indicados: nuvem indisponível', e); }
  }
  (grupos || []).concat(estado ? [estado] : []).forEach(g => junta(g && g.indicados));
  const antes = (INDICADOS || []).length;
  INDICADOS = [...porUid.values()];
  if (estado) estado.indicados = INDICADOS;
  if (INDICADOS.length !== antes || !indLocalLer()) indGravar();
  if (typeof indRender === 'function' && $('#pgIndicados') && !$('#pgIndicados').classList.contains('oculta')) indRender();
}
function indLista() {
  /* a fila é GERAL (14/10/2026): a mesma em todos os grupos — antes vivia dentro de cada grupo e "sumia" ao trocar */
  if (!Array.isArray(INDICADOS)) INDICADOS = Array.isArray(estado.indicados) ? estado.indicados : [];
  estado.indicados = INDICADOS;
  return INDICADOS;
}

function indRender() {
  const alvo = $('#indCorpo');
  if (!alvo) return;
  const todos = indLista();
  const termo = indBusca.trim().toLowerCase();
  const lista = todos.filter(i => {
    if (indFiltroAval && (i.avaliacao || '') !== (indFiltroAval === '__sem' ? '' : indFiltroAval)) return false;
    if (indFiltroPos && (i.pos || '') !== (indFiltroPos === '__sem' ? '' : indFiltroPos)) return false;
    if (indIdMin !== '' || indIdMax !== '') { const id = indIdade(i); if (id == null) return false; if (indIdMin !== '' && id < +indIdMin) return false; if (indIdMax !== '' && id > +indIdMax) return false; }
    if (!termo) return true;
    return ['atleta', 'clube', 'indicacao', 'pais', 'responsavel', 'recepcao', 'empresario', 'obs']
      .some(k => fsNorm(i[k]).includes(fsNorm(termo)));
  });

  /* o seletor de avaliação mostra a contagem de cada uma: é o resumo da fila */
  const sel = $('#indFiltroAval');
  if (sel) {
    const cont = v => todos.filter(i => (i.avaliacao || '') === v).length;
    sel.innerHTML = '<option value="">Todas as avaliações (' + todos.length + ')</option>' +
      IND_AVALIACOES.filter(v => v).map(v =>
        '<option value="' + esc(v) + '"' + (indFiltroAval === v ? ' selected' : '') + '>' +
        esc(v) + ' (' + cont(v) + ')</option>').join('') +
      (cont('') ? '<option value="__sem"' + (indFiltroAval === '__sem' ? ' selected' : '') +
        '>sem avaliação (' + cont('') + ')</option>' : '');
    sel.value = indFiltroAval;
  }

  const sp = $('#indFiltroPos');
  if (sp) {
    const cp = v => todos.filter(i => (i.pos || '') === v).length;
    sp.innerHTML = '<option value="">Todas as posições</option>' + POSICOES.filter(p => cp(p.c)).map(p => '<option value="' + p.c + '">' + esc(sig(p.c)) + ' (' + cp(p.c) + ')</option>').join('') +
      (cp('') ? '<option value="__sem">sem posição (' + cp('') + ')</option>' : '');
    sp.value = indFiltroPos;
  }
  const resumo = $('#indSub');
  if (resumo) {
    const aprov = todos.filter(i => /^Aprovado/.test(i.avaliacao || '')).length;
    resumo.innerHTML = todos.length
      ? '<b>' + todos.length + '</b> indicado' + (todos.length === 1 ? '' : 's') +
        (aprov ? ' · <b>' + aprov + '</b> aprovado' + (aprov === 1 ? '' : 's') : '') +
        (lista.length !== todos.length ? ' · mostrando ' + lista.length : '')
      : 'Jogadores indicados por empresários';
  }

  if (!lista.length) {
    alvo.innerHTML = '<div class="emp-vazio">' + (todos.length
      ? 'Nada com esse filtro.'
      : 'Nenhum indicado ainda. Use "＋ novo indicado" para começar a fila.') + '</div>';
    return;
  }

  const cab = '<div class="emp-cab ind-cab">' +
    IND_COLUNAS.map(c => '<span style="flex:' + c.w + ' 1 0;min-width:0">' + esc(c.r) + '</span>').join('') +
    '<span class="emp-c-x"></span></div>';

  alvo.innerHTML = cab + lista.map(i => {
    const cel = c => {
      const v = i[c.k] || '';
      /* link editável (colar/trocar o Transfermarkt) com o atalho ↗ para abrir */
      if (c.link) return '<span class="emp-campo ind-link" style="flex:' + c.w + ' 1 0;min-width:0">' +
        '<input data-uid="' + i.uid + '" data-k="' + c.k + '" value="' + esc(v) + '" placeholder="link TM" title="' + esc(v) + '">' +
        (v ? '<a href="' + esc(v) + '" target="_blank" rel="noopener" title="abrir">↗</a>' : '') + '</span>';
      if (c.opcoes) {
        const cl = c.k === 'avaliacao' ? ' ind-aval ' + (IND_CLASSE[v] || 'sem') : '';
        return '<span class="emp-campo" style="flex:' + c.w + ' 1 0;min-width:0">' +
          '<select class="ind-sel' + cl + '" data-uid="' + i.uid + '" data-k="' + c.k + '">' +
          c.opcoes().map(o => '<option value="' + esc(o) + '"' + (v === o ? ' selected' : '') +
            '>' + esc(c.rotulo ? c.rotulo(o) : (o || '—')) + '</option>').join('') +
          '</select></span>';
      }
      return '<span class="emp-campo" style="flex:' + c.w + ' 1 0;min-width:0">' +
        '<input data-uid="' + i.uid + '" data-k="' + c.k + '" value="' + esc(v) + '"' +
        (c.tipo === 'date' ? ' type="date"' : '') + (c.idade && indIdade(i) != null ? ' title="' + indIdade(i) + ' anos"' : '') +
        (c.forte ? ' class="ind-forte"' : '') +
        ' placeholder="' + esc(c.ph || '') + '"></span>';
    };
    return '<div class="emp-linha ind-linha" data-uid="' + i.uid + '">' +
      IND_COLUNAS.map(cel).join('') +
      '<span class="emp-c-x"><button class="emp-x" data-uid="' + i.uid + '" title="Tirar da lista">×</button></span>' +
      '</div>';
  }).join('');

  alvo.querySelectorAll('input[data-uid],select[data-uid]').forEach(el => {
    const ev = el.tagName === 'SELECT' ? 'onchange' : 'oninput';
    el[ev] = () => {
      const r = indLista().find(x => x.uid === el.dataset.uid);
      if (!r) return;
      r[el.dataset.k] = el.value;
      if (el.dataset.k === 'avaliacao') {
        el.className = 'ind-sel ind-aval ' + (IND_CLASSE[el.value] || 'sem');
        indRender();   /* a contagem do filtro muda: vale refazer */
        return;
      }
      indSalvar();
    };
    if (el.tagName === 'SELECT') {
      const antes = el.onchange;
      el.onchange = () => { antes(); indSalvar(); };
    }
  });
  alvo.querySelectorAll('.emp-x[data-uid]').forEach(b => {
    b.onclick = () => {
      const r = indLista().find(x => x.uid === b.dataset.uid);
      if (!confirm('Tirar "' + ((r && r.atleta) || 'sem nome') + '" da lista de indicados?')) return;
      INDICADOS = estado.indicados = indLista().filter(x => x.uid !== b.dataset.uid);
      indSalvar(); indRender();
    };
  });
}

function indNovo() {
  /* data de hoje ja preenchida: indicacao quase sempre se cadastra no dia em que chega,
     e digitar a data e o tipo de atrito que faz a pessoa deixar para depois */
  const hoje = new Date();
  const iso = hoje.getFullYear() + '-' + String(hoje.getMonth() + 1).padStart(2, '0') +
              '-' + String(hoje.getDate()).padStart(2, '0');
  indLista().unshift({ uid: uid(), atleta: '', pos: '', geracao: '', pais: '', clube: '',
                       data: iso, responsavel: '', recepcao: '', indicacao: '', avaliacao: '' });
  indBusca = ''; indFiltroAval = ''; indFiltroPos = ''; indIdMin = ''; indIdMax = '';
  ['#indIdMin', '#indIdMax'].forEach(x => { const e = $(x); if (e) e.value = ''; });
  const b = $('#indBusca'); if (b) b.value = '';
  indSalvar(); indRender();
  const p = $('#indCorpo .ind-forte');
  if (p) { p.focus(); p.scrollIntoView({ block: 'center' }); }
}

/* ---- importar do WhatsApp ----
   Cola-se a conversa do grupo de indicações (copiada do WhatsApp: "[11:53, 07/10/2026] Fulano: texto"). O app acha
   cada jogador indicado — link do Transfermarkt, ou nome de jogador da base escrito por extenso — e monta a linha:
   quem indicou (o primeiro a mandar), data, clube/posição/idade/país pela base, empresário se já estiver anotado na
   aba Empresários, e os comentários que vieram em seguida nas Observações. Mostra antes de gravar; nada entra sozinho. */
function indParseWhats(txt) {
  const msgs = [];
  /* dois jeitos de o WhatsApp escrever o cabeçalho: copiado da tela "[11:53, 07/10/2026] Fulano:" (dia/mês) e
     exportado do iPhone em inglês "[10/7/26, 11:53:54 AM] Fulano:" (mês/dia, com AM/PM) */
  const A = /^\[(\d{1,2}):(\d{2})(?::\d{2})?,\s*(\d{1,2})\/(\d{1,2})\/(\d{2,4})\]\s*([^:]{1,60}):\s?(.*)$/;
  const B = /^\[(\d{1,2})\/(\d{1,2})\/(\d{2,4}),\s*(\d{1,2}):(\d{2})(?::\d{2})?\s*([AP]M)?\]\s*(?:-\s*)?([^:]{1,60}):\s?(.*)$/i;
  const ano = a => a.length === 2 ? '20' + a : a, dd = x => String(x).padStart(2, '0');
  String(txt || '').split(/\r?\n/).forEach(l => {
    const t = l.replace(/[\u200e\u200f]/g, '').trim(); let m, msg = null;
    if ((m = A.exec(t))) msg = { hora: dd(m[1]) + ':' + m[2], data: ano(m[5]) + '-' + dd(m[4]) + '-' + dd(m[3]), quem: m[6].trim(), txt: m[7] };
    else if ((m = B.exec(t))) { let h = +m[4]; if (m[6]) { const pm = /p/i.test(m[6]); if (pm && h < 12) h += 12; if (!pm && h === 12) h = 0; }
      const us = !!m[6];   /* com AM/PM o export é americano: mês/dia */
      msg = { hora: dd(h) + ':' + m[5], data: ano(m[3]) + '-' + dd(us ? m[1] : m[2]) + '-' + dd(us ? m[2] : m[1]), quem: m[7].trim(), txt: m[8] }; }
    else if (/^\[[^\]]+\]\s*-\s/.test(t)) return;   /* mensagem de sistema ("criou o grupo") */
    if (msg) { msg.txt = msg.txt.replace(/^\[Encaminhada\]\s*/i, '').replace(/<(imagem|áudio|vídeo)[^>]*>/gi, '').trim(); msgs.push(msg); }
    else if (msgs.length && t) msgs[msgs.length - 1].txt += '\n' + t;
  });
  return msgs;
}
function indAcharNaBase(nome, tm) {
  if (typeof BASE === 'undefined' || !BASE.length) return null;
  if (tm) { const b = BASE.find(x => String(x.tm || '') === String(tm)); if (b) return b; }
  const n = fsNorm(nome); if (!n) return null;
  const r = BASE.filter(x => fsNorm(x.n) === n || fsNorm(x.nc) === n);
  return r.sort((a, b) => (b.min || 0) - (a.min || 0))[0] || null;
}
function indCandidatos(msgs) {
  const out = [], porCh = {};
  const nomesBase = new Map();
  if (typeof BASE !== 'undefined') BASE.forEach(b => { if (/santa cruz/i.test(b.t || '')) return; [b.n, b.nc].forEach(n => { const k = fsNorm(n); if (k && k.includes(' ') && k.length >= 8 && !nomesBase.has(k)) nomesBase.set(k, b); }); });
  const jaNoGrupo = new Set(indLista().map(i => fsNorm(i.atleta)));
  let atual = null;
  msgs.forEach((m, idx) => {
    const achados = [];
    const re = /https?:\/\/(?:www\.)?transfermarkt\.[a-z.]+\/([^\/\s]+)\/profil\/spieler\/(\d+)/gi; let x;
    while ((x = re.exec(m.txt))) {
      const slug = decodeURIComponent(x[1]).replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
      achados.push({ ch: 'tm:' + x[2], nome: slug, tm: x[2], link: x[0], porLink: true });
    }
    /* nome por extenso de jogador da base (2+ palavras), sem link: entra desmarcado para conferir */
    const t = ' ' + fsNorm(m.txt).replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ') + ' ';
    if (!achados.length) nomesBase.forEach((b, k) => {
      if (!t.includes(' ' + k + ' ')) return;
      const dup = out.find(c => c.b === b || fsNorm(c.atleta) === k);   /* já veio por link: é o mesmo jogador */
      achados.push(dup ? { ch: dup.ch, nome: dup.atleta, porLink: dup.porLink } : { ch: 'n:' + k, nome: b.nc && fsNorm(b.nc) === k ? b.nc : b.n, porLink: false, b });
    });
    const limpa = m.txt.replace(/https?:\/\/\S+/g, '').replace(/^\s*indica[cç][aã]o:?\s*/i, '').trim();
    if (achados.length) {
      achados.forEach(a => {
        let c = porCh[a.ch];
        if (!c) {
          const b = a.b || indAcharNaBase(a.nome, a.tm);
          c = porCh[a.ch] = { ch: a.ch, atleta: b ? (b.nc || b.n) : a.nome, link: a.link || (b && b.tm ? 'https://www.transfermarkt.com.br/x/profil/spieler/' + b.tm : ''),
            b, data: m.data, indicacao: m.quem, obs: [], marcado: a.porLink, porLink: a.porLink, ja: false };
          c.ja = jaNoGrupo.has(fsNorm(c.atleta));
          out.push(c);
        } else if (a.porLink) { c.marcado = true; c.porLink = true; }
        if (limpa) c.obs.push(m.quem + ' (' + m.data.slice(8) + '/' + m.data.slice(5, 7) + ' ' + m.hora + '): ' + limpa);
      });
      atual = achados.length === 1 ? porCh[achados[0].ch] : null; atual && (atual.ult = idx);
    } else if (atual && limpa && idx - atual.ult <= 4) {
      /* comentário logo em seguida, sem citar outro jogador: vai para o último indicado */
      atual.obs.push(m.quem + ' (' + m.hora + '): ' + limpa); atual.ult = idx;
    }
  });
  return out;
}
/* CSV com as colunas da aba (o mesmo do "baixar CSV"): cada linha entra como está */
function indDoCsv(txt) {
  const linhas = [], L = String(txt).replace(/^\ufeff/, '');
  let campo = '', lin = [], q = false;
  for (let i = 0; i < L.length; i++) {
    const ch = L[i];
    if (q) { if (ch === '"') { if (L[i + 1] === '"') { campo += '"'; i++; } else q = false; } else campo += ch; }
    else if (ch === '"') q = true; else if (ch === ';') { lin.push(campo); campo = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && L[i + 1] === '\n') i++; lin.push(campo); campo = ''; if (lin.some(x => x !== '')) linhas.push(lin); lin = []; }
    else campo += ch;
  }
  if (campo || lin.length) { lin.push(campo); linhas.push(lin); }
  const cab = linhas.shift() || [], idx = {};
  cab.forEach((h, i) => { const c = IND_COLUNAS.find(x => x.r === h.trim()); if (c) idx[c.k] = i; });
  const ja = new Set(indLista().map(i => fsNorm(i.atleta)));
  return linhas.map(l => {
    const o = {}; IND_COLUNAS.forEach(c => { o[c.k] = idx[c.k] != null ? (l[idx[c.k]] || '').trim() : ''; });
    if (o.pos) { const p = POSICOES.find(x => x.c === o.pos || sig(x.c) === o.pos); o.pos = p ? p.c : ''; }
    const b = indAcharNaBase(o.atleta);
    /* quem já está na lista é ATUALIZADO (não duplica): marcado, com o aviso "atualiza" na prévia */
    const existe = ja.has(fsNorm(o.atleta));
    return { ch: 'csv:' + o.atleta, atleta: o.atleta, b, data: o.data, indicacao: o.indicacao, obs: [o.obs], marcado: true, porLink: true, ja: false, atualiza: existe, linha: o };
  }).filter(c => c.atleta);
}
function indImportar() {
  let m = document.getElementById('indImp');
  if (!m) { m = document.createElement('div'); m.id = 'indImp'; m.className = 'ind-imp'; document.body.appendChild(m); }
  m.innerHTML = '<div class="ind-imp-fundo"></div><div class="ind-imp-caixa"><h3>Importar indicações do WhatsApp</h3>' +
    '<p>Cole a conversa do grupo (no WhatsApp: selecionar as mensagens e copiar). Cada link do Transfermarkt vira um indicado; nomes de jogadores da base escritos por extenso aparecem desmarcados para você conferir.</p>' +
    '<textarea id="indImpTxt" placeholder="[11:53, 07/10/2026] Thairo: Indicacao: https://www.transfermarkt.com.br/…"></textarea>' +
    '<label class="ind-imp-arq">ou escolher o arquivo: <input type="file" id="indImpArq" accept=".txt,.csv,text/plain,text/csv"> <small>conversa exportada do WhatsApp (chat.txt) ou CSV da aba</small></label>' +
    '<div id="indImpPrev"></div><div class="ind-imp-bts"><button class="bt mini" id="indImpX">cancelar</button><button class="bt mini" id="indImpOk" disabled>adicionar marcados</button></div></div>';
  let cands = [];
  const prev = () => {
    const bruto = $('#indImpTxt').value;
    cands = /^\ufeff?"?Atleta"?;/.test(bruto.trim()) ? indDoCsv(bruto) : indCandidatos(indParseWhats(bruto));
    $('#indImpOk').disabled = !cands.some(c => c.marcado && !c.ja);
    $('#indImpOk').textContent = cands.some(c => c.atualiza) ? 'adicionar / atualizar marcados' : 'adicionar marcados';
    $('#indImpPrev').innerHTML = !cands.length ? ($('#indImpTxt').value.trim() ? '<p class="ind-imp-nada">Nenhum jogador encontrado na conversa.</p>' : '') :
      '<table><tr><th></th><th>Atleta</th><th>Base</th><th>Indicou</th><th>Data</th><th>Comentários</th></tr>' + cands.map((c, i) =>
        '<tr class="' + (c.ja ? 'ja' : '') + '"><td><input type="checkbox" data-i="' + i + '"' + (c.marcado && !c.ja ? ' checked' : '') + (c.ja ? ' disabled' : '') + '></td><td><b>' + esc(c.atleta) + '</b>' + (c.porLink ? '' : ' <small>nome no texto</small>') + (c.ja ? ' <small>já está na lista</small>' : '') + (c.atualiza ? ' <small class="ind-atu">atualiza a linha que já existe</small>' : '') + '</td>' +
        '<td>' + (c.b ? esc(c.b.t + ' · ' + sig(c.b.p) + (c.b.id_ ? ' · ' + c.b.id_ : '')) : '<small>não achei na base</small>') + '</td><td>' + esc(c.indicacao) + '</td><td>' + esc(c.data.slice(8) + '/' + c.data.slice(5, 7)) + '</td><td class="ob">' + esc(c.obs.join(' | ')).slice(0, 400) + '</td></tr>').join('') + '</table>';
    $('#indImpPrev').querySelectorAll('input[data-i]').forEach(cb => cb.onchange = () => { cands[+cb.dataset.i].marcado = cb.checked; $('#indImpOk').disabled = !cands.some(c => c.marcado && !c.ja); });
  };
  const fechar = () => m.remove();
  $('#indImpTxt').oninput = prev;
  $('#indImpArq').onchange = async () => { const a = $('#indImpArq').files[0]; if (!a) return; $('#indImpTxt').value = await a.text(); prev(); };
  m.querySelector('.ind-imp-fundo').onclick = fechar; $('#indImpX').onclick = fechar;
  $('#indImpOk').onclick = () => {
    const emp = {}; try { empLinhas().forEach(l => { const d = empDados(l.ch); if (d && d.empresario) emp[fsNorm(l.nome)] = d.empresario + (d.empresa ? ' (' + d.empresa + ')' : ''); }); } catch (e) {}
    /* CSV de quem já existe: Indicação, Recepção, Observações e Link vêm do arquivo; o resto só se o arquivo trouxer valor
       (assim não se perde o que foi digitado na tela, como um clube corrigido) */
    let atu = 0;
    cands.filter(c => c.marcado && c.atualiza && c.linha).forEach(c => {
      const r = indLista().find(x => fsNorm(x.atleta) === fsNorm(c.atleta)); if (!r) return;
      IND_COLUNAS.forEach(col => { const v = c.linha[col.k]; if (['indicacao', 'recepcao', 'obs', 'link'].includes(col.k) || (v != null && v !== '')) r[col.k] = v || ''; });
      atu++;
    });
    const novos = cands.filter(c => c.marcado && !c.ja && !c.atualiza).map(c => c.linha ? Object.assign({ uid: uid() }, c.linha) : c).map(c => {
      if (c.uid) return c;
      const b = c.b, ano = b && b.id_ ? String(new Date().getFullYear() - b.id_) : '';
      return { uid: uid(), atleta: c.atleta, pos: b && POSICOES.some(p => p.c === b.p) ? b.p : '', geracao: ano, pais: b && b.nac ? (b.nac === 'Brazil' ? 'Brasil' : b.nac) : '',
        clube: b ? b.t : '', data: c.data, responsavel: '', recepcao: '', indicacao: c.indicacao, empresario: emp[fsNorm(c.atleta)] || '', avaliacao: '', obs: c.obs.join(' | '), link: c.link || '' };
    });
    INDICADOS = estado.indicados = novos.concat(indLista());
    indSalvar(); fechar(); indRender();
    toast(novos.length + ' novo' + (novos.length === 1 ? '' : 's') + (atu ? ' · ' + atu + ' atualizado' + (atu === 1 ? '' : 's') : '') + ' — importado do WhatsApp', 'bom');
  };
  setTimeout(() => $('#indImpTxt').focus(), 30);
}

function indCsv() {
  const lista = indLista();
  if (!lista.length) { toast('Nenhum indicado para baixar', 'ruim'); return; }
  const escapa = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const txt = '﻿' + IND_COLUNAS.map(c => escapa(c.r)).join(';') + '\n' +
    lista.map(i => IND_COLUNAS.map(c =>
      escapa(c.k === 'pos' ? (i.pos ? sig(i.pos) : '') : (i[c.k] || ''))).join(';')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([txt], { type: 'text/csv;charset=utf-8' }));
  a.download = 'indicados-' + String(estado.nome || 'grupo').replace(/[^\w\s-]/g, '') + '.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast(lista.length + ' indicados baixados', 'bom');
}

/* ================= aba Análise Série B =================
   O estudo do acesso morando dentro do app, ao lado do campograma. A razão de ficar aqui
   e nao num documento a parte: a pergunta "quantos pontos precisamos" e a pergunta "que
   elenco montamos" sao a mesma conversa, e trocar de janela no meio dela e o jeito mais
   rapido de uma das duas ser esquecida.

   As TABELAS sao dado bruto transcrito das classificacoes finais, e ficam aqui em cima,
   onde da para conferir. Tudo o que o estudo afirma sai delas por conta, nada e numero
   digitado a mao no meio do texto — se uma tabela for corrigida, o estudo se corrige. */
const SB_TABELAS = {
  2022: [[1,'Cruzeiro',38,23,9,6,57,26],[2,'Grêmio',38,17,14,7,50,26],[3,'Bahia',38,17,11,10,43,29],
    [4,'Vasco',38,17,11,10,48,36],[5,'Sampaio Corrêa',38,16,10,12,48,42],[6,'Ituano',38,15,12,11,42,34],
    [7,'Sport',38,15,12,11,37,31],[8,'Criciúma',38,14,14,10,43,31],[9,'Londrina',38,14,11,13,36,37],
    [10,'Guarani',38,13,12,13,33,36],[11,'CRB',38,13,11,14,35,43],[12,'Ponte Preta',38,12,13,13,34,36],
    [13,'Vila Nova',38,9,20,9,28,31],[14,'Chapecoense',38,11,12,15,37,39],[15,'Tombense',38,10,15,13,38,47],
    [16,'Novorizontino',38,11,11,16,44,49],[17,'CSA',38,9,15,14,29,37],[18,'Brusque',38,8,10,20,21,38],
    [19,'Operário-PR',38,7,13,18,31,53],[20,'Náutico',38,8,6,24,32,65]],
  2023: [[1,'Vitória',38,22,6,10,50,31],[2,'Juventude',38,18,11,9,42,31],[3,'Criciúma',38,19,7,12,45,33],
    [4,'Atlético-GO',38,17,13,8,56,45],[5,'Novorizontino',38,19,6,13,48,30],[6,'Mirassol',38,18,9,11,42,31],
    [7,'Sport',38,17,12,9,59,40],[8,'Vila Nova',38,17,10,11,49,30],[9,'CRB',38,16,9,13,45,39],
    [10,'Guarani',38,15,12,11,42,33],[11,'Ceará',38,13,11,14,40,45],[12,'Botafogo-SP',38,12,11,15,25,42],
    [13,'Avaí',38,10,14,14,31,48],[14,'Ituano',38,9,15,14,33,38],[15,'Ponte Preta',38,9,15,14,24,35],
    [16,'Chapecoense',38,9,13,16,38,43],[17,'Sampaio Corrêa',38,8,15,15,31,43],[18,'Tombense',38,9,10,19,37,50],
    [19,'Londrina',38,7,10,21,31,58],[20,'ABC',38,5,13,20,28,51]],
  2024: [[1,'Santos',38,20,8,10,57,32],[2,'Mirassol',38,19,10,9,42,26],[3,'Sport',38,19,9,10,57,37],
    [4,'Ceará',38,19,7,12,59,41],[5,'Novorizontino',38,18,10,10,43,31],[6,'Goiás',38,18,9,11,56,32],
    [7,'Operário-PR',38,16,10,12,34,32],[8,'América-MG',38,15,13,10,50,35],[9,'Vila Nova',38,16,7,15,42,54],
    [10,'Avaí',38,14,11,13,34,32],[11,'Amazonas',38,14,10,14,31,37],[12,'Coritiba',38,14,8,16,41,44],
    [13,'Paysandu',38,12,14,12,41,43],[14,'Botafogo-SP',38,11,12,15,36,51],[15,'Chapecoense',38,11,11,16,34,45],
    [16,'CRB',38,11,10,17,38,45],[17,'Ponte Preta',38,10,8,20,37,55],[18,'Ituano',38,11,4,23,43,63],
    [19,'Brusque',38,8,12,18,24,44],[20,'Guarani',38,8,9,21,33,53]],
  2025: [[1,'Coritiba',38,19,11,8,39,23],[2,'Athletico-PR',38,19,8,11,53,43],[3,'Chapecoense',38,18,8,12,52,35],
    [4,'Remo',38,16,14,8,51,39],[5,'Criciúma',38,17,10,11,47,33],[6,'Goiás',38,17,10,11,42,37],
    [7,'Novorizontino',38,15,15,8,43,32],[8,'CRB',38,16,8,14,45,40],[9,'Avaí',38,14,14,10,50,40],
    [10,'Cuiabá',38,14,12,12,43,44],[11,'Atlético-GO',38,13,13,12,39,38],[12,'Operário-PR',38,12,12,14,40,44],
    [13,'Vila Nova',38,11,14,13,40,44],[14,'América-MG',38,12,10,16,41,44],[15,'Athletic',38,12,8,18,43,53],
    [16,'Botafogo-SP',38,10,12,16,32,52],[17,'Ferroviária',38,8,16,14,43,52],[18,'Amazonas',38,8,12,18,38,55],
    [19,'Volta Redonda',38,8,12,18,26,43],[20,'Paysandu',38,5,13,20,36,52]],
  2026: [[1,'Juventude',27,14,8,5,30,15],[2,'Novorizontino',27,14,7,6,47,24],[3,'Vila Nova',27,14,5,8,39,30],
    [4,'Fortaleza',27,13,8,6,30,22],[5,'Criciúma',27,13,8,6,28,21],[6,'Operário-PR',27,12,7,8,36,33],
    [7,'Atlético-GO',27,11,10,6,32,26],[8,'CRB',27,12,6,9,40,39],[9,'Sport',27,10,11,6,36,26],
    [10,'Cuiabá',27,9,12,6,26,21],[11,'Náutico',27,10,7,10,32,30],[12,'Athletic',27,9,10,8,31,30],
    [13,'Goiás',27,10,6,11,25,33],[14,'São Bernardo',27,9,8,10,37,31],[15,'Botafogo-SP',27,8,7,12,30,32],
    [16,'Ceará',27,8,7,12,28,35],[17,'Avaí',27,8,5,14,28,35],[18,'Londrina',27,6,7,14,32,39],
    [19,'América-MG',27,4,5,18,21,46],[20,'Ponte Preta',27,2,4,21,16,56]],
};
/* A SB_USO — dez clubes de 2026 até a 25ª rodada — foi removida em set/26. Ela sustentava a
   afirmação de que utilização de atletas não tinha relação com pontos, e essa afirmação
   estava errada: a amostra era truncada no topo da tabela, onde a rotatividade não aparece.
   Com as 100 clube-temporada de `SB_CLUBES` a relação existe e é forte. Veja sbBlocoUso(). */
const SB_COMPLETAS = [2022, 2023, 2024, 2025];   /* 2026 está em andamento: fica fora das médias */
let sbAno = 2026;

/* pos, clube, J, V, E, D, GP, GC  ->  objeto com pontos e saldo calculados */
function sbLinha(r) {
  const [pos, clube, j, v, e, d, gp, gc] = r;
  return { pos, clube, j, v, e, d, gp, gc, sg: gp - gc, pts: v * 3 + e };
}
function sbAnoDados(ano) { return SB_TABELAS[ano].map(sbLinha); }
const sbMedia = xs => xs.reduce((a, b) => a + b, 0) / (xs.length || 1);

/* Correlação de Pearson. Existe aqui para responder "empate ajuda ou atrapalha?" com um
   número, em vez de com opinião. */
function sbCorr(xs, ys) {
  const mx = sbMedia(xs), my = sbMedia(ys);
  let num = 0, dx = 0, dy = 0;
  xs.forEach((x, i) => { const a = x - mx, b = ys[i] - my; num += a * b; dx += a * a; dy += b * b; });
  return (dx && dy) ? num / Math.sqrt(dx * dy) : 0;
}

/* ---------- o que as tres bases mediram, ligado a classificacao ----------

   `SB_CLUBES` (static/sb_clubes.js) traz 100 clube-temporada com o que foi MEDIDO em cada
   um: jogo a jogo do Wyscout, dados por atleta do Wyscout e elencos do Transfermarkt. Aqui
   ele encontra a classificacao da SB_TABELAS e vira uma linha so por clube-temporada.

   Nada de media ou correlacao vem pronto de la — tudo o que a tela afirma e calculado
   abaixo, pelo mesmo principio que rege a aba desde o comeco: o dado e a fonte, o texto e
   consequencia. */
let _sbLigado = null;
function sbLigado() {
  if (_sbLigado) return _sbLigado;
  if (typeof SB_POR_CLUBE === 'undefined') return (_sbLigado = []);
  const tab = {};
  Object.keys(SB_TABELAS).forEach(ano => sbAnoDados(+ano).forEach(l => { tab[ano + '|' + l.clube] = l; }));
  _sbLigado = SB_POR_CLUBE.map(m => {
    const t = tab[m.ano + '|' + m.clube];
    if (!t) return null;
    const o = Object.assign({}, m, t);
    o.gpJogo = t.gp / t.j; o.gcJogo = t.gc / t.j;
    o.ptsJogo = t.pts / t.j;
    /* REACAO = o que sobra DEPOIS de descontar o ritmo do proprio clube. Sem o desconto,
       "pontos no jogo seguinte a uma derrota" so repete que quem ganha mais tambem ganha
       mais depois de perder. `reacaoV` e o controle: se o excedente depois de VENCER for
       negativo na mesma medida, o que se mede e reversao a media, nao carater. */
    o.reacaoD = o.ptsAposD - o.ptsJogo;
    o.reacaoV = o.ptsAposV - o.ptsJogo;
    /* (reacaoD/reacaoV ficaram sem uso na aba desde o item A-03: o controle certo nao e o
       ritmo, e sim a permutacao abaixo. Continuam aqui porque outro bloco pode querer o
       contraste — e o comentario acima descreve o que se PENSAVA medir, nao o que a tela
       diz hoje.) */
    /* O MESMO EXCEDENTE, agora contra o acaso em vez de contra o ritmo — e o ritmo nao era
       o controle certo. O `esp*` e a media de SB_PERM_R permutacoes dos proprios resultados
       do clube (analisar_serieb.permutacao_sequencias): sufixo M = embaralhado dentro de
       mando, MT = dentro de mando x terco de forca do adversario. `gapMando` e o que separa
       perder em casa de perder fora, e `gapAcaso` e o que a permutacao com mando ja previa
       para esse mesmo par — os dois juntos sao o que derruba a "reacao".
       NULO COM GUARDA: `ptsAposDcasa` e nulo em quem nao perdeu nenhuma em casa, e em JS
       `x - null` e `x - 0`. Sem o teste explicito, esse clube entraria na conta com o gap
       inteiro no lugar de ficar de fora. */
    o.resSemVencer = o.semVencer - o.espSemVencer;
    o.resSemVencerMT = o.semVencer - o.espSemVencerMT;
    o.resVitSeguidas = o.vitSeguidas - o.espVitSeguidas;
    o.excAposD = o.ptsAposD - o.espAposD;
    o.excAposDM = o.ptsAposD - o.espAposDM;
    o.excAposDMT = o.ptsAposD - o.espAposDMT;
    o.excAposV = o.ptsAposV - o.espAposV;
    o.excAposVM = o.ptsAposV - o.espAposVM;
    o.gapMando = o.ptsAposDcasa == null ? NaN : o.ptsAposDfora - o.ptsAposDcasa;
    o.gapAcaso = o.espAposDcasaM == null ? NaN : o.espAposDforaM - o.espAposDcasaM;
    /* Os dois denominadores vem do MESMO jogo a jogo do sb_clubes.js. `t.j - o.jCasa`
       misturaria o J da SB_TABELAS (38) com o jCasa contado no CSV, e erra em quatro
       clube-temporada que tem 37 jogos na base. */
    o.ppgCasa = o.ptsCasa / o.jCasa;
    o.ppgFora = o.ptsFora / o.jFora;
    o.xgRem = o.xg / o.rem; o.xgRemCon = o.xgCon / o.remCon;
    o.bpConv = o.bpRem / o.bp * 100;
    o.bpGols = o.cabeca + o.penCon;            /* teto para gol de bola parada — veja sbBlocoGolsParada */
    o.bpPct = o.bpGols / t.gp * 100;
    o.xgSaldo = o.xg - o.xgCon;
    /* DISPONIBILIDADE dos mesmos onze. `pj11` e a media de partidas jogadas pelos 11 mais
       usados e `jogosBase` e quantas partidas daquele clube-temporada a base cobre — 37 e
       nao 38 em quatro das completas. Dividir AQUI, e nao no Python, e o que mantem o
       percentual da tela saindo do dado medido: se uma partida entrar na base, este numero
       se corrige sozinho. */
    o.pj11Pct = o.pj11 / o.jogosBase * 100;
    o.finaliza = (o.gpJogo - o.xg) * t.j;          /* gols acima do esperado, na temporada */
    o.defende = (o.xgCon - o.gcJogo) * t.j;        /* gols sofridos abaixo do esperado */
    /* `valTot` e a soma dos quatro setores e FECHA com `valor`: desde 12/09/2026 os dois
       saem do mesmo `valor_eur` do Transfermarkt, que tem valor POR TEMPORADA. Ate ali os
       setores vinham da coluna "Valor de mercado" do Wyscout, que e um snapshot do dia da
       exportacao — 489 dos 558 atletas com duas temporadas ou mais carregavam la o mesmo
       valor em todas, ou seja o retrato de 2026 colado no elenco de 2022. A soma continua
       escrita aqui so para deixar a conta das fatias explicita. */
    o.valTot = o.valDef + o.valMeio + o.valAtq + o.valGol;
    o.shDef = o.valDef / o.valTot * 100; o.shAtq = o.valAtq / o.valTot * 100;
    o.shMeio = o.valMeio / o.valTot * 100;
    /* Base de lesoes: as duas unicas contas que ela permite. `lesCob` e a fatia do plantel
       que tem FICHA no Transfermarkt — a variavel que denuncia a base, porque ela sozinha
       anda com a tabela e com o dinheiro. `lesPorFicha` e a coorte de cobertura constante:
       dias de desfalque divididos so pelos atletas que tem ficha, para o clube com mais
       fichas preenchidas nao parecer o clube com mais lesao. Veja sbLesaoQuadro(). */
    o.lesCob = o.lesFicha / o.plantel * 100;
    o.lesPorFicha = o.lesFicha ? o.lesDias / o.lesFicha : 0;
    /* --- a base de lesoes, que so entra para ser recusada (ver sbBlocoLesoes) ---
       `lesCobPct` e a fatia do plantel COM FICHA no Transfermarkt: e o denominador que
       transforma "a base tem vies" em conta. O Math.max(1, ...) e cinto de seguranca: hoje
       o menor `lesCob` dos 100 e 3, mas uma divisao por zero aqui viraria Infinity dentro
       do sbPostos e ordenaria a tabela inteira errado, sem erro no console. */
    o.lesCobPct = o.lesCob / o.plantel * 100;
    o.lesPorCob = o.lesDias / Math.max(1, o.lesCob);
    o.faixa = t.pos <= 4 ? 'sobe' : (t.pos >= 17 ? 'cai' : 'meio');
    return o;
  }).filter(Boolean);
  return _sbLigado;
}
/* So as temporadas completas entram em media e correlacao. 2026 esta em andamento. */
function sbComp() { return sbLigado().filter(x => SB_COMPLETAS.includes(x.ano)); }

/* Posto dentro da propria temporada. Existe porque uma Série B de 1,01 gol por jogo e
   outra de 1,11 nao sao o mesmo campeonato: comparar numero bruto entre anos mistura o
   clube com a inflacao de gols do ano. `menorMelhor` para gols sofridos e afins. */
function sbPostos(linhas, campo, menorMelhor) {
  const por = {};
  linhas.forEach(x => { (por[x.ano] = por[x.ano] || []).push(x); });
  const fora = new Map();
  Object.values(por).forEach(g => {
    const ord = g.slice().sort((a, b) => menorMelhor ? a[campo] - b[campo] : b[campo] - a[campo]);
    /* EMPATE VIRA MEDIA, nao ordem de chegada. Dois clubes com os mesmos gols sofridos
       receberiam 7 e 8 por sorteio, e o sorteio entrava na correlacao como se fosse dado.
       Os dois recebem 7,5. E o que o pandas faz do lado de Python, e e por isso que os
       numeros da tela batem com os do analisar_serieb.py. */
    let i = 0;
    while (i < ord.length) {
      let k = i;
      while (k + 1 < ord.length && ord[k + 1][campo] === ord[i][campo]) k++;
      const medio = (i + k) / 2 + 1;
      for (let m = i; m <= k; m++) fora.set(ord[m], medio);
      i = k + 1;
    }
  });
  return fora;
}
/* Correlacao entre o posto do indicador e o posto na tabela. +1 seria relacao perfeita. */
function sbRho(campo, menorMelhor) {
  const L = sbComp();
  const p = sbPostos(L, campo, menorMelhor), q = sbPostos(L, 'pos', true);
  return sbCorr(L.map(x => p.get(x)), L.map(x => q.get(x)));
}
function sbPorFaixa(campo) {
  const f = { sobe: [], meio: [], cai: [] };
  sbComp().forEach(x => f[x.faixa].push(x[campo]));
  return { sobe: sbMedia(f.sobe), meio: sbMedia(f.meio), cai: sbMedia(f.cai) };
}

/* Que fatia do plantel tem valor publicado no Transfermarkt. E a ressalva de todo numero de
   dinheiro desta aba: quem nao tem valor entra como ZERO na soma, entao o valor do elenco —
   o total e o de cada setor — e piso, nao retrato completo. */
function sbCobValor() {
  const L = sbComp(), soma = f => L.reduce((a, x) => a + x[f], 0);
  return soma('comValor') / soma('plantel') * 100;
}

/* Os indicadores do quadro geral.

   O ROTULO E UMA FRASE JA NA DIRECAO CERTA, e isso nao e estilo: e o que faz o grafico ser
   legivel. Antes estava escrito "gols sofridos (menos e melhor)", e quem le tinha de virar o
   sinal na cabeca a cada linha para saber se a barra grande era coisa boa. Agora esta
   "sofrer menos gols", e toda barra azul quer dizer a mesma coisa — mais disto, melhor
   posicao. As laranjas sao as poucas em que e o contrario.

   O terceiro item do par diz que o indicador e melhor quando e MENOR (o posto se inverte);
   o quarto marca as linhas que mudam o que se faz na pratica. */
const SB_INDICADORES = [
  ['pontos em casa', 'ptsCasa'], ['pontos fora', 'ptsFora'],
  ['sofrer menos gols', 'gcJogo', 1], ['marcar mais gols', 'gpJogo'],
  ['passar em branco menos vezes', 'branco', 1], ['jogos sem sofrer gol', 'cs'],
  ['€ parados na DEFESA', 'valDef'], ['conceder menos xG', 'xgCon', 1],
  ['chutar de mais perto', 'dist', 1],
  ['concentrar minutos nos 11 de sempre', 'share11', 0, 1],
  ['criar mais xG', 'xg'], ['usar menos atletas', 'usados', 1],
  ['€ do elenco inteiro', 'valor'], ['bola parada virar remate', 'bpConv', 0, 1],
  ['fazer gol de cabeça', 'cabeca'], ['tocar mais na área', 'toques'],
  ['€ parados no MEIO', 'valMeio'], ['ganhar duelo aéreo', 'aereos'],
  ['acertar o alvo no chute', 'remBal'], ['pressionar mais alto (PPDA)', 'ppda', 1],
  ['€ parados no ATAQUE', 'valAtq'],
  ['% do orçamento na DEFESA', 'shDef'],
  ['% do orçamento no ATAQUE', 'shAtq'],
  ['acertar cruzamentos', 'cruzPct'], ['ter mais posse de bola', 'posse'],
  ['dar minutos a estrangeiros', 'minEstr'], ['cometer menos faltas', 'faltas', 1],
  ['acertar mais passes', 'passePct'], ['ter um time mais jovem', 'idade', 1],
  /* fisico, do SkillCorner — entra na mesma regua que o resto, senao fica num bloco
     isolado e ninguem compara "correr" com "ter goleiro bom" */
  ['dar mais sprints por 90', 'sprintQtd', 0, 1], ['correr mais metros por 90', 'dist90'],
  ['ter pico de velocidade maior', 'psv99'],
];

/* Quantos dos 16 que subiram estavam no top-4 daquele indicador. Serve para nao confundir
   "anda junto" com "prevê": o saldo de xG anda junto e acerta 7; o saldo de gols, 11. */
function sbTop4(campo, menorMelhor) {
  let n = 0;
  SB_COMPLETAS.forEach(ano => {
    const g = sbComp().filter(x => x.ano === ano);
    const top = g.slice().sort((a, b) => menorMelhor ? a[campo] - b[campo] : b[campo] - a[campo]).slice(0, 4);
    n += top.filter(x => x.pos <= 4).length;
  });
  return n;
}

/* O mesmo clube em duas temporadas seguidas. E o unico jeito de perguntar se o que
   aconteceu num ano diz alguma coisa sobre o seguinte. */
function sbParesSeguidos(campo) {
  const L = sbComp(), porClube = {};
  L.forEach(x => { (porClube[x.clube] = porClube[x.clube] || []).push(x); });
  const a = [], b = [];
  Object.values(porClube).forEach(g => {
    g.sort((x, y) => x.ano - y.ano);
    for (let i = 0; i < g.length - 1; i++) {
      if (g[i + 1].ano === g[i].ano + 1) { a.push(g[i][campo]); b.push(g[i + 1][campo]); }
    }
  });
  return { n: a.length, r: sbCorr(a, b) };
}

/* ---------- desenho ---------- */

/* Barra horizontal com rotulo a esquerda e numero na ponta. O desenho e sempre o mesmo;
   muda o que entra. */
function sbBarra(rot, larg, valor, cor, y, esq, forte, opac) {
  const w = Math.max(2, larg);
  return '<text x="' + (esq - 8) + '" y="' + (y + 12) + '" text-anchor="end" class="sbx-rot' +
      (forte ? ' forte' : '') + '">' + esc(rot) + '</text>' +
    '<rect x="' + esq + '" y="' + y + '" width="' + w.toFixed(1) + '" height="15" rx="4" fill="' + cor + '"' +
      (opac ? ' opacity="' + opac + '"' : '') + '/>' +
    '<text x="' + (esq + w + 8).toFixed(1) + '" y="' + (y + 12) + '" class="sbx-num">' + valor + '</text>';
}

/* Tres barras (sobe / meio / cai) do mesmo indicador, normalizadas pelo maior dos tres. */
function sbTrio(rot, campo, fmt, y) {
  const m = sbPorFaixa(campo), max = Math.max(m.sobe, m.meio, m.cai), ESQ = 250, LARG = 300;
  const cor = { sobe: 'var(--sb-sobe)', meio: 'var(--sb-neutro)', cai: 'var(--sb-cai)' };
  return '<text x="0" y="' + (y + 12) + '" class="sbx-rot forte">' + esc(rot) + '</text>' +
    ['sobe', 'meio', 'cai'].map((f, i) =>
      sbBarra('', m[f] / max * LARG, fmt(m[f]), cor[f], y + i * 19, ESQ)).join('');
}

/* ---------- os blocos novos da aba ---------- */

const sbPc = (a, b) => (a / b - 1) * 100;                 /* quanto A supera B, em % */
const sbN1 = x => x.toFixed(1).replace('.', ',');
const sbN2 = x => x.toFixed(2).replace('.', ',');
const sbN2s = x => (x < 0 ? '−' : '+') + sbN2(Math.abs(x));   /* com sinal: para residuo */
const sbN0 = x => Math.round(x).toLocaleString('pt-BR');
const sbMi = x => (x / 1e6).toFixed(1).replace('.', ',');

/* De onde vem a vantagem: a cadeia remate -> qualidade -> xG -> gol, elo por elo.
   E o bloco mais importante da aba, porque e o unico que mostra que o vao esta quase todo
   no ultimo elo — aquele que nao se contrata. */
function sbBlocoCadeia() {
  const s = {}, c = {};
  ['rem', 'xgRem', 'xg', 'gpJogo', 'remCon', 'xgRemCon', 'xgCon', 'gcJogo'].forEach(k => {
    const m = sbPorFaixa(k); s[k] = m.sobe; c[k] = m.cai;
  });
  const atq = [['remates por jogo', sbPc(s.rem, c.rem)],
               ['qualidade da chance', sbPc(s.xgRem, c.xgRem)],
               ['= chances criadas (xG)', sbPc(s.xg, c.xg)],
               ['GOLS', sbPc(s.gpJogo, c.gpJogo)]];
  const def = [['remates sofridos', sbPc(s.remCon, c.remCon)],
               ['qualidade concedida', sbPc(s.xgRemCon, c.xgRemCon)],
               ['= chances concedidas (xG)', sbPc(s.xgCon, c.xgCon)],
               ['GOLS SOFRIDOS', sbPc(s.gcJogo, c.gcJogo)]];
  const ESQ = 252, ESC = 4.6;
  /* o elo final vai em cor cheia; os anteriores, cada vez mais claros — a leitura que se
     quer e "a barra cresce ate o ultimo elo", nao quatro series diferentes */
  const OPAC = [0.45, 0.6, 0.75, 1];
  const linhas = (lista, y0) => lista.map((l, i) =>
    sbBarra(l[0], Math.abs(l[1]) * ESC, (l[1] > 0 ? '+' : '−') + sbN1(Math.abs(l[1])) + '%',
      'var(--sb-sobe)', y0 + i * 22, ESQ, i === 3, OPAC[i])).join('');
  return '<div class="sb-bloco">' +
    '<span class="sb-rot">De onde vem a vantagem de quem sobe</span>' +
    '<div class="sb-tela"><svg viewBox="0 0 620 230" class="sb-svg">' +
      '<text x="0" y="10" class="sbx-tit">ATAQUE — quanto quem sobe supera quem cai</text>' +
      '<line x1="' + ESQ + '" y1="16" x2="' + ESQ + '" y2="104" class="sbx-eixo"/>' +
      linhas(atq, 18) +
      '<text x="0" y="128" class="sbx-tit">DEFESA — quanto quem sobe reduz</text>' +
      '<line x1="' + ESQ + '" y1="134" x2="' + ESQ + '" y2="222" class="sbx-eixo"/>' +
      linhas(def, 136) +
    '</svg></div>' +
    '<p class="sb-nota"><b>Dois terços do vão estão no último elo.</b> Do +' + sbN1(sbPc(s.gpJogo, c.gpJogo)) +
    '% de gols, só +' + sbN1(sbPc(s.xg, c.xg)) + ' vêm de criar mais — o resto é finalização. Na defesa, ' +
    'dos ' + sbN1(sbPc(s.gcJogo, c.gcJogo)) + '% de gols sofridos, ' + sbN1(sbPc(s.xgCon, c.xgCon)) +
    ' vêm de conceder menos e menos perigoso; o resto acontece depois do chute — e o bloco ' +
    'seguinte abre esse resto em dois: acertar o alvo e converter o que foi ao alvo.</p>' +
    '</div>';
}

/* ---------- A-08: os dois elos que ficavam escondidos dentro de "finalizacao" ----------

   A cadeia da §2 para em xG e joga tudo o que acontece DEPOIS do chute num so balde.
   Aqui o balde e aberto numa cadeia fechada e multiplicativa, que reconstroi o gol:

       gols por jogo  =  remates  x  % que vai ao alvo  x  gol por chute no alvo

   Tres decisoes que mudam o que a tela diz, e por isso estao escritas:

   1. ALVO SOFRIDO SAI DA LINHA DO ADVERSARIO. O jogo a jogo tem duas medidas para a mesma
      coisa: a coluna "Remates contra no alvo" da propria linha do clube e o "Remates a
      baliza" que o adversario registrou naquele mesmo jogo. Elas nao sao a mesma medida —
      a primeira conta mais chutes — e `remates_contra` ja vinha da linha do adversario.
      `alvoCon` segue a mesma fonte; `alvoConProp` viaja junto so para a tela poder mostrar
      o tamanho da divergencia em vez de afirma-la.

   2. CADA ELO VEM COM CONFIABILIDADE. Uma temporada tem cerca de 150 chutes no alvo por
      clube: a conversao e uma proporcao sobre esse punhado de tentativas, e boa parte da
      diferenca entre clubes e sorteio, nao time. A confiabilidade aqui e 1 menos a fracao
      da variancia observada que o ruido amostral da propria temporada explica — binomial
      para as razoes, dp jogo a jogo sobre o numero de jogos para as contagens (e dai vem
      a necessidade das colunas `dp*`). E a mesma ideia que `sbBlocoRepetivel` (A-09)
      aplica aos indicadores do quadro geral, aqui aplicada aos elos da cadeia.

   3. A REPARTICAO E POR SHAPLEY, nao sequencial. A cadeia e multiplicativa: numa ordem
      "chutar" leva credito que noutra vai para "converter", e a soma dos elos isolados nao
      fecha com o vao. Shapley sobre as seis ordens fecha por construcao. */
const SB_A08_DP = { rem: 'dpRem', alvo: 'dpAlvo', remCon: 'dpRemCon', alvoCon: 'dpAlvoCon' };
const SB_A08_RAZAO = { pctAlvo: ['alvo', 'rem'], conv: ['gpJogo', 'alvo'],
                       pctAlvoCon: ['alvoCon', 'remCon'], convCon: ['gcJogo', 'alvoCon'] };
function sbA08Elo(x, elo) {
  const r = SB_A08_RAZAO[elo];
  return r ? x[r[0]] / x[r[1]] : x[elo];
}
/* Quanto da diferenca entre clubes se repetiria com outra temporada do mesmo time. */
function sbA08Conf(elo) {
  const L = sbComp(), v = L.map(x => sbA08Elo(x, elo)), mv = sbMedia(v);
  const varObs = v.reduce((a, b) => a + (b - mv) * (b - mv), 0) / (v.length - 1);
  const r = SB_A08_RAZAO[elo];
  const ruido = L.map((x, i) => r ? v[i] * (1 - v[i]) / (x[r[1]] * x.j)
                                  : x[SB_A08_DP[elo]] * x[SB_A08_DP[elo]] / x.j);
  return Math.max(0, 1 - sbMedia(ruido) / varObs);
}
function sbA08Rho(elo, menorMelhor) {
  const L = sbComp().map(x => Object.assign({}, x, { _a08: sbA08Elo(x, elo) }));
  const p = sbPostos(L, '_a08', menorMelhor), q = sbPostos(L, 'pos', true);
  return sbCorr(L.map(x => p.get(x)), L.map(x => q.get(x)));
}
function sbA08Media(elo, faixa) {
  return sbMedia(sbComp().filter(x => x.faixa === faixa).map(x => sbA08Elo(x, elo)));
}
/* O mesmo elo em duas temporadas SEGUIDAS do mesmo clube — a regua que a palavra "repete"
   invoca, e que nao e a mesma coisa que a confiabilidade dentro da temporada. */
function sbA08Pares(elo) {
  const L = sbComp(), por = {};
  L.forEach(x => { (por[x.clube] = por[x.clube] || []).push(x); });
  const a = [], b = [];
  Object.values(por).forEach(g => {
    g.sort((x, y) => x.ano - y.ano);
    for (let i = 0; i < g.length - 1; i++)
      if (g[i + 1].ano === g[i].ano + 1) { a.push(sbA08Elo(g[i], elo)); b.push(sbA08Elo(g[i + 1], elo)); }
  });
  return { n: a.length, r: sbCorr(a, b) };
}
const SB_A08_ORDENS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
function sbA08Shapley(sv, cv) {
  const P = v => v[0] * v[1] * v[2], fora = [0, 0, 0];
  SB_A08_ORDENS.forEach(o => {
    const cur = cv.slice();
    o.forEach(i => { const b = P(cur); cur[i] = sv[i]; fora[i] += P(cur) - b; });
  });
  return fora.map(x => x / 6);
}
/* Um lado da cadeia: valores das duas faixas, confiabilidade, vao bruto e vao encolhido. */
function sbA08Lado(elos, faixaAlta, faixaBase) {
  const J = sbMedia(sbComp().map(x => x.j));
  const sv = elos.map(e => sbA08Media(e, faixaAlta));
  const cv = elos.map(e => sbA08Media(e, faixaBase));
  const conf = elos.map(sbA08Conf);
  const bruto = sbA08Shapley(sv, cv).map(x => x * J);
  const enc = sbA08Shapley(elos.map((e, i) => cv[i] + conf[i] * (sv[i] - cv[i])), cv).map(x => x * J);
  return { sv, cv, conf, bruto, enc, J,
           soma: bruto.reduce((a, b) => a + b, 0), somaEnc: enc.reduce((a, b) => a + b, 0) };
}

const SB_A08_ATQ = [['chutar mais', 'rem'], ['acertar o alvo', 'pctAlvo'],
                    ['converter o que foi ao alvo', 'conv']];
const SB_A08_DEF = [['conceder menos chute', 'remCon'], ['conceder chute mais torto', 'pctAlvoCon'],
                    ['o adversário converter menos', 'convCon']];
const SB_A08_PISO = 0.30;   /* abaixo disto o elo vai hachurado: nao e achado, e sorteio */

function sbBlocoAposChute() {
  const A = sbA08Lado(SB_A08_ATQ.map(e => e[1]), 'sobe', 'cai');
  const D = sbA08Lado(SB_A08_DEF.map(e => e[1]), 'cai', 'sobe');
  const ESQ = 262, ESC = 300 / Math.max.apply(null, A.bruto.concat(D.bruto));
  const linhas = (defs, P, y0) => defs.map(([rot, elo], i) => {
    const y = y0 + i * 42, wb = Math.max(2, P.bruto[i] * ESC), we = Math.max(2, P.enc[i] * ESC);
    const hach = P.conf[i] < SB_A08_PISO;
    return '<text x="' + (ESQ - 8) + '" y="' + (y + 11) + '" text-anchor="end" class="sbx-rot forte">' +
        esc(rot) + '</text>' +
      '<text x="' + (ESQ - 8) + '" y="' + (y + 25) + '" text-anchor="end" class="sbx-pq">sinal da temporada: ' +
        sbN2(P.conf[i]) + (hach ? ' · NÃO-ACHADO' : '') + '</text>' +
      '<rect x="' + ESQ + '" y="' + y + '" width="' + wb.toFixed(1) + '" height="13" rx="3" ' +
        'fill="var(--sb-sobe)" opacity="0.34"/>' +
      '<text x="' + (ESQ + wb + 7).toFixed(1) + '" y="' + (y + 11) + '" class="sbx-num">' +
        sbN1(P.bruto[i]) + '</text>' +
      '<rect x="' + ESQ + '" y="' + (y + 15) + '" width="' + we.toFixed(1) + '" height="13" rx="3" ' +
        'fill="var(--sb-sobe)"/>' +
      (hach ? '<rect x="' + ESQ + '" y="' + (y + 15) + '" width="' + we.toFixed(1) +
        '" height="13" rx="3" fill="url(#sbHachA08)"/>' : '') +
      '<text x="' + (ESQ + we + 7).toFixed(1) + '" y="' + (y + 26) + '" class="sbx-num">' +
        sbN1(P.enc[i]) + '</text>';
  }).join('');
  /* o elo mais fragil, para a nota nao precisar saber de cor qual e */
  const todos = SB_A08_ATQ.concat(SB_A08_DEF).map(([rot, elo]) => ({ rot, c: sbA08Conf(elo) }))
    .sort((a, b) => a.c - b.c);
  const abaixo = todos.filter(x => x.c < SB_A08_PISO);
  const rhoConv = sbA08Rho('conv'), teto = Math.sqrt(sbA08Conf('conv'));
  const golsSobe = sbA08Media('gpJogo', 'sobe'), golsCai = sbA08Media('gpJogo', 'cai');
  const vaoReal = (golsSobe - golsCai) * A.J;
  return '<div class="sb-bloco">' +
    '<span class="sb-rot">Os dois elos depois do chute — e quanto de cada um se repete</span>' +
    '<div class="sb-leg"><span><i style="background:var(--sb-sobe);opacity:.34"></i>vão bruto, em gols na temporada</span>' +
    '<span><i style="background:var(--sb-sobe)"></i>só a parte que se repete</span></div>' +
    '<div class="sb-tela"><svg viewBox="0 0 620 300" class="sb-svg">' +
      '<defs><pattern id="sbHachA08" width="6" height="6" patternUnits="userSpaceOnUse" ' +
        'patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" ' +
        'stroke="var(--fundo2)" stroke-width="3"/></pattern></defs>' +
      '<text x="0" y="10" class="sbx-tit">ATAQUE — os ' + sbN1(A.soma) + ' gols que separam, repartidos</text>' +
      '<line x1="' + ESQ + '" y1="16" x2="' + ESQ + '" y2="140" class="sbx-eixo"/>' +
      linhas(SB_A08_ATQ, A, 18) +
      '<text x="0" y="166" class="sbx-tit">DEFESA — o vão de gols sofridos, repartido</text>' +
      '<line x1="' + ESQ + '" y1="172" x2="' + ESQ + '" y2="296" class="sbx-eixo"/>' +
      linhas(SB_A08_DEF, D, 174) +
    '</svg></div>' +
    '<p class="sb-nota"><b>A cadeia fecha: gols = remates × % que vai ao alvo × gol por chute no alvo.</b> ' +
    'Quem sobe faz ' + sbN2(golsSobe) + ' gol por jogo e quem cai ' + sbN2(golsCai) + ' — ' + sbN1(vaoReal) +
    ' gols em ' + sbN0(A.J) + ' jogos. Repartindo esse vão pelos três elos (Shapley sobre as seis ordens, ' +
    'porque numa cadeia multiplicativa a ordem muda quem leva o crédito): <b>' + sbN1(A.bruto[0]) +
    '</b> gols por chutar mais, <b>' + sbN1(A.bruto[1]) + '</b> por acertar mais o alvo (' +
    sbN1(A.sv[1] * 100) + '% contra ' + sbN1(A.cv[1] * 100) + '%) e <b>' + sbN1(A.bruto[2]) +
    '</b> por converter o que foi ao alvo (' + sbN1(A.sv[2] * 100) + '% contra ' + sbN1(A.cv[2] * 100) +
    '%). Do lado de lá é o mesmo desenho: quem cai sofre ' + sbN1(D.bruto[0]) + ' gols a mais por conceder ' +
    'mais chute, ' + sbN1(D.bruto[1]) + ' por conceder chute mais certeiro e ' + sbN1(D.bruto[2]) +
    ' porque o adversário converte ' + sbN1(D.sv[2] * 100) + '% do que vai ao alvo contra ' +
    sbN1(D.cv[2] * 100) + '%.</p>' +
    '<p class="sb-nota"><b>A barra cheia é o que sobra quando se desconta o acaso da temporada.</b> ' +
    'Um clube termina a Série B com cerca de ' + sbN0(sbMedia(sbComp().map(x => x.alvo)) * A.J) +
    ' chutes no alvo: a conversão é uma proporção sobre isso, e <b>' + sbN0((1 - sbA08Conf('conv')) * 100) + '% da diferença ' +
    'entre clubes nesse número é ruído amostral</b>, não time. Encolhendo cada elo pela fatia que ' +
    'não é sorteio das 38 partidas, o vão de ataque cai de ' + sbN1(A.soma) + ' para <b>' + sbN1(A.somaEnc) + ' gols</b> e o de ' +
    'defesa de ' + sbN1(D.soma) + ' para <b>' + sbN1(D.somaEnc) + '</b>. O elo da conversão, que sozinho ' +
    'valia ' + sbN1(A.bruto[2]) + ' gols, vale ' + sbN1(A.enc[2]) + '. <b>Isto não é previsão</b>: é o TETO do que ' +
    'poderia repetir — a parte do vão que não é sorteio dentro da própria temporada. O que o mesmo ' +
    'clube de fato repete no ano seguinte é menos, e a Ressalva 4 põe o número.</p>' +
    '<p class="sb-nota"><b>Ressalva 1 — o último elo é circular.</b> A conversão anda com a tabela a <b>' +
    sbN2(rhoConv) + '</b>, e o teto que a própria confiabilidade permite é <b>' + sbN2(teto) + '</b>. ' +
    'Correlação observada acima do teto de atenuação não é relação forte: é o gol aparecendo <b>dos dois ' +
    'lados da conta</b> na mesma temporada — ele está no numerador da conversão e é o que põe o clube na ' +
    'posição. Leia o elo como descrição do que aconteceu, nunca como alavanca.</p>' +
    '<p class="sb-nota"><b>Ressalva 2 — qual chute no alvo sofrido.</b> O jogo a jogo tem duas medidas ' +
    'para a mesma coisa, e elas discordam: a coluna da própria linha do clube dá <b>' +
    sbN2(sbMedia(sbComp().map(x => x.alvoConProp))) + '</b> chutes no alvo sofridos por jogo e o ' +
    '"remates à baliza" que o <b>adversário</b> registrou no mesmo jogo dá <b>' +
    sbN2(sbMedia(sbComp().map(x => x.alvoCon))) + '</b>. Esta seção usa a linha do adversário, que é a ' +
    'mesma fonte de onde já saíam os remates sofridos — misturar as duas faria a conversão sofrida ser ' +
    'dividida por um denominador de outra régua. Pela coluna da própria linha, o alvo sofrido de quem sobe ' +
    'seria ' + sbN2(sbMedia(sbComp().filter(x => x.faixa === 'sobe').map(x => x.alvoConProp))) + ' contra ' +
    sbN2(sbMedia(sbComp().filter(x => x.faixa === 'cai').map(x => x.alvoConProp))) + ' — o desenho não ' +
    'muda, o nível muda.</p>' +
    '<p class="sb-nota"><b>Ressalva 3 — a linha do não-achado.</b> Elo com confiabilidade abaixo de ' +
    sbN2(SB_A08_PISO) + ' vai hachurado e não deve ser lido como achado. ' +
    (abaixo.length
      ? '<b>' + abaixo.length + ' ' + (abaixo.length === 1 ? 'elo ficou' : 'elos ficaram') + ' abaixo: ' +
        abaixo.map(x => esc(x.rot) + ' (' + sbN2(x.c) + ')').join(', ') + '.</b>'
      : 'Nenhum elo ficou abaixo dela nesta rodada de dados — o mais frágil é <b>' + esc(todos[0].rot) +
        '</b>, com ' + sbN2(todos[0].c) + '. Mas passar da linha por pouco não vira achado firme: ' +
        'os quatro elos de pontaria e conversão ficam entre ' + sbN2(todos[0].c) + ' e ' +
        sbN2(todos[3].c) + ', ou seja <b>mais da metade do que medem é sorteio de temporada</b>.') +
    ' O ruído das razões é binomial, que supõe a mesma chance de acerto em toda partida; se a chance ' +
    'varia de jogo para jogo, a confiabilidade impressa nas quatro razões é teto, e os dois elos de ' +
    'pontaria encostam na linha em vez de passar dela.' +
    '</p>' +
    '<p class="sb-nota"><b>O que sobra como alavanca é o volume, não a pontaria.</b> Conceder menos chute ' +
    'no alvo — ' + sbN2(sbA08Media('alvoCon', 'sobe')) + ' por jogo de quem sobe contra ' +
    sbN2(sbA08Media('alvoCon', 'cai')) + ' de quem cai — anda com a tabela a <b>' +
    sbN2(sbA08Rho('alvoCon', true)) + '</b> e tem confiabilidade <b>' + sbN2(sbA08Conf('alvoCon')) +
    '</b>, bem acima da conversão sofrida (' + sbN2(sbA08Conf('convCon')) + '). Do lado do ataque, ' +
    'criar chute no alvo (' + sbN2(sbA08Media('alvo', 'sobe')) + ' contra ' + sbN2(sbA08Media('alvo', 'cai')) +
    ', confiabilidade ' + sbN2(sbA08Conf('alvo')) + ') se repete muito mais que converter. <b>Isso vale ' +
    'dentro de uma temporada; de um ano para o outro, não vale — veja a Ressalva 4.</b></p>' +
    '<p class="sb-nota"><b>Ressalva 4 — "se repete" aqui é DENTRO da temporada.</b> A régua acima mede ' +
    'quanto da diferença entre clubes não é sorteio das 38 partidas — a mesma pergunta que o painel ' +
    '"o que é medida e o que é ruído" faz aos indicadores do quadro geral. Ela não mede o que o mesmo ' +
    'clube repete no ano seguinte. Nos ' + sbA08Pares('conv').n + ' pares de temporadas seguidas do mesmo ' +
    'clube, conceder menos chute no alvo repete a <b>' + sbN2(sbA08Pares('alvoCon').r) + '</b>, ' +
    'converter a <b>' + sbN2(sbA08Pares('conv').r) + '</b> e conceder chute mais torto a <b>' +
    sbN2(sbA08Pares('pctAlvoCon').r) + '</b> — <b>nenhum elo, nem os de volume, se carrega de um ano ' +
    'para o outro</b>, e a ordem entre volume e pontaria nem se mantém. Leia as barras cheias como teto, ' +
    'nunca como plano de temporada. O bloco seguinte faz esse mesmo teste com finalização e xG.</p>' +
    '<p class="sb-nota sb-pe">* O "% que vai ao alvo" desta seção é <b>chutes no alvo ÷ chutes</b> da ' +
    'temporada inteira (' + sbN2(sbA08Rho('pctAlvo')) + ' com a tabela), e não a média das porcentagens ' +
    'jogo a jogo que a régua geral usa (' + sbN2(sbRho('remBal')) + '). Só a primeira multiplica de volta ' +
    'em gol. A soma dos três elos reconstrói ' + sbN1(A.soma) + ' dos ' + sbN1(vaoReal) + ' gols do vão ' +
    'real: a diferença é o produto das médias não ser a média dos produtos.</p>' +
    '</div>';
}

/* ---------- A-09 · o que e MEDIDA e o que e RUIDO ----------

   A pergunta: com o MESMO elenco, no MESMO ano, o indicador se repete de uma metade da
   temporada para a outra? E a pergunta que decide o que vai para o plano de elenco e o que
   vai para o rodape — e o teste que a aba ja tinha (`sbBlocoRepete`, 36 pares de temporadas
   seguidas) nao responde: ele exclui POR CONSTRUCAO todo mundo que subiu e todo mundo que
   caiu, porque no ano seguinte o clube nao esta mais na Serie B.

   COMO O NUMERO SAI. Nao e um sorteio de metades. Sortear metades e corrigir por
   Spearman-Brown e a versao artesanal disto: com 60 sorteios o numero converge para uma
   conta fechada, e o desvio entre um sorteio e outro chega a 0,13 em `finaliza` — grande
   demais para virar manchete. A conta fechada e a de sempre em confiabilidade: dentro de
   cada temporada, o espalhamento dos 20 clubes tem duas partes — clube de verdade e vaivem
   do jogo a jogo. Se `entre` e a variancia das medias dos 20 clubes e `erro` e a media de
   (variancia jogo a jogo do clube / numero de jogos dele), entao

       repete = 1 − erro / entre

   e a fatia do espalhamento que e clube, nao sorte. Conferida contra 200 sorteios de
   metades balanceadas por mando (posto dentro do ano, corrigido por Spearman-Brown): a
   ORDEM dos 22 indicadores e praticamente a mesma (0,98 de correlacao de posto), nenhum se
   afasta mais de 0,08 e 13 dos 22 ficam dentro de 0,03 — o pior e `bpConv` (0,42 fechada
   contra 0,35 sorteada). Nao ha aqui promessa de que uma das duas estime sistematicamente
   mais alto que a outra: em dado sintetico de confiabilidade CONHECIDA as duas erram para
   baixo juntas, com menos de 0,02 entre elas, e no dado real a direcao da diferenca muda
   conforme como as metades sao sorteadas. O que se sustenta e a ordem e a conclusao.

   A variancia jogo a jogo e calculada DENTRO DE CADA MANDO (casa e fora separados, depois
   somadas as somas de quadrados). Jogar em casa e jogar fora nao e ruido: e um vaivem que
   se cancela sozinho, porque todo clube joga 19 e 19. Contar isso como erro rebaixaria de
   graca todo indicador sensivel a mando.

   O que viaja do Python: `SB_REPETE`, com media, variancia, n e as duas metades de turno de
   cada clube-temporada. Tudo o que vai para a tela — confiabilidade, intervalo, teto,
   partidas para 0,70 — e contado aqui. */

/* Os 18 indicadores do quadro geral (SB_INDICADORES) que o jogo a jogo consegue medir em
   meia temporada. Rotulo e campo sao COPIA do SB_INDICADORES de proposito: e o mesmo campo
   que alimenta a coluna "anda com a tabela", por `sbRho`. Os que NAO admitem o teste saem
   por diferenca, em `sbRepCinza()` — assim nao ha lista paralela para envelhecer. */
const SB_REP_LISTA = [
  ['pontos em casa', 'ptsCasa', 0], ['pontos fora', 'ptsFora', 0],
  ['sofrer menos gols', 'gcJogo', 1], ['marcar mais gols', 'gpJogo', 0],
  ['passar em branco menos vezes', 'branco', 1], ['jogos sem sofrer gol', 'cs', 0],
  ['conceder menos xG', 'xgCon', 1], ['chutar de mais perto', 'dist', 1],
  ['criar mais xG', 'xg', 0], ['bola parada virar remate', 'bpConv', 0],
  ['tocar mais na área', 'toques', 0], ['ganhar duelo aéreo', 'aereos', 0],
  ['acertar o alvo no chute', 'remBal', 0], ['pressionar mais alto (PPDA)', 'ppda', 1],
  ['acertar cruzamentos', 'cruzPct', 0], ['ter mais posse de bola', 'posse', 0],
  ['cometer menos faltas', 'faltas', 1], ['acertar mais passes', 'passePct', 0],
];
function sbRepCinza() {
  return SB_INDICADORES.filter(l => !SB_REP_LISTA.some(x => x[1] === l[1])).map(l => l[0]);
}
function sbRepLinhas() {
  if (typeof SB_REPETE_POR_CLUBE === 'undefined') return [];
  return SB_REPETE_POR_CLUBE.filter(x => SB_COMPLETAS.includes(x.ano));
}
/* A confiabilidade do numero de temporada inteira. Ver o comentario grande acima. */
function sbRepRel(chave, linhas) {
  const L = linhas || sbRepLinhas(), rs = [];
  SB_COMPLETAS.forEach(a => {
    const g = L.filter(x => x.ano === a).map(x => x.m[chave]).filter(d => d && d.media !== null);
    if (g.length < 4) return;
    const mu = g.map(d => d.media), md = sbMedia(mu);
    const entre = mu.reduce((s, v) => s + (v - md) * (v - md), 0) / (mu.length - 1);
    const erro = sbMedia(g.map(d => d.vari / d.n));
    if (entre > 0) rs.push(Math.max(0, 1 - erro / entre));
  });
  return rs.length ? sbMedia(rs) : 0;
}
/* Quantos jogos entram no numero (38 quase sempre; 19 nos dois de mando). */
function sbRepN(chave) {
  const g = sbRepLinhas().map(x => x.m[chave]).filter(d => d && d.n);
  return g.length ? sbMedia(g.map(d => d.n)) : 38;
}
/* Quao diferentes os clubes sao neste indicador, medido em desvios de UM jogo. E a
   ressalva viva do painel: repetibilidade alta tambem e sinal de que os clubes se espalham
   muito, nao so de que a medida e limpa. */
function sbRepEspalha(chave) {
  const L = sbRepLinhas(), rs = [];
  SB_COMPLETAS.forEach(a => {
    const g = L.filter(x => x.ano === a).map(x => x.m[chave]).filter(d => d && d.media !== null);
    if (g.length < 4) return;
    const mu = g.map(d => d.media), md = sbMedia(mu);
    const entre = mu.reduce((s, v) => s + (v - md) * (v - md), 0) / (mu.length - 1);
    const dentro = sbMedia(g.map(d => d.vari));
    if (dentro > 0) rs.push(Math.sqrt(Math.max(0, entre - sbMedia(g.map(d => d.vari / d.n))) / dentro));
  });
  return rs.length ? sbMedia(rs) : 0;
}
/* Gerador pseudoaleatorio de semente FIXA (mulberry32). Sem semente o intervalo mudaria a
   cada F5, e uma tela que muda de numero sozinha e o oposto do que este painel defende. */
function sbRepAleatorio(semente) {
  let a = semente >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/* Erro-padrao por reamostragem CLUSTERIZADA POR CLUBE. O mesmo clube aparece em ate quatro
   temporadas, e essas quatro nao sao quatro observacoes independentes — Sport em 2022 e
   Sport em 2024 sao o mesmo estadio, a mesma base, quase o mesmo elenco. Reamostrar
   clube-temporada solto estreitaria o intervalo de mentira. Aqui sorteiam-se os CLUBES com
   reposicao e cada um entra com todas as suas temporadas. */
function sbRepErro(chave, reps) {
  const L = sbRepLinhas();
  const clubes = [...new Set(L.map(x => x.clube))], por = {};
  clubes.forEach(c => { por[c] = L.filter(x => x.clube === c); });
  const rnd = sbRepAleatorio(20260912), out = [];
  for (let i = 0; i < (reps || 400); i++) {
    const am = [];
    for (let k = 0; k < clubes.length; k++) {
      const g = por[clubes[Math.floor(rnd() * clubes.length)]];
      for (let j = 0; j < g.length; j++) am.push(g[j]);
    }
    out.push(sbRepRel(chave, am));
  }
  const m = sbMedia(out);
  return Math.sqrt(out.reduce((s, v) => s + (v - m) * (v - m), 0) / (out.length - 1));
}
/* Spearman-Brown: a correlacao entre duas METADES subestima o que a temporada inteira mede.
   So se aplica a r positivo — em r = −1 a formula divide por zero, e com r negativo o
   numero cru ja diz tudo o que ha para dizer: nao se repete. */
function sbRepSB(r) { return r > 0 ? 2 * r / (1 + r) : r; }
/* A segunda versao do teste: primeiro turno contra segundo, pelo posto DENTRO DO ANO, como
   todo o resto da aba. Nao e a mesma pergunta que a de cima — entre um turno e outro o
   clube troca de treinador, contrata e se machuca —, e e por isso que valem as duas.
   Com `junto` a conta ignora o ano e joga as 80 num balaio so: serve para MOSTRAR a
   armadilha, nao para publicar numero. */
function sbRepTurno(chave, junto) {
  const L = sbRepLinhas()
    .filter(x => x.m[chave] && x.m[chave].t1 !== null && x.m[chave].t2 !== null)
    .map(x => ({ ano: junto ? 0 : x.ano, a: x.m[chave].t1, b: x.m[chave].t2 }));
  if (L.length < 10) return NaN;
  const pa = sbPostos(L, 'a'), pb = sbPostos(L, 'b');
  return sbRepSB(sbCorr(L.map(x => pa.get(x)), L.map(x => pb.get(x))));
}
/* Quantas partidas seriam precisas para o indicador chegar a 0,70. E a Spearman-Brown ao
   contrario: da confiabilidade em n jogos volta-se a de UM jogo, e dela se pergunta quantos
   jogos faltam. Serve de traducao — "0,24" nao diz nada a ninguem; "275 partidas", sim. */
function sbRepJogos(rel, n, alvo) {
  if (!(rel > 0)) return Infinity;
  const r1 = rel / (n - (n - 1) * rel);
  return alvo * (1 - r1) / (r1 * (1 - alvo));
}
/* A media da liga naquele ano. Serve para mostrar quando a "estabilidade" de um indicador e,
   na verdade, um degrau entre temporadas. */
function sbRepMediaAno(chave, ano) {
  const g = sbRepLinhas().filter(x => x.ano === ano).map(x => x.m[chave]).filter(d => d && d.media !== null);
  return g.length ? sbMedia(g.map(d => d.media)) : 0;
}
/* Autoconferencia: "bola parada virar remate" entra neste painel como MEDIA DAS TAXAS de
   cada jogo, e no resto da aba como RAZAO DAS SOMAS da temporada. Nao sao a mesma conta;
   este numero diz o quanto se parecem, em vez de a tela jurar que se parecem. */
function sbRepBpConfere() {
  const mapa = {};
  sbRepLinhas().forEach(x => { if (x.m.bpConv.media !== null) mapa[x.ano + '|' + x.clube] = x.m.bpConv.media; });
  const g = sbComp().filter(x => mapa[x.ano + '|' + x.clube] !== undefined);
  return sbCorr(g.map(x => x.bpConv), g.map(x => mapa[x.ano + '|' + x.clube]));
}

/* O desequilibrio de mando do corte par/impar, clube a clube. */
function sbRepParImpar() {
  const L = sbRepLinhas().map(x => Math.abs(2 * x.casaEmPar - x.jogosCasa));
  return { media: sbMedia(L), max: Math.max(...L), zero: L.filter(d => d === 0).length,
           seis: L.filter(d => d >= 6).length, n: L.length };
}
/* A regua do paragrafo acima: quanto desequilibrio de mando o corte par/impar teria POR
   PURO ACASO, se cada jogo em casa caisse em rodada par ou impar no cara ou coroa. E
   E|2k − c| com k ~ Binomial(c, 1/2), que fecha em c × C(c−1, ⌊(c−1)/2⌋) / 2^(c−1). Sem
   esta regua "6,3 jogos" nao se le; com ela, da para dizer quanto o calendario piora.
   (Nao se pergunta quantos cortes saem EQUILIBRADOS: com 19 jogos em casa, |2k − 19| e
   sempre impar e o zero e aritmeticamente impossivel — seria tautologia, nao medida.) */
function sbRepAcaso() {
  return sbMedia(sbRepLinhas().map(x => {
    const c = x.jogosCasa;
    let lb = 0;
    for (let i = 1; i <= Math.floor((c - 1) / 2); i++) lb += Math.log(c - i) - Math.log(i);
    return c * Math.exp(lb - (c - 1) * Math.LN2);
  }));
}

/* O painel nao depende do ano escolhido no seletor, e custa uns 200 ms (18 indicadores x 400
   reamostragens). `sbRender()` roda a cada clique de ano: sem este cache, cada clique pagava
   de novo. */
let _sbRepBloco = null;
function sbBlocoRepetivel() {
  if (_sbRepBloco) return _sbRepBloco;
  const relPts = sbRepRel('pts');
  const itens = SB_REP_LISTA.map(([rot, campo, menor]) => {
    const rel = sbRepRel(campo), n = sbRepN(campo);
    return { rot, campo, rel, n, menor,
      rho: Math.abs(sbRho(campo, !!menor)), erro: sbRepErro(campo),
      teto: Math.sqrt(rel * relPts), turno: sbRepTurno(campo),
      jogos: sbRepJogos(rel, n, 0.7) };
  }).sort((a, b) => b.rel - a.rel);
  const estoura = itens.filter(x => x.rho > x.teto * 1.05).map(x => x.rot);
  /* O que sobra como plano: repete acima de 0,50, anda com a tabela acima de 0,50 e NAO e
     pedaco do proprio resultado (nao estoura o teto). */
  const plano = itens.filter(x => x.rel >= 0.5 && x.rho >= 0.5 && x.rho <= x.teto * 1.05).map(x => x.rot);
  const cinza = sbRepCinza();
  const pi = sbRepParImpar();
  const finJogos = sbRepJogos(sbRepRel('finaliza'), sbRepN('finaliza'), 0.7);

  const ESQ = 196, A0 = 206, B0 = 396, ESC = 132, ALT = 19;
  const alt = 22 + itens.length * ALT + 16;
  const svg = itens.map((it, i) => {
    const y = 22 + i * ALT;
    const wa = Math.max(2, it.rho * ESC), wb = Math.max(2, it.rel * ESC);
    const lo = Math.max(0, it.rel - 1.96 * it.erro) * ESC, hi = Math.min(1, it.rel + 1.96 * it.erro) * ESC;
    return '<text x="' + (ESQ - 8) + '" y="' + (y + 10) + '" text-anchor="end" class="sbx-rot">' +
        esc(it.rot) + '</text>' +
      '<rect x="' + A0 + '" y="' + (y + 1) + '" width="' + wa.toFixed(1) + '" height="12" rx="3" fill="var(--sb-' +
        (it.rho > it.teto * 1.05 ? 'cai' : 'i2') + ')"/>' +
      '<line x1="' + (A0 + it.teto * ESC).toFixed(1) + '" y1="' + y + '" x2="' +
        (A0 + it.teto * ESC).toFixed(1) + '" y2="' + (y + 14) + '" class="sbx-eixo" stroke-dasharray="2 2"/>' +
      '<text x="' + (A0 + wa + 6).toFixed(1) + '" y="' + (y + 10) + '" class="sbx-num">' + sbN2(it.rho) + '</text>' +
      '<rect x="' + B0 + '" y="' + (y + 1) + '" width="' + wb.toFixed(1) + '" height="12" rx="3" fill="var(--sb-i3)"/>' +
      '<line x1="' + (B0 + lo).toFixed(1) + '" y1="' + (y + 7) + '" x2="' + (B0 + hi).toFixed(1) +
        '" y2="' + (y + 7) + '" class="sbx-eixo"/>' +
      '<text x="' + (B0 + wb + 6).toFixed(1) + '" y="' + (y + 10) + '" class="sbx-num">' + sbN2(it.rel) + '</text>';
  }).join('');

  const tabela = itens.map(it =>
    '<tr><td>' + esc(it.rot) + '</td><td>' + sbN2(it.rel) + ' ± ' + sbN2(1.96 * it.erro) + '</td><td>' +
    (it.turno >= 0 ? sbN2(it.turno) : '−' + sbN2(Math.abs(it.turno))) + '</td><td>' +
    (isFinite(it.jogos) ? sbN0(it.jogos) : '—') + '</td></tr>').join('');

  return (_sbRepBloco = '<div class="sb-bloco">' +
    '<span class="sb-rot">O que é medida e o que é ruído · o mesmo elenco, no mesmo ano</span>' +
    '<p class="sb-nota"><b>A pergunta.</b> Metade da temporada de um clube contra a outra metade, com o ' +
    'mesmo elenco e o mesmo treinador: o indicador se repete? O que se repete é medida e pode virar meta ' +
    'de elenco; o que não se repete é vaivém de 38 domingos, e vira rodapé. <b>O número não sai de um ' +
    'sorteio de metades:</b> dentro de cada temporada o espalhamento dos 20 clubes tem duas partes — clube ' +
    'de verdade e vaivém do jogo a jogo —, e o que está publicado é a fatia que é clube (1 menos o erro ' +
    'dividido pelo espalhamento total), com o erro medido dentro de cada mando, porque jogar em casa e ' +
    'jogar fora não é ruído: todo clube joga 19 e 19. São os <b>' + itens.length +
    '</b> indicadores do quadro geral que o jogo a jogo consegue medir em meia temporada — os outros <b>' +
    cinza.length + '</b> não admitem o teste e estão listados no fim.</p>' +
    '<div class="sb-leg"><span><i style="background:var(--sb-i2)"></i>anda com a tabela</span>' +
    '<span><i style="background:var(--sb-i3)"></i>se repete dentro do ano</span>' +
    '<span><i class="q" style="background:var(--sb-cai)"></i>estoura o teto</span></div>' +
    '<div class="sb-tela"><svg viewBox="0 0 620 ' + alt + '" class="sb-svg">' +
      '<text x="' + A0 + '" y="10" class="sbx-tit">ANDA COM A TABELA</text>' +
      '<text x="' + B0 + '" y="10" class="sbx-tit">SE REPETE</text>' +
      '<text x="' + A0 + '" y="' + (alt - 4) + '" class="sbx-pq">0 a 1 · o tracinho é o teto</text>' +
      '<text x="' + B0 + '" y="' + (alt - 4) + '" class="sbx-pq">0 a 1 · a linha é o intervalo de 95%</text>' +
      svg +
    '</svg></div>' +
    '<p class="sb-nota"><b>As duas colunas não são a mesma coisa, e é esse o ponto.</b> ' +
    '<b>' + esc(itens[0].rot) + '</b> se repete ' + sbN2(itens[0].rel) + ' e anda com a tabela só ' +
    sbN2(itens[0].rho) + ': é medida limpa de uma coisa que não decide nada. ' +
    'Já <b>finalizar acima do xG</b> — o elo onde o gráfico logo abaixo mostra que estão dois terços da ' +
    'vantagem de quem sobe — se repete <b>' + sbN2(sbRepRel('finaliza')) + '</b> de uma metade para a ' +
    'outra, com o mesmo elenco. Para chegar a 0,70 precisaria de <b>' + sbN0(finJogos) + ' partidas</b>, ' +
    sbN0(finJogos / 38) + ' temporadas. Defender além do xG está no mesmo lugar (' +
    sbN2(sbRepRel('defende')) + ').</p>' +
    '<p class="sb-nota"><b>O que sobra como plano de elenco: ' + plano.length + ' linhas.</b> ' +
    plano.map(x => '<b>' + esc(x) + '</b>').join(', ') +
    ' — os únicos que passam de 0,50 nas DUAS colunas sem serem pedaço do próprio resultado. É pouco, e é ' +
    'honesto: um painel de ' + itens.length + ' indicadores entrega ' + plano.length + ' que ao mesmo tempo ' +
    'medem alguma coisa de verdade e importam para a tabela.</p>' +
    '<p class="sb-nota"><b>Isto fecha o que o teste de 36 pares deixava em aberto.</b> Lá, finalização de ' +
    'um ano não dizia nada sobre o ano seguinte, e sempre coube a dúvida: será que é porque o elenco ' +
    'mudou? Não é. <b>Gols menos xG não se repete nem de agosto para outubro, com os mesmos onze</b> — e ' +
    'aquele teste ainda tem o buraco de excluir por construção quem subiu e quem caiu, que no ano seguinte ' +
    'não está mais na Série B. Este aqui olha os 80, inclusive os 16 que subiram.</p>' +
    '<p class="sb-nota"><b>O teto, e quem estoura.</b> Um indicador que se repete ' + sbN2(itens[0].rel) +
    ' não pode andar com a tabela mais que √(' + sbN2(itens[0].rel) + ' × ' + sbN2(relPts) + ') — a raiz do ' +
    'produto das duas confiabilidades, sendo ' + sbN2(relPts) + ' a dos próprios pontos. É o tracinho na ' +
    'coluna da esquerda. ' + (estoura.length ? '<b>' + estoura.length + ' passam por cima dele</b>: ' +
      estoura.map(esc).join(', ') + '. Não é milagre: são pedaços do próprio resultado, e por isso ' +
      'dividem o erro com o alvo — o pênalti perdido no domingo derruba junto o indicador e o ponto. ' +
      'A fórmula do teto só vale quando os dois erros são independentes, e ali não são. Ler essas linhas ' +
      'como "indicador que prevê" é ler a tabela duas vezes.' : 'Nenhum passa por cima dele.') + '</p>' +
    '<div class="sb-rolo"><table class="sb-tab"><thead><tr><th></th><th>Se repete (±95%)</th>' +
    '<th>1º × 2º turno</th><th>Partidas p/ 0,70</th></tr></thead><tbody>' + tabela + '</tbody></table></div>' +
    '<p class="sb-nota"><b>Duas versões, de propósito.</b> A coluna "se repete" trata os 38 jogos como ' +
    'intercambiáveis; a de turno pergunta outra coisa — se o clube de agosto ainda é o clube de novembro, ' +
    'depois de troca de treinador, janela e lesão. Onde as duas discordam, a discordância é o achado: ' +
    '<b>defender além do xG</b> dá ' + sbN2(sbRepRel('defende')) + ' na primeira e <b>' +
    sbN2s(sbRepTurno('defende')) + '</b> na segunda — o clube que defendeu acima do esperado no primeiro ' +
    'turno tende a defender ABAIXO no segundo. O intervalo de 95% sai de reamostragem <b>clusterizada por ' +
    'clube</b> (' + [...new Set(sbRepLinhas().map(x => x.clube))].length + ' clubes, ' + sbRepLinhas().length +
    ' clube-temporada): as quatro temporadas de um mesmo clube não são quatro observações independentes. ' +
    'E um aviso de escala: <b>as duas linhas de mando contam só os 19 jogos daquele mando</b>, então a ' +
    'coluna de partidas delas é de jogos em casa (ou fora), não de rodadas.</p>' +
    '<p class="sb-nota"><b>Por que não há coluna de par × ímpar.</b> Cortar a temporada em rodadas pares e ' +
    'ímpares parece o corte mais neutro que existe, e é o pior dos três: o calendário alterna mando, então ' +
    'as duas metades ficam desequilibradas em casa e fora em <b>' + sbN1(pi.media) + ' jogos em média</b>, ' +
    '<b>' + pi.seis + ' dos ' + pi.n + '</b> passam de 6 e no extremo chega a <b>' + pi.max +
    '</b> — os 19 jogos em casa caindo todos do mesmo lado. Por puro acaso, se cada jogo em casa caísse ' +
    'em rodada par ou ímpar no cara ou coroa, o desequilíbrio esperado seria de <b>' + sbN1(sbRepAcaso()) +
    ' jogos</b>: o calendário quase dobra isso. Num corte assim, o que um indicador sensível a mando ' +
    '"repete" é o espelho do calendário, não o clube. Fica diagnosticado, e descartado por isso — não por ' +
    'gosto.</p>' +
    '<p class="sb-nota"><b>Uma correção de número.</b> A revisão que pediu este painel trazia ' +
    'contra-ataques entre os indicadores mais estáveis do estudo. Junte as quatro temporadas num balaio ' +
    'só e dá <b>' + sbN2(sbRepTurno('contra', 1)) + '</b>; dentro do ano, que é como esta aba mede tudo, ' +
    'cai para <b>' + sbN2(sbRepTurno('contra')) + '</b>. A diferença não é do clube, é do ' +
    'ano: a média da liga foi ' + sbN2(sbRepMediaAno('contra', 2022)) + ' e ' + sbN2(sbRepMediaAno('contra', 2023)) +
    ' contra-ataques por jogo em 2022 e 2023, e ' + sbN2(sbRepMediaAno('contra', 2024)) + ' e ' +
    sbN2(sbRepMediaAno('contra', 2025)) + ' em 2024 e 2025. É um degrau de quase metade entre 2023 e ' +
    '2024, grande demais para ser tática da liga: alguma coisa mudou na coleta. A correlação "estável" era ' +
    'só a de 2022-23 sempre acima de 2024-25, repetida nas duas metades. <b>Vale para todo indicador desta ' +
    'aba</b> — é por isso que aqui tudo se mede por posto DENTRO do ano.</p>' +
    '<p class="sb-nota"><b>RESSALVA — repetir não é servir, e metade deste ranking é dispersão.</b> ' +
    'PPDA se repete ' + sbN2(sbRepRel('ppda')) + ' e anda com a tabela ' + sbN2(sbRho('ppda', true)) +
    ': estável e fraco. Um indicador aparece alto aqui também quando os clubes são muito diferentes entre ' +
    'si nele — "acertar mais passes" separa os clubes por ' + sbN2(sbRepEspalha('passePct')) +
    ' desvio de um jogo, "finalizar acima do xG" por ' + sbN2(sbRepEspalha('finaliza')) + '. Não é só que ' +
    'finalização seja ruidosa: é que os clubes quase não diferem nela. E mais três: o teste vale para o ' +
    'clube, não para o atleta; os ' + cinza.length + ' cinzas não são piores, são apenas medidos uma vez ' +
    'por temporada; e "bola parada virar remate" entra aqui como média das taxas de cada jogo, enquanto o ' +
    'resto da aba usa a razão das somas — as duas andam a ' + sbN2(sbRepBpConfere()) + ' uma com a outra, ' +
    'não são idênticas.</p>' +
    '<p class="sb-nota"><b>Os ' + cinza.length + ' que não admitem o teste</b> — dinheiro, elenco, idade, ' +
    'físico e gol de cabeça não têm número por jogo nesta base, não há metade para comparar: ' +
    cinza.map(esc).join(' · ') +
    '. Não significa que sejam ruído; significa que esta pergunta não os alcança, e a barra deles no ' +
    'quadro geral tem de ser lida sem o desconto que este painel aplica nos outros.</p>' +
    '</div>');
}

/* O teste que muda a conclusao do bloco anterior. */
function sbBlocoRepete() {
  const fin = sbParesSeguidos('finaliza'), def = sbParesSeguidos('defende'), xg = sbParesSeguidos('xgSaldo');
  const ZERO = 300, ESC = 330;
  const reg = (rot, v, y) => {
    const w = Math.abs(v) * ESC, x = v >= 0 ? ZERO : ZERO - w;
    return '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + Math.max(2, w).toFixed(1) +
        '" height="16" rx="4" fill="var(--sb-' + (v >= 0 ? 'sobe' : 'cai') + ')"/>' +
      '<text x="' + (ZERO - 8) + '" y="' + (y - 4) + '" text-anchor="end" class="sbx-rot">' + esc(rot) + '</text>' +
      '<text x="' + (v >= 0 ? x + w + 8 : x - 8).toFixed(1) + '" y="' + (y + 13) + '"' +
        (v >= 0 ? '' : ' text-anchor="end"') + ' class="sbx-num">' +
        (v >= 0 ? '+' : '−') + sbN2(Math.abs(v)) + '</text>';
  };
  return '<div class="sb-bloco">' +
    '<span class="sb-rot">Finalizar bem se repete no ano seguinte?</span>' +
    '<div class="sb-tela"><svg viewBox="0 0 620 150" class="sb-svg">' +
      '<line x1="' + ZERO + '" y1="14" x2="' + ZERO + '" y2="126" class="sbx-eixo"/>' +
      reg('finalização (gols − xG)', fin.r, 20) +
      reg('defesa além do xG', def.r, 62) +
      reg('saldo de xG (criar − conceder)', xg.r, 104) +
      '<text x="' + ZERO + '" y="144" text-anchor="middle" class="sbx-pq">nenhuma relação</text>' +
      '<text x="600" y="144" text-anchor="end" class="sbx-pq">se repete</text>' +
      '<text x="40" y="144" class="sbx-pq">se inverte</text>' +
    '</svg></div>' +
    '<p class="sb-nota"><b>A parte que mais pesou na tabela é a que não se contrata.</b> Nos ' + fin.n +
    ' pares de temporadas seguidas do mesmo clube, finalizar acima do esperado num ano não diz nada sobre ' +
    'o ano seguinte (' + sbN2(fin.r) + '), e defender acima do esperado diz menos ainda (' + sbN2(def.r) +
    '). Criar e conceder, sim (+' + sbN2(xg.r) + '). O que sobra como plano é ser tão melhor nas chances ' +
    'que um ano ruim de pontaria ainda termine no G6.</p>' +
    '<p class="sb-nota">A contraprova honesta: o saldo de xG sozinho também não elege quem sobe. Dos 16 ' +
    'acessos, o top-4 de saldo de xG acertou <b>' + sbTop4('xgSaldo') + '</b> — melhor que o acaso (3,2), ' +
    'longe de ser destino. O top-4 de saldo de gols real acertou <b>' + sbTop4('sg') + '</b>.</p>' +
    '</div>';
}

/* Ataque e defesa em detalhe, com as tres faixas lado a lado. */
function sbBlocoTrios(rot, itens, nota) {
  const alt = 12 + itens.length * 66;
  const svg = itens.map((it, i) => sbTrio(it[0], it[1], it[2], 8 + i * 66)).join('');
  return '<div class="sb-bloco">' +
    '<span class="sb-rot">' + rot + '</span>' +
    '<div class="sb-leg"><span><i style="background:var(--sb-sobe)"></i>sobe (1º–4º)</span>' +
    '<span><i class="q" style="background:var(--sb-neutro)"></i>meio (5º–16º)</span>' +
    '<span><i style="background:var(--sb-cai)"></i>cai (17º–20º)</span></div>' +
    '<div class="sb-tela"><svg viewBox="0 0 620 ' + alt + '" class="sb-svg">' + svg + '</svg></div>' +
    '<p class="sb-nota">' + nota + '</p></div>';
}

/* Onde o dinheiro esta. A "unica linha em que quem cai investe mais" era o ataque, e era
   artefato do snapshot do Wyscout: com o valor por temporada do Transfermarkt a diferenca
   de fatia no ataque caiu de 13 pontos para 2. So a defesa sobra, com 5. */
function sbBlocoDinheiro() {
  const def = sbPorFaixa('shDef'), meio = sbPorFaixa('shMeio'), atq = sbPorFaixa('shAtq');
  const tot = sbPorFaixa('valor'), onze = sbPorFaixa('val11');
  const ESQ = 150, ESC = 6.4;
  const par = (rot, m, y) =>
    '<text x="0" y="' + (y + 12) + '" class="sbx-rot forte">' + rot + '</text>' +
    sbBarra('', m.sobe * ESC, sbN1(m.sobe) + '%', 'var(--sb-sobe)', y, ESQ) +
    sbBarra('', m.cai * ESC, sbN1(m.cai) + '%', 'var(--sb-cai)', y + 19, ESQ);
  return '<div class="sb-bloco">' +
    '<span class="sb-rot">Onde o dinheiro está — e o quanto isso explica</span>' +
    '<div class="sb-leg"><span><i style="background:var(--sb-sobe)"></i>quem subiu</span>' +
    '<span><i style="background:var(--sb-cai)"></i>quem caiu</span></div>' +
    '<div class="sb-tela"><svg viewBox="0 0 620 152" class="sb-svg">' +
      '<text x="0" y="10" class="sbx-pq">FATIA DO VALOR DO ELENCO, POR SETOR</text>' +
      par('Defesa', def, 18) + par('Meio', meio, 64) + par('Ataque', atq, 110) +
    '</svg></div>' +
    '<p class="sb-nota">O elenco de quem sobe vale <b>€ ' + sbMi(tot.sobe) + ' mi</b> em média; o de quem cai, ' +
    '<b>€ ' + sbMi(tot.cai) + ' mi</b>. O <b>endereço</b> do dinheiro explica menos que o tamanho dele: euro ' +
    'parado na defesa anda com a posição final a <b>' + sbN2(sbRho('valDef')) + '</b>, no meio a <b>' +
    sbN2(sbRho('valMeio')) + '</b> e no ataque a <b>' + sbN2(sbRho('valAtq')) + '</b> — nenhum acima do ' +
    '<b>' + sbN2(sbRho('valor')) + '</b> do elenco inteiro, e cada um andando com ele a ' +
    sbN2(sbRhoEntre('valDef', 0, 'valor', 0)) + ' (defesa), ' + sbN2(sbRhoEntre('valMeio', 0, 'valor', 0)) +
    ' (meio) e ' + sbN2(sbRhoEntre('valAtq', 0, 'valor', 0)) + ' (ataque). Somar euros por setor é, quase ' +
    'inteiro, medir de novo o tamanho do elenco.</p>' +
    '<p class="sb-nota"><b>A diferença que sobra é a defesa.</b> Quem sobe põe ' + sbN1(def.sobe) +
    '% do valor do elenco na defesa contra ' + sbN1(def.cai) + '% de quem cai — ' + sbN1(def.sobe - def.cai) +
    ' pontos. No meio (' + sbN1(meio.sobe) + '% contra ' + sbN1(meio.cai) + '%) e no ataque (' +
    sbN1(atq.sobe) + '% contra ' + sbN1(atq.cai) + '%) quem cai concentra um pouco mais, mas só ' +
    sbN1(Math.abs(meio.sobe - meio.cai)) + ' e ' + sbN1(Math.abs(atq.sobe - atq.cai)) + ' pontos: <b>na ' +
    'borda do que esta aba chama de ruído</b>, porque entre 16 clubes e 16 dois ou três pontos ' +
    'percentuais não são achado. A fatia da defesa anda com a tabela a ' + sbN2(sbRho('shDef')) + '; a do ataque, a ' +
    sbN2(sbRho('shAtq')) + '.</p>' +
    '<p class="sb-nota">Dinheiro ajuda e não decide: dos 16 acessos, <b>' + sbTop4('valor') +
    '</b> vinham do top-4 de valor.</p>' +
    '<p class="sb-nota"><b>E o onze titular explica menos que o elenco inteiro.</b> Somados os onze mais ' +
    'usados de cada clube-temporada, quem sobe chega a <b>€ ' + sbMi(onze.sobe) + ' mi</b> contra € ' +
    sbMi(onze.cai) + ' mi de quem cai, e a relação com a posição final é <b>' + sbN2(sbRho('val11')) +
    '</b> — <b>abaixo</b> do ' + sbN2(sbRho('valor')) + ' do elenco todo. <b>Este indicador nunca tinha ' +
    'chegado a esta tela.</b> O número que circulava era 0,58, e só existia no relatório de terminal: ' +
    'vinha da mesma coluna aposentada do Wyscout, em que o retrato de 2026 já sabia quem tinha dado ' +
    'certo e um onze de 2022 herdava o preço de quem ele viria a ser. Refeito com o valor por ' +
    'temporada, ele entra aqui valendo ' + sbN2(sbRho('val11')) + '. <b>A ressalva é de ponte:</b> o ' +
    'onze vem do Wyscout e o preço do Transfermarkt, casados por nome dentro do mesmo clube e ano — em ' +
    'média <b>' + sbN1(sbMedia(sbComp().map(x => x.n11tm))) + ' dos 11</b> encontram ficha e só <b>' +
    sbN1(sbMedia(sbComp().map(x => x.n11val))) + '</b> têm valor publicado. O resto entra como zero: este ' +
    'número também é piso, e a comparação entre clubes vale mais que o nível.</p>' +
    '<p class="sb-nota"><b>Esta seção dizia o contrário até 12/09/2026, e o erro era de fonte.</b> O valor ' +
    'por setor vinha da coluna "Valor de mercado" do Wyscout, que é um <b>retrato do dia da exportação</b> ' +
    '(2026) colado em toda temporada: 489 dos 558 atletas presentes em duas temporadas ou mais carregam lá ' +
    'o mesmo valor em todas. Com o retrato de 2026 sobre o elenco de 2022, quem caiu aparecia com 43,8% do ' +
    'valor no ataque contra 30,8% de quem subiu, e a aba concluía daí que <b>time ameaçado compra ' +
    'atacante</b>. Não sobrou nada disso. Agora o setor sai do <b>Transfermarkt, que tem valor por ' +
    'temporada</b> — 591 dos 709 atletas com valor em dois anos mudam de valor entre eles — e a soma dos ' +
    'quatro setores fecha com o valor total do elenco. <b>A ressalva que fica é de cobertura:</b> o ' +
    'Transfermarkt só publica valor para <b>' + sbN1(sbCobValor()) + '%</b> dos atletas do plantel, e quem ' +
    'não tem valor entra como zero nos quatro setores por igual — este é o <b>piso</b> do elenco, não o ' +
    'retrato completo.</p>' +
    '<p class="sb-nota"><b>E essa mesma cobertura desigual é o que condena a base de lesões.</b> No ' +
    'Transfermarkt, a fatia do plantel com ficha de lesão anda <b>' +
    sbN2(sbRhoEntre('lesCobPct', 0, 'valor', 0)) + '</b> com o valor do elenco: o site registra o clube ' +
    'grande melhor do que o pequeno, e o que parece dia de desfalque é, em boa parte, página editada. ' +
    'Por isso a base de lesões fica fora de toda média e correlação desta aba — o veredito, com a conta ' +
    'na mesa, está em <b>O método</b>.</p>' +
    '</div>';
}

/* O quadro geral. Substitui a regua de correlacoes antiga, que confundia: aqui cada linha
   vem com o nome do que foi medido e a barra so mostra o tamanho da relacao. */
function sbBlocoQuadro() {
  const itens = SB_INDICADORES.map(([rot, campo, menor, forte]) =>
    ({ rot, campo, v: sbRho(campo, !!menor), forte: !!forte, menor: !!menor }))
    .sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
  const ESQ = 268, ESC = 300, ALT = 18;

  /* AS BARRAS CRESCEM TODAS PARA A DIREITA, e o sinal fica na cor e no numero.

     A primeira versao tinha eixo divergente, com as negativas crescendo para a esquerda do
     zero. Duas delas ("fatia do valor no ataque" e "idade do time") passavam por cima do
     proprio rotulo, porque o rotulo tambem termina no zero — texto em cima de barra, sem
     jeito de ler. Com barra so de um lado, o comprimento diz a FORCA da relacao e a cor diz
     o sentido; o numero, que vem sempre escrito, resolve qualquer duvida. */
  const svg = itens.map((it, i) => {
    const y = 4 + i * ALT, w = Math.abs(it.v) * ESC;
    return '<text x="' + (ESQ - 8) + '" y="' + (y + 11) + '" text-anchor="end" class="sbx-rot' +
        (it.forte ? ' forte' : '') + '">' + esc(it.rot) + '</text>' +
      '<rect x="' + ESQ + '" y="' + y + '" width="' + Math.max(2, w).toFixed(1) +
        '" height="13" rx="4" fill="var(--sb-' + (it.v >= 0 ? 'sobe' : 'cai') + ')"/>' +
      '<text x="' + (ESQ + w + 7).toFixed(1) + '" y="' + (y + 11) + '" class="sbx-num">' +
        (it.v >= 0 ? '' : '−') + sbN2(Math.abs(it.v)) + sbGsMarca(it.campo) + '</text>';
  }).join('');
  const alt = 14 + itens.length * ALT + 22;
  return '<div class="sb-bloco">' +
    '<span class="sb-rot">Tudo o que medimos, em ordem de importância</span>' +
    '<p class="sb-nota"><b>Como ler.</b> Para cada indicador eu enfileirei os 20 clubes da temporada, do ' +
    'melhor ao pior <i>naquele número</i>, e comparei essa fila com a ordem final da tabela. <b>Quanto mais ' +
    'parecidas as duas filas, maior a barra.</b> Se o melhor da liga num indicador fosse sempre o campeão, ' +
    'o segundo melhor o vice e assim por diante, a barra bateria em 1,00. Se as duas filas não tivessem ' +
    'nada a ver, ficaria em 0.</p>' +
    '<p class="sb-nota">Para dar escala: <b>' + sbN2(sbRho('ptsCasa')) + ' de "pontos em casa"</b> quer ' +
    'dizer que a fila de quem pontua em casa é quase a fila final. <b>' + sbN2(sbRho('passePct')) +
    ' de "acertar mais passes"</b> quer dizer que saber quem acerta mais passe quase não ajuda a adivinhar ' +
    'a tabela. Cada rótulo já está escrito na direção certa, então <b>barra azul é sempre coisa boa</b>; ' +
    'as laranjas são as poucas em que é o contrário. Todos os 20 clubes das quatro temporadas entram na ' +
    'conta — comparar a fila inteira é mais confiável que olhar só os primeiros.</p>' +
    '<div class="sb-leg"><span><i style="background:var(--sb-sobe)"></i>mais disto, melhor posição</span>' +
    '<span><i style="background:var(--sb-cai)"></i>mais disto, pior posição</span></div>' +
    '<div class="sb-tela"><svg viewBox="0 0 620 ' + alt + '" class="sb-svg">' +
      '<line x1="' + ESQ + '" y1="0" x2="' + ESQ + '" y2="' + (alt - 22) + '" class="sbx-eixo"/>' +
      '<line x1="' + (ESQ + ESC * 0.5) + '" y1="0" x2="' + (ESQ + ESC * 0.5) + '" y2="' + (alt - 22) +
        '" class="sbx-eixo" stroke-dasharray="3 4"/>' +
      svg +
      '<text x="' + ESQ + '" y="' + (alt - 8) + '" class="sbx-pq">0 · as duas filas não têm nada a ver</text>' +
      '<text x="' + (ESQ + ESC * 0.5) + '" y="' + (alt - 8) + '" text-anchor="middle" class="sbx-pq">0,50</text>' +
      '<text x="' + (ESQ + ESC) + '" y="' + (alt - 8) + '" text-anchor="end" class="sbx-pq">1,00 · filas iguais</text>' +
    '</svg></div>' +
    (sbGs().length ? '<p class="sb-nota"><b>O ▲ e o ▼ ao lado de alguns números são o placar.</b> ' +
      SB_INDICADORES.filter(l => sbGsMarca(l[1])).length + ' destas ' + SB_INDICADORES.length +
      ' linhas mudam ' + sbN2(SB_GS_CORTE) + ' ou mais quando cada clube é reescrito com o mesmo mix de ' +
      'vitória, empate e derrota da liga: <b>▲</b> a relação <b>cai</b> (o placar estava inflando o ' +
      'indicador), <b>▼</b> a relação <b>sobe</b> (o placar estava escondendo). A maior é acertar o alvo ' +
      'no chute — ' + (sbGsRho('remBal').obs < 0 ? '−' : '') + sbN2(Math.abs(sbGsRho('remBal').obs)) +
      ' vira ' + (sbGsRho('remBal').rep < 0 ? '−' : '') + sbN2(Math.abs(sbGsRho('remBal').rep)) +
      ' e some. O bloco de game state, logo abaixo, abre a conta e diz onde ela para de valer.</p>' : '') +
    '<p class="sb-nota"><b>As cinco linhas de dinheiro dizem menos do que parecem.</b> "€ parados no ' +
    'ATAQUE" dá ' + sbN2(sbRho('valAtq')) + ', "€ parados na DEFESA" dá ' + sbN2(sbRho('valDef')) +
    ' e "€ do elenco inteiro" dá ' + sbN2(sbRho('valor')) + ' — e as duas primeiras andam com a terceira a ' +
    sbN2(sbRhoEntre('valAtq', 0, 'valor', 0)) + ' e ' + sbN2(sbRhoEntre('valDef', 0, 'valor', 0)) +
    '. Somar euros por setor é quase só repetir <b>"clube rico sobe mais"</b>, e é por isso que nenhuma ' +
    'delas está marcada aqui como linha que muda o que se faz. As duas de porcentagem ficam mais perto de ' +
    'zero ainda: a do ataque dá ' + sbN2(sbRho('shAtq')) + ' com a tabela e ' +
    sbN2(sbRhoEntre('shAtq', 0, 'valor', 0)) + ' com o valor total do elenco. Quem sobe tem € ' +
    sbMi(sbPorFaixa('valAtq').sobe) + ' mi em atacantes contra € ' + sbMi(sbPorFaixa('valAtq').cai) +
    ' mi de quem cai, e a <b>fatia é praticamente a mesma</b> (' + sbN1(sbPorFaixa('shAtq').sobe) +
    '% contra ' + sbN1(sbPorFaixa('shAtq').cai) + '%). <b>Até 12/09/2026 estas cinco linhas estavam ' +
    'erradas</b>: somavam o "Valor de mercado" do Wyscout, que é um snapshot de 2026 aplicado a toda ' +
    'temporada. A Seção 10 conta o tamanho do estrago.</p>' +
    '<p class="sb-nota"><b>Posse de bola (' + sbN2(sbRho('posse')) + ') e precisão de passe (' +
    sbN2(sbRho('passePct')) + ') quase não distinguem quem sobe de quem cai</b> — os dois números que mais ' +
    'abrem apresentação de análise de jogo. E <b>idade do time é zero</b> (' + sbN2(sbRho('idade', true)) +
    '): não existe elenco jovem demais nem velho demais para subir. O que existe, e a próxima seção mostra, ' +
    'é idade concentrada no lugar errado.</p>' +
    (sbGs().length ? '<p class="sb-nota"><b>Mas a linha da posse é a leitura ANTES do placar.</b> O mesmo ' +
      'clube-temporada tem <b>' + sbN1(sbGsEfeito('posse').mu) + ' pontos percentuais</b> a mais de bola ' +
      'nos jogos que perde — e como quem sobe perde menos, a média da temporada esconde o sinal em vez de ' +
      'mostrá-lo. Reescrevendo todo mundo no mesmo mix de vitória, empate e derrota, a posse vai de ' +
      sbN2(sbGsRho('posse').obs) + ' para <b>' + sbN2(sbGsRho('posse').rep) + '</b> e o acerto de passe, ' +
      'de ' + sbN2(sbGsRho('passePct').obs) + ' para ' + sbN2(sbGsRho('passePct').rep) + '. O bloco ' +
      'seguinte abre a conta.</p>' : '') +
    '<p class="sb-nota"><b>Metade desta régua é ruído, e o primeiro painel da Seção 2 diz quanto.</b> Uma ' +
    'barra grande aqui pode ser um clube que é mesmo assim, ou trinta e oito domingos que calharam. Lá, ' +
    'cada linha que o jogo a jogo alcança é testada contra si mesma dentro do ano, metade de temporada ' +
    'contra metade: PPDA se repete <b>' + sbN2(sbRepRel('ppda')) + '</b>, acertar passes <b>' +
    sbN2(sbRepRel('passePct')) + '</b>, e finalizar acima do xG, <b>' + sbN2(sbRepRel('finaliza')) +
    '</b>. As linhas de resultado — pontos, gols, jogos em branco — lideram esta régua em parte porque são ' +
    'a própria tabela medida de outro jeito, e é lá que isso está quantificado.</p>' +
    '</div>';
}

/* ---------- game state: o placar nao inventa a posse, ele a esconde ----------

   A pergunta que faltava na aba: quanto do retrato de quem cai e CONSEQUENCIA de estar
   perdendo? O `SB_GS_POR_CLUBE` (escrito pelo gerar_sb_clubes.py) traz, para cada
   clube-temporada, a media de cada indicador nos jogos que ele VENCEU, EMPATOU e PERDEU —
   e so isso. Daqui saem duas contas, as duas feitas aqui no navegador:

   1. EFEITO FIXO DE CLUBE-TEMPORADA — media(D) menos media(V) DENTRO do mesmo clube. Sem o
      "dentro do mesmo clube" isto seria so "time ruim perde mais", que nao e noticia.
   2. REPONDERACAO — cada clube reescrito com o mix V-E-D da liga no lugar do seu proprio, e
      a correlacao com a tabela refeita antes e depois. A diferenca entre as duas e o
      tamanho do que o placar estava fazendo pelo indicador.

   POR QUE REPONDERAR, E NAO "marcar o que causa o resultado": a regra intuitiva marcaria o
   xG como contaminado porque o xG CAUSA o placar — e deixaria posse e cruzamento passando
   por limpos, quando sao justamente os dois que o placar mais mexe, so que no sentido
   contrario. A reponderacao nao precisa saber quem causa quem: pergunta o que sobra do
   sinal quando todo mundo tem o mesmo mix de vitoria, empate e derrota.

   E O LIMITE, que esta escrito na tela e nao so aqui: isto e perfil por DESFECHO, nao game
   state minuto a minuto. A base tem uma linha por time por partida; quem abriu o placar aos
   5 e empatou aos 90 entra inteiro na pilha do empate. O efeito medido e PISO. */
const SB_GS_ROT = {
  ca: 'contra-ataques por jogo', xg: 'xG criado por jogo', remBal: 'acerto do alvo, %',
  cruz: 'cruzamentos por jogo', posse: 'posse de bola, %', dist: 'distância do remate, m',
  aereos: 'duelo aéreo ganho, %', xgCon: 'xG sofrido por jogo', faltas: 'faltas por jogo',
  rem: 'remates por jogo', passePct: 'acerto de passe, %', cruzPct: 'acerto de cruzamento, %',
  toques: 'toques na área', ppda: 'PPDA',
};
/* Os que sao melhores quando MENORES — o posto se inverte, igual ao terceiro item do par
   em SB_INDICADORES. Sem isto o PPDA apareceria com o sinal trocado. */
const SB_GS_MENOR = { ppda: 1, dist: 1, faltas: 1, xgCon: 1 };
const SB_GS_FMT = {
  posse: x => sbN1(x) + '%', remBal: x => sbN1(x) + '%', aereos: x => sbN1(x) + '%',
  cruzPct: x => sbN1(x) + '%', passePct: x => sbN1(x) + '%', dist: x => sbN1(x) + ' m',
  ppda: x => sbN2(x), xg: x => sbN2(x), xgCon: x => sbN2(x), ca: x => sbN2(x),
  cruz: x => sbN1(x), rem: x => sbN1(x), toques: x => sbN1(x), faltas: x => sbN1(x),
};
const SB_GS_BARRAS = ['ca', 'xg', 'remBal', 'cruz', 'posse', 'dist'];
/* Quanto a reponderacao precisa mexer no rho para o quadro geral ganhar a marca. E escolha
   de tela, nao de estatistica — por isso o numero vai escrito na propria tela. */
const SB_GS_CORTE = 0.10;

let _sbGs = null;
function sbGs() {
  if (_sbGs) return _sbGs;
  if (typeof SB_GS_POR_CLUBE === 'undefined') return (_sbGs = []);
  const tab = {};
  sbComp().forEach(x => { tab[x.ano + '|' + x.clube] = x; });
  _sbGs = SB_GS_POR_CLUBE.map(g => {
    const t = tab[g.ano + '|' + g.clube];
    return t ? { ano: g.ano, clube: g.clube, j: g.j, m: g.m, t: t, pos: t.pos, faixa: t.faixa } : null;
  }).filter(Boolean);
  return _sbGs;
}
/* O mix V-E-D da liga sai das partidas que estao NA BASE, nao dos 38 jogos da tabela. */
function sbGsMix() {
  const s = { V: 0, E: 0, D: 0 };
  sbGs().forEach(g => { s.V += g.j.V; s.E += g.j.E; s.D += g.j.D; });
  const n = s.V + s.E + s.D || 1;
  return { V: s.V / n, E: s.E / n, D: s.D / n, n };
}
function sbGsLinhas(ind) {
  return sbGs().filter(g => {
    const m = g.m[ind];
    return m && isFinite(m.V) && isFinite(m.E) && isFinite(m.D);
  });
}
/* media(D) - media(V) dentro do clube, com o intervalo de 95% pela t do proprio par. */
function sbGsEfeito(ind) {
  const L = sbGsLinhas(ind), d = L.map(g => g.m[ind].D - g.m[ind].V);
  const n = d.length, mu = sbMedia(d);
  const va = d.reduce((s, x) => s + (x - mu) * (x - mu), 0) / (n - 1);
  const m = sbT95(n - 1) * Math.sqrt(va / n);
  return { n, mu, lo: mu - m, hi: mu + m, mesmoLado: d.filter(x => (x > 0) === (mu > 0)).length,
           V: sbMedia(L.map(g => g.m[ind].V)), E: sbMedia(L.map(g => g.m[ind].E)),
           D: sbMedia(L.map(g => g.m[ind].D)) };
}
/* A relacao com a tabela antes e depois da reponderacao. `obs` e a media da temporada como
   ela ja esta no SB_CLUBES; `rep` e a mesma media remontada dos tres desfechos com o peso
   da liga no lugar do peso do proprio clube. */
function sbGsRho(ind) {
  const W = sbGsMix(), menor = !!SB_GS_MENOR[ind];
  const L = sbGsLinhas(ind).map(g => {
    const m = g.m[ind], j = g.j, n = j.V + j.E + j.D;
    /* `obs` VEM DO SB_CLUBES, nao da soma das tres medias por desfecho. As duas sao a mesma
       media da temporada, mas a remontagem passa por um arredondamento a mais (as medias por
       desfecho ja vem arredondadas do SB_GAMESTATE) e isso move o posto de um ou dois clubes.
       Sem isto a tabela daqui imprimia 0,37 no acerto do alvo enquanto a barra do quadro
       geral, quatro linhas acima, imprimia 0,38 — o mesmo numero com dois valores. `cruz` e
       `ca` nao existem no SB_CLUBES; para esses dois, que nao tem barra la em cima, fica a
       remontagem. */
    const t = g.t[ind];
    return { ano: g.ano, faixa: g.faixa, pos: g.pos,
             obs: (t === undefined || t === null) ? (j.V * m.V + j.E * m.E + j.D * m.D) / n : t,
             rep: W.V * m.V + W.E * m.E + W.D * m.D };
  });
  const q = sbPostos(L, 'pos', true);
  const r = campo => {
    const p = sbPostos(L, campo, menor);
    return sbCorr(L.map(x => p.get(x)), L.map(x => q.get(x)));
  };
  const med = (f, c) => sbMedia(L.filter(x => x.faixa === f).map(x => x[c]));
  const obs = r('obs'), rep = r('rep');
  return { obs, rep, delta: rep - obs, n: L.length,
           sobeObs: med('sobe', 'obs'), caiObs: med('cai', 'obs'),
           sobeRep: med('sobe', 'rep'), caiRep: med('cai', 'rep'),
           vaoObs: med('sobe', 'obs') - med('cai', 'obs'),
           vaoRep: med('sobe', 'rep') - med('cai', 'rep') };
}
/* A marca que o quadro geral ganha. Volta vazia para indicador sem medida por desfecho (o
   dinheiro, a idade, o fisico) e para o sb_clubes.js antigo, sem SB_GAMESTATE. */
function sbGsMarca(campo) {
  if (!SB_GS_ROT[campo] || !sbGs().length) return '';
  const d = sbGsRho(campo).delta;
  if (!isFinite(d) || Math.abs(d) < SB_GS_CORTE) return '';
  return d < 0 ? ' ▲' : ' ▼';
}
function sbBlocoGameState() {
  if (!sbGs().length) return '';
  const P = sbGsEfeito('posse'), EB = sbGsEfeito('remBal'), EC = sbGsEfeito('cruz');
  const RP = sbGsRho('posse'), RB = sbGsRho('remBal'), RC = sbGsRho('cruz'), RX = sbGsRho('xg');
  const W = sbGsMix();
  /* rho negativo com o MENOS de verdade, e sem '+' nos positivos: `sbN2s` poe sinal nos dois. */
  const nr = x => (x < 0 ? '−' : '') + sbN2(Math.abs(x));
  const esconde = (RP.vaoRep - RP.vaoObs) / RP.vaoRep * 100;
  const inventa = (RB.vaoObs - RB.vaoRep) / RB.vaoObs * 100;

  /* AS BARRAS SAO VARIACAO PERCENTUAL, nao numero bruto: posse esta em pontos percentuais,
     contra-ataque em jogadas e distancia do remate em metros — os tres no mesmo eixo em
     unidade bruta fariam a barra da posse engolir a tela sem dizer nada. Os dois numeros
     absolutos vao escritos do lado direito, que e onde se confere. */
  const linhas = SB_GS_BARRAS.map(ind => {
    const e = sbGsEfeito(ind);
    return { ind, e, pct: e.mu / e.V * 100 };
  }).sort((a, b) => a.pct - b.pct);
  const MAX = Math.max.apply(null, linhas.map(l => Math.abs(l.pct)));
  const CX = 330, MEIA = 120, ALT = 22, ESC = MEIA / MAX;
  const svg = linhas.map((l, i) => {
    const y = 18 + i * ALT, w = Math.abs(l.pct) * ESC, neg = l.pct < 0, f = SB_GS_FMT[l.ind];
    return '<text x="158" y="' + (y + 11) + '" text-anchor="end" class="sbx-rot">' +
        esc(SB_GS_ROT[l.ind]) + '</text>' +
      '<rect x="' + (neg ? CX - w : CX).toFixed(1) + '" y="' + y + '" width="' + Math.max(2, w).toFixed(1) +
        '" height="13" rx="4" fill="var(--sb-' + (neg ? 'sobe' : 'cai') + ')"/>' +
      '<text x="' + (neg ? CX - w - 7 : CX + w + 7).toFixed(1) + '" y="' + (y + 11) +
        '" text-anchor="' + (neg ? 'end' : 'start') + '" class="sbx-num">' +
        (neg ? '−' : '+') + sbN1(Math.abs(l.pct)) + '%</text>' +
      '<text x="616" y="' + (y + 11) + '" text-anchor="end" class="sbx-pq">' +
        esc(f(l.e.V) + '  →  ' + f(l.e.D)) + '</text>';
  }).join('');
  const altT = 18 + linhas.length * ALT + 4;

  const tab = SB_GS_IND.map(ind => ({ ind, r: sbGsRho(ind) }))
    .sort((a, b) => Math.abs(b.r.delta) - Math.abs(a.r.delta))
    .map(x => '<tr><td>' + esc(SB_GS_ROT[x.ind]) + sbGsMarca(x.ind) + '</td>' +
      '<td>' + nr(x.r.obs) + '</td><td>' + nr(x.r.rep) + '</td>' +
      '<td class="' + (x.r.delta < 0 ? 'c' : 's') + '">' + (x.r.delta < 0 ? '−' : '+') +
      sbN2(Math.abs(x.r.delta)) + '</td></tr>').join('');

  return '<div class="sb-bloco">' +
    '<span class="sb-rot">Game state · o placar não inventa a posse, ele a esconde</span>' +
    '<p class="sb-nota"><b>Como se mede.</b> Cada um dos ' + P.n + ' clube-temporada completos é ' +
    'separado em três pilhas — os jogos que venceu, os que empatou e os que perdeu — e comparado ' +
    '<b>consigo mesmo</b>, nunca com os outros. Depois cada clube é reescrito com o mix de resultados ' +
    'da liga inteira (' + sbN1(W.V * 100) + '% de vitória, ' + sbN1(W.E * 100) + '% de empate, ' +
    sbN1(W.D * 100) + '% de derrota, nas ' + sbN0(W.n) + ' linhas de partida das quatro temporadas) ' +
    'no lugar do mix dele, e a relação com a tabela é refeita. <b>O que muda entre as duas contas é o ' +
    'tamanho do que o placar estava fazendo pelo indicador.</b></p>' +
    '<div class="sb-tela"><svg viewBox="0 0 620 ' + altT + '" class="sb-svg">' +
      '<text x="' + (CX - 8) + '" y="11" text-anchor="end" class="sbx-pq">FAZ MAIS QUANDO VENCE</text>' +
      '<text x="' + (CX + 8) + '" y="11" class="sbx-pq">FAZ MAIS QUANDO PERDE</text>' +
      '<text x="616" y="11" text-anchor="end" class="sbx-pq">VENCENDO → PERDENDO</text>' +
      '<line x1="' + CX + '" y1="15" x2="' + CX + '" y2="' + (altT - 2) + '" class="sbx-eixo"/>' +
      svg +
    '</svg></div>' +
    '<div class="sb-leg"><span><i style="background:var(--sb-sobe)"></i>o placar infla — faz mais quando ' +
    'está vencendo</span><span><i style="background:var(--sb-cai)"></i>o placar suprime — faz mais quando ' +
    'está perdendo</span></div>' +
    '<p class="sb-nota"><b>O mesmo time tem ' + sbN1(P.D) + '% da bola nos jogos que perde e ' +
    sbN1(P.V) + '% nos que vence.</b> São <b>' + sbN1(P.mu) + ' pontos percentuais</b> dentro do mesmo ' +
    'clube-temporada (95%: ' + sbN1(P.lo) + ' a ' + sbN1(P.hi) + '), e ' + P.mesmoLado + ' dos ' + P.n +
    ' clube-temporada vão para esse lado. <b>Mesmo assim quem sobe tem mais posse que quem cai</b> — ' +
    sbN1(RP.sobeObs) + '% contra ' + sbN1(RP.caiObs) + '%. Com todo mundo no mesmo mix de resultados o ' +
    'vão abre de ' + sbN1(RP.vaoObs) + ' para <b>' + sbN1(RP.vaoRep) + ' pontos</b> e a relação com a ' +
    'tabela sobe de ' + nr(RP.obs) + ' para <b>' + nr(RP.rep) + '</b>: <b>o placar comia ' +
    sbN1(esconde) + '% do vão entre quem sobe e quem cai.</b> Com o cruzamento é igual — ' + nr(RC.obs) + ' vira ' +
    nr(RC.rep) + ', e o mesmo clube dá ' + sbN1(EC.mu) + ' cruzamentos a mais por jogo quando perde.</p>' +
    '<p class="sb-nota"><b>E o contrário é maior ainda.</b> Acertar o alvo é o indicador que o placar mais ' +
    '<b>inventa</b>: quem sobe acerta ' + sbN1(RB.sobeObs) + '% dos remates e quem cai, ' +
    sbN1(RB.caiObs) + '% — mas o mesmo clube acerta ' + sbN1(EB.V) + '% nos jogos que vence e ' +
    sbN1(EB.D) + '% nos que perde. Com o mix igualado o vão entre os dois grupos cai de ' +
    sbN1(RB.vaoObs) + ' para ' + sbN1(RB.vaoRep) + ' ponto e a relação com a tabela vai de ' +
    nr(RB.obs) + ' a ' + nr(RB.rep) + ': <b>deixa de existir</b>. ' + sbN1(inventa) + '% do que parecia ' +
    'pontaria de quem sobe era o placar.</p>' +
    '<div class="sb-rolo"><table class="sb-tab"><thead><tr><th>Indicador</th>' +
      '<th>Como está</th><th>Com o mix igualado</th><th>Muda</th></tr></thead>' +
      '<tbody>' + tab + '</tbody></table></div>' +
    '<p class="sb-nota"><b>Como ler a tabela — e as marcas do quadro geral.</b> As duas colunas do meio ' +
    'são a mesma relação com a posição final que o quadro geral mostra: a primeira como o indicador está, ' +
    'a segunda com todo mundo reescrito no mix da liga. Onde a conta mexe <b>' + sbN2(SB_GS_CORTE) +
    ' ou mais</b>, o indicador leva uma marca também lá em cima: <b>▲</b> quando a relação <b>cai</b> com ' +
    'o mix igualado (o placar estava inflando) e <b>▼</b> quando ela <b>sobe</b> (o placar estava ' +
    'escondendo). <b>A régua é esta, e não "o indicador causa o resultado"</b>: aquela marcaria o xG como ' +
    'contaminado — e ele é, ' + nr(RX.obs) + ' vira ' + nr(RX.rep) + ' — mas deixaria posse e cruzamento ' +
    'passando por limpos, quando são justamente os dois que o placar mais mexe, só que no sentido ' +
    'contrário. Quem sobe não joga assim porque escolheu: joga assim porque está ganhando.</p>' +
    '<p class="sb-nota"><b>A ressalva, e ela é grande: isto é perfil por DESFECHO, não game state minuto ' +
    'a minuto.</b> A base tem uma linha por time por partida, então o que se mede aqui é "como o time ' +
    'jogou nos jogos que terminaram em derrota", e não "como jogou nos 20 minutos em que esteve atrás no ' +
    'placar". O time que abre o placar aos 5 e leva o empate aos 90 entra inteiro na pilha do empate. ' +
    'Isso espalha o efeito e <b>encolhe</b> o que se mede: os ' + sbN1(P.mu) + ' pontos de posse e os ' +
    sbN2(Math.abs(RB.delta)) + ' de correlação que somem no acerto do alvo são <b>piso</b>, não o tamanho ' +
    'do game state. <b>E há um segundo limite, que num dos casos anda para o outro lado:</b> os jogos que ' +
    'um clube perde são, em média, contra adversários melhores, e essa parcela não foi separada do placar. ' +
    'Na posse ela empurra <b>contra</b> o que se mediu (contra time melhor se tem menos bola), então os ' +
    sbN1(P.mu) + ' pontos continuam sendo piso; no <b>acerto do alvo</b> ela empurra para o mesmo lado do ' +
    'placar, e ali os ' + sbN1(inventa) + '% são <b>teto</b>, não piso. O número de verdade exige outra ' +
    'exportação do Wyscout — a de eventos com o minuto do gol —, e ela não existe nesta base.</p>' +
    '</div>';
}

/* ---------- distribuicao de elenco por idade ----------

   As faixas sao fechadas a ESQUERDA: "20 a 23" e 20, 21 e 22. Sem essa convencao, alguem
   soma o atleta de 23 nas duas faixas vizinhas e o total passa de 100%.

   A cor e um DEGRADE de um tom so, do mais claro (jovem) ao mais forte (veterano), porque
   faixa etaria e ordem, nao categoria. Usar cinco cores diferentes aqui faria a tela
   sugerir que 23-27 e tao distante de 27-30 quanto de ate-20, e nao e. Cada pedaco ainda
   vem rotulado, entao a cor nunca e a unica pista. */
function sbIdade(linhas) {
  const fora = { total: {}, g: {} };
  SB_GRUPOS.forEach(g => { fora.g[g] = {}; SB_FAIXAS.forEach(f => { fora.g[g][f] = { min: 0, n: 0 }; }); });
  SB_FAIXAS.forEach(f => { fora.total[f] = { min: 0, n: 0 }; });
  const alvo = new Set(linhas.map(x => x.ano + '|' + x.clube));
  SB_IDADE_POR_CLUBE.forEach(c => {
    if (!alvo.has(c.ano + '|' + c.clube)) return;
    SB_GRUPOS.forEach(g => SB_FAIXAS.forEach(f => {
      fora.g[g][f].min += c.g[g][f].min; fora.g[g][f].n += c.g[g][f].n;
      fora.total[f].min += c.g[g][f].min; fora.total[f].n += c.g[g][f].n;
    }));
  });
  return fora;
}
/* Percentuais de uma distribuicao {faixa:{min,n}}, na chave pedida (min ou n). */
function sbIdadePct(d, chave) {
  const tot = SB_FAIXAS.reduce((s, f) => s + d[f][chave], 0) || 1;
  return SB_FAIXAS.map(f => d[f][chave] / tot * 100);
}

/* Uma barra empilhada de 100% em que TODO pedaco mostra o seu numero.

   O pedaco estreito nao tem como levar o rotulo dentro — "até 20" chega a 0,7%, que sao tres
   pixels. Entao o numero desce para baixo da barra, ligado por um tracinho ao pedaco de onde
   saiu. E como dois estreitos podem ser vizinhos (goleiro de quem cai tem 4,3% e 1,0% um ao
   lado do outro), cada rotulo de fora empurra o proximo para a direita se estiverem perto
   demais: e melhor o tracinho sair torto do que dois numeros se sobreporem. */
function sbEmpilhada(rot, pcts, y, esq, larg, forte) {
  const DENTRO = 30, LARG_ROT = 27;
  let x = esq, ultimoFora = -1e9;
  const dentro = [], fora = [];
  pcts.forEach((p, i) => {
    const w = p / 100 * larg, cx = x, meio = cx + w / 2;
    x += w;
    dentro.push('<rect x="' + cx.toFixed(1) + '" y="' + y + '" width="' + Math.max(0, w - 1).toFixed(1) +
      '" height="16" fill="var(--sb-i' + (i + 1) + ')"/>');
    const txt = sbN1(p) + '%';
    if (w >= DENTRO) {
      dentro.push('<text x="' + meio.toFixed(1) + '" y="' + (y + 12) + '" text-anchor="middle" ' +
        'class="sbx-emp t' + (i + 1) + '">' + txt + '</text>');
    } else {
      const px = Math.max(meio, ultimoFora + LARG_ROT);
      ultimoFora = px;
      fora.push('<line x1="' + meio.toFixed(1) + '" y1="' + (y + 16) + '" x2="' + px.toFixed(1) +
          '" y2="' + (y + 21) + '" class="sbx-fio"/>' +
        '<text x="' + px.toFixed(1) + '" y="' + (y + 30) + '" text-anchor="middle" class="sbx-fora">' +
          txt + '</text>');
    }
  });
  return '<text x="' + (esq - 8) + '" y="' + (y + 12) + '" text-anchor="end" class="sbx-rot' +
    (forte ? ' forte' : '') + '">' + esc(rot) + '</text>' + dentro.join('') + fora.join('');
}

function sbLegendaIdade() {
  return '<div class="sb-leg">' + SB_FAIXA_ROT.map((r, i) =>
    '<span><i class="q" style="background:var(--sb-i' + (i + 1) + ')"></i>' + esc(r) + ' anos</span>').join('') +
    '</div>';
}

function sbBlocoIdade() {
  const L = sbComp();
  const por = f => sbIdade(L.filter(x => x.faixa === f));
  const s = por('sobe'), m = por('meio'), c = por('cai');
  const ESQ = 168, LARG = 400;
  const PASSO = 36;   /* 16 da barra + espaco para o numero que desce */
  const linha = (rot, d, y, forte) => sbEmpilhada(rot, sbIdadePct(d, 'min'), y, ESQ, LARG, forte);

  const GRUPO_ROT = { goleiro: 'Goleiro', defesa: 'Defesa', meio: 'Meio-campo', ataque: 'Ataque' };
  const setores = SB_GRUPOS.map((g, i) => {
    const y = i * 96;
    return '<text x="0" y="' + (y + 11) + '" class="sbx-tit">' + GRUPO_ROT[g].toUpperCase() + '</text>' +
      sbEmpilhada('sobe', sbIdadePct(s.g[g], 'min'), y + 18, ESQ, LARG, true) +
      sbEmpilhada('cai', sbIdadePct(c.g[g], 'min'), y + 54, ESQ, LARG, true);
  }).join('');

  /* o numero que mais separa: a fatia de minutos dos 30+ e a dos 20-23 */
  const v30 = x => sbIdadePct(x.total, 'min')[4], v2023 = x => sbIdadePct(x.total, 'min')[1];
  const m30 = g => sbIdadePct(s.g[g], 'min')[4], c30 = g => sbIdadePct(c.g[g], 'min')[4];

  return '<div class="sb-bloco">' +
    '<span class="sb-rot">Distribuição de elenco por idade · % dos minutos</span>' +
    sbLegendaIdade() +
    '<div class="sb-tela"><svg viewBox="0 0 620 ' + (PASSO * 3 + 4) + '" class="sb-svg">' +
      linha('quem sobe (1º–4º)', s.total, 4, true) +
      linha('meio (5º–16º)', m.total, 4 + PASSO) +
      linha('quem cai (17º–20º)', c.total, 4 + PASSO * 2, true) +
    '</svg></div>' +
    '<p class="sb-nota"><b>Quem cai é mais velho onde importa.</b> Os atletas de 30 anos ou mais levam <b>' +
    sbN1(v30(c)) + '%</b> dos minutos de quem cai contra <b>' + sbN1(v30(s)) + '%</b> de quem sobe. E a faixa ' +
    'de <b>20 a 23</b> — a idade em que o atleta já joga e ainda valoriza — é o espelho: ' + sbN1(v2023(s)) +
    '% dos minutos de quem sobe contra ' + sbN1(v2023(c)) + '% de quem cai, quase metade.</p>' +

    '<span class="sb-rot" style="margin-top:6px">Por grupo de posição · % dos minutos do setor</span>' +
    '<div class="sb-tela"><svg viewBox="0 0 620 ' + (SB_GRUPOS.length * 96 + 4) + '" class="sb-svg">' +
      setores + '</svg></div>' +
    '<p class="sb-nota"><b>O meio-campo é onde a diferença de idade grita.</b> Quem cai dá <b>' +
    sbN1(c30('meio')) + '%</b> dos minutos do meio a atletas de 30+; quem sobe, <b>' + sbN1(m30('meio')) +
    '%</b>. São ' + sbN1(c30('meio') - m30('meio')) + ' pontos — de longe a maior distância entre os quatro ' +
    'setores. Na defesa a diferença é de ' + sbN1(c30('defesa') - m30('defesa')) + ' pontos, e <b>no ataque ' +
    'praticamente não existe</b> (' + sbN1(m30('ataque')) + '% contra ' + sbN1(c30('ataque')) + '%).</p>' +
    '<p class="sb-nota">O goleiro é o setor velho de todo mundo — 30+ leva mais da metade dos minutos nas ' +
    'três faixas. É o único em que a idade não separa nada, e faz sentido: goleiro joga até tarde.</p>' +
    '<p class="sb-nota">Duas ressalvas. A idade é a do atleta em <b>setembro</b> daquele ano, conferida ' +
    'contra 3.181 datas de nascimento do Transfermarkt (exata em 90%, um ano de diferença em 9% — e parte ' +
    'desses 9% é homônimo casado errado). Serve para faixas de três e quatro anos; não serve para conta no ' +
    'nível do atleta. E o grupo de posição sai da <b>posição principal do Wyscout</b>, a primeira da lista ' +
    'dele: quem não é goleiro, zaga, lateral nem meio entra em "ataque".</p>' +
    '</div>';
}

/* Gols de bola parada — o que dá para medir, e o que não dá.

   ESTE NUMERO NAO EXISTE NA BASE. O Team Stats do Wyscout conta bolas paradas e quantas
   viram remate, nunca quantas viram gol; a base por atleta conta gol de cabeca e penalti.
   O que se monta aqui e "gol de cabeca + penalti convertido", que e um TETO: pega quase
   todo gol de escanteio e falta cruzada, mas leva junto cabecada de cruzamento em jogada
   corrida, e deixa de fora o gol de falta batida rasteiro e a sobra de escanteio chutada.
   Esta escrito na tela porque um numero desses sem etiqueta vira verdade em duas semanas. */
function sbBlocoGolsParada() {
  const cab = sbPorFaixa('cabeca'), pen = sbPorFaixa('penCon'), gp = sbPorFaixa('gp');
  const prox = f => cab[f] + pen[f], pct = f => prox(f) / gp[f] * 100;
  const ESQ = 168, LARG = 380, ESC = LARG / Math.max(gp.sobe, gp.meio, gp.cai);
  const linha = (rot, f, y, forte) => {
    const a = cab[f] * ESC, b = pen[f] * ESC, c = (gp[f] - prox(f)) * ESC;
    return '<text x="' + (ESQ - 8) + '" y="' + (y + 12) + '" text-anchor="end" class="sbx-rot' +
        (forte ? ' forte' : '') + '">' + rot + '</text>' +
      '<rect x="' + ESQ + '" y="' + y + '" width="' + (a - 1).toFixed(1) + '" height="16" fill="var(--sb-i5)"/>' +
      '<rect x="' + (ESQ + a).toFixed(1) + '" y="' + y + '" width="' + (b - 1).toFixed(1) +
        '" height="16" fill="var(--sb-i3)"/>' +
      '<rect x="' + (ESQ + a + b).toFixed(1) + '" y="' + y + '" width="' + (c - 1).toFixed(1) +
        '" height="16" fill="var(--sb-i1)"/>' +
      '<text x="' + (ESQ + LARG * (gp[f] / Math.max(gp.sobe, gp.meio, gp.cai)) + 8).toFixed(1) + '" y="' +
        (y + 12) + '" class="sbx-num">' + sbN1(gp[f]) + ' gols</text>';
  };
  return '<div class="sb-bloco">' +
    '<span class="sb-rot">Gols de bola parada — o que dá para medir</span>' +
    '<div class="sb-leg"><span><i class="q" style="background:var(--sb-i5)"></i>de cabeça</span>' +
    '<span><i class="q" style="background:var(--sb-i3)"></i>pênalti</span>' +
    '<span><i class="q" style="background:var(--sb-i1)"></i>todo o resto</span></div>' +
    '<div class="sb-tela"><svg viewBox="0 0 620 76" class="sb-svg">' +
      linha('quem sobe', 'sobe', 4, true) + linha('meio', 'meio', 24) + linha('quem cai', 'cai', 44, true) +
    '</svg></div>' +
    '<p class="sb-nota"><b>Antes do número, o aviso: ele não existe na base.</b> O Wyscout conta quantas ' +
    'bolas paradas viram remate, nunca quantas viram gol. O que dá para somar é <b>gol de cabeça + pênalti ' +
    'convertido</b>, que é um <b>teto</b>: pega quase todo gol de escanteio e de falta cruzada, mas leva ' +
    'junto a cabeçada de cruzamento em jogada corrida, e deixa de fora o gol de falta rasteira e a sobra de ' +
    'escanteio chutada.</p>' +
    '<p class="sb-nota">Com essa etiqueta: quem sobe faz <b>' + sbN1(prox('sobe')) + '</b> desses gols por ' +
    'temporada e quem cai, <b>' + sbN1(prox('cai')) + '</b>. Mas <b>a proporção é igual</b> — ' +
    sbN1(pct('sobe')) + '% dos gols de quem sobe contra ' + sbN1(pct('cai')) + '% de quem cai, e a relação ' +
    'com a posição final é de apenas ' + sbN2(sbRho('bpPct')) + '.</p>' +
    '<p class="sb-nota"><b>A conclusão que isso permite é específica.</b> Dos ' +
    sbN1(gp.sobe - gp.cai) + ' gols que separam quem sobe de quem cai, só <b>' +
    sbN1(prox('sobe') - prox('cai')) + '</b> vêm da bola parada; <b>' +
    sbN1((gp.sobe - prox('sobe')) - (gp.cai - prox('cai'))) + '</b> vêm do resto. Bola parada acompanha ' +
    'quem é bom, não fabrica quem sobe. O que separa de verdade, na bola parada, é outra coisa: ' +
    '<b>transformar a cobrança em finalização</b> — esse sim anda com a posição final a ' +
    sbN2(sbRho('bpConv')) + '.</p>' +
    '<p class="sb-nota">Para ter o número de verdade seria preciso outra exportação do Wyscout: a de ' +
    '<b>eventos por tipo de jogada</b> (ou a aba de bola parada do próprio site), que marca a origem de cada ' +
    'gol. Com ela eu refaço este bloco sem proxy nenhum.</p>' +
    '</div>';
}

/* ---------- a segunda camada de perguntas ----------
   Nenhum destes blocos precisou de dado novo. Precisava so de alguem perguntar. */

/* Media ignorando os vazios. Existe porque `pctFicou` e `novos` sao nulos em 44 dos 100
   clube-temporada (o clube nao estava na Serie B no ano anterior) e zero ali seria mentira. */
function sbMediaVal(xs) {
  const v = xs.filter(x => x !== null && x !== undefined && !isNaN(x));
  return v.length ? sbMedia(v) : NaN;
}
function sbPorFaixaVal(campo) {
  const f = { sobe: [], meio: [], cai: [] };
  sbComp().forEach(x => f[x.faixa].push(x[campo]));
  return { sobe: sbMediaVal(f.sobe), meio: sbMediaVal(f.meio), cai: sbMediaVal(f.cai),
           n: { sobe: f.sobe.filter(x => x != null && !isNaN(x)).length,
                meio: f.meio.filter(x => x != null && !isNaN(x)).length,
                cai: f.cai.filter(x => x != null && !isNaN(x)).length } };
}

/* ---------- o recorte que tira o calendario do meio ----------

   O corte por ADVERSARIO que o bloco abaixo usa (os seis melhores adversarios de cada
   clube, 12 jogos para todo mundo) resolveu a CONTAGEM e nao resolveu o NIVEL: os seis
   melhores adversarios de quem subiu valem 63,3 pontos e os de quem caiu, 64,3, porque
   quem sobe se tira do topo da lista e ganha um adversario mais fraco no lugar da propria
   vaga. O recorte que zera isso e o jogo contra o 5o e o 6o COLOCADOS: eles nao estao em
   nenhuma das duas faixas, entao os 16 clubes que subiram e os 16 que cairam enfrentaram
   os MESMOS dois adversarios, duas vezes cada, e o adversario medio e identico dos dois
   lados — 61,25 pontos.

   O que sai daqui: a contagem 10 x 12, o rendimento no recorte limpo e a queda contra o
   proprio ritmo. Os dois primeiros passam na regua; o terceiro nao, e a tela diz isso. */

/* O calendario, tirado SO da SB_TABELAS. Numa temporada completa cada clube enfrenta os
   outros 19 duas vezes, entao o adversario medio vale (pontos do ano inteiro − pontos do
   clube) / 19, e a faixa dos seis melhores adversarios e a media dos seis primeiros da
   tabela sem o proprio clube. Nao precisa de coluna nova, e por isso nao tem: conferido
   contra o jogo a jogo do Wyscout, bate em 0,000000 nos 32 clubes que subiram e cairam. */
function sbA04Calendario() {
  const t = { sobe: [], meio: [], cai: [] }, s6 = { sobe: [], meio: [], cai: [] },
        q = { sobe: [], meio: [], cai: [] };
  sbComp().forEach(x => {
    const ano = sbAnoDados(x.ano).slice().sort((a, b) => a.pos - b.pos);
    const soma = ano.reduce((a, y) => a + y.pts, 0);
    t[x.faixa].push((soma - x.pts) / (ano.length - 1));
    s6[x.faixa].push(sbMedia(ano.filter(y => y.clube !== x.clube).slice(0, 6).map(y => y.pts)));
    q[x.faixa].push(sbMedia(ano.filter(y => y.pos === 5 || y.pos === 6).map(y => y.pts)));
  });
  const m = o => ({ sobe: sbMedia(o.sobe), meio: sbMedia(o.meio), cai: sbMedia(o.cai) });
  return { todos: m(t), top6: m(s6), q56: m(q) };
}

/* O recorte limpo, clube a clube. `ppjFora` e o ritmo do MESMO clube no resto do calendario
   com os jogos da faixa FORA do denominador (leave-one-band-out) — sem esse desconto o
   "proprio ritmo" ainda carregaria os 4 jogos da faixa e o clube estaria sendo comparado em
   parte consigo mesmo.

   Vale registrar o que o desconto NAO faz: com faixa de tamanho fixo ele e uma
   transformacao afim exata do sem-desconto (ppj56 − ritmo total = 34/38 vezes ppj56 −
   ppjFora), entao muda o tamanho do numero e nao muda nem o posto nem o p da regua. E por
   isso que a nota da tela diz as duas coisas. */
function sbA04Linhas() {
  return sbComp().filter(x => x.jogos56 > 0 && x.j > x.jogos56).map(x => {
    const ppj = x.pts56 / x.jogos56;
    const ppjFora = (x.pts - x.pts56) / (x.j - x.jogos56);
    return { faixa: x.faixa, ano: x.ano, j: x.j, jG6: x.jG6, jogos: x.jogos56,
             fora: x.j - x.jogos56,
             ppj: ppj, aprov: x.pts56 / (x.jogos56 * 3) * 100, xgd: x.xgd56,
             ppjFora: ppjFora, queda: ppj - ppjFora };
  });
}

/* A REGUA DESTE RECORTE E PERMUTACAO EXATA, NAO SIMULACAO. Sem regua, "todo mundo rende
   menos contra os fortes" e a definicao de adversario mais forte, nao um achado.

   Em cada temporada completa ha 4 clubes que sobem e 4 que caem: C(8,4) = 70 maneiras de
   repartir os oito rotulos daquele ano, 70^4 = 24.010.000 no total. Nao se enumeram as 24
   milhoes — enumeram-se os 4.900 pares de duas temporadas de cada lado e cruzam-se por
   busca binaria, o que devolve a MESMA contagem, exata, em milissegundos. Sem sorteio e sem
   semente: o numero da tela nao muda de uma carga para outra, que e a diferenca entre uma
   regua e um numero que depende do dia.

   Duas guardas. A estatistica so e a soma dos residuos anuais dividida por 16 quando sobe e
   cai tem o mesmo tamanho; se um dia nao tiverem, o retorno e NaN em vez de um numero
   errado. E com mais de seis temporadas completas os dois lados nao cabem na memoria do
   navegador — ali a conta vira amostragem com semente fixa.

   `Number.isFinite` e nao `isFinite`: o global converte antes de testar, e isFinite(null)
   e true — um xgd56 nulo entraria na regua valendo 0,000 em vez de ser descartado. */
function sbA04Regua(campo) {
  const L = sbA04Linhas().filter(x => x.faixa !== 'meio' && Number.isFinite(x[campo]));
  const nS = L.filter(x => x.faixa === 'sobe').length;
  if (!nS || nS !== L.length - nS) return { combos: 0, cauda: 0, p: NaN };
  const dist = SB_COMPLETAS.filter(a => L.some(x => x.ano === a)).map(a => {
    const g = L.filter(x => x.ano === a), v = g.map(x => x[campo]);
    const k = g.filter(x => x.faixa === 'sobe').length;
    const tot = v.reduce((s, y) => s + y, 0), fora = [];
    (function cmb(i, resta, soma) {
      if (!resta) { fora.push(2 * soma - tot); return; }
      for (let j = i; j <= v.length - resta; j++) cmb(j + 1, resta - 1, soma + v[j]);
    })(0, k, 0);
    return fora;
  });
  const corte = Math.ceil(dist.length / 2);
  const tam = d => d.reduce((a, x) => a * x.length, 1);
  if (tam(dist.slice(0, corte)) > 3e6 || tam(dist.slice(corte)) > 3e6) {
    return { combos: 0, cauda: 0, p: NaN };
  }
  const cruza = d => d.reduce((a, x) => {
    const r = []; a.forEach(u => x.forEach(w => r.push(u + w))); return r;
  }, [0]);
  const A = cruza(dist.slice(0, corte)), B = cruza(dist.slice(corte)).sort((x, y) => x - y);
  const obs = sbMedia(L.filter(x => x.faixa === 'sobe').map(x => x[campo])) -
              sbMedia(L.filter(x => x.faixa === 'cai').map(x => x[campo]));
  const alvo = Math.abs(obs) * nS;
  const antes = v => {
    let lo = 0, hi = B.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (B[m] < v) lo = m + 1; else hi = m; }
    return lo;
  };
  let cauda = 0;
  A.forEach(x => { cauda += B.length - antes(alvo - x - 1e-9); cauda += antes(-alvo - x + 1e-9); });
  return { combos: A.length * B.length, cauda: cauda, p: cauda / (A.length * B.length), obs: obs };
}

/* Contra quem se fazem os pontos, e quando. */
function sbBlocoAdversario() {
  /* As faixas sao os seis melhores, os sete do meio e os seis piores ADVERSARIOS de cada
     clube — nao as posicoes 1 a 6 da tabela. Ninguem joga contra si mesmo: pelo corte da
     tabela, quem terminou no G4 tinha 10 jogos contra o G6 e quem caiu tinha 12. */
  const top = sbPorFaixa('aprovTop6'), mio = sbPorFaixa('aprovMio7'), bot = sbPorFaixa('aprovBot6');
  /* Aproveitamento vira ponto por jogo, que e a unidade da tabela: 100% = 3 pontos. */
  const ppj = m => (m.sobe - m.cai) * 3 / 100;
  const difs = [ppj(top), ppj(mio), ppj(bot)];
  const vao = Math.max(...difs) - Math.min(...difs);
  const X = 180, ESC = 3.6;
  const grupo = (rot, m, y) =>
    '<text x="0" y="' + (y + 12) + '" class="sbx-rot forte">' + rot + '</text>' +
    sbBarra('', m.sobe * ESC, sbN1(m.sobe) + '%', 'var(--sb-sobe)', y, X) +
    sbBarra('', m.meio * ESC, sbN1(m.meio) + '%', 'var(--sb-neutro)', y + 19, X) +
    sbBarra('', m.cai * ESC, sbN1(m.cai) + '%', 'var(--sb-cai)', y + 38, X);
  /* quantos dos que subiram ja estavam no G4 no fim do primeiro turno */
  let noG4 = 0;
  SB_COMPLETAS.forEach(ano => {
    const g = sbComp().filter(x => x.ano === ano).slice().sort((a, b) => b.pts1t - a.pts1t).slice(0, 4);
    noG4 += g.filter(x => x.pos <= 4).length;
  });
  /* o recorte sem calendario — sbA04Calendario / sbA04Linhas / sbA04Regua, logo acima */
  const a4c = sbA04Calendario(), a4L = sbA04Linhas();
  const a4 = (f, c) => sbMedia(a4L.filter(x => x.faixa === f).map(x => x[c]));
  const a4n = f => a4L.filter(x => x.faixa === f).length;
  /* imprime UM numero quando a contagem e a mesma em todos os clubes da faixa, e "x a y"
     quando nao e. A frase "10 contra 12, exato nos quatro anos" so pode ir para a tela
     assim: se um dia deixar de ser exata, o texto passa a dizer a faixa sozinho — e a
     propria frase ao redor some junto, pelo teste de indexOf(' a ') no paragrafo. */
  const a4j = (f, c) => {
    const v = a4L.filter(x => x.faixa === f).map(x => x[c]);
    const lo = Math.min.apply(null, v), hi = Math.max.apply(null, v);
    return lo === hi ? sbN0(lo) : sbN0(lo) + ' a ' + sbN0(hi);
  };
  const a4q = sbMedia(a4L.filter(x => x.faixa !== 'meio').map(x => x.queda));
  const a4rP = sbA04Regua('ppj'), a4rX = sbA04Regua('xgd'), a4rQ = sbA04Regua('queda');
  const t1 = sbPorFaixa('pts1t'), t2 = sbPorFaixa('pts2t');
  const ini = sbPorFaixa('pts10ini'), fim = sbPorFaixa('pts10fim');
  return '<div class="sb-bloco">' +
    '<span class="sb-rot">Contra quem se fazem os pontos · aproveitamento</span>' +
    '<div class="sb-leg"><span><i style="background:var(--sb-sobe)"></i>sobe</span>' +
    '<span><i class="q" style="background:var(--sb-neutro)"></i>meio</span>' +
    '<span><i style="background:var(--sb-cai)"></i>cai</span></div>' +
    '<div class="sb-tela"><svg viewBox="0 0 620 186" class="sb-svg">' +
      grupo('os 6 melhores adversários', top, 6) +
      grupo('os 7 do meio', mio, 68) +
      grupo('os 6 piores adversários', bot, 130) +
    '</svg></div>' +
    '<p class="sb-nota"><b>A vantagem de quem sobe não é maior contra os fortes.</b> ' +
    'Em ponto por jogo — a unidade da tabela —, quem sobe faz <b>' + sbN2(ppj(top)) + '</b> a mais que ' +
    'quem cai contra os seis melhores adversários, <b>' + sbN2(ppj(mio)) + '</b> contra os sete do meio ' +
    'e <b>' + sbN2(ppj(bot)) + '</b> contra os seis piores. As três diferenças cabem em ' + sbN2(vao) +
    ' ponto por jogo uma da outra, e a dos jogos grandes não é a maior. <b>Não existe ' +
    'time que sobe por bater os fortes</b>: sobe quem ganha mais em todo lugar.</p>' +
    '<p class="sb-nota"><b>A leitura anterior vinha de uma razão, e a razão estava inflada.</b> Em ' +
    'aproveitamento, quem sobe tira ' + sbN1(top.sobe) + '% contra os seis melhores e quem cai, ' +
    sbN1(top.cai) + '% — <b>' + sbN1(top.sobe / top.cai) + '×</b>; contra os seis piores é ' +
    sbN1(bot.sobe) + '% contra ' + sbN1(bot.cai) + '%, <b>' + sbN1(bot.sobe / bot.cai) + '×</b>. O ' +
    'múltiplo quase dobra porque o denominador de cima é pequeno — quem cai quase não pontua contra os ' +
    'melhores —, não porque a diferença seja maior ali. E em posto, quem mais acompanha a posição final ' +
    'é o aproveitamento contra <b>o meio</b> da tabela (' + sbN2(sbRho('aprovMio7')) + '), não contra os ' +
    'melhores (' + sbN2(sbRho('aprovTop6')) + ') nem contra os piores (' + sbN2(sbRho('aprovBot6')) +
    ').</p>' +
    '<p class="sb-nota">Ressalva: são 16 clubes de cada lado em quatro temporadas, e ' + sbN2(vao) +
    ' ponto por jogo de vão entre as três faixas é pouco para essa amostra. O que o dado sustenta é ' +
    'que a distância aparece <b>nas três</b>, com tamanho parecido; não sustenta ordená-las.</p>' +
    '<p class="sb-nota"><b>Antes de comparar o rendimento contra os fortes, a contagem — e ela não é ' +
    'igual dos dois lados.</b> Pelas posições 1 a 6 da tabela, quem terminou no G4 jogou <b>' +
    a4j('sobe', 'jG6') + '</b> partidas contra o G6 e quem caiu jogou <b>' + a4j('cai', 'jG6') +
    '</b>' + (a4j('sobe', 'jG6').indexOf(' a ') < 0 && a4j('cai', 'jG6').indexOf(' a ') < 0 ?
    ', o mesmo número nas quatro temporadas' : '') + ' — ninguém joga contra si mesmo. É a mesma ' +
    'razão pela qual o calendário inteiro de quem sobe é mais fraco: adversário médio de ' +
    sbN1(a4c.todos.sobe) + ' pontos contra ' + sbN1(a4c.todos.cai) + ' de quem cai. O corte por ' +
    'adversário do gráfico acima conserta a <b>contagem</b> — seis adversários, duas vezes cada, ' +
    'para todo mundo — e não conserta o <b>nível</b>: os seis melhores adversários de quem sobe ' +
    'valem ' + sbN1(a4c.top6.sobe) + ' pontos e os de quem cai, ' + sbN1(a4c.top6.cai) + '.</p>' +
    '<p class="sb-nota"><b>O recorte que zera o calendário são os jogos contra o 5º e o 6º.</b> Eles ' +
    'não estão em nenhuma das duas faixas, então os ' + a4n('sobe') + ' clubes que subiram e os ' +
    a4n('cai') + ' que caíram enfrentaram os mesmos dois adversários, duas vezes cada: ' +
    a4j('sobe', 'jogos') + ' jogos de cada lado, adversário de ' + sbN1(a4c.q56.sobe) +
    ' pontos para os dois — diferença de calendário zero. Ali quem sobe faz <b>' +
    sbN2(a4('sobe', 'ppj')) + '</b> ponto por jogo e quem cai, <b>' + sbN2(a4('cai', 'ppj')) + '</b> (' +
    sbN1(a4('sobe', 'aprov')) + '% contra ' + sbN1(a4('cai', 'aprov')) + '% de aproveitamento), com ' +
    'saldo de xG de ' + sbN2s(a4('sobe', 'xgd')) + ' por jogo contra ' + sbN2s(a4('cai', 'xgd')) +
    '. Das <b>' + sbN0(a4rP.combos) + '</b> maneiras de repartir os rótulos sobe e cai dentro de cada ' +
    'temporada, ' + sbN0(a4rP.cauda) + ' dão diferença de ponto tão grande quanto essa e ' +
    sbN0(a4rX.cauda) + ' dão a de xG. A régua de ponto é a mais frouxa das duas: o rótulo sobe/cai saiu ' +
    'dos pontos da temporada, e estes ' + a4j('sobe', 'jogos') + ' jogos são parte deles. <b>Quem tira o ' +
    'calendário da conta aqui é o desenho — os mesmos dois adversários dos dois lados —, não o p.</b></p>' +
    '<p class="sb-nota"><b>E também não é uma vantagem contra os fortes: é a vantagem de sempre.</b> ' +
    'Fora desses jogos a distância já é ' + sbN2(a4('sobe', 'ppjFora') - a4('cai', 'ppjFora')) +
    ' ponto por jogo, maior que os ' + sbN2(a4('sobe', 'ppj') - a4('cai', 'ppj')) + ' de dentro. ' +
    'Medido contra o próprio ritmo — com os jogos da faixa fora do denominador, senão o clube se ' +
    'compara em parte consigo mesmo —, quem sobe perde ' + sbN2(Math.abs(a4('sobe', 'queda'))) +
    ' ponto por jogo contra o 5º e o 6º e quem cai perde ' + sbN2(Math.abs(a4('cai', 'queda'))) +
    ': a diferença é de ' + sbN2s(a4('sobe', 'queda') - a4('cai', 'queda')) + ' e aparece em ' +
    sbN1(a4rQ.p * 100) + '% das repartições. <b>Perder ' + sbN2(Math.abs(a4q)) + ' ponto por jogo ' +
    'contra o 5º e o 6º — e os dois lados perdem — é a definição de adversário mais forte, não um ' +
    'achado.</b> A ressalva deste recorte: são ' + a4j('sobe', 'jogos') + ' jogos por clube, ' +
    sbN0(a4L.filter(x => x.faixa === 'sobe').reduce((s, x) => s + x.jogos, 0)) +
    ' partidas de cada lado — ele compra calendário limpo pagando em amostra, vale no agregado das ' +
    'quatro temporadas e não descreve clube nenhum. E tirar ou não os jogos da faixa do denominador ' +
    'muda o tamanho do número, nunca o veredito: com faixa de tamanho fixo uma versão é a outra ' +
    'multiplicada por ' + a4j('sobe', 'fora') + '/' + a4j('sobe', 'j') + ', e a régua devolve ' +
    'a mesma conta.</p>' +
    '<p class="sb-nota"><b>E o acesso não é decidido na largada.</b> Quem sobe faz ' + sbN1(t1.sobe) +
    ' pontos no 1º turno e ' + sbN1(t2.sobe) + ' no 2º — o mesmo ritmo do começo ao fim. Quem cai piora (' +
    sbN1(t1.cai) + ' e ' + sbN1(t2.cai) + '). Nas dez últimas rodadas a diferença é a maior do ano: <b>' +
    sbN1(fim.sobe) + ' pontos contra ' + sbN1(fim.cai) + '</b>.</p>' +
    '<p class="sb-nota">Dos 16 acessos, <b>' + noG4 + '</b> já estavam no G4 na metade do campeonato — ' +
    'ou seja, <b>' + (16 - noG4) + ' entraram no segundo turno</b>. Estar fora na 19ª rodada não decide ' +
    'nada; estar sem ritmo, sim.</p>' +
    '</div>';
}

/* Media de UMA lista com a margem de 95%.

   Diferente do `sbMargem`, que e Welch entre sobe e cai: aqui a pergunta e "este excedente
   e diferente de ZERO?", que e a pergunta de todo residuo contra a permutacao. Ignora os
   vazios — o `ptsAposDcasa` do América-MG de 2024 e nulo porque o clube nao perdeu nenhuma
   em casa, e zero ali seria mentira. */
function sbA3ic(xs) {
  const v = xs.filter(x => x !== null && x !== undefined && !isNaN(x));
  const n = v.length, m = sbMedia(v);
  const s = v.reduce((a, x) => a + (x - m) * (x - m), 0) / (n - 1);
  return { n: n, m: m, mar: sbT95(n - 1) * Math.sqrt(s / n) };
}

/* Regularidade: sequencias, reacao e troca de formacao.

   REESCRITO em 12/09/2026 (item A-03). O que estava aqui descontava a "reacao" do RITMO do
   proprio clube, e ritmo nao e o controle certo: ele nao sabe que o jogo seguinte a uma
   derrota fora e quase sempre em casa. Entram no lugar duas coisas, as duas vindas do
   `permutacao_sequencias()` do analisar_serieb.py — o que o ACASO previa para cada clube
   com os MESMOS resultados em outra ordem, e o mando, que explicava a reacao inteira.

   Continua valendo a regra da aba: nada aqui vem pronto do `sb_clubes.js`. O que vem de la
   sao os esperados por permutacao e os p por clube, que o navegador nao teria como calcular;
   media, residuo, margem e contagem sao feitos nesta funcao — e ate o numero de replicas
   (`SB_PERM_R`) viaja do Python, para nao haver numero de replica escrito a mao na prosa. */
function sbBlocoRegularidade() {
  const sv = sbPorFaixa('semVencer'), esv = sbPorFaixa('espSemVencer');
  const vit = sbPorFaixa('vitSeguidas'), evit = sbPorFaixa('espVitSeguidas');
  const md = c => sbMediaVal(sbComp().map(x => x[c]));
  /* Os DOIS lados do mando sobre os MESMOS clubes. O América-MG de 2024 nao perdeu nenhuma
     em casa: fora daqui, `ptsAposDcasa` seria media de 79 e `ptsAposDfora` de 80, e a
     subtracao que o leitor faz no cartao nao fecharia com o gap pareado. */
  const cmf = sbComp().filter(x => x.ptsAposDcasa != null);
  const mdP = c => sbMediaVal(cmf.map(x => x[c]));
  const ic = c => sbA3ic(sbComp().map(x => x[c]));
  const icF = (c, f) => sbA3ic(sbComp().filter(x => x.faixa === f).map(x => x[c]));
  const ps = c => sbComp().map(x => x[c]).filter(p => p !== null && p !== undefined && !isNaN(p));
  const nSig = c => ps(c).filter(p => p < 0.05).length;
  const R = SB_PERM_R.toLocaleString('pt-BR');
  const res = ic('resSemVencer'), resMT = ic('resSemVencerMT');
  const resCai = icF('resSemVencer', 'cai'), resCaiMT = icF('resSemVencerMT', 'cai');
  const excD = ic('excAposD'), excDM = ic('excAposDM'), excDMT = ic('excAposDMT');
  const excV = ic('excAposV'), excVM = ic('excAposVM');
  const gap = ic('gapMando'), gapAc = ic('gapAcaso'), gapDif = sbA3ic(sbComp().map(x => x.gapMando - x.gapAcaso));
  const fq = sbPorFaixa('formacoes'), fp = sbPorFaixa('formPct');
  const cartao = (n, r) => '<div class="sbx-cartao"><b>' + n + '</b><span>' + r + '</span></div>';
  /* Duas barras por faixa: o que aconteceu e o que a permutacao previa com os mesmos
     resultados. A escala e a mesma nas seis — senao a comparacao vira desenho. */
  const ESQ = 205, LARG = 300, ESC = LARG / Math.max(esv.cai, sv.cai);
  const par = (rot, cor, a, b, y) =>
    sbBarra(rot, a * ESC, sbN1(a), cor, y, ESQ, 1) +
    sbBarra('o acaso previa', b * ESC, sbN1(b), 'var(--sb-neutro)', y + 18, ESQ, 0, 0.45);
  return '<div class="sb-bloco">' +
    '<span class="sb-rot">Regularidade · o que o acaso já previa</span>' +
    '<div class="sbx-cartoes">' +
      cartao(sbN1(sv.sobe) + ' × ' + sbN1(sv.cai), 'maior sequência<br>SEM VENCER') +
      cartao(sbN1(esv.sobe) + ' × ' + sbN1(esv.cai), 'o que o acaso previa<br>COM OS MESMOS RESULTADOS') +
      cartao(sbN2(mdP('ptsAposDcasa')) + ' × ' + sbN2(mdP('ptsAposDfora')), 'depois de perder<br>EM CASA × FORA') +
      cartao(sbN1(fq.sobe) + ' × ' + sbN1(fq.cai), 'formações diferentes<br>NA TEMPORADA') +
    '</div>' +
    '<div class="sb-tela"><svg viewBox="0 0 620 142" class="sb-svg">' +
      '<text x="0" y="12" class="sbx-rot forte">maior sequência sem vencer, em jogos</text>' +
      par('quem sobe', 'var(--sb-sobe)', sv.sobe, esv.sobe, 24) +
      par('o meio', 'var(--sb-neutro)', sv.meio, esv.meio, 64) +
      par('quem cai', 'var(--sb-cai)', sv.cai, esv.cai, 104) +
    '</svg></div>' +
    '<p class="sb-nota"><b>A pior sequência de quem sobe dura ' + sbN1(sv.sobe) + ' jogos; a de quem cai, ' +
    sbN1(sv.cai) + '.</b> Só que o acaso previa <b>' + sbN1(esv.cai) + '</b> para quem cai e <b>' +
    sbN1(esv.sobe) + '</b> para quem sobe — embaralhando os MESMOS resultados de cada clube, ' + R + ' ' +
    'vezes, sem nenhuma memória de um jogo para o outro. A barra do acaso é maior nas três faixas: ' +
    'sequência sem vencer é <b>aritmética da taxa de vitória</b>, não fase.</p>' +
    '<p class="sb-nota">O tamanho disso: o esperado pelo acaso acompanha a posição final a <b>' +
    sbN2(sbRho('espSemVencer', 1)) + '</b> — quase a tabela inteira. O observado acompanha a ' +
    sbN2(sbRho('semVencer', 1)) + ', e o que sobra depois de descontar o acaso, a ' +
    sbN2s(sbRho('resSemVencer', 1)) + '. Com as vitórias seguidas é igual: ' + sbN1(vit.sobe) + ' × ' +
    sbN1(vit.cai) + ' observadas contra ' + sbN1(evit.sobe) + ' × ' + sbN1(evit.cai) + ' previstas, e o ' +
    'resíduo dá ' + sbN2s(ic('resVitSeguidas').m) + ' ± ' + sbN2(ic('resVitSeguidas').mar) + ' jogo.</p>' +
    '<p class="sb-nota">O resíduo da sequência sem vencer é <b>' + sbN2s(res.m) + ' ± ' + sbN2(res.mar) +
    ' jogo</b> — e o sinal é negativo: as sequências reais são mais CURTAS que as do acaso, não mais ' +
    'longas. O efeito mora em quem cai (' + sbN2s(resCai.m) + ' ± ' + sbN2(resCai.mar) + '). Mas basta ' +
    'o acaso respeitar mando e força do adversário para ele encolher a ' + sbN2s(resMT.m) + ' ± ' +
    sbN2(resMT.mar) + ' (e a ' + sbN2s(resCaiMT.m) + ' ± ' + sbN2(resCaiMT.mar) + ' em quem cai): ' +
    '<b>vira ruído</b>. Clube a clube, o p de permutação fica abaixo de 0,05 em <b>' +
    nSig('pSemVencer') + ' dos ' + ps('pSemVencer').length + '</b> — o acaso sozinho previa ' +
    Math.round(0.05 * ps('pSemVencer').length) + ' — e o Benjamini-Hochberg a 5% deixa passar ' +
    sbBHconta(ps('pSemVencer'), 0.05) + '.</p>' +
    '<p class="sb-nota"><b>A reação depois de uma derrota é o jogo seguinte ser em casa.</b> Os ' +
    sbComp().length + ' clube-temporada tiram ' + sbN2(md('ptsAposD')) + ' ponto no jogo seguinte a ' +
    'uma derrota, contra ' + sbN2(md('espAposD')) + ' do acaso cego: ' + sbN2s(excD.m) + ' ± ' +
    sbN2(excD.mar) + ', parecia achado (o acaso cego previa ' + sbN2(md('espAposDcasa')) +
    ' depois de perder em casa e ' + sbN2(md('espAposDfora')) + ' depois de perder fora: iguais, ' +
    'porque ele não sabe o que é mando). Mas depois de perder <b>em casa</b> o clube tira ' +
    sbN2(mdP('ptsAposDcasa')) + ' e depois de perder <b>fora</b>, ' + sbN2(mdP('ptsAposDfora')) +
    ' — ' + sbN2s(gap.m) + ' ± ' + sbN2(gap.mar) + ' de diferença. E o acaso, mantendo o calendário e ' +
    'trocando os resultados só dentro de cada mando, previa ' + sbN2s(gapAc.m) + ': <b>mais</b> do que ' +
    'aconteceu (a diferença entre os dois é ' + sbN2s(gapDif.m) + ' ± ' + sbN2(gapDif.mar) + ').</p>' +
    '<p class="sb-nota">Com esse acaso, o excedente depois de uma derrota cai para ' + sbN2s(excDM.m) +
    ' ± ' + sbN2(excDM.mar) + ' ponto, e com o acaso mais duro — dentro de mando <i>e</i> de terço de ' +
    'força do adversário — ' + sbN2s(excDMT.m) + ' ± ' + sbN2(excDMT.mar) + '. Os dois são zero. O ' +
    'controle vai junto: depois de VENCER o clube tira ' + sbN2s(excV.m) + ' ± ' + sbN2(excV.mar) +
    ' ponto contra o acaso cego ' +
    'e ' + sbN2s(excVM.m) + ' ± ' + sbN2(excVM.mar) + ' contra o acaso com mando. <b>Não há reação nem ' +
    'reversão à média para medir aqui</b> — há ' + sbN2(md('ppgCasa')) + ' ponto por jogo em casa contra ' +
    sbN2(md('ppgFora')) + ' fora, e um calendário que alterna os dois.</p>' +
    '<p class="sb-nota">Clube a clube, ' + R + ' permutações em cada um: o p fica abaixo de 0,05 em ' +
    nSig('pAposD') + ' dos ' + ps('pAposD').length + ' contra o acaso cego, em ' + nSig('pAposDM') +
    ' contra o acaso com mando e em ' + nSig('pAposDMT') + ' contra o mais duro — o acaso sozinho ' +
    'previa ' + Math.round(0.05 * ps('pAposD').length) + '. O Benjamini-Hochberg a 5% deixa passar <b>' +
    sbBHconta(ps('pAposDM'), 0.05) + '</b>.</p>' +
    '<p class="sb-nota">Ressalva: a permutação embaralha os resultados do próprio clube, e junto com a ' +
    'ordem ela destrói também a dependência <i>legítima</i> — a lesão que durou seis rodadas, a ' +
    'suspensão, o técnico trocado, a sequência de viagem. O acaso destes números é "os mesmos ' +
    'resultados em outra ordem", não "outro campeonato": por isso os três nulos empilhados, cada um ' +
    'devolvendo um pedaço da estrutura real. E a medida é o MÁXIMO da temporada, que é ruidoso por ' +
    'construção — ' + R + ' réplicas dão a média do acaso, não tiram esse ruído. O que o teste sustenta é ' +
    'que sequência e reação <b>não carregam informação além da taxa de vitória e do mando</b>; não ' +
    'sustenta que uma sequência de oito jogos seja inconsequente dentro do clube.</p>' +
    '<p class="sb-nota"><b>Nenhuma formação é fórmula.</b> O 4-2-3-1 é o mais usado nas três faixas, em ' +
    'torno de um terço dos jogos. O que separa não é qual, é <b>quantas</b>: quem cai experimenta ' +
    sbN1(fq.cai) + ' formações diferentes na temporada contra ' + sbN1(fq.sobe) + ' de quem sobe, e se ' +
    'apoia menos na principal (' + sbN1(fp.cai) + '% dos jogos contra ' + sbN1(fp.sobe) + '%). É o mesmo ' +
    'retrato da rotatividade de elenco, agora no quadro tático.</p>' +
    '</div>';
}

/* Quem faz o gol, e quem evita. */
function sbBlocoGolEGoleiro() {
  const art = sbPorFaixa('pctArtilheiro'), mar = sbPorFaixa('marcadores'), t3 = sbPorFaixa('pctTop3');
  const dg = sbPorFaixaVal('gkDefesas'), ev = sbPorFaixaVal('gkEvitados');
  const X = 200, ESC = 14;
  const barra = (rot, m, y, fmt, esc) =>
    '<text x="0" y="' + (y + 12) + '" class="sbx-rot forte">' + rot + '</text>' +
    sbBarra('', m.sobe * esc, fmt(m.sobe), 'var(--sb-sobe)', y, X) +
    sbBarra('', m.meio * esc, fmt(m.meio), 'var(--sb-neutro)', y + 19, X) +
    sbBarra('', m.cai * esc, fmt(m.cai), 'var(--sb-cai)', y + 38, X);
  return '<div class="sb-bloco">' +
    '<span class="sb-rot">Quem faz o gol, e quem evita</span>' +
    '<div class="sb-tela"><svg viewBox="0 0 620 124" class="sb-svg">' +
      barra('atletas que marcaram', mar, 6, sbN1, ESC) +
      barra('defesas do goleiro, %', dg, 68, x => sbN1(x) + '%', 3.4) +
    '</svg></div>' +
    '<p class="sb-nota"><b>Quem sobe espalha o gol.</b> São ' + sbN1(mar.sobe) + ' atletas diferentes ' +
    'marcando na temporada contra ' + sbN1(mar.cai) + ' de quem cai, e o artilheiro responde por <b>' +
    sbN1(art.sobe) + '%</b> dos gols do time contra <b>' + sbN1(art.cai) + '%</b>. Parece pouco, mas o ' +
    'sentido importa: <b>o time que cai depende mais de um homem só</b> — e depende dele fazendo menos ' +
    'gols no total.</p>' +
    '<p class="sb-nota"><b>O goleiro é a exceção que confirma a regra do xG.</b> O estudo mostra que ' +
    'defender acima do esperado não se repete de um ano para o outro no nível do TIME. No nível do ' +
    'goleiro, a diferença é grande e consistente: ' + sbN1(dg.sobe) + '% de defesas em quem sobe contra ' +
    sbN1(dg.cai) + '% em quem cai. E em gols evitados por 90 minutos, o goleiro de quem sobe salva ' +
    sbN2(ev.sobe) + ' a mais que o esperado; o de quem cai, ' + sbN2(ev.cai) + ' — ou seja, <b>toma mais ' +
    'gol do que os chutes que enfrentou justificavam</b>.</p>' +
    '<p class="sb-nota">Só entram goleiros com 900 minutos ou mais, um por clube-temporada — abaixo ' +
    'disso não há titular claro e a média de defesas vira ruído. São ' + dg.n.sobe + ' de quem subiu e ' +
    dg.n.cai + ' de quem caiu.</p>' +
    '</div>';
}

/* O elenco que sobrou do ano passado. */
function sbBlocoContinuidade() {
  const fi = sbPorFaixaVal('pctFicou'), nv = sbPorFaixaVal('novos');
  const X = 200, ESC = 5.2;
  const par = (rot, m, y, fmt, esc) =>
    '<text x="0" y="' + (y + 12) + '" class="sbx-rot forte">' + rot + '</text>' +
    sbBarra('', m.sobe * esc, fmt(m.sobe), 'var(--sb-sobe)', y, X) +
    sbBarra('', m.meio * esc, fmt(m.meio), 'var(--sb-neutro)', y + 19, X) +
    sbBarra('', m.cai * esc, fmt(m.cai), 'var(--sb-cai)', y + 38, X);
  return '<div class="sb-bloco">' +
    '<span class="sb-rot">Quanto do elenco sobrou do ano passado</span>' +
    '<div class="sb-tela"><svg viewBox="0 0 620 124" class="sb-svg">' +
      par('% do elenco que ficou', fi, 6, x => sbN1(x) + '%', ESC) +
      par('atletas novos no ano', nv, 68, sbN1, 6.4) +
    '</svg></div>' +
    '<p class="sb-nota">Quem subiu manteve <b>' + sbN1(fi.sobe) + '%</b> do elenco do ano anterior; quem ' +
    'caiu, <b>' + sbN1(fi.cai) + '%</b>. Em gente: <b>' + sbN1(nv.sobe) + ' caras novos</b> contra <b>' +
    sbN1(nv.cai) + '</b> — treze atletas de diferença para apresentar, entrosar e escolher.</p>' +
    '<p class="sb-nota"><b>Aqui a ressalva é maior que o achado.</b> Só entram os clubes que estavam na ' +
    'Série B <i>também no ano anterior</i>: são ' + (fi.n.sobe + fi.n.meio + fi.n.cai) + ' clube-temporada ' +
    'dos 80, ' + fi.n.sobe + ' deles de quem subiu. Com essa amostra a relação com a posição final fica ' +
    'fraca, e o número vale como indício, não como regra. Quem vem da Série A ou da Série C fica de fora ' +
    'por construção — e é justamente quem mais troca.</p>' +
    '</div>';
}

/* ---------- o fisico, do SkillCorner ----------

   As metricas vem ponderadas por minuto rastreado e agrupadas nas mesmas familias do
   portal fisico do Botafogo (:5054), para quem olha os dois nao ter de reaprender a leitura.

   O clube de cada atleta veio de uma ponte SkillCorner-Wyscout por NOME + IDADE, conferida
   contra os dois anos em que o proprio SkillCorner diz o clube: 98,2% de concordancia em
   1.117 atletas. Nome sozinho nao basta — no Portal Ranking isso ja fez o Pedro do Flamengo
   receber o fisico do Pedro Rodriguez ex-Barcelona.

   FICAM DE FORA `peak_velocity` e `peak_velocity_top3`, que seriam as melhores para
   "velocidade maxima": tem 0% de cobertura em 2022, 2023 e 2024 neste banco. */
const SB_FIS_GRUPOS = [
  ['Velocidade', 'o teto: quão rápido o time chega', [
    ['PSV-99 por partida', 'psv99', sbN1, ' km/h'],
    ['PSV-99, 5 melhores partidas', 'psv99Top5', sbN1, ' km/h'],
  ]],
  ['Uso da velocidade', 'quanto do jogo é feito em alta velocidade', [
    ['Metros em sprint', 'sprintDist', sbN0, ' m'],
    ['Número de sprints', 'sprintQtd', sbN1, ''],
    ['Metros em corrida rápida', 'hsrDist', sbN0, ' m'],
    ['Corridas rápidas', 'hsrQtd', sbN1, ''],
    ['Metros em alta intensidade', 'hiDist', sbN0, ' m'],
    ['Ações de alta intensidade', 'hiQtd', sbN1, ''],
  ]],
  ['Volume', 'quanto terreno se cobre, sem olhar a velocidade', [
    ['Distância percorrida', 'dist90', sbN0, ' m'],
    ['Metros por minuto', 'mPorMin', sbN1, ''],
    ['Distância em corrida', 'corrida90', sbN0, ' m'],
  ]],
  ['Arranque e frenagem', 'o desgaste — acelerar, parar e mudar de direção', [
    ['Arranques até o sprint', 'explSprint', sbN2, ''],
    ['Arranques até a corrida rápida', 'explHsr', sbN2, ''],
    ['Acelerações fortes', 'acel', sbN2, ''],
    ['Desacelerações fortes', 'desacel', sbN2, ''],
    ['Acelerações médias', 'acelMed', sbN1, ''],
    ['Desacelerações médias', 'desacelMed', sbN1, ''],
    ['Mudanças de direção', 'mudDirecao', sbN1, ''],
  ]],
  /* CORRIDA SEM BOLA NAO E O MESMO QUE "sem a bola" das telas abaixo. Ali o time esta sem
     a posse; aqui o TIME TEM a bola e o JOGADOR nao — ataque da profundidade, apoio,
     sobreposicao. Por isso sao medidas por 30 min COM posse.
     So existem aqui desde 11/09/2026: as edicoes de 2022 a 2025 tinham zero linha na
     tabela `off_ball_runs`, e era buraco de sincronizacao, nao limite da fonte. Depois de
     preenchidas, a cobertura ficou em 97% a 99%, no mesmo patamar do resto. */
  ['Corridas sem bola', 'o time com a bola e o jogador sem ela · por 30 min de posse, não por 90', [
    ['Corridas sem bola', 'obrQtd', sbN1, ''],
    ['...acima da corrida rápida', 'obrHsr', sbN2, ''],
    ['...que entram na área', 'obrArea', sbN2, ''],
    ['...que quebram linha', 'obrPerigo', sbN2, ''],
    ['...que receberam a bola', 'obrRecebeu', sbN2, ''],
    ['...que viraram remate em 10s', 'obrRemate', sbN2, ''],
  ]],
];
/* Com e sem a bola. A regua aqui e por 30 MINUTOS de cada fase, e por isso estes numeros
   NAO sao comparaveis com os de cima (que sao por 90). Comparaveis entre si, que e o que
   interessa: o time corre mais com a bola ou sem ela? */
const SB_FIS_BOLA = [
  ['Metros por minuto', 'mpmCom', 'mpmSem', sbN1],
  ['Distância percorrida', 'distCom', 'distSem', sbN0],
  ['Metros em corrida rápida', 'hsrCom', 'hsrSem', sbN0],
  ['Metros em sprint', 'sprintCom', 'sprintSem', sbN0],
];

/* Uma linha do painel fisico: rotulo, tres barras e a forca da relacao com a posicao. */
function sbFisLinha(rot, campo, fmt, un, y) {
  const m = sbPorFaixa(campo), r = sbRho(campo);
  const max = Math.max(m.sobe, m.meio, m.cai), min = Math.min(m.sobe, m.meio, m.cai);
  /* A ESCALA NAO COMECA EM ZERO, e isso e declarado: entre 9.531 e 9.612 metros, tres
     barras desde o zero sairiam identicas. O numero escrito e o de verdade. */
  const base = min - (max - min) * 0.8;
  const L = 150, X = 258;
  const w = v => Math.max(3, (v - base) / (max - base || 1) * L);
  const cor = { sobe: 'var(--sb-sobe)', meio: 'var(--sb-neutro)', cai: 'var(--sb-cai)' };
  const barra = (f, i) =>
    '<rect x="' + X + '" y="' + (y + i * 13) + '" width="' + w(m[f]).toFixed(1) +
      '" height="11" rx="3" fill="' + cor[f] + '"/>' +
    '<text x="' + (X + L + 8) + '" y="' + (y + i * 13 + 9) + '" text-anchor="end" class="sbx-num">' +
      fmt(m[f]) + '</text>';
  return '<text x="' + (X - 8) + '" y="' + (y + 17) + '" text-anchor="end" class="sbx-rot forte">' +
      esc(rot) + (un ? '<tspan class="sbx-pq">' + un + '</tspan>' : '') + '</text>' +
    ['sobe', 'meio', 'cai'].map(barra).join('') +
    '<rect x="' + (X + L + 28) + '" y="' + (y + 10) + '" width="' + (Math.abs(r) * 150).toFixed(1) +
      '" height="11" rx="3" fill="var(--sb-' + (r >= 0 ? 'i3' : 'cai') + ')"/>' +
    '<text x="' + (X + L + 32 + Math.abs(r) * 150).toFixed(1) + '" y="' + (y + 19) + '" class="sbx-num">' +
      (r >= 0 ? '' : '−') + sbN2(Math.abs(r)) + '</text>';
}

/* ---------- o fisico por grupo de posicao ----------

   Por que este bloco existe: a media do clube inteiro esconde DE QUEM vem a diferenca.
   Rodando a mesma correlacao dentro de cada grupo de posicao, o resultado e desigual de um
   jeito que a media nao deixa ver — e a leitura muda de "o time corre" para "quem corre".

   GOLEIRO NAO ENTRA. O SkillCorner nao rastreia goleiro; os poucos GK que aparecem no
   `physical` sao homonimo de jogador de linha (44 linhas de 3.610, nenhuma confiavel).

   ZAGA E LATERAL VAO SEPARADOS, ao contrario do setor do dinheiro, que junta os dois em
   "defesa". Para valor de elenco juntar faz sentido; para fisico apaga a maior diferenca
   que existe em campo — o lateral corre muito mais que o zagueiro.

   O LIMIAR NAO E CHUTADO nem fixo: sai do proprio tamanho da amostra, por Fisher
   (tanh(1,96/raiz(n-3))), que com os 80 clube-temporada das temporadas completas da 0,22.
   Sem essa regua, uma tabela de 128 correlacoes tem sempre algum 0,15 parecendo achado.

   E SAO DUAS REGUAS, nao uma. tanh(1,96/raiz(n-3)) = 0,22 e o aceso a 5%; tanh(2,576/raiz(n-3))
   = 0,29 e o aceso a 1%. Uma faixa so obrigava a tabela a tratar um 0,22 e um 0,41 como a
   mesma coisa. Acima das duas ainda vem a correcao para comparacoes multiplas (Benjamini-
   Hochberg em sbBlocoFisicoPosicao): 128 testes de uma vez, e a 5% o acaso sozinho acende
   6,4 celulas. Sem BH a tela dizia "34 achados" onde o dado da 2. */
const SB_FIS_POS = [
  ['zaga', 'Zaga', 'os dois centrais'],
  ['lateral', 'Lateral', 'os dois lados'],
  ['meio', 'Meio', 'volantes, médios e meias'],
  ['ataque', 'Ataque', 'pontas e centroavantes'],
];

/* Os 32 indicadores fisicos com rotulo e formato, montados das MESMAS listas que o painel
   de clube usa. Assim as duas telas nao podem discordar: mexeu numa, mexeu na outra.
   Sao 24 das familias de SB_FIS_GRUPOS mais 8 de SB_FIS_BOLA (4 pares com/sem bola). */
function sbFisIndicadores() {
  /* [campo, rotulo, formato, unidade, GRUPO]. O grupo so serve a tabela detalhada, que
     separa as faixas — sem ele, 32 linhas seguidas viram parede. */
  const m = SB_FIS_GRUPOS.flatMap(g => g[2].map(l => [l[1], l[0], l[2], l[3], g[0]]));
  SB_FIS_BOLA.forEach(l => {
    m.push([l[1], l[0] + ', com a bola', l[3], '', 'Com a bola e sem a bola'],
           [l[2], l[0] + ', sem a bola', l[3], '', 'Com a bola e sem a bola']);
  });
  return m;
}

/* p BILATERAL de uma correlacao, pela MESMA transformacao de Fisher que da os limiares —
   duas reguas diferentes na mesma tela seria o jeito mais rapido de a tabela discordar da
   nota abaixo dela. z = |atanh(r)|*raiz(n-3), e o p e erfc(z/raiz2), pela aproximacao de
   Abramowitz-Stegun 7.1.26 (erro < 1,5e-7 — muito abaixo do que qualquer corte daqui
   enxerga). Fisher em vez do t exato: a diferenca no dado atual e na quarta casa do p e em
   nenhuma celula da tabela. */
function sbFisP(r, n) {
  if (!isFinite(r) || n <= 3) return 1;
  const x = Math.abs(Math.atanh(r)) * Math.sqrt(n - 3) / Math.SQRT2, t = 1 / (1 + 0.5 * x);
  return t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 +
    t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 +
    t * 0.17087277)))))))));
}

/* Benjamini-Hochberg, versao CONTAGEM: quantas das `ps` sobrevivem a taxa de falsa
   descoberta `q`. Chama-se `sbBHconta` e nao `sbBH` porque a Secao 10 tem um `sbBH` que
   recebe {rot, r} e devolve um objeto; dois nomes iguais e o ultimo a ser definido vence. Sobe a
   lista ordenada e guarda o MAIOR k com p(k) <= q*k/m — todos ate ele entram, inclusive
   algum p que sozinho nao passaria. E o passo que Bonferroni nao tem e que faz a diferenca
   quando os testes sao correlacionados, que e o caso desta tabela. */
function sbBHconta(ps, q) {
  const s = ps.slice().sort((a, b) => a - b);
  let k = 0;
  s.forEach((p, i) => { if (p <= q * (i + 1) / s.length) k = i + 1; });
  return k;
}

/* ---------- a MESMA correlacao, um ano de cada vez ----------

   Por que existe: o rho da tabela detalhada e de QUATRO temporadas somadas, e media de
   quatro anos nao diz se os quatro se parecem. `sbRhoPorAno` refaz a conta dentro de cada
   temporada completa — mesmo posto dentro do ano, mesma correlacao —, so que com os 20
   clubes daquele ano no lugar dos 80.

   O NUMERO QUE ISSO PRODUZ E FRACO DE PROPOSITO, e a tela tem de dizer isso: com 20 clubes
   o limiar de 5% de Fisher sai de tanh(1,96/raiz(77)) = 0,22 para tanh(1,96/raiz(17)) =
   0,44. O traco que sai daqui mede a INCERTEZA de um ano, nao a instabilidade do
   campeonato — e e por isso que ele nunca aparece sozinho na tela, e sim ao lado do teste
   de homogeneidade abaixo. */
function sbRhoPorAno(campo) {
  const L = sbComp();
  return SB_COMPLETAS.map(ano => {
    const A = L.filter(x => x.ano === ano);
    const p = sbPostos(A, campo), q = sbPostos(A, 'pos', true);
    return sbCorr(A.map(x => p.get(x)), A.map(x => q.get(x)));
  });
}

/* Mediana. `sbMedia` ja existia; a mediana entra porque a amplitude entre anos tem cauda
   longa — uma celula vai a 0,84 — e a media seria puxada por ela. */
function sbMediana(xs) {
  const s = xs.slice().sort((a, b) => a - b);
  if (!s.length) return NaN;
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
}

/* Cauda superior do qui-quadrado, por recursao de dois em dois graus de liberdade sobre o
   MESMO `sbErfc` que a Secao 10 usa — sem biblioteca e sem uma segunda aproximacao de erro
   circulando na mesma tela. Vale para gl inteiro qualquer, entao quando 2026 fechar e
   SB_COMPLETAS virar cinco anos o teste continua certo sozinho. */
function sbChiQ(q, gl) {
  if (!(q > 0) || gl < 1) return 1;
  let p = gl % 2 ? sbErfc(Math.sqrt(q / 2)) : Math.exp(-q / 2);
  let t = gl % 2 ? Math.sqrt(2 * q / Math.PI) * Math.exp(-q / 2) : q / 2 * Math.exp(-q / 2);
  for (let k = gl % 2 ? 3 : 4; k <= gl; k += 2) { p += t; t *= q / k; }
  return Math.min(1, Math.max(0, p));
}

/* A PERGUNTA QUE O TRACO OBRIGA A FAZER: os anos discordam de verdade, ou discordam o tanto
   que quatro amostras de 20 clubes discordariam mesmo se a relacao fosse identica nas
   quatro? E o Q de Cochran sobre o z de Fisher — soma dos desvios ao redor da media, cada
   ano pesando n-3 —, com gl = anos - 1. p baixo e o UNICO caso em que a variacao do traco
   pode ser lida como mudanca do campeonato. */
function sbFisHetQ(anos, nAno) {
  const z = anos.filter(isFinite).map(r => Math.atanh(Math.max(-0.999, Math.min(0.999, r))));
  if (z.length < 2) return 1;
  const zb = sbMedia(z);
  return sbChiQ(z.reduce((a, b) => a + (nAno - 3) * (b - zb) ** 2, 0), z.length - 1);
}

/* O traco de minimo-maximo que vai DENTRO da celula acesa. Escala unica na tabela inteira e
   declarada na legenda: dois tracos do mesmo tamanho sao a mesma amplitude, em qualquer
   linha. O risquinho alto e o rho agregado — o numero escrito acima dele —, e esta ali para
   se ver de relance onde a media de quatro anos cai dentro da faixa dos quatro. */
function sbFisFaixaAno(anos, r, dom) {
  const W = 66, x = v => Math.max(0, Math.min(W, W / 2 * (1 + v / dom)));
  const a = Math.min.apply(null, anos), b = Math.max.apply(null, anos);
  return '<svg class="sb-fxa" viewBox="0 0 ' + W + ' 9" width="' + W + '" height="9">' +
    '<title>' + SB_COMPLETAS.map((an, i) => an + ' ' + sbN2(anos[i])).join(' · ') + '</title>' +
    '<rect x="0" y="4" width="' + W + '" height="1" class="sb-fxa-t"/>' +
    '<rect x="' + (W / 2 - 0.5) + '" y="1" width="1" height="7" class="sb-fxa-z"/>' +
    '<rect x="' + x(a).toFixed(1) + '" y="3" width="' + Math.max(1.5, x(b) - x(a)).toFixed(1) +
      '" height="3" rx="1.5" class="sb-fxa-s"/>' +
    '<rect x="' + (x(r) - 0.75).toFixed(1) + '" y="0" width="1.5" height="9" class="sb-fxa-r"/>' +
  '</svg>';
}

/* ---------- a tabela detalhada: 32 indicadores x 4 posicoes ----------

   A tabela de cima responde "qual e o mais forte de cada posicao". Esta responde a
   pergunta inversa, que e a que se faz na hora de montar elenco: DESTE indicador, em que
   posicao ele importa? Sao as mesmas contas — muda so a direcao da leitura.

   A celula traz a relacao com a posicao final, em DUAS faixas de aceso: passou de `lim`
   (5%) acende fraco, passou de `lim1` (1%) acende forte. Quem nao passa fica apagada e NAO
   some, porque "medimos e nao separa" e uma resposta, diferente de "nao medimos". Some so o
   indicador que nao separa em NENHUMA das quatro, senao a tabela vira uma parede de cinza
   onde o que interessa se perde. */
function sbFisDetalhe(dados, IND, lim, lim1, dom) {
  const linhas = [];
  let grupoAtual = null;
  IND.forEach(([campo, rot, fmt, un, grupo]) => {
    const rs = dados.map(d => d.rs.find(x => x.campo === d.g + '_' + campo));
    if (!rs.some(r => r && Math.abs(r.r) >= lim)) return;   /* nao separa em lugar nenhum */
    if (grupo !== grupoAtual) {
      grupoAtual = grupo;
      linhas.push('<tr class="sb-grupo"><td colspan="5">' + esc(grupo) + '</td></tr>');
    }
    linhas.push('<tr><td>' + esc(rot) + '</td>' + rs.map(r => {
      if (!r || !isFinite(r.r)) return '<td class="num-c fraco">—</td>';
      const a = Math.abs(r.r);
      /* tres estados, nao dois: apagado, aceso a 5%, aceso a 1%. */
      const cls = a >= lim1 ? ' sb-forte' : (a >= lim ? ' sb-meia' : ' fraco');
      /* O traco de minimo-maximo entre os anos so entra na celula ACESA: numa celula
         apagada ele desenharia com regua a amplitude de um numero que a propria tabela
         acabou de dizer que nao separa. */
      return '<td class="num-c' + cls + '">' + sbN2(r.r) +
        (a >= lim && r.anos ? sbFisFaixaAno(r.anos, r.r, dom) : '') + '</td>';
    }).join('') + '</tr>');
  });
  return linhas.join('');
}

function sbBlocoFisicoPosicao() {
  const IND = sbFisIndicadores();
  const n = sbComp().length;
  /* DUAS reguas, as duas pela transformacao de Fisher e as duas saindo do proprio n em vez
     de serem numero fixo: 5% para "acendeu", 1% para "acendeu forte". */
  const lim = Math.tanh(1.96 / Math.sqrt(n - 3));
  const lim1 = Math.tanh(2.576 / Math.sqrt(n - 3));

  const dados = SB_FIS_POS.map(([g, rot, sub]) => {
    const rs = IND.map(([campo, rotI, fmt, un]) =>
      ({ campo: g + '_' + campo, rot: rotI, fmt, un, r: sbRho(g + '_' + campo),
         anos: sbRhoPorAno(g + '_' + campo) }))
      .filter(x => isFinite(x.r))
      .sort((a, b) => Math.abs(b.r) - Math.abs(a.r));
    return { g, rot, sub, rs,
             sep5: rs.filter(x => Math.abs(x.r) >= lim).length,
             sep1: rs.filter(x => Math.abs(x.r) >= lim1).length,
             atletas: sbPorFaixa(g + '_atletas') };
  });

  /* ---------- quanto cada celula acesa varia de um ano para o outro ----------

     A tabela acima imprime com duas casas um rho de quatro temporadas somadas, e duas casas
     sugerem um numero conhecido que ele nao e. Daqui saem os quatro valores anuais de cada
     celula, e deles o traco que a celula acesa passa a mostrar.

     `desenhadas` NAO sao as 128: a tabela detalhada so mantem a linha do indicador que
     acende em alguma posicao, e nessas linhas as quatro colunas aparecem. E o mesmo filtro
     de `sbFisDetalhe`, refeito aqui pela mesma lista IND para as duas contagens nao poderem
     divergir. */
  const nAno = Math.round(n / SB_COMPLETAS.length);
  const limAno = Math.tanh(1.96 / Math.sqrt(nAno - 3));
  const cels = dados.flatMap(d => d.rs.map(x => Object.assign({ pos: d.rot }, x)));
  const desenhadas = IND.filter(([campo]) => dados.some(d =>
      Math.abs((d.rs.find(x => x.campo === d.g + '_' + campo) || {}).r) >= lim))
    .flatMap(([campo]) => dados.map(d => d.rs.find(x => x.campo === d.g + '_' + campo)))
    .filter(x => x && x.anos);
  const ampAno = x => Math.max.apply(null, x.anos) - Math.min.apply(null, x.anos);
  const ampMed = sbMediana(desenhadas.map(ampAno));
  const acesas = cels.filter(x => Math.abs(x.r) >= lim);
  const absAc = acesas.map(x => Math.abs(x.r));
  const vaoAc = Math.max.apply(null, absAc) - Math.min.apply(null, absAc);
  const trocaSinal = acesas.filter(x =>
    Math.min.apply(null, x.anos) < 0 && Math.max.apply(null, x.anos) > 0).length;
  const quatroAcima = acesas.filter(x => x.anos.every(r => Math.abs(r) >= limAno)).length;
  const heter = cels.filter(x => sbFisHetQ(x.anos, nAno) < 0.05).length;
  /* Escala do traco: unica na tabela, tirada do proprio dado e arredondada para cima no
     decimo. Fixa em 0,8 no codigo, um valor maior que isso um dia seria clipado em
     silencio — que e mentira desenhada. */
  const dom = Math.max(0.5, Math.ceil(Math.max.apply(null,
    desenhadas.flatMap(x => x.anos.map(Math.abs))) * 10) / 10);

  const linhas = dados.map(d => {
    const t = d.rs[0], m = sbPorFaixa(t.campo);
    const forca = Math.abs(t.r) >= lim1 ? ' sb-forte' : (Math.abs(t.r) >= lim ? '' : ' fraco');
    return '<tr><td><b>' + esc(d.rot) + '</b><small>' + esc(d.sub) + ' · ' +
        sbN1(d.atletas.sobe) + ' por clube</small></td>' +
      '<td class="num-c"><b class="sb-conta' + (d.sep5 >= 10 ? ' forte' : '') + '">' +
        d.sep5 + '<i>/</i>' + d.sep1 + '</b>' +
        '<small>de ' + d.rs.length + ' · a 5% e a 1%</small></td>' +
      '<td>' + esc(t.rot) + '</td>' +
      '<td class="num-c' + forca + '">' + sbN2(t.r) + '</td>' +
      '<td class="num-c s">' + t.fmt(m.sobe) + '</td>' +
      '<td class="num-c c">' + t.fmt(m.cai) + '</td></tr>';
  }).join('');

  const zaga = dados.find(d => d.g === 'zaga'), atq = dados.find(d => d.g === 'ataque');
  /* em quantas posicoes uma corrida sem bola e o indicador mais forte */
  const obrTop = dados.filter(d => /^Corridas sem bola|^\.\.\./.test(d.rs[0].rot));
  /* O rotulo da tabela nao serve para frase corrida. "...que entram na área" so se entende
     debaixo do "Corridas sem bola" que vem acima dele; solto numa frase vira truncagem.
     E `toLowerCase()` cru estragava a sigla: "PSV-99" virava "psv-99". */
  const rotFrase = r => {
    const t = r.startsWith('...') ? 'corridas sem bola ' + r.slice(3) : r;
    return t.replace(/^[A-ZÁÉÍÓÚÂÊÔÃÕÇ][a-zà-ÿ]/, c => c.toLowerCase());
  };

  /* COMPARACOES MULTIPLAS — a conta que faltava. As duas faixas acima sao por celula; a
     tabela inteira sao `celulas` testes de uma vez, e a 5% o acaso sozinho acende
     `celulas` x 0,05. Dizer "17 de 32" sem isso e vender ruido como achado.

     BENJAMINI-HOCHBERG, e nao Bonferroni. Bonferroni supoe testes independentes, e estes
     nao sao nem de longe: metros em sprint e numero de sprints medem a mesma corrida, e a
     mesma metrica reaparece nas quatro posicoes do mesmo elenco. Sobre testes tao
     correlacionados Bonferroni fica conservador demais e apaga achado bom junto com ruido.
     BH controla a PROPORCAO DE FALSOS entre os que a tela lista — que e exatamente a
     pergunta de quem le esta tabela para decidir onde mexer no elenco. E o `bonf` fica
     calculado do lado para a tela poder dizer, quando for o caso, que a escolha da regua
     nem mudou o resultado. */
  const todos = dados.flatMap(d => d.rs.map(x =>
      ({ pos: d.rot, rot: x.rot, r: x.r, p: sbFisP(x.r, n) })))
    .sort((a, b) => a.p - b.p);
  const celulas = todos.length;
  const sobrevivem = sbBHconta(todos.map(x => x.p), 0.05);
  const bonf = todos.filter(x => x.p <= 0.05 / celulas).length;
  const acaso = celulas * 0.05;
  const sep5Tot = dados.reduce((a, d) => a + d.sep5, 0);
  const sep1Tot = dados.reduce((a, d) => a + d.sep1, 0);

  return '<div class="sb-bloco">' +
    '<span class="sb-rot" style="margin-top:6px">Onde o físico separa · por grupo de posição · ' +
      n + ' clube-temporada</span>' +
    '<div class="sb-rolo"><table class="sb-tab sb-tab-pos"><thead><tr>' +
      '<th>Posição</th><th class="num-c">Passam a 5% / a 1%</th>' +
      '<th>O mais forte</th><th class="num-c">Relação</th>' +
      '<th class="num-c">Sobe</th><th class="num-c">Cai</th>' +
    '</tr></thead><tbody>' + linhas + '</tbody></table></div>' +

    /* O TEXTO E DERIVADO, NAO ESCRITO. Isto aqui ja foi um paragrafo fixo dizendo "atras e
       teto: o unico indicador que passa na zaga e no lateral e o PSV-99" — verdade no dia
       em que foi escrito e mentira duas horas depois, quando as corridas sem bola entraram
       e viraram o indicador mais forte do lateral. Agora a frase monta do proprio ranking:
       se o dado mudar de novo, o texto muda junto. */
    '<p class="sb-nota"><b>A média do clube escondia de quem vinha a diferença.</b> ' +
    dados.map(d => '<b>' + esc(d.rot.toLowerCase()) + '</b> ' + d.sep5 + '/' + d.sep1).join(', ') +
    ' — de ' + IND.length + ' indicadores, é quantos passam a 5% e quantos passam a 1% em ' +
    'cada posição. Mesmo campeonato, mesma régua, mesma amostra; o que muda é a posição. ' +
    'É <b>' + esc(dados.slice().sort((a, b) => b.sep5 - a.sep5)[0].rot.toLowerCase()) +
    '</b> que carrega o físico deste campeonato.</p>' +

    '<p class="sb-nota"><b>E o mais forte de cada posição não é a mesma coisa.</b> ' +
    dados.map(d => '<b>' + esc(d.rot) + '</b>, ' + esc(rotFrase(d.rs[0].rot)) +
      ' (' + sbN2(d.rs[0].r) + ')').join('; ') + '. ' + (obrTop.length ?
      'Repare que <b>corridas sem bola</b> lidera em ' + obrTop.length + ' de ' +
      dados.length + ': é o atleta atacando o espaço enquanto o time tem a bola, e não o ' +
      'quanto ele corre no total.' : '') + '</p>' +

    '<span class="sb-rot" style="margin-top:10px">Indicador por indicador · a relação de ' +
      'cada um dentro de cada posição · <span class="sb-leg-5">aceso</span> = passa de ' +
      sbN2(lim) + ' (5%) · <span class="sb-leg-1">aceso forte</span> = passa de ' +
      sbN2(lim1) + ' (1%) · sob o número aceso, o traço é o mínimo e o máximo dos ' +
      SB_COMPLETAS.length + ' anos completos, todos na mesma escala de −' + sbN1(dom) +
      ' a +' + sbN1(dom) + ', com o zero marcado; o risquinho alto é o rho das ' + n +
      ' clube-temporada juntas</span>' +
    '<div class="sb-rolo"><table class="sb-tab sb-tab-det"><thead><tr><th>Indicador</th>' +
      dados.map(d => '<th class="num-c">' + esc(d.rot) + '</th>').join('') +
    '</tr></thead><tbody>' + sbFisDetalhe(dados, IND, lim, lim1, dom) + '</tbody></table></div>' +
    /* O achado que so a tabela detalhada deixa ver: o VOLUME de corrida sem bola nao
       separa, e a QUALIDADE dela separa. Derivado, nao escrito — se um dia o volume passar
       a separar, a frase desaparece sozinha em vez de virar mentira na tela. */
    (() => {
      const q = c => dados.map(d => (d.rs.find(x => x.campo === d.g + '_' + c) || {}).r)
        .filter(r => isFinite(r));
      const vol = q('obrQtd'), area = q('obrArea');
      if (!vol.length || !area.length) return '';
      const volPassa = vol.filter(r => Math.abs(r) >= lim).length;
      const areaPassa = area.filter(r => Math.abs(r) >= lim).length;
      if (areaPassa <= volPassa) return '';
      return '<p class="sb-nota"><b>E aqui aparece o que a tabela de cima escondia: não é ' +
        'o quanto se corre sem a bola, é para onde.</b> O <b>volume</b> de corridas sem bola ' +
        'passa da régua em ' + volPassa + ' das ' + dados.length + ' posições (' +
        vol.map(r => sbN2(r)).join(', ') + '), mas as <b>que entram na área</b> passam em ' +
        areaPassa + ' (' + area.map(r => sbN2(r)).join(', ') + '). Correr muito sem a bola não ' +
        'separa ninguém; correr para o lugar certo, sim.</p>';
    })() +

    /* A FAIXA QUE A MEDIA DE QUATRO ANOS ESCONDIA — e, colada nela, a ressalva que inverte
       a leitura facil do traco. Sem o segundo paragrafo o traco vira convite a dizer
       "funcionou em 2023 e parou em 2024", que e exatamente o que o dado NAO sustenta.
       Nenhum numero daqui e escrito a mao: `ampMed`, `vaoAc`, `trocaSinal`, `quatroAcima` e
       `heter` saem do mesmo `dados` que desenha a tabela.

       A RAZAO E A DAS PONTAS QUE A TELA IMPRIME, nao a dos valores cheios: o leitor que
       dividir 0,46 por 0,18 tem de chegar ao mesmo numero que esta escrito aqui. Por isso
       `Math.round(x * 100)` nos dois, o mesmo arredondamento do sbN2 que os imprime. */
    '<p class="sb-nota"><b>A média de quatro anos esconde a faixa.</b> Nas <b>' +
    desenhadas.length + '</b> células desenhadas aqui, a distância entre o maior e o menor ' +
    'rho anual do mesmo indicador é de <b>' + sbN2(ampMed) + '</b> na mediana, e o vão ' +
    'inteiro entre a célula acesa mais forte e a mais fraca é de <b>' + sbN2(vaoAc) + '</b>: ' +
    'a diferença entre um ano e outro do mesmo indicador é <b>' +
    sbN1(Math.round(ampMed * 100) / Math.round(vaoAc * 100)) +
    ' vezes</b> maior que a diferença entre o indicador mais forte e o mais fraco que ainda ' +
    'acende. ' + trocaSinal + ' das ' + acesas.length + ' acesas mudam de sinal em algum ' +
    'ano. Ordenar estas células pela segunda casa decimal é ordenar ruído.</p>' +

    '<p class="sb-nota"><b>E o que o traço NÃO é: ele é a nossa incerteza, não a ' +
    'instabilidade do campeonato.</b> Um ano sozinho tem ' + nAno + ' ' +
    'clubes, e com ' + nAno + ' o limiar de 5% sobe de ' + sbN2(lim) + ' para <b>' +
    sbN2(limAno) + '</b> — ' + (quatroAcima ? '<b>' + quatroAcima + '</b> das ' + acesas.length :
      '<b>nenhuma</b> das ' + acesas.length) + ' células acesas tem os ' + SB_COMPLETAS.length +
    ' anos acima dele. E testando se os anos discordam de verdade (Q de Cochran sobre o z de ' +
    'Fisher, ' + (SB_COMPLETAS.length - 1) + ' graus de liberdade), <b>' + heter + '</b> das ' +
    celulas + ' células recusam a hipótese de que a relação é a mesma nos ' +
    SB_COMPLETAS.length + ' anos — contra as ' + sbN1(acaso) + ' que ' + celulas + ' testes a ' +
    '5% entregam por acaso, as mesmas do parágrafo do Benjamini-Hochberg mais abaixo, que ' +
    'responde outra pergunta. ' +
    'Não há sinal de que o campeonato tenha mudado: a oscilação do traço tem o tamanho da ' +
    'barra de erro de uma temporada de ' + nAno + ' clubes. Ele serve para dizer que <b>a ' +
    'segunda casa do rho não é conhecida</b>, e não para dizer que o indicador funcionou num ' +
    'ano e parou no outro. ' + sbEmCurso().map(a => a.ano + ' fica fora dele: está em ' +
      a.j + ' das 38 rodadas').join('; ') + '.</p>' +

    '<p class="sb-nota">Os indicadores que não separam em <b>nenhuma</b> das quatro ' +
    'posições ficam de fora desta tabela — sem isso ela vira uma parede de cinza onde o que ' +
    'interessa se perde. Os que aparecem apagados numa coluna foram medidos ali e <b>não</b> ' +
    'separaram, que é uma resposta diferente de não ter sido medido (esse aparece como —).</p>' +

    '<p class="sb-nota"><b>As duas réguas desta tabela.</b> Aceso é relação com a posição ' +
    'final acima de <b>' + sbN2(lim) + '</b>, o limiar de 5% para uma amostra de ' + n + '; ' +
    'aceso forte, acima de <b>' + sbN2(lim1) + '</b>, o de 1%. As duas saem do tamanho da ' +
    'amostra (Fisher), não de um número escolhido a dedo. São <b>' + sep5Tot + '</b> células ' +
    'a 5% e <b>' + sep1Tot + '</b> a 1%, de ' + celulas + '. Os valores de Sobe e Cai são do ' +
    'indicador mais forte de cada linha, ponderados por minuto rastreado como no painel de ' +
    'cima.</p>' +

    /* A RESSALVA QUE NAO PODE SAIR DA TELA. Esta tabela ja disse "meio 17 de 32" como se
       fossem 17 achados. Sao 128 testes de uma vez: a 5% o acaso entrega ~6 acesos sozinho.
       Numero nenhum daqui e escrito a mao — `sobrevivem`, `bonf` e `acaso` saem do dado. */
    '<p class="sb-nota"><b>E a ressalva que mais muda a leitura: são ' + celulas + ' testes ' +
    'de uma vez.</b> A 5%, o acaso sozinho acende <b>' + sbN1(acaso) + '</b> células — ' +
    sbN0(acaso / sep5Tot * 100) + '% das ' + sep5Tot + ' que aparecem acesas. Corrigindo para ' +
    'comparações múltiplas por <b>Benjamini-Hochberg</b> (q = 0,05, sobre as ' + celulas + ' ' +
    'de uma vez), sobrevive' + (sobrevivem === 1 ? '' : 'm') + ' <b>' + sobrevivem + '</b>' +
    (sobrevivem ? ': ' + todos.slice(0, sobrevivem).map(x => '<b>' + esc(x.pos) + '</b>, ' +
      esc(rotFrase(x.rot)) + ' (' + sbN2(x.r) + ')').join('; ') : '') + '. BH e não ' +
    'Bonferroni porque os testes não são independentes — metros em sprint e número de ' +
    'sprints medem a mesma corrida, e a mesma métrica volta nas quatro posições do mesmo ' +
    'elenco —, e Bonferroni, que supõe independência, apagaria achado bom junto com o ruído; ' +
    'BH controla a proporção de falsos entre os que esta tela lista, que é a pergunta de ' +
    'quem vai montar elenco com ela. ' + (bonf === sobrevivem ?
      'Aqui a escolha nem muda o resultado: Bonferroni a 0,05/' + celulas + ' deixaria ' +
      'exatamente ' + (sobrevivem === 1 ? 'o mesmo' : 'os mesmos') + '. ' :
      'Bonferroni a 0,05/' + celulas + ' deixaria ' + bonf + '. ') +
    '<b>Aceso a 5% é pista de onde olhar, não achado</b>: quem quiser afirmar que o ' +
    'indicador separa tem <b>' + sobrevivem + '</b> células para isso, não ' + sep5Tot + '.</p>' +

    '<p class="sb-nota"><b>Goleiro não entra:</b> o SkillCorner não rastreia goleiro, e o ' +
    'que está aqui é amostra dentro de amostra — o SkillCorner cobre cerca de <b>15 partidas ' +
    'por atleta na temporada, não as 38</b>. E a ' +
    'amostra por grupo é pequena — média de ' + sbN1(zaga.atletas.sobe) + ' atletas por ' +
    'clube na zaga contra ' + sbN1(atq.atletas.sobe) + ' no ataque —, então um clube com um ' +
    'lateral só rastreado pesa tanto quanto um com quatro. Vale a direção, não a casa decimal.</p>' +
    '</div>';
}

/* ---------- o fisico depois do dinheiro, da posse e do processo ----------

   A tela de cima responde "o que anda com a posicao". Esta responde a unica pergunta que
   muda decisao: o que AINDA anda depois de descontar o que ja se sabia? Um clube que corre
   rapido costuma ser o clube caro, que tem mais a bola, que pressiona mais alto e que roda
   menos o time. Se o fisico so aparece porque essas quatro coisas aparecem, nao ha nada a
   comprar no fisico.

   PARCIAL DE PRIMEIRA ORDEM, UMA DE CADA VEZ, e nao um modelo com os cinco controles
   juntos. Com 80 clube-temporada e controles que andam entre si, o modelo unico devolve um
   numero do qual ja nao se sabe de onde veio; cinco parciais separadas dizem qual desconto
   derruba o que. A conta e a classica, sobre os mesmos postos dentro do ano que o resto da
   aba usa: (rxy - rxz*ryz) / raiz((1-rxz^2)(1-ryz^2)).

   O TETO NAO E A REGUA DE FISHER. tanh(1,96/raiz(n-3)) = 0,22 vale para UM indicador
   testado sozinho; aqui sao 29 de uma vez, e o maior deles por acaso e bem maior que isso.
   Embaralhando o posto final dentro do ano, a maior relacao do painel inteiro da 0,22 de
   MEDIANA — ou seja, a regua de Fisher carimba metade dos sorteios puros como achado. O
   teto que presta e o percentil 95 desse sorteio.

   SEMENTE FIXA (mulberry32, nao Math.random): numero de tela que muda a cada recarga nao e
   numero, e ruido com casa decimal. */
const SB_A28_COLA = 0.999;   /* acima disto, dois indicadores sao o MESMO indicador */
const SB_A28_CONTROLES = [
  ['posse', 'posse', 0],
  ['PPDA', 'ppda', 1],
  ['€ do elenco', 'valor', 0],
  ['minutos nos 11', 'share11', 0],
  ['saldo de xG', 'xgSaldo', 0],
];

/* Os indicadores fisicos de clube SEM as duplicatas. Tres pares do banco sao o mesmo numero
   em outra unidade (distancia por 90 = metros por minuto x 90; as duas distancias por 30
   minutos de fase = os metros por minuto daquela fase x 30). Nao ficam numa lista escrita a
   mao: o proprio posto denuncia. Por igualdade EXATA nao daria — no sb_clubes.js a
   distancia com a bola e gravada em metros inteiros e os metros por minuto com duas casas,
   e o arredondamento desempata um punhado de clubes, o que deixaria o par com a bola
   passando por dois indicadores. Dai o corte em 0,999: o par seguinte mais parecido do
   painel fica em 0,98, longe dele. */
function sbA28Metricas() {
  const L = sbComp(), fora = [];
  sbFisIndicadores().forEach(([campo, rot]) => {
    const p = sbPostos(L, campo), v = L.map(x => p.get(x));
    const gemeo = fora.find(m => Math.abs(sbCorr(v, m.v)) >= SB_A28_COLA);
    if (gemeo) gemeo.iguais.push(rot);
    else fora.push({ campo, rot, v, iguais: [] });
  });
  return fora;
}

/* Correlacao parcial de primeira ordem, sobre os mesmos postos dentro do ano. */
function sbA28Parcial(campo, ctrl, mCtrl) {
  const rxy = sbRho(campo), rxz = sbRhoEntre(campo, 0, ctrl, mCtrl), ryz = sbRho(ctrl, mCtrl);
  const d = Math.sqrt((1 - rxz * rxz) * (1 - ryz * ryz));
  return d ? (rxy - rxz * ryz) / d : 0;
}

/* O teto do acaso para um painel deste tamanho: embaralha o posto final DENTRO DE CADA ANO
   (o mesmo desenho do resto da aba) e guarda a maior relacao em modulo entre todos os
   indicadores. Roda no navegador: sao 12.000 sorteios x 29 produtos escalares de 80
   numeros, algumas dezenas de milissegundos. Sao 12.000 e nao 4.000 porque o terceiro
   colocado do painel encosta no corte: com 4.000 o p95 balanca na terceira casa de uma
   semente para outra, e essa oscilacao decidiria sozinha se ele acende. Cacheado na propria
   funcao para nao repetir por bloco. */
function sbA28Teto() {
  if (sbA28Teto.cache) return sbA28Teto.cache;
  const L = sbComp(), M = sbA28Metricas(), q = sbPostos(L, 'pos', true);
  const anos = {};
  L.forEach((x, i) => { (anos[x.ano] = anos[x.ano] || []).push(i); });
  const blocos = Object.values(anos), y = L.map(x => q.get(x));
  const V = M.map(m => {
    const md = sbMedia(m.v), c = m.v.map(z => z - md);
    const n = Math.sqrt(c.reduce((a, z) => a + z * z, 0));
    return c.map(z => z / n);
  });
  let s = 20260912 >>> 0;
  const rnd = () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const B = 12000, mx = [];
  for (let b = 0; b < B; b++) {
    blocos.forEach(ix => {                       /* Fisher-Yates DENTRO do ano */
      for (let i = ix.length - 1; i > 0; i--) {
        const j = Math.floor(rnd() * (i + 1)), t = y[ix[i]];
        y[ix[i]] = y[ix[j]]; y[ix[j]] = t;
      }
    });
    const md = sbMedia(y), c = y.map(z => z - md);
    const nn = Math.sqrt(c.reduce((a, z) => a + z * z, 0));
    let maior = 0;
    V.forEach(v => {
      let d = 0;
      for (let i = 0; i < v.length; i++) d += v[i] * c[i];
      d = Math.abs(d / nn);
      if (d > maior) maior = d;
    });
    mx.push(maior);
  }
  mx.sort((a, b) => a - b);
  return (sbA28Teto.cache = { n: B, metricas: M.length,
    mediana: (mx[B / 2 - 1] + mx[B / 2]) / 2, p95: mx[Math.floor(0.95 * (B - 1))] });
}

function sbBlocoFisicoDescontado() {
  const M = sbA28Metricas(), T = sbA28Teto(), C = SB_A28_CONTROLES;
  const n = sbComp().length, lim = Math.tanh(1.96 / Math.sqrt(n - 3));
  const linhas = M.map(m => ({ rot: m.rot, campo: m.campo, r: sbRho(m.campo),
      p: C.map(c => sbA28Parcial(m.campo, c[1], c[2])) }))
    .sort((a, b) => Math.abs(b.r) - Math.abs(a.r));
  /* O rotulo da familia nao se sustenta solto: "...que entram na área" so se entende
     debaixo do "Corridas sem bola" que, no painel de cima, vem acima dele — e esta tabela
     e ordenada por forca, entao aquele agrupamento nao existe mais aqui. */
  const frase = r => r.startsWith('...') ? 'Corridas sem bola ' + r.slice(3) : r;
  /* `? 0 :` mata o zero negativo — sbN2(-0,004) escreveria "-0,00" na celula. */
  const cel = v => '<td class="num-c' + (Math.abs(v) >= T.p95 ? ' sb-forte' : ' fraco') +
    '">' + sbN2(Math.abs(v) < 0.005 ? 0 : v) + '</td>';
  const corpo = linhas.map(l => '<tr><td>' + esc(frase(l.rot)) + '</td>' + cel(l.r) +
    l.p.map(cel).join('') + '</tr>').join('');

  /* quem chega ao teto sozinho, e quantos desses sobrevivem a cada desconto */
  const acima = linhas.filter(l => Math.abs(l.r) >= T.p95);
  const sobrev = C.map(([rot], i) => acima.filter(l => Math.abs(l.p[i]) >= T.p95).length +
    ' (' + rot + ')');
  const todos = acima.filter(l => l.p.every(v => Math.abs(v) >= T.p95));

  /* as cinco maiores quedas: de quanto cai o indicador no controle que mais o derruba */
  const enc = linhas.map(l => {
    let k = 0;
    l.p.forEach((v, i) => { if (Math.abs(v) < Math.abs(l.p[k])) k = i; });
    return { rot: frase(l.rot), r: l.r, fim: l.p[k], ctrl: C[k][0],
             queda: Math.abs(l.r) - Math.abs(l.p[k]) };
  }).sort((a, b) => b.queda - a.queda).slice(0, 5);

  const X = 290, L = 236, topo = Math.max(T.p95, ...enc.map(e => Math.abs(e.r))) * 1.15;
  const px = v => X + Math.abs(v) / topo * L;
  const setas = enc.map((e, i) => {
    const y = 32 + i * 32, a = px(e.r), b = px(e.fim), d = b >= a ? 1 : -1;
    return '<text x="' + (X - 10) + '" y="' + (y + 4) + '" text-anchor="end" class="sbx-rot forte">' +
        esc(e.rot) + '</text>' +
      '<line x1="' + a.toFixed(1) + '" y1="' + y + '" x2="' + (b - d * 5).toFixed(1) + '" y2="' + y +
        '" stroke="var(--sb-cai)" stroke-width="2"/>' +
      '<circle cx="' + a.toFixed(1) + '" cy="' + y + '" r="3.5" fill="var(--sb-i3)"/>' +
      '<polygon points="' + b.toFixed(1) + ',' + y + ' ' + (b - d * 7).toFixed(1) + ',' + (y - 4) +
        ' ' + (b - d * 7).toFixed(1) + ',' + (y + 4) + '" fill="var(--sb-cai)"/>' +
      '<text x="' + (X + L + 10) + '" y="' + (y + 1) + '" class="sbx-num">' + sbN2(e.r) +
        ' → ' + sbN2(e.fim) + '</text>' +
      '<text x="' + (X + L + 10) + '" y="' + (y + 12) + '" class="sbx-pq">− ' + esc(e.ctrl) +
        '</text>';
  }).join('');

  /* o par que sobrou mais parecido: mostra que o corte de 0,999 nao pegou nada alem das
     tres duplicatas de unidade */
  let prox = 0;
  M.forEach((a, i) => M.slice(i + 1).forEach(b => {
    const r = Math.abs(sbCorr(a.v, b.v));
    if (r > prox) prox = r;
  }));

  const t0 = acima[0];
  let k0 = 0;
  if (t0) t0.p.forEach((v, i) => { if (Math.abs(v) < Math.abs(t0.p[k0])) k0 = i; });

  return '<div class="sb-bloco">' +
    '<span class="sb-rot">O físico depois do dinheiro, da posse e do processo · a relação com ' +
      'a posição final descontando <b>um</b> controle de cada vez · ' + n + ' clube-temporada · ' +
      '<span class="sb-leg-5">aceso</span> = a partir do teto do acaso (' + sbN2(T.p95) + ')</span>' +
    '<div class="sb-rolo"><table class="sb-tab sb-tab-det"><thead><tr><th>Indicador</th>' +
      '<th class="num-c">Sozinho</th>' +
      C.map(c => '<th class="num-c">− ' + esc(c[0]) + '</th>').join('') +
    '</tr></thead><tbody>' + corpo + '</tbody></table></div>' +

    '<p class="sb-nota"><b>' + acima.length + ' dos ' + M.length + ' indicadores físicos chegam ' +
    'ao teto do acaso sozinhos</b> — ' +
    acima.map(l => esc(frase(l.rot)) + ' (' + sbN2(l.r) + ')').join(', ') + '. Descontando um ' +
    'controle de cada vez, sobram ' + sobrev.join(', ') + '; e <b>' +
    (todos.length ? todos.map(l => esc(frase(l.rot))).join(', ') : 'nenhum') + '</b> aguenta os ' +
    'cinco. ' + (t0 ? 'O mais forte é <b>' + esc(frase(t0.rot)) + '</b> (' + sbN2(t0.r) +
      '), que aguenta os outros quatro descontos (' + C.map((c, i) => i === k0 ? null :
        esc(c[0]) + ' ' + sbN2(t0.p[i])).filter(Boolean).join(', ') + ') e cai para <b>' +
      sbN2(t0.p[k0]) + '</b> quando se desconta <b>' + esc(C[k0][0]) + '</b> — os dois andam a ' +
      sbN2s(sbRhoEntre(t0.campo, 0, C[k0][1], C[k0][2])) + ' entre si. O teto de velocidade do ' +
      'time não é uma qualidade física solta do elenco: é, em boa parte, o retrato de quem ' +
      'repete os mesmos onze.' : '') + '</p>' +

    '<span class="sb-rot" style="margin-top:6px">Os cinco maiores encolhimentos · do valor ' +
      'sozinho até o controle que mais derruba</span>' +
    '<div class="sb-tela"><svg viewBox="0 0 620 ' + (30 + enc.length * 32) + '" class="sb-svg">' +
      '<line x1="' + px(T.p95).toFixed(1) + '" y1="16" x2="' + px(T.p95).toFixed(1) + '" y2="' +
        (20 + enc.length * 32) + '" stroke="var(--tinta3)" stroke-width="1" stroke-dasharray="3 3"/>' +
      '<text x="' + (px(T.p95) + 4).toFixed(1) + '" y="13" class="sbx-pq">TETO DO ACASO ' +
        sbN2(T.p95) + '</text>' + setas +
    '</svg></div>' +

    '<p class="sb-nota"><b>A régua antiga carimbava o acaso.</b> O limiar de 5% de Fisher para ' +
    n + ' temporadas é ' + sbN2(lim) + ', e vale para <b>um</b> indicador testado sozinho. Aqui ' +
    'são ' + M.length + ' de uma vez: embaralhando o posto final dentro do ano ' + sbN0(T.n) +
    ' vezes, a maior relação do painel inteiro dá <b>' + sbN2(T.mediana) + '</b> de mediana — o ' +
    'mesmo ' + sbN2(lim) + ' — e chega a <b>' + sbN2(T.p95) + '</b> em 5% dos sorteios. Passar ' +
    'de ' + sbN2(lim) + ' num painel deste tamanho é o resultado esperado do acaso, não achado; ' +
    'por isso aqui só acende acima de ' + sbN2(T.p95) + '. O último a passar fica encostado no ' +
    'teto: a diferença entre ele e o corte está na terceira casa. O sorteio tem semente fixa: o ' +
    'número é o mesmo em toda recarga da página.</p>' +

    '<p class="sb-nota"><b>Ressalva que muda a leitura da última coluna:</b> saldo de xG é ' +
    '<b>consequência</b>, não circunstância. Se correr rápido é o que cria a chance, descontar a ' +
    'chance apaga um efeito real em vez de um confundidor — é controle <b>pós-tratamento</b>, e ' +
    'o número embaixo dele é <b>piso</b>, não medida. Está na tabela porque a queda informa por ' +
    'onde o físico age (via criação de chance, e não ao lado dela), e é também por isso que as ' +
    'parciais vão <b>uma de cada vez</b>, nunca empilhadas: com ' + n + ' temporadas e cinco ' +
    'controles que andam entre si, um modelo único devolveria um número do qual já não se sabe ' +
    'de onde veio.</p>' +

    '<p class="sb-nota">São <b>' + M.length + '</b> indicadores, não ' + sbFisIndicadores().length +
    ': três pares do banco são o mesmo número em outra unidade (' +
    M.filter(m => m.iguais.length).map(m => esc(m.rot) + ' e ' + esc(m.iguais.join(', '))).join('; ') +
    ') e entram uma vez só. A colagem sai do próprio posto — relação de ' +
    SB_A28_COLA.toFixed(3).replace('.', ',') + ' ou mais com um indicador já contado —, e não de ' +
    'lista escrita à mão; o par seguinte mais parecido do painel fica em ' + sbN2(prox) + '. ' +
    'Contar os ' + sbFisIndicadores().length + ' inflaria o teto do acaso com cópias de si mesmo. ' +
    'As réguas de medida não são as mesmas — a maioria é por 90 minutos, as corridas sem bola ' +
    'são por 30 minutos com posse e as linhas "com a bola"/"sem a bola" por 30 minutos de cada ' +
    'fase. A coluna não compara nível entre linhas, compara força de relação, que não tem ' +
    'unidade; ainda assim os números de cima e os de baixo não são a mesma medida.</p>' +
    '</div>';
}

function sbBlocoFisico() {
  const painel = SB_FIS_GRUPOS.map(([tit, sub, linhas]) => {
    const alt = 22 + linhas.length * 42;
    return '<div class="sbx-fam"><span class="sb-rot">' + esc(tit) +
      '<i> · ' + esc(sub) + '</i></span>' +
      '<div class="sb-tela"><svg viewBox="0 0 620 ' + alt + '" class="sb-svg">' +
        '<text x="416" y="9" text-anchor="middle" class="sbx-pq">FORÇA DA RELAÇÃO COM A POSIÇÃO</text>' +
        linhas.map((l, i) => sbFisLinha(l[0], l[1], l[2], l[3], 16 + i * 42)).join('') +
      '</svg></div></div>';
  }).join('');

  const X = 250, L = 120, COL2 = 190;   /* dois grupos lado a lado, sem estourar os 620 */
  const bola = SB_FIS_BOLA.map(([rot, com, sem, fmt], i) => {
    const c = sbPorFaixa(com), s = sbPorFaixa(sem);
    const max = Math.max(c.sobe, c.cai, s.sobe, s.cai), base = Math.min(c.sobe, c.cai, s.sobe, s.cai) * 0.9;
    const w = v => Math.max(3, (v - base) / (max - base || 1) * L);
    const y = 20 + i * 44;
    const par = (m, dy, rot2) =>
      '<text x="' + (X - 8) + '" y="' + (y + dy + 9) + '" text-anchor="end" class="sbx-pq">' + rot2 + '</text>' +
      '<rect x="' + X + '" y="' + (y + dy) + '" width="' + w(m.sobe).toFixed(1) +
        '" height="11" rx="3" fill="var(--sb-sobe)"/>' +
      /* numero ancorado a DIREITA numa coluna fixa: assim ele nunca cresce para fora do
         quadro quando a barra e longa */
      '<text x="' + (X + L + 34) + '" y="' + (y + dy + 9) + '" text-anchor="end" class="sbx-num">' +
        fmt(m.sobe) + '</text>' +
      '<rect x="' + (X + COL2) + '" y="' + (y + dy) + '" width="' + w(m.cai).toFixed(1) +
        '" height="11" rx="3" fill="var(--sb-cai)"/>' +
      '<text x="' + (X + COL2 + L + 34) + '" y="' + (y + dy + 9) + '" text-anchor="end" class="sbx-num">' +
        fmt(m.cai) + '</text>';
    return '<text x="0" y="' + (y + 9) + '" class="sbx-rot forte">' + esc(rot) + '</text>' +
      par(c, 0, 'com a bola') + par(s, 15, 'sem a bola');
  }).join('');

  const d = sbPorFaixa('dist90'), sp = sbPorFaixa('sprintQtd');
  /* A MESMA regua de 5% da tabela por posicao (veja sbBlocoFisicoPos): sai do tamanho da
     amostra, nao de um numero escolhido a dedo. Fica aqui porque o texto do painel de
     "com a bola e sem a bola" precisa dela para dizer qual medida passa e qual nao. */
  const nComp = sbComp().length, limiar = Math.tanh(1.96 / Math.sqrt(nComp - 3));
  const pct = (a, b) => sbN1((a / b - 1) * 100);
  const forte = SB_FIS_GRUPOS.flatMap(g => g[2]).map(l => [l[0], sbRho(l[1])])
    .sort((a, b) => b[1] - a[1]);
  return '<div class="sb-bloco">' +
    '<span class="sb-rot">Físico · SkillCorner · por 90 minutos, ponderado por minuto rastreado' +
      '<i> · exceto as corridas sem bola, que são por 30 minutos com posse</i></span>' +
    '<div class="sb-leg"><span><i style="background:var(--sb-sobe)"></i>sobe</span>' +
    '<span><i class="q" style="background:var(--sb-neutro)"></i>meio</span>' +
    '<span><i style="background:var(--sb-cai)"></i>cai</span>' +
    '<span><i class="q" style="background:var(--sb-i3)"></i>força da relação com a posição</span></div>' +
    painel +
    '<p class="sb-nota"><b>Na Série B não se corre mais para subir — corre-se mais rápido.</b> A distância ' +
    'por 90 minutos é praticamente a mesma (' + pct(d.sobe, d.cai) + '% entre quem sobe e quem cai, relação ' +
    sbN2(sbRho('dist90')) + '); os sprints, ' + pct(sp.sobe, sp.cai) + '% (relação ' + sbN2(sbRho('sprintQtd')) +
    '). O indicador físico mais forte de todos é <b>' + esc(forte[0][0]) + '</b> (' + sbN2(forte[0][1]) +
    ') — o teto de velocidade do time, não o quanto ele anda.</p>' +
    '<p class="sb-nota"><b>E acelerar não é a mesma coisa que arrancar.</b> Acelerações e desacelerações ' +
    'fortes ficam em ' + sbN2(sbRho('acel')) + ' e ' + sbN2(sbRho('desacel')) + ' — nada. Mas os ' +
    '<b>arranques que terminam em sprint</b> dão ' + sbN2(sbRho('explSprint')) + '. O que conta não é ' +
    'acelerar muito: é acelerar até virar velocidade de verdade.</p>' +

    '<span class="sb-rot" style="margin-top:6px">Com a bola e sem a bola · por 30 minutos de cada fase</span>' +
    '<div class="sb-tela"><svg viewBox="0 0 620 ' + (20 + SB_FIS_BOLA.length * 44) + '" class="sb-svg">' +
      '<text x="' + X + '" y="10" class="sbx-pq">QUEM SUBIU</text>' +
      '<text x="' + (X + COL2) + '" y="10" class="sbx-pq">QUEM CAIU</text>' + bola +
    '</svg></div>' +
    '<p class="sb-nota"><b>Esta é a confirmação física do PPDA, não um achado independente.</b> Com a bola ' +
    'no pé, quem sobe e quem cai correm igual: metros por minuto dá ' + sbN2(sbRho('mpmCom')) + ' de relação ' +
    'com a posição e distância, ' + sbN2(sbRho('distCom')) + ' — <b>zero</b>. Sem a bola sobe para ' +
    sbN2(sbRho('mpmSem')) + ', e os metros em sprint sem a bola vão a ' + sbN2(sbRho('sprintSem')) +
    '. Só que correr sem a bola <b>é</b> pressionar: os metros por minuto fora de posse andam a ' +
    sbN2(sbRhoEntre('mpmSem', 0, 'ppda', 1)) + ' com o PPDA e a ' + sbN2(sbRhoEntre('mpmSem', 0, 'posse', 0)) +
    ' com a posse; os metros em sprint, a ' + sbN2(sbRhoEntre('sprintSem', 0, 'ppda', 1)) + ' e ' +
    sbN2(sbRhoEntre('sprintSem', 0, 'posse', 0)) + '. Do lado com a bola não há nada disso (' +
    sbN2(sbRhoEntre('mpmCom', 0, 'ppda', 1)) + ' e ' + sbN2(sbRhoEntre('sprintCom', 0, 'ppda', 1)) +
    ' com o PPDA). É o time de sempre, visto pelo rastreamento.</p>' +

    '<p class="sb-nota"><b>E a conta fecha contra o bloco.</b> PPDA e posse juntos explicam ' +
    sbN1(sbR2([['ppda', 1], ['posse', 0]]) * 100) + '% da posição final; somar os metros por minuto e os ' +
    'metros em sprint sem a bola leva isso a ' +
    sbN1(sbR2([['ppda', 1], ['posse', 0], ['mpmSem', 0], ['sprintSem', 0]]) * 100) + '% — nada. E os ' +
    sbN2(sbRho('mpmSem')) + ' de metros por minuto e os ' + sbN2(sbRho('distSem')) + ' de distância não são ' +
    'duas confirmações: distância por 30 minutos <b>é</b> metros por minuto × 30, o mesmo número escrito ' +
    'duas vezes.</p>' +

    '<p class="sb-nota"><b>O que este painel acrescenta, então — e o que ele não acrescenta.</b> ' +
    'Acrescenta que a pressão da Série B tem perna, e não só posicionamento: dá para vê-la no ' +
    'rastreamento sem contar um passe. Não acrescenta um achado. A régua de 5% para ' + nComp +
    ' temporadas é ' + sbN2(limiar) + ', e por ela os <b>metros em sprint</b> fora de posse (' +
    sbN2(sbRho('sprintSem')) + ') passam, os metros por minuto (' + sbN2(sbRho('mpmSem')) + ') ficam ' +
    'encostados e a corrida rápida (' + sbN2(sbRho('hsrSem')) + ') fica abaixo. Só que essa régua vale ' +
    'para <b>um</b> indicador testado sozinho, e aqui se olham ' + sbA28Teto().metricas + ' de uma vez: ' +
    'embaralhando o posto final dentro do ano ' + sbN0(sbA28Teto().n) + ' vezes, a maior relação do ' +
    'painel inteiro dá ' + sbN2(sbA28Teto().mediana) + ' de mediana — o mesmo ' + sbN2(limiar) + ' — e ' +
    sbN2(sbA28Teto().p95) + ' em 5% dos sorteios. ' +
    (Math.max(Math.abs(sbRho('sprintSem')), Math.abs(sbRho('mpmSem')), Math.abs(sbRho('hsrSem'))) >=
      sbA28Teto().p95 ? '' : '<b>Nenhuma das medidas fora de posse chega lá.</b> ') +
    'Correr sem a bola anda com a posição; sob o teto do acaso deste painel, nada disso se sustenta ' +
    'sozinho — e é o bloco seguinte que mostra o que resta de cada indicador depois de descontar ' +
    'posse, PPDA, dinheiro e rodízio.</p>' +
    '<p class="sb-nota">A régua desta segunda tela é por <b>30 minutos de cada fase</b>, não por 90 — por ' +
    'isso os números não podem ser comparados com os do painel de cima. Entre si, podem.</p>' +

    '<p class="sb-nota">Três ressalvas de método. As escalas das barras <b>não começam em zero</b> (entre ' +
    sbN0(d.cai) + ' e ' + sbN0(d.sobe) + ' metros, começar do zero daria três barras idênticas); os números ' +
    'escritos são os de verdade. O SkillCorner <b>não rastreia todos os jogos</b> — cerca de 15 partidas por ' +
    'atleta por temporada, não 38 —, então isto é o perfil de uma amostra, e entram só atletas com 300+ ' +
    'minutos rastreados (' + sbN1(sbPorFaixa('fisAtletas').sobe) + ' por clube em quem sobe, ' +
    sbN1(sbPorFaixa('fisAtletas').cai) + ' em quem cai). E o <b>PSV-99 não é recorde</b>: é a média do pico ' +
    'de cada jogo — o pico de um jogo isolado é sempre maior.</p>' +
    '<p class="sb-nota">Ficam de fora o <b>Peak Velocity</b> e o <b>Top 3 Peak Velocity</b>, que seriam as ' +
    'melhores medidas de velocidade máxima: neste banco eles têm <b>0% de cobertura em 2022, 2023 e 2024</b> ' +
    '(o backfill nunca rodou nesses períodos). Entrar com eles seria comparar três anos vazios com dois ' +
    'cheios.</p>' +
    '</div>';
}

/* ---------- como os indicadores conversam entre si ----------

   A pergunta aqui nao e "o que anda com a posicao final" — e "o que anda com o QUE". Um
   painel de 30 indicadores pode ser 30 histórias ou uma historia contada 30 vezes, e a
   diferenca muda tudo na hora de decidir onde mexer. */

/* Correlacao entre dois indicadores, sempre por posto dentro da temporada. */
function sbRhoEntre(a, ma, b, mb) {
  const L = sbComp();
  const pa = sbPostos(L, a, !!ma), pb = sbPostos(L, b, !!mb);
  return sbCorr(L.map(x => pa.get(x)), L.map(x => pb.get(x)));
}

/* Quanto um conjunto de indicadores explica junto (R² de uma regressao por minimos
   quadrados sobre os postos). Resolvido por eliminacao de Gauss — sao 4 ou 5 colunas, nao
   vale carregar biblioteca por isso. */
function sbR2(campos) {
  const L = sbComp();
  const y = L.map(x => sbPostos(L, 'pos', true).get(x));
  const X = L.map(x => [1].concat(campos.map(([c, m]) => sbPostos(L, c, !!m).get(x))));
  const k = campos.length + 1;
  const A = Array.from({ length: k }, (_, i) => Array.from({ length: k + 1 }, (_, j) =>
    X.reduce((s, r, n) => s + r[i] * (j < k ? r[j] : y[n]), 0)));
  for (let i = 0; i < k; i++) {                       /* Gauss com pivoteamento parcial */
    let p = i;
    for (let r = i + 1; r < k; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    [A[i], A[p]] = [A[p], A[i]];
    if (!A[i][i]) continue;
    for (let r = 0; r < k; r++) {
      if (r === i) continue;
      const f = A[r][i] / A[i][i];
      for (let cc = i; cc <= k; cc++) A[r][cc] -= f * A[i][cc];
    }
  }
  const b = A.map((r, i) => r[i] ? r[k] / r[i] : 0);
  const my = sbMedia(y);
  let sse = 0, sst = 0;
  X.forEach((r, n) => { const p = r.reduce((s, v, i) => s + v * b[i], 0);
    sse += (y[n] - p) ** 2; sst += (y[n] - my) ** 2; });
  return sst ? 1 - sse / sst : 0;
}

/* As quatro alavancas: cada uma forte com a posicao, e nenhuma explica a outra. Foram
   escolhidas por busca — o maior conjunto em que toda dupla fica abaixo de 0,25 entre si e
   toda peca passa de 0,40 com a posicao final. */
const SB_ALAVANCAS = [
  ['concentrar os minutos nos 11 de sempre', 'share11', 0],
  ['€ do elenco inteiro', 'valor', 0],
  ['defesas do goleiro', 'gkDefesas', 0],
  ['fazer gol de cabeça', 'cabeca', 0],
];

function sbBlocoEntreIndicadores() {
  const A = SB_ALAVANCAS;
  const juntas = sbR2(A.map(x => [x[1], x[2]]));
  const sozinhas = A.map(x => sbR2([[x[1], x[2]]]));
  const X = 268, ESC = 300;
  const linhas = A.map((x, i) => {
    const y = 8 + i * 26, r2 = sozinhas[i];
    return '<text x="' + (X - 8) + '" y="' + (y + 12) + '" text-anchor="end" class="sbx-rot forte">' +
        esc(x[0]) + '</text>' +
      '<rect x="' + X + '" y="' + y + '" width="' + (r2 * ESC).toFixed(1) +
        '" height="15" rx="4" fill="var(--sb-i3)"/>' +
      '<text x="' + (X + r2 * ESC + 8).toFixed(1) + '" y="' + (y + 12) + '" class="sbx-num">' +
        sbN2(r2) + '</text>';
  }).join('') +
    '<line x1="' + X + '" y1="' + (8 + A.length * 26 + 4) + '" x2="' + (X + ESC) + '" y2="' +
      (8 + A.length * 26 + 4) + '" class="sbx-eixo"/>' +
    '<text x="' + (X - 8) + '" y="' + (8 + A.length * 26 + 26) + '" text-anchor="end" class="sbx-rot forte">' +
      'AS QUATRO JUNTAS</text>' +
    '<rect x="' + X + '" y="' + (8 + A.length * 26 + 14) + '" width="' + (juntas * ESC).toFixed(1) +
      '" height="15" rx="4" fill="var(--sb-sobe)"/>' +
    '<text x="' + (X + juntas * ESC + 8).toFixed(1) + '" y="' + (8 + A.length * 26 + 26) +
      '" class="sbx-num">' + sbN2(juntas) + '</text>';

  /* quantos pares de indicadores dizem quase a mesma coisa */
  const todos = SB_INDICADORES.filter(x => Math.abs(sbRho(x[1], !!x[2])) > 0.25);
  let pares = 0, acima = 0, maior = null;
  for (let i = 0; i < todos.length; i++) {
    for (let j = i + 1; j < todos.length; j++) {
      const r = Math.abs(sbRhoEntre(todos[i][1], todos[i][2], todos[j][1], todos[j][2]));
      pares++;
      if (r > 0.70) { acima++; if (!maior || r > maior[0]) maior = [r, todos[i][0], todos[j][0]]; }
    }
  }
  return '<div class="sb-bloco">' +
    '<span class="sb-rot">Como os indicadores conversam entre si</span>' +
    '<p class="sb-nota">Um painel de trinta indicadores pode ser trinta histórias ou uma história ' +
    'contada trinta vezes. Aqui são <b>trinta histórias</b>: de <b>' + pares + '</b> pares possíveis ' +
    'entre os indicadores que contam alguma coisa, só <b>' + acima + '</b> passam de 0,70 entre si' +
    (maior ? ' (o mais parecido é "' + esc(maior[1]) + '" com "' + esc(maior[2]) + '", ' +
      sbN2(maior[0]) + ')' : '') + '. Quase nada é repetição.</p>' +
    '<p class="sb-nota">E isso tem uma consequência prática: como não se explicam uma pela outra, elas ' +
    '<b>se somam</b>. Abaixo, quanto cada uma explica da posição final sozinha, e quanto explicam juntas.</p>' +
    '<p class="sb-nota"><b>Atenção: esta régua não é a do gráfico de cima.</b> Lá a barra é a semelhança ' +
    'entre duas filas; aqui é <b>quanto da tabela a medida explica</b>. Uma vira a outra ao quadrado — ' +
    '"concentrar os minutos" aparece com ' + sbN2(sbRho('share11')) + ' lá em cima e com ' +
    sbN2(sbR2([['share11', 0]])) + ' aqui, e ' + sbN2(sbRho('share11')) + ' × ' + sbN2(sbRho('share11')) +
    ' = ' + sbN2(sbRho('share11') ** 2) + '. Os dois gráficos dizem a mesma coisa em unidades diferentes; ' +
    'o de cima ordena, este soma.</p>' +
    '<div class="sb-tela"><svg viewBox="0 0 620 ' + (8 + A.length * 26 + 54) + '" class="sb-svg">' +
      '<line x1="' + (X + ESC * 0.5) + '" y1="4" x2="' + (X + ESC * 0.5) + '" y2="' +
        (8 + A.length * 26 + 16) + '" class="sbx-eixo" stroke-dasharray="3 4"/>' +
      '<line x1="' + (X + ESC) + '" y1="4" x2="' + (X + ESC) + '" y2="' + (8 + A.length * 26 + 16) +
        '" class="sbx-eixo" stroke-dasharray="3 4"/>' +
      linhas +
      '<text x="' + X + '" y="' + (8 + A.length * 26 + 48) + '" class="sbx-pq">0 · não explica nada</text>' +
      '<text x="' + (X + ESC * 0.5) + '" y="' + (8 + A.length * 26 + 48) + '" text-anchor="middle" ' +
        'class="sbx-pq">0,50</text>' +
      '<text x="' + (X + ESC) + '" y="' + (8 + A.length * 26 + 48) + '" text-anchor="end" ' +
        'class="sbx-pq">1 · explica a tabela inteira</text>' +
      '</svg></div>' +
    '<p class="sb-nota"><b>Quatro alavancas separadas, e nenhuma delas é gol.</b> A melhor sozinha explica ' +
    sbN2(Math.max(...sozinhas)) + ' da tabela; as quatro juntas, <b>' + sbN2(juntas) + '</b>. São: confiar ' +
    'em um grupo curto, ter elenco caro, ter goleiro que defende e marcar de cabeça — e a maior correlação ' +
    'entre qualquer par delas é ' + sbN2(Math.max(...A.flatMap((a, i) => A.slice(i + 1).map(b =>
      Math.abs(sbRhoEntre(a[1], a[2], b[1], b[2])))))) + '. Mexer numa não mexe nas outras.</p>' +
    '<p class="sb-nota">Duas ressalvas. <b>Explicar não é causar</b>: elenco caro e goleiro bom também são ' +
    '<i>consequência</i> de ser um clube grande. E o conjunto foi escolhido por busca dentro destes 80 ' +
    'clube-temporada — com outras quatro temporadas o quarteto provavelmente muda de composição, ainda que ' +
    'a lição (são alavancas separadas, não uma só) deva ficar.</p>' +
    '</div>';
}

/* Metas: o retrato medio de quem subiu, ao lado do de quem caiu. */
function sbBlocoRetrato() {
  const G = [
    ['Resultado', [['Pontos', 'pts', sbN0], ['Gols marcados', 'gp', sbN0], ['Gols sofridos', 'gc', sbN0],
      ['Saldo de xG por jogo', 'xgSaldo', x => (x >= 0 ? '+' : '−') + sbN2(Math.abs(x))],
      ['Pontos em casa (19 jogos)', 'ptsCasa', sbN0], ['Pontos fora (19 jogos)', 'ptsFora', sbN0]]],
    ['Ataque', [['Remates por jogo', 'rem', sbN1], ['Remates à baliza', 'remBal', x => sbN1(x) + '%'],
      ['xG criado por jogo', 'xg', sbN2], ['xG por remate (qualidade da chance)', 'xgRem', x => x.toFixed(3).replace('.', ',')],
      ['Distância média do remate', 'dist', x => sbN1(x) + ' m'], ['Jogos sem marcar', 'branco', sbN0],
      ['Vitórias por 3+ de diferença', 'goleadaPro', sbN1]]],
    ['Defesa', [['Clean sheets', 'cs', sbN0], ['Remates sofridos por jogo', 'remCon', sbN1],
      ['xG sofrido por jogo (xGA)', 'xgCon', sbN2],
      ['xG por remate sofrido', 'xgRemCon', x => x.toFixed(3).replace('.', ',')],
      ['PPDA (menor = pressão mais alta)', 'ppda', sbN1],
      ['Derrotas por 3+ de diferença', 'goleadaCon', sbN1]]],
    ['Bola parada', [['Bolas paradas por jogo', 'bp', sbN1], ['… que viram remate', 'bpConv', x => sbN1(x) + '%'],
      ['Escanteios por jogo', 'cantos', sbN1], ['Gols de cabeça na temporada', 'cabeca', sbN1],
      ['Pênaltis convertidos', 'penCon', sbN1]]],
    ['Elenco', [['Valor total', 'valor', x => '€ ' + sbMi(x) + ' mi'],
      ['Fatia do valor na defesa', 'shDef', x => sbN1(x) + '%'],
      ['Atletas usados', 'usados', sbN0], ['Minutos nos 11 mais usados', 'share11', x => sbN1(x) + '%'],
      ['Idade média por minuto jogado', 'idade', sbN1],
      ['Minutos com estrangeiros', 'minEstr', x => sbN1(x) + '%']]],
  ];
  const linhas = G.map(([grupo, itens]) =>
    '<tr class="sb-grupo"><td colspan="3">' + grupo + '</td></tr>' +
    itens.map(([rot, campo, fmt]) => {
      const m = sbPorFaixa(campo);
      return '<tr><td>' + rot + '</td><td class="s">' + fmt(m.sobe) + '</td><td class="c">' +
        fmt(m.cai) + '</td></tr>';
    }).join('')).join('');
  return '<div class="sb-bloco">' +
    '<span class="sb-rot">O retrato de quem sobe · média dos 16, em 38 jogos</span>' +
    '<div class="sb-rolo"><table class="sb-tab"><thead><tr><th></th><th>Sobe</th><th>Cai</th></tr></thead>' +
    '<tbody>' + linhas + '</tbody></table></div>' +
    '<p class="sb-nota"><b>Repare no xG ao lado do gol.</b> Quem sobe cria ' +
    sbN2(sbPorFaixa('xg').sobe) + ' de xG por jogo e faz ' + sbN2(sbPorFaixa('gpJogo').sobe) +
    ' gol; quem cai cria ' + sbN2(sbPorFaixa('xg').cai) + ' e faz ' + sbN2(sbPorFaixa('gpJogo').cai) +
    '. A distância entre as duas colunas de xG é muito menor que a entre as de gol — é a mesma coisa que ' +
    'o gráfico da cadeia mostra, aqui em número absoluto. O xG do Wyscout supera o gol real da Série B em ' +
    sbN1(sbXgInflacao().min) + '% a ' + sbN1(sbXgInflacao().max) + '% nas temporadas completas, então ' +
    '<b>compare as colunas entre si</b>, não o xG com o gol.</p>' +
    '<p class="sb-nota">Referência do que a Série B vem exigindo, não promessa. E lembrando que a régua ' +
    'mudou: este retrato é do grupo que passava pelo G4. Na regra de 2026 a linha do 2º é mais alta e a ' +
    'do 6º é mais baixa.</p></div>';
}

/* Uso de elenco. Este bloco CORRIGE o que a aba dizia antes: com os dez primeiros de 2026
   ate a 25a rodada, a utilizacao de atletas nao mostrava relacao com pontos, e estava
   escrito aqui que nao havia relacao. Com as 80 clube-temporada completas, ha — e forte.
   A amostra antiga era truncada no topo, que e justamente onde a rotatividade nao aparece. */
/* Correlacao PARCIAL com a posicao final: o que sobra de `campo` DEPOIS de descontar o que
   ele tem em comum com `controle`. Existe porque duas medidas do mesmo grupo curto — os
   minutos concentrados e as partidas dos mesmos onze — andam 0,88 uma com a outra, e sem o
   desconto a aba contaria a mesma coisa duas vezes e chamaria a segunda de confirmacao.
   Formula padrao da parcial, sobre os mesmos postos dentro do ano que o resto da aba usa. */
function sbParcialPos(campo, controle) {
  const rap = sbRho(campo), rcp = sbRho(controle), rac = sbRhoEntre(campo, 0, controle, 0);
  const d = Math.sqrt((1 - rac * rac) * (1 - rcp * rcp));
  return d ? (rap - rac * rcp) / d : 0;
}

/* O mesmo indicador contra OUTRO ALVO que nao a tabela — o saldo de xG, que e o jeito de
   jogar e nao o resultado — e, quando `ano` vem preenchido, dentro de um ano so. Serve de
   teste da leitura causal: o que faz o time jogar melhor tem de aparecer no jeito de jogar,
   e no mesmo sentido em todo ano. `ano` 0 usa as quatro temporadas completas. */
function sbRhoAlvo(campo, alvo, menorAlvo, ano) {
  const L = ano ? sbComp().filter(x => x.ano === ano) : sbComp();
  const p = sbPostos(L, campo, false), q = sbPostos(L, alvo, !!menorAlvo);
  return sbCorr(L.map(x => p.get(x)), L.map(x => q.get(x)));
}

function sbBlocoUso() {
  const us = sbPorFaixa('usados'), pl = sbPorFaixa('plantel');
  /* A MESMA concentracao contada em partidas, nao em minutos: quantas das partidas que a
     base cobre os onze mais usados de cada clube jogaram. `jb` e o denominador MEDIDO, e
     nao o 38 do regulamento — quatro das 80 temporadas completas tem 37 partidas na base. */
  const pj = sbPorFaixa('pj11'), jb = sbMedia(sbComp().map(x => x.jogosBase));
  const caiMais = sbComp().filter(x => x.faixa === 'cai').sort((a, b) => b.pj11 - a.pj11)[0];
  const sobeMenos = sbComp().filter(x => x.faixa === 'sobe').sort((a, b) => a.pj11 - b.pj11)[0];
  const xgAno = SB_COMPLETAS.map(an => sbRhoAlvo('pj11Pct', 'xgSaldo', 0, an));
  const jbCurto = sbComp().filter(x => x.jogosBase < 38).length;
  const cartao = (n, r) => '<div class="sbx-cartao"><b>' + n + '</b><span>' + r + '</span></div>';
  return '<div class="sb-bloco">' +
    '<span class="sb-rot">Time que sobe é time que se repete</span>' +
    '<div class="sbx-cartoes">' +
      cartao(sbN1(us.sobe), 'atletas usados<br>por quem sobe') +
      cartao(sbN1(us.cai), 'atletas usados<br>por quem cai') +
      cartao(sbN0(pj.sobe) + ' de ' + sbN0(jb), 'partidas dos 11 mais<br>usados · sobe') +
      cartao(sbN0(pj.cai) + ' de ' + sbN0(jb), 'partidas dos 11 mais<br>usados · cai') +
    '</div>' +
    '<p class="sb-nota"><b>Isto corrige o que esta aba dizia antes.</b> Com os dez primeiros de 2026 até a ' +
    '25ª rodada, a utilização de atletas não mostrava relação nenhuma com os pontos, e era isso que estava ' +
    'escrito aqui. Com <b>80 clube-temporada completas</b>, a relação existe e é forte: <b>' +
    sbN2(sbRho('share11')) + '</b> para a concentração de minutos nos onze mais usados — acima do valor do ' +
    'elenco (' + sbN2(sbRho('valor')) + '), da posse (' + sbN2(sbRho('posse')) + ') e da precisão de passe (' +
    sbN2(sbRho('passePct')) + '). A amostra antiga era truncada no topo, e é embaixo que a rotatividade ' +
    'aparece.</p>' +
    '<p class="sb-nota"><b>A mesma conta em partidas, que é onde ela vira coisa concreta.</b> Os onze ' +
    'mais usados de quem sobe jogaram <b>' + sbN1(pj.sobe) + ' das ' + sbN0(jb) + '</b> partidas do ano; ' +
    'os de quem cai, <b>' + sbN1(pj.cai) + '</b>; os do meio da tabela, ' + sbN1(pj.meio) + '. São ' +
    sbN1(pj.sobe - pj.cai) + ' partidas de diferença em cada uma das onze vagas. O denominador é o que a ' +
    'base cobre, não o 38 do regulamento: em ' + jbCurto + ' das ' + sbComp().length + ' temporadas ' +
    'completas ela tem 37 jogos. Em posto dentro do ano isso dá <b>' + sbN2(sbRho('pj11Pct')) +
    '</b> com a posição final.</p>' +
    '<p class="sb-nota"><b>Ressalva, e ela é o ponto: isto não é uma segunda prova, é a mesma medida ' +
    'vista de outro ângulo.</b> O posto das partidas e o da concentração de minutos andam <b>' +
    sbN2(sbRhoEntre('pj11Pct', 0, 'share11', 0)) + '</b> um com o outro, e por isso os dois marcam ' +
    sbN2(sbRho('pj11Pct')) + ' e ' + sbN2(sbRho('share11')) + ' com a tabela. Descontando um do outro ' +
    'sobra ' + sbN2(sbParcialPos('pj11Pct', 'share11')) + ' para as partidas e ' +
    sbN2(sbParcialPos('share11', 'pj11Pct')) + ' para os minutos: <b>nenhum dos dois sobrevive ao ' +
    'outro</b>. Conte uma vez, não duas — e não chame a segunda de confirmação da primeira.</p>' +
    '<p class="sb-nota"><b>E a causa continua sem resposta aqui.</b> Se repetir a escalação fizesse o ' +
    'time jogar melhor, o número contra o <b>saldo de xG</b> — o jeito de jogar, não o resultado — seria ' +
    'parecido com o da tabela. Não é: ' + sbN2(sbRho('pj11Pct')) + ' com a posição final e ' +
    sbN2(sbRhoAlvo('pj11Pct', 'xgSaldo', 0, 0)) + ' com o saldo de xG, e ano a ano esse segundo vai de ' +
    sbN2s(Math.min(...xgAno)) + ' a ' + sbN2s(Math.max(...xgAno)) + ' — troca de sinal. E os dois extremos ' +
    'da lista dizem isso sozinhos: ' + esc(caiMais.clube) + ' ' + caiMais.ano + ' jogou ' + sbN1(caiMais.pj11) +
    ' das ' + caiMais.jogosBase + ' com os mesmos onze e caiu; ' + esc(sobeMenos.clube) + ' ' +
    sobeMenos.ano + ' subiu com ' + sbN1(sobeMenos.pj11) + '.</p>' +
    '<p class="sb-nota">A causalidade anda nos dois sentidos, e vale dizer: <b>time que está perdendo troca ' +
    'mais</b>, muda treinador, testa gente. Parte dos ' + sbN1(us.cai) + ' atletas de quem cai é consequência ' +
    'do mau ano, não causa. Mas serve de termômetro — se em outubro o número passar de 40, o ano fugiu do ' +
    'controle.</p>' +
    '<p class="sb-nota">E um detalhe que surpreende: <b>o tamanho do plantel registrado não importa</b> (' +
    sbN2(sbRho('plantel', true)) + '). Quem sobe e quem cai registram quase o mesmo — ' + sbN1(pl.sobe) +
    ' e ' + sbN1(pl.cai) + ' atletas. A diferença não é quantos você tem, é em quantos você confia.</p>' +
    '</div>';
}

/* ---------- estabilidade da escalacao ----------

   O nome NAO e "disponibilidade", e isso e o item inteiro. O que a base tem e quantas
   partidas cada atleta jogou; ela nao diz por que ele nao jogou — lesao, escolha do
   treinador, suspensao, venda em julho. Chamar isso de disponibilidade seria vender por
   medida de saude do elenco uma medida de constancia da escalacao.

   E o bloco existe tanto para mostrar o numero quanto para desarmar a leitura de que ele e
   uma alavanca nova: 0,88 de sobreposicao com a concentracao de minutos nos onze quer dizer
   que os dois sao o mesmo fato em duas unidades. */
function sbEstabAnos() {
  return SB_COMPLETAS.map(ano => {
    const L = sbComp().filter(x => x.ano === ano);
    const p = sbPostos(L, 'part11'), q = sbPostos(L, 'valor');
    return { ano, r: sbCorr(L.map(x => p.get(x)), L.map(x => q.get(x))) };
  });
}

function sbBlocoEstabilidade() {
  const pa = sbPorFaixa('part11'), t3 = sbPorFaixa('tit30'), N = sbComp().length;
  const R = sbRho('part11'), RS = sbRho('share11');
  const SOBRE = sbRhoEntre('part11', 0, 'share11', 0);
  const XG = sbRhoEntre('part11', 0, 'xgSaldo', 0);
  const RV = sbRhoEntre('part11', 0, 'valor', 0);
  const S = 1.96 / Math.sqrt(N - 3), Z = Math.atanh(RV);
  const cartao = (n, r) => '<div class="sbx-cartao"><b>' + n + '</b><span>' + r + '</span></div>';
  return '<div class="sb-bloco">' +
    '<span class="sb-rot">Estabilidade da escalação · e por que ela não é uma alavanca nova</span>' +
    '<div class="sbx-cartoes">' +
      cartao(sbN1(pa.sobe), 'partidas dos onze<br>mais usados · sobe') +
      cartao(sbN1(pa.cai), 'partidas dos onze<br>mais usados · cai') +
      cartao(sbN1(t3.sobe), 'atletas com 30+<br>partidas · sobe') +
      cartao(sbN1(t3.cai), 'atletas com 30+<br>partidas · cai') +
    '</div>' +
    '<p class="sb-nota"><b>Quem sobe escala o mesmo time até o fim.</b> Os onze mais usados de quem ' +
    'subiu jogaram <b>' + sbN1(pa.sobe) + ' das 38 partidas</b>; os de quem caiu, ' + sbN1(pa.cai) +
    '. E o elenco de quem sobe tem <b>' + sbN1(t3.sobe) + ' atletas com 30 jogos ou mais</b> contra ' +
    sbN1(t3.cai) + ' — ' + sbN1(t3.sobe - t3.cai) + ' atletas a mais de gente fixa. Contra a ' +
    'posição final isso dá <b>' +
    sbN2(R) + '</b> nos ' + N + ' clube-temporada completos.</p>' +
    '<p class="sb-nota"><b>E é aqui que ela para de ser novidade.</b> A concentração de minutos nos ' +
    'onze, que já está logo acima, dá ' + sbN2(RS) + ' contra a mesma tabela — o mesmo patamar — e as ' +
    'duas medidas batem <b>' + sbN2(SOBRE) + '</b> uma com a outra. Não são dois achados: são o mesmo ' +
    'fato em duas unidades, minuto e partida. Quem quiser a versão em jogo inteiro, é esta; quem já ' +
    'leu a de cima, não ganhou informação nova. Contra o saldo de xG a estabilidade dá ' + sbN2(XG) +
    ', que é o tamanho real do que ela adiciona sobre o que o time cria e concede.</p>' +
    '<p class="sb-nota"><b>Três ressalvas, e elas mudam o que dá para afirmar.</b> <b>(1) O nome é ' +
    'estabilidade, não disponibilidade.</b> A base diz quantas partidas cada atleta jogou e não diz ' +
    'POR QUE ele não jogou: lesão, escolha do treinador, suspensão e venda em julho entram todas no ' +
    'mesmo número — e a causalidade anda nos dois sentidos, porque time que está perdendo muda a ' +
    'escalação. <b>(2) Não dá para escrever que isto é independente do orçamento.</b> Com as quatro ' +
    'temporadas juntas o rho com o valor do elenco é ' + sbN2s(RV) + ', mas o intervalo de 95% vai de ' +
    sbN2s(Math.tanh(Z - S)) + ' a ' + sbN2s(Math.tanh(Z + S)) + ', e temporada a temporada ele oscila — ' +
    sbEstabAnos().map(x => x.ano + ': ' + sbN2s(x.r)).join('; ') + '. Vinte clubes por ano não separam ' +
    'as duas coisas; só não as juntam. <b>(3) São partidas em números absolutos</b>, então ' +
    N + ' clube-temporada completos entram e o ano em curso fica fora: 30 jogos ' +
    'em 27 rodadas não existe.</p>' +
    '</div>';
}

/* Quantos atletas cada clube usou na temporada escolhida, repartidos em TRES camadas.

   E aqui que mora o achado: a camada de cima — quem passou de 1000 minutos, o time de
   verdade — tem praticamente o mesmo tamanho em quem sobe e em quem cai (16,1 contra 16,6).
   O que muda e tudo o que vem depois dela. Mostrar as tres camadas separadas faz esse fato
   aparecer no desenho; com duas, ele so daria para ler no texto.

   Os cortes: 1000 minutos sao cerca de onze jogos inteiros, o time titular de fato; 300 sao
   pouco mais de tres, o minimo para alguem ter sido opcao e nao so ter entrado uma vez.

   Segue o seletor de ano, de proposito: ver a temporada em curso ao lado das fechadas e
   exatamente o uso pratico disto. */
function sbBlocoUsoAno() {
  const L = sbLigado().filter(x => x.ano === sbAno).sort((a, b) => a.pos - b.pos);
  if (!L.length) return '';
  const maxU = Math.max(...L.map(x => x.usados));
  const X = 172, ESC = 290 / maxU, ALT = 22;
  const emAndamento = L[0].j < 38;
  const barras = L.map((x, i) => {
    const y = 6 + i * ALT;
    const w1 = x.nucleo1000 * ESC, w2 = (x.nucleo300 - x.nucleo1000) * ESC, w3 = (x.usados - x.nucleo300) * ESC;
    const zona = x.pos <= 2 ? 'sobe' : (x.pos <= 6 ? 'play' : (x.pos >= 17 ? 'cai' : 'neutro'));
    const peca = (xx, w, cor) => w <= 0 ? '' :
      '<rect x="' + xx.toFixed(1) + '" y="' + y + '" width="' + Math.max(1, w - 1.5).toFixed(1) +
      '" height="15" rx="3" fill="' + cor + '"/>';
    const dentro = (xx, w, v) => w < 16 ? '' :
      '<text x="' + (xx + w / 2).toFixed(1) + '" y="' + (y + 12) + '" text-anchor="middle" class="sbx-emp t1">' +
      v + '</text>';
    return '<text x="' + (X - 10) + '" y="' + (y + 12) + '" text-anchor="end" class="sbx-rot' +
        (x.pos <= 6 ? ' forte' : '') + '">' + x.pos + '. ' + esc(x.clube) + '</text>' +
      peca(X, w1, 'var(--sb-' + zona + ')') + dentro(X, w1, x.nucleo1000) +
      peca(X + w1, w2, 'var(--sb-i3)') + dentro(X + w1, w2, x.nucleo300 - x.nucleo1000) +
      peca(X + w1 + w2, w3, 'var(--sb-i1)') + dentro(X + w1 + w2, w3, x.usados - x.nucleo300) +
      '<text x="' + (X + w1 + w2 + w3 + 9).toFixed(1) + '" y="' + (y + 12) + '" class="sbx-num">' +
        x.usados + '</text>' +
      '<text x="' + (X + w1 + w2 + w3 + 34).toFixed(1) + '" y="' + (y + 12) + '" class="sbx-pq">usados · ' +
        x.pts + ' pts</text>';
  }).join('');
  const u = sbPorFaixa('usados'), n3 = sbPorFaixa('nucleo300'), n1 = sbPorFaixa('nucleo1000');
  return '<div class="sb-bloco">' +
    '<div class="sb-cab-ano"><span class="sb-rot">Atletas utilizados · ' + sbAno +
      (emAndamento ? ' · ' + L[0].j + ' de 38 rodadas' : '') + '</span>' +
      '<div class="sb-anos">' + Object.keys(SB_TABELAS).map(Number).sort().reverse().map(a =>
        '<button class="sb-bt' + (a === sbAno ? ' on' : '') + '" data-ano="' + a + '">' + a +
        '</button>').join('') + '</div></div>' +
    '<div class="sb-leg"><span><i class="q" style="background:var(--sb-sobe)"></i>time de verdade — passou de 1000 min</span>' +
    '<span><i class="q" style="background:var(--sb-i3)"></i>rodízio — 300 a 1000 min</span>' +
    '<span><i class="q" style="background:var(--sb-i1)"></i>passou pelo elenco — menos de 300</span></div>' +
    '<div class="sb-tela"><svg viewBox="0 0 620 ' + (12 + L.length * ALT) + '" class="sb-svg">' + barras +
    '</svg></div>' +
    '<p class="sb-nota">A cor da primeira camada marca a zona da tabela naquele ano pela regra de 2026: ' +
    '<b>1º e 2º sobem direto</b>, do 3º ao 6º vão ao playoff.</p>' +
    '<span class="sb-rot" style="margin-top:4px">Os mesmos ' + sbAno + ', abertos por posição</span>' +
    sbTabelaUsoSetor() +
    '<p class="sb-nota"><b>O time de verdade tem o mesmo tamanho para todo mundo.</b> Nas quatro ' +
    'temporadas fechadas, quem subiu teve <b>' + sbN1(n1.sobe) + '</b> atletas acima de 1000 minutos e quem ' +
    'caiu, <b>' + sbN1(n1.cai) + '</b> — praticamente idêntico, e a relação com a posição final é de ' +
    sbN2(sbRho('nucleo1000')) + ', ou seja nenhuma. A diferença aparece toda <b>abaixo</b> dessa linha: ' +
    'quem subiu usou ' + sbN1(u.sobe) + ' atletas no total e quem caiu, ' + sbN1(u.cai) + '.</p>' +
    '<p class="sb-nota">Dito de outro jeito: <b>subir não é ter um elenco curto, é não precisar do resto ' +
    'dele</b>. Os dois grupos montam um time de dezesseis; um deles passa o ano inteiro procurando os ' +
    'outros trinta.</p>' +
    (emAndamento ? '<p class="sb-nota">O ano corrente está com ' + L[0].j + ' rodadas jogadas, então os ' +
      'números ainda vão subir — a comparação justa é com o ritmo, não com o total fechado dos outros ' +
      'anos.</p>' : '') +
    '</div>';
}

/* ---------- uso de elenco aberto por posicao ---------- */

const SB_GRUPO_ROT = { goleiro: 'Goleiro', defesa: 'Defesa', meio: 'Meio-campo', ataque: 'Ataque' };

/* Media por clube-temporada de [usados, n300, n1000] em cada setor, para uma faixa da tabela. */
function sbUsoSetor(faixaAlvo) {
  const alvo = new Set(sbComp().filter(x => x.faixa === faixaAlvo).map(x => x.ano + '|' + x.clube));
  const soma = {}, n = alvo.size || 1;
  SB_GRUPOS.forEach(g => { soma[g] = { usados: 0, n300: 0, n1000: 0 }; });
  SB_USO_POR_CLUBE.forEach(c => {
    if (!alvo.has(c.ano + '|' + c.clube)) return;
    SB_GRUPOS.forEach(g => {
      soma[g].usados += c.g[g].usados; soma[g].n300 += c.g[g].n300; soma[g].n1000 += c.g[g].n1000;
    });
  });
  SB_GRUPOS.forEach(g => { soma[g].usados /= n; soma[g].n300 /= n; soma[g].n1000 /= n; });
  return soma;
}

function sbBlocoUsoSetor() {
  const s = sbUsoSetor('sobe'), c = sbUsoSetor('cai');
  const maxU = Math.max(...SB_GRUPOS.map(g => Math.max(s[g].usados, c[g].usados)));
  const X = 150, ESC = 300 / maxU, PASSO = 84;

  /* Uma barra por faixa da tabela, com as tres camadas de minutos. A camada de cima leva a
     cor da faixa (azul sobe, laranja cai); as duas de baixo usam a rampa neutra, porque o
     que se quer comparar ali e o TAMANHO da cauda, nao de quem ela e. */
  const barra = (rot, d, y, cor) => {
    const w1 = d.n1000 * ESC, w2 = (d.n300 - d.n1000) * ESC, w3 = (d.usados - d.n300) * ESC;
    const peca = (xx, w, f) => w <= 0.5 ? '' :
      '<rect x="' + xx.toFixed(1) + '" y="' + y + '" width="' + Math.max(1, w - 1.5).toFixed(1) +
      '" height="15" rx="3" fill="' + f + '"/>';
    const num = (xx, w, v) => w < 20 ? '' :
      '<text x="' + (xx + w / 2).toFixed(1) + '" y="' + (y + 12) + '" text-anchor="middle" ' +
      'class="sbx-emp t1">' + sbN1(v) + '</text>';
    return '<text x="' + (X - 8) + '" y="' + (y + 12) + '" text-anchor="end" class="sbx-rot forte">' +
        rot + '</text>' +
      peca(X, w1, cor) + num(X, w1, d.n1000) +
      peca(X + w1, w2, 'var(--sb-i3)') + num(X + w1, w2, d.n300 - d.n1000) +
      peca(X + w1 + w2, w3, 'var(--sb-i1)') + num(X + w1 + w2, w3, d.usados - d.n300) +
      '<text x="' + (X + w1 + w2 + w3 + 9).toFixed(1) + '" y="' + (y + 12) + '" class="sbx-num">' +
        sbN1(d.usados) + ' usados</text>';
  };
  const svg = SB_GRUPOS.map((g, i) => {
    const y = i * PASSO;
    const dif = c[g].usados - s[g].usados;
    return '<text x="0" y="' + (y + 11) + '" class="sbx-tit">' + SB_GRUPO_ROT[g].toUpperCase() + '</text>' +
      '<text x="' + (X + 330) + '" y="' + (y + 11) + '" class="sbx-pq">quem cai usa ' +
        (dif >= 0 ? '+' : '−') + sbN1(Math.abs(dif)) + '</text>' +
      barra('sobe', s[g], y + 18, 'var(--sb-sobe)') +
      barra('cai', c[g], y + 44, 'var(--sb-cai)');
  }).join('');

  return '<div class="sb-bloco">' +
    '<span class="sb-rot">O mesmo, aberto por posição · média por clube-temporada</span>' +
    '<div class="sb-leg"><span><i class="q" style="background:var(--sb-sobe)"></i>time de verdade — passou de 1000 min</span>' +
    '<span><i class="q" style="background:var(--sb-i3)"></i>rodízio — 300 a 1000 min</span>' +
    '<span><i class="q" style="background:var(--sb-i1)"></i>passou pelo elenco — menos de 300</span></div>' +
    '<div class="sb-tela"><svg viewBox="0 0 620 ' + (SB_GRUPOS.length * PASSO) + '" class="sb-svg">' +
      svg + '</svg></div>' +
    '<p class="sb-nota"><b>A primeira camada é idêntica nos quatro setores.</b> Quem sobe e quem cai ' +
    'colocam praticamente os mesmos ' + sbN1(s.defesa.n1000) + ' defensores, ' + sbN1(s.meio.n1000) +
    ' meias e ' + sbN1(s.ataque.n1000) + ' atacantes acima de 1000 minutos. Não existe um setor em que ' +
    'quem sobe tenha mais gente jogando de verdade — existe setor em que quem cai <b>procurou mais</b>.</p>' +
    '<p class="sb-nota"><b>E procurou mais no ataque e na defesa.</b> Quem cai usa <b>' +
    sbN1(c.ataque.usados - s.ataque.usados) + '</b> atacantes a mais e <b>' +
    sbN1(c.defesa.usados - s.defesa.usados) + '</b> defensores a mais por temporada; no meio a diferença ' +
    'cai para ' + sbN1(c.meio.usados - s.meio.usados) + '. Esta aba já disse que o ataque casava com o ' +
    'dinheiro — que quem cai <b>concentra o orçamento no ataque</b>. <b>Não casa</b>: aquele número vinha ' +
    'do valor por setor errado, corrigido em 12/09/2026, e hoje a fatia do ataque é ' +
    sbN1(sbPorFaixa('shAtq').cai) + '% para quem cai contra ' + sbN1(sbPorFaixa('shAtq').sobe) +
    '% para quem sobe — dentro do ruído. O que sobrou é o que está nesta barra: quem cai não gasta mais ' +
    'no ataque, <b>troca mais de atacante</b>.</p>' +
    '<p class="sb-nota"><b>O goleiro é o sinal mais cru.</b> Quem sobe usa ' + sbN1(s.goleiro.usados) +
    ' goleiros na temporada; quem cai, ' + sbN1(c.goleiro.usados) + ' — quase um goleiro inteiro a mais. ' +
    'Numa posição em que o normal é usar dois, isso é muita coisa, e é o tipo de troca que quase sempre ' +
    'vem depois de uma sequência ruim, não antes. Acima de 1000 minutos os dois grupos têm o mesmo ' +
    sbN1(s.goleiro.n1000) + ': há um titular em todo lugar; o que muda é quantos passaram por ele.</p>' +
    '</div>';
}

/* A mesma abertura, mas da temporada escolhida, clube a clube. Serve para achar o setor em
   que um clube especifico esta rodando demais — inclusive o ano em curso. */
function sbTabelaUsoSetor() {
  const L = sbLigado().filter(x => x.ano === sbAno).sort((a, b) => a.pos - b.pos);
  if (!L.length) return '';
  const por = {};
  SB_USO_POR_CLUBE.forEach(c => { if (c.ano === sbAno) por[c.clube] = c.g; });
  const linhas = L.map(x => {
    const g = por[x.clube];
    if (!g) return '';
    return '<tr><td>' + x.pos + '. ' + esc(x.clube) + '</td>' +
      SB_GRUPOS.map(k => '<td>' + g[k].usados + '</td>').join('') +
      '<td class="s">' + x.usados + '</td></tr>';
  }).join('');
  return '<div class="sb-rolo"><table class="sb-tab"><thead><tr><th>' + sbAno + '</th>' +
    SB_GRUPOS.map(k => '<th>' + SB_GRUPO_ROT[k] + '</th>').join('') + '<th>Total</th></tr></thead>' +
    '<tbody>' + linhas + '</tbody></table></div>';
}

/* Casa e fora. O numero que interessa nao e a correlacao (as duas sao altas) NEM a razao
   (fora ela infla, porque quem cai quase nao pontua fora): e a DIFERENCA em pontos. */
function sbBlocoMando() {
  const casa = sbPorFaixa('ptsCasa'), fora = sbPorFaixa('ptsFora');
  const dep = f => casa[f] / (casa[f] + fora[f]) * 100;
  /* Numa temporada completa sao 19 jogos de cada mando. */
  const porJogo = m => (m.sobe - m.cai) / 19;
  /* Em quantas das temporadas completas a vantagem de mandante foi a maior das duas. */
  const maisCasa = SB_COMPLETAS.filter(ano => {
    const g = sbComp().filter(x => x.ano === ano);
    const md = (f, k) => sbMedia(g.filter(x => x.faixa === f).map(x => x[k]));
    return md('sobe', 'ptsCasa') - md('cai', 'ptsCasa') > md('sobe', 'ptsFora') - md('cai', 'ptsFora');
  }).length;
  const ESQ = 210, ESC = 6.6;
  const par = (rot, m, y) =>
    '<text x="0" y="' + (y + 12) + '" class="sbx-rot forte">' + rot + '</text>' +
    sbBarra('', m.sobe * ESC, sbN1(m.sobe), 'var(--sb-sobe)', y, ESQ) +
    sbBarra('', m.meio * ESC, sbN1(m.meio), 'var(--sb-neutro)', y + 19, ESQ) +
    sbBarra('', m.cai * ESC, sbN1(m.cai), 'var(--sb-cai)', y + 38, ESQ);
  return '<div class="sb-bloco">' +
    '<span class="sb-rot">Casa e fora · a distância se abre nos dois mandos</span>' +
    '<div class="sb-tela"><svg viewBox="0 0 620 132" class="sb-svg">' +
      par('Pontos em casa · 19 jogos', casa, 8) + par('Pontos fora · 19 jogos', fora, 74) +
    '</svg></div>' +
    '<p class="sb-nota"><b>A vantagem de quem sobe não é maior fora de casa.</b> São <b>' +
    sbN2(porJogo(casa)) + '</b> ponto por jogo a mais que quem cai como mandante e <b>' +
    sbN2(porJogo(fora)) + '</b> como visitante, o que dá ' + sbN1(casa.sobe - casa.cai) + ' pontos de ' +
    'vantagem em casa na temporada contra ' + sbN1(fora.sobe - fora.cai) + ' fora. Em ' + maisCasa +
    ' das ' + SB_COMPLETAS.length + ' temporadas completas o mando foi o lado mais largo, e o posto de ' +
    'pontos em casa acompanha a posição final a ' + sbN2(sbRho('ptsCasa')) + ' contra ' +
    sbN2(sbRho('ptsFora')) + ' do de pontos fora.</p>' +
    '<p class="sb-nota"><b>A razão dizia o contrário porque a razão estava inflada.</b> Quem sobe faz ' +
    sbN1(fora.sobe / fora.cai) + '× os pontos de quem cai fora de casa contra ' +
    sbN1(casa.sobe / casa.cai) + '× em casa — mas quem cai tira ' + sbN2(fora.cai / 19) + ' ponto por ' +
    'jogo fora, e qualquer diferença sobre uma base dessas vira múltiplo grande. O acesso se decide na ' +
    'tabela, e a tabela soma pontos, não múltiplos.</p>' +
    '<p class="sb-nota"><b>O que fora de casa mostra é dependência.</b> Quem cai tira <b>' +
    sbN1(dep('cai')) + '%</b> do que pontua do próprio mando, contra ' + sbN1(dep('sobe')) +
    '% de quem sobe. Não é que o acesso se decida fora; é que <b>quem cai só existe em casa</b>.</p>' +
    '<p class="sb-nota">Ressalva: ' + sbN2(porJogo(casa)) + ' contra ' + sbN2(porJogo(fora)) + ' ponto ' +
    'por jogo é pouca diferença para 16 clubes de cada lado em quatro temporadas — em ' +
    (SB_COMPLETAS.length - maisCasa) + ' das ' + SB_COMPLETAS.length + ' o lado mais largo foi o de ' +
    'visitante. O que o dado sustenta é que a distância se abre nos <b>dois</b> mandos; não sustenta ' +
    'que ela se abra mais fora.</p>' +
    '</div>';
}

function sbResumo() {
  const direto = [], playoff = [], setimo = [], sobem = [], quase = [], todos = [];
  SB_COMPLETAS.forEach(ano => {
    const t = sbAnoDados(ano);
    direto.push(t[1].pts);      /* 2º: sobe direto na regra nova */
    playoff.push(t[5].pts);     /* 6º: último a entrar no playoff */
    setimo.push(t[6].pts);      /* 7º: primeiro de fora */
    sobem.push(...t.slice(0, 4)); quase.push(...t.slice(4, 8)); todos.push(...t);
  });
  const perfil = g => ({
    pts: sbMedia(g.map(x => x.pts)), v: sbMedia(g.map(x => x.v)), e: sbMedia(g.map(x => x.e)),
    d: sbMedia(g.map(x => x.d)), gp: sbMedia(g.map(x => x.gp)), gc: sbMedia(g.map(x => x.gc)),
    sg: sbMedia(g.map(x => x.sg)),
  });
  /* Empates. O corte das pontas é POR VALOR, não por índice: pega o 20º de cada lado e leva
     junto todo mundo que empatou o mesmo tanto que ele. Um slice(-20) caia em cima de um
     empate — 23 clube-temporada têm 13 empates ou mais — e descartava três deles só pela
     ordem do array, um dos quais tinha SUBIDO. O grupo mudava de tamanho conforme a ordem
     do array, não conforme o dado.

     A tese mudou junto. Empates não são monotônicos com a posição (veja empateFaixa: o Z4
     empata menos que o meio da tabela), então contrastar as duas pontas fabrica uma relação
     que o dado não tem. O que o dado tem é o regulamento: na Série B o primeiro critério de
     desempate é o número de vitórias, e por isso empatar custa mais do que a coluna de
     pontos sugere. É o que `desempate` mede, abaixo. */
  const porEmpate = todos.slice().sort((a, b) => a.e - b.e);
  const corteBaixo = porEmpate[19].e, corteAlto = porEmpate[porEmpate.length - 20].e;
  const menos = todos.filter(x => x.e <= corteBaixo), mais = todos.filter(x => x.e >= corteAlto);
  const grupo = g => ({
    e: sbMedia(g.map(x => x.e)), pts: sbMedia(g.map(x => x.pts)),
    pos: sbMedia(g.map(x => x.pos)), subiram: g.filter(x => x.pos <= 4).length, n: g.length,
  });
  const mediaE = f => sbMedia(todos.filter(f).map(x => x.e));
  const empateFaixa = {
    sobe: mediaE(x => x.pos <= 4), quase: mediaE(x => x.pos >= 5 && x.pos <= 8),
    meio: mediaE(x => x.pos >= 9 && x.pos <= 16), cai: mediaE(x => x.pos >= 17),
  };
  /* O desempate por vitórias, medido: quantos clube-temporada terminaram empatados em pontos
     com um rival do mesmo ano, em quantos desses pares as vitórias eram diferentes, em
     quantos ficou à frente quem venceu mais — e quais caíram em cima de uma linha de acesso
     (o 4º, que valia nas temporadas medidas; o 6º, que só vira corte sob a regra nova). */
  const desempate = { clubes: 0, pares: 0, porVit: 0, acertos: 0, linha: [] };
  SB_COMPLETAS.forEach(ano => {
    const porPts = {};
    sbAnoDados(ano).forEach(x => { (porPts[x.pts] = porPts[x.pts] || []).push(x); });
    Object.keys(porPts).forEach(p => {
      const g = porPts[p].slice().sort((a, b) => a.pos - b.pos);
      if (g.length < 2) return;
      desempate.clubes += g.length;
      g.forEach((frente, i) => g.slice(i + 1).forEach(atras => {
        desempate.pares++;
        if (frente.v === atras.v) return;
        desempate.porVit++;
        if (frente.v <= atras.v) return;
        desempate.acertos++;
        const corte = (frente.pos <= 2 && atras.pos > 2) ? 2
                    : (frente.pos <= 4 && atras.pos > 4) ? 4
                    : (frente.pos <= 6 && atras.pos > 6) ? 6 : 0;
        if (corte) desempate.linha.push({ ano, pts: +p, corte, frente, atras });
      }));
    });
  });
  /* Ataque e defesa por POSTO dentro de cada temporada (1 = melhor da liga), porque
     comparar gols brutos entre anos é comparar campeonatos diferentes.

     O posto sai do `sbPostos`, que é o mesmo do resto da aba: EMPATE VIRA MÉDIA. Até
     12/09/2026 eram dois `sort` com `i + 1`, e como o sort do JavaScript é estável a ordem
     de chegada era a ordem da TABELA — quem estava mais bem colocado levava o posto melhor
     do empate de graça, e isso entrava na média como se fosse dado. O Athletico-PR de 2025
     aparecia como 10º em defesa empatado em 43 gols sofridos com o Volta Redonda; os dois
     são 10,5º. Mexe em 56 dos 80 clube-temporada.

     `sbPostos` separa por ano sozinho, e aqui a lista já é de um ano só — as linhas de
     `sbAnoDados` não têm campo `ano`, então caem todas no mesmo balde, que é o balde certo. */
  const postos = [];
  SB_COMPLETAS.forEach(ano => {
    const t = sbAnoDados(ano);
    const pgp = sbPostos(t, 'gp'), pgc = sbPostos(t, 'gc', true);
    const temEmpate = (campo, x) => t.some(y => y !== x && y[campo] === x[campo]);
    t.forEach(x => postos.push({ ano, pos: x.pos, clube: x.clube, ra: pgp.get(x), rd: pgc.get(x),
      gp: x.gp, gc: x.gc, emp: temEmpate('gp', x) || temEmpate('gc', x) }));
  });
  const faixa = f => postos.filter(f);
  const psobe = faixa(x => x.pos <= 4), pmeio = faixa(x => x.pos >= 5 && x.pos <= 16),
        pcai = faixa(x => x.pos >= 17);
  const conta = (chave, teste) => SB_COMPLETAS.filter(ano => {
    const t = sbAnoDados(ano);
    const alvo = chave === 'atq+' ? t.reduce((a, b) => b.gp > a.gp ? b : a)
               : chave === 'def+' ? t.reduce((a, b) => b.gc < a.gc ? b : a)
               : chave === 'atq-' ? t.reduce((a, b) => b.gp < a.gp ? b : a)
               : t.reduce((a, b) => b.gc > a.gc ? b : a);
    return teste(alvo);
  }).length;
  const sobeu = x => x.pos <= 4, caiu = x => x.pos >= 17;

  return {
    postos: {
      anos: SB_COMPLETAS.length, times: Math.round(postos.length / SB_COMPLETAS.length),
      sobe: { ra: sbMedia(psobe.map(x => x.ra)), rd: sbMedia(psobe.map(x => x.rd)), n: psobe.length },
      meio: { ra: sbMedia(pmeio.map(x => x.ra)), rd: sbMedia(pmeio.map(x => x.rd)), n: pmeio.length },
      cai: { ra: sbMedia(pcai.map(x => x.ra)), rd: sbMedia(pcai.map(x => x.rd)), n: pcai.length },
      melhorAtqSubiu: conta('atq+', sobeu), melhorDefSubiu: conta('def+', sobeu),
      piorAtqCaiu: conta('atq-', caiu), piorDefCaiu: conta('def-', caiu),
      subiuSemAtaque: psobe.filter(x => x.ra > 10), subiuSemDefesa: psobe.filter(x => x.rd > 10),
      caiuComAtaque: pcai.filter(x => x.ra <= 10), caiuComDefesa: pcai.filter(x => x.rd <= 10),
      /* o tamanho do empate, para a ressalva do bloco não ser opinião */
      empatados: postos.filter(x => x.emp).length, sobeEmpatado: psobe.filter(x => x.emp),
    },
    direto, playoff, setimo,
    mDireto: sbMedia(direto), mPlayoff: sbMedia(playoff),
    sobe: perfil(sobem), quase: perfil(quase),
    maxDerrotas: Math.max(...sobem.map(x => x.d)),
    empateMenos: grupo(menos), empateMais: grupo(mais),
    empateCorte: { baixo: corteBaixo, alto: corteAlto }, empateFaixa, desempate, nTodos: todos.length,
  };
}

/* ---------- a regua do proprio estudo ----------

   A Secao 10 fala do metodo, e metodo tem numero: quantos indicadores a aba testa, quantos
   sobrevivem a terem sido testados juntos, e de que tamanho precisa ser uma diferenca de
   porcentagem para nao ser ruido. Nenhum deles pode ser escrito a mao — se amanha entrar um
   indicador novo, a Secao 10 tem de mudar sozinha.

   O QUE ESTA AQUI NAO E ESTATISTICA DECORATIVA. A aba testa 32 indicadores no quadro geral
   e 128 celulas no painel fisico contra o MESMO alvo (a posicao final). Com 128 testes, seis
   passam no corte de 5% mesmo que nada tenha relacao com nada. Sem a correcao, metade do
   painel fisico e sorteio bem apresentado. */

/* Cauda da normal padrao. O navegador nao tem Math.erfc; esta e a aproximacao de Chebyshev
   do Numerical Recipes, com erro relativo abaixo de 1,2e-7 — sobra para separar 0,0003 de
   0,05. */
function sbErfc(x) {
  const z = Math.abs(x), t = 1 / (1 + z / 2);
  const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 +
    t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 +
    t * (-0.82215223 + t * 0.17087277)))))))));
  return x >= 0 ? r : 2 - r;
}
/* p bicaudal de uma correlacao, pela transformacao de Fisher — a MESMA regua que o painel
   fisico ja usa para o seu limiar de 0,22, agora dando o numero em vez do corte. */
function sbPval(r, n) {
  if (!isFinite(r)) return 1;
  if (Math.abs(r) >= 1) return 0;
  return sbErfc(Math.abs(Math.atanh(r)) * Math.sqrt(n - 3) / Math.SQRT2);
}
/* Benjamini-Hochberg a 5% sobre uma lista de {rot, r}.

   BH e nao Bonferroni por dois motivos. Ele controla a PROPORCAO de falsos achados entre os
   que passam, que e a pergunta que se faz aqui ("quantos destes eu posso levar para a
   reuniao?"), e nao a chance de errar uma vez em 128. E Bonferroni, nestes dados, cai em
   cima de um indicador de fronteira: dependendo de a conta do p usar Fisher ou t de Student,
   o quadro geral fica com 19 ou com 20. Conta que muda de resultado pela terceira casa do
   metodo nao entra numa tela. */
function sbBH(itens, n, q) {
  const a = q || 0.05;
  const l = itens.filter(x => isFinite(x.r))
    .map(x => ({ rot: x.rot, r: x.r, p: sbPval(x.r, n) })).sort((x, y) => x.p - y.p);
  let k = 0;
  l.forEach((x, i) => { if (x.p <= (i + 1) / l.length * a) k = i + 1; });
  return { m: l.length, sozinhos: l.filter(x => x.p < a).length, passam: k, lista: l.slice(0, k) };
}
function sbTesteQuadro() {
  return sbBH(SB_INDICADORES.map(l => ({ rot: l[0], r: sbRho(l[1], !!l[2]) })), sbComp().length);
}
function sbTesteFisico() {
  const itens = [];
  SB_FIS_POS.forEach(p => sbFisIndicadores().forEach(i =>
    itens.push({ rot: i[1] + ' (' + p[1].toLowerCase() + ')', r: sbRho(p[0] + '_' + i[0]) })));
  return sbBH(itens, sbComp().length);
}

/* Os indicadores da aba que sao PORCENTAGEM, que e onde a leitura escorrega: "3% a mais"
   parece pouco em qualquer linha, e nao e a mesma coisa em todas. */
const SB_PCT = [
  ['posse de bola', 'posse'], ['acerto de passe', 'passePct'], ['acerto de cruzamento', 'cruzPct'],
  ['aproveitamento contra o G6', 'aprovG6'], ['aproveitamento contra o miolo', 'aprovMeio'],
  ['aproveitamento contra os seis últimos', 'aprovZ6'], ['jogos na formação principal', 'formPct'],
  ['gols do artilheiro', 'pctArtilheiro'], ['gols dos três primeiros', 'pctTop3'],
  ['defesas do goleiro', 'gkDefesas'], ['elenco que ficou do ano anterior', 'pctFicou'],
  ['minutos nos 11 de sempre', 'share11'], ['fatia do orçamento na defesa', 'shDef'],
  ['fatia do orçamento no ataque', 'shAtq'], ['fatia do orçamento no meio', 'shMeio'],
  ['cobrança que vira remate', 'bpConv'], ['gols de bola parada', 'bpPct'],
  ['minutos de estrangeiros', 'minEstr'],
  ['acertar o alvo no chute', 'remBal'], ['ganhar duelo aéreo', 'aereos'],
];
/* Margem de 95% da diferenca sobe x cai, em pontos percentuais, por Welch — que e o certo
   quando as duas faixas tem dispersoes diferentes, e tem. O t NAO pode ser fixo em 2,04:
   `pctFicou` so existe em 6 clubes que subiram e 8 que cairam (44 dos 100 clube-temporada
   nao estavam na Serie B no ano anterior), ali o df de Welch e 8 e o t e 2,31. Com 2,04 a
   margem sai um ponto menor e a linha passa por achado sem ser. */
function sbT95(df) {
  const T = [[1, 12.71], [2, 4.30], [3, 3.18], [4, 2.78], [5, 2.57], [6, 2.45], [7, 2.36], [8, 2.31],
             [9, 2.26], [10, 2.23], [12, 2.18], [14, 2.14], [16, 2.12], [18, 2.10], [20, 2.09],
             [25, 2.06], [30, 2.04], [40, 2.02], [60, 2.00]];
  for (let i = 0; i < T.length; i++) if (df <= T[i][0]) return T[i][1];
  return 1.96;
}
function sbMargem(campo) {
  const gr = { sobe: [], meio: [], cai: [] };
  sbComp().forEach(x => {
    const v = x[campo];
    if (v !== null && v !== undefined && !isNaN(v)) gr[x.faixa].push(v);
  });
  if (gr.sobe.length < 3 || gr.cai.length < 3) return NaN;
  const va = a => { const m = sbMedia(a); return a.reduce((s, x) => s + (x - m) * (x - m), 0) / (a.length - 1); };
  const a = va(gr.sobe) / gr.sobe.length, b = va(gr.cai) / gr.cai.length;
  const df = (a + b) * (a + b) / (a * a / (gr.sobe.length - 1) + b * b / (gr.cai.length - 1));
  return sbT95(df) * Math.sqrt(a + b);
}
function sbDif(campo) { const f = sbPorFaixaVal(campo); return f.sobe - f.cai; }
function sbRegua() {
  const l = SB_PCT.map(p => ({ rot: p[0], campo: p[1], m: sbMargem(p[1]) }))
    .filter(x => isFinite(x.m)).sort((a, b) => a.m - b.m);
  const meio = l.length % 2 ? l[(l.length - 1) / 2].m : (l[l.length / 2 - 1].m + l[l.length / 2].m) / 2;
  /* onde a regua velha ("dois ou tres pontos percentuais e ruido") errava, nos dois sentidos */
  let falso = 0, perdido = 0;
  l.forEach(x => {
    const d = Math.abs(sbDif(x.campo));
    if (!isFinite(d)) return;
    if (d > 3 && d < x.m) falso++;
    if (d <= 3 && d > x.m) perdido++;
  });
  return { n: l.length, menor: l[0], maior: l[l.length - 1], mediana: meio, falso, perdido };
}

/* Quanto o xG do Wyscout supera o gol que a Serie B fez de verdade, nas temporadas
   completas. E o numero que autoriza ler a ORDEM do xG e proibe ler o NIVEL. */
function sbXgInflacao() {
  const v = SB_COMPLETAS.map(ano => {
    let g = 0, x = 0;
    sbComp().filter(c => c.ano === ano).forEach(c => { g += c.gp; x += c.xg * c.j; });
    return (x / g - 1) * 100;
  });
  return { min: Math.min.apply(null, v), max: Math.max.apply(null, v) };
}
/* Gols por jogo por temporada — a razao de tudo virar posto DENTRO do ano. */
function sbGolsAno() {
  const v = SB_COMPLETAS.map(a => sbMedia(sbAnoDados(a).map(x => x.gp / x.j)));
  return { min: Math.min.apply(null, v), max: Math.max.apply(null, v) };
}
/* Os anos que ainda nao fecharam. Sai da propria SB_TABELAS, entao quando 2026 acabar esta
   frase some sozinha. */
function sbEmCurso() {
  return Object.keys(SB_TABELAS).map(Number).filter(a => SB_COMPLETAS.indexOf(a) < 0)
    .map(a => ({ ano: a, j: sbAnoDados(a)[0].j }));
}

/* ---------- o veredito da base de lesoes ----------

   Esta e a unica base que entra no sb_clubes.js para ser RECUSADA. Os campos `les*` nao
   entram em nenhuma media, correlacao ou quadro da aba — fora deste veredito e do
   sbLesaoQuadro logo abaixo, so na ressalva de cobertura da §5. Existem para que a recusa
   seja CONFERIDA na tela, em vez de ser uma frase de autoridade escrita a mao — que e o
   que ela era ate 12/09/2026, com um "0,34" que nem sequer estava na regua da aba (era
   Spearman global, e nao posto dentro do ano; na regua daqui da 0,31).

   O que esta medido aqui NAO e lesao, e COBERTURA. `lesCob` e a fatia do plantel que tem
   ficha de lesao no Transfermarkt; `lesDias` soma os dias de desfalque que caem na janela
   de 01/04 a 30/11 do proprio ano; `lesPorFicha` sao esses dias divididos so pelos atletas
   que TEM ficha. Quem nao tem ficha entra como zero, e zero ali nao quer dizer que o
   atleta jogou o ano inteiro.

   ATENCAO AO NOME DOS CAMPOS: este bloco nasceu com `lesCobPct` e `lesPorCob` proprios,
   mas o item da coorte de cobertura constante ja derivava as MESMAS duas contas com os
   nomes `lesCob` (fatia em %) e `lesPorFicha` (dias por atleta com ficha), e a linha dele
   roda antes. Ficou valendo o par dele, e este bloco le esses dois — uma conta so, um nome
   so. Os `lesCobPct`/`lesPorCob` que sobraram no sbLigado estao calculados sobre a fatia ja
   convertida em % e por isso NAO servem; ninguem deve passar a usa-los (veja a ressalva da
   §5, que ainda os cita e precisa do mesmo conserto).

   As duas contas que o resto da aba nao sabe fazer — intervalo de confianca de Fisher e
   correlacao parcial — ficam LOCAIS de proposito. Sao quatro linhas, e um `sbIC` global
   seria o mesmo convite a colisao que o `sbBH` de 11/09, que imprimiu "[object Object]"
   na tela porque dois agentes criaram o nome no mesmo dia. */
function sbBlocoLesoes() {
  const L = sbComp(), N = L.length;
  const posto = (campo, menor) => { const p = sbPostos(L, campo, !!menor); return L.map(x => p.get(x)); };
  const yPos = posto('pos', 1), pVal = posto('valor');
  const rDias = sbCorr(posto('lesDias'), yPos);
  const rCob = sbCorr(posto('lesCob'), yPos);
  const rPorCob = sbCorr(posto('lesPorFicha'), yPos);
  const rCobVal = sbCorr(posto('lesCob'), pVal);
  /* IC de 95% pela transformacao de Fisher. `k` e quantas variaveis foram descontadas: a
     parcial gasta um grau de liberdade a mais que a correlacao simples. */
  const ic = (r, k) => { const z = Math.atanh(r), s = 1.96 / Math.sqrt(N - 3 - (k || 0));
    return sbN2s(Math.tanh(z - s)) + ' a ' + sbN2s(Math.tanh(z + s)); };
  const parcial = (a, b, c) => { const ab = sbCorr(a, b), ac = sbCorr(a, c), bc = sbCorr(b, c);
    return (ab - ac * bc) / Math.sqrt((1 - ac * ac) * (1 - bc * bc)); };
  const parCob = parcial(posto('lesCob'), yPos, pVal);
  const parDias = parcial(posto('lesDias'), yPos, pVal);
  const LIM = Math.tanh(1.96 / Math.sqrt(N - 3));
  const F = sbPorFaixa('lesDias');
  const zeros = L.filter(x => x.lesDias === 0), zTodos = sbLigado().filter(x => x.lesDias === 0);
  const zSobe = zeros.filter(x => x.faixa === 'sobe')
    .sort((a, b) => a.ano - b.ano).map(x => esc(x.clube) + ' ' + x.ano + ' (' + x.pos + 'º)');
  const totDias = L.reduce((a, x) => a + x.lesDias, 0);
  const rep = L.reduce((a, x) => a + x.lesRep, 0);
  const repDias = L.reduce((a, x) => a + x.lesRepDias, 0);

  /* --- a dispersao: cada ponto e um clube-temporada, o eixo x e o posto de VALOR dentro
     do ano (euro bruto de 2022 e de 2025 nao sao a mesma moeda) e as quatro barras cinzas
     sao a cobertura media dos cinco mais caros, dos cinco seguintes, e assim por diante. */
  const pv = sbPostos(L, 'valor');
  const medQ = n => sbMedia(L.filter(x => Math.ceil(pv.get(x) / 5) === n).map(x => x.lesCob));
  const ESQ = 46, DIR = 596, TOPO = 18, BASE = 142;
  const YMAX = Math.ceil((Math.max.apply(null, L.map(x => x.lesCob)) + 5) / 10) * 10;
  const px = p => ESQ + (p - 1) / 19 * (DIR - ESQ);
  const py = v => BASE - v / YMAX * (BASE - TOPO);
  const grade = [];
  for (let v = 0; v <= YMAX; v += 20) grade.push(v);
  const svgGrade = grade.map(v =>
    '<line x1="' + ESQ + '" y1="' + py(v).toFixed(1) + '" x2="' + DIR + '" y2="' + py(v).toFixed(1) +
      '" class="sbx-fio"/>' +
    '<text x="' + (ESQ - 6) + '" y="' + (py(v) + 3.5).toFixed(1) + '" text-anchor="end" class="sbx-pq">' +
      v + '%</text>').join('');
  const svgQ = [1, 2, 3, 4].map(n =>
    '<line x1="' + px(n * 5 - 4).toFixed(1) + '" y1="' + py(medQ(n)).toFixed(1) + '" x2="' +
      px(n * 5).toFixed(1) + '" y2="' + py(medQ(n)).toFixed(1) + '" stroke="var(--tinta3)" ' +
      'stroke-width="2.5" stroke-linecap="round"/>' +
    '<text x="' + px(n * 5 - 2).toFixed(1) + '" y="' + (py(medQ(n)) - 9).toFixed(1) +
      '" text-anchor="middle" class="sbx-num">' + sbN1(medQ(n)) + '%</text>').join('');
  const svgPts = L.map(x =>
    '<circle cx="' + px(pv.get(x)).toFixed(1) + '" cy="' + py(x.lesCob).toFixed(1) +
      '" r="3.4" fill="var(--sb-' + (x.faixa === 'meio' ? 'neutro' : x.faixa) + ')" opacity="0.8"/>').join('');

  return '<div class="sb-bloco sb-falta">' +
    '<h3>A base de lesões: o veredito, com a conta na mesa</h3>' +
    '<p><b>Ela existe, está coletada, e entra aqui só para ser recusada.</b> São 2.724 lesões de 975 ' +
    'atletas raspadas do Transfermarkt, cruzadas com o elenco pelo id do próprio site — 42 clubes de 42 ' +
    'e 100 clube-temporada de 100 casados, e o dia de desfalque contado pela interseção exata da lesão ' +
    'com a janela de 01/04 a 30/11 de cada ano — nas 2.668 que têm as duas datas; as outras 56 entram com ' +
    'zero dia, e isso já é o próprio defeito. Os campos de lesão viajam até o navegador e <b>não ' +
    'entram em nenhuma média, correlação ou quadro da aba</b> — fora deste veredito, só reaparecem na ' +
    'ressalva de cobertura da §5: estão no ar para que a recusa possa ser conferida, em vez ' +
    'de ser uma frase de autoridade. Até 12/09/2026 esta seção descartava a base citando um "0,34" ' +
    'escrito à mão, que nem estava na régua desta aba.</p>' +
    '<p><b>O achado é negativo, e o sinal é a prova.</b> Dias de desfalque andam com a posição final a ' +
    '<b>' + sbN2s(rDias) + '</b> (IC 95% ' + ic(rDias) + ') — e nesta aba <b>correlação positiva quer ' +
    'dizer "mais disto, melhor posição"</b>. Quem subiu perdeu em média <b>' + sbN0(F.sobe) + ' dias</b> ' +
    'de atleta na temporada, o meio ' + sbN0(F.meio) + ' e quem caiu <b>' + sbN0(F.cai) + '</b>. Lido ao ' +
    'pé da letra, o número diz que lesão faz subir.</p>' +
    '<p><b>Não faz: o que está medido é ficha preenchida.</b> A fatia do plantel com histórico de lesão ' +
    'no Transfermarkt anda <b>' + sbN2(rCobVal) + '</b> com o valor do elenco. Nos cinco clubes mais ' +
    'caros de cada temporada, <b>' + sbN1(medQ(1)) + '%</b> do plantel tem ficha; nos cinco mais baratos, ' +
    '<b>' + sbN1(medQ(4)) + '%</b>. O site não registra o desfalque do lateral do clube pequeno com a ' +
    'diligência com que registra o do zagueiro do clube grande — e clube grande termina melhor. Os dias ' +
    'seguem a ficha, e a ficha segue o tamanho do clube.</p>' +
    '<div class="sb-leg"><span><i style="background:var(--sb-sobe)"></i>subiu</span>' +
    '<span><i style="background:var(--sb-neutro)"></i>meio</span>' +
    '<span><i style="background:var(--sb-cai)"></i>caiu</span>' +
    '<span><i class="q" style="background:var(--tinta3)"></i>média de cada quarto do ano em valor</span></div>' +
    '<div class="sb-tela"><svg viewBox="0 0 620 176" class="sb-svg">' +
      '<text x="0" y="10" class="sbx-pq">FATIA DO PLANTEL COM FICHA DE LESÃO NO TRANSFERMARKT · ' +
        N + ' CLUBE-TEMPORADA COMPLETOS</text>' +
      svgGrade + svgQ + svgPts +
      '<text x="' + ESQ + '" y="' + (BASE + 16) + '" class="sbx-pq">1º EM VALOR DE ELENCO NO ANO</text>' +
      '<text x="' + DIR + '" y="' + (BASE + 16) + '" text-anchor="end" class="sbx-pq">20º</text>' +
      '<text x="' + ((ESQ + DIR) / 2) + '" y="' + (BASE + 30) + '" text-anchor="middle" class="sbx-pq">' +
        'COBERTURA × DINHEIRO: ' + sbN2(rCobVal) + ' EM POSTO DENTRO DO ANO</text>' +
    '</svg></div>' +
    '<p><b>E ' + zeros.length + ' dos ' + N + ' clube-temporada completos aparecem com ZERO dia de ' +
    'desfalque no ano inteiro</b> — ' + zTodos.length + ' nos 100, contando 2026, que ainda está em ' +
    'curso —, o que não acontece no futebol. E ' + zSobe.length + ' dos ' + zeros.length + ' subiram: ' + zSobe.join(' e ') +
    '. Não é elenco de ferro; é elenco sem ficha.</p>' +
    '</div>' +

    '<div class="sb-bloco sb-falta">' +
    '<h3>Três correções, e nenhuma salva a base</h3>' +
    '<p><b>1. Descontar o dinheiro não limpa o viés — e isso é pior, não melhor.</b> A cobertura anda ' +
    '<b>' + sbN2s(rCob) + '</b> com a posição final; descontado o valor do elenco, a parcial ainda é <b>' +
    sbN2s(parCob) + '</b> (IC ' + ic(parCob, 1) + '), que não encosta no zero. Chamar isso de "artefato ' +
    'do dinheiro" é diagnóstico curto demais: o que a ficha preenchida acompanha é o <b>tamanho do ' +
    'clube</b> — quanta imprensa, quantos olhos editando aquela página —, e o valor do elenco é só uma ' +
    'das medidas disso. Nesta base o viés é <b>inseparável do porte do clube</b>, e não há controle que ' +
    'separe os dois com o dado que existe aqui.</p>' +
    '<p><b>2. Normalizar pela cobertura não revela nada por baixo.</b> Dias por atleta que TEM ficha anda ' +
    '<b>' + sbN2s(rPorCob) + '</b> com a posição, e o intervalo é ' + ic(rPorCob) + ' — cruza o zero. A ' +
    'leitura honesta aqui não é "o viés persiste", é <b>a base não vê nada</b>: com ' + N + ' ' +
    'clube-temporada, relação menor que ' + sbN2(LIM) + ' é indistinguível de acaso, e esta é.</p>' +
    '<p><b>3. O controle positivo é o que fecha a questão.</b> Onde o dado de lesão é auditado, essa ' +
    'conta existe e dá forte: na Premier League, a carga de lesão anda <b>−0,46</b> com o resíduo de ' +
    'posição sobre o valor do elenco — descontado o dinheiro, quem se machuca mais termina pior (Eliakim ' +
    'et al., 2020; número de fora desta base). É a conta mais próxima que o dado daqui permite repetir, e ela ' +
    'dá <b>' + sbN2s(parDias) + '</b> (IC ' + ic(parDias, 1) + '): <b>sinal trocado, e o zero dentro do ' +
    'intervalo</b>. Base que não recupera um efeito conhecido e grande não está pronta para medir um ' +
    'desconhecido.</p>' +
    '<p><b>Por baixo de tudo isso há um defeito de construção:</b> quem trocou de clube no meio do ano ' +
    'entra inteiro nos dois. São <b>' + rep + ' lançamentos</b> de atleta em clube-temporada repetidos ' +
    'entre clubes do mesmo ano, e <b>' + sbN0(repDias) + ' dias</b> de desfalque contados duas vezes — ' +
    sbN1(repDias / totDias * 100) + '% dos ' + sbN0(totDias) + ' dias da amostra. É pouco para explicar ' +
    'o sinal e o bastante para proibir qualquer conta no nível do atleta.</p>' +
    '<p><b>A ressalva que fica, e que vale mais do que todos os números acima: nada aqui diz quanto uma ' +
    'lesão custa a um clube da Série B.</b> Diz que <b>esta</b> base não consegue dizer, porque o que ela ' +
    'mede é quem tem ficha preenchida. E para dar escala ao ' + sbN2(rCob) + ' da cobertura com a tabela: ' +
    'ele não é "o indicador mais forte da aba" — pontos em casa anda ' + sbN2(sbRho('ptsCasa')) + '. ' +
    'Enquanto a fonte for essa, a base fica fora de toda média, correlação e quadro da aba; o que existe ' +
    'dela na tela é este veredito e o aviso da §5.</p>' +
    '</div>';
}

/* ---------- a Secao 10: o metodo, e onde ele pode estar errado ----------

   Esta secao existe para ser lida por quem vai DISCORDAR da aba. Por isso ela vem inteira
   derivada: quantos indicadores a aba testa, quantos sobrevivem, de que tamanho e a margem
   de uma diferenca de porcentagem. Os numeros escritos a mao aqui sao dois, e os dois sobre
   o que NAO esta no sb_clubes.js: a contagem da fonte (quantas lesoes, quantos atletas, a
   foto do Wyscout), conferida do lado de Python — a mesma licenca que o bloco do fisico ja
   usa para os 98,2% da ponte —, e o -0,46 da Premier League, que e o controle positivo do
   veredito das lesoes e vem de literatura, nao daqui. Desde 12/09/2026 a base de lesoes
   VIAJA ate o navegador, agregada por clube-temporada, justamente para que a recusa dela
   seja calculada e nao afirmada: veja sbBlocoLesoes, logo acima, e sbLesaoQuadro, logo
   abaixo. */

/* O veredito da base de lesoes, em numero.

   Tres tentativas anteriores de usar a base falharam pelo mesmo motivo: o que ela mede nao
   e lesao, e ficha preenchida no Transfermarkt. A QUARTA — e a que fecha a porta — e a
   COORTE DE COBERTURA CONSTANTE: comparar dias de desfalque so entre os atletas que tem ao
   menos um registro no site, em posto dentro do ano. Isso tira da conta o clube que
   simplesmente tem mais fichas. O que sobra continua no sinal errado (quem sobe se machuca
   MAIS) e continua dentro do ruido, e e esse par que autoriza deixar a base de fora sem
   dizer "lesao nao importa".

   Os dois campos que viajam para ca sao `lesDias` (dias de desfalque somados no plantel,
   na janela de abril a novembro) e `lesFicha` (quantos atletas do plantel tem ficha). Tudo
   o mais e calculado aqui — inclusive quantas linhas do quadro geral ficam acima da
   cobertura de ficha, que e comparacao e nao pode ser escrita a mao. */
function sbLesaoQuadro() {
  const N = sbComp().length, R = sbRho('lesPorFicha');
  const Z = Math.atanh(R), S = 1.96 / Math.sqrt(N - 3);
  return {
    zero: sbComp().filter(x => x.lesDias === 0).length,
    cob: sbPorFaixa('lesCob'), coorte: sbPorFaixa('lesPorFicha'),
    rCob: sbRho('lesCob'), rCobVal: sbRhoEntre('lesCob', 0, 'valor', 0),
    acima: SB_INDICADORES.filter(l => sbRho(l[1], !!l[2]) > sbRho('lesCob')).length,
    mQuadro: SB_INDICADORES.length,
    rDias: sbRho('lesDias'), rDiasVal: sbRhoEntre('lesDias', 0, 'valor', 0),
    r: R, p: sbPval(R, N), lo: Math.tanh(Z - S), hi: Math.tanh(Z + S),
  };
}

function sbBlocoMetodo() {
  const F = { sobe: 0, meio: 0, cai: 0 };
  sbComp().forEach(x => { F[x.faixa]++; });
  const N = sbComp().length;
  const GJ = sbGolsAno(), XG = sbXgInflacao(), RG = sbRegua();
  const TQ = sbTesteQuadro(), TF = sbTesteFisico(), LE = sbLesaoQuadro();
  const LIM = Math.tanh(1.96 / Math.sqrt(N - 3));
  const emCurso = sbEmCurso().map(x => x.ano + ' está em ' + x.j + ' das 38 rodadas').join(', ');
  const M_PLAY = Math.round(sbMedia(SB_COMPLETAS.map(a => sbAnoDados(a)[5].pts)));
  const M_DIR = Math.round(sbMedia(SB_COMPLETAS.map(a => sbAnoDados(a)[1].pts)));
  const M_G4 = Math.round(sbMedia(SB_COMPLETAS.map(a => sbAnoDados(a)[3].pts)));

  return '<div class="sb-bloco">' +
    '<span class="sb-rot">O método · o que a aba inteira assume, antes de qualquer ressalva</span>' +
    '<p class="sb-nota"><b>Sobe é 1º ao 4º; cai é 17º ou pior.</b> São as faixas do formato antigo, ' +
    'porque é o único que já produziu temporada terminada: dão <b>' + F.sobe + ' acessos</b>, <b>' +
    F.cai + ' quedas</b> e ' + F.meio + ' clube-temporada no meio. A regra de 2026 é o alvo do ' +
    'planejamento e está no alto desta aba — ela não é o corte do estudo, porque ainda não tem um ano ' +
    'inteiro de dado.</p>' +
    '<p class="sb-nota"><b>Toda relação com a tabela é posto contra posto.</b> O indicador vira posto ' +
    'DENTRO da própria temporada, a posição final vira posto, e o número na tela é o Pearson entre os ' +
    'dois — o que se costuma chamar de correlação de Spearman. Empate vira média, não ordem de chegada. ' +
    'A ordenação é por ano porque uma Série B de ' + sbN2(GJ.min) + ' gol por jogo e outra de ' +
    sbN2(GJ.max) + ' não são o mesmo campeonato: comparar número bruto entre anos mistura o clube com o ' +
    'ano dele.</p>' +
    '<p class="sb-nota"><b>Só temporada completa entra em média e em correlação:</b> 2022 a 2025, <b>' +
    N + ' clube-temporada</b>. ' + emCurso + ', e fica fora de todas elas. Onde o ano em curso aparece — ' +
    'a faixa do acesso, a tabela da temporada, os cartões do topo — está marcado como parcial.</p>' +
    '</div>' +

    '<div class="sb-bloco sb-falta">' +
      '<h3>Perguntar muito à mesma tabela</h3>' +
      '<p>O quadro geral testa <b>' + TQ.m + ' indicadores</b> contra a posição final, e o painel físico ' +
      'por posição testa <b>' + TF.m + '</b> — ' + sbFisIndicadores().length + ' medidas do SkillCorner × ' +
      SB_FIS_POS.length + ' grupos de posição. Testar tanta coisa contra o mesmo alvo fabrica acerto: com ' +
      TF.m + ' testes, cerca de <b>' + Math.round(TF.m * 0.05) + '</b> passariam no corte de 5% ainda que ' +
      'nada tivesse relação com nada. Por isso <b>esta seção</b> passa os dois quadros por ' +
      '<b>Benjamini-Hochberg a 5%</b>, que controla a proporção de falsos achados no conjunto em vez de ' +
      'julgar cada linha como se fosse a única pergunta do dia. A correção mora aqui, não nas tabelas: ' +
      'lá elas continuam mostrando tudo o que foi medido, e é aqui que se lê quanto disso resiste.</p>' +
      '<p><b>A correção separa os dois quadros, e é esse o recado.</b> No quadro geral, ' + TQ.sozinhos +
      ' dos ' + TQ.m + ' indicadores passam sozinhos e <b>' + TQ.passam + ' continuam passando</b> depois ' +
      'da correção — ' + (TQ.passam === TQ.sozinhos ? 'não cai nenhum'
                                                    : 'caem ' + (TQ.sozinhos - TQ.passam)) +
      '. No painel físico, ' +
      TF.sozinhos + ' das ' + TF.m + ' células passam sozinhas e <b>só ' + TF.passam + ' sobrevivem</b>: ' +
      TF.lista.map(x => esc(x.rot) + ', ' + sbN2(x.r)).join('; e ') + '. O limiar de ' + sbN2(LIM) +
      ' que acende as células daquela tabela é o corte de 5% de um teste só e não corrige nada disso. ' +
      '<b>O físico por posição serve para levantar hipótese, não para fechar conclusão.</b></p>' +
    '</div>' +

    '<div class="sb-bloco sb-falta">' +
      '<h3>Quanto é ruído numa diferença de porcentagem</h3>' +
      '<p>Esta seção dizia que "dois ou três pontos percentuais é ruído". A frase errava nos dois ' +
      'sentidos. São ' + F.sobe + ' clubes de cada lado na maioria das linhas — e menos onde a base não ' +
      'cobre o ano anterior —, e a margem de 95% da diferença entre eles sai da ' +
      'dispersão de CADA indicador — que varia dez vezes de um para o outro: <b>±' + sbN1(RG.menor.m) +
      ' ponto percentual</b> em ' + esc(RG.menor.rot) + ', <b>±' + sbN1(RG.maior.m) + '</b> em ' +
      esc(RG.maior.rot) + ', mediana <b>±' + sbN1(RG.mediana) + '</b> nos ' + RG.n + ' indicadores de ' +
      'porcentagem da aba.</p>' +
      '<p>Pela régua velha, <b>' + RG.falso + '</b> diferenças passariam por achado sem serem — são ' +
      'maiores que três pontos e menores que a margem do próprio indicador — e <b>' + RG.perdido +
      '</b> seriam jogadas fora sendo reais: em ' + esc(RG.menor.rot) + ', ' +
      sbN1(Math.abs(sbDif(RG.menor.campo))) + ' ponto percentual já está fora da margem de ' +
      sbN1(RG.menor.m) + '. <b>A régua certa é a de cada indicador.</b> A de bolso, para quem só quer ler ' +
      'a tela sem abrir a conta, é ' + sbN1(RG.mediana) + ' pontos percentuais.</p>' +
    '</div>' +

    '<div class="sb-bloco sb-falta">' +
      '<h3>As quatro ressalvas que mudam o que dá para afirmar</h3>' +
      '<p><b>1. O valor por setor estava errado até 12/09/2026, e a correção derrubou uma ' +
      'conclusão.</b> As cinco linhas de dinheiro por setor — € parados na defesa, no meio e no ' +
      'ataque, e as duas fatias — somavam a coluna "Valor de mercado" do <b>Wyscout</b>, que traz o ' +
      'valor do dia da exportação e não o da temporada: dos 558 atletas que aparecem em duas ' +
      'temporadas ou mais, <b>489 carregam lá o mesmo valor em todas</b>. O retrato de 2026 estava ' +
      'sendo aplicado ao elenco de 2022. Agora as cinco saem do <b>Transfermarkt</b>, que tem valor ' +
      'por temporada (dos 709 atletas com valor em dois anos ou mais, 591 mudam de valor entre eles). ' +
      'O que mudou na tela: "€ parados na DEFESA" caiu de 0,56 para ' + sbN2(sbRho('valDef')) + ' e ' +
      'deixou de ser uma das linhas destacadas do quadro geral; "€ parados no ATAQUE" subiu de 0,29 ' +
      'para ' + sbN2(sbRho('valAtq')) + '; e a conclusão de que <b>quem cai concentra o orçamento no ' +
      'ataque não sobreviveu</b> — a diferença de fatia entre os dois grupos caiu de 13 pontos para ' +
      sbN1(Math.abs(sbPorFaixa('shAtq').sobe - sbPorFaixa('shAtq').cai)) + '. A ressalva que fica é de ' +
      '<b>cobertura</b>: o Transfermarkt publica valor para ' + sbN1(sbCobValor()) + '% dos atletas do ' +
      'plantel, e quem não tem valor entra como zero — o valor de elenco desta aba, total e por setor, ' +
      'é <b>piso</b>, não retrato completo.</p>' +
      '<p><b>2. Não é verdade que aqui só se use a ordem.</b> Esta seção dizia "aqui se usa a ordem, ' +
      'nunca o nível", e "De onde vem a vantagem" desmente: ali a cadeia do gol compara o nível médio ' +
      'de xG de quem sobe com o de quem cai, e o teste de repetição correlaciona <b>gols menos xG</b> em ' +
      'gols inteiros. A regra ' +
      'de verdade é mais estreita. O xG do Wyscout supera o gol que a Série B fez de fato em <b>' +
      sbN1(XG.min) + '% a ' + sbN1(XG.max) + '%</b> nas quatro temporadas completas, então "gols menos ' +
      'xG" é negativo para quase todo mundo e o zero não quer dizer "finalizou na média". O que sobrevive ' +
      'a esse deslocamento é a <b>comparação</b> — entre clubes do mesmo ano, ou entre as duas colunas de ' +
      'uma mesma tabela — o saldo de xG do retrato é xG contra xG, e o viés estica os dois juntos. O que ' +
      'não sobrevive é o valor absoluto, e por isso nenhuma tela escreve "este time finalizou +5 acima ' +
      'do esperado". Fica ainda o aviso de que o deslocamento não é igual todo ano: o teste de repetição ' +
      'entre temporadas seguidas carrega um pedaço dessa variação da fonte junto com a do clube.</p>' +
      '<p><b>3. Causa e efeito andam nos dois sentidos.</b> Time perdendo troca jogador, compra atacante ' +
      'e comete mais falta — parte do retrato de quem cai é <b>consequência</b> de estar caindo, não ' +
      'explicação dela. Boa parte disso continua sem correção possível com o dado que existe aqui — a ' +
      'troca de técnico, a contratação de janela, o clima do vestiário —, e é limite de desenho, não de ' +
      'conta.</p>' +
      (sbGs().length ? '<p><b>Um pedaço disso deixou de ser só ressalva em 12/09/2026.</b> O bloco de ' +
      '<b>game state</b>, no quadro geral, separa cada clube-temporada em vitórias, empates e derrotas e ' +
      'compara o clube <b>consigo mesmo</b>: perder rende ' + sbN1(sbGsEfeito('posse').mu) + ' pontos ' +
      'percentuais a mais de posse (95%: ' + sbN1(sbGsEfeito('posse').lo) + ' a ' +
      sbN1(sbGsEfeito('posse').hi) + ') e ' + sbN1(Math.abs(sbGsEfeito('remBal').mu)) + ' pontos a menos ' +
      'de acerto no alvo. Reponderando cada clube para o mix de resultados da liga, a posse <b>sobe</b> ' +
      'de ' + sbN2(sbGsRho('posse').obs) + ' para ' + sbN2(sbGsRho('posse').rep) + ' de relação com a ' +
      'tabela e o acerto do alvo <b>desaba</b> de ' + sbN2(sbGsRho('remBal').obs) + ' para ' +
      (sbGsRho('remBal').rep < 0 ? '−' : '') + sbN2(Math.abs(sbGsRho('remBal').rep)) + ' — ' +
      SB_INDICADORES.filter(l => sbGsMarca(l[1])).length + ' dos ' + SB_INDICADORES.length +
      ' indicadores do quadro geral mexem ' + sbN2(SB_GS_CORTE) + ' ou mais e ganham lá a marca ▲ ou ▼. ' +
      '<b>E a ressalva desta correção:</b> ela é perfil por <b>desfecho</b>, não game state minuto a ' +
      'minuto — a base tem uma linha por time por partida, não o evento com o minuto do gol, então o time ' +
      'que abriu o placar aos 5 e empatou aos 90 entra inteiro na pilha do empate. O efeito medido é ' +
      '<b>piso</b>, e o tamanho real exige outra exportação do Wyscout.</p>' : '') +
      '<p><b>4. "Estrangeiro" era quem não estivesse escrito "Brazil", e quase metade não era ' +
      'estrangeiro.</b> O Wyscout guarda a nacionalidade em LISTA, e a conta comparava a lista inteira ' +
      'com a palavra: "Brazil, Italy" não batia com "Brazil", e o atleta virava estrangeiro. Eram <b>215 ' +
      'dos 454</b> atleta-temporada contados como estrangeiros até 12/09/2026 — 210 com o Brasil na ' +
      'lista, que nem ocupam vaga de estrangeiro na inscrição, e 5 sem nacionalidade preenchida. Agora ' +
      'é estrangeiro quem <b>não tem o Brasil na lista</b>. O que mudou na tela: quem sobe aparecia com ' +
      '17,5% dos minutos em estrangeiros contra 8,5% de quem cai, e agora são <b>' +
      sbN1(sbPorFaixa('minEstr').sobe) + '%</b> contra <b>' + sbN1(sbPorFaixa('minEstr').cai) +
      '%</b>; a relação com a tabela caiu de 0,24 para <b>' + sbN2(sbRho('minEstr')) + '</b>, e o ' +
      'indicador ' +
      (sbPval(sbRho('minEstr'), sbComp().length) < 0.05 ? 'continua passando'
                                                        : '<b>deixou de passar</b>') +
      ' no corte de 5% — e com ele saiu da lista do bloco acima. Não foi a correção que o derrubou: ' +
      'ele já não passa sozinho (p = ' + sbN2(sbPval(sbRho('minEstr'), sbComp().length)) + '), e por ' +
      'isso o "não cai nenhum" logo acima continua verdadeiro. O que fica de pé é o sentido, não o ' +
      'tamanho: quem sobe usa mais estrangeiro, e menos do que esta aba dizia.</p>' +
    '</div>' +

    '<div class="sb-bloco sb-falta">' +
      '<h3>O que falta medir, e o que ficou de fora de propósito</h3>' +
      '<p><b>Troca de treinador é a lacuna que mais incomoda</b>, e continua faltando. É a explicação ' +
      'mais provável de metade do que aparece aqui como "característica de quem cai": o clube que troca ' +
      'de técnico troca de formação, troca de titular e usa mais atletas — e a aba lê os três como traço ' +
      'do time, quando podem ser sintoma da troca.</p>' +
      '<p><b>Gol de bola parada por tipo de jogada</b> é a segunda. A base não marca a origem do gol; o ' +
      'que "Bola parada" usa é um teto (gols de cabeça mais pênaltis), e está dito lá. Resolve-se com ' +
      'outra exportação do Wyscout, a de eventos por tipo de jogada.</p>' +
      '<p><b>Folha salarial não existe em base pública</b>, e o valor de mercado entra no lugar dela como ' +
      'proxy. Não é a mesma coisa: mede o que o mercado acha que o atleta vale, não o que o clube paga a ' +
      'ele — e um elenco caro de emprestados custa pouco.</p>' +
      '<p><b>A base de lesões existe, está coletada e fica fora — e agora com o teste que fecha a ' +
      'porta.</b> São 2.850 atletas raspados do Transfermarkt e só 975 deles (34%) têm alguma lesão ' +
      'registrada em cinco temporadas; <b>' + LE.zero + ' dos ' + N + ' clube-temporada completos ' +
      'aparecem com zero dia de desfalque no ano inteiro</b>, o que não acontece no futebol. O que ' +
      'aquela base mede não é quem se machucou, é <b>quem tem ficha preenchida</b> — e a ficha anda ' +
      'com o dinheiro. A fatia do plantel com ficha é <b>' + sbN1(LE.cob.sobe) + '%</b> em quem sobe e ' +
      '<b>' + sbN1(LE.cob.cai) + '%</b> em quem cai, e essa fatia sozinha dá ' + sbN2(LE.rCob) +
      ' com a posição final e ' + sbN2(LE.rCobVal) + ' com o valor do elenco — só <b>' + LE.acima +
      ' das ' + LE.mQuadro + ' linhas do quadro geral</b> estão acima disso, e são as de ponto e de ' +
      'gol. Os dias somados dão ' + sbN2s(LE.rDias) + ' com a tabela e ' +
      sbN2(LE.rDiasVal) + ' com o dinheiro, e repare no sinal: pelo número cru, <b>quem mais se ' +
      'machuca é quem sobe</b>.</p>' +
      '<p><b>A quarta tentativa foi uma coorte de cobertura constante, e ela também não salva a ' +
      'base.</b> Comparar os dias só entre os atletas que têm ao menos um registro no Transfermarkt ' +
      'tira da conta o clube que apenas tem mais fichas. Sobra <b>' + sbN1(LE.coorte.sobe) + ' dias de ' +
      'desfalque por atleta com ficha</b> em quem sobe contra <b>' + sbN1(LE.coorte.cai) + '</b> em ' +
      'quem cai — a mesma direção absurda —, o rho com a posição é ' + sbN2s(LE.r) + ', o p é ' +
      sbN2(LE.p) + ' e o intervalo de 95% vai de ' + sbN2s(LE.lo) + ' a ' + sbN2s(LE.hi) + ': passa ' +
      'pelo zero. <b>A ressalva desta conclusão é tão importante quanto ela:</b> isto não mostra que ' +
      'lesão não pesa no acesso — mostra que <b>esta base não consegue medir</b>. Cobertura constante ' +
      'não é viés zero: quem tem ficha no Transfermarkt continua sendo quem tem mercado, e o desfalque ' +
      'de três semanas de um atleta sem ficha não existe em lugar nenhum deste dado. Entrar assim ' +
      'seria pior do que não entrar — e isso deixou de ser afirmação e virou conta: <b>o veredito, ' +
      'com os dados na tela e as tentativas de correção que não salvam a base, está logo ' +
      'abaixo</b>.</p>' +
      '<p><b>E a base de jogos tem cinco partidas a menos</b> que o campeonato em 1.785: Londrina × ' +
      'Tombense em 2022, Operário-PR × Chapecoense em 2024 e três da 27ª rodada de 2026. Faltam nos dois ' +
      'lados da fonte, então não é download incompleto — e quem detectou foi a conferência que recalcula ' +
      'a tabela a partir das partidas e fecha em 90 dos 100 clube-temporada.</p>' +
    '</div>' +

    sbBlocoLesoes() +

    '<div class="sb-bloco sb-falta">' +
      '<h3>O que isto muda no planejamento</h3>' +
      '<p>A regra nova <b>baixa o piso e sobe o teto</b>. Entrar na disputa ficou mais barato: o 6º fez ' +
      'em média ' + M_PLAY + ' pontos contra os ' + M_G4 + ' que o antigo 4º precisava. Mas garantir o ' +
      'acesso sem depender de mata-mata ficou mais caro: ' + M_DIR + ' pontos. E há um detalhe que o ' +
      'número não mostra: no playoff, <b>terminar em 3º ou 4º vale muito mais que em 5º ou 6º</b>, porque ' +
      'o melhor colocado decide em casa e passa no empate. Duas posições na tabela viram meio confronto ' +
      'de vantagem.</p>' +
    '</div>';
}

/* ---------- as secoes da aba ----------

   A aba passou de quatro blocos para quase trinta, e uma lista corrida de trinta blocos
   nao e um estudo — e um deposito. Agora eles vivem em SECOES nomeadas, com um indice no
   topo que leva direto. O indice e montado da mesma lista que monta as secoes, entao nao ha
   como um existir sem o outro. */
const SB_SECOES = [
  ['linha', 'A linha do acesso', 'quantos pontos, e sob a regra nova'],
  ['vantagem', 'De onde vem a vantagem', 'a cadeia do gol, e o que dela se repete'],
  ['ataque', 'Ataque e defesa', 'o que separa de cada lado'],
  ['parada', 'Bola parada', 'o canal em que eficiência bate volume'],
  ['elenco', 'Elenco, dinheiro e idade', 'quem você contrata e em quem confia'],
  ['fisico', 'Físico', 'SkillCorner — correr, e correr rápido'],
  ['jogo', 'O jogo', 'contra quem, onde e com que regularidade'],
  ['quadro', 'O quadro geral', 'tudo junto, e o que se soma'],
  ['ano', 'A temporada', 'ano a ano, clube a clube'],
  ['metodo', 'Método e ressalvas', 'onde isto pode estar errado'],
];
function sbSecao(id, conteudo) {
  const s = SB_SECOES.find(x => x[0] === id);
  return '<section class="sb-sec" id="sbSec-' + id + '">' +
    '<div class="sb-sec-cab"><h3>' + esc(s[1]) + '</h3><span>' + esc(s[2]) + '</span></div>' +
    conteudo + '</section>';
}
function sbIndice() {
  return '<nav class="sb-indice">' + SB_SECOES.map(s =>
    '<button data-sec="' + s[0] + '">' + esc(s[1]) + '</button>').join('') + '</nav>';
}

function sbRender() {
  const alvo = $('#sbCorpo');
  if (!alvo) return;
  const R = sbResumo();
  const n1 = x => x.toFixed(1).replace('.', ',');
  /* Lista de clube-temporada para citar na prosa: "Coritiba em 2025, Fulano em 2024". */
  const cita = L => L.length ? L.map(x => esc(x.clube) + ' em ' + x.ano).join(', ') : '—';
  /* 'apenas' so pode sair quando o caso for mesmo unico — senao a prosa mente sozinha. */
  const casos = L => !L.length ? '<b>nenhum</b>'
    : (L.length === 1 ? 'apenas <b>' : '<b>') + cita(L) + '</b>';
  const tab = sbAnoDados(sbAno);
  const emAndamento = tab[0].j < 38;
  const RESTAM = 38 - tab[0].j, EM_JOGO = RESTAM * 3;
  const M_DIR = Math.round(R.mDireto), M_PLAY = Math.round(R.mPlayoff);
  const P = R.postos;

  const kpi = (rot, val, txt, cor) =>
    '<div class="sb-kpi"><span class="sb-rot">' + rot + '</span>' +
    '<b' + (cor ? ' style="color:var(--' + cor + ')"' : '') + '>' + val + '</b><p>' + txt + '</p></div>';

  /* --- a faixa que decide, ano a ano: do 6º (entra no playoff) ao 2º (sobe direto) ---

     Temporada em andamento não cabe neste eixo em pontos absolutos: em 2026, na 27ª rodada,
     o 6º tem 43 pontos e o 2º tem 49 — abaixo de onde começa a faixa de qualquer ano completo.
     Com o eixo cravado em 54–69 a linha de 2026 era desenhada fora da tela e sumia. Agora o ano
     parcial entra pelo RITMO projetado para 38 jogos — traço vazado e número com til, para não
     se confundir com resultado — e o eixo é calculado do que está no gráfico, para não estourar
     de novo quando a tabela mudar. */
  const anos = Object.keys(SB_TABELAS).map(Number).sort();
  const linhas = anos.map(ano => {
    const t = sbAnoDados(ano), j = t[0].j, parcial = j < 38;
    const p38 = x => parcial ? x.pts / x.j * 38 : x.pts;   /* cada clube pelos SEUS jogos */
    return { ano, j, parcial, seis: t[5].pts, dois: t[1].pts,
             xSeis: p38(t[5]), xDois: p38(t[1]) };
  });
  const parciais = linhas.filter(l => l.parcial);
  const escala = linhas.flatMap(l => [l.xSeis, l.xDois]);
  const X0 = Math.floor(Math.min(...escala) / 2) * 2 - 2, X1 = Math.ceil(Math.max(...escala) / 2) * 2 + 2;
  const ESQ = 128, LARG = 400;
  const px = p => ESQ + (p - X0) / (X1 - X0) * LARG;
  const faixas = linhas.map((l, i) => {
    const y = 26 + i * 34, x6 = px(l.xSeis), x2 = px(l.xDois);
    const rot = (real, proj) => l.parcial ? '~' + Math.round(proj) : '' + real;
    return '<rect x="' + x6.toFixed(1) + '" y="' + (y - 7) + '" width="' +
        Math.max(2, x2 - x6).toFixed(1) + '" height="14" rx="4"' + (l.parcial
          ? ' fill="none" stroke="var(--sb-play)" stroke-width="1.5" stroke-dasharray="4 3"'
          : ' fill="var(--sb-play)"') + '/>' +
      '<circle cx="' + x2.toFixed(1) + '" cy="' + y + '" r="6"' + (l.parcial
        ? ' fill="none" stroke="var(--sb-sobe)" stroke-width="1.5" stroke-dasharray="3 2.5"'
        : ' fill="var(--sb-sobe)"') + '/>' +
      '<text x="118" y="' + (y + 4) + '" text-anchor="end" class="sb-ano">' + l.ano + '</text>' +
      (l.parcial ? '<text x="118" y="' + (y + 15) + '" text-anchor="end" class="sb-lab menor">' +
        l.j + ' de 38 rodadas</text>' +
        /* os pontos REAIS de hoje, ao lado do ritmo projetado: sem isto o olho le o
           tracejado como se 2026 ja estivesse na faixa de 61 a 69. */
        '<text x="118" y="' + (y + 26) + '" text-anchor="end" class="sb-lab menor">hoje ' +
        l.seis + ' e ' + l.dois + '</text>' : '') +
      '<text x="' + (x6 - 9).toFixed(1) + '" y="' + (y + 4) + '" text-anchor="end" class="sb-lab">' +
        rot(l.seis, l.xSeis) + '</text>' +
      '<text x="' + (x2 + 12).toFixed(1) + '" y="' + (y + 4) + '" class="sb-lab forte">' +
        rot(l.dois, l.xDois) + '</text>';
  }).join('');
  const marcas = [];
  for (let p = Math.ceil((X0 + 2) / 4) * 4; p < X1; p += 4) marcas.push(p);
  const eixo = marcas.map(p =>
    '<line x1="' + px(p).toFixed(1) + '" y1="8" x2="' + px(p).toFixed(1) + '" y2="' + (26 + anos.length * 34 - 16) +
      '" stroke="var(--borda)"/>' +
    '<text x="' + px(p).toFixed(1) + '" y="' + (26 + anos.length * 34 + 2) + '" text-anchor="middle" class="sb-eixo">' +
      p + '</text>').join('');

  /* --- a temporada escolhida, com as faixas da regra nova --- */
  const maxPts = Math.max(...tab.map(x => x.pts));
  const ROT = 128, BARRA = 430;
  const bw = p => p / maxPts * BARRA;
  const zona = pos => pos <= 2 ? 'sb-sobe' : pos <= 6 ? 'sb-play' : 'sb-neutro';
  const barras = tab.slice(0, 12).map((x, i) => {
    const y = 8 + i * 21;
    return '<rect x="' + ROT + '" y="' + y + '" width="' + bw(x.pts).toFixed(1) + '" height="14" rx="4" fill="var(--' +
        zona(x.pos) + ')"/>' +
      '<text x="' + (ROT - 8) + '" y="' + (y + 11) + '" text-anchor="end" class="sb-clube' +
        (x.pos <= 6 ? ' forte' : '') + '">' + x.pos + '. ' + esc(x.clube) + '</text>' +
      '<text x="' + (ROT + bw(x.pts) - 7).toFixed(1) + '" y="' + (y + 11) + '" text-anchor="end" class="sb-valor">' +
        x.pts + '</text>';
  }).join('');

  alvo.innerHTML =
    '<div class="sb-topo"><span class="sb-rot">Série B · estudo de acesso</span>' +
      '<h2 class="sb-h1">Duas linhas, não uma</h2>' +
      '<p class="sb-sub">A partir de 2026 só o campeão e o vice sobem direto. Do 3º ao 6º há playoff. ' +
      'Isso muda o alvo do planejamento, e muda para os dois lados.</p></div>' +

    '<div class="sb-regra">' +
      '<h3>Como funciona a regra nova</h3>' +
      '<div class="sb-degraus">' +
        '<div class="sb-deg d1"><span class="sb-pos">1º e 2º</span><b>Sobem direto</b>' +
          '<p>Acabou a fase de pontos corridos, estão na Série A. Sem mais nada a jogar.</p></div>' +
        '<div class="sb-deg d2"><span class="sb-pos">3º ao 6º</span><b>Playoff</b>' +
          '<p>Cruzamento olímpico: <b>3º × 6º</b> e <b>4º × 5º</b>, ida e volta. Os dois vencedores sobem.</p></div>' +
        '<div class="sb-deg d3"><span class="sb-pos">7º em diante</span><b>Fora</b>' +
          '<p>Nada a disputar, por melhor que tenha sido a campanha.</p></div>' +
      '</div>' +
      '<p class="sb-nota"><b>A vantagem de quem termina melhor é dupla:</b> decide em casa no jogo de volta ' +
      '<b>e</b> passa no empate do placar agregado. Não há pênaltis — se empatar no agregado, avança quem ' +
      'fez a melhor campanha. Ou seja, terminar em 3º ou 4º não é só mando de campo: é começar o mata-mata ' +
      'já classificado.</p>' +
    '</div>' +

    '<div class="sb-kpis">' +
      kpi('Para subir direto — 2º', M_DIR, 'pontos, em média. Nas quatro temporadas: <b>' +
        R.direto.join(', ') + '</b>.', 'sb-sobe') +
      kpi('Para entrar no playoff — 6º', M_PLAY, 'pontos, em média: <b>' + R.playoff.join(', ') +
        '</b>. É o novo piso.', 'sb-play') +
      kpi('A distância entre as duas', n1(R.mDireto - R.mPlayoff), 'pontos separam garantir o acesso de ' +
        'apenas ter o direito de disputá-lo.') +
    '</div>' +

    sbIndice() +

    sbSecao('linha',
    '<div class="sb-bloco">' +
      '<span class="sb-rot">A faixa que decide, ano a ano</span>' +
      '<div class="sb-tela"><svg viewBox="0 0 620 ' + (26 + anos.length * 34 + 16) + '" class="sb-svg">' +
        eixo + faixas +
      '</svg></div>' +
      '<div class="sb-leg"><span><i style="background:var(--sb-sobe)"></i>2º — sobe direto (1º e 2º)</span>' +
      '<span><i class="q" style="background:var(--sb-play)"></i>faixa do playoff — do 6º, último a entrar, ao 2º</span>' +
      (parciais.length ? '<span><i class="q" style="background:transparent;box-sizing:border-box;' +
        'border:1.5px dashed var(--sb-play)"></i>vazado — ritmo projetado para 38 jogos</span>' : '') +
      '</div>' +
      '<p class="sb-nota">Nas quatro temporadas completas o piso do playoff variou bem mais que a antiga ' +
      'linha do G4: de <b>' +
      Math.min(...R.playoff) + '</b> a <b>' + Math.max(...R.playoff) + '</b> pontos. Já o acesso direto é ' +
      'firme, entre <b>' + Math.min(...R.direto) + '</b> e <b>' + Math.max(...R.direto) + '</b>.</p>' +
      parciais.map(l => '<p class="sb-nota"><b>' + l.ano + ' está no gráfico pelo ritmo, não pelo placar.</b> ' +
        'Na ' + l.j + 'ª rodada o 6º tem <b>' + l.seis + '</b> pontos e o 2º tem <b>' + l.dois + '</b> — números ' +
        'que não se comparam com os de cima, porque são ' + l.j + ' jogos e não 38. Mantido o ritmo, dariam <b>~' +
        Math.round(l.xSeis) + '</b> e <b>~' + Math.round(l.xDois) + '</b> em 38 jogos, e é aí que está desenhada a ' +
        'linha vazada. É projeção, não resultado: faltam <b>' + (38 - l.j) + '</b> jogos e <b>' + (38 - l.j) * 3 +
        '</b> pontos em disputa.</p>').join('') +
    '</div>' +

    '<div class="sb-bloco">' +
      '<span class="sb-rot">O empate custa a vitória que desempata</span>' +
      '<div class="sb-empate">' +
        [['Os ' + R.empateMenos.n + ' que MENOS empataram', R.empateMenos, R.empateCorte.baixo + ' ou menos', 'sb-sobe'],
         ['Os ' + R.empateMais.n + ' que MAIS empataram', R.empateMais, R.empateCorte.alto + ' ou mais', 'sb-fica']].map(par => {
          const [rot, g, corte, cor] = par;
          return '<div class="sb-emp"><span class="sb-rot">' + rot + '</span>' +
            '<div class="sb-emp-n"><b style="color:var(--' + cor + ')">' + g.subiram + '</b>' +
            '<span>de ' + g.n + ' subiram — ' + corte + ' empates</span></div>' +
            '<ul><li>' + n1(g.e) + ' empates em média</li><li>' + n1(g.pts) + ' pontos</li>' +
            '<li>terminaram em ' + n1(g.pos) + 'º, em média</li></ul></div>';
        }).join('') +
      '</div>' +
      '<p class="sb-nota">As pontas são cortadas por <b>valor</b>, não por posição no array: entra todo mundo ' +
      'que empatou o mesmo tanto que o 20º de cada lado — por isso um grupo tem ' + R.empateMenos.n +
      ' clube-temporada e o outro ' + R.empateMais.n + '. E é aqui que a leitura fácil quebra: empatar não ' +
      'cresce junto com a tabela. A média é de <b>' + n1(R.empateFaixa.sobe) + '</b> empates entre os que ' +
      'sobem, <b>' + n1(R.empateFaixa.quase) + '</b> do 5º ao 8º, <b>' + n1(R.empateFaixa.meio) +
      '</b> no meio e <b>' + n1(R.empateFaixa.cai) + '</b> entre os que caem — <b>o Z4 empata menos que o ' +
      'meio da tabela</b>. O contraste das duas pontas é das pontas, não da relação.</p>' +
      '<p class="sb-nota">O que cobra o empate não é a média, é o regulamento: <b>o primeiro critério de ' +
      'desempate da Série B é o número de vitórias</b>. Nas quatro temporadas completas, <b>' +
      R.desempate.clubes + ' dos ' + R.nTodos + '</b> clube-temporada terminaram empatados em pontos com um ' +
      'rival do mesmo ' +
      'ano; em <b>' + R.desempate.porVit + '</b> dos ' + R.desempate.pares + ' pares as vitórias eram ' +
      'diferentes, e em <b>' + R.desempate.acertos + '</b> desses ficou à frente quem venceu mais. O ' +
      'desempate caiu em cima de uma linha de acesso em <b>' + R.desempate.linha.length + '</b> deles: ' +
      R.desempate.linha.map(c => '<b>' + esc(c.frente.clube) + '</b> ' + c.frente.v + 'V/' + c.frente.e +
        'E à frente de <b>' + esc(c.atras.clube) + '</b> ' + c.atras.v + 'V/' + c.atras.e + 'E (' + c.ano +
        ', ' + c.pts + ' pontos, linha do ' + c.corte + 'º)').join('; ') + '. Um empate vale 1 ponto e uma ' +
      'vitória vale 3, mas trocar <b>três</b> empates por uma vitória e duas derrotas não mexe uma vírgula ' +
      'na coluna de pontos — e ganha o desempate. Do outro lado há um teto: nenhum dos 16 que subiram ' +
      'perdeu mais de <b>' + R.maxDerrotas + '</b> jogos em 38.</p>' +
      '<p class="sb-nota sb-pe">* O playoff do 3º ao 6º só vale a partir de 2026: nas temporadas medidas a ' +
      'linha de acesso era o 4º, e os pares na altura do 6º só viram corte sob a regra nova. Os empates ' +
      'de pontos do ano corrente não entram — 2026 ainda está em andamento.</p>' +
    '</div>'
    ) +

    /* ---- ataque e defesa: as quatro perguntas, respondidas uma a uma ---- */
    sbSecao('vantagem', sbBlocoRepetivel() + sbBlocoCadeia() + sbBlocoAposChute() + sbBlocoRepete()) +


    sbSecao('ataque',
    '<div class="sb-bloco">' +
      '<span class="sb-rot">Ataque sobe, defesa segura</span>' +
      '<div class="sb-ad">' +
        [['O melhor ATAQUE subiu?', P.melhorAtqSubiu, 'sb-sobe'],
         ['A melhor DEFESA subiu?', P.melhorDefSubiu, 'sb-sobe'],
         ['O pior ATAQUE caiu?',    P.piorAtqCaiu,    'sb-fica'],
         ['A pior DEFESA caiu?',    P.piorDefCaiu,    'sb-fica']].map(([rot, n, cor]) =>
          '<div class="sb-ad-c' + (n === P.anos ? ' cheio' : '') + '"><span>' + rot + '</span>' +
          '<b style="color:var(--' + cor + ')">' + n + '<i>de ' + P.anos + '</i></b>' +
          '<div class="sb-pontinhos">' + Array.from({ length: P.anos }, (_, k) => k).map(k =>
            '<i class="' + (k < n ? 'on' : '') + '" style="' + (k < n ? 'background:var(--' + cor + ')' : '') +
            '"></i>').join('') + '</div></div>').join('') +
      '</div>' +
      '<p class="sb-nota"><b>A assimetria é o achado.</b> Em cima, ataque e defesa pesam quase igual: nas ' +
      P.anos + ' temporadas completas o melhor ataque subiu <b>' + P.melhorAtqSubiu + '</b> ' +
      (P.melhorAtqSubiu === 1 ? 'vez' : 'vezes') + '; a melhor defesa, <b>' + P.melhorDefSubiu + '</b>. Embaixo é diferente — a <b>pior defesa caiu ' +
      (P.piorDefCaiu === P.anos ? 'nas ' + P.anos + ' temporadas, sem exceção'
                                : 'em ' + P.piorDefCaiu + ' das ' + P.anos) + '</b>, enquanto o pior ' +
      'ataque escapou <b>' + (P.anos - P.piorAtqCaiu) + '</b> ' +
      (P.anos - P.piorAtqCaiu === 1 ? 'vez' : 'vezes') + '. Defesa ruim é sentença; ataque ruim ainda ' +
      'tem recurso.</p>' +
      '<div class="sb-postos">' +
        [['os ' + P.sobe.n + ' que subiram', P.sobe], ['os ' + P.meio.n + ' do meio', P.meio],
         ['os ' + P.cai.n + ' que caíram', P.cai]]
        .map(([rot, g]) => '<div class="sb-posto"><span class="sb-rot">' + rot + '</span>' +
          '<div><b>' + n1(g.ra) + 'º</b><span>em ataque</span></div>' +
          '<div><b>' + n1(g.rd) + 'º</b><span>em defesa</span></div></div>').join('') +
      '</div>' +
      '<p class="sb-nota">Posto médio dentro da própria temporada, de 1º (melhor da liga) a ' + P.times +
      'º. Quem sobe é, em média, <b>' + n1(P.sobe.ra) + 'º ataque e ' + n1(P.sobe.rd) + 'º defesa</b> — ' +
      (P.sobe.ra <= P.sobe.rd ? 'o ataque ' + n1(P.sobe.rd - P.sobe.ra) + ' postos à frente'
                              : 'a defesa ' + n1(P.sobe.ra - P.sobe.rd) + ' postos à frente') +
      '. Quem cai é ' + n1(P.cai.ra) + 'º e ' + n1(P.cai.rd) + 'º. Os casos fora da curva são poucos e ' +
      'vale citá-los: subiram com ataque fora do top 10 ' + casos(P.subiuSemAtaque) +
      ', e com defesa fora do top 10 ' + casos(P.subiuSemDefesa) + '. Para baixo: ' +
      (P.caiuComDefesa.length ? 'caíram <b>' + P.caiuComDefesa.length + '</b> com defesa no top 10'
                              : '<b>nenhum clube caiu tendo defesa no top 10</b>') +
      ' — caíram <b>' + P.caiuComAtaque.length + '</b> com ataque no top 10.</p>' +
      '<p class="sb-nota"><b>A ressalva do posto: empate vira média.</b> <b>' + P.empatados + ' dos ' +
      (P.anos * P.times) + '</b> clube-temporada empatam em gols marcados ou sofridos com algum rival do ' +
      'mesmo ano — <b>' + P.sobeEmpatado.length + '</b> deles entre os ' + P.sobe.n + ' que subiram —, e ' +
      'cada um leva o posto do meio do empate: dois clubes disputando o 10º e o 11º ficam <b>10,5º os ' +
      'dois</b>. Até 12/09/2026 o empate era desfeito pela ordem da tabela, e o mais bem colocado levava ' +
      'o posto melhor de graça: quem sobe aparecia como 4,1º ataque e 5,4º defesa, contra os ' +
      n1(P.sobe.ra) + 'º e ' + n1(P.sobe.rd) + 'º de agora. O preço da regra honesta é que o "top 10" ' +
      'passa a ter fronteira quebrada — quem termina 10,5º está fora dele por meio posto, e é por isso ' +
      'que ' + casos(P.subiuSemDefesa.filter(x => x.rd % 1 && x.rd < 11)) + ' aparece acima com a ' +
      'defesa fora do top 10 por meio posto.</p>' +
    '</div>' +

    sbBlocoTrios('Ataque · chutar de perto, não chutar mais', [
      ['Remates por jogo', 'rem', sbN1],
      ['Remates à baliza, %', 'remBal', sbN1],
      ['Toques na área', 'toques', sbN1],
      ['Jogos sem marcar, em 38', 'branco', sbN1],
    ], 'Nas três primeiras a barra maior é melhor; na última é pior, e é a única em que a ordem ' +
       'se inverte por completo. <b>A estatística ofensiva mais brutal é a de não marcar</b>: quem ' +
       'cai passa em branco em quase metade da temporada.') +

    sbBlocoTrios('Defesa · o lado que decide o rebaixamento', [
      ['Clean sheets, em 38', 'cs', sbN1],
      ['Remates sofridos por jogo', 'remCon', sbN1],
      ['xG sofrido por jogo', 'xgCon', sbN2],
      ['PPDA — menor é pressão mais alta', 'ppda', sbN1],
    ], 'Nas três últimas a barra menor é melhor. Quem sobe não só concede menos finalizações como ' +
       'concede finalizações piores, e <b>pressiona mais alto</b> — o que vem antes na cadeia: ' +
       'pressionar alto é parte de por que o adversário chuta menos e de pior lugar.') +

    sbBlocoGolEGoleiro()
    ) +

    sbSecao('parada',
    sbBlocoTrios('Bola parada · onde eficiência bate volume', [
      ['Bolas paradas por jogo', 'bp', sbN1],
      ['… que viram remate, %', 'bpConv', sbN1],
      ['Escanteios por jogo', 'cantos', sbN1],
      ['Gols de cabeça na temporada', 'cabeca', sbN1],
    ], '<b>Quem cai tem MAIS bola parada por jogo e faz menos com ela.</b> A taxa de conversão em ' +
       'finalização é um dos indicadores mais fortes do estudo, e o gol de cabeça também — três gols ' +
       'de diferença por temporada, numa liga em que a folga do 4º para o 5º foi de 4, 1, 0 e 1 ponto. ' +
       'Ressalva de método: a base não marca "gol de bola parada"; o que dá para medir é quanto da ' +
       'bola parada vira remate e quantos gols saíram de cabeça e de pênalti.') +

    sbBlocoGolsParada()
    ) +

    sbSecao('elenco', sbBlocoDinheiro() + sbBlocoUso() + sbBlocoEstabilidade() +
      sbBlocoUsoAno() + sbBlocoUsoSetor() +
      sbBlocoContinuidade() + sbBlocoIdade()) +

    sbSecao('fisico', sbBlocoFisico() + sbBlocoFisicoDescontado() + sbBlocoFisicoPosicao()) +

    sbSecao('jogo', sbBlocoMando() + sbBlocoAdversario() + sbBlocoRegularidade() +

    '') +

    sbSecao('quadro',
    '<div class="sb-bloco">' +
      '<span class="sb-rot">Quem sobe contra quem fica no 5º ao 8º</span>' +
      '<div class="sb-perfil">' +
        ['pts:Pontos', 'v:Vitórias', 'e:Empates', 'd:Derrotas', 'gp:Gols pró', 'gc:Gols contra', 'sg:Saldo']
        .map(par => { const [k, rot] = par.split(':');
          const a = R.sobe[k], b = R.quase[k], dif = a - b;
          return '<div class="sb-p"><span class="sb-p-rot">' + rot + '</span>' +
            '<b class="sb-p-a">' + n1(a) + '</b><span class="sb-p-b">' + n1(b) + '</span>' +
            '<span class="sb-p-d ' + (Math.abs(dif) < 1 ? 'nulo' : dif > 0 ? 'pos' : 'neg') + '">' +
              (dif > 0 ? '+' : '−') + n1(Math.abs(dif)) + '</span></div>'; }).join('') +
      '</div>' +
      '<p class="sb-nota">Médias dos 16 clubes de cada faixa. A coluna forte é quem subiu, a apagada é quem ' +
      'ficou. <b>A defesa é igual</b> — meio gol de diferença em 38 jogos. A separação inteira está no ataque, ' +
      'quase cinco gols. Numa liga em que todos defendem parecido, é o ataque que compra vitória.</p>' +
    '</div>' +

    sbBlocoQuadro() + sbBlocoGameState() + sbBlocoEntreIndicadores() + sbBlocoRetrato()
    ) +

    sbSecao('ano',

    '<div class="sb-bloco">' +
      '<div class="sb-cab-ano"><span class="sb-rot">A temporada de ' + sbAno +
        (emAndamento ? ' · ' + tab[0].j + ' de 38 rodadas' : '') + '</span>' +
        '<div class="sb-anos">' + anos.slice().reverse().map(a =>
          '<button class="sb-bt' + (a === sbAno ? ' on' : '') + '" data-ano="' + a + '">' + a + '</button>').join('') +
        '</div></div>' +
      '<div class="sb-tela"><svg viewBox="0 0 620 ' + (8 + 12 * 21 + 6) + '" class="sb-svg">' + barras + '</svg></div>' +
      '<div class="sb-leg"><span><i style="background:var(--sb-sobe)"></i>sobe direto</span>' +
      '<span><i class="q" style="background:var(--sb-play)"></i>playoff</span>' +
      '<span><i style="background:var(--sb-neutro)"></i>fora</span></div>' +
      (emAndamento
        ? '<p class="sb-nota">Faltam <b>' + RESTAM + ' rodadas</b>, ' + EM_JOGO + ' pontos em jogo. Para o ' +
          'acesso direto pela média histórica (' + M_DIR + ') o 2º precisa de <b>' + (M_DIR - tab[1].pts) +
          '</b>; para entrar no playoff (' + M_PLAY + ') o 6º precisa de <b>' + (M_PLAY - tab[5].pts) +
          '</b> e o 10º de <b>' + (M_PLAY - tab[9].pts) + '</b>.</p>'
        : '<p class="sb-nota">As faixas mostradas são as da regra de 2026, aplicadas a uma temporada que ' +
          'ainda foi disputada no formato antigo — serve para ver onde o corte teria caído.</p>') +
    '</div>' +

    '') +

    sbSecao('metodo', sbBlocoMetodo());

  /* O indice rola A CAIXA DA ABA, nao a pagina.

     Com `scrollIntoView` o navegador sobe TODOS os ancestrais roláveis até enquadrar o
     elemento — inclusive o documento. Nesta tela o conteudo vive num `.emp-rolagem` de
     altura fixa, mas se a janela da pessoa deixar o body um fio mais alto que a viewport,
     o documento tambem rola, e a faixa do topo com o escudo e as abas some. Foi o que
     aconteceu. Aqui a rolagem e explicita: acha a caixa que rola de verdade e move so ela.

     O desconto da altura do indice existe porque ele e grudento: sem isso o titulo da
     secao nasce escondido embaixo dos proprios botoes. */
  alvo.querySelectorAll('.sb-indice button').forEach(b => {
    b.onclick = () => {
      const sec = $('#sbSec-' + b.dataset.sec);
      if (!sec) return;
      let caixa = sec.parentElement;
      while (caixa && caixa !== document.body) {
        const ov = getComputedStyle(caixa).overflowY;
        if (/(auto|scroll)/.test(ov) && caixa.scrollHeight > caixa.clientHeight) break;
        caixa = caixa.parentElement;
      }
      const indice = alvo.querySelector('.sb-indice');
      const folga = (indice ? indice.getBoundingClientRect().height : 0) + 8;
      if (!caixa || caixa === document.body) { sec.scrollIntoView({ block: 'start' }); return; }
      const topo = sec.getBoundingClientRect().top - caixa.getBoundingClientRect().top;
      caixa.scrollTo({ top: caixa.scrollTop + topo - folga, behavior: 'smooth' });
    };
  });
  alvo.querySelectorAll('.sb-bt').forEach(b => {
    b.onclick = () => { sbAno = +b.dataset.ano; sbRender(); };
  });
}
