import { SituacaoDoPrimeiroUso } from '../../src/aplicacao/casos-de-uso/situacao-do-primeiro-uso';
import { perfilDeExemplo, PERFIL_VAZIO } from '../apoio/perfil-de-exemplo';
import { fichasParaTela } from '../apoio/fichas-de-tela';
import { RepositorioDeFichasEmMemoria } from '../dubles/repositorio-de-fichas-em-memoria';
import { RepositorioDoPerfilEmMemoria } from '../dubles/repositorio-do-perfil-em-memoria';

describe('situação do primeiro uso (US-018, FL10)', () => {
  it('sem perfil e sem ficha, pede o perfil (CE58)', async () => {
    const caso = new SituacaoDoPrimeiroUso(
      new RepositorioDoPerfilEmMemoria(),
      new RepositorioDeFichasEmMemoria(),
    );

    expect(await caso.executar()).toBe('pedir_perfil');
  });

  it('com o perfil preenchido ou pulado e sem ficha, pede a escolha da primeira ficha (CE59)', async () => {
    for (const perfil of [perfilDeExemplo(), PERFIL_VAZIO]) {
      const perfis = new RepositorioDoPerfilEmMemoria();
      await perfis.salvar(perfil);

      const caso = new SituacaoDoPrimeiroUso(perfis, new RepositorioDeFichasEmMemoria());

      expect(await caso.executar()).toBe('escolher_caminho');
    }
  });

  it('com ao menos uma ficha, o primeiro uso acabou, tenha ou não perfil', async () => {
    const { fichas } = await fichasParaTela();

    const semPerfil = new SituacaoDoPrimeiroUso(new RepositorioDoPerfilEmMemoria(), fichas);

    expect(await semPerfil.executar()).toBe('concluido');
  });

  it('só lê: não grava perfil nenhum', async () => {
    const perfis = new RepositorioDoPerfilEmMemoria();

    await new SituacaoDoPrimeiroUso(perfis, new RepositorioDeFichasEmMemoria()).executar();

    expect(await perfis.ler()).toBeNull();
  });
});
