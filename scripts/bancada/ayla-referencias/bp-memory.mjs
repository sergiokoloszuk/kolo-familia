// Só o contrato utilizado por recuperarBoasPraticas. Filtro OR antes do limite.
export function consultaBp(linhas, registrar = () => {}) {
  const filtros = [];
  let ord = null, teto = Infinity, colunas = "*";
  const q = {
    select(v) { colunas = v; return q; },
    eq(col, valor) { filtros.push(b => b[col] === valor); return q; },
    in(col, valores) { filtros.push(b => valores.includes(b[col])); return q; },
    or(expressao) {
      const clausulas = expressao.split(/,(?=(?:skills_relacionadas|tags)\.cs)/).map(c => {
        const m = /^(skills_relacionadas|tags)\.cs\.\[("[a-z0-9_]+")\]$/.exec(c);
        if (!m) throw new Error(`Cláusula fora do contrato da bancada: ${c}`);
        return { campo:m[1], valor:JSON.parse(m[2]) };
      });
      filtros.push(b => clausulas.some(c => Array.isArray(b[c.campo]) && b[c.campo].includes(c.valor)));
      return q;
    },
    order(col, op) { ord = { col, asc:op.ascending }; return q; },
    limit(n) { teto = n; return q; },
    then(ok, err) {
      let data = linhas.filter(b => filtros.every(f => f(b)));
      if (ord) data.sort((a,b) => ((a[ord.col] ?? 0) - (b[ord.col] ?? 0)) * (ord.asc ? 1 : -1));
      data = data.slice(0,teto);
      registrar({ colunas, ids:data.map(b=>b.id), erro:null });
      return Promise.resolve({ data, error:null }).then(ok,err);
    },
  };
  return q;
}
