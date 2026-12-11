#!/usr/bin/env python3
"""Monta static/raiox/index.html do app Santa Cruz a partir do Raio X do Scout System
(competicoes/index.html no modo raiox). Mesmo desenho e mesmas funções; muda:
  - grava no Firestore do projeto do Santa Cruz (coleção cenarios, docs "~raiox…"), com login do app;
  - sem marca do Botafogo (escudo, nome, fonte BFR, fundo com a estrela);
  - abre sempre no modo Raio X.
Uso: python3 montar_raiox.py <competicoes/index.html> <saida.html>"""
import sys, re
src, dst = sys.argv[1], sys.argv[2]
t = open(src, encoding='utf-8').read()

def troca(velho, novo, n=1):
    global t
    c = t.count(velho)
    if c != n: raise SystemExit(f'esperava {n}x, achei {c}x: {velho[:80]!r}')
    t = t.replace(velho, novo)

# cabeçalho
troca('<title>Competições</title>', '<title>Raio X · Santa Cruz</title>')
t = re.sub(r'<!-- Competições \(Scout System\).*?-->', '<!-- Raio X do app Santa Cruz 2027 (09/12/2026): cópia do Raio X do Scout System (competicoes/?modo=raiox),\n     montada por montar_raiox.py. Elencos das Séries A e B (Transfermarkt + ogol, validados no Footlink) pela extensão\n     BFR Relatório Jogadores; destaques, estrelas, status e textos gravam no Firestore do Santa Cruz (cenarios/~raiox…),\n     só para quem está na lista do firestore.rules. -->', t, count=1, flags=re.S)
troca('<script src="https://www.gstatic.com/firebasejs/10.12.0/firebase-database-compat.js"></script>\n', '')
troca('<script src="https://www.gstatic.com/firebasejs/10.12.0/firebase-storage-compat.js"></script>\n', '')
troca('<script src="https://www.gstatic.com/firebasejs/10.12.0/firebase-auth-compat.js"></script>',
      '<script src="https://www.gstatic.com/firebasejs/10.12.0/firebase-auth-compat.js"></script>\n<script src="https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore-compat.js"></script>')

# fontes: sem a BFRManga (é do Botafogo) — Arial e Arial Narrow
t = re.sub(r'@font-face\{font-family:"BFR[^}]*\}\n', '', t)
for velho, novo in [('"BFRCond"', '"Arial Narrow",Arial'), ('"BFRC"', '"Arial Narrow",Arial'), ("'BFRC'", "'Arial Narrow',Arial"), ('"BFR"', 'Arial')]:
    t = t.replace(velho, novo)
if 'BFRManga' in t or '"BFR' in t: raise SystemExit('sobrou fonte BFR')

# imagens
troca('../lista-observacao/assets/campo.webp', 'assets/campo.webp')
troca("const ESCUDO='../lista-observacao/assets/escudo_botafogo.png';", "const ESCUDO='../escudo.svg';")

# sempre modo Raio X
troca("if(new URLSearchParams(location.search).get('modo')==='raiox'){ document.body.classList.add('rx');", "if(true){ document.body.classList.add('rx');")
troca("const RX=new URLSearchParams(location.search).get('modo')==='raiox';", "const RX=true;")
troca("const FIREBASE_CONFIG={", "const _FB_SCOUTSYSTEM={")   # não é usado aqui; a config vem de dados/firebase.json do app

# equipe do Santa Cruz no "Eu sou"
troca("const SCOUTS=['Cristian','Gabriel','Humberto','Juninho','Rodrigo','Pedro','Brunno','Grimaldi','Henrique'];",
      "const SCOUTS=['Henrique','Danilo','Thairo','Raphael','Eduardo','Zé Ricardo'];")
t = t.replace("'cp_eu'", "'sc_rx_eu'").replace("'cp_comp'", "'sc_rx_comp'")

# marca
troca('<div><b>BOTAFOGO</b><small>SCOUT · ', '<div><b>SANTA CRUZ</b><small>SCOUT · ')
troca('<div class="selo"><i>SAF</i> BOTAFOGO</div>', '<div class="selo"><i>SANTA</i> CRUZ</div>')
troca('<div><b>BOTAFOGO</b><small>SCOUT</small></div>', '<div><b>SANTA CRUZ</b><small>SCOUT</small></div>')
troca('A: Botafogo (Brasil)', 'A: Santa Cruz (Brasil)')
troca('Para buscar convocados, fotos e números no SofaScore, precisa da extensão <b>BFR Relatório Jogadores</b> neste Chrome (a mesma da Lista de Observação).',
      'Para atualizar os elencos (Transfermarkt e ogol), precisa da extensão <b>BFR Relatório Jogadores</b> neste Chrome.')

# botão para trazer os elencos do Scout System
troca("<button class=\"cz\" onclick=\"rxAtualizar(true)\" title=\"Todos os 40 times\">↻ Elencos: todos</button>",
      "<button class=\"cz\" onclick=\"rxAtualizar(true)\" title=\"Todos os 40 times\">↻ Elencos: todos</button><button class=\"cz\" onclick=\"rxTrazerDoScoutSystem(true)\" title=\"Copia os elencos (só os jogadores) do Raio X do Scout System\">⇩ Elencos do Scout System</button>")

# anexar arquivo: sem Storage no projeto do Santa Cruz — fica o link
troca('<h4 style="margin:14px 0 6px">Anexar documento (PDF, imagem, planilha)</h4><input type="file" id="ft_arq" multiple onchange="addDocs(this.files)"><div id="ft_st" style="font-size:12px;color:#555;margin-top:4px"></div>',
      '<p style="font-size:12px;color:#555;margin-top:10px">Documento (PDF, planilha): suba no Google Drive e cole o link acima.</p>')

# Firebase → Firestore do Santa Cruz
i = t.index('async function iniciar(){'); j = t.index('function trocarComp(')
ADAPT = open(sys.argv[3] if len(sys.argv) > 3 else __file__.replace('montar_raiox.py', 'adaptador.js'), encoding='utf-8').read()
t = t[:i] + ADAPT + '\n' + t[j:]


# Programa (10/12/2026): botão ao lado de Fontes e listas, marca P na lista do time, tela própria
import os as _os
_aqui=_os.path.dirname(_os.path.abspath(__file__))
_css=open(_os.path.join(_aqui,'programa.css'),encoding='utf-8').read()
_js=open(_os.path.join(_aqui,'programa.js'),encoding='utf-8').read()
troca('📎 Fontes e listas</button>', '📎 Fontes e listas</button>\n  <button class="cz" onclick="abrirPrograma()" title="Todos os jogadores marcados com P, de todos os times, com filtro por série e por time">📋 Programa</button>')
troca("""<span class="bts"><span class="yt${c.youth?' on':''}\"""", """<span class="bts"><span class="pg${rxNoProg(s,c.pid)?' on':''}" title="Programa: incluir/tirar" onclick="event.stopPropagation();togProg('${k}','${c.pid}')">P</span><span class="yt${c.youth?' on':''}\"""")
troca("""      ${selos(pp,bo)}
      <span class="bts"><span class="pg""", """      ${selos(pp,bo)}${rxNoProg(s,c.pid)?'<span class="pgb" title="No Programa">P</span>':''}
      <span class="bts"><span class="pg""")
# 11/12/2026: card da lista com nome + (idade) + contrato numa linha so. Para caber, a coluna dos jogadores
# alarga ate 46% da tela e fica em 4 por linha (nao passa mais para 5 por linha, que cortava o nome).
troca("const larg=[410,Math.min(480,innerWidth*.30),Math.min(520,innerWidth*.34),Math.min(620,innerWidth*.40)];",
      "const larg=[410,Math.min(480,innerWidth*.30),Math.min(520,innerWidth*.34),Math.min(620,innerWidth*.40),Math.min(720,innerWidth*.46)];")
troca("[larg[3],'ap1 ap2 ap3'],[larg[3],'ap1 ap3 ap2 ap4']", "[larg[3],'ap1 ap2 ap3'],[larg[4],'ap1 ap2 ap3']")
troca('<span class="an">${esc(c.nasc||\'\')}</span></div><span class="no">', '<span class="an">${RX?rxIdade(c)+rxCtLinha(c):esc(c.nasc||\'\')}</span></div><span class="no">')
t=t.replace('</style>', _css+'</style>', 1)
troca('</body>', '<div id="prgOv" class="prg-ov"><div id="prgC"></div></div>\n<script>\n'+_js+'</script>\n</body>')

for proibido in ['BOTAFOGO', 'escudo_botafogo', 'lista-observacao', '<script src="https://www.gstatic.com/firebasejs/10.12.0/firebase-database', 'SAF</i>']:
    if proibido in t: raise SystemExit('sobrou: ' + proibido)
open(dst, 'w', encoding='utf-8').write(t)
print('ok', len(t))
