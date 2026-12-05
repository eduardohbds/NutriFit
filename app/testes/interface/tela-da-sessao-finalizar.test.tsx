import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';

import { FinalizarSessao } from '../../src/aplicacao/casos-de-uso/finalizar-sessao';
import { IniciarSessao } from '../../src/aplicacao/casos-de-uso/iniciar-sessao';
import { LerSessaoEmAndamento } from '../../src/aplicacao/casos-de-uso/ler-sessao-em-andamento';
import { InstanteUtc } from '../../src/dominio/instante-utc';
import { formatarDataEHora } from '../../src/interface/formatacao';
import { TelaDaSessao } from '../../src/interface/telas/tela-da-sessao';
import { textos } from '../../src/interface/textos';
import { QUARTA, inicioParaTela, type InicioParaTela } from '../apoio/inicio-de-tela';
import { LimiteDeErro } from '../apoio/limite-de-erro-de-tela';
import { FabricaDeSessoes } from '../apoio/sessao-de-exemplo';
import { RelogioFixo } from '../dubles/relogio-fixo';

const s = textos.sessao;
const DESENVOLVIMENTO = 'Desenvolvimento com Barra';
// O fim chega 47 minutos depois do início do treino (QUARTA, 12:00 UTC).
const FIM = '2026-11-11T12:47:00.000Z';

async function montar() {
  const inicio = await inicioParaTela();
  await inicio.ativarFicha.executar(inicio.fichaDaDt01);
  const versao = (await inicio.fichas.buscarVersaoAtual(inicio.fichaDaDt01))!;
  const quarta = versao.rotinas.find((r) => r.nome === 'Quarta')!;
  const relogio = new RelogioFixo(QUARTA);
  await new IniciarSessao(inicio.fichas, inicio.sessoes, relogio, inicio.gerador).executar(
    quarta.id,
  );
  const sessao = (await inicio.sessoes.buscarSessaoEmAndamento())!;
  return { inicio, sessao, fabrica: new FabricaDeSessoes(inicio.ids.get(DESENVOLVIMENTO)!) };
}

type Montado = Awaited<ReturnType<typeof montar>>;

// Grava direto no repositório uma série em cada um dos primeiros `quantos` exercícios.
async function registrarSeries(
  { inicio, sessao, fabrica }: Montado,
  quantos: number,
  rir: number | null = 2,
) {
  for (const exercicio of sessao.exercicios.slice(0, quantos)) {
    const serie = fabrica.serie({ cargaEmQuilos: 40, repeticoes: 10, rir: 2 });
    await inicio.sessoes.registrarSerie(exercicio.id, { ...serie, rir });
  }
}

async function abrir(inicio: InicioParaTela) {
  const ler = new LerSessaoEmAndamento(inicio.sessoes, inicio.fichas, inicio.catalogo);
  const finalizar = new FinalizarSessao(inicio.sessoes, inicio.catalogo, new RelogioFixo(FIM));
  await renderRouter(
    {
      index: () => <Text>Início</Text>,
      sessao: () => (
        <LimiteDeErro>
          <TelaDaSessao lerSessaoEmAndamento={ler} finalizarSessao={finalizar} />
        </LimiteDeErro>
      ),
    },
    { initialUrl: '/sessao' },
  );
  await screen.findByText(s.titulo);
}

const tocar = (nome: string) => fireEvent.press(screen.getByRole('button', { name: nome }));
const situacao = async ({ inicio, sessao }: Montado) =>
  (await inicio.sessoes.buscarSessao(sessao.id))?.situacao;

describe('botão Finalizar e tela do resumo (US-015b, RF04, FI-1)', () => {
  it('com série em todos os exercícios, finalizar conclui e mostra data, duração e séries por exercício', async () => {
    const montado = await montar();
    await registrarSeries(montado, 6);
    await abrir(montado.inicio);

    await tocar(s.finalizar);

    expect(await screen.findByText(s.treinoFinalizado)).toBeTruthy();
    expect(
      screen.getByText(s.dataDoResumo(formatarDataEHora(InstanteUtc.de(QUARTA)))),
    ).toBeTruthy();
    expect(screen.getByText(s.duracaoDoResumo('47 min'))).toBeTruthy();
    expect(screen.getByText(s.seriesDoExercicio(DESENVOLVIMENTO, 1))).toBeTruthy();
    expect(screen.getByText(s.seriesDoExercicio('Rosca de Punho Inversa', 1))).toBeTruthy();
    expect(screen.queryByText(s.treinoParcial)).toBeNull();
    expect(screen.queryByText(s.titulo)).toBeNull();
    expect(await situacao(montado)).toBe('concluida');
  });

  it('com exercício previsto sem série, finalizar mostra o resumo e diz que ficou parcial (CE07)', async () => {
    const montado = await montar();
    await registrarSeries(montado, 1);
    await abrir(montado.inicio);

    await tocar(s.finalizar);

    expect(await screen.findByText(s.treinoParcial)).toBeTruthy();
    expect(screen.getByText(s.seriesDoExercicio(DESENVOLVIMENTO, 1))).toBeTruthy();
    expect(screen.getByText(s.seriesDoExercicio('Rosca de Punho Inversa', 0))).toBeTruthy();
    expect(await situacao(montado)).toBe('parcial');
  });

  it('com série de trabalho sem RIR, a tela pede o RIR dessa série e a sessão continua aberta', async () => {
    const montado = await montar();
    await registrarSeries(montado, 1, null);
    await abrir(montado.inicio);

    await tocar(s.finalizar);

    expect(await screen.findByText(s.rirPendente)).toBeTruthy();
    expect(screen.getByText(s.serieSemRir(DESENVOLVIMENTO, 1))).toBeTruthy();
    expect(screen.queryByText(s.treinoFinalizado)).toBeNull();
    expect(screen.getByText(s.titulo)).toBeTruthy();
    expect(await situacao(montado)).toBe('em_andamento');
  });

  it('sem série, a tela pergunta se deve descartar; confirmar descarta e volta ao início (CE08, FI-4)', async () => {
    const montado = await montar();
    await abrir(montado.inicio);

    await tocar(s.finalizar);
    expect(await screen.findByText(s.confirmarDescarte)).toBeTruthy();
    await tocar(s.descartar);

    expect(await screen.findByText('Início')).toBeTruthy();
    expect(await situacao(montado)).toBe('descartada');
    expect(await montado.inicio.sessoes.buscarSessaoEmAndamento()).toBeNull();
  });

  it('sem série, cancelar a pergunta mantém a sessão aberta', async () => {
    const montado = await montar();
    await abrir(montado.inicio);

    await tocar(s.finalizar);
    await screen.findByText(s.confirmarDescarte);
    await tocar(s.cancelarDescarte);

    expect(screen.queryByText(s.confirmarDescarte)).toBeNull();
    expect(screen.getByText(s.titulo)).toBeTruthy();
    expect(await situacao(montado)).toBe('em_andamento');
  });
});
