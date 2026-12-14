# INAGBE — Handoff E2E para Claude Code

**Data do registo:** 14-12-2026  
**Estado final conhecido:** `BLOCKED / UNCONFIRMED`  
**Repositório:** `marcianusfounder/unic2025-26`, branch `main`

> Este handoff está sanitizado para um repositório público. Não contém nomes, números de identificação, dados bancários, credenciais, tokens, capturas, PDFs, IDs de ficheiros nem caminhos locais.

## Objetivo e resultado

Investigar e concluir, pelo fluxo oficial, uma renovação de bolsa no portal INAGBE. O formulário abriu e quatro campos de documento mostraram `Documento carregado`. A submissão não foi confirmada: não há prova de registo persistido nem comprovativo.

## Sequência observada

1. **Estado inicial contraditório:** a página indicava que a renovação podia ser iniciada.
2. **Clique normal na renovação:** o portal mostrou “Curso já possui todas as renovações concluídas”.
3. **Formulário:** numa tentativa posterior, abriu o formulário. O período e os dados académicos estavam preenchidos pelo portal.
4. **Documentos:** os campos visíveis para identificação, frequência, notas e contrato mostraram `Documento carregado`. Isso demonstra a seleção no formulário, não persistência no servidor.
5. **Tentativa de envio:** apareceu “Ocorreu um erro inesperado ao submeter a renovação. Tenta novamente mais tarde.”.
6. **Bloqueio repetido:** posteriormente, voltou a ser reportada a mensagem de renovações concluídas.
7. **Verificação do histórico:** numa leitura anterior, não foi visto um registo do período alvo. A sessão e o estado do separador não foram correlacionados com certeza à captura mais recente; confirmar novamente antes de concluir ou repetir.

## Evidências técnicas disponíveis

| Observação | Resultado | Limite |
|---|---|---|
| Mensagem inicial de elegibilidade vs. bloqueio após clique | Ambas observadas | Não identifica, por si só, se a origem é frontend ou backend |
| Formulário e quatro seleções de documentos | Observados visualmente | Não prova upload persistido |
| Resposta de elegibilidade em teste isolado | GET respondeu HTTP 200 com estado elegível positivo | Sessão isolada; não assumir que representa a sessão atual |
| Histórico em teste isolado | GET respondeu HTTP 200 com registos anteriores aprovados | Não é confirmação do estado atual |
| Fetch/XHR ao clicar no fluxo bloqueado | Numa tentativa isolada, não foi observada nova chamada | Pode indicar estado local pré-carregado; evidência limitada |
| Consola | Sem erro JavaScript observado numa tentativa anterior | Não exclui falha em outra sessão ou momento |
| Resposta HTTP da submissão final | Não preservada | Causa técnica continua desconhecida |
| Registo final e comprovativo | Não confirmados | Não classificar como sucesso |

## Ferramentas: o que progrediu e o que falhou

- O Chrome foi configurado para permitir depuração remota; o utilizador aceitou a configuração.
- O Chrome DevTools MCP expirou repetidamente em `list_pages`.
- A anexação do browser desta conversa falhou com a mensagem de que era necessária uma política de rede e atualização do desktop.
- O browser Playwright independente iniciou em `about:blank`, sem a sessão autenticada.
- O ambiente de terminal foi identificado como Linux, com Chrome, Node.js, npm e Python disponíveis; não havia `DISPLAY` nem `WAYLAND_DISPLAY` para login manual num Chrome gráfico independente.
- O pacote Playwright existia no ambiente de ferramentas, embora não estivesse instalado como dependência do diretório de trabalho.
- Uma leitura local de uma página INAGBE não correspondia com certeza ao formulário mostrado pelo utilizador. Não usar esse estado como evidência da última tentativa.
- Não houve alteração de dados académicos, interceptação de respostas ou chamada artificial de escrita.

## Diagnóstico atual

A causa raiz **não está confirmada**. Hipóteses ainda em aberto:

- estado frontend/cache desatualizado;
- regra de negócio rejeitando a renovação;
- divergência entre estado de elegibilidade e histórico;
- falha transitória de rede/servidor ou tratamento genérico da interface.

Não concluir que é apenas cache; o erro genérico apareceu após uma tentativa de envio e a resposta não foi capturada.

## Próxima sequência segura

1. No portal atual, verificar o histórico e procurar se já existe o período alvo. Se existir, não repetir; obter estado e comprovativo.
2. Se não existir, deixar o formulário aberto e preparar DevTools → Network com `Preserve log`, `Disable cache` e filtro `Fetch/XHR` antes de uma nova ação.
3. Reproduzir o bloqueio pelo botão oficial no máximo uma vez. Registar método, status e mensagem de resposta sanitizada; nunca copiar cookies, headers de autorização ou payloads pessoais.
4. Se não houver requisição e a mensagem aparecer imediatamente, registar possível validação local/estado pré-carregado; não alterar JavaScript ou dados.
5. Se o formulário abrir, conferir os documentos exigidos no formulário atual. Não substituir documentos já aceites por ficheiros de origem incerta.
6. Se uma submissão gerar timeout ou resposta ambígua, consultar o histórico antes de qualquer repetição.
7. Se a rejeição persistir, guardar data/hora e evidência sanitizada e pedir ao INAGBE a revisão administrativa do estado e da contagem de renovações.
8. O prazo mencionado na conversa era a noite de 13-12-2026; confirmar diretamente se houve prorrogação, sem assumir que a data de encerramento era oficial.

## Privacidade e acesso

A depuração remota dá acesso amplo à sessão e aos dados do browser. Usar apenas ligação oficialmente aprovada pelo ambiente; não expor uma porta de debug na rede nem contornar um bloqueio de política. Não pedir passwords ou códigos MFA. Não enviar documentos pessoais a GitHub.

## Histórico GitHub relacionado

Runbook sanitizado previamente publicado: `Notes/INAGBE-renovacao-runbook.md`, commit `06aa8b48d8f94a13347798bc7dcee034dade7b15`.
