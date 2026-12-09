import type { RepositorioDoPerfil } from '../../src/aplicacao/portas/repositorio-do-perfil';
import { PERFIL_VAZIO, perfilDeExemplo } from '../apoio/perfil-de-exemplo';

// Roda contra o falso em memória e contra o adaptador SQLite: os dois precisam passar (RT05).
export function contratoDoRepositorioDoPerfil(nome: string, criar: () => RepositorioDoPerfil) {
  describe(`contrato do RepositorioDoPerfil: ${nome}`, () => {
    it('sem nenhum perfil gravado, lê nulo (app sem dados, CE58)', async () => {
      expect(await criar().ler()).toBeNull();
    });

    it('guarda o perfil com todos os campos, inclusive a lista de equipamentos', async () => {
      const perfis = criar();
      const perfil = perfilDeExemplo({ alturaMm: 1780, limiarRir: 3, bloqueioAtivo: false });

      await perfis.salvar(perfil);

      expect(await perfis.ler()).toEqual(perfil);
    });

    it('guarda o perfil vazio como um perfil existente, diferente de nenhum perfil', async () => {
      const perfis = criar();

      await perfis.salvar(PERFIL_VAZIO);

      expect(await perfis.ler()).toEqual(PERFIL_VAZIO);
    });

    it('salvar de novo troca o perfil, sem criar um segundo', async () => {
      const perfis = criar();
      await perfis.salvar(perfilDeExemplo());

      const novo = perfilDeExemplo({ objetivo: 'força', equipamentos: null });
      await perfis.salvar(novo);

      expect(await perfis.ler()).toEqual(novo);
    });
  });
}
