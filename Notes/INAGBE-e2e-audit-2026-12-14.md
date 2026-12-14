# Auditoria E2E INAGBE — 14 de dezembro de 2026

> Registo público sanitizado. Não inclui dados pessoais, documentos originais, nomes de ficheiros privados, identificadores de conta, dados bancários, tokens, cookies ou respostas integrais da API.

## Resultado observado

**Renovação: não concluída.** Não foi criado um novo pedido de renovação nem observado comprovativo. O portal mostrou a mensagem «Curso já possui todas as renovações concluídas» depois do clique em «Renovar a Bolsa», apesar de também mostrar «Você pode iniciar a sua renovação». Na captura de rede dessa ação não apareceu pedido de renovação. O comportamento aponta para um bloqueio antes do envio; a regra ou origem exata não foi confirmada.

## Auditoria e passos executados

1. Retomada a sessão autenticada no portal por Playwright, sem recolher nem registar credenciais.
2. Consultado o histórico da bolsa. As linhas visíveis abrangiam aprovações anteriores; não foi vista uma linha para o período de renovação pretendido.
3. Feito recarregamento sem cache e com bypass do service worker. O fluxo normal continuou a mostrar as mensagens contraditórias.
4. Repetido um único clique normal para reproduzir o bloqueio. Não foi emitido pedido de renovação na rede observada. Não se alteraram elegibilidade, dados académicos ou regras do portal.
5. Consultada a área oficial «Meus Documentos». O Bilhete de Identidade já constava como documento válido, por isso não foi duplicado.
6. Adicionada a Declaração de Frequência. O portal respondeu HTTP 201 à criação e HTTP 200 à consulta subsequente; o registo reapareceu na lista após recarregar a página.
7. Adicionado o Contrato de Bolseiro Interno pelo fluxo oficial. O portal respondeu HTTP 201 à criação e HTTP 200 à consulta subsequente; o registo reapareceu na lista após recarregar a página.
8. Tentada a Declaração com notas na mesma área oficial. A interface exigiu uma «Data de Vencimento» que não está indicada no documento. Sem inventar essa data, o formulário não gerou pedido de criação observável e o documento não apareceu na lista depois de recarregar. Estado: **não persistido / não confirmado**.

## Contagem documental verificada

- Bilhete de Identidade: já existente na conta.
- Declaração de Frequência: adicionada e verificada na lista.
- Contrato de Bolseiro Interno: adicionado e verificado na lista.
- Declaração com notas: bloqueada pelo campo obrigatório de validade sem data comprovada.

A presença de três tipos de documento na área «Meus Documentos» não significa que uma renovação foi submetida. A candidatura continua sem comprovativo.

## Evidência visual sanitizada

- `screenshots/renewal-block.png` — mensagem do bloqueio após clique normal.
- `screenshots/frequency-selected.png` — tipo documental e estado do formulário antes de guardar; não é, isoladamente, prova de persistência.
- `screenshots/frequency-persisted.png` — tipo documental visível na lista depois de guardar e recarregar.
- `screenshots/contract-persisted.png` — tipo documental visível na lista depois de guardar e recarregar.
- `screenshots/notes-expiry-required.png` — campo obrigatório de validade e validação mostrada pelo formulário.

As capturas foram recortadas para excluir a informação pessoal exibida no restante da página. Os PDFs e os valores das datas foram mantidos fora deste repositório público.

## Estado final e próximo passo

O carregamento oficial de dois documentos novos foi aceite e verificado; a identificação já estava registada. A renovação e a declaração com notas permanecem pendentes. Não repetir o envio da renovação enquanto a resposta anterior ou o estado do histórico forem incertos. Solicitar ao INAGBE que confirme a contagem/estado de renovações e indique a validade correta exigida para a declaração com notas. Retomar pelo portal oficial quando estes pontos estiverem esclarecidos.
