import fs from 'fs';
import path from 'path';

import {
  classificarSerie,
  entraNaContagem,
  type ClassificacaoDaSerie,
  type SerieParaClassificar,
} from '../../src/dominio/classificacao-da-serie';
import { ErroDeValidacao } from '../../src/dominio/erro-de-validacao';

const trabalho = (rir: number | null): SerieParaClassificar => ({ tipo: 'trabalho', rir });

function contar(classes: ClassificacaoDaSerie[]) {
  return {
    validas: classes.filter((c) => c === 'valida').length,
    naoValidas: classes.filter((c) => c === 'nao_valida').length,
  };
}

describe('classificar cada série (US-019, seção 13.2, RB11 a RB13)', () => {
  const quatroSeries = [0, 1, 3, 4].map(trabalho);

  it('limiar 3 e RIR 0, 1, 3 e 4: 3 válidas e 1 não válida (CC01)', () => {
    const classes = quatroSeries.map((serie) => classificarSerie(serie, 3));

    expect(classes).toEqual(['valida', 'valida', 'valida', 'nao_valida']);
    expect(contar(classes)).toEqual({ validas: 3, naoValidas: 1 });
  });

  it('o mesmo caso com limiar 2: 2 válidas e 2 não válidas (CC02)', () => {
    const classes = quatroSeries.map((serie) => classificarSerie(serie, 2));

    expect(contar(classes)).toEqual({ validas: 2, naoValidas: 2 });
  });

  it('série de trabalho sem RIR fica sem classificação e fora da contagem (RB13)', () => {
    const classe = classificarSerie(trabalho(null), 3);

    expect(classe).toBe('sem_classificacao');
    expect(entraNaContagem(classe)).toBe(false);
  });

  it.each([
    ['aquecimento', 'aquecimento'],
    ['tempo', 'nao_aplicavel'],
    ['cardio', 'nao_aplicavel'],
  ] as const)(
    'série de %s é "%s" e não entra na contagem, mesmo com RIR (RB11)',
    (tipo, esperada) => {
      const classe = classificarSerie({ tipo, rir: 0 }, 3);

      expect(classe).toBe(esperada);
      expect(entraNaContagem(classe)).toBe(false);
    },
  );

  it('só a série válida entra na contagem', () => {
    expect(entraNaContagem('valida')).toBe(true);
    expect(entraNaContagem('nao_valida')).toBe(false);
  });

  it('a técnica não muda a classificação: o drop-set é uma série só', () => {
    expect(classificarSerie({ tipo: 'trabalho', rir: 2, tecnica: 'drop-set' }, 3)).toBe('valida');
  });

  it.each([-1, 6, 2.5, Number.NaN])('limiar %p é recusado com o valor e o formato', (limiar) => {
    expect(() => classificarSerie(trabalho(1), limiar)).toThrow(ErroDeValidacao);
  });
});

// A coluna Classificação da DT03, com uma diferença decidida pelo usuário: o aquecimento é
// "aquecimento" (seção 13.2), e não "sem classificação", como a planilha marca.
describe('semana de referência DT03, limiar 3 (TE03)', () => {
  const csv = path.resolve(__dirname, '../../../docs/DT03_historico_v1.csv');
  const linhas = fs
    .readFileSync(csv, 'utf8')
    .replace(/^﻿/, '')
    .split(/\r?\n/)
    .filter((linha) => linha.trim() !== '')
    .slice(1)
    .map((linha) => linha.split(';'));
  const daPlanilha: Record<string, ClassificacaoDaSerie> = {
    válida: 'valida',
    'não válida': 'nao_valida',
    'sem classificação': 'sem_classificacao',
  };

  it('as 13 séries têm a classificação da planilha', () => {
    expect(linhas).toHaveLength(13);
    for (const [, , , exercicio, numero, tipo, , , , , rir, planilha] of linhas) {
      const serie = { tipo: tipo as SerieParaClassificar['tipo'], rir: rir ? Number(rir) : null };
      const esperada = tipo === 'aquecimento' ? 'aquecimento' : daPlanilha[planilha];
      expect([exercicio, numero, classificarSerie(serie, 3)]).toEqual([
        exercicio,
        numero,
        esperada,
      ]);
    }
  });
});
