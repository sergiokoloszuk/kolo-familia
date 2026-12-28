import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const CLIENTE = readFileSync(
  resolve(process.cwd(), "src/app/(preview)/teste-gratis/demonstracao.tsx"),
  "utf8",
);
const PAGINA = readFileSync(
  resolve(process.cwd(), "src/app/(preview)/teste-gratis/page.tsx"),
  "utf8",
);
const ESTILO = readFileSync(
  resolve(process.cwd(), "src/app/(preview)/teste-gratis/teste-gratis.module.css"),
  "utf8",
);
const CANDIDATA = readFileSync(
  resolve(process.cwd(), "src/lib/demo/candidata-publica.ts"),
  "utf8",
);
const CONTEXTO = readFileSync(
  resolve(process.cwd(), "src/lib/demo/contexto.ts"),
  "utf8",
);
const REGRAS = readFileSync(
  resolve(process.cwd(), "src/lib/demo/regras.ts"),
  "utf8",
);
const CONTRATO = readFileSync(
  resolve(process.cwd(), "src/lib/conducao/contrato-orientacao.ts"),
  "utf8",
);
const SERVICO = readFileSync(
  resolve(process.cwd(), "src/lib/demo/servico.ts"),
  "utf8",
);
const SIMULADOR_ADMIN = readFileSync(
  resolve(process.cwd(), "src/app/admin/demonstracao/simulador-demo.tsx"),
  "utf8",
);

describe("jornada pública da Demo", () => {
  it("pede e-mail somente na assinatura e não duplica a marca no título", () => {
    expect(CLIENTE).not.toContain("<span>E-mail</span>");
    expect(CLIENTE).not.toContain("const [email, setEmail]");
    expect(CLIENTE).toContain('chamar("codigo", { nome, whatsapp, aceite })');
    expect(PAGINA).toContain('title: "Teste grátis com a Ayla"');
    expect(PAGINA).not.toContain('title: "Teste grátis com a Ayla · Kolo Família"');
  });

  it("distingue falha de configuração antes de afirmar que houve envio", () => {
    expect(CLIENTE).toContain("configuracao_insegura");
    expect(CLIENTE).toContain("Nenhum código foi enviado");
  });

  it("tem começo, meio e fim satisfeito sempre acessível", () => {
    expect(CLIENTE).toContain("Só o contexto que muda a ajuda");
    expect(CLIENTE).toContain("Sua conversa com a Ayla");
    expect(CLIENTE).toContain("Já me ajudou · quero meu resumo");
    expect(CLIENTE).toContain("Ver meu resumo");
    expect(CLIENTE).toContain("Isso se parece com o que acontece por aí?");
    expect(CLIENTE).toContain("Isso cabe na rotina de vocês hoje?");
    expect(CLIENTE).toContain("Este tipo de orientação personalizada seria útil no dia a dia de vocês?");
  });

  it("em segurança interrompe a jornada comercial e mantém o estado após recarregar", () => {
    expect(CLIENTE).toContain('tipoTurno !== "seguranca"');
    expect(CLIENTE).toContain('tipoTurno === "seguranca" ?');
    expect(CLIENTE).toContain("Agora, o cuidado vem primeiro.");
    expect(CLIENTE).toContain("tipoTurno?: TipoTurnoDemo");
    expect(CLIENTE).toContain('const tipoRetomado = r.tipoTurno ?? sessao.tipoTurno ?? "orientacao"');
    expect(CLIENTE).toContain('if (tipoRetomado === "seguranca") setEtapa("conversa")');
    expect(CLIENTE).toContain('r.tipoTurno !== "seguranca" && r.estado');
    expect(CLIENTE).toMatch(/tipoTurno !== "seguranca" && <div className="sticky/);
    expect(SERVICO).toContain('status: "interrompida"');
    expect(SERVICO).toContain('etapa: tipoTurno');
    expect(SERVICO).toContain('if (linha.status === "interrompida") return { ok: false, motivo: "encerrada" }');
    expect(SIMULADOR_ADMIN).toContain("Recomeçar outro cenário fictício");
  });

  it("leva o visual aprovado para uma jornada em telas leves", () => {
    expect(CLIENTE).toContain("Vamos olhar com calma para um momento da sua rotina?");
    expect(CLIENTE).toContain("Este é um bom momento para você?");
    expect(CLIENTE).toContain("Como posso chamar você?");
    expect(CLIENTE).toContain("Qual é o seu WhatsApp?");
    expect(CLIENTE).toContain("Digite o código");
    expect(CLIENTE).toContain("progressoAtual");
    expect(PAGINA).toContain("haloRoxo");
    expect(PAGINA).toContain("haloAmarelo");
    expect(ESTILO).toContain("--demo-roxo: #5b1f9a");
    expect(ESTILO).toContain("--demo-amarelo: #f5b71f");
    expect(ESTILO).toContain("var(--font-fraunces)");
    expect(ESTILO).toContain("prefers-reduced-motion: reduce");
  });

  it("começa pelo relato e identifica os temas sem repetir o onboarding", () => {
    expect(CLIENTE).toContain("me conta: o que está pesando aí?");
    expect(CLIENTE).toContain("Conte do seu jeito");
    expect(CLIENTE).toContain('temas: ["nao_sei"]');
    expect(CLIENTE).not.toContain("Escolha até três temas");
    expect(CLIENTE).not.toContain("TEMAS_AYLA.map");
    expect(CANDIDATA).toContain("selecionarSkillsParaConversa");
    expect(CANDIDATA).toContain("idadeDeclaradaNaConversa");
    expect(CANDIDATA).toContain("essa idade prevalece imediatamente");
  });

  it("pergunta vínculo, nome, idade e pronomes sem presumir filho ou criança", () => {
    expect(CLIENTE).toContain("Qual é o seu vínculo com essa pessoa?");
    expect(CLIENTE).toContain("Como podemos chamar essa pessoa?");
    expect(CLIENTE).toContain("Qual é a idade?");
    expect(CLIENTE).toContain("Como devo me referir a essa pessoa?");
    expect(CONTEXTO).toContain("Ela · feminino");
    expect(CONTEXTO).toContain("Ele · masculino");
    expect(CLIENTE).not.toContain("sou responsável pela criança");
    expect(REGRAS).toContain("Não presuma que o vínculo é materno/paterno nem que se trata de uma criança");
    expect(REGRAS).toContain("Use o vínculo, a idade e os pronomes informados");
  });

  it("não chama uma pergunta de investigação de aprofundamento", () => {
    expect(CLIENTE).toContain('tipoTurno !== "investigacao"');
    expect(CLIENTE).toContain('tipoTurno === "investigacao" || Boolean(avaliacaoCompreensao)');
    expect(CLIENTE).toContain("Você pode responder por aqui");
    expect(CLIENTE).toContain("Toque em uma opção ou escreva do seu jeito.");
    expect(CLIENTE).toContain("Prefere responder com suas palavras?");
    expect(CLIENTE).not.toContain("<span>Conte o que aconteceu</span>");
  });

  it("mostra cada conjunto de portas uma única vez", () => {
    expect(CLIENTE).toContain("!mostrarConviteResumo && !texto && sugestoes.length > 0");
    expect(CLIENTE.match(/aria-label="Sugestões de resposta"/g)).toHaveLength(1);
  });

  it("retoma a sessão sem rolar automaticamente a página para o fim", () => {
    expect(CLIENTE).toContain('const SESSAO_KEY = "kolo_demo_sessao_v1"');
    expect(CLIENTE).toContain("if (!rolagemPendente.current) return");
    expect(CLIENTE).toContain("rolagemPendente.current = false");
    expect(CLIENTE).not.toMatch(/scrollIntoView[\s\S]{0,120}\[historico, ocupado\]/);
  });

  it("mostra o resumo antes de oferecer o envio opcional", () => {
    expect(CLIENTE).toContain("finalizar(false)");
    expect(CLIENTE).toContain("Enviar este mesmo resumo no WhatsApp");
    expect(CLIENTE).toContain("resumoAssinatura: fim?.resumoAssinatura");
    expect(CLIENTE).toContain("finalizar(true)");
  });

  it("deixa preço e indicação atrás de um pedido explícito", () => {
    expect(CLIENTE).toContain("Ver próximos passos");
    expect(CLIENTE).toContain("mostrarProximosPassos ?");
    expect(CLIENTE).toContain("utm_source=indicacao_demo");
    expect(CLIENTE).toContain("https://www.kolofamilia.com.br/?utm_source=indicacao_demo");
    expect(CLIENTE).toContain("utm_medium=whatsapp");
    expect(CLIENTE).toContain("utm_medium=link_copiado");
    expect(CLIENTE).toContain("Copiar link da Kolo");
    expect(CLIENTE).toContain("Ela receberá apenas o link da página inicial da Kolo");
    expect(CLIENTE).not.toMatch(/INDICAR_HREF[\s\S]{0,400}historico/);
  });

  it("leva contexto misto a no máximo duas skills numa única geração", () => {
    expect(CANDIDATA).toContain("aliasesDeSkillsDoContexto");
    expect(CANDIDATA).toMatch(/selecionarSkillsParaConversa\([\s\S]*?\)\.slice\(0, 2\)/);
    expect(CANDIDATA).toContain("contexto_informado_nesta_demo");
  });

  it("trata Brincadeiras como porta estruturada, exige fonte e não a reoferece", () => {
    expect(CANDIDATA).toContain("pedidoBrincadeiraDemo(p.texto)");
    expect(CANDIDATA).toContain("exigirAtividadePratica: pediuBrincadeira");
    expect(CANDIDATA).toContain("problemasBrincadeiraDemo(turno.resposta, brincadeiraAnterior)");
    expect(CANDIDATA).toContain("portasDepoisDoTurnoDemo");
  });

  it("audita desvios editoriais e deixa avaliação e cabimento para a interface", () => {
    expect(CANDIDATA).toContain("problemasQualidadeRespostaDemo(turno)");
    expect(CANDIDATA).toContain("instrucaoReformularQualidadeDemo");
    expect(CANDIDATA).toContain("normalizarMarcacaoDemo");
    expect(REGRAS).toContain("A interface verifica se a compreensão se parece com o cotidiano");
    expect(REGRAS).toContain("A Demo recebe somente TEXTO");
    expect(REGRAS).toContain("não por absolvição automática");
    expect(REGRAS).not.toContain("Depois da orientação, perguntar o quanto ajudou");
    expect(CANDIDATA).toContain("demo_recuperacao_editorial_final");
    expect(CANDIDATA).not.toContain("A resposta ainda contém desvio editorial");
  });

  it("reformula anti-cópia antes de devolver erro e registra quantas saídas rejeitou", () => {
    expect(CANDIDATA).toContain("reformular_anticopia_sem_repertorio");
    expect(CANDIDATA).toContain("demo_anticopia_descartou");
    expect(CANDIDATA).toContain("respostas_descartadas");
    expect(CANDIDATA).toContain("descarte_no_turno: 1");
    expect(CANDIDATA).toContain("descarte_no_turno: 2");
    expect(CANDIDATA).toContain("{ ...contexto, system }");
    expect(CANDIDATA).toContain("RESPOSTA_SEGURA_ANTICOPIA");
    expect(CANDIDATA).not.toContain('throw new Error("A resposta precisa ser reformulada para preservar a fonte.")');
  });

  it("preserva o que funcionava no app anterior sem transformar diagnóstico em certeza", () => {
    expect(REGRAS).toContain("CONTRATO_ORIENTACAO_KOLO");
    expect(CONTRATO).toContain("o mecanismo por trás da cena");
    expect(CONTRATO).toContain("Interesse é ponte valiosa");
    expect(CONTRATO).toContain("entregue um bloco completo por vez");
    expect(CONTRATO).toContain("Não transforme diagnóstico em perfil automático");
  });
});
