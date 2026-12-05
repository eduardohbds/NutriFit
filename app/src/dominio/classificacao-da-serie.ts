import { ErroDeValidacao } from './erro-de-validacao';
import type { SerieExecutada } from './sessao';

// As cinco classes da seção 13.2; só a válida entra nas contagens.
export type ClassificacaoDaSerie =
  'valida' | 'nao_valida' | 'sem_classificacao' | 'aquecimento' | 'nao_aplicavel';

// A técnica (drop-set, rest-pause) não muda a classe: a série conta uma vez.
export type SerieParaClassificar = Pick<SerieExecutada, 'tipo' | 'rir'> & {
  tecnica?: string | null;
};

// Calculada na hora, nunca gravada: trocar o limiar reclassifica todo o histórico sem mudar dados
// (seção 13.2, RB17). O aquecimento tem classe própria, como na seção 13.2, e não "sem
// classificação", como a DT03 o marca (decisão do usuário, US-019).
export function classificarSerie(
  serie: SerieParaClassificar,
  limiar: number,
): ClassificacaoDaSerie {
  exigirLimiar(limiar);
  if (serie.tipo === 'aquecimento') return 'aquecimento';
  if (serie.tipo !== 'trabalho') return 'nao_aplicavel';
  if (serie.rir === null) return 'sem_classificacao';
  return serie.rir <= limiar ? 'valida' : 'nao_valida';
}

export function entraNaContagem(classe: ClassificacaoDaSerie): boolean {
  return classe === 'valida';
}

// Um limiar fora da regra daria contagem errada (FI-2), então não passa.
function exigirLimiar(limiar: number): void {
  if (Number.isInteger(limiar) && limiar >= 0 && limiar <= 5) return;
  throw new ErroDeValidacao('limiar de série válida', 'inteiro de 0 a 5', limiar);
}
