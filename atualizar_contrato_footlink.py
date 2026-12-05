#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""05/12/2026 — fim de contrato pelo Footlink mais novo, por cima do contrato que a base do app já tinha (pedido do Henrique: ranking novo).

O buscador de contratos do Portal Ranking (base_fontes_ago26.csv, de 24/11) não foi regerado depois do Footlink de 04/12. Este script lê o
arquivo do Footlink direto (só leitura) e usa do buscador APENAS a ligação já conferida lá: chave do jogador -> link do atleta no Footlink.
  - a data usada é o `contrato_efetivo` do Footlink (contrato com o clube dono), a mesma que o buscador usa (confere em 3.130 de 3.168);
  - para jogador com Footlink a fonte vigente é o Footlink (regra do Henrique: brasileiro, prioridade Footlink): ct = data do Footlink;
  - confiança: "alta" se as outras fontes guardadas dizem o mesmo, "conflito" se alguma diverge, "baixa" se o Footlink é a única;
  - quem não aparece mais no arquivo novo (saiu do elenco no Footlink) NÃO é tocado; jogador novo no Footlink sem ligação no buscador também não;
  - o que mudou ganha ct_rec = "footlink <data do arquivo>" e ct_antes (a data que estava).
Não cruza com Transfermarkt, TransferRoom etc. de novo: isso é do buscador, quando ele for regerado.
Uso: python3 atualizar_contrato_footlink.py <footlink_AAAAMMDD_*.json> <buscador_links_footlink.csv>"""
import csv, datetime, json, os, sys
from collections import Counter
AQUI = os.path.dirname(os.path.abspath(__file__))


def iso(d):
    try: return datetime.datetime.strptime(d, "%d/%m/%Y").strftime("%Y-%m-%d")
    except Exception: return ""


def main(arq_fl, arq_links):
    FL = json.load(open(arq_fl, encoding="utf-8")); quando = str(FL.get("gerado_em"))[:10]
    por_link = {}
    for x in FL["jogadores"]:
        d = iso(x.get("contrato_efetivo"))
        if d: por_link.setdefault(x["link_footlink"], set()).add(d)
    link = {r["primary_key"]: r["Link Footlink"] for r in csv.DictReader(open(arq_links, encoding="utf-8")) if r["Link Footlink"]}
    p = os.path.join(AQUI, "dados", "jogadores.json"); base = json.load(open(p, encoding="utf-8")); c = Counter(); ex = []
    for j in base["jogadores"]:
        pk = f"{j['n']} - {j.get('t', '')} - {j.get('l', '')}"; lk = link.get(pk)
        if not lk: continue
        ds = por_link.get(lk)
        if not ds: c["saiu do elenco no Footlink (não mexe)"] += 1; continue
        if len(ds) > 1: c["duas datas para o mesmo atleta (não mexe)"] += 1; continue
        d = next(iter(ds)); src = dict(j.get("src") or {}); antes = j.get("ct") or ""
        if src.get("footlink") == d and antes == d: c["igual"] += 1; continue
        src["footlink"] = d; outras = {v for k, v in src.items() if k != "footlink" and v}
        j["src"] = src; j["ct"] = d; j["ctc"] = "baixa" if not outras else "alta" if outras == {d} else "conflito"
        j["ctf"] = sorted(k for k, v in src.items() if v == d); j["ct_rec"] = "footlink " + quando; j["ct_antes"] = antes
        c["mudou"] += 1; c["  " + ("renovou/estendeu" if d > antes else "encurtou" if antes else "não tinha data")] += 1
        if len(ex) < 400: ex.append((pk, antes, d))
    json.dump(base, open(p, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(dict(c)); print("\n".join(f"{a}: {b or '—'} -> {d}" for a, b, d in ex[:400]))


if __name__ == "__main__":
    main(*sys.argv[1:3])
