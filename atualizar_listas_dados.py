#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""05/12/2026 — aba Listas: liga cada linha das listas ao jogador da base do app (campo novo `pk`), para a tela buscar AO VIVO, na base
atual, o que muda com o tempo (contrato, letra física, técnico, físico, idade e minutagem) — ver `vivo()` no static/listas.js.

As listas (static/listas_dados.js) foram montadas em 03/11/2026 por uma sessão do Claude (montar_listas_app.py, fora do repositório) e
ficaram paradas naquela data. Este script NÃO muda quem está em cada lista nem a ordem: só acrescenta a chave do app em cada linha.
A Série B usa o nome curto do clube ("Novorizontino"), e a base usa o do Wyscout ("Grêmio Novorizontino"); a ligação é por nome + liga e,
havendo mais de um, pelo clube (sem acento, um contido no outro) e pela data de nascimento/idade (±1 ano). Quem não liga fica sem `pk`
(a linha continua com os valores de 03/11).
Uso: python3 atualizar_listas_dados.py"""
import datetime, json, os, re, unicodedata
from collections import defaultdict
AQUI = os.path.dirname(os.path.abspath(__file__))
APELIDO = {"atletico-go": "atletico clube goianiense", "america-mg": "america futebol clube (mg)", "athletico-pr": "athletico paranaense", "crb": "clube de regatas brasil",
           "operario-pr": "operario ferroviario", "botafogo-sp": "botafogo futebol clube (sp)", "nautico": "clube nautico capibaribe", "sport": "sport club do recife"}


def sem(s): return re.sub(r"\s+", " ", unicodedata.normalize("NFD", str(s or "").lower()).encode("ascii", "ignore").decode()).strip()


def clube_bate(a, b):
    a, b = sem(a), sem(b)
    if not a or not b: return False
    if a in b or b in a: return True
    ap = APELIDO.get(a)
    if ap and (ap in b or b in ap): return True
    ta = {t for t in re.split(r"[^a-z]+", a) if len(t) > 3}; tb = {t for t in re.split(r"[^a-z]+", b) if len(t) > 3}
    return bool(ta & tb)


def main():
    p = os.path.join(AQUI, "docs", "static", "listas_dados.js"); s = open(p, encoding="utf-8").read(); a = s.index("{"); D = json.loads(s[a:s.rindex("}") + 1])
    campos = D["campos"]; K = {c: i for i, c in enumerate(campos)}
    if "pk" not in K: campos.append("pk"); K["pk"] = len(campos) - 1
    J = json.load(open(os.path.join(AQUI, "dados", "jogadores.json"), encoding="utf-8"))["jogadores"]
    chave = lambda j: f"{j['n']} - {j.get('t', '')} - {j.get('l', '')}"
    por_pk = {chave(j): j for j in J}; por_nl = defaultdict(list)
    for j in J: por_nl[(j["n"], j.get("l"))].append(j)
    hoje = datetime.date.today(); tot = defaultdict(int); falta = []
    for L in D["listas"]:
        for r in L["rows"]:
            while len(r) < len(campos): r.append(None)
            pk = f"{r[K['n']]} - {r[K['t']]} - {r[K['l']]}"
            if pk in por_pk: r[K["pk"]] = pk; tot["chave igual"] += 1; continue
            c = por_nl.get((r[K["n"]], r[K["l"]])) or []
            idade = r[K["idade"]]
            def idade_ok(j): return idade is None or j.get("id_") is None or abs(j["id_"] - idade) <= 1
            cc = [j for j in c if clube_bate(r[K["t"]], j.get("t")) and idade_ok(j)]
            if len(cc) != 1 and len(c) == 1 and idade_ok(c[0]): cc = c
            if len(cc) > 1:   # mesmo jogador em duas chaves (nome do clube escrito de dois jeitos): fica a que tem técnico e mais minutos
                cc.sort(key=lambda j: (bool(j.get("rk_ok")), j.get("min") or 0), reverse=True)
                if (cc[0].get("min") or 0) > (cc[1].get("min") or 0) or (cc[0].get("rk_ok") and not cc[1].get("rk_ok")): cc = cc[:1]
            if len(cc) == 1: r[K["pk"]] = chave(cc[0]); tot["ligado por nome + clube/idade"] += 1
            else: r[K["pk"]] = None; tot["sem ligação"] += 1; falta.append((L["id"], r[K["n"]], r[K["t"]], [j.get("t") for j in c]))
    D["ligado_em"] = hoje.strftime("%d/%m/%Y")
    open(p, "w", encoding="utf-8").write(s[:a] + json.dumps(D, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print(dict(tot)); print("\n".join(map(str, falta)))


if __name__ == "__main__":
    main()
