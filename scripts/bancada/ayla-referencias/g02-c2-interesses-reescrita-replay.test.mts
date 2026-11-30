import { afterAll, expect, it } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { lerInteressesPerfil, contextoInteressesPerfil } from "../../../apps/web/src/lib/kolo-vivo/interesses";
import type { DominioConhecimentoV1 } from "../../../apps/web/src/lib/kolo-vivo/conhecimento";
const pasta="outputs/g02-c2-interesses-reescrita-20261123";
const baseline=JSON.parse(readFileSync(`${pasta}/baseline.json`,"utf8")) as {provas:Array<{caso:string;conhecimento?:DominioConhecimentoV1}>};
const casos=baseline.provas.filter((p):p is typeof p&{conhecimento:DominioConhecimentoV1}=>Boolean(p.conhecimento)),provas:unknown[]=[];
for(const p of casos)it(`replay exato do estado canônico pré-correção: ${p.caso}`,()=>{
 const k=p.conhecimento,alvo=k.contribuicoes[0].alvo,antes=structuredClone(k),campo=p.caso.startsWith("como_e")?"como_e":"gostos";
 const perfil={...alvo,como_e:campo==="como_e"?{conhecimento:k}:undefined,categorias_extras:campo==="gostos"?{gostos:{conhecimento:k}}:{}};
 const r=lerInteressesPerfil(perfil,{alvo:{familyId:alvo.family_account_id,membroId:alvo.membro_atipico_id!},agora:new Date("2026-11-23T20:00:00Z")});
 const naoAplicada=k.contribuicoes.find(c=>c.reescrita_aplicada===false)!;
 expect(r.atuaisConfirmados.some(i=>i.valor===naoAplicada.valor)).toBe(false);expect(r.evitados.some(i=>i.valor===naoAplicada.valor)).toBe(false);
 expect(r.semConfirmacao.find(i=>i.valor===naoAplicada.valor)).toMatchObject({motivo:"reescrita_nao_aplicada",fonte:naoAplicada.fonte,fonteEm:naoAplicada.fonte?.em});
 expect(k).toEqual(antes);expect(contextoInteressesPerfil(r)).toContain("atualização não aplicada automaticamente");provas.push({caso:p.caso,leitura:r,contexto:contextoInteressesPerfil(r)});
});
afterAll(()=>{expect(casos).toHaveLength(3);writeFileSync(`${pasta}/depois-replay.json`,JSON.stringify({estado:"MESMAS3 CONTRAPROVAS: envelope congelado do baseline reutilizado sem recriar fatos",rede:false,modelo:false,producao:false,baselineSha256:createHash("sha256").update(readFileSync(`${pasta}/baseline.json`)).digest("hex"),provas},null,2)+"\n");});
