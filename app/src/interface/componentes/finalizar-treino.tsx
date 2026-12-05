import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type {
  FinalizarSessao,
  ResumoDaSessao,
  SerieSemRir,
} from '../../aplicacao/casos-de-uso/finalizar-sessao';
import type { SessaoParaTela } from '../../aplicacao/casos-de-uso/ler-sessao-em-andamento';
import { textos } from '../textos';
import { BotaoDeAcao } from './botao-de-acao';

export interface Finalizada {
  parcial: boolean;
  resumo: ResumoDaSessao;
}

export interface PropsDoFinalizarTreino {
  sessao: SessaoParaTela;
  finalizarSessao: FinalizarSessao;
  aoFinalizar: (finalizada: Finalizada) => void;
}

const s = textos.sessao;

// O botão Finalizar e o que ele pode pedir antes de encerrar: o RIR que falta ou a confirmação do
// descarte da sessão sem séries (CE08). A tela só chama o FinalizarSessao, que não apaga nada
// (FI-1, FI-4).
export function FinalizarTreino({ sessao, finalizarSessao, aoFinalizar }: PropsDoFinalizarTreino) {
  const roteador = useRouter();
  const [pendentes, setPendentes] = useState<SerieSemRir[]>([]);
  const [confirmando, setConfirmando] = useState(false);
  const [falha, setFalha] = useState<unknown>(null);
  // A falha inesperada chega ao limite de erro, que registra e avisa (nunca engolir).
  if (falha) throw falha;

  const finalizar = async (descartar: boolean) => {
    const resultado = await finalizarSessao.executar({ sessaoId: sessao.sessaoId, descartar });
    if (resultado.finalizada && resultado.situacao === 'descartada') return roteador.replace('/');
    if (resultado.finalizada) {
      return aoFinalizar({ parcial: resultado.situacao === 'parcial', resumo: resultado.resumo });
    }
    if (resultado.motivo === 'sem_series') return setConfirmando(true);
    setPendentes(resultado.series);
  };
  const tocar = (descartar: boolean) => () => {
    finalizar(descartar).catch(setFalha);
  };

  return (
    <View style={estilos.bloco}>
      <BotaoDeAcao rotulo={s.finalizar} nome={s.finalizar} aoTocar={tocar(false)} />
      {pendentes.length > 0 && <RirPendente sessao={sessao} pendentes={pendentes} />}
      {confirmando && (
        <View>
          <Text>{s.confirmarDescarte}</Text>
          <BotaoDeAcao rotulo={s.descartar} nome={s.descartar} aoTocar={tocar(true)} />
          <BotaoDeAcao
            rotulo={s.cancelarDescarte}
            nome={s.cancelarDescarte}
            aoTocar={() => setConfirmando(false)}
          />
        </View>
      )}
    </View>
  );
}

function RirPendente({ sessao, pendentes }: { sessao: SessaoParaTela; pendentes: SerieSemRir[] }) {
  return (
    <View>
      <Text>{s.rirPendente}</Text>
      {pendentes.map((pendente) => (
        <Text key={pendente.serieId.valor}>{textoDaPendente(sessao, pendente)}</Text>
      ))}
    </View>
  );
}

// O número da série é a posição dela entre as séries ativas do exercício, como a tela as lista.
function textoDaPendente(sessao: SessaoParaTela, pendente: SerieSemRir): string {
  const exercicio = sessao.exercicios.find(
    (e) => e.id.valor === pendente.exercicioDaSessaoId.valor,
  );
  const numero = exercicio?.series.findIndex((serie) => serie.id.valor === pendente.serieId.valor);
  return s.serieSemRir(exercicio?.nome ?? '', (numero ?? -1) + 1);
}

const estilos = StyleSheet.create({
  bloco: { paddingVertical: 12 },
});
