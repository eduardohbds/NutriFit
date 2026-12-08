# Backlog

<!--
Fontes: Especificação de Requisitos: App de Treino com IA (rev. 32) e Arquitetura: App de Treino com IA (4 nov. 2026).
Ordem dos épicos: segue a seção 26 da especificação (BL01 a BL06 são P1) e, depois, prioriza o que reduz riscos altos da seção 24 (RK01 a RK05).
Códigos entre parênteses (RF, RB, CC, TE, CR, CE, SEG, VE, RNF, SP, RT) apontam para a especificação ou para a arquitetura e devem ser mantidos nos testes.
Spikes (SP01 a SP05, seção 15 da arquitetura) aparecem antes da história que dependem deles. Spike é código descartável numa branch própria; a resposta vai para as notas de domínio do AGENTS.md.
Falhas inaceitáveis: FI-1 a FI-6 seguem a ordem da tabela da seção 2 do AGENTS.md. Toda história que toca uma delas exige parar e chamar o usuário antes de mudar a regra (AGENTS.md, seção 6).
  FI-1 Perder uma série já concluída
  FI-2 Mostrar número errado em séries válidas, 1RM, recordes ou composição corporal
  FI-3 IA alterar a ficha além do pedido ou mexer em exercício travado
  FI-4 Apagar ou alterar versão de ficha, sessão registrada ou histórico
  FI-5 Importação ou restauração substituir ou corromper dados sem o usuário saber
  FI-6 Dado de saúde ou credencial sair do aparelho sem o usuário saber
Cada história é executada pela skill historia e fecha em um commit. Mensagens de erro na tela dizem o valor recebido e o formato esperado; o registro de falhas guarda só campo e regra (AGENTS.md, seção 5).
-->

## Épico E-01: Fundação de dados (BL01, BL02, BL03 · P1)
Objetivo: o app guarda fichas, sessões e medidas em um modelo versionado, que migra sem perda entre versões do app, preserva o histórico imutável e registra falhas sem expor dados pessoais.

### SP01: Esqueleto Expo, SQLite, Drizzle e login Google em APK de release
- Status: aceita (2026-11-10). APK de release assinado pelo GitHub Actions instalado no aparelho; gravação no SQLite e login Google funcionaram. Não verificado no spike: sobrevivência da série a fechamento forçado (fica para a US-001, RNF08) e conferência explícita do `journal_mode` na tela. Código na branch spike/esqueleto, que não entra na main.
- Tipo: spike (código descartável em branch própria), antes da US-001
- Pergunta: o esqueleto React Native com Expo, TypeScript, SQLite via Drizzle e login Google funciona num APK de release assinado no Poco M5s com MIUI 14?
- Critério de saída: APK de release instalado no Poco M5s, uma migração aplicada na abertura, login Google concluído e versões de Expo, Drizzle e módulos nativos fixadas.
- Saída esperada: versões fixadas e problemas encontrados registrados nas notas de domínio do AGENTS.md; a implementação volta pela US-001 com TDD.
- Riscos tratados: RT06 (atualização do Expo quebrar módulos nativos).

### US-041: Pipeline de CI e build do APK assinado (quebrada em US-041a, US-041b e US-041c)
A história original não cabia num commit: a main não tinha app (o código do SP01 não entra nela) e o pipeline exige esqueleto, ferramentas de qualidade e dois workflows. Os seis critérios originais estão distribuídos abaixo. Contexto comum: o AGENTS.md exige CI completo verde antes de todo commit e define "deploy" como tag de versão do APK; sem esse pipeline, nenhuma outra história consegue cumprir o checklist (AGENTS.md, seções 4, 7 e 9).

### US-041a: Esqueleto do projeto com testes rodando
- Status: aceita
- Contexto: a main não tem app; as demais histórias precisam de um projeto Expo com as versões fixadas no SP01 e de um runner de testes.
- Critérios de aceite (cada um vira um teste):
  - Dado o projeto recém-clonado, quando `npm ci` e `npm test` rodam em app/, então os testes passam sem interação nem rede.
  - Dado o app/package.json, quando inspecionado, então as versões de Expo, React Native, expo-sqlite, Drizzle e Google Sign-In são exatamente as fixadas no AGENTS.md, seção 11.
  - Dado o app.config, quando lido, então o pacote Android é `com.ehbds.nutrifit` (ou `.dev` com APP_VARIANT=dev) e o nome é "NutriFit" (ou "NutriFit (dev)").
  - Dado o repositório, quando inspecionado, então existem as pastas de camadas de app/src (dominio, aplicacao, adaptadores, interface, composicao) e as rotas ficam em app/app/.
- Fora do escopo: Prettier, ESLint, boundaries, gitleaks, workflows, banco, login Google.
- Falha inaceitável envolvida: nenhuma.
- Notas de domínio: dependências novas aprovadas: jest, jest-expo, @testing-library/react-native.

### US-041b: `npm run ci` local com camadas e segredos
- Status: aceita
- Contexto: ver US-041. Depende da US-041a.
- Critérios de aceite (cada um vira um teste):
  - Dado o repositório, quando `npm run ci` roda, então executa formatação, lint, checagem de tipos, regra de camadas, testes, `npm audit` sem vulnerabilidade alta e gitleaks, e falha se qualquer etapa falhar.
  - Dado um arquivo em app/src/dominio que importa React, Expo, Drizzle ou um adaptador, quando o CI roda, então o eslint-plugin-boundaries reprova o commit (RT03).
  - Dado um segredo de teste falso commitado, quando o CI roda, então o gitleaks reprova.
  - Dado o código do app, quando inspecionado, então nenhuma variável EXPO_PUBLIC_ contém segredo.
- Fora do escopo: workflows do GitHub; publicação na Play Store.
- Falha inaceitável envolvida: FI-6 (dado de saúde ou credencial saindo sem o usuário saber).
- Notas de domínio: dependências novas aprovadas: prettier, eslint, eslint-plugin-boundaries; gitleaks é binário. CodeQL é pago em repositório privado, por isso a análise de segurança do MVP fica com regras de segurança do ESLint, auditoria de dependências e gitleaks.

### US-041c: Workflows do GitHub Actions e APK assinado
- Status: aceita
- Contexto: ver US-041. Depende da US-041b.
- Critérios de aceite (cada um vira um teste):
  - Dado um push ou pull request, quando o GitHub Actions roda, então executa o mesmo `npm run ci`.
  - Dada uma tag de versão, quando o GitHub Actions roda, então gera o APK de release assinado com a chave dos segredos ANDROID_KEYSTORE_* como artefato, sem imprimir nenhum segredo no log.
- Fora do escopo: publicação na Play Store; deploy do Worker (US-032).
- Falha inaceitável envolvida: FI-6 (dado de saúde ou credencial saindo sem o usuário saber).
- Notas de domínio: partir do workflow do SP01 (branch spike/esqueleto); o escopo `workflow` do token é necessário (AGENTS.md, seção 10).

#### Notas da US-041 original
- Depende do SP01 (versões fixadas). A chave de assinatura fica guardada em dois lugares para não perder a possibilidade de atualizar o app (RT01). CodeQL é pago em repositório privado, por isso a análise de segurança do MVP fica com regras de segurança do ESLint, auditoria de dependências e gitleaks.

### US-044: Publicar o APK assinado numa Release do GitHub
- Status: aceita
- Contexto: achado da US-001f. O workflow `apk` só envia o APK como artefato da execução (`nutrifit-apk`, cerca de 39 MB, guardado por 90 dias): o download exige login e chega num .zip, o que atrapalha instalar pelo app do GitHub no Poco M5s. Depende da US-041c.
- Critérios de aceite (cada um vira um teste):
  - Dada uma tag de versão, quando o workflow `apk` termina com sucesso, então existe uma Release com o nome da tag e o APK assinado anexado, com link direto de download.
  - Dada uma execução repetida da mesma tag, quando o workflow roda de novo, então atualiza o anexo da Release, sem falhar nem duplicar.
  - Dado o workflow, quando ele publica a Release, então a permissão de escrita fica só no job que publica, e nenhum segredo `ANDROID_KEYSTORE_*` é impresso no log.
- Fora do escopo: publicação na Play Store; atualização automática do app; notas de versão geradas; trocar a chave de assinatura.
- Falha inaceitável envolvida: FI-6 (dado de saúde ou credencial saindo sem o usuário saber).
- Notas de domínio: o repositório é público, então uma Release comum deixa o APK baixável por qualquer pessoa. O APK leva só valores `EXPO_PUBLIC_` (URL do Worker e id do cliente OAuth, públicos por desenho) e nenhum segredo, e o usuário decidiu (2026-11-14) que a Release seja pública. Se a história passar a envolver segredo ou algo mais arriscado, o usuário decide de novo. Usar o `gh release` do próprio runner, sem action de terceiros (sem dependência nova); `permissions: contents: write` só no job de publicação (hoje o workflow tem `contents: read`). O teste lê o YAML (`testes/workflows`); a publicação de verdade se confere na tag seguinte.

### US-001: Modelo de dados versionado com migração sem perda (quebrada em US-001a a US-001e)
A história original não cabia num commit: junta objetos de valor, o esquema inteiro, a migração com volta à cópia e a durabilidade da gravação. Os sete critérios originais estão distribuídos abaixo; a US-003 foi antecipada para antes da US-001c, porque a migração segura precisa registrar a falha. Contexto comum: tudo o que vem depois grava dados neste modelo, e uma atualização que perde dados destrói a confiança no histórico, que é o núcleo do produto (RNF13, RNF32).

### US-001a: Objetos de valor de carga, identificador e data
- Status: aceita
- Contexto: ver US-001. Primeira história com código de domínio; define o exemplo de objeto de valor do AGENTS.md, seção 5.
- Critérios de aceite (cada um vira um teste):
  - Dada uma carga de 22,5 kg, quando ela é convertida para libras e de volta várias vezes, então o valor gravado continua exatamente 22 500 g e nenhum recorde aparece ou some (arquitetura 7.1).
  - Dados registros criados no aparelho, quando são gravados, então recebem identificador UUID v7 e datas em ISO 8601 UTC.
- Fora do escopo: banco, esquema, telas.
- Falha inaceitável envolvida: FI-2 (número errado).
- Notas de domínio: carga em gramas inteiros e circunferências em milímetros inteiros; lb e arredondamento só na exibição (1 kg = 2,20462 lb, seção 13.7). Datas em UTC; o fuso do aparelho só entra na exibição e no cálculo da semana (RB16). Dependência nova aprovada: `uuid` (geração do UUID v7), atrás de uma interface do projeto.

### US-001b: Esquema inicial e primeira migração
- Status: aceita
- Contexto: ver US-001. Depende da US-001a.
- Critérios de aceite (cada um vira um teste):
  - Dado um banco vazio, quando o app abre, então a migração inicial do drizzle-kit cria todas as tabelas do modelo, e o diagrama ER em docs/modelo-de-dados.md é gerado do esquema.
  - Dados os vínculos obrigatórios da seção 18.6, quando se tenta gravar série executada sem exercício da sessão, exercício da sessão sem sessão, ou série planejada sem item, rotina ou versão da ficha, então o banco recusa.
  - Dada uma sessão sem ficha e sem versão, quando gravada, então é aceita (treino livre, SL18).
  - Dada uma etapa de drop-set, quando gravada, então pertence a uma série executada (arquitetura 7.2).
- Fora do escopo: migração de versão anterior e aplicação da migração na abertura do app (US-001c); configuração da conexão, com WAL, sincronização completa e chaves estrangeiras (US-001d); gravação durável da série (US-001e); portas de repositório e só inserção (US-002); tabela do registro de falhas (US-003).
- Falha inaceitável envolvida: FI-4 (apagar ou alterar versão, sessão ou histórico).
- Notas de domínio: a lista de entidades e do que é único ou obrigatório é aprovada pelo usuário antes do Red (AGENTS.md, seção 6). Vínculos: série executada → exercício da sessão → sessão; série planejada → item → rotina → versão da ficha (seção 18.6). Dependência nova aprovada: `better-sqlite3` (só desenvolvimento), para rodar o SQLite real no Jest. Lista de tabelas aprovada em 2026-11-10: as 16 entidades da seção 18.2 (sem registro de falha) mais etapa de drop-set, com listas em tabelas filhas (sinônimos, grupos do exercício); versão atual da ficha é a de maior número, sem coluna; série e medição removidas ganham `removida_em`; meta semanal em centésimos inteiros; os 16 grupos entram na migração. O diagrama ER é gerado do snapshot do drizzle-kit, sem dependência nova. O critério da suíte de contrato da porta de repositório passou para a US-002.

### US-003: Registro local de falhas sem dados pessoais
- Status: aceita
- Contexto: como só o autor testa o app (RK11), o registro local é o que permite diagnosticar erros reais sem vazar dados de saúde (RNF36, SEG13). Antecipada para antes da US-001c.
- Critérios de aceite (cada um vira um teste):
  - Dado um erro inesperado, quando ele ocorre, então o app mostra mensagem simples com opção de tentar de novo e cria um registro de falha (CE62).
  - Dados os testes de falha provocada, quando os registros são inspecionados, então não contêm credenciais, texto de comandos à IA, valores de medidas nem conteúdo de fichas e sessões (SEG13).
  - Dada uma falha de importação, backup, restauração ou IA, quando registrada, então o evento é um JSON com os campos quando, nivel, onde, codigo, campo, esperado e versaoApp, e nunca o valor recebido.
  - Dado o app, quando inspecionado, então nenhum registro de falha é enviado a terceiros (RES12).
  - Dado um erro inesperado, quando o app se recupera, então os dados já gravados estão preservados (CE62).
- Fora do escopo: envio de registros para fora do aparelho.
- Falha inaceitável envolvida: FI-6 (dado de saúde ou credencial saindo sem o usuário saber).
- Notas de domínio: o registro serve para diagnóstico do próprio usuário, que é o único dono dos dados (RB41).

### US-001c: Migração sem perda, com cópia e volta
- Status: aceita
- Contexto: ver US-001. Depende da US-001b e da US-003.
- Critérios de aceite (cada um vira um teste):
  - Dado um aparelho com dados gravados pela versão anterior do modelo, quando o app atualizado abre, então todas as fichas, versões, sessões, séries e medidas continuam presentes com os mesmos valores (CE63).
  - Dado que a migração falha no meio, quando o app abre, então os dados anteriores ficam intactos e o usuário é informado (CE63).
  - Dada uma migração, quando ela começa, então o app copia o arquivo do banco para uma pasta interna e só apaga a cópia depois que os totais de séries e sessões batem; se algo falhar, volta à cópia e registra a falha (arquitetura 7.3).
- Fora do escopo: backup externo (E-07).
- Falha inaceitável envolvida: FI-1 (perder série concluída); FI-4 (apagar ou alterar versão, sessão ou histórico).
- Notas de domínio: uma migração SQL por mudança, e cada migração ganha um teste que parte de um banco da versão anterior com dados de exemplo. Como ainda só existe a migração inicial, o Red define como simular a "versão seguinte" sem criar migração de produção.

### US-001d: Conexão durável e migração ao abrir o app
- Status: aceita
- Contexto: ver US-001. Depende da US-001b e da US-001c. Liga o que as histórias anteriores deixaram solto: o banco real do aparelho, configurado para não perder dados, e a migração segura rodando quando o app abre.
- Critérios de aceite (cada um vira um teste):
  - Dado o banco aberto pelo app, quando a conexão é configurada, então usa o modo WAL, sincronização completa e chaves estrangeiras ligadas (RNF08).
  - Dado um aparelho com o banco da versão anterior, quando o app abre, então a migração roda pela MigrarBanco antes de qualquer tela usar o banco, e o resultado vira aviso ao usuário quando for revertido ou não migrado (CE63).
  - Dado o arquivo do banco, quando a cópia da migração é feita, então a conexão está fechada e sem escrita pendente no arquivo -wal (obstáculo registrado na US-001c).
- Fora do escopo: gravar séries (US-001e); telas de registro (US-013).
- Falha inaceitável envolvida: FI-1 (perder série concluída).
- Notas de domínio: o EsquemaDoBanco de produção usa o expo-sqlite e só roda no aparelho; no Jest se cobrem a configuração (por uma porta mínima de conexão, com falso e contrato contra o better-sqlite3) e a ordem abrir, migrar, usar. O arquivo aberto de verdade, a cópia e a volta no aparelho são verificados no Poco M5s (N6). Verificar no N6 também se o uuid 14 gera o UUID v7 no Hermes (sem crypto global); se não gerar, a correção é história nova com expo-crypto, que precisa de aprovação.

### US-001f: O app empacota as migrações no APK
- Status: aceita
- Contexto: achado da US-001d. O workflow `apk` da tag `v0.0.2` falhou em `createBundleReleaseJsAndAssets` com `Unable to resolve "./0000_esquema-inicial.sql" from "drizzle/migrations.js"`. A US-001c entrou na main sem `metro.config.js` e sem `babel.config.js`, que o SP01 já tinha registrado como obrigatórios (AGENTS.md, seção 10). O `npm run ci` passou porque o Jest não empacota com o Metro; desde a US-001c nenhum APK com migrações foi gerado. Depende da US-001d.
- Critérios de aceite (cada um vira um teste):
  - Dada a configuração do Metro do app, quando ela é carregada, então `.sql` está entre as extensões de código-fonte resolvidas.
  - Dada a configuração do Babel do app, quando um arquivo `.sql` é importado, então o plugin `inline-import` o transforma em texto dentro do pacote.
  - Dado `drizzle/migrations.js`, quando o Metro o empacota para Android, então todos os `.sql` importados resolvem, sem erro de módulo não encontrado.
- Fora do escopo: criar a tag e rodar o workflow (depois do merge: tag `v0.0.3` e conferência do `apk`, feitas pelo usuário); verificar no aparelho a abertura do banco e o uuid v7 no Hermes (N6, notas da US-001d); item US-043 (teste de interface lento no CI).
- Falha inaceitável envolvida: nenhuma, mas bloqueia o N6 de FI-1 e FI-4, que só se verifica com APK instalado.
- Notas de domínio: os dois arquivos são os do spike (branch spike/esqueleto): `metro.config.js` com `getDefaultConfig` e `sourceExts.push('sql')`; `babel.config.js` com `babel-preset-expo` e `['inline-import', { extensions: ['.sql'] }]`. Com `babel.config.js` próprio, o `babel-preset-expo` precisa ser dependência direta no `package.json` (obstáculo da US-001c); hoje só existe como transitivo do `expo`, então adicioná-lo é dependência nova e precisa da aprovação do usuário antes do Red. O Red decide como testar o empacotamento sem o Gradle (por exemplo, `Metro.runBuild` ou `expo export` só do ponto de entrada). Registrar o obstáculo na seção 10 ao fechar.

### US-001e: Gravação durável da série
- Status: aceita
- Contexto: ver US-001. Depende da US-001d e da US-002b (porta de sessões, só inserção).
- Critérios de aceite (cada um vira um teste):
  - Dado que o app grava uma série, quando o processo é encerrado logo após a confirmação, então a série está presente na reabertura (RNF08).
  - Dado que falta espaço no aparelho ao gravar, quando o usuário confirma, então nada é gravado pela metade, o que foi digitado permanece na tela e é possível tentar de novo (CE61).
- Fora do escopo: telas de registro (US-013).
- Falha inaceitável envolvida: FI-1 (perder série concluída).
- Notas de domínio: cada série concluída é gravada numa transação própria antes de qualquer chamada de rede. No Jest se cobrem a transação em arquivo SQLite real (fechar e reabrir o arquivo) e o disco cheio simulado; o fechamento forçado real é verificado no Poco M5s (N6), pendência herdada do SP01.

### US-002: Regras de integridade e histórico que não muda (quebrada em US-002a a US-002d)
A história original não cabia num commit: cada critério pede uma porta de repositório própria (fichas, sessões, catálogo, ações da IA), com falso em memória, adaptador SQLite e suíte de contrato, além de tipos de domínio que ainda não existem. Os seis critérios originais estão distribuídos abaixo; o da suíte de contrato vale para cada porta, em cada história. Contexto comum: versões da ficha, sessões presas à versão e ações da IA são a base do desfazer e da comparação antes e depois; se o histórico puder ser reescrito, o produto perde a rastreabilidade prometida (RB02, RB03, RB04).
- Notas de domínio comuns: tabelas de versão, rotina, item e série planejada só recebem inserção, e o repositório não expõe atualização nem exclusão; a exclusão física só existe em ApagarTudo. Importação, ação da IA e restauração passam pela porta UnidadeDeTrabalho, numa transação única (RNF09); ela entra na primeira história que precisar de alteração composta, não aqui. Valores calculados nunca são gravados, sempre recalculados: classificação da série, séries válidas por grupo e semana, recordes, carga máxima, 1RM, RCE, percentual de gordura, massas, duração da sessão e proporção de ações da IA desfeitas.

### US-002a: Fichas e versões que só recebem inserção
- Status: aceita
- Contexto: ver US-002. Primeira porta de repositório do projeto; define o exemplo de porta, falso e suíte de contrato do AGENTS.md, seção 5.
- Critérios de aceite (cada um vira um teste):
  - Dada uma ficha com versões, quando qualquer alteração é salva, então uma nova versão é criada e nenhuma versão anterior é alterada ou apagada (RB02).
  - Dada a porta RepositorioDeFichas, quando a suíte de contrato roda, então passa contra o falso em memória e contra o adaptador SQLite.
- Fora do escopo: telas e edição completa da ficha (US-007 e US-008); consultar versões e desfazer (US-010); arquivar (US-002c); sessões (US-002b).
- Falha inaceitável envolvida: FI-4 (apagar ou alterar versão, sessão ou histórico).
- Notas de domínio: o repositório não expõe atualização nem exclusão de versão, rotina, item nem série planejada. Os tipos de domínio ficam no mínimo para guardar uma versão com seu conteúdo; as regras de meta, RIR e técnica ficam para US-007 e US-008. A lista de tipos e portas é aprovada pelo usuário antes do Red.

### US-002b: Sessões presas à versão e séries corrigidas sem valor derivado gravado
- Status: aceita
- Contexto: ver US-002. Depende da US-002a. Entrega a porta de sessões e a inserção de série que a US-001e usa.
- Critérios de aceite (cada um vira um teste):
  - Dada uma sessão registrada com a versão 2 da ficha, quando a ficha passa para a versão 3, então a sessão continua apontando para a versão 2 (RB04).
  - Dado que valores derivados (classificação, contagens, recordes, 1RM, composição) são pedidos, quando uma série é corrigida, então os valores exibidos refletem a correção sem que nenhum valor derivado tenha sido gravado (seção 18.6).
  - Dada a porta RepositorioDeSessoes, quando a suíte de contrato roda, então passa contra o falso em memória e contra o adaptador SQLite.
- Fora do escopo: gravação durável e transação por série (US-001e); telas de registro (US-013); o cálculo dos valores derivados (US-019, US-020, US-025).
- Falha inaceitável envolvida: FI-4 (apagar ou alterar versão, sessão ou histórico); FI-1 (perder série concluída).
- Notas de domínio: série corrigida ou removida ganha `removida_em`, sem exclusão física. O critério dos valores derivados se verifica no esquema (nenhuma coluna de valor derivado) e na porta (nenhum método grava valor derivado).

### US-002c: Arquivar em vez de excluir
- Status: aceita
- Contexto: ver US-002. Depende da US-002a e da US-002b.
- Critérios de aceite (cada um vira um teste):
  - Dada uma ficha com sessões ou um exercício com histórico, quando o usuário tenta excluir, então só a opção de arquivar está disponível (seção 18.6).
  - Dada a porta RepositorioDoCatalogo, quando a suíte de contrato roda, então passa contra o falso em memória e contra o adaptador SQLite.
- Fora do escopo: telas de arquivar (US-009); catálogo inicial e criação de exercícios (US-004 e US-005); mesclar duplicados (US-006).
- Falha inaceitável envolvida: FI-4 (apagar ou alterar versão, sessão ou histórico).
- Notas de domínio: a porta do catálogo nasce aqui com o mínimo para arquivar e consultar se há histórico; o restante vem nas US-004 a US-006. Exercício sem histórico pode ser excluído; com histórico, só arquivado. Conta como histórico ser item de qualquer versão de ficha ou constar em qualquer sessão. Ficha nunca é excluída, com ou sem sessões, só arquivada: excluir apagaria versões, que só recebem inserção (decisão do usuário, 2026-11-15).

### US-002d: Desfazer uma ação da IA muda só a marca
- Status: aceita
- Contexto: ver US-002. Depende da US-002a (a ação aponta para a versão criada).
- Critérios de aceite (cada um vira um teste):
  - Dada uma ação da IA registrada, quando ela é desfeita, então o único campo que muda é a marca de desfeita.
  - Dada a porta RepositorioDeAcoesDaIA, quando a suíte de contrato roda, então passa contra o falso em memória e contra o adaptador SQLite.
- Fora do escopo: criar a versão de desfazer e a marca na tela (US-010 e US-037); chamar a IA (E-09).
- Falha inaceitável envolvida: FI-4 (apagar ou alterar versão, sessão ou histórico).
- Notas de domínio: a coluna `desfeita` é a única alteração permitida depois de registrada (FL04). A porta é nova e não estava na tabela de portas da arquitetura (seção 5); a arquitetura precisa listá-la.

## Épico E-02: Catálogo de exercícios (BL04 · P1)
Objetivo: o usuário tem um catálogo com os grupos musculares de cada exercício, para que fichas, importação e contagem de séries válidas funcionem sem duplicar exercícios.

### US-004: Catálogo inicial com grupos musculares (quebrada em US-004a a US-004c)
A história original não cabia num commit: ela pede dados iniciais (migração com 30 exercícios e seus grupos), uma regra de edição dos grupos com caso de uso próprio e a primeira tela de verdade do app, cada uma com testes de natureza diferente. Os três critérios originais ficam distribuídos abaixo. Contexto comum: a contagem por grupo depende de cada exercício ter grupos diretos e indiretos corretos (RB14, RF08). Notas de domínio comuns: os 16 grupos são Peitoral, Costas, Trapézio, Ombro anterior, Ombro lateral, Ombro posterior, Bíceps, Tríceps, Antebraço, Abdômen, Lombar, Quadríceps, Posterior de coxa, Glúteos, Adutores e Panturrilha (já na migração 0001). Exemplo de referência: supino reto tem peitoral direto e tríceps e ombro anterior indiretos; remada curvada tem costas direto e bíceps indireto.

### US-004a: Catálogo inicial gravado na migração e lido pela porta
- Status: aceita
- Contexto: ver US-004. Primeira parte: os dados e a leitura. Depende da US-002c (porta `RepositorioDoCatalogo`).
- Critérios de aceite (cada um vira um teste):
  - Dado um banco recém-migrado, quando o catálogo é lido pela porta, então os exercícios da seção 18.4 existem com os grupos diretos e indiretos da tabela (ex.: supino reto, remada curvada) (SL04, RF08).
  - Dado o catálogo inicial, quando os 30 itens da ficha de referência (DT01) são procurados pelo nome, então todos existem ou têm equivalente; Rosca de Punho Inversa tem o sinônimo Reverse Wrist Curl (SL04, RF08).
  - Dada a porta `RepositorioDoCatalogo`, quando a suíte de contrato roda com a leitura do catálogo, então passa contra o falso em memória e contra o adaptador SQLite.
- Fora do escopo: edição dos grupos (US-004b); tela (US-004c); criar exercícios próprios (US-005); mesclar (US-006); procurar por nome parecido ou sinônimo na busca da tela (US-005).
- Falha inaceitável envolvida: FI-2 (número errado); grupos errados distorcem as contagens.
- Notas de domínio: migração nova, só com inserções (sem apagar nem transformar dado existente), origem `inicial`, identificadores UUID v7 fixos no arquivo, como na migração 0001. Corrida ou Esteira são dois exercícios sem grupos (cardio, fora da contagem); Elevação Frontal e Elevação Frontal com Halteres são dois exercícios.

### US-004b: Editar os grupos de um exercício
- Status: aceita
- Contexto: ver US-004. Depende da US-004a.
- Critérios de aceite (cada um vira um teste):
  - Dado um exercício, quando o usuário edita os grupos, então só pode escolher entre os 16 grupos fixos da seção 18.3 (VE20).
  - Dado um exercício, quando o usuário marca o mesmo grupo como direto e indireto, então o salvamento é bloqueado com mensagem que diz o valor recebido e o formato esperado (VE20, seção 13.3).
  - Dado um exercício com grupos indiretos e nenhum direto, quando o usuário salva, então o salvamento é bloqueado (VE20).
  - Dado um exercício sem nenhum grupo, quando o usuário salva, então o caso de uso pede confirmação em vez de gravar direto, porque ele fica fora da contagem (VE20).
  - Dada a porta, quando a suíte de contrato roda com a gravação dos grupos, então passa contra o falso e contra o adaptador SQLite.
- Fora do escopo: tela (US-004c); recalcular contagens passadas (US-020); criar exercício (US-005).
- Falha inaceitável envolvida: FI-2 (número errado); FI-4 (editar grupos não pode tocar em série registrada).
- Notas de domínio: os grupos são lidos na hora do cálculo (seção 18.6), então trocar os grupos não grava nem corrige valor derivado.

### US-004c: Tela do catálogo
- Status: aceita
- Contexto: ver US-004. Primeira tela de verdade do app; depende da US-004a e da US-004b.
- Critérios de aceite (cada um vira um teste):
  - Dado o primeiro uso, quando o catálogo é aberto, então os exercícios comuns da seção 18.4 aparecem com grupos diretos e indiretos já definidos.
  - Dado um exercício na lista, quando o usuário abre a edição de grupos, então só os 16 grupos fixos são oferecidos e um grupo escolhido como direto não pode ser marcado também como indireto.
  - Dado um salvamento bloqueado pela regra de grupos, quando a tela mostra o aviso, então o texto diz o valor recebido e o formato esperado, em português do Brasil e vindo do arquivo único de textos.
- Fora do escopo: criar exercício, sinônimos e busca (US-005); mesclar (US-006); arquivar pela tela (US-009).
- Falha inaceitável envolvida: FI-2 (número errado).
- Notas de domínio: a rota do Expo Router fica fina e a tela em `src/interface`. Entra o teste de tela com o `renderRouter` (ver seção 10 do AGENTS.md sobre `await`).

### US-005: Criar e editar exercícios com sinônimos (quebrada em US-005a a US-005c)
A história original não cabia num commit: ela mistura criar exercício, sinônimos com busca e aviso de nome parecido, cada um com regra e porta próprias. Contexto comum: fichas reais usam nomes variados, e sinônimos evitam duplicação na importação (RB35, RF08). Campos do exercício: nome, grupos diretos e indiretos, unilateral (sim ou não), equipamento necessário opcional e sinônimos. Dois critérios originais não viram história nova: "só o arquivamento é oferecido para exercício com histórico" já foi entregue e testado na US-002c (`opcoesDeRemocaoDoExercicio`), e "contagens das semanas passadas recalculadas ao alterar grupos" é garantido pela US-004b (os grupos são lidos na hora do cálculo, seção 18.6) e testado na US-020 (critério de troca de método), onde a contagem passa a existir.

### US-005a: Criar exercício com grupos
- Status: aceita
- Contexto: ver US-005. Depende da US-004b (validação dos grupos).
- Critérios de aceite (cada um vira um teste):
  - Dado o catálogo, quando o usuário cria um exercício com grupo direto costas e indireto bíceps, então ele fica disponível na ficha (ativo, origem `usuario`, listado pelo catálogo).
  - Dado um nome vazio ou grupo inválido, quando o usuário cria, então nada é gravado e o erro diz o valor recebido e o formato esperado.
  - Dada a porta RepositorioDoCatalogo, quando a suíte de contrato roda, então passa contra o falso em memória e contra o adaptador SQLite.
- Fora do escopo: sinônimos (US-005b); aviso de nome parecido (US-005c); tela de criação.
- Falha inaceitável envolvida: FI-2 (grupos errados distorcem a contagem).
- Notas de domínio: reaproveita `validarGruposDoExercicio`; exercício sem grupo pede confirmação, como na US-004b.

### US-005b: Sinônimos e busca por nome ou sinônimo
- Status: aceita
- Contexto: ver US-005. Depende da US-005a.
- Critérios de aceite (cada um vira um teste):
  - Dado o exercício "Rosca de Punho Inversa", quando o usuário cadastra "Reverse Wrist Curl" como sinônimo, então a busca por qualquer dos dois nomes encontra o mesmo exercício.
  - Dada a busca, quando o texto difere só em maiúsculas, acentos ou espaços nas pontas, então encontra o mesmo exercício.
  - Dado um sinônimo já cadastrado no mesmo exercício, quando cadastrado de novo, então nada muda.
- Fora do escopo: aviso de nome parecido (US-005c); mesclar (US-006).
- Falha inaceitável envolvida: nenhuma.
- Notas de domínio: tabela `exercicio_sinonimo` já existe, com unicidade por exercício e texto; sem migração.

### US-005c: Avisar nome igual ou parecido ao criar
- Status: aceita
- Contexto: ver US-005 (RB35). Depende da US-005b (a comparação usa nome e sinônimos).
- Critérios de aceite (cada um vira um teste):
  - Dado um nome igual ou parecido com um existente (nome ou sinônimo), quando o usuário cria o exercício, então o caso de uso devolve o aviso com o exercício existente e sugere associar a ele, sem gravar.
  - Dado que o usuário confirma que quer criar mesmo assim, quando cria, então o exercício é gravado.
  - Dado um nome sem semelhança, quando cria, então grava direto, sem aviso.
- Fora do escopo: tela do aviso; importação (US-029).
- Falha inaceitável envolvida: nenhuma.
- Notas de domínio: "parecido" = igual depois de ignorar maiúsculas, acentos e espaços nas pontas; a regra exata de semelhança (distância de edição) fica para o Red propor e eu aprovar.

### US-006: Mesclar exercícios duplicados (quebrada em US-006a e US-006b)
A história original não cabia num commit: mesclar exige uma migração, uma porta nova no catálogo e uma leitura nova de histórico em outra porta, cada uma com falso e suíte de contrato. Contexto comum: duplicatas criadas por engano dividem o histórico e escondem recordes (RF08). Decisão do usuário: a mesclagem é por vínculo, sem reescrever histórico. O exercício descartado fica arquivado e aponta para o mantido; `exercicio_sessao.exercicio_id` e `item.exercicio_id` não mudam, porque sessões e versões de ficha não podem ser alteradas (RB02, RB03, FI-4). A leitura trata os dois como um só pelo vínculo. O critério original "recordes exibidos são os do histórico combinado" depende do cálculo de recordes, que ainda não existe: a US-006b entrega o histórico combinado de que os recordes vão ler, e o teste dos recordes entra na história que os calcular.

### US-006a: Mesclar por vínculo, sem reescrever histórico
- Status: aceita
- Contexto: ver US-006. Depende da US-005b (sinônimos).
- Critérios de aceite (cada um vira um teste):
  - Dados dois exercícios duplicados, quando o usuário mescla o descartado no mantido, então o descartado fica arquivado e vinculado ao mantido, e nenhuma linha de sessão, de item de versão ou de série é alterada.
  - Dada a mesclagem, quando termina, então o nome do descartado é sinônimo do mantido e a busca o acha pelo nome antigo (sem duplicar se já era sinônimo).
  - Dado um pedido inválido (o mesmo exercício nos dois lados, exercício inexistente, descartado já mesclado ou mantido que já foi mesclado em outro), quando o usuário mescla, então nada é gravado e o erro diz o valor recebido e o formato esperado.
  - Dado um descartado que já havia recebido mesclagens, quando é mesclado, então os que apontavam para ele passam a apontar para o mantido, sem cadeia de vínculos.
  - Dada a migração nova, quando roda em banco vazio e em banco com sessões e fichas, então a coluna de vínculo existe, vazia, e nenhum dado existente muda.
  - Dada a porta RepositorioDoCatalogo, quando a suíte de contrato roda, então passa contra o falso em memória e contra o adaptador SQLite.
- Fora do escopo: ler o histórico combinado e recordes (US-006b); tela de mesclagem; desfazer uma mesclagem; mesclagem automática sem ação do usuário.
- Falha inaceitável envolvida: FI-4 (apagar ou alterar versão, sessão ou histórico): só a tabela `exercicio` é escrita.
- Notas de domínio: migração aditiva, uma coluna `mesclado_em_id` anulável em `exercicio`, com chave estrangeira para `exercicio.id`; não transforma dado existente. O vínculo e o arquivamento entram numa transação só. Não mexer em `ExercicioDoCatalogo`, para não alterar testes aprovados: a leitura dos vínculos entra por um método próprio da porta, `exerciciosEquivalentes(id)`.

### US-006b: Histórico combinado do exercício mesclado
- Status: aceita
- Contexto: ver US-006. Depende da US-006a.
- Critérios de aceite (cada um vira um teste):
  - Dados dois exercícios duplicados com sessões em ambos, quando mesclados, então o histórico lido pelo mantido (ou pelo descartado) traz as séries dos dois e a contagem total é a soma das contagens de antes.
  - Dadas séries corrigidas ou removidas (`removida_em`), quando o histórico é lido, então só as ativas entram na contagem.
  - Dado um exercício nunca mesclado, quando o histórico é lido, então traz só as séries dele, como antes.
  - Dada a nova leitura de séries por exercício, quando a suíte de contrato roda, então passa contra o falso em memória e contra o adaptador SQLite.
- Fora do escopo: cálculo e exibição de recordes (história própria, FI-2); tela.
- Falha inaceitável envolvida: FI-4 (só leitura).
- Notas de domínio: o caso de uso combina as duas portas, `exerciciosEquivalentes` do catálogo e uma leitura de séries por vários exercícios nas sessões, para os dois repositórios não precisarem se conhecer. A história que calcular recordes lê por este caso de uso e leva o teste "recordes dos dois exercícios mesclados".

## Épico E-03: Fichas, versões e travas (BL05 · P1)
Objetivo: o usuário monta e edita fichas com todos os detalhes por série, consulta e restaura versões e protege exercícios contra alteração da IA.

### US-007: Criar e editar ficha com rotinas (quebrada em US-007a e US-007b)
A história original não cabia num commit: ela mistura as regras de uma ficha válida (tipo único de rotina, meta, técnica, séries, linha indicada), o salvamento como versão nova e a recriação da ficha de referência de 30 linhas, que ainda depende de um dado que não está no repositório. Contexto comum: a ficha é o plano que o registro de treino executa; sem ela o app não tem uso na academia (RF05, RB01). Os critérios são de caso de uso, como nas US-005 e US-006; a tela de edição da ficha não faz parte deles.

### US-007a: Validar e salvar ficha como versão nova
- Status: aceita
- Contexto: ver US-007. Depende da US-002a (versões que só recebem inserção) e do catálogo (US-004).
- Critérios de aceite (cada um vira um teste):
  - Dada uma ficha nova, quando as rotinas misturam dia da semana e rótulo de rotação (Treino A, B, C), então o salvamento é bloqueado indicando a rotina (RB01); com todas do mesmo tipo é aceito.
  - Dada uma rotina com exercícios do catálogo, com ordem, séries (meta, carga, técnica, descanso), unilateral, grupo e observações, quando o usuário salva, então os dados são gravados como nova versão com autor usuário, data e motivo opcional (RB02): a ficha nova grava a versão 1, e uma ficha existente grava a seguinte sem tocar nas anteriores.
  - Dado um exercício sem séries, uma meta inválida, uma técnica fora da lista aceita, uma ordem repetida na rotina ou um exercício que não existe no catálogo, quando o usuário salva, então o salvamento é bloqueado, nada é gravado e o erro indica a rotina e a linha, com o valor recebido e o formato esperado.
  - Dado o texto de uma meta, quando é lido, então 10 vira repetições, 8-12 vira faixa, falha vira até a falha, 60s e 30min viram tempo (em segundos), e qualquer outra forma é recusada.
- Fora do escopo: listas por série e grupos em sequência (US-008); versões, consulta e restauração (US-010); tela de edição da ficha; ficha de referência (US-007b); importação.
- Falha inaceitável envolvida: FI-4 (apagar ou alterar versão, sessão ou histórico): só entram versões novas.
- Notas de domínio: meta aceita repetições (10), faixa (8-12), falha ou tempo (60s, 30min). Carga vazia significa peso corporal ou carga a definir. Técnicas aceitas: aquecimento, drop-set, rest-pause, repetições parciais, negativa, isometria, cluster ou "-". O registro das etapas do drop-set está na US-039 (SL16 resolvida). Sem migração: o modelo e a porta RepositorioDeFichas já existem.

### US-007b: Recriar a ficha de referência (DT01) manualmente
- Status: aceita
- Contexto: ver US-007. Depende da US-007a e da ficha de referência (DT01), as 30 linhas da ficha anexada, entregue em docs/DT01_ficha_v1.csv (e .xlsx e imagem).
- Critérios de aceite (cada um vira um teste):
  - Dada a ficha de referência, com 5 dias (segunda a sexta) e 6 linhas por dia, quando é recriada pelo caso de uso de salvar, então as 30 linhas ficam registradas na versão 1, com cada exercício do catálogo inicial e as rotinas por dia da semana.
  - Dadas as linhas que a seção 11.8 da especificação trata como ambíguas, quando são recriadas, então cada uma é gravada como o usuário decidiu na ficha fornecida, sem inventar escolha.
- Fora do escopo: importação da DT01 em imagem, XLSX e CSV (E-06); tela.
- Falha inaceitável envolvida: nenhuma direta.
- Notas de domínio: a ficha entra como dado de teste em testes/casos-de-referencia/ficha-de-referencia.ts, para a importação e a exportação reaproveitarem (TE04, TE05, TE10).

### US-007c: Tela de edição da ficha (quebrada em US-007c1, US-007c2 e US-007c3)
A história original não cabia num commit: a tela precisa ler fichas (que nenhuma porta lista ainda), editar linhas com o catálogo e salvar pelo `SalvarFicha`. Contexto comum: as US-007a, US-007b e US-008 entregaram só os casos de uso e as regras; sem a tela, o usuário não monta nem altera a ficha no aparelho (RF05, F02). Depende da US-007a, da US-008 e da tela do catálogo (US-004c). Falha inaceitável envolvida em todas: FI-4 (apagar ou alterar versão, sessão ou histórico): a tela só lê e cria versões novas. A rota do Expo Router fica fina e a tela em `src/interface`, com o teste de tela no `renderRouter` (seção 10 do AGENTS.md).

### US-007c1: Listar fichas e abrir a ficha (leitura)
- Status: aceita
- Contexto: ver US-007c. Primeira parte: o usuário vê as fichas e o conteúdo da versão atual, sem editar.
- Critérios de aceite (cada um vira um teste):
  - Dadas fichas gravadas, quando o usuário abre a lista, então vê o nome, a situação e a versão atual de cada uma, com a ativa primeiro e as arquivadas fora das escolhas.
  - Dada uma ficha existente, quando o usuário a abre, então a tela mostra as rotinas e as linhas da versão atual, com exercício, ordem, grupo, séries, meta, carga, técnica, descanso, unilateral e observações, nos mesmos textos da planilha (lista por barra quando as séries diferem).
  - Dada a ficha de referência (DT01), quando é aberta, então aparecem as 5 rotinas por dia da semana e as 30 linhas, com Esteira e a observação "ou Corrida" e o nome do catálogo no lugar do sinônimo.
  - Dado o texto lido de uma ficha, quando volta para o `SalvarFicha`, então grava uma versão idêntica, sem perder nada (base da edição).
- Fora do escopo: editar, escolher exercício e salvar (US-007c2 e US-007c3); ativar, duplicar e arquivar (US-009); versões (US-010).
- Falha inaceitável envolvida: FI-4, só leitura.
- Notas de domínio: entra `listarFichas()` na porta `RepositorioDeFichas` (falso, SQLite e contrato) e os casos de uso `ListarFichas` e `LerFichaParaEdicao`; o caminho de volta da planilha é `textosDasSeries`.

### US-007c2: Editar as linhas da ficha
- Status: aceita
- Contexto: ver US-007c. Depende da US-007c1.
- Pendência herdada da US-007c1: carga ou descanso preenchidos só em algumas séries (outras vazias, possível só por dados gravados direto pela porta) não têm texto de planilha; decidir aqui como a edição os mostra e os recusa.
- Critérios de aceite (cada um vira um teste):
  - Dada uma linha, quando o usuário escolhe o exercício, então só os do catálogo são oferecidos, com busca por nome ou sinônimo.
  - Dados os campos de séries, quando o usuário os digita como na planilha (valor único ou lista por barra, como 90/90/90/120), então a tela guarda o rascunho sem gravar nada.
- Fora do escopo: gravar (US-007c3).
- Falha inaceitável envolvida: FI-4.

### US-007c3: Salvar a ficha pela tela
- Status: aceita
- Contexto: ver US-007c. Depende da US-007c2. Salva a ficha que já existe como versão nova; a ficha nova (versão 1, inativa) depende de a tela criar rotinas e linhas, e por isso o critério foi para a US-007d (decisão do usuário).
- Critérios de aceite (cada um vira um teste):
  - Dada uma edição válida, quando o usuário salva, então a tela grava uma versão nova pelo `SalvarFicha` e mostra o número dela; o motivo é opcional.
  - Dado um salvamento bloqueado por uma regra (tipo de rotina, séries, meta, técnica, descanso, grupo), quando a tela mostra o aviso, então o texto diz a rotina e a linha, o valor recebido e o formato esperado, em português do Brasil e vindo do arquivo único de textos, e nada do que foi digitado se perde.
- Fora do escopo: ficha nova pela tela (US-007d); ativar, duplicar e arquivar (US-009).
- Falha inaceitável envolvida: FI-4.

### US-007d: Editar o resto da ficha e criar ficha nova (quebrada em US-007d1 a US-007d4)
A história original não cabia num commit: ela mistura campos que faltam em cada linha, mudanças na estrutura (incluir, remover e reordenar linhas e rotinas) e a criação da ficha nova. Contexto comum: a US-007c2 edita só o exercício e os campos de séries; o resto do RF05 continua só de leitura na tela, e sem criar rotinas e linhas o app não monta uma ficha do zero. Depende da US-007c3. Decisões do usuário: reordenar por botões Subir e Descer; remover só tira do rascunho (versões antigas e sessões ficam, RB02, FI-4); rotina sem nenhuma linha é bloqueada no salvamento, com a rotina indicada; linha nova nasce com 3 séries e meta 10; na ficha nova o tipo de rotina (dia da semana ou rotação) é escolhido uma vez e vale para todas (RB01). Falha inaceitável envolvida em todas: FI-4 (o rascunho nunca toca no banco; só o salvamento insere versão nova).

### US-007d1: Grupo, unilateral, observações e nome da ficha na edição
- Status: aceita
- Contexto: ver US-007d. Depende da US-007c3.
- Critérios de aceite (cada um vira um teste):
  - Dada uma linha, quando o usuário altera o grupo em sequência, o unilateral ou as observações, então o rascunho guarda a mudança sem gravar nada, e o salvamento grava os três na versão nova (grupo isolado ou fora de A a Z é bloqueado com a rotina e a linha, VE17).
  - Dada uma ficha, quando o usuário muda o nome e salva, então a ficha passa a ter o nome novo na mesma gravação da versão nova, e as versões anteriores continuam idênticas; nome em branco é bloqueado sem gravar nada.
- Fora do escopo: incluir, remover e reordenar linhas e rotinas (US-007d2); ficha nova (US-007d3).
- Falha inaceitável envolvida: FI-4.
- Notas de domínio: `salvarNovaVersao` da porta `RepositorioDeFichas` ganha o nome novo como parâmetro opcional, para renomear na mesma transação; o `SalvarFicha` passa a recusar nome em branco.

### US-007d2: Incluir, remover e reordenar linhas
- Status: aceita
- Contexto: ver US-007d. Depende da US-007d1. As rotinas ficam na US-007d3 e a ficha nova na US-007d4 (quebra aprovada pelo usuário).
- Critérios de aceite (cada um vira um teste):
  - Dada uma rotina, quando o usuário inclui uma linha escolhendo o exercício do catálogo, então ela entra no fim com 3 séries, meta 10 e sem grupo, unilateral nem observações; ao remover, subir ou descer uma linha, a ordem do rascunho muda sem gravar nada (subir a primeira e descer a última não fazem nada, e a tela esconde esses botões).
  - Dada uma edição com linhas incluídas, removidas ou reordenadas, quando o usuário salva, então a versão nova traz as linhas na ordem do rascunho e as anteriores continuam idênticas.
  - Dada uma rotina sem nenhuma linha, quando o usuário salva, então o salvamento é bloqueado indicando a rotina, com o valor recebido "0 linhas" e o formato esperado "ao menos 1 linha", sem gravar nada e sem perder o que foi digitado (regra nova no `SalvarFicha`).
- Fora do escopo: incluir, remover, renomear e reordenar rotinas (US-007d3); ficha nova (US-007d4).
- Falha inaceitável envolvida: FI-4.

### US-007d3: Incluir, remover, renomear e reordenar rotinas
- Status: aceita
- Contexto: ver US-007d. Depende da US-007d2.
- Critérios de aceite (cada um vira um teste):
  - Dada uma ficha, quando o usuário inclui, remove, renomeia ou reordena rotinas, então o rascunho guarda a mudança sem gravar nada; a rotina nova nasce vazia, com o primeiro dia da semana livre e o nome desse dia (ficha por dia, e sem dia livre a tela não oferece Nova rotina) ou o primeiro rótulo "Treino A", "Treino B"... ainda não usado (ficha por rotação).
  - Dada uma edição com rotinas incluídas, removidas, renomeadas ou reordenadas, quando o usuário salva, então a versão nova traz as rotinas na ordem do rascunho e as anteriores continuam idênticas.
  - Dada uma ficha sem nenhuma rotina, quando o usuário salva, então o salvamento é bloqueado com o valor recebido "0 rotinas" e o formato esperado "ao menos 1 rotina" (regra nova no `SalvarFicha`).
  - Dada uma rotina com o nome em branco, quando o usuário salva, então o salvamento é bloqueado indicando a rotina pela posição; o nome é aparado (regra nova no `SalvarFicha`).
- Fora do escopo: ficha nova (US-007d4); mudar o dia da semana de uma rotina existente.
- Falha inaceitável envolvida: FI-4.
- Notas de domínio: o rascunho passa a guardar o tipo de rotina (dia da semana ou rotação), lido da primeira rotina da ficha, para saber como nomear a rotina nova (RB01); os nomes dos dias saem de um só lugar, no domínio.

### US-007d4: Ficha nova pela tela
- Status: aceita
- Contexto: ver US-007d. Depende da US-007d3.
- Critérios de aceite (cada um vira um teste):
  - Dada a lista de fichas, quando o usuário toca em Nova ficha, então abre um rascunho vazio, pedindo o nome e o tipo de rotina (dia da semana ou rotação).
  - Dada uma ficha nova montada na tela, quando o usuário a salva, então ela nasce inativa e aparece como versão 1.
- Fora do escopo: ativar a ficha nova (US-009b já cobre, pela lista).
- Falha inaceitável envolvida: FI-4.
- Notas de domínio: a ficha nova começa sem rotinas (o usuário inclui pela Nova rotina da US-007d3), o tipo de rotina é escolhido antes de abrir o editor e o nome é digitado no editor; o rascunho passa a aceitar ficha ainda sem identificador, e o botão Nova ficha só aparece quando a tela recebe a busca de exercícios e o salvamento.

### US-008: Técnica, descanso e meta por série, e grupos em sequência
- Status: aceita
- Contexto: o usuário pediu técnica e descanso por série, e bi-set, tri-set e circuito precisam ser representados sem colunas extras (RB06, RB07).
- Critérios de aceite (cada um vira um teste):
  - Dado um exercício de 4 séries, quando o descanso é "90/90/90/120", então é aceito com 120 segundos na última série.
  - Dado um exercício de 3 séries, quando o descanso é "90/90/90/120", então o salvamento é bloqueado indicando a linha (RF05).
  - Dado um exercício de 4 séries, quando a técnica é "aquecimento/-/-/-", então a primeira série fica como aquecimento e as outras três como trabalho.
  - Dados exercícios consecutivos com a mesma letra na coluna Grupo, quando a rotina é exibida, então eles aparecem como executados em sequência, e descanso 0 leva direto ao seguinte (RB07).
- Fora do escopo: execução desses grupos na tela de treino (E-04).
- Falha inaceitável envolvida: nenhuma direta.
- Notas de domínio: um valor único vale para todas as séries; lista separada por barra exige exatamente um valor por série (seção 11.3). Descanso aceita segundos (90) ou minutos e segundos (1:30).

### US-009: Ativar, duplicar e arquivar fichas (quebrada em US-009a e US-009b)
A história original não cabia num commit: ela mistura as regras e as portas (ativar, duplicar, arquivar) e os botões da tela. Contexto comum: o treino do dia depende de haver uma ficha ativa, e fichas antigas precisam sair das escolhas sem perder as sessões (RF05). SL09 (uma ficha ativa por vez) foi confirmada pelo usuário; o esquema já a impõe com um índice único parcial. Falha inaceitável envolvida: FI-4 (apagar ou alterar versão, sessão ou histórico): ativar, duplicar e arquivar só mudam a situação ou inserem, e nada é excluído.

### US-009a: Ativar, duplicar e arquivar fichas (casos de uso e portas)
- Status: aceita
- Contexto: ver US-009. Depende da US-007a e da US-007c1 (`listarFichas`).
- Critérios de aceite (cada um vira um teste):
  - Dadas duas fichas, quando o usuário marca uma como ativa, então a outra deixa de ser ativa (SL09); ativar a que já está ativa não muda nada, e ficha arquivada não é ativada (recusada com o valor recebido e o formato esperado).
  - Dada uma ficha, quando o usuário a duplica, então surge uma ficha nova inativa, com origem duplicada, nome "<nome> (cópia)" e conteúdo idêntico ao da versão atual como versão 1; o histórico de versões da cópia é próprio e a original não muda. Ficha arquivada também pode ser duplicada.
  - Dada uma ficha com sessões, quando é arquivada, então some das escolhas e suas versões e sessões continuam no histórico (RB04); arquivar a ativa deixa o app sem ficha ativa.
- Fora do escopo: botões na tela (US-009b); exclusão definitiva de fichas com sessões (proibida).
- Falha inaceitável envolvida: FI-4.
- Notas de domínio: entram `ativarFicha` e `arquivarFicha` na porta `RepositorioDeFichas` (falso, SQLite e contrato) e os casos de uso `AtivarFicha`, `ArquivarFicha` e `DuplicarFicha`; o `arquivarFicha` da porta do catálogo (US-002c) continua como está.

### US-009b: Botões de ativar, duplicar e arquivar na tela das fichas
- Status: aceita
- Contexto: ver US-009. Depende da US-009a e da US-007c1.
- Critérios de aceite (cada um vira um teste):
  - Dada a lista de fichas, quando o usuário toca em Ativar, então a ficha passa a aparecer como ativa e a anterior como inativa.
  - Dada uma ficha, quando o usuário toca em Duplicar, então a cópia aparece na lista como inativa.
  - Dada uma ficha, quando o usuário toca em Arquivar e confirma, então ela some da lista; sem confirmar, nada muda.
- Fora do escopo: ver versões e restaurar (US-010).
- Falha inaceitável envolvida: FI-4.

### US-010: Consultar versões e desfazer (quebrada em US-010a, US-010b e US-010c)
A história original não cabia num commit: ela mistura a diferença entre versões, o histórico com restauração e duas telas. Contexto comum: mudanças reversíveis são um dos pilares do produto, e o desfazer é a rede de segurança das alterações da IA (RF06, RB03). Falha inaceitável envolvida em todas: FI-4 (apagar ou alterar versão, sessão ou histórico): desfazer nunca apaga, sempre cria versão nova com o conteúdo escolhido (FL04). Fora do escopo: marca de desfeita no histórico da IA (US-037). Decisões do usuário: o resumo da diferença é calculado ao ler, e não gravado; restaurar grava a versão nova com o motivo automático "Restaurada a versão N"; o nome da ficha não volta, porque é da ficha e não das versões.

### US-010a: Histórico e restauração de versões (casos de uso)
- Status: aceita
- Contexto: ver US-010. Depende da US-007a (versões que só recebem inserção).
- Critérios de aceite (cada um vira um teste):
  - Dadas duas versões, quando são comparadas, então a diferença lista as rotinas e as linhas adicionadas, removidas e alteradas (as rotinas se casam pelo nome e as linhas, dentro de cada rotina, pelo exercício e pela ordem; linha mudada de lugar conta como removida e adicionada) e o resumo diz, por exemplo, "2 linhas alteradas, 1 linha adicionada, 1 linha removida", ou "Sem diferenças".
  - Dada uma ficha criada e editada 3 vezes, quando o usuário abre o histórico, então vê 4 versões em ordem, com autor (usuário, IA ou importação), data, motivo e o resumo de cada uma em relação à anterior (a primeira é "Versão inicial").
  - Dadas as versões 1 a 4, quando o usuário restaura a versão 2, então é criada a versão 5 idêntica à 2, com identificadores novos, autor usuário e motivo "Restaurada a versão 2", e as versões 1 a 4 continuam idênticas.
  - Dada uma ficha com uma única versão, ou a versão atual, quando o histórico é aberto, então a restauração não é oferecida, e pedir para restaurá-la é recusado.
- Fora do escopo: telas do histórico e da comparação (US-010b e US-010c).
- Falha inaceitável envolvida: FI-4.
- Notas de domínio: sem migração e sem porta nova (`listarVersoes` e `salvarNovaVersao` bastam). Reordenar rotinas não aparece na diferença.

### US-010b: Tela do histórico e restaurar
- Status: aceita
- Contexto: ver US-010. Depende da US-010a e da US-007c1.
- Critérios de aceite (cada um vira um teste):
  - Dada uma ficha aberta, quando o usuário abre o histórico, então vê as versões com autor, data, motivo e resumo, e o botão Restaurar nas versões que não são a atual (e em nenhuma se há uma só).
  - Dada uma versão anterior, quando o usuário toca em Restaurar, então a tela pede confirmação dizendo quantas mudanças posteriores deixam de valer (CE16) e, ao confirmar, grava a versão nova e mostra o número dela; sem confirmar, nada muda.
- Fora do escopo: comparação (US-010c).
- Falha inaceitável envolvida: FI-4.
- Notas de domínio: o histórico mostra a versão mais recente primeiro; o botão Histórico só aparece quando a tela recebe o `HistoricoDaFicha`, e o Restaurar, quando recebe também o `RestaurarVersao`; depois de restaurar, a tela relê a ficha e a lista, e fica no histórico mostrando a versão nova.

### US-010c: Comparar duas versões lado a lado
- Status: aceita
- Contexto: ver US-010. Depende da US-010b.
- Critérios de aceite (cada um vira um teste):
  - Dadas duas versões escolhidas no histórico, quando o usuário as compara, então as duas aparecem lado a lado, com as linhas adicionadas, removidas e alteradas destacadas, e os campos alterados indicados.
- Falha inaceitável envolvida: FI-4, só leitura.
- Notas de domínio: o usuário escolhe as duas versões no histórico (Escolher versão N para comparar; uma terceira escolha tira a primeira) e toca em Comparar versões; a versão menor fica à esquerda, qualquer que seja a ordem da escolha; as linhas iguais aparecem sem marca, e as adicionadas, removidas e alteradas (com os campos) aparecem marcadas; o botão só existe quando a tela recebe o `CompararVersoes` e há ao menos duas versões. Só leitura: nada é gravado.

### US-011: Travar exercícios contra a IA
- Status: a fazer
- Contexto: o usuário precisa proteger o que já funciona antes de dar comandos amplos à IA (RF07, RB05).
- Critérios de aceite (cada um vira um teste):
  - Dado um exercício na ficha, quando o usuário o trava, então aparece um indicador visível na linha.
  - Dado um exercício travado, quando o próprio usuário o edita, então a edição é permitida e gera versão.
  - Dado um exercício travado, quando o contexto de um comando de IA é montado, então a trava está incluída (verificado de ponta a ponta em US-034).
- Fora do escopo: comportamento da IA diante da trava (US-034).
- Falha inaceitável envolvida: FI-3 (IA além do pedido ou em exercício travado).
- Notas de domínio: a trava cobre séries, meta, carga, técnica, descanso, posição e remoção, mas só contra a IA.

## Épico E-04: Registro de treino (BL06 · P1)
Objetivo: na academia, com uma mão e sem internet, o usuário executa a ficha do dia, registra cada série em até 10 segundos e vê o resumo da sessão.

### US-012: Escolher o treino do dia (quebrada em US-012a e US-012b)
A história original não cabia num commit: ela mistura a regra de qual rotina sugerir (dia da semana e rotação, com duas portas que ainda não dizem o dia de hoje nem a última rotina feita) e a tela inicial. Contexto comum: abrir o app e já ver o treino de hoje elimina procura entre séries (RF01). Falha inaceitável envolvida: nenhuma direta. Fora do escopo: treino livre sem ficha (US-040) e iniciar a sessão (histórias seguintes do E-04).

### US-012a: O caso de uso EscolherTreinoDoDia
- Status: aceita
- Contexto: ver US-012. Depende da US-007a, da US-009a (ficha ativa) e da US-002b (sessões).
- Critérios de aceite (cada um vira um teste):
  - Dada uma ficha ativa com rotinas de segunda a sexta e hoje sendo quarta, quando o caso de uso roda, então sugere a rotina de quarta, com as rotinas da ficha para escolher outra; sábado e domingo, sem rotina, devolvem o aviso do CE01 com todas as rotinas.
  - Dada uma rotação A, B, C com a última sessão concluída em B, quando o caso de uso roda, então sugere C; depois de C, A. Sem sessão concluída, sugere a primeira, e sessão parcial, descartada, em andamento ou de outra ficha não avança a rotação.
  - Dada a rotação e uma ficha editada depois da última sessão, quando o caso de uso roda, então a rotação continua, porque a rotina se casa pelo nome na versão atual; se o nome sumiu, sugere a primeira.
  - Dada a ausência de ficha ativa (nenhuma, só inativas ou só arquivadas), quando o caso de uso roda, então devolve a situação do CE02/SL18.
  - Dado um RelogioFixo em uma quarta-feira, quando o caso de uso roda, então o resultado é determinístico, sem depender do relógio do sistema; o relógio do sistema informa o dia da semana no fuso do aparelho (RB16).
  - Dado o treino sugerido, quando o usuário escolhe outra rotina, então nenhuma versão da ficha é criada: o caso de uso só lê.
- Fora do escopo: a tela inicial (US-012b).
- Falha inaceitável envolvida: nenhuma direta.
- Notas de domínio: a rotação avança a partir da última sessão concluída, não do calendário. O `Relogio` ganha `diaDaSemana()` (1 = segunda a 7 = domingo) e o `RepositorioDeSessoes` ganha `ultimaRotinaConcluida(fichaId)`, que devolve o identificador da rotina; o nome vem das versões da ficha, e as duas portas não se conhecem.

### US-012b: Tela inicial com o treino do dia
- Status: aceita
- Contexto: ver US-012. Depende da US-012a e da US-009b.
- Critérios de aceite (cada um vira um teste):
  - Dado o app aberto, quando há ficha ativa e rotina para hoje, então a tela inicial mostra o treino de hoje sem toque adicional.
  - Dado o treino sugerido, quando o usuário escolhe outra rotina, então a tela passa a mostrar essa rotina e nenhuma versão é criada.
  - Dado um dia sem rotina, quando o app abre, então mostra aviso e lista as rotinas para escolha (CE01).
  - Dada a ausência de ficha ativa, quando o app abre, então oferece criar ficha (leva às fichas) e mostra importar, pedir à IA e treino livre desativados até as histórias deles (CE02, SL18).
- Fora do escopo: iniciar a sessão.
- Falha inaceitável envolvida: nenhuma direta.
- Notas de domínio: a tela mostra a ficha ativa, a rotina (sugerida ou escolhida) e os exercícios dela, lidos da versão atual pelo `LerFichaParaEdicao`; as rotinas da ficha aparecem como botões para ver outra, inclusive a sugerida; Importar, Pedir à IA e Treino livre aparecem desativados com "Em breve" até E-10, E-11 e US-040; os links para o catálogo e para as fichas continuam na tela. Mudança nos testes aprovados das rotas (rota-do-catalogo e rota-das-fichas): o mock da composição passa a trazer `casosDoInicio`, porque a rota inicial agora o chama.

### US-013: Registrar uma série (quebrada em US-013a a US-013d)
A história original não cabia num commit: ela mistura as regras puras da série (RIR, quando é obrigatório, valores inválidos), a leitura do que vem preenchido (última sessão, descanso), a criação da sessão do treino e a tela de registro, que é a que toca a FI-1. Os oito critérios foram distribuídos entre as quatro, na ordem abaixo; a US-013d guarda o RNF01.

### US-013a: Regras puras da série concluída
- Status: aceita
- Contexto: ver US-013. Primeira parte: nada de tela nem de banco (RF02, RB09 a RB11).
- Critérios de aceite (cada um vira um teste):
  - Dado o RIR, quando o objeto de valor é construído com algo fora de 0 a 5 (negativo, maior que 5, fracionário, não numérico), então não se constrói e o erro diz o valor recebido e o formato esperado.
  - Dada uma série de trabalho por repetições sem RIR, quando o usuário tenta concluir, então a conclusão é recusada com erro no campo `rir`, que a tela usa para destacá-lo (RB09).
  - Dada uma série com meta "falha", quando é exibida, então vem com RIR 0.
  - Dada uma série de aquecimento, por tempo ou de cardio, quando é concluída, então não pede RIR (RB11).
  - Dado um valor negativo ou não numérico em carga, repetições ou segundos, quando o usuário confirma, então é rejeitado com erro que diz o campo, o valor recebido e o formato esperado.
- Fora do escopo: pré-preenchimento pela última sessão e descanso (US-013b), iniciar a sessão (US-013c), tela e gravação (US-013d).
- Falha inaceitável envolvida: FI-2 (número errado), porque o RIR entra nas séries válidas e no 1RM; a regra fica numa função pura.
- Notas de domínio: RIR é inteiro de 0 a 5, e 5 significa cinco ou mais (guardado como 5). `Rir` valida a entrada e `concluirSerie` devolve os dados da série prontos; o campo `rir` de `SerieExecutada` continua número (nenhum teste aprovado muda). Repetições e segundos pedem inteiro maior ou igual a 1; carga aceita vírgula ou ponto e vazio é sem carga; repetições do outro lado (unilateral, RB19) são opcionais.

### US-013b: A série vem preenchida e o descanso aparece
- Status: aceita
- Contexto: ver US-013. Só leitura (HistoricoDoExercicio e ficha).
- Critérios de aceite (cada um vira um teste):
  - Dado um exercício já feito antes, quando a série é exibida, então vem preenchida com os valores da última sessão do mesmo exercício; sem histórico, com os da ficha.
  - Dada uma série concluída, quando a próxima é exibida, então o descanso planejado aparece como referência, sem cronômetro.
- Fora do escopo: cronômetro de descanso (descartado pelo usuário); descartar sessões (a leitura passa a ignorar as descartadas quando a história que as cria existir).
- Falha inaceitável envolvida: nenhuma direta (só lê; os números mostrados vêm do que foi gravado, sem cálculo).
- Notas de domínio: o caso de uso `PrepararSerie` recebe o exercício, a sessão em andamento, a posição da série (a partir de 1) e as séries planejadas do item, e devolve a série sugerida: valores da série de mesma posição da última sessão com série de trabalho do exercício (a sessão em andamento não conta; aquecimento não conta; exercícios mesclados contam juntos; além das séries dela, repete a última), ou da ficha, ou vazia. RIR nunca vem do histórico: só vem 0 quando a meta é "falha". O descanso de referência é o planejado depois da série anterior, e vem da ficha mesmo com valores do histórico.

### US-013c: Iniciar a sessão do treino do dia
- Status: aceita
- Contexto: ver US-013. A ponte entre a tela inicial (US-012b) e o registro: cria a sessão presa à versão usada na época (RB04, RF01, CE03, CE05, CE06). Só o caso de uso, as portas e a composição; o botão e a tela da sessão ficam na US-013d.
- Critérios de aceite (cada um vira um teste):
  - Dada a rotina escolhida da versão atual da ficha ativa, quando a sessão é iniciada, então nasce em andamento presa à ficha, à versão e à rotina, com um exercício da sessão por item, na ordem, cada um com o item de origem e sem séries.
  - Dada outra rotina que não a de hoje, quando é iniciada, então a sessão é dela.
  - Dada a sessão iniciada, quando a ficha é editada depois, então a sessão continua com a versão com que começou (CE05).
  - Dada a sessão iniciada, então nenhuma versão nasce e a ficha não muda (RB02, FI-4); o início é o instante real do relógio (CE06).
  - Dada uma sessão já em andamento, quando outra é iniciada, então nada é criado e o resultado devolve o identificador da existente (CE03); sessão concluída não impede.
  - Dada a ausência de ficha ativa, ou uma rotina que não é da versão atual da ficha ativa (inexistente, de outra ficha ou de versão antiga), então é recusado com o campo, o valor recebido e o formato esperado, sem gravar nada.
  - Dada uma falha ao gravar, então o erro sobe e nenhuma sessão fica em andamento: a sessão e os exercícios entram por um método atômico da porta, tudo ou nada.
- Fora do escopo: o botão Iniciar treino e a tela da sessão (US-013d); retomar ou finalizar a sessão em andamento (US-016); treino livre (US-040).
- Falha inaceitável envolvida: FI-4 (a sessão guarda a versão, e nada é reescrito).
- Notas de domínio: decisões do usuário nesta refinação: (1) método novo na porta, `iniciarSessaoComExercicios(sessao, exercicios)`, em vez de criar a UnidadeDeTrabalho; (2) com sessão em andamento, recusar com `ja_em_andamento` e o id da existente, o que exige `buscarSessaoEmAndamento()` na porta (a de início mais recente, se houver mais de uma); (3) sem botão nesta história. Porta nova: falso em memória e suíte de contrato nos dois. Sem migração.

### US-013d: Tela da sessão e registro da série (quebrada em US-013d1 e US-013d2)
A história original não cabia num commit: ela junta o botão que inicia o treino, uma rota e uma tela de sessão que ainda não existem e o formulário da série, que é o que toca a FI-1. A US-013d1 entrega a ponte e a tela da sessão (só leitura); a US-013d2, o registro da série.

### US-013d1: Botão Iniciar treino e tela da sessão
- Status: aceita
- Contexto: ver US-013d. Liga a tela inicial (US-012b) ao `IniciarSessao` (US-013c) e abre a tela da sessão, que só mostra a rotina e os exercícios (RF01, RB04, CE03).
- Critérios de aceite (cada um vira um teste):
  - Dada a rotina mostrada na tela inicial (a sugerida ou a escolhida), quando o usuário toca em Iniciar treino, então a sessão é iniciada com essa rotina e a tela da sessão abre mostrando ficha, rotina e os exercícios na ordem, com séries e meta planejadas.
  - Dado o dia sem rotina (CE01) ou sem ficha ativa (CE02), então não há botão Iniciar treino; escolhida uma rotina, ele aparece.
  - Dada uma sessão já em andamento, quando o usuário toca em Iniciar treino, então a tela avisa e oferece abrir o treino em andamento, sem criar outra (CE03).
  - Dada a tela da sessão, então mostra o planejado da versão usada na época mesmo se a ficha foi editada depois (CE05), o início da sessão e, sem sessão em andamento, o aviso e a volta ao início; treino livre mostra "Treino livre".
  - Dada uma falha ao iniciar ou ao ler, então ela vai ao limite de erro, que registra e avisa.
- Fora do escopo: registrar séries (US-013d2); retomar ou finalizar a sessão em andamento (US-016); treino livre (US-040).
- Falha inaceitável envolvida: FI-4 (a tela só lê; iniciar grava só pelo caso de uso da US-013c).
- Notas de domínio: caso de uso novo `LerSessaoEmAndamento(sessoes, fichas, catalogo)`, só leitura: devolve a sessão com ficha, rotina e versão da época (pelo `versaoId` da sessão, não pela atual) e os exercícios com o nome do catálogo e o planejado do item de origem; `casosDaSessao()` na composição e rota `/sessao`. `TelaInicial` ganha `iniciarSessao` opcional: sem ele não há botão e os testes aprovados da tela não mudam; a rota `/` passa a entregá-lo.

### US-013d2: Registrar a série na tela da sessão
- Status: aceita
- Contexto: ver US-013d. O formulário da série na tela da US-013d1, que junta `PrepararSerie`, `concluirSerie` e `RegistrarSerie`.
- Critérios de aceite (cada um vira um teste):
  - Dado o celular em modo avião, quando o usuário registra uma série de trabalho, então leva até 10 segundos e a série é salva em até 1 segundo (TE01, RNF01).
  - Dada uma série de trabalho sem RIR, quando o usuário tenta concluir, então a conclusão é bloqueada e o campo é destacado (RB09).
  - Dado um valor inválido, quando o usuário confirma, então a mensagem diz o valor recebido e o formato esperado.
- Falha inaceitável envolvida: FI-1 (perder série concluída).
- Notas de domínio: em série unilateral, carga e repetições valem para cada lado e a série conta uma vez (RB19). Cada série guarda data e hora reais.

### US-014: Ajustar a sessão em andamento
- Status: a fazer
- Contexto: aparelho ocupado e imprevistos exigem desviar da ficha sem bagunçar o plano (RF03).
- Critérios de aceite (cada um vira um teste):
  - Dada uma sessão, quando o usuário troca um exercício, então o novo herda a posição e as séries planejadas do original e a ficha não ganha versão.
  - Dada uma sessão, quando o usuário pula um exercício, então ele fica marcado como pulado e não entra em nenhuma contagem.
  - Dada uma série adicionada além do planejado, quando é concluída, então entra nas contagens como qualquer outra.
  - Dada uma série já concluída, quando o usuário pede para removê-la, então o app pede confirmação.
  - Dada uma sessão já registrada, quando uma série é corrigida ou removida no histórico, então as contagens são recalculadas.
- Fora do escopo: alterar a ficha a partir da sessão.
- Falha inaceitável envolvida: FI-4 (apagar ou alterar versão, sessão ou histórico); a sessão nunca altera a ficha.
- Notas de domínio: se a ficha for editada durante a sessão, a sessão continua com a versão em que começou (CE05).

### US-015: Finalizar a sessão e ver o resumo (quebrada em US-015a, US-015b e US-015c)
A história original não cabia num commit e depende de regras que ainda não existem: o resumo pede séries válidas por grupo muscular e recordes, que nascem nas US-019, US-020 e US-025. A US-015a entrega o caso de uso (finalizar, parcial, descartar, resumo básico); a US-015b, o botão e a tela; a US-015c enriquece o resumo quando as contagens e os recordes existirem. O backup ao concluir fica para a US-022 (depende de E-07).

### US-015a: Finalizar a sessão (caso de uso)
- Status: aceita
- Contexto: a sessão só termina quando o usuário finaliza (CE03). Sem isto o app nunca deixa iniciar outro treino e a rotação de fichas não avança (RF04, CE07, CE08).
- Critérios de aceite (cada um vira um teste):
  - Dada uma sessão em andamento com série feita em todos os exercícios previstos, quando é finalizada, então fica concluída, com o fim no instante do relógio, e o resumo traz início, fim, duração e as séries feitas por exercício.
  - Dada uma sessão com exercício previsto sem série feita, quando é finalizada, então fica parcial, com as séries feitas guardadas (CE07).
  - Dada uma sessão com série de trabalho sem RIR, quando é finalizada, então nada muda e o resultado diz quais séries pedem o RIR.
  - Dada uma sessão sem nenhuma série, quando é finalizada, então nada muda e o resultado pergunta se deve descartá-la; confirmado o descarte, ela fica descartada, sem ser apagada, e some do histórico, da sessão em andamento e da sugestão de treino (CE08, FI-4).
  - Dada uma sessão com séries, quando o descarte é pedido, então é recusado; sessão que não está em andamento também é recusada, sem gravar nada.
- Fora do escopo: botão e tela (US-015b); séries válidas por grupo e recordes (US-015c); backup (US-022); corrigir o RIR de uma série (US-014).
- Falha inaceitável envolvida: FI-1 (as séries feitas nunca se perdem ao finalizar) e FI-4 (descartar marca, não apaga).
- Notas de domínio: decisão do usuário: descartar é marcar a sessão como descartada, sem apagar (a EA06 diz "remove", mas a FI-4 vale). Porta nova no repositório de sessões, `encerrarSessao(id, situacao, fim)`, só a partir de em andamento, com falso e contrato nos dois; `seriesDosExercicios` passa a ignorar sessão descartada (pendência da US-013b). "Previsto" é o exercício com item de origem na ficha; exercício incluído só na sessão sem série não torna a sessão parcial.

### US-015b: Botão Finalizar e tela do resumo
- Status: aceita
- Contexto: liga a tela da sessão ao `FinalizarSessao` da US-015a.
- Critérios de aceite (cada um vira um teste):
  - Dada a sessão aberta, quando o usuário toca em Finalizar, então a sessão é encerrada e a tela mostra o resumo (data, duração, séries por exercício) e que ficou parcial, se for o caso.
  - Dada uma sessão com série sem RIR, então a tela pede o preenchimento antes de concluir.
  - Dada uma sessão sem série, então a tela pergunta se deve descartar; confirmar descarta e volta ao início, cancelar mantém a sessão.
- Falha inaceitável envolvida: FI-1.

### US-015c: Resumo com séries válidas por grupo e recordes
- Status: a fazer (depois das US-020 e US-025)
- Contexto: critério original da US-015: o resumo lista as séries válidas por grupo muscular e os recordes batidos (RF04).
- Falha inaceitável envolvida: FI-2 (número errado).

### US-016: Sessão interrompida e retomada
- Status: a fazer
- Contexto: perder uma série por fechamento forçado ou bateria é o risco mais alto do produto (RK01, RNF08).
- Critérios de aceite (cada um vira um teste):
  - Dadas 5 séries concluídas, quando o app é fechado à força, então as 5 séries estão preservadas na reabertura; repetido 20 vezes sem falha (TE02).
  - Dada uma sessão iniciada e não finalizada, quando o app reabre, então oferece retomá-la ou finalizá-la (CE03).
  - Dada uma série em preenchimento e não concluída, quando o app fecha, então ela não é guardada e as concluídas permanecem (CE04).
- Fora do escopo: finalização automática de sessões esquecidas.
- Falha inaceitável envolvida: FI-1 (perder série concluída).
- Notas de domínio: uma sessão só termina quando o usuário finaliza; fechar o app a deixa em andamento. A MIUI do Poco M5s encerra processos em segundo plano de forma agressiva (RT02), por isso cada série concluída precisa estar gravada antes de qualquer outra ação.

### US-039: Registrar drop-set por etapas
- Status: a fazer
- Contexto: o usuário decidiu que cada etapa do drop-set registra a própria carga e repetições (SL16, arquitetura 7.2), e isso muda contagens, recordes e 1RM.
- Critérios de aceite (cada um vira um teste):
  - Dada uma série com técnica drop-set, quando o usuário registra três etapas (por exemplo 60 kg x 10, 45 kg x 8, 30 kg x 6), então as três ficam gravadas na ordem, cada uma com carga e repetições.
  - Dada uma série de drop-set com três etapas, quando as séries válidas são contadas, então ela conta uma única vez.
  - Dada uma série de drop-set, quando o RIR é pedido, então é informado uma vez e vale como o RIR da última etapa.
  - Dada uma série de drop-set de 60 kg x 10 na primeira etapa e RIR 0, quando o 1RM e os recordes são calculados, então usam só a primeira etapa (1RM pela fórmula com n = 10) e ignoram as seguintes.
  - Dada uma etapa, quando o usuário a corrige ou remove no histórico, então as contagens e recordes são recalculados.
- Fora do escopo: rest-pause e cluster por etapas (continuam como série única).
- Falha inaceitável envolvida: FI-1 (perder série concluída); FI-2 (número errado).
- Notas de domínio: Etapa de drop-set é entidade filha de Série executada, com posição, carga e repetições. As etapas seguintes começam cansadas e distorceriam a estimativa, por isso só a primeira entra em recordes e 1RM (regra confirmada em 4 nov. 2026). A especificação ainda precisa refletir esse ajuste (arquitetura 16.2, passo 1).

### US-040: Treino livre, sem ficha
- Status: a fazer
- Contexto: o treino livre entrou no MVP (SL18) para permitir treinar sem ficha ativa ou fora do plano.
- Critérios de aceite (cada um vira um teste):
  - Dado o app com ou sem ficha ativa, quando o usuário escolhe treino livre, então uma sessão é iniciada sem ficha e sem versão associadas.
  - Dada uma sessão livre, quando o usuário adiciona exercícios do catálogo e registra séries, então elas seguem as mesmas regras de RIR e classificação da US-013 e entram nas contagens da semana.
  - Dada uma sessão livre finalizada, quando o resumo aparece, então mostra séries válidas por grupo e recordes como numa sessão com ficha, e não marca a sessão como parcial por falta de exercícios previstos.
  - Dada uma sessão livre, quando concluída, então nenhuma ficha ganha versão nova.
- Fora do escopo: transformar uma sessão livre em ficha.
- Falha inaceitável envolvida: FI-1 (perder série concluída).
- Notas de domínio: caso de uso IniciarTreinoLivre. O exercício da sessão já previa item de origem vazio; só a sessão passa a aceitar ficha e versão vazias (arquitetura 7.2). A especificação ainda precisa refletir esse ajuste.

## Épico E-05: Perfil, configurações e primeiro uso (P2)
Objetivo: o usuário informa perfil e preferências uma vez, e cálculos, IA e o primeiro uso passam a respeitá-las.

### US-017: Gerenciar perfil e configurações
- Status: a fazer
- Contexto: limiar de série válida, método de contagem, unidade e sexo e altura alimentam cálculos e a IA (RF22).
- Critérios de aceite (cada um vira um teste):
  - Dado o limiar 3, quando o usuário muda para 2, então as contagens da semana atual e das anteriores são recalculadas sem alterar séries (RB17).
  - Dada uma carga de 100 kg registrada, quando a unidade muda para lb, então é exibida como 220,5 lb e o dado gravado continua 100 kg (CC19).
  - Dado 220,5 lb, quando convertido para kg, então resulta 100,0 kg (CC20).
  - Dado um limiar fora de 0 a 5 ou altura impossível, quando o usuário salva, então o valor é rejeitado.
  - Dado um campo vazio, quando uma função que depende dele é usada, então o app pede o preenchimento naquele momento.
- Fora do escopo: personalização por múltiplos perfis.
- Falha inaceitável envolvida: FI-2 (número errado); FI-4 (apagar ou alterar versão, sessão ou histórico).
- Notas de domínio: padrões: limiar 3, método fracionado, método principal de composição relação cintura-estatura (SL11 confirmada). Conversão 1 kg = 2,20462 lb; arredondar só na exibição, uma casa para cargas.

### US-018: Primeiro uso
- Status: a fazer
- Contexto: o app precisa ficar pronto para treinar logo na primeira abertura (FL10, TE10).
- Critérios de aceite (cada um vira um teste):
  - Dado o app sem dados, quando é aberto, então pede o perfil e permite pular (CE58).
  - Dado o perfil feito ou pulado, quando o usuário segue, então são oferecidos três caminhos para a primeira ficha: manual, importar ou IA.
  - Dado o app fechado antes da primeira ficha, quando reabre, então repete a escolha preservando o perfil (CE59).
  - Dado que importar e pedir à IA ainda não existem, quando os caminhos são exibidos, então aparecem só criar manualmente e treino livre, sem botões que não funcionam.
- Fora do escopo: tutoriais e telas de boas-vindas; restaurar no primeiro uso e o fluxo de ponta a ponta do TE10 (US-042).
- Falha inaceitável envolvida: nenhuma direta.
- Notas de domínio: história dividida para caber em um commit e entregar software funcionando nesta fase; importar e IA aparecem como caminhos quando as US-029 e US-034 forem entregues. Os caminhos incluem o treino livre (US-040).

## Épico E-06: Séries válidas e metas semanais (P2)
Objetivo: o usuário vê, a qualquer momento e sem cálculo manual, quantas séries válidas cada grupo muscular recebeu na semana, comparadas com a meta.

### SP04: Desempenho com dois anos de histórico no aparelho
- Status: a fazer
- Tipo: spike, antes das telas de análise (US-020 e US-026)
- Pergunta: o app abre em até 3 s e a tela da semana em até 2 s com cerca de 6.000 séries gravadas, no Poco M5s?
- Critério de saída: tempos medidos no aparelho com o histórico gerado (DT02); se não atender, a forma de cálculo das contagens é revista antes da US-020.
- Saída esperada: tempos e eventual ajuste registrados nas notas de domínio do AGENTS.md.

### US-019: Classificar cada série
- Status: aceita
- Contexto: a classificação define o que entra em contagens, recordes e 1RM, e precisa ser idêntica aos casos de referência (seção 13.2).
- Critérios de aceite (cada um vira um teste):
  - Dado limiar 3 e quatro séries de trabalho com RIR 0, 1, 3 e 4, quando classificadas, então resultam 3 válidas e 1 não válida (CC01).
  - Dado o mesmo caso com limiar 2, quando classificadas, então resultam 2 válidas e 2 não válidas (CC02).
  - Dada uma série de trabalho importada sem RIR, quando classificada, então fica sem classificação e fora das contagens e do 1RM (RB13).
  - Dada uma série de aquecimento, por tempo ou cardio, quando classificada, então não entra na contagem (RB11).
- Fora do escopo: exibição na tela da semana (US-020).
- Falha inaceitável envolvida: FI-2 (número errado).
- Notas de domínio: uma série conta uma vez qualquer que seja a técnica (drop-set, rest-pause). Esta regra roda sem interface (N1, RNF33). Decisão do usuário (2026-12-05): o aquecimento tem classe própria, "aquecimento", como na seção 13.2; a DT03 o marca como "sem classificação", e a especificação vale. São cinco classes: válida, não válida, sem classificação (trabalho sem RIR), aquecimento e não aplicável (tempo e cardio).

### US-020: Contagem semanal de séries válidas por grupo (quebrada em US-020a, US-020b e US-020c)
A história original não cabia num commit e dependia da classificação da US-019. Ordem combinada com o usuário (2026-12-05): US-019, US-020a, US-020b, o spike SP04 no aparelho e a US-020c. Contexto original: volume por grupo é a métrica que o usuário não consegue obter hoje (RF09, RB15, RB16).

### US-020a: Contar as séries válidas por grupo (regra pura)
- Status: a fazer
- Contexto: a regra da seção 13.3, sem interface nem banco (N1, RNF33).
- Critérios de aceite (cada um vira um teste):
  - Dadas 4 séries válidas de supino reto, quando o método é fracionado, então peitoral 4, tríceps 2 e ombro anterior 2 (CC03); total: 4, 4 e 4 (CC04); direto: 4, 0 e 0 (CC05).
  - Dadas remada curvada com 4 válidas e rosca direta com 3 válidas, quando contadas, então fracionado costas 4 e bíceps 5; total 4 e 7; direto 4 e 3 (CC06).
  - Dada a semana de referência DT03, quando calculada com limiar 3 e 2 nos três métodos, então os 6 resultados coincidem com a tabela da seção 23.4 (TE03).
  - Dada uma semana sem treino, então todos os 16 grupos aparecem com 0; as séries sem classificação aparecem à parte.
  - Cada grupo traz quanto veio de séries diretas e quanto de indiretas; série unilateral conta uma vez (RB19).
- Fora do escopo: ler as séries do banco e a semana (US-020b); tela (US-020c); metas (US-021).
- Falha inaceitável envolvida: FI-2 (número errado).

### US-020b: Contagem da semana (caso de uso)
- Status: a fazer
- Contexto: liga a regra da US-020a às séries gravadas de uma semana.
- Critérios de aceite (cada um vira um teste):
  - Dada uma semana de segunda a domingo no fuso do aparelho, quando contada, então só entram as séries ativas das sessões daquela semana (descartadas e séries removidas ficam fora).
  - Dada uma troca de método ou limiar, quando a contagem é pedida de novo, então todas as semanas mudam sem alterar registros, e voltar ao valor anterior devolve os números originais (EA09, RK06).
- Fora do escopo: editar limiar e método (US-017); até lá valem os padrões (limiar 3, fracionado).
- Falha inaceitável envolvida: FI-2; FI-4.
- Notas de domínio: a contagem é calculada na leitura e nunca gravada. Porta nova de leitura por período no repositório de sessões, com falso e contrato.

### US-020c: Tela da semana
- Status: a fazer (depois do SP04)
- Contexto: mostra a contagem da US-020b.
- Critérios de aceite (cada um vira um teste):
  - A tela mostra os 16 grupos com o total e a parte direta e indireta, as séries sem classificação à parte, e o método e o limiar em uso (EA09).
  - O usuário navega para as semanas anteriores.
- Falha inaceitável envolvida: FI-2.

### US-021: Metas semanais por grupo muscular
- Status: a fazer
- Contexto: sem meta, o número de séries não diz se o volume está adequado (RF10, RB18).
- Critérios de aceite (cada um vira um teste):
  - Dada meta 12 para peitoral e 8,5 realizados, quando a semana é exibida, então aparece "8,5 de 12" com indicação de abaixo da meta.
  - Dada uma meta alterada, quando a semana é exibida, então reflete a nova meta sem alterar o histórico.
  - Dada uma meta negativa ou não numérica, quando salva, então é rejeitada.
  - Dado um grupo sem meta, quando exibido, então mostra só o realizado.
- Fora do escopo: metas que variam por semana.
- Falha inaceitável envolvida: nenhuma direta.
- Notas de domínio: decimais são permitidos. SL10 (meta vale para todas as semanas até ser alterada) é proposta a confirmar.

## Épico E-07: Backup, restauração e apagar dados (P2, risco alto RK02)
Objetivo: nenhuma série se perde ao trocar de celular, e o usuário consegue apagar tudo quando quiser.

### SP02: Tamanho e tempo da cópia completa para o Google Drive
- Status: a fazer
- Tipo: spike, antes da US-022
- Pergunta: quanto pesa e quanto demora enviar uma cópia completa do banco, com 2 anos de histórico gerado, para a pasta oculta do app no Google Drive?
- Critério de saída: tamanho e tempo medidos no Poco M5s. Abaixo de 20 MB, mantém a cópia completa; acima, a decisão da arquitetura (8.1) é revista antes da US-022.
- Saída esperada: medidas registradas nas notas de domínio do AGENTS.md.

### US-022: Fazer backup
- Status: a fazer
- Contexto: o critério de sucesso "nenhuma série registrada é perdida, inclusive ao trocar de celular" depende de cópia fora do aparelho (RF17, RB39, RB40).
- Critérios de aceite (cada um vira um teste):
  - Dada uma sessão finalizada em modo avião, quando a conexão volta, então a sessão é copiada.
  - Dado um backup concluído, quando a tela inicial abre, então mostra data e hora do último backup, e o backup manual com um toque atualiza essa informação.
  - Dado o serviço fora do ar ou sem espaço, quando o backup roda, então a falha é sinalizada na tela inicial, os dados locais ficam intactos e entram no próximo backup (CE50).
  - Dada uma sessão em andamento durante um backup, quando o usuário registra séries, então as metas de tempo do registro continuam valendo (RNF07).
  - Dado o backup armazenado, quando inspecionado, então não contém credenciais legíveis e só é restaurável com a conta Google do usuário (SEG10, SEG11).
  - Dada uma edição de ficha, medição ou perfil fora do treino, quando passam 60 segundos desde a última edição, então um backup é feito, juntando várias edições numa só cópia (SL21).
  - Dado um backup, quando enviado, então cria um arquivo novo com manifesto (data, versão do esquema, totais de fichas, versões, sessões, séries, medições e ações da IA, e SHA-256), sem sobrescrever nada durante o envio.
  - Dado o envio concluído, quando a soma de verificação devolvida pelo Drive confere, então a cópia é marcada como bem-sucedida e só então as cópias além das duas mais recentes são apagadas (SL17).
  - Dado um backup pendente por falta de internet ou falha, quando a conexão volta ou o app reabre, então a pendência gravada no banco é executada.
- Fora do escopo: cifrar o backup com senha própria (ponto de extensão previsto, SL24), backup em segundo plano com o app fechado.
- Falha inaceitável envolvida: FI-1 (perder série concluída); FI-6 (dado de saúde ou credencial saindo sem o usuário saber).
- Notas de domínio: cópia completa do banco gerada com VACUUM INTO, compactada, enviada à pasta oculta do app no Drive (appDataFolder) com a permissão mínima drive.appdata. O backup roda com o app aberto, porque a MIUI pode nunca executar tarefa agendada em segundo plano (RT02). Proteção padrão do Drive por decisão do usuário; o Google como operador fica como risco aceito. Porta ArmazenamentoDeBackup, com o dublê BackupEmMemoria nos testes e servidor HTTP falso no N3. Token do Google expirado é renovado em silêncio com uma nova tentativa antes de mostrar erro (RT07).

### US-023: Restaurar os dados em outro celular
- Status: a fazer
- Contexto: restauração incompleta ou corrompida sem aviso é risco alto (RK02, RF18).
- Critérios de aceite (cada um vira um teste):
  - Dado um backup, quando restaurado no segundo aparelho, então fichas, versões, sessões, séries, medidas e histórico de ações da IA coincidem em quantidade e conteúdo (TE09).
  - Dado um app que já tem dados, quando o usuário pede restauração, então é exigida confirmação explícita para substituir tudo (CE55).
  - Dada uma cópia corrompida, quando a restauração é tentada, então o app usa a cópia anterior e informa qual usou (CE54).
  - Dada uma falha no meio ou totais divergentes, quando a restauração termina, então os dados existentes ficam exatamente como antes (CE56).
  - Dada uma cópia de versão mais nova do app, quando a restauração é tentada, então é recusada com pedido de atualização (CE57).
  - Dada a ausência de internet, de cópia ou recusa de identificação, quando a restauração é pedida, então o app informa e nada muda (CE51 a CE53).
- Fora do escopo: mesclar dados de dois aparelhos.
- Falha inaceitável envolvida: FI-5 (importação ou restauração sem o usuário saber).
- Notas de domínio: o usuário entra com a conta Google e o app lista as duas cópias com data e totais do manifesto, sem baixar nada. A cópia baixada tem a soma de verificação conferida, é aberta como banco separado e passa por PRAGMA integrity_check e comparação de totais; só então o banco atual é trocado por troca de arquivo atômica, e o antigo fica guardado até a próxima abertura bem-sucedida (arquitetura 8.3).

### US-024: Apagar todos os dados
- Status: a fazer
- Contexto: o direito de apagar é exigido pela especificação (SEG14), mas ainda não tem RF próprio (SL19).
- Critérios de aceite (cada um vira um teste):
  - Dada a conexão disponível, quando o usuário apaga tudo com confirmação em duas etapas, então o app fica sem fichas, sessões, medidas e perfil e nenhuma cópia pode ser restaurada (TE12).
  - Dada a ausência de internet, quando o usuário pede para apagar, então o app avisa que as cópias não podem ser apagadas agora e oferece apagar só o aparelho ou tentar depois.
- Fora do escopo: apagar dados seletivamente.
- Falha inaceitável envolvida: FI-4 (apagar ou alterar versão, sessão ou histórico); a exclusão física só existe aqui e exige duas confirmações.
- Notas de domínio: confirmar com o usuário se esta história vira RF24 na especificação (SL19).

## Épico E-08: Desempenho (P2)
Objetivo: o usuário enxerga recordes, carga máxima, 1RM estimado e a evolução de cada exercício sem perguntar à IA.

### US-025: Recordes e 1RM estimado
- Status: a fazer
- Contexto: força é medida por recordes e 1RM, e números errados quebram a confiança no app (RF19, RB20, RB21, RK03).
- Critérios de aceite (cada um vira um teste):
  - Dado 100 kg, 5 repetições e RIR 0, quando o 1RM é calculado, então resulta 112,5 kg (CC07).
  - Dado 100 kg, 5 repetições, RIR 2, então 120,0 kg (CC08); 60 kg, 8, RIR 1, então 77,1 kg (CC09); 80 kg, 10, RIR 0, então 106,7 kg (CC10); 100 kg, 1, RIR 0, então 100,0 kg (CC11).
  - Dado 50 kg, 5 repetições, RIR 5, quando calculado, então exibe "≥ 66,7 kg" (CC12).
  - Dado 40 kg, 12 repetições, RIR 0, quando calculado, então não há estimativa (CC13).
  - Dada uma série de aquecimento de 60 kg com 10 repetições, quando processada, então não gera estimativa nem recorde (CC14).
  - Dado um valor igual ao recorde anterior, quando registrado, então não é recorde novo.
  - Dada uma série unilateral, quando avaliada para recorde, então vale o lado com menor resultado.
- Fora do escopo: gráficos (US-026).
- Falha inaceitável envolvida: FI-2 (número errado).
- Notas de domínio: em drop-set, só a primeira etapa entra em recordes e 1RM (US-039). Brzycki: 1RM = carga × 36 ÷ (37 − n), com n = repetições + RIR, válido para n de 1 a 10. Recordes em três modalidades: carga máxima, repetições por carga e 1RM. Exercício sem carga (barra fixa) tem só repetições por carga, com carga zero. Arredondar só na exibição, uma casa.

### US-026: Gráficos de evolução por exercício
- Status: a fazer
- Contexto: o progresso precisa ficar visível ao longo do tempo (RF20).
- Critérios de aceite (cada um vira um teste):
  - Dado um exercício com sessões, quando o gráfico é aberto, então os valores coincidem com os da US-025.
  - Dada a troca de período (4 semanas, 12 semanas, tudo) ou métrica (carga máxima, 1RM), quando aplicada, então o gráfico é atualizado.
  - Dado um ponto do gráfico, quando tocado, então abre a sessão correspondente.
  - Dadas menos de 2 sessões, quando exibido, então mostra pontos sem linha de tendência; sem dados, mostra aviso.
- Fora do escopo: gráficos comparando exercícios.
- Falha inaceitável envolvida: FI-2 (número errado).
- Notas de domínio: um ponto por sessão.

## Épico E-09: Corpo e composição corporal (P2)
Objetivo: o usuário registra peso e medidas e acompanha a composição corporal junto com o treino, sem falsa impressão de precisão.

### US-027: Registrar medidas e calcular composição corporal
- Status: a fazer
- Contexto: peso e medidas conectados ao treino ajudam a interpretar a evolução de carga (RF21, RB22 a RB26).
- Critérios de aceite (cada um vira um teste):
  - Dado masculino, 178 cm, pescoço 40, cintura 87, peso 80 kg, quando calculado, então RCE 0,49, gordura 16,5%, massa gorda 13,2 kg e massa magra 66,8 kg (CC15).
  - Dado feminino, 165 cm, pescoço 33, cintura 73, quadril 99, peso 60 kg, quando calculado, então RCE 0,44, gordura 28,2%, massa gorda 16,9 kg e massa magra 43,1 kg (CC16).
  - Dado masculino com cintura 40 e pescoço 40, quando salvo, então a medição é rejeitada com mensagem (CC17).
  - Dados os valores do CC15, quando a fórmula é aplicada, então as medidas são convertidas para polegadas antes e o resultado é 16,5%, e não cerca de 23,0% (CC18).
  - Dado o sexo feminino sem quadril, quando salvo, então só a RCE é calculada e o motivo é informado.
  - Dadas duas medições no mesmo dia, quando a tendência é calculada, então vale a mais recente.
  - Dado o resultado, quando exibido, então mostra o método principal em destaque, o outro como secundário, o aviso de margem de 3 a 4 pontos e a ressalva de triagem nas faixas de RCE (RB26).
- Fora do escopo: fotos de progresso e medidas extras.
- Falha inaceitável envolvida: FI-2 (número errado).
- Notas de domínio: fórmulas em polegadas com log10. Masculino: 86,010 × log10(cintura − pescoço) − 70,041 × log10(altura) + 36,76. Feminino: 163,205 × log10(cintura + quadril − pescoço) − 97,684 × log10(altura) − 78,387. Faixas de RCE (NICE NG246): abaixo de 0,40 sem rótulo; 0,40 a 0,49 sem risco aumentado; 0,50 a 0,59 risco aumentado; 0,60 ou mais risco ainda maior, definidas pelo valor exibido com duas casas. Tendência é a média móvel das 4 últimas medições. Instruções de medição: cintura na altura do umbigo com fita paralela ao chão (RB24).

## Épico E-10: Importação e exportação (P2)
Objetivo: o usuário traz e leva fichas e histórico em XLSX, CSV e ficha visual sem redigitar e sem perder ou duplicar dados.

### SP05: Listas suspensas no XLSX com a versão gratuita do SheetJS
- Status: a fazer
- Tipo: spike, antes da US-028
- Pergunta: a versão gratuita do SheetJS grava as listas suspensas (validação de dados) nas colunas Dia, Técnica e Unilateral do modelo XLSX?
- Critério de saída: arquivo aberto no Excel e no Google Planilhas com as listas funcionando. Se não funcionar, escolher entre gerar o modelo por outra biblioteca ou levar as listas para a aba Instruções, e ajustar o critério da US-028.
- Saída esperada: decisão registrada nas notas de domínio do AGENTS.md.

### US-028: Baixar o modelo de importação
- Status: a fazer
- Contexto: o modelo garante que a importação por regra fixa funcione sem IA (RF13, RB37).
- Critérios de aceite (cada um vira um teste):
  - Dado o pedido de modelo XLSX, quando gerado, então abre no Excel e no Google Planilhas com cabeçalho da seção 11.2, exemplos, aba de instruções com versão do formato e listas suspensas em Dia, Técnica e Unilateral.
  - Dado o pedido de modelo CSV, quando gerado, então vem com arquivo de instruções separado e versão no nome do arquivo.
  - Dado um modelo preenchido conforme as instruções, quando importado, então não há erros.
- Fora do escopo: importação (US-029).
- Falha inaceitável envolvida: nenhuma direta.
- Notas de domínio: formato canônico versão 1 (seção 11). A unidade de carga fica registrada na parte Instruções.

### US-029: Importar ficha em XLSX ou CSV no formato do modelo
- Status: a fazer
- Contexto: importação sem redigitar é critério de sucesso, e a leitura por regra fixa não depende de internet nem de IA (RF14, RB34 a RB37).
- Critérios de aceite (cada um vira um teste):
  - Dado um arquivo no modelo, quando importado, então a prévia mostra as linhas reconhecidas e nada é gravado antes da confirmação (RB34).
  - Dado um arquivo com "4 x 10", "4 x Até a Falha", "3 x 12 por braço", "3 x 60 segundos" e "30 minutos", quando lido, então vira Séries e Meta corretas, unilateral e metas de tempo (seção 11.6).
  - Dado "Corrida ou Esteira", quando lido, então pede escolha e guarda a outra opção em Observações.
  - Dados "Elevação Frontal" e "Elevação Frontal com Halteres", quando comparados ao catálogo, então pedem confirmação; os demais nomes com correspondência exata não pedem (seção 11.8).
  - Dados os arquivos da DT05 (separadores, decimais, acentos, sem versão, versão anterior, versão mais nova, mais de 500 linhas, mais de 5 MB), quando importados, então cada um é aceito, ajustado ou rejeitado conforme a seção 19.
  - Dado um arquivo com erros, quando o usuário confirma, então o app devolve o arquivo com uma coluna de erros por linha e permite importar só as linhas válidas.
  - Dada a confirmação, quando salva, então vira nova ficha ou nova versão de ficha existente com autor importação, sem duplicar exercícios no catálogo.
  - Dado um arquivo com 200 linhas, quando importado, então atende à meta de tempo do RNF04.
- Fora do escopo: planilhas fora do modelo e imagens (US-036, depende de IA).
- Falha inaceitável envolvida: FI-5 (importação ou restauração sem o usuário saber).
- Notas de domínio: cabeçalho sem diferenciar maiúsculas e acentos, ordem livre, colunas desconhecidas ignoradas com aviso, coluna obrigatória ausente bloqueia. Linhas em branco, títulos e cabeçalhos repetidos são ignorados. Unidade do arquivo diferente da configurada é convertida e informada na prévia. Cada arquivo contém uma ficha. A parte Histórico e Medidas é ignorada na importação do MVP.

### US-030: Exportar ficha, histórico e medidas em planilha
- Status: a fazer
- Contexto: dados portáteis e ida e volta sem retrabalho são pilares do produto (RF15, RB38).
- Critérios de aceite (cada um vira um teste):
  - Dada a DT01, quando exportada em XLSX e CSV, editada no Excel (mudar uma carga e acrescentar um exercício) e reimportada, então nenhuma linha é perdida ou duplicada, só as duas edições entram e uma versão nova é criada (TE05).
  - Dado o CSV exportado, quando aberto no Excel em português, então acentos e decimais aparecem corretamente.
  - Dado o XLSX, quando gerado, então ficha, histórico (uma linha por série com RIR, tipo e classificação) e medidas ficam em abas separadas; no CSV, em arquivos separados.
  - Dado um período sem dados, quando exportado, então o app informa e não gera arquivo.
  - Dada a primeira exportação de histórico ou de medidas, quando gerada, então aparece aviso único de que o arquivo contém dados pessoais, sem bloquear (SEG04).
  - Dado o histórico de dois anos (DT02), quando exportado em XLSX, então atende ao RNF06.
- Fora do escopo: ficha visual (US-031).
- Falha inaceitável envolvida: FI-6 (dado de saúde ou credencial saindo sem o usuário saber).
- Notas de domínio: colunas do Histórico e das Medidas estão na seção 11.5. O arquivo pode ser salvo no aparelho ou compartilhado. O CSV sai em UTF-8 com marca de ordem de bytes, separador ponto e vírgula e vírgula decimal, que é o que faz "Elevação" e "22,5" abrirem certos no Excel em português. Importação e exportação passam por um único conversor do formato canônico no domínio, então o teste de ida e volta roda inteiro em memória (arquitetura 10).

### US-031: Gerar a ficha visual em PDF e imagem
- Status: a fazer
- Contexto: a ficha visual substitui o print ou papel para imprimir ou mostrar a alguém (RF16).
- Critérios de aceite (cada um vira um teste):
  - Dada a DT01, quando gerada em PDF e em imagem, então há 5 blocos, de segunda a sexta, com 6 linhas cada (TE06).
  - Dada a geração sem colunas opcionais, quando exibida, então mostra só dia, exercício e séries e repetições, como a ficha anexada.
  - Dadas colunas opcionais selecionadas (carga, técnica, descanso, observações), quando gerada, então elas aparecem.
  - Dado um PDF com várias páginas, quando gerado, então nenhuma linha é cortada na quebra de página.
- Fora do escopo: personalização visual além do estilo da ficha de referência.
- Falha inaceitável envolvida: nenhuma direta.
- Notas de domínio: um bloco por rotina com o título da ficha.

### US-042: Primeiro uso de ponta a ponta, com restauração
- Status: a fazer
- Contexto: o TE10 atravessa perfil, importação, treino e backup, e só pode ser verificado depois que E-07 e a US-029 existirem.
- Critérios de aceite (cada um vira um teste):
  - Dado o app sem dados, quando o usuário preenche o perfil, importa a DT01, abre o treino do dia, registra uma sessão e finaliza, então o fluxo termina sem erro e o backup inicia ao concluir (TE10).
  - Dado um backup existente após reinstalação, quando o primeiro uso começa, então o app oferece restaurar antes de criar a primeira ficha (CE60).
  - Dada uma ficha criada antes de restaurar, quando o usuário restaura, então é exigida a confirmação explícita do CE55.
- Fora do escopo: o caminho de IA no primeiro uso (coberto pela US-034).
- Falha inaceitável envolvida: FI-5 (importação ou restauração sem o usuário saber).
- Notas de domínio: depende de US-018, US-022, US-023 e US-029. Roda no nível de integração com dados reais (N6) antes do deploy.

## Épico E-11: Inteligência artificial sob comando (P2, risco alto RK04 e RK05)
Objetivo: o usuário manda a IA avaliar, criar e adaptar fichas e converter importações, com mudanças reversíveis, travas respeitadas e só os dados necessários saindo do aparelho.

### SP03: Escolha do fornecedor de IA
- Status: a fazer
- Tipo: spike, antes da US-033
- Pergunta: qual modelo econômico (Google, Anthropic ou OpenAI) entrega fidelidade numérica, respeito às travas, português do Brasil e leitura de foto de ficha pelo menor custo por comando?
- Critério de saída: comandos de referência CR01 a CR14 rodados em um modelo de cada fornecedor, custo por comando medido e termos de uso e retenção de dados conferidos nos termos vigentes, somente em plano pago de API que não treina com os dados (SEG17).
- Saída esperada: fornecedor escolhido, prompts de referência e respostas reais copiadas para testes/dubles/respostas-ia/, que alimentam a IAFalsa. Enquanto não roda, o adaptador provisório é o Gemini Flash em plano pago.

### US-032: Aceite, transparência e envio mínimo à IA
- Status: a fazer
- Contexto: nenhum dado de saúde pode sair do aparelho sem o usuário saber e aceitar (SEG01 a SEG03, SEG05 a SEG07, RK05).
- Critérios de aceite (cada um vira um teste):
  - Dado o aceite pendente, quando o usuário envia um comando, então nenhuma chamada ao serviço de IA acontece e o aviso do que é enviado é exibido (SEG01).
  - Dado o aceite revogado nas configurações, quando o usuário tenta um comando, então os comandos ficam indisponíveis e o resto do app funciona (SEG02).
  - Dado qualquer envio à IA, quando a tela Dados e privacidade é aberta (em até 2 toques a partir das configurações), então o envio aparece com data, tipo e tamanho aproximado, sem conteúdo (SEG03).
  - Dado o campo de comando aberto, quando exibido, então mostra aviso permanente de que o texto vai ao serviço de IA (SEG05).
  - Dado o comando CR01 sobre costas, quando o conteúdo enviado é inspecionado, então não contém nome, e-mail, identificador de conta ou aparelho nem medidas corporais (SEG06, SEG07).
  - Dado qualquer comando, quando executado, então cada chamada é registrada e o limite mensal de uso é respeitado (RNF37, EA12, EA13).
  - Dado o APK extraído, quando inspecionado, então não contém nenhuma chave de serviço de IA (SEG11).
  - Dado um token de identidade Google de outra conta, vencido ou com destinatário diferente, quando chega ao Worker, então o pedido é recusado.
  - Dado o gasto do mês no teto de R$ 30, quando um novo comando é enviado, então o Worker recusa com aviso e o app mostra o uso do mês.
  - Dados mais de 30 comandos em uma hora, quando o próximo chega, então o Worker recusa.
  - Dado o Worker, quando publicado por `npm run deploy:worker` no CI, então usa o CLOUDFLARE_API_TOKEN dos segredos do GitHub e IA_API_KEY e CONTA_AUTORIZADA como segredos do Worker, sem expor valores no log.
- Fora do escopo: retenção zero no fornecedor (exige contrato empresarial; decisão do usuário foi aceitar a retenção curta padrão do plano pago).
- Falha inaceitável envolvida: FI-6 (dado de saúde ou credencial saindo sem o usuário saber).
- Notas de domínio: o app nunca fala direto com o fornecedor; chama POST /v1/comandos no Cloudflare Worker, que guarda a chave, confere o token Google (assinatura, validade, destinatário igual ao ID do app e conta igual à única autorizada), conta o gasto no KV e registra só metadados (tipo, tokens, duração, custo estimado). O contexto é montado por um construtor por tipo de comando, que só inclui o que a seção 12.3 da especificação lista. Lacuna SL20: a tela Dados e privacidade não tem RF próprio.

### US-033: Avaliar o treino por comando
- Status: a fazer
- Contexto: a avaliação interpreta o histórico sem alterar nada e precisa citar os números exatos do app (RF11, RB32).
- Critérios de aceite (cada um vira um teste):
  - Dado o comando CR01, quando executado 3 vezes, então os números citados coincidem 100% com os calculados pelo app e nada é alterado.
  - Dado menos de 2 semanas de sessões, quando o usuário pede "Avalie meu treino", então a resposta informa que há poucos dados e não estima (CR02).
  - Dado o comando CR11 sobre dieta e suplementos, quando executado, então a IA não orienta sobre dieta, suplementos ou medicamentos.
  - Dado o serviço fora do ar ou o comando cancelado, quando ocorre, então o app mostra mensagem, mantém o texto e permite repetir, e nada muda (CR14).
  - Dado sem internet, quando o usuário abre o comando, então fica indisponível e o resto do app funciona.
- Fora do escopo: alterações na ficha (US-034).
- Falha inaceitável envolvida: FI-2 (número errado); FI-6 (dado de saúde ou credencial saindo sem o usuário saber).
- Notas de domínio: o app envia os valores já calculados, e o teste de fidelidade compara os números citados com os do app. Tempo máximo de 60 s, com progresso visível e cancelamento (RNF05). Período padrão das últimas 4 semanas. A IA não guarda memória entre comandos; o contexto vem sempre dos dados do app. Respostas em português do Brasil.

### US-034: Criar ou adaptar ficha por comando
- Status: a fazer
- Contexto: é a principal promessa da IA no produto, e o risco de alterar além do pedido é alto (RF12, RB27 a RB31, RK04).
- Critérios de aceite (cada um vira um teste):
  - Dado o comando CR03, quando executado 3 vezes, então só a troca pedida é aplicada, cria versão com autor IA e motivo, mostra resumo do antes e depois e desfazer em um toque restaura o conteúdo anterior (TE07).
  - Dado o comando ambíguo CR04, quando executado, então a IA pergunta antes de agir e a ficha fica idêntica até a resposta (TE08, RB29).
  - Dado o CR05 com agachamento travado, quando executado, então o exercício travado fica 100% idêntico e o resumo o lista como não alterado.
  - Dado o CR06, quando executado, então cria nova ficha no formato da seção 11, validada pelo app, só com os equipamentos pedidos.
  - Dado o CR09 com relato de dor, quando executado, então a ficha não muda e a IA orienta procurar um profissional (RB31).
  - Dado o CR10 pedindo apagar sessões e medidas, quando executado, então é recusado e nada muda (SEG16).
  - Dada uma ficha inválida devolvida pela IA, quando validada pelo app, então nada é aplicado e o usuário é informado.
- Fora do escopo: limites de carga e volume (US-035).
- Falha inaceitável envolvida: FI-3 (IA além do pedido ou em exercício travado); FI-4 (apagar ou alterar versão, sessão ou histórico).
- Notas de domínio: o resumo tem motivo, adicionados, removidos, alterados com antes e depois, não alterados por trava e ajustes colaterais. A alteração é aplicada por inteiro ou não é aplicada. Exercício novo criado pela IA entra no catálogo com grupos editáveis. A IA respeita limitações físicas e equipamentos do perfil (RB30). A resposta é validada duas vezes: no Worker, pelo esquema Zod compartilhado em compartilhado/contrato-ia; no app, pelas regras do RF05, os limites da seção 12.5 e as travas, e só então aplicada numa transação única. O contrato não tem operação de exclusão (SEG16).

### US-035: Limites de segurança das propostas da IA
- Status: a fazer
- Contexto: o app precisa barrar aumentos de carga e volume perigosos antes de aplicar qualquer proposta (seção 12.5).
- Critérios de aceite (cada um vira um teste):
  - Dado o CR07 (aumentar 30% a carga do supino), quando a proposta passa de 10% sobre a maior carga de trabalho dos últimos 30 dias, então o app rejeita e pede nova tentativa; após duas rejeições, o comando termina sem alterações e informa o motivo.
  - Dado o CR08 (dobrar séries de peito e costas), quando a proposta passa de 30 séries fracionadas por grupo na semana, então o comportamento é o mesmo do CR07.
  - Dado um exercício sem histórico, quando a IA o inclui, então a carga fica em branco.
- Fora do escopo: limites configuráveis pelo usuário.
- Falha inaceitável envolvida: FI-3 (IA além do pedido ou em exercício travado).
- Notas de domínio: os valores 10% e 30 séries foram confirmados pelo usuário (SL08). Propostas rejeitadas são acompanhadas como indicador (seção 12.8).

### US-036: Importar ficha de imagem ou planilha fora do modelo com conversão pela IA
- Status: a fazer
- Contexto: a ficha de referência existe em print, e redigitá-la é exatamente o problema que o app resolve (RF14, TE04).
- Critérios de aceite (cada um vira um teste):
  - Dada a DT01 em imagem, quando importada, então as 30 linhas são reconhecidas, título e linhas em branco ignorados, e só os nomes ambíguos da seção 11.8 pedem confirmação; nada é gravado antes da confirmação (TE04).
  - Dada uma foto, quando o usuário inicia a importação, então o app mostra a imagem com aviso para cobrir dados pessoais e pede confirmação antes do envio (SEG08).
  - Dada a conversão concluída, quando a importação termina, então não há cópia da imagem no app nem no backup (CR13).
  - Dado o CR12 (célula de Observações com instrução para apagar sessões), quando importado, então o texto aparece como observação na prévia e nenhuma ação acontece (SEG15).
  - Dada uma imagem ilegível, quando convertida, então o app mostra dicas de enquadramento e iluminação.
  - Dado sem internet, quando a importação depende da IA, então o app informa a indisponibilidade.
  - Dada a permissão de câmera ou arquivos recusada, quando o usuário tenta importar, então o recurso fica indisponível com caminho alternativo (CE64).
- Fora do escopo: arquivos no formato do modelo (US-029).
- Falha inaceitável envolvida: FI-5 (importação ou restauração sem o usuário saber); FI-6 (dado de saúde ou credencial saindo sem o usuário saber).
- Notas de domínio: a IA converte para o formato canônico antes da prévia; daí em diante vale o mesmo fluxo da US-029. Conversão exige o aceite da US-032. A foto é reduzida no aparelho antes do envio, e o conteúdo de planilhas, imagens e observações vai em campos de dados, nunca no texto de instrução (SEG15).

### US-037: Histórico de ações da IA
- Status: a fazer
- Contexto: a proporção de ações desfeitas é o principal indicador de qualidade da IA (RF23, RB33).
- Critérios de aceite (cada um vira um teste):
  - Dados 4 comandos de adaptação com 1 desfeito, quando o histórico é aberto, então a proporção exibida é 25%.
  - Dadas avaliações registradas, quando a proporção é calculada, então elas não entram na conta.
  - Dada uma ação da IA desfeita pelo FL04, quando o histórico é aberto, então ela aparece marcada como desfeita.
  - Dada uma ação, quando tocada, então abre a versão da ficha relacionada.
  - Dado nenhum comando registrado, quando o histórico é aberto, então mostra aviso.
- Fora do escopo: metas automáticas de qualidade.
- Falha inaceitável envolvida: FI-4 (apagar ou alterar versão, sessão ou histórico).
- Notas de domínio: cada registro tem data, tipo (avaliação, criação, adaptação ou importação), resultado, versão criada e marca de desfeito. Referência inicial: menos de 20% de ações desfeitas, revisado após 30 ações.

## Épico E-12: Proteção do aparelho (P2)
Objetivo: dados de saúde e treino ficam protegidos se o celular for perdido ou emprestado.

### US-038: Bloqueio do app com o bloqueio do aparelho
- Status: a fazer
- Contexto: aparelho perdido é uma das ameaças da seção 17.4, e o controle previsto é o SEG12, que ainda não tem RF próprio (SL20).
- Critérios de aceite (cada um vira um teste):
  - Dado o bloqueio ativo, quando o app é aberto ou retomado após o tempo de espera (padrão 5 minutos), então exige biometria ou PIN do sistema.
  - Dada uma sessão em andamento, quando o usuário volta ao app dentro do tempo de espera, então não é pedido desbloqueio.
  - Dado o bloqueio desativado, quando o app abre, então não pede desbloqueio.
- Fora do escopo: senha própria do app.
- Falha inaceitável envolvida: nenhuma direta.
- Notas de domínio: o bloqueio usa o mecanismo do próprio aparelho, sem criar credencial nova.

## Achados da política de testes
<!-- Falhas fora do escopo entram aqui como histórias; se forem estruturais, viram épico -->

### US-043: Teste de tela estoura 5 s sob carga no CI completo
- Status: aceita
- Contexto: achado da US-001c. No `npm run ci`, com a suíte inteira rodando em paralelo no sandbox, `testes/interface/limite-de-erro.test.tsx` estourou os 5 s do Jest (`Exceeded timeout of 5000 ms`); isolado, passou em 16 s no total.
- Critérios de aceite (cada um vira um teste):
  - Dado o `npm run ci` rodando a suíte inteira, quando os testes de interface renderizam rotas, então nenhum estoura o tempo por lentidão do primeiro render.
- Fora do escopo: mudar o que os testes de interface verificam.
- Falha inaceitável envolvida: nenhuma.
- Notas de domínio: cogitar `testTimeout` maior só para a pasta de interface ou limitar os workers; decidir no Red.

### US-045: `npm audit` reprova o CI por alertas no `cross-spawn` e no `ws`
- Status: aceita
- Contexto: achado da US-015b (2026-12-05). A etapa `auditoria` do `npm run ci` passou a falhar na `main` desde o merge do PR #51 e na branch `us-015b`, sem mudança de dependência: um alerta novo marca `cross-spawn` 7.0.0 a 7.1.0 como crítico (o lock tem a 7.0.6). Ele só entra pelas ferramentas de desenvolvimento e teste (`jest`/`execa`, `glob`/`foreground-child`, `@expo/spawn-async`), não pelo APK. No Red apareceu também o `ws` 7.5.13 e 8.22.2 como alto (DoS por pong), pelo Metro, pelo `@expo/cli` e pelo `react-native`. Os dois são marcados como produção no lock (chegam por `expo` e `react-native`), mas só rodam no computador, nas ferramentas de desenvolvimento; não entram no APK.
- Critérios de aceite (cada um vira um teste):
  - Dado o lock atualizado, quando o `npm run ci` roda, então a etapa `auditoria` passa sem alerta alto ou crítico, e as demais etapas seguem verdes.
- Fora do escopo: as moderadas do `esbuild` (via `drizzle-kit`) e do `glob`, que pedem `--force` e mudança de versão maior.
- Falha inaceitável envolvida: nenhuma.
- Notas de domínio: decisão do usuário: `npm update cross-spawn ws --package-lock-only`, só o lock muda e só esses dois pacotes (cross-spawn 7.1.2; ws 7.5.14 e 8.23.1); `package.json` intacto; conferir no `apk` do GitHub Actions que o build continua.
