import { afterAll, describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { lerDominioConhecimento, reduzirContribuicoes } from "../../../apps/web/src/lib/kolo-vivo/conhecimento";
import { lerInteressesPerfil, contextoInteressesPerfil } from "../../../apps/web/src/lib/kolo-vivo/interesses";
import type { FatoAceito, FonteFato } from "../../../apps/web/src/lib/conhecimento/fato";
const alvo={family_account_id:"familia",membro_atipico_id:"mila"},agora="2026-11-23T20:00:00Z",op={alvo:{familyId:"familia",membroId:"mila"},agora:new Date(agora)},provas:unknown[]=[];
function preparar(campo:"como_e"|"gostos",subcampo:string|null,primeiro="trens",segundo="dinossauros",dataPrimeiro="2026-11-20T12:00:00Z",dataSegundo="2026-11-10T12:00:00Z",operacao:"adicionar"|"reescrever"="reescrever"){
 let conhecimento=lerDominioConhecimento({},alvo,campo).conhecimento;
 for(const [i,valor,em] of [[0,primeiro,dataPrimeiro],[1,segundo,dataSegundo]] as const){
  const fonte:FonteFato={id:`fonte${i}`,alvo,papel:"familia",em,texto:`Hoje ela ${subcampo==="nao_gosta"?"não gosta":"gosta"} de ${valor}.`};
  const fato:FatoAceito={habilidade_id:subcampo?`${campo}.${subcampo}`:campo,campo,subcampo,camada:"camada1",colecao:campo==="como_e"?"temas":null,valor,operacao,citacao:valor,inferido:false,fonte,natureza:"relato",certeza:"afirmada",temporalidade:"atual",procedencia:{por:"familia",via:"web_conversa",em:agora}};
  conhecimento=reduzirContribuicoes(conhecimento,[{tipo:"registrar",fato}],{alvo,fontes:[fonte],instante:agora,operacaoId:`operacao${i}`});
 }
 return{...alvo,como_e:campo==="como_e"?{conhecimento}:undefined,categorias_extras:campo==="gostos"?{gostos:{conhecimento}}:{},conhecimento};
}
afterAll(()=>{const pasta="outputs/g02-c2-interesses-reescrita-20261123";mkdirSync(pasta,{recursive:true});const path=`${pasta}/baseline.json`;if(existsSync(path))throw Error("Baseline congelado");writeFileSync(path,JSON.stringify({estado:"DIAGNÓSTICO PRÉ-CORREÇÃO: flag false ainda lida como atual/evitação; fonte recente <90 dias",rede:false,producao:false,modelo:false,arquivos:["apps/web/src/lib/kolo-vivo/interesses.ts","apps/web/src/lib/kolo-vivo/interesses.test.ts","apps/web/src/lib/kolo-vivo/conhecimento.ts"].map(path=>({path,sha256:createHash("sha256").update(readFileSync(path)).digest("hex")})),provas},null,2)+"\n");});
describe("baseline flag de reescrita não aplicada no leitor",()=>{
 it.each([["como_e",null],["gostos","hiperfocos"]] as const)("%s: fonte antiga dentro90dias não substitui no reducer, mas ainda vira interesse atual",(campo,subcampo)=>{const p=preparar(campo,subcampo),r=lerInteressesPerfil(p,op);expect(p.conhecimento.contribuicoes[1].reescrita_aplicada).toBe(false);expect(r.atuaisConfirmados.map(i=>i.valor)).toContain("dinossauros");expect(r.atuaisConfirmados.map(i=>i.valor)).toContain("trens");provas.push({caso:`${campo}_false_como_atual`,conhecimento:p.conhecimento,leitura:r,contexto:contextoInteressesPerfil(r)});});
 it("negativa não aplicada ainda entra como nova evitação",()=>{const p=preparar("gostos","nao_gosta","tinta","guache"),r=lerInteressesPerfil(p,op);expect(p.conhecimento.contribuicoes[1].reescrita_aplicada).toBe(false);expect(r.evitados.map(i=>i.valor)).toContain("guache");provas.push({caso:"gosto_negativo_false_como_evitacao",conhecimento:p.conhecimento,leitura:r});});
 it("controle: reescrita verdadeira recente e adição sem flag continuam atuais",()=>{const p=preparar("como_e",null,"trens","dinossauros","2026-11-10T12:00:00Z","2026-11-22T12:00:00Z"),r=lerInteressesPerfil(p,op);expect(p.conhecimento.contribuicoes[1].reescrita_aplicada).toBe(true);expect(r.atuaisConfirmados.map(i=>i.valor)).toEqual(["dinossauros"]);const a=preparar("gostos","hiperfocos","trens","dinossauros",undefined,undefined,"adicionar"),ar=lerInteressesPerfil(a,op);expect(a.conhecimento.contribuicoes.every(c=>c.reescrita_aplicada===null)).toBe(true);expect(ar.atuaisConfirmados).toHaveLength(2);provas.push({caso:"controle_true_e_null",leitura:r,adicoes:ar});});
});
