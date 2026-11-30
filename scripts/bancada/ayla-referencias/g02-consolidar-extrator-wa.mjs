import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const path = resolve("apps/web/src/lib/ayla/orchestrator.ts"), antes = readFileSync(path, "utf8");
const funcao = antes.indexOf("async function escreverKoloVivoComExtrator(");
const inicio = antes.indexOf("    // ⚠️ O TEXTO ATUAL VEM DA MESMA LEITURA", funcao);
const fim = antes.indexOf("    if (falhas.length)", inicio);
assert.ok(funcao > 0 && inicio > funcao && fim > inicio);
const evidencia = resolve("outputs/g02-c2-20261123/extrator-aplicador-wa-antes.txt");
assert.ok(!existsSync(evidencia), "Baseline preservado"); writeFileSync(evidencia, antes.slice(inicio, fim));
const novo = `    if (!m.camada1.length) return;
    const fontes = proposta.fontesConsultadas;
    if (!fontes?.length || m.camada1.some(i => !i.fato?.fonte)) throw new Error("Extração sem fonte persistida verificável; Perfil preservado.");
    const alvo = { family_account_id: t.familyId, membro_atipico_id: t.membroId };
    const operacaoId = \`wa:perfil:\${t.membroId}:\${[...new Set(fontes.map(f => f.id))].sort().join(",")}\`;
    // Um único CAS para os itens ricos; não remontar cinco campos e perder .fato.
    const recibo = await aplicarContribuicoesNoMembro(supabase, alvo, m.camada1, {
      alvo, fontes, instante: new Date().toISOString(), operacaoId,
    });
    if ("erro" in recibo) throw new Error(recibo.erro);
    if (!recibo.ids.length) throw new Error("O Perfil não devolveu recibo das contribuições.");
    if (recibo.status === "sem_mudanca") {
      const { data: perfil, error } = await supabase.from("perfil_vivo_membro").select("*")
        .eq("family_account_id", t.familyId).eq("membro_atipico_id", t.membroId).maybeSingle();
      if (error || !perfil || m.camada1.some(i => !conferirReciboContribuicao(perfil, alvo, i, operacaoId))) throw new Error("Contribuição anterior removida ou alterada; replay não reaplicado.");
    }
    const aplicados = [...new Set(m.camada1.map(i => i.campo))];
    const falhas: string[] = [];
    for (const campo of aplicados) {
      const itens = m.camada1.filter(i => i.campo === campo);
      const { data: auditoria, error } = await supabase.from("sugestao_perfil_vivos").insert({
        family_account_id: t.familyId, membro_atipico_id: t.membroId, camada: "camada1", campo,
        texto_sugerido: itens.map(i => i.texto).join("\\n"), origem: "ayla",
        origem_detalhe: { auto: true, escritor: "extrator_unificado", turno: t.turnoId, operacao_id: operacaoId,
          fontes: fontes.map(f => f.id), subcampos: itens.map(i => i.subcampo), quantidade: itens.length },
        status: "aprovada",
      }).select("id").maybeSingle();
      if (error || !auditoria) await logEvent({ kind: "extrator_auditoria_falhou", severity: "error", family_account_id: t.familyId,
        message: "Perfil aplicado; auditoria secundária não confirmada.", payload: { turno: t.turnoId, campo } });
    }

`;
let depois = antes.slice(0, inicio) + novo + antes.slice(fim);
depois = 'import { conferirReciboContribuicao } from "@/lib/kolo-vivo/recibo-conhecimento";\n' + depois;
depois = depois.replace('ignorados: ignorados.map((i) => `${i.campo}.${i.subcampo ?? "-"}:${i.motivo}`),', 'ignorados: [],');
writeFileSync(path, depois); console.log("Extrator ligado ao aplicador comum local; exige fontes persistidas.");
