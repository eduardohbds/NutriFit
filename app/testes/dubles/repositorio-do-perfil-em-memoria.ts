import type { RepositorioDoPerfil } from '../../src/aplicacao/portas/repositorio-do-perfil';
import type { Perfil } from '../../src/dominio/perfil';

// Linha única, como o esquema (`unico` fixo em 1). Cópia na entrada e na saída.
export class RepositorioDoPerfilEmMemoria implements RepositorioDoPerfil {
  private perfil: Perfil | null = null;

  async ler(): Promise<Perfil | null> {
    return this.perfil ? copiar(this.perfil) : null;
  }

  async salvar(perfil: Perfil): Promise<void> {
    this.perfil = copiar(perfil);
  }
}

function copiar(perfil: Perfil): Perfil {
  return { ...perfil, equipamentos: perfil.equipamentos ? [...perfil.equipamentos] : null };
}
