// O SQL Server devolve datas UTC sem o sufixo de fuso. Exiba no horário local.
export const stamp = value => value ? new Date(/[Z+]|-\d\d:\d\d$/.test(value) ? value : value + 'Z')
  .toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}) : 'Aguardando atualização';
