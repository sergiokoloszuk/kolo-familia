export function blocoDaLacuna(d: DecisaoDeLacuna): string {
  if (!d.escolhida) return "";
  return `<lacuna_decisiva>Pista automática a conferir neste tema: **${d.escolhida.label}**. Pode já estar respondida no Perfil ou no histórico; não é ordem de perguntar, quota de perguntas ou lista completa do que importa. Use a condução do Core para decidir se investigar, agrupar lacunas pertinentes ou orientar com o que já se sabe.</lacuna_decisiva>`;
}
