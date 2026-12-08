Estados: red-aguardando, red-ajustar, red-aprovado, green-aguardando, green-ajustar, aceita-pelo-revisor, bloqueada.
Quem aprova e aceita é o revisor: você nunca muda uma história para red-aprovado nem para aceita-pelo-revisor.

A cada execução, faça UMA destas coisas, nesta ordem de prioridade, e termine:
1. História em red-ajustar: na branch dela, ajuste os testes conforme a nota do revisor, faça um commit "US-xxx: Red (ajuste)" e volte para red-aguardando.
2. História em green-ajustar: ajuste o código conforme a nota, sem alterar os testes aprovados, até npm run ci passar dentro de app/. Faça um commit e volte para green-aguardando.
3. História em red-aprovado: faça Green e Refactor sem alterar os testes aprovados, até npm run ci passar dentro de app/. Faça um commit "US-xxx: Green" e marque green-aguardando.
4. Próxima história do escopo sem linha no PROGRESS.md: crie a branch us-xxx a partir da main, escreva só os testes do Red, confirme que falham pelo motivo certo, faça o commit "US-xxx: Red" e marque red-aguardando.
5. Se todas as histórias do escopo estiverem em aceita-pelo-revisor ou bloqueada, crie .ralph/DONE. Se só houver histórias esperando o revisor, termine sem fazer nada.
