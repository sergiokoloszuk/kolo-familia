#!/usr/bin/env python3
"""Monta docs/ayla/skills a partir do pacote curado.

Lê o documento geral (85 unidades, que já incorporam o pacote de 78,
o manual v02 e a releitura da pós) e o export das boas práticas.
Não relê o livro. Não copia unidade marcada só como Core.
Não grava versão de conversa das BPs: o confronto de comunicação
marcou várias como fora da voz.

Uso: python3 scripts/montar-docs-skills-ayla.py /caminho/do/pacote
"""
from __future__ import annotations

import json
import sys
from collections import defaultdict
from pathlib import Path

SKILLS = [
    "emocional",
    "rotina",
    "sensorial",
    "comunicacao",
    "sono",
    "meu_bem_estar",
    "aprendizado",
    "foco",
    "nutricional",
    "socializacao",
    "autonomia",
    "motor",
    "imitacao",
]
CORE = "transversal (Core)"
RAIZ = Path(__file__).resolve().parents[1]
SAIDA = RAIZ / "docs" / "ayla" / "skills"


def linhas(valor) -> list[str]:
    if valor is None:
        return []
    if isinstance(valor, str):
        texto = valor.strip()
        return [texto] if texto else []
    if isinstance(valor, list):
        saida = []
        for item in valor:
            saida.extend(linhas(item))
        return saida
    return [str(valor).strip()]


def fontes_de(unidade: dict) -> str:
    vistas = []
    for fonte in unidade.get("fontes") or []:
        nome = fonte.get("fonte") or "?"
        local = fonte.get("localizador") or ""
        rotulo = f"{nome} {local}".strip()
        if rotulo not in vistas:
            vistas.append(rotulo)
    return "; ".join(vistas)


def bloco_unidade(unidade: dict) -> str:
    tambem_core = CORE in (unidade.get("skillsExistentes") or [])
    partes = [
        f"### {unidade['id']} — {unidade['titulo'].strip()}",
        "",
        f"- Quando consultar: {unidade.get('quandoConsultar') or '—'}",
    ]
    if unidade.get("notaEtaria"):
        partes.append(f"- Idade: {unidade['notaEtaria']}")
    if unidade.get("publico"):
        partes.append(f"- Público: {unidade['publico']}")
    ensina = linhas(unidade.get("conteudoParafraseado"))
    if ensina:
        partes.append("- O que ensina:")
        partes.extend(f"  - {item}" for item in ensina)
    evitar = linhas(unidade.get("oQueEvitar"))
    if evitar:
        partes.append("- O que não fazer:")
        partes.extend(f"  - {item}" for item in evitar)
    if unidade.get("quandoNaoAplicar"):
        partes.append(f"- Não aplicar quando: {unidade['quandoNaoAplicar']}")
    if unidade.get("limitesProfissionais"):
        partes.append(f"- Limite profissional: {unidade['limitesProfissionais']}")
    if tambem_core:
        partes.append("- O princípio geral desta unidade permanece no Core. Aqui fica só o que esta skill acrescenta.")
    if unidade.get("requerRevisaoKarina"):
        partes.append("- Esta unidade pede revisão da Karina antes de qualquer uso com família.")
    partes.append(f"- Proveniência da unidade: {fontes_de(unidade) or '—'}")
    partes.append("")
    return "\n".join(partes)


def bloco_bp(bp: dict) -> str:
    codigo = bp.get("codigo_externo") or bp["id"][:8]
    tem = "sim" if linhas(bp.get("crencas_adulto")) else "não"
    # Título e versão conversa ficam de fora: o confronto marcou esse texto fora da voz.
    return f"- `{codigo}` — crença registrada na ficha: {tem}"


def cabecalho(skill: str, unidades: list[dict], bps: list[dict]) -> str:
    ids = ", ".join(u["id"] for u in unidades)
    bri = [u["id"] for u in unidades if u["id"].startswith("K-BRI")]
    return "\n".join([
        f"# Skill {skill}",
        "",
        "status: PENDENTE-APROVACAO-KARINA",
        "",
        "Não publicar. Não recitar este cabeçalho, os códigos nem as fontes para a família.",
        "Conhecimento em linguagem neutra. Frase entre aspas, quando houver, é exemplo de fala, não roteiro.",
        "Sem boneco, personagem ou descrição de cena: só o que o conteúdo ensina e por quê.",
        "",
        "## Proveniência",
        "",
        "- `pos_v02/out/DOCUMENTO_GERAL_CONHECIMENTOS_AYLA_v01.json` — 85 unidades. Incorpora `PACOTE_CONHECIMENTOS_AYLA_v01` (78), o manual v02 e a releitura da pós (A00–A06). As 24 unidades só do Core não entram aqui.",
        "- `boas-praticas/BOAS_PRATICAS_AYLA_CODEX_atual.txt` — export somente leitura de 26/11/2026, 372 ativas. Entra só o código e se a ficha tem crença. Título, quando usar e versão conversa ficam de fora: o confronto marcou esse texto fora da voz.",
        "- `comunicacao/MATERIAL_CONHECIMENTO_COMUNICACAO_v04.md` e `regulacao/MATERIAL_CONHECIMENTO_REGULACAO_v03.md` — lidos na curadoria. Os ensinamentos já repartidos estão nas unidades K abaixo. Este arquivo não copia estágios narrados, metáfora de casa nem anexo de reescrita.",
        "- `comunicacao/CONFRONTO_MATERIAL_A_BPS_COMUNICACAO_v02.md` — mapeia BPs de comunicação fora da voz. As reescritas propostas não entram até a Karina aplicar.",
        "- `manual_v02/RESUMO_POR_SKILL_MANUAL_v01.md` e `pos_v02/out/RESUMO_POR_SKILL_DOCUMENTO_GERAL_v01.md` — índice da repartição; o texto usado é o da unidade.",
        "",
        f"Unidades desta skill: {ids or 'nenhuma'}.",
        f"Brincadeiras (K-BRI) nesta skill: {', '.join(bri) or 'nenhuma'}.",
        f"Boas práticas com `skills_relacionadas` contendo `{skill}`: {len(bps)}.",
        "",
    ])


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit("uso: python3 scripts/montar-docs-skills-ayla.py /caminho/do/pacote")
    pacote = Path(sys.argv[1])
    geral = json.loads((pacote / "pos_v02/out/DOCUMENTO_GERAL_CONHECIMENTOS_AYLA_v01.json").read_text())
    bps = json.loads((pacote / "boas-praticas/BOAS_PRATICAS_AYLA_CODEX_atual.txt").read_text())["boas_praticas"]
    por_skill: dict[str, list[dict]] = defaultdict(list)
    so_core = []
    for unidade in geral["unidades"]:
        skills = [s for s in (unidade.get("skillsExistentes") or []) if s != CORE]
        if not skills:
            so_core.append(unidade["id"])
            continue
        for skill in skills:
            if skill in SKILLS:
                por_skill[skill].append(unidade)
    bp_por: dict[str, list[dict]] = defaultdict(list)
    fora = defaultdict(int)
    for bp in bps:
        relacionadas = bp.get("skills_relacionadas") or []
        entrou = False
        for skill in relacionadas:
            if skill in SKILLS:
                bp_por[skill].append(bp)
                entrou = True
            elif skill:
                fora[skill] += 1
        if not entrou and relacionadas:
            pass
    SAIDA.mkdir(parents=True, exist_ok=True)
    tabela = ["| skill | unidades | fontes da unidade | BPs | crenças na ficha | K-BRI | caracteres | status |",
              "|---|---:|---|---:|---:|---|---:|---|"]
    for skill in SKILLS:
        unidades = por_skill.get(skill, [])
        praticas = bp_por.get(skill, [])
        if not unidades and not praticas:
            tabela.append(f"| {skill} | 0 | — | 0 | 0 | — | 0 | vazio |")
            continue
        fontes = sorted({f.get("fonte") for u in unidades for f in (u.get("fontes") or []) if f.get("fonte")})
        corpo = [cabecalho(skill, unidades, praticas), "## O que esta skill ensina", ""]
        for unidade in unidades:
            corpo.append(bloco_unidade(unidade))
        corpo.append("## Boas práticas ativas mapeadas")
        corpo.append("")
        if praticas:
            corpo.append("Índice por código. O texto da BP não entra neste documento.")
            corpo.append("")
            for bp in praticas:
                corpo.append(bloco_bp(bp))
            corpo.append("")
        else:
            corpo.append("Nenhuma boa prática ativa traz esta skill em `skills_relacionadas`.")
            corpo.append("")
        texto = "\n".join(corpo).rstrip() + "\n"
        (SAIDA / f"{skill}.md").write_text(texto)
        bri = [u["id"] for u in unidades if u["id"].startswith("K-BRI")]
        crencas = sum(1 for bp in praticas if linhas(bp.get("crencas_adulto")))
        tabela.append(
            f"| {skill} | {len(unidades)} | {', '.join(fontes) or '—'} | {len(praticas)} | {crencas} | {', '.join(bri) or '—'} | {len(texto)} | PENDENTE-APROVACAO-KARINA |"
        )
    vazias = [skill for skill in SKILLS if skill not in por_skill and skill not in bp_por]
    indice = [
        "# Skills da Ayla — montagem PENDENTE-APROVACAO-KARINA",
        "",
        "Gerado por `scripts/montar-docs-skills-ayla.py` a partir do pacote curado.",
        "Unidades só do Core ficam de fora: " + ", ".join(so_core) + ".",
        "",
        "Skills sem unidade e sem BP neste pacote: " + (", ".join(vazias) if vazias else "nenhuma."),
        "",
        "BPs com skill fora das 13 (não viraram documento): "
        + ", ".join(f"{nome} ({qtde})" for nome, qtde in sorted(fora.items()))
        + ".",
        "",
        *tabela,
        "",
    ]
    (SAIDA / "INDICE.md").write_text("\n".join(indice))
    print((SAIDA / "INDICE.md").read_text())


if __name__ == "__main__":
    main()
