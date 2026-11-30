import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const raiz = join(process.cwd(), "src", "app", "(preview)", "nova-home");
const landing = readFileSync(join(raiz, "page.tsx"), "utf8");
const constantes = readFileSync(join(raiz, "constants.ts"), "utf8");
const demonstracaoPage = readFileSync(join(raiz, "demonstracao", "page.tsx"), "utf8");
const demonstracao = readFileSync(join(raiz, "demonstracao", "demonstracao-preview.tsx"), "utf8");
const solicitarOtp = readFileSync(join(process.cwd(), "src", "app", "api", "demonstracao", "codigo", "solicitar", "route.ts"), "utf8");
const confirmarOtp = readFileSync(join(process.cwd(), "src", "app", "api", "demonstracao", "codigo", "confirmar", "route.ts"), "utf8");

describe("prévia da nova home não publica nem aciona integrações", () => {
  it("mantém landing e demonstração fora dos buscadores", () => {
    expect(landing).toMatch(/robots:\s*\{\s*index:\s*false,\s*follow:\s*false/);
    expect(demonstracaoPage).toMatch(/robots:\s*\{\s*index:\s*false,\s*follow:\s*false/);
  });

  it("mantém a integração real desligada por padrão e a prévia visual sem modelo", () => {
    expect(demonstracaoPage).toContain('process.env.NOVA_HOME_DEMO_REAL_ENABLED === "true"');
    expect(solicitarOtp).toContain("demonstracaoRealAtiva()");
    expect(confirmarOtp).toContain("demonstracaoRealAtiva()");
    expect(demonstracao).toContain("123456");
    expect(demonstracao).toContain("Nenhum modelo está sendo chamado");
    expect(demonstracao).not.toContain("ANTHROPIC");
    expect(demonstracao).not.toContain("OPENAI");
  });

  it("liga apenas nome, e-mail e WhatsApp à identidade, sem criar conta ou trial", () => {
    expect(demonstracao).toContain('/api/demonstracao/codigo/solicitar');
    expect(demonstracao).toContain('/api/demonstracao/codigo/confirmar');
    for (const rota of [solicitarOtp, confirmarOtp]) {
      expect(rota).not.toContain("family_accounts");
      expect(rota).not.toContain("subscription_accesses");
      expect(rota).not.toContain("trial");
    }
  });

  it("não preserva a oferta antiga nem finge atendimento humano", () => {
    const tudo = `${landing}\n${demonstracao}`;
    expect(tudo).not.toMatch(/(?:7|15)\s+dias?\s+gr[aá]tis|\btrial\b/i);
    expect(tudo).not.toMatch(/especialista de verdade/i);
    expect(tudo).not.toContain("R$ 39,90");
    expect(constantes).toContain('PRECO_MENSAL_PREVIEW = "R$ 54,90"');
    expect(landing).toContain("PRECO_MENSAL_PREVIEW");
    expect(demonstracao).toContain("PRECO_MENSAL_PREVIEW");
    expect(tudo).toContain("inteligência artificial da Kolo");
    expect(landing).toContain("Testar grátis por até 20 min");
    expect(landing).toContain("Assinatura mensal");
    expect(landing).toContain("A assinatura só começa após sua confirmação");
  });

  it("explica os três dados e o uso único", () => {
    expect(demonstracao).toContain("Seu nome");
    expect(demonstracao).toContain("E-mail para receber uma cópia");
    expect(demonstracao).toContain("WhatsApp para o código e o resumo");
    expect(demonstracao).toContain("Somente o WhatsApp será confirmado por código");
    expect(demonstracao).not.toContain("Só falta confirmar seu contato");
    expect(landing).toContain("uma conversa por número confirmado");
  });

  it("usa a imagem original com o globo como protagonista central", () => {
    expect(landing).toContain('/nova-home/hero-original-central.png');
    expect(landing).toContain("object-cover object-center");
    expect(landing).not.toContain("Comparar imagem");
    expect(landing).toContain("Para famílias atípicas");
    expect(landing).toContain("Menos dúvidas.");
    expect(landing).toContain("Mais direção.");
  });

  it("organiza a demonstração somente por assunto e desafio livre", () => {
    expect(demonstracao).toContain("Qual assunto você quer trabalhar hoje?");
    expect(demonstracao).not.toContain("O que você busca nesta conversa?");
    expect(demonstracao).not.toContain("const objetivos");
    expect(demonstracao).toContain("Conte o desafio em uma frase");
  });

  it("separa a entrega necessária do consentimento promocional opcional", () => {
    expect(demonstracao).toContain("Seu resumo chega no WhatsApp");
    expect(demonstracao).toContain("Quero receber novidades, conteúdos e ofertas");
    expect(demonstracao).toContain("não precisa aceitar para fazer a demonstração");
    expect(demonstracao).toContain("useState(false)");
  });

  it("preserva a linguagem visual anterior com as novas cenas validadas", () => {
    expect(landing).toContain("Momentos simples.");
    expect(landing).toContain("Histórias que conectam");
    expect(landing).toContain("Criatividade com propósito");
    expect(landing).toContain("Rotina com previsibilidade");
    expect(landing).toContain("/nova-home/momentos-kolo-triplo.png");
    expect(landing).toContain('sizes="(max-width: 767px) 672px, 720px"');
    expect(landing).not.toContain('sizes="208px"');
    expect(landing).not.toContain("Como a conversa funciona");
  });

  it("mantém o programa como conteúdo secundário e ativa as mídias confirmadas", () => {
    expect(landing).toContain("Conteúdos da Kolo");
    expect(landing).toContain("Continue perto da Kolo.");
    expect(landing).toContain("Autismo em Sintonia");
    expect(landing).not.toContain("Que tema você gostaria de ouvir?");
    expect(landing).toContain("instagram.com/kolo.inclusao");
    expect(landing).toContain("youtube.com/@kolo.inclusao");
    expect(landing).toContain("UCwBOlAk4MNpIjCvwfbSF6qw");
    expect(constantes).toContain('AUTISMO_EM_SINTONIA_SPOTIFY_URL = "https://open.spotify.com/show/0MAZFAj9KbGemlXDZ1vKQF"');
    expect(landing).toContain("AUTISMO_EM_SINTONIA_SPOTIFY_URL");
    expect(landing).toContain("Ouvir no Spotify");
    expect(landing).not.toContain("Podcast · link a confirmar");
    expect(landing).not.toContain("YouTube da Kolo · confirmar link");
    expect(landing).not.toContain("ainda não envia dados");
  });

  it("apresenta o ecossistema sem tratar a Kolo Terapeuta como disponível", () => {
    expect(landing).toContain("Conheça a Kolo");
    expect(landing).toContain("Kolo Família");
    expect(landing).toContain("Kolo Escola");
    expect(landing).toContain("https://koloescola.com.br/");
    expect(landing).toContain("Kolo Terapeuta");
    expect(landing).toContain("Em breve");
  });

  it("não oferece o canal Kolo Família em Pílulas antes de existir um número dedicado", () => {
    expect(landing).not.toContain("Kolo Família em Pílulas");
    expect(landing).not.toContain("Quero entrar no grupo");
    expect(landing).not.toContain('id="grupo-whatsapp"');
    expect(constantes).not.toContain("WHATSAPP_GROUP_URL");
    expect(constantes).not.toContain("SEU_LINK_AQUI");
  });
});

