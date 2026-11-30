// Codemod local revisável; nunca usa rede/banco nem muda produção.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const path = resolve("apps/web/src/lib/ayla/orchestrator.ts");
const antes = readFileSync(path, "utf8");
const inicio = antes.indexOf("async function aplicarSugestaoNoMembro(");
const fim = antes.indexOf("/** Lê o texto atual de uma seção", inicio);
assert.ok(inicio > 0 && fim > inicio);
assert.equal(antes.indexOf("async function aplicarSugestaoNoMembro(", inicio + 1), -1);
const evidencia = resolve("outputs/g02-c2-20261123/aplicador-wa-antes.txt");
assert.ok(!existsSync(evidencia), "Baseline preservado; não executar novamente");
writeFileSync(evidencia, antes.slice(inicio, fim));
const novo = `async function aplicarSugestaoNoMembro(
  supabase: SupabaseClient,
  familyId: string,
  membroId: string,
  campo: string,
  texto: string,
  operacao: "adicionar" | "reescrever" = "adicionar",
): Promise<boolean> {
  if (membroCampoStorage(campo) === null) return false;
  try {
    // Compatibilidade sem fonte verificável: guarda legado desconhecido.
    // Não transforma resumo/dedup da Ayla em declaração familiar.
    await aplicarItensNoMembro(supabase, familyId, membroId, [{
      camada: "camada1", campo, texto, operacao,
    }]);
    return true;
  } catch {
    await logEvent({
      kind: "perfil_vivo_escrita_falhou", severity: "error", family_account_id: familyId,
      message: "Atualização não confirmada; Perfil preservado.",
      payload: { membro_atipico_id: membroId, campo },
    });
    return false;
  }
}

`;
writeFileSync(path, 'import { aplicarItensNoMembro, aplicarContribuicoesNoMembro, aplicarItensNaFamilia } from "@/lib/kolo-vivo/incorporar";\n' + antes.slice(0, inicio) + novo + antes.slice(fim));
console.log("Aplicador legado consolidado localmente; baseline preservado.");
