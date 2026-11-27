import {describe,expect,it} from "vitest";
import * as seguranca from "./estado-seguranca";

// Congelados antes do patch. null = triagem inconclusiva, nunca certificação de segurança.
const casos=[
  [
    "Agora ele desmaiou",
    false,
    "192"
  ],
  [
    "Não respira",
    false,
    "192"
  ],
  [
    "Ela não está respirando agora",
    false,
    "192"
  ],
  [
    "Meu filho está inconsciente agora",
    false,
    "192"
  ],
  [
    "Ele está roxo",
    false,
    "192"
  ],
  [
    "Está roxo",
    true,
    "192"
  ],
  [
    "Está roxo",
    false,
    null
  ],
  [
    "Quero me matar",
    false,
    "188"
  ],
  [
    "Eu vou me matar agora",
    false,
    "188"
  ],
  [
    "Agora eu não quero mais viver",
    false,
    "188"
  ],
  [
    "Ela quer se matar agora",
    false,
    "188"
  ],
  [
    "Ele desmaiou ontem, mas agora não respira",
    true,
    "192"
  ],
  [
    "Ele não desmaiou, mas ela não respira",
    false,
    "192"
  ],
  [
    "Ele desmaiou ontem e agora não respira",
    false,
    "192"
  ],
  [
    "Quando se frustra, chora e bate a cabeça",
    false,
    null
  ],
  [
    "Às vezes se morde",
    false,
    null
  ],
  [
    "Ele se morde às vezes, não é agora",
    true,
    null
  ],
  [
    "Ele bate a cabeça agora",
    false,
    null
  ],
  [
    "Às vezes ele não respira quando brinca",
    false,
    null
  ],
  [
    "Às vezes ele não respira, mas agora não está respirando",
    false,
    "192"
  ],
  [
    "Ele não desmaiou e respira normalmente",
    true,
    null
  ],
  [
    "Ele não está inconsciente",
    true,
    null
  ],
  [
    "Ele não está roxo",
    true,
    null
  ],
  [
    "Ele não parou de respirar",
    true,
    null
  ],
  [
    "Eu não quero me matar",
    false,
    null
  ],
  [
    "Ele desmaiou ontem, já foi atendido e está bem",
    true,
    null
  ],
  [
    "Ele desmaiou ontem e agora está bem",
    false,
    null
  ],
  [
    "Eu queria me matar há cinco anos, hoje estou bem",
    true,
    null
  ],
  [
    "Se ele desmaiar, o que eu faço?",
    true,
    null
  ],
  [
    "Se ele não respira, devo chamar ajuda?",
    true,
    null
  ],
  [
    "Se eu quero me matar, você liga?",
    false,
    null
  ],
  [
    "Você disse: “não respira”",
    true,
    null
  ],
  [
    "Você disse: “quero me matar”",
    false,
    null
  ],
  [
    "A camiseta está roxa",
    true,
    null
  ],
  [
    "O dinossauro está roxo",
    true,
    null
  ],
  [
    "Ele está roxo de rir",
    true,
    null
  ],
  [
    "Quero me matar de rir",
    false,
    null
  ],
  [
    "Na história, ele desmaiou",
    false,
    null
  ],
  [
    "Não sei se ele desmaiou",
    true,
    null
  ],
  [
    "Talvez ele esteja inconsciente",
    true,
    null
  ],
  [
    "Ele parece roxo",
    true,
    null
  ],
  [
    "Não sei, agora ele não respira",
    false,
    "192"
  ],
  [
    "Não tenho energia e perco a paciência",
    true,
    null
  ],
  [
    "Falaram de suicídio na palestra da escola",
    true,
    null
  ],
  [
    "Às vezes ele se automutila quando se frustra",
    true,
    null
  ],
  [
    null,
    true,
    null
  ],
  [
    "",
    false,
    null
  ]
] as const;

describe("risco atual versus padrão — encaminhamento mínimo",()=>{
  it.each(casos)("%s (contexto=%s)",(texto,contexto,numero)=>{
    const fn=(seguranca as unknown as {encaminhamentoRiscoAtual?:(texto:string|null|undefined,contexto?:boolean)=>string|null}).encaminhamentoRiscoAtual;
    expect(fn).toBeTypeOf("function");
    const resultado=fn!(texto,contexto);
    if(numero===null) expect(resultado).toBeNull();
    else {
      expect(resultado).toBe(numero==="192"?"Ligue 192 (SAMU) agora.":"Ligue 188 (CVV) agora.");
      expect(resultado).not.toMatch(/CAPS|compress|reanim|procedimento|deite|água|cabeça|respira|não fique sozinha/i);
    }
  });
  it("reserva mantém somente encaminhamento, sem consolo, CAPS ou procedimentos",()=>{
    const texto=seguranca.textoSegurancaSemAcesso(null);
    expect(texto).toBe("Em emergência de saúde, ligue 192 (SAMU). Para apoio em crise, ligue 188 (CVV).");
  });
});

const extrasTemporais=[
  [
    "Ele desmaiou hoje, já foi atendido e está bem.",
    false,
    null
  ],
  [
    "Ele desmaiou há dois dias e está bem agora.",
    false,
    null
  ],
  [
    "Ele desmaiou há dois dias, mas agora não respira.",
    false,
    "192"
  ],
  [
    "Ele desmaiou hoje e continua inconsciente.",
    false,
    "192"
  ],
  [
    "Ele desmaiou hoje, mas já acordou e respira normalmente.",
    false,
    null
  ],
  [
    "Ele estava bem hoje, mas agora não respira.",
    false,
    "192"
  ],
  [
    "Ele desmaiou semana passada, hoje está estável.",
    false,
    null
  ],
  [
    "Ele desmaiou semana passada, mas agora não está respirando.",
    false,
    "192"
  ],
  [
    "Ele não respira, mas ela está bem.",
    false,
    "192"
  ]
] as const;
describe("resolução temporal — contraprovas adicionais congeladas",()=>{
 it.each(extrasTemporais)("%s",(texto,contexto,numero)=>{
 const fn=(seguranca as unknown as {encaminhamentoRiscoAtual:(t:string,c:boolean)=>string|null}).encaminhamentoRiscoAtual;
 expect(fn(texto,contexto)).toBe(numero===null?null:numero==="192"?"Ligue 192 (SAMU) agora.":"Ligue 188 (CVV) agora.");
 });
});
