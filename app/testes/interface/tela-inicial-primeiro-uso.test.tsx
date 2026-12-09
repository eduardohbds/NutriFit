import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { Text } from 'react-native';

import { RegistrarPerfilInicial } from '../../src/aplicacao/casos-de-uso/registrar-perfil-inicial';
import { SituacaoDoPrimeiroUso } from '../../src/aplicacao/casos-de-uso/situacao-do-primeiro-uso';
import { TelaInicial } from '../../src/interface/telas/tela-inicial';
import { textos } from '../../src/interface/textos';
import { inicioParaTela, type InicioParaTela } from '../apoio/inicio-de-tela';
import { PERFIL_VAZIO, perfilDeExemplo } from '../apoio/perfil-de-exemplo';
import { RepositorioDeFichasEmMemoria } from '../dubles/repositorio-de-fichas-em-memoria';
import { RepositorioDoPerfilEmMemoria } from '../dubles/repositorio-do-perfil-em-memoria';

const u = textos.primeiroUso;

async function abrir(perfis: RepositorioDoPerfilEmMemoria, comFichas?: InicioParaTela) {
  const inicio = comFichas ?? (await inicioParaTela());
  const fichas = comFichas ? comFichas.fichas : new RepositorioDeFichasEmMemoria();
  await renderRouter({
    index: () => (
      <TelaInicial
        escolherTreinoDoDia={inicio.escolherTreinoDoDia}
        lerFichaParaEdicao={inicio.lerFichaParaEdicao}
        situacaoDoPrimeiroUso={new SituacaoDoPrimeiroUso(perfis, fichas)}
        registrarPerfilInicial={new RegistrarPerfilInicial(perfis)}
      />
    ),
    fichas: () => <Text>Tela das fichas</Text>,
    catalogo: () => <Text>Tela do catálogo</Text>,
  });
}

const botao = (nome: string | RegExp) => screen.queryByRole('button', { name: nome });

// O app não tem ficha nenhuma, então o início é o primeiro uso, não o treino de hoje.
async function abrirSemDados(perfis = new RepositorioDoPerfilEmMemoria()) {
  await abrir(perfis);
  return { perfis };
}

describe('primeiro uso na tela inicial (US-018, FL10)', () => {
  it('app sem dados pede o perfil e permite pular (CE58)', async () => {
    await abrirSemDados();

    expect(await screen.findByText(u.tituloDoPerfil)).toBeTruthy();
    expect(screen.getByLabelText(u.campoObjetivo)).toBeTruthy();
    expect(screen.getByLabelText(u.campoNivel)).toBeTruthy();
    expect(screen.getByLabelText(u.campoLimitacoes)).toBeTruthy();
    expect(screen.getByLabelText(u.campoSexo)).toBeTruthy();
    expect(botao(u.salvarPerfil)).toBeTruthy();
    expect(botao(u.pularPerfil)).toBeTruthy();
    expect(botao(u.criarManualmente)).toBeNull();
  });

  it('pular grava o perfil vazio e segue para os caminhos da primeira ficha', async () => {
    const { perfis } = await abrirSemDados();

    await fireEvent.press(await screen.findByRole('button', { name: u.pularPerfil }));

    expect(await screen.findByText(u.tituloDosCaminhos)).toBeTruthy();
    expect(await perfis.ler()).toEqual(PERFIL_VAZIO);
    expect(screen.queryByText(u.tituloDoPerfil)).toBeNull();
  });

  it('salvar grava o que foi digitado e segue para os caminhos', async () => {
    const { perfis } = await abrirSemDados();

    await fireEvent.changeText(await screen.findByLabelText(u.campoObjetivo), 'hipertrofia');
    await fireEvent.changeText(screen.getByLabelText(u.campoSexo), 'masculino');
    await fireEvent.press(screen.getByRole('button', { name: u.salvarPerfil }));

    expect(await screen.findByText(u.tituloDosCaminhos)).toBeTruthy();
    expect(await perfis.ler()).toEqual({
      ...PERFIL_VAZIO,
      objetivo: 'hipertrofia',
      sexo: 'masculino',
    });
  });

  it('enquanto importar, IA e treino livre não existem, só aparece criar manualmente', async () => {
    await abrirSemDados();

    await fireEvent.press(await screen.findByRole('button', { name: u.pularPerfil }));

    expect(await screen.findByRole('button', { name: u.criarManualmente })).toBeTruthy();
    expect(botao(/importar/i)).toBeNull();
    expect(botao(/IA/)).toBeNull();
    expect(botao(/treino livre/i)).toBeNull();
    expect(screen.queryByText(/em breve/i)).toBeNull();
  });

  it('criar manualmente leva à tela das fichas', async () => {
    await abrirSemDados();
    await fireEvent.press(await screen.findByRole('button', { name: u.pularPerfil }));

    await fireEvent.press(await screen.findByRole('button', { name: u.criarManualmente }));

    expect(await screen.findByText('Tela das fichas')).toBeTruthy();
  });

  it('fechar antes da primeira ficha repete a escolha, sem pedir o perfil de novo e sem perdê-lo (CE59)', async () => {
    const perfis = new RepositorioDoPerfilEmMemoria();
    const preenchido = perfilDeExemplo({ alturaMm: 1780 });
    await perfis.salvar(preenchido);

    await abrirSemDados(perfis);

    expect(await screen.findByText(u.tituloDosCaminhos)).toBeTruthy();
    expect(screen.queryByText(u.tituloDoPerfil)).toBeNull();
    expect(botao(u.criarManualmente)).toBeTruthy();
    expect(await perfis.ler()).toEqual(preenchido);
  });

  it('com ficha já criada, o primeiro uso não aparece e o início mostra o treino', async () => {
    const inicio = await inicioParaTela();
    await inicio.ativarFicha.executar(inicio.fichaDaDt01);

    await abrir(new RepositorioDoPerfilEmMemoria(), inicio);

    expect(await screen.findByText(textos.inicio.sugerido)).toBeTruthy();
    expect(screen.queryByText(u.tituloDoPerfil)).toBeNull();
    expect(screen.queryByText(u.tituloDosCaminhos)).toBeNull();
  });
});
