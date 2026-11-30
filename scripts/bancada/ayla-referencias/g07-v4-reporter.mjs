// Relatório de engenharia minimizado: sem títulos, diffs, mensagens de erro ou console de fixtures.
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { resolve, dirname, relative } from "node:path";
import { createHash } from "node:crypto";

const hash = s => createHash("sha256").update(s).digest("hex");
export default class RelatorioMinimo {
  onInit(ctx) {
    this.ctx = ctx; this.inicio = new Date().toISOString(); this.logsSuprimidos = 0;
    if (typeof ctx.config.outputFile !== "string") throw Error("outputFile explícito obrigatório");
    this.saida = resolve(ctx.config.root, ctx.config.outputFile);
    if (existsSync(this.saida)) throw Error("Preservar relatório anterior; usar novo outputFile");
  }
  onUserConsoleLog() { this.logsSuprimidos += 1; }
  onTestRunEnd(modulos, erros, motivo) {
    const arquivos = [];
    const totais = { total: 0, passaram: 0, falharam: 0, pulados: 0, pendentes: 0 };
    for (const modulo of modulos) {
      const arquivo = modulo.task;
      const testes = [];
      const visitar = tarefa => {
        if (tarefa.type === "test") {
          const estado = tarefa.result?.state ?? tarefa.mode;
          const status = estado === "pass" ? "passou" : estado === "fail" ? "falhou"
            : ["skip", "todo"].includes(estado) ? "pulado" : "pendente";
          totais.total += 1;
          totais[status === "passou" ? "passaram" : status === "falhou" ? "falharam"
            : status === "pulado" ? "pulados" : "pendentes"] += 1;
          testes.push({ indice: testes.length + 1, idHash: hash(tarefa.id), status,
            linha: tarefa.location?.line ?? null, duracaoMs: tarefa.result?.duration ?? null,
            quantidadeErros: tarefa.result?.errors?.length ?? 0 });
        }
        for (const filho of tarefa.tasks ?? []) visitar(filho);
      };
      visitar(arquivo);
      arquivos.push({ caminho: relative(this.ctx.config.root, arquivo.filepath).replaceAll("\\", "/"),
        statusArquivo: arquivo.result?.state ?? arquivo.mode,
        quantidadeErrosArquivo: arquivo.result?.errors?.length ?? 0, testes });
    }
    const resultado = { inicio: this.inicio, fim: new Date().toISOString(), motivo,
      sucesso: motivo === "passed" && arquivos.length > 0 && totais.falharam === 0
        && totais.pendentes === 0 && erros.length === 0
        && arquivos.every(a => a.statusArquivo !== "fail" && a.quantidadeErrosArquivo === 0),
      totais, errosNaoTratados: erros.length, logsSuprimidos: this.logsSuprimidos,
      politica: "Somente contagens, índices/hashes e localizações técnicas; sem nomes/títulos, dados/diffs, stacks ou conteúdo de console",
      arquivos };
    mkdirSync(dirname(this.saida), { recursive: true });
    writeFileSync(this.saida, JSON.stringify(resultado, null, 2), { flag: "wx" });
    process.stdout.write(JSON.stringify({ ...totais, errosNaoTratados: erros.length, sucesso: resultado.sucesso }) + "\n");
  }
}
