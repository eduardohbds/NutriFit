import { RegistrarPerfilInicial } from '../../src/aplicacao/casos-de-uso/registrar-perfil-inicial';
import { PERFIL_VAZIO, perfilDeExemplo } from '../apoio/perfil-de-exemplo';
import { RepositorioDoPerfilEmMemoria } from '../dubles/repositorio-do-perfil-em-memoria';

describe('registrar o perfil do primeiro uso (US-018, RF22)', () => {
  it('pular grava um perfil vazio, para a pergunta não voltar (CE58)', async () => {
    const perfis = new RepositorioDoPerfilEmMemoria();

    await new RegistrarPerfilInicial(perfis).executar(null);

    expect(await perfis.ler()).toEqual(PERFIL_VAZIO);
  });

  it('grava só os campos informados, aparados, e deixa os outros nulos', async () => {
    const perfis = new RepositorioDoPerfilEmMemoria();

    await new RegistrarPerfilInicial(perfis).executar({
      objetivo: '  hipertrofia ',
      nivel: 'intermediário',
      limitacoes: '',
      sexo: '   ',
    });

    expect(await perfis.ler()).toEqual({
      ...PERFIL_VAZIO,
      objetivo: 'hipertrofia',
      nivel: 'intermediário',
    });
  });

  it('não impõe regra de valor: qualquer texto é aceito (a validação é da US-017)', async () => {
    const perfis = new RepositorioDoPerfilEmMemoria();

    await new RegistrarPerfilInicial(perfis).executar({
      objetivo: 'qualquer coisa',
      nivel: 'x',
      limitacoes: 'joelho',
      sexo: 'outro',
    });

    expect((await perfis.ler())?.sexo).toBe('outro');
  });

  it('com perfil já gravado, não troca nada (o perfil é preservado, CE59)', async () => {
    const perfis = new RepositorioDoPerfilEmMemoria();
    const existente = perfilDeExemplo({ alturaMm: 1780 });
    await perfis.salvar(existente);

    await new RegistrarPerfilInicial(perfis).executar(null);
    await new RegistrarPerfilInicial(perfis).executar({
      objetivo: 'outro',
      nivel: null,
      limitacoes: null,
      sexo: null,
    });

    expect(await perfis.ler()).toEqual(existente);
  });
});
