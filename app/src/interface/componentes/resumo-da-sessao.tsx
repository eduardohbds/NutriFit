import { Link } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { formatarDataEHora, formatarDuracao } from '../formatacao';
import { textos } from '../textos';
import type { Finalizada } from './finalizar-treino';

const s = textos.sessao;

// O resumo básico da sessão encerrada (RF04). Séries válidas por grupo e recordes são da US-015c.
export function ResumoDaSessaoFinalizada({ parcial, resumo }: Finalizada) {
  return (
    <ScrollView>
      <Text style={estilos.titulo}>{s.treinoFinalizado}</Text>
      {parcial && <Text>{s.treinoParcial}</Text>}
      <Text>{s.dataDoResumo(formatarDataEHora(resumo.inicio))}</Text>
      <Text>{s.duracaoDoResumo(formatarDuracao(resumo.duracaoEmSegundos))}</Text>
      {resumo.exercicios.map((exercicio) => (
        <Text key={exercicio.exercicioDaSessaoId.valor}>
          {s.seriesDoExercicio(exercicio.nome, exercicio.seriesFeitas)}
        </Text>
      ))}
      <Link href="/">{s.voltarAoInicio}</Link>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  titulo: { fontSize: 20, fontWeight: '600', padding: 16 },
});
