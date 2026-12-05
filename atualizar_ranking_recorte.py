#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""05/12/2026 — notas do ranking, indicadores da ficha (valor, média e melhor da coorte), valor de mercado, peso e altura do recorte mais
novo do Ranking, por cima da base, sem trocar a chave de ninguém (Henrique: "Nota do ranking: pega do último ranking. Média da liga
também já pode atualizar").

Vale só para quem o atualizar_tecnico_recorte.py já passou para este recorte (tec_rec = recorte): é o mesmo casamento (nome + clube da
temporada ou atual + liga; clube mudou na liga só com nome único dos dois lados e idade ±1). Para esses:
  - se o jogador está no rankings_<recorte>.json: notas (Overall, ofensivo, defensivo, passe, DGP, bola parada, goleiro), posição no
    ranking e os atalhos técnicos da base, com rk_rec = recorte; quem não está no ranking novo (minutagem abaixo do corte da liga) fica
    com as notas que tinha;
  - valor de mercado e peso do Wyscout do recorte; altura só quando a base não tinha;
  - indicadores da ficha (dados/kpis/<POS>.json): as linhas do recorte novo entram no lugar das antigas e o arquivo ganha `rec`
    (chave -> recorte) para a ficha dizer de que período é cada jogador. Quem não foi achado continua com as linhas de ago26.
Uso: python3 atualizar_ranking_recorte.py <ref_<recorte>_completo.csv.gz> <rankings_<recorte>.json> <kpis.json do recorte> <recorte>
     (o kpis.json sai de Santa Cruz V2/atualizacao_dez26/r2_kpis_dez26.py; tudo só leitura do Portal Ranking)"""
import json, os, sys
from collections import defaultdict, Counter
import pandas as pd
AQUI = os.path.dirname(os.path.abspath(__file__))


def num(v, casas=None):
    try:
        f = float(v)
    except (TypeError, ValueError):
        return None
    if f != f: return None
    if casas is not None: f = round(f, casas)
    return int(f) if f == int(f) else f


NOTAS = (("rk", "rank", None), ("ov", "overall", 1), ("ofe", "overall_offensive", 1), ("def", "overall_deffensive", 1), ("pas", "overall_pass", 1), ("dgp", "overall_dgp", 1),
         ("gk", "overall_gk", 1), ("bp", "overall_bola_parada", 1), ("fis", "phy_score", 1), ("obr", "obr_score", 1), ("drb", "Successful dribbles per 90", 2),
         ("prog", "Progressive runs per 90", 2), ("aer", "Aerial duels won, %", 1), ("ddef", "Defensive duels won, %", 1), ("pas%", "Accurate passes, %", 1),
         ("cru%", "Accurate crosses, %", 1), ("gols", "Non-penalty goals per 90", 2), ("xa", "xA per 90", 2), ("gk_sai", "gk_exits_per_90", 2),
         ("gk_evi", "gk_prevented_goals_per_90", 2), ("gk_def", "gk_save_rate_pct", 1), ("gk_pas", "gk_accurate_passes_pct", 1), ("cs", "Clean sheets", None))


def main(arq_ref, arq_rk, arq_kpis, periodo):
    N = pd.read_csv(arq_ref, low_memory=False, usecols=["Player", "Team", "Team within selected timeframe", "liga", "Age", "Market value", "Height", "Weight", "Position"])
    RK = {r["primary_key"]: r for r in json.load(open(arq_rk, encoding="utf-8"))}
    KP = json.load(open(arq_kpis, encoding="utf-8"))
    p = os.path.join(AQUI, "dados", "jogadores.json"); base = json.load(open(p, encoding="utf-8")); J = base["jogadores"]
    por_tw, por_at, por_nl = defaultdict(list), defaultdict(list), defaultdict(list)
    for r in N.to_dict("records"):
        n = r.get("Player")
        if not isinstance(n, str): continue
        n = n.strip(); tw = str(r.get("Team within selected timeframe") or "").strip(); at = str(r.get("Team") or "").strip()
        por_tw[(n, tw, r["liga"])].append(r); por_at[(n, at, r["liga"])].append(r); por_nl[(n, r["liga"])].append(r)
    nb = Counter((j["n"], j.get("l", "")) for j in J); c = Counter(); par = {}
    for j in J:
        if j.get("tec_rec") != periodo: continue
        pk = f"{j['n']} - {j.get('t', '')} - {j.get('l', '')}"; l = j.get("l", "")
        cand = por_tw.get((j["n"], j.get("t", ""), l)) or por_at.get((j["n"], j.get("t", ""), l)) or []
        if not cand:
            cand = por_nl.get((j["n"], l)) or []
            ok = len(cand) == 1 and nb[(j["n"], l)] == 1 and j.get("id_") is not None and num(cand[0].get("Age")) is not None and abs(num(cand[0].get("Age")) - j["id_"]) <= 1
            cand = cand if ok else []
        if len(cand) != 1: c["sem par (não devia acontecer)"] += 1; continue
        r = cand[0]; c["no recorte"] += 1
        mv = num(r.get("Market value")); pe = num(r.get("Weight")); al = num(r.get("Height"))
        if mv and mv != j.get("mv"): j["mv"] = mv; c["valor de mercado mudou"] += 1
        if pe: j["peso"] = pe
        if al and not j.get("alt"): j["alt"] = al; c["altura que faltava"] += 1
        rpk = f"{str(r['Player']).strip()} - {str(r.get('Team within selected timeframe') or '').strip()} - {r['liga']}"
        k = RK.get(rpk)
        if not k: c["fora do ranking novo (fica a nota antiga)" if j.get("rk_ok") else "fora do ranking novo e sem nota"] += 1; continue
        par[pk] = rpk; c["nota do ranking nova" + ("" if j.get("rk_ok") else " (não tinha)")] += 1
        j["rk_ok"] = 1; j["rk_rec"] = periodo
        if isinstance(k.get("Position"), str) and k["Position"]: j["pw"] = k["Position"]
        for campo, col, casas in NOTAS:
            v = num(k.get(col), casas)
            if v is not None: j[campo] = v
            elif campo in j and campo not in ("fis", "obr"): del j[campo]
    json.dump(base, open(p, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    # indicadores da ficha, por posição
    pos_de = {f"{j['n']} - {j.get('t', '')} - {j.get('l', '')}": j["p"] for j in J}; novos = defaultdict(dict)
    for pk, rpk in par.items():
        ls = KP["jogadores"].get(rpk)
        if ls: novos[pos_de[pk]][pk] = ls
    tot = 0
    for pos, mapa in sorted(novos.items()):
        arq = os.path.join(AQUI, "dados", "kpis", pos + ".json")
        F = json.load(open(arq, encoding="utf-8")) if os.path.exists(arq) else {"periodo": periodo, "kpis": [], "jogadores": {}}
        ix = {tuple(nm): i for i, nm in enumerate(F["kpis"])}
        def idn(i):
            nm = tuple(KP["kpis"][i])
            if nm not in ix: ix[nm] = len(F["kpis"]); F["kpis"].append(list(nm))
            return ix[nm]
        rec = F.get("rec") or {}
        for pk, ls in mapa.items():
            F["jogadores"][pk] = [[idn(l[0])] + l[1:] for l in ls]; rec[pk] = periodo
        F["rec"] = rec; tot += len(mapa)
        for d in ("dados", os.path.join("docs", "dados")):
            json.dump(F, open(os.path.join(AQUI, d, "kpis", pos + ".json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
        print(f"  kpis {pos}: {len(mapa)} do {periodo} de {len(F['jogadores'])}")
    print(dict(c)); print("indicadores da ficha trocados:", tot)


if __name__ == "__main__":
    main(*sys.argv[1:5])
