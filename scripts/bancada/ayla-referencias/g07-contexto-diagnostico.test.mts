import { it, expect } from "vitest";
import { writeFileSync } from "node:fs";
import { montarContextoBase, desafiosAtuais } from "../../../apps/web/src/lib/ayla/experimental-contexto";
it("fotografia sintética do orçamento de contexto", () => {
  const dominios = ["sensorial", "nutricional", "comunicacao", "emocional", "foco", "sono", "socializacao", "motor", "rotina", "autonomia", "aprendizado", "escola"];
  const categorias_extras = Object.fromEntries(dominios.map((d,i)=>[d,{texto:`${d.toUpperCase()}-${"x".repeat(Math.max(1,40-d.length-1))}`,atualizado_em:`2026-08-${String(17-i).padStart(2,"0")}T12:00:00.000Z`}]));
  const perfil={categorias_extras};
  const resultado=montarContextoBase({nomeResponsavel:"Ana",membro:{nome:"Léo",data_nascimento:"2019-01-01",diagnosticos_formais:null},perfilVivo:perfil});
  const completo=desafiosAtuais(perfil);
  writeFileSync("outputs/ayla-g07-c2-20261123/contexto-compacto-diagnostico.json",JSON.stringify({resultado,tamanho:resultado.bloco.length,completo,tamanhoDesafios:completo.join("\n- ").length},null,2));
  expect(completo).toHaveLength(12);
});
