import type { Perfil } from '../../src/dominio/perfil';

// Perfil sem nenhum campo preenchido: o que fica gravado quando o usuário pula o primeiro uso.
export const PERFIL_VAZIO: Perfil = {
  objetivo: null,
  objetivoOutro: null,
  nivel: null,
  limitacoes: null,
  equipamentos: null,
  sexo: null,
  alturaMm: null,
  unidadeCarga: null,
  limiarRir: null,
  metodoContagem: null,
  metodoComposicao: null,
  bloqueioAtivo: null,
  bloqueioEsperaSegundos: null,
};

export function perfilDeExemplo(mudancas: Partial<Perfil> = {}): Perfil {
  return {
    ...PERFIL_VAZIO,
    objetivo: 'hipertrofia',
    nivel: 'intermediário',
    sexo: 'masculino',
    equipamentos: ['halteres', 'barra'],
    ...mudancas,
  };
}
