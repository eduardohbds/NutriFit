import { drizzle } from 'drizzle-orm/better-sqlite3';

import { RepositorioDoPerfilSqlite } from '../../src/adaptadores/sqlite/repositorio-do-perfil-sqlite';
import { abrirBancoMigrado } from '../apoio/banco-sqlite';
import { RepositorioDoPerfilEmMemoria } from '../dubles/repositorio-do-perfil-em-memoria';
import { contratoDoRepositorioDoPerfil } from './repositorio-do-perfil.contrato';

contratoDoRepositorioDoPerfil('falso em memória', () => new RepositorioDoPerfilEmMemoria());

contratoDoRepositorioDoPerfil(
  'adaptador SQLite',
  () => new RepositorioDoPerfilSqlite(drizzle(abrirBancoMigrado())),
);
