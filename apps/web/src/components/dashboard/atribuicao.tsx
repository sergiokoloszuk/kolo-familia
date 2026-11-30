import type { carregarJornadaTrial } from "@/lib/analytics/jornada";
import { Bloco, BarList, Stat, Vazio } from "./blocos";

export function AtribuicaoAgregada({ j }: { j: Pick<Awaited<ReturnType<typeof carregarJornadaTrial>>, "qualidadeAtribuicao" | "porOrigem" | "porCampanha" | "porCriativo" | "dorRank"> }) {
  return <>
      <Bloco
        titulo="Qualidade da atribuição"
        desc="Mostra quanto da base tem canal realmente identificado. Landing não é tratada como aquisição."
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Stat
            label="Canal identificado"
            value={`${j.qualidadeAtribuicao.coberturaPct}%`}
            sub={`${j.qualidadeAtribuicao.identificada} de ${j.qualidadeAtribuicao.total}`}
          />
          <Stat
            label="Sem origem"
            value={j.qualidadeAtribuicao.semOrigem}
            sub="não assumir que foi direto"
          />
          <Stat
            label="Via Base44"
            value={j.qualidadeAtribuicao.landingSemCanal}
            sub="landing conhecida, canal desconhecido"
          />
          <Stat
            label="UTM desconhecida"
            value={j.qualidadeAtribuicao.desconhecida}
            sub="precisa classificação explícita"
          />
        </div>
      </Bloco>

      {/* Conversão por origem */}
      <Bloco titulo="Conversão por origem" desc="Qual canal traz gente que ativa e assina.">
        {j.porOrigem.length === 0 ? (
          <Vazio texto="Ainda sem leads por origem." />
        ) : (
          <FunilTabela col="Origem" linhas={j.porOrigem} />
        )}
      </Bloco>

      {j.porCampanha.length > 0 && (
        <Bloco titulo="Tráfego pago — por campanha" desc="Qual campanha traz gente que ativa e assina.">
          <FunilTabela col="Campanha" linhas={j.porCampanha} />
        </Bloco>
      )}
      {j.porCriativo.length > 0 && (
        <Bloco titulo="Tráfego pago — por criativo" desc="Qual anúncio converte melhor.">
          <FunilTabela col="Criativo" linhas={j.porCriativo} />
        </Bloco>
      )}

      {/* Dor principal */}
      <Bloco titulo="Dor principal" desc="Os temas de desafio mais frequentes — pra mirar o criativo do anúncio.">
        <BarList items={j.dorRank} />
      </Bloco>

  </>;
}

function FunilTabela({
  col,
  linhas,
}: {
  col: string;
  linhas: { label: string; cadastrou: number; ativado: number; converteu: number }[];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th className="py-2 pr-3 font-medium">{col}</th>
            <th className="px-3 py-2 text-right font-medium">Cadastrou</th>
            <th className="px-3 py-2 text-right font-medium">Recebeu 1º valor</th>
            <th className="px-3 py-2 text-right font-medium">Converteu</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((o) => (
            <tr key={o.label} className="border-t border-foreground/[0.06]">
              <td className="py-2 pr-3 text-foreground">{o.label}</td>
              <td className="px-3 py-2 text-right text-muted-foreground">{o.cadastrou}</td>
              <td className="px-3 py-2 text-right text-muted-foreground">{o.ativado}</td>
              <td className="px-3 py-2 text-right font-semibold text-foreground">{o.converteu}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
