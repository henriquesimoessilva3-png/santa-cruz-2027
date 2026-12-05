#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""05/12/2026 — contrato de quem NÃO tem Footlink (estrangeiros e brasileiros fora do Brasil): entra a data de contrato do Wyscout do
recorte mais novo e o consenso é decidido de novo pela MESMA regra do buscador do Portal Ranking (contrato_consenso.decidir, importado
da pasta do Portal, só leitura — a regra não é copiada para cá).

O que este script NÃO faz: ler de novo Transfermarkt, TransferRoom, SofaScore, Capology e FotMob. Essa é a varredura do Portal Ranking;
enquanto ela não rodar, essas fontes ficam com a data que a base já tinha — e, pela regra, onde a TransferRoom ou o Transfermarkt têm
data, são eles que decidem. Por isso a data do Wyscout só muda o contrato de quem depende dela.
Conferência da regra: aplicada aos 29.305 jogadores sem Footlink da base, devolve a mesma data do app em 29.282 (99,9%).
Uso: python3 atualizar_contrato_wyscout.py <ref_<recorte>_completo.csv.gz> <pasta com contrato_consenso.py> <recorte>"""
import json, os, re, sys
from collections import defaultdict, Counter
import pandas as pd
AQUI = os.path.dirname(os.path.abspath(__file__))


def main(arq_ref, pasta_cc, periodo):
    sys.path.insert(0, pasta_cc); import contrato_consenso as CC
    N = pd.read_csv(arq_ref, low_memory=False, usecols=["Player", "Team", "Team within selected timeframe", "liga", "Age", "Contract expires"])
    p = os.path.join(AQUI, "dados", "jogadores.json"); base = json.load(open(p, encoding="utf-8")); J = base["jogadores"]
    por_tw, por_at, por_nl = defaultdict(list), defaultdict(list), defaultdict(list)
    for r in N.to_dict("records"):
        n = r.get("Player")
        if not isinstance(n, str): continue
        n = n.strip(); tw = str(r.get("Team within selected timeframe") or "").strip(); at = str(r.get("Team") or "").strip()
        por_tw[(n, tw, r["liga"])].append(r); por_at[(n, at, r["liga"])].append(r); por_nl[(n, r["liga"])].append(r)
    nb = Counter((j["n"], j.get("l", "")) for j in J); c = Counter(); ex = []
    for j in J:
        src = dict(j.get("src") or {}); l = j.get("l", "")
        if "footlink" in src or l.startswith("Brasil") or "manual" in src: continue
        cand = por_tw.get((j["n"], j.get("t", ""), l)) or por_at.get((j["n"], j.get("t", ""), l)) or []
        if not cand:
            cand = por_nl.get((j["n"], l)) or []
            try: ok = len(cand) == 1 and nb[(j["n"], l)] == 1 and j.get("id_") is not None and abs(float(cand[0].get("Age")) - j["id_"]) <= 1
            except (TypeError, ValueError): ok = False
            cand = cand if ok else []
        if len(cand) != 1: continue
        d = cand[0].get("Contract expires")
        if not isinstance(d, str) or not re.match(r"^\d{4}-\d{2}-\d{2}", d): c["Wyscout sem data"] += 1; continue
        d = d[:10]
        if src.get("wyscout") == d: c["Wyscout igual ao que a base tinha"] += 1; continue
        c["Wyscout com data nova"] += 1; src["wyscout"] = d
        rec = {"league": l, "On loan": bool(j.get("emp"))}; rec.update({"src_" + k: v for k, v in src.items()})
        r = CC.decidir(rec); j["src"] = src; antes = j.get("ct") or ""
        if r["data"][:10] == antes: c["  contrato não muda (outra fonte decide)"] += 1; continue
        j["ct"] = r["data"][:10]; j["ctc"] = r["confianca"]; j["ctf"] = list(r.get("fontes") or []); j["ct_rec"] = "wyscout " + periodo; j["ct_antes"] = antes
        c["  contrato mudou"] += 1; c["    " + ("estendeu" if j["ct"] > antes else "encurtou")] += 1
        if len(ex) < 40: ex.append(f"{j['n']} - {j.get('t')} - {l}: {antes or '—'} -> {j['ct']} ({j['ctc']})")
    json.dump(base, open(p, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(dict(c)); print("\n".join(ex))


if __name__ == "__main__":
    main(*sys.argv[1:4])
