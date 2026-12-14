# Relatório E2E v7 — auditoria e recuperação INAGBE
**Data da auditoria:** 14 de dezembro de 2026  
**Resultado global:** **BLOCKED** — renovação não submetida; sem comprovativo.

> Este relatório é público e sanitizado. Não inclui identificadores, documentos pessoais, dados bancários, credenciais, cookies, tokens, payloads privados ou valores de datas documentais.

## Resumo executivo

O fluxo de renovação não foi concluído. A página continua a apresentar uma indicação de elegibilidade junto de «Renovar a Bolsa», mas o clique normal mostra «Curso já possui todas as renovações concluídas». A observação da ação não mostrou pedido de renovação.

A auditoria identificou a condição exata no JavaScript público atualmente carregado pela página: o frontend bloqueia o formulário se a última renovação estiver em `CONCLUIDO`, ou se estiver em `APROVADO` e o ano de frequência for maior ou igual à duração do curso registada. Isso identifica os campos administrativos que o INAGBE deve verificar; não revela os valores do cadastro privado nem prova a causa concreta.

Uma orientação oficial publicada em 3 de dezembro de 2026 diz que bolseiros de 2025/2026 devem carregar exclusivamente o respetivo contrato, no campo indicado. O último registo visível no histórico é de 2025/2026, mas a classificação aplicável à conta deve ser confirmada pelo INAGBE. Esta orientação parece divergir dos quatro campos mostrados numa captura anterior do formulário. Não se deve concluir que os quatro anexos sejam todos necessários, nem contornar o bloqueio.

## Reconstrução das tentativas

| Evidência | Observação | Limite |
|---|---|---|
| Execução anterior relatada e capturada | O formulário abriu com período 2026/2027, frequência do 5.º ano e quatro campos em estado «Documento carregado». | Seleção local de ficheiros; sem confirmação de upload ou persistência. |
| Tentativa anterior de envio | A interface mostrou uma mensagem genérica de erro inesperado. | Não foi guardado o status HTTP nem a resposta; resultado final desconhecido. |
| Sessão Playwright autenticada atual | Histórico consultado; não foi vista linha para o período 2026/2027. | Leitura da interface; sem acesso ao registo administrativo mestre. |
| Clique normal atual | Mensagem de renovações concluídas, sem pedido de renovação observado. | Não prova se a causa final é estado administrativo ou incoerência local. |
| Cache e Service Worker | A recarga sem cache e o bypass do Service Worker já tinham sido feitos anteriormente; não resolveram de forma reproduzível. | Não repetidos nesta auditoria, por não haver hipótese nova. |
| Declaração de frequência | Criação respondeu HTTP 201; consulta posterior respondeu HTTP 200; o registo reapareceu após recarregar. | Registo na área «Meus Documentos», não submissão de renovação. |
| Contrato de bolseiro | Criação respondeu HTTP 201; consulta posterior respondeu HTTP 200; o registo reapareceu após recarregar. | Registo na área «Meus Documentos», não submissão de renovação. |
| Bilhete de Identidade | Já estava registado como válido. | Não duplicado. |
| Declaração com notas | O formulário de «Meus Documentos» exige validade; não foi fornecida data não comprovada. Não apareceu nova criação nem registo após recarregar. | Não persistido. A exigência pode ser irrelevante à renovação se a orientação oficial de 2025/2026 se aplicar. |

## Regra do frontend examinada

A página carregou o bundle público:

[`minha-bolsa/page-fa226d2b739276b0.js`](https://inagbe.gov.ao/_next/static/chunks/app/%28portal%29/%28site%29/%28restricted%29/minha-bolsa/page-fa226d2b739276b0.js)

Em modo de leitura, o código revela este bloqueio:

1. Se o estado da última renovação for `CONCLUIDO`, o componente bloqueia a abertura.
2. Se o estado for `APROVADO` **e** `frequency_year >= course.duration`, também bloqueia.

A expressão usa `Number(...)`. Se a duração estiver realmente ausente (`undefined`), a comparação resulta em `NaN` e não ativa, por si só, a segunda condição. Portanto, o rótulo «Curso» vazio numa captura não basta para concluir que a duração está ausente ou errada. O ponto a verificar é o par **estado da última renovação + duração numérica do curso registada no cadastro**. A primeira condição continua possível.

## Laboratório local isolado

Foi criado um teste Node.js com valores fictícios para reproduzir apenas a regra de bloqueio visível no bundle. Não abre ligação ao INAGBE, não usa dados reais e não modifica a aplicação.

Comando: `node --test Notes/inagbe-recovery-simulation/renewal-gate.test.mjs`

Resultado: **5 testes passaram, 0 falharam**.

Casos cobertos: estado `CONCLUIDO); aprovado no último ano registado; aprovado abaixo da duração; duração ausente; estado diferente de aprovado/concluído. Estes são testes da regra local, não testes E2E da aplicação nem prova de elegibilidade.

## Orientações oficiais encontradas

- [Informação atualizada do INAGBE sobre a renovação 2026/2027, publicada em 3 de dezembro de 2026](https://inagbe.gov.ao/noticias/90a3d84f-1e03-4c19-a823-ea08944614e4): bolseiros até 2024/2025 sem contrato devem usar o extrato do último pagamento no campo do contrato; bolseiros de 2025/2026 devem carregar exclusivamente o respetivo contrato no campo indicado. O aviso declara o cumprimento obrigatório.
- [Nota do INAGBE sobre renovações 2025/2026, de 18 de fevereiro de 2026](https://inagbe.gov.ao/noticias/25d27963-ba65-496f-995f-96ca5d4d5e34): para aquele ano académico, o INAGBE disse que a impossibilidade de renovar no sistema não afetaria a manutenção da bolsa nem os direitos inerentes enquanto fazia a renovação com as instituições. É um precedente para 2025/2026, não uma garantia publicada para 2026/2027.
- [Preparação para a renovação 2026/2027](https://inagbe.gov.ao/noticias/6020257e-57fb-4283-96d7-a4bd4bd241b4): o INAGBE informa que divulgaria os procedimentos e o período nos canais oficiais. Não foi encontrada nestas fontes uma confirmação oficial de prorrogação após o prazo reportado de 13 de dezembro de 2026.

## Quality gates

| Gate | Estado | Evidência |
|---|---|---|
| G01 — Reconstruir a primeira execução | BLOCKED | Há captura e handoff; faltam trace completo e resposta HTTP da tentativa de envio. |
| G02 — Sessão autenticada funcional | PASS | Página INAGBE controlada por Playwright. |
| G03 — Histórico reconciliado | PASS | Histórico visível até 2025/2026; nenhum registo visível de 2026/2027. |
| G04 — Investigar o curso | BLOCKED | Condição frontend identificada; duração/status da conta não confirmados. |
| G05 — Validar os quatro ficheiros | PASS | PDFs previamente identificados como válidos e abaixo do limite de tamanho; requisitos atuais divergem da captura antiga. |
| G06 — Confirmar BI | PASS | Documento válido já registado. |
| G07 — Frequência persistida | PASS | HTTP 201, consulta HTTP 200 e registo após recarga. |
| G08 — Notas persistidas | BLOCKED | Sem validade comprovada; nenhum registo confirmado. |
| G09 — Contrato persistido | PASS | HTTP 201, consulta HTTP 200 e registo após recarga. |
| G10 — Validade esclarecida | BLOCKED | A validade exigida pela área genérica não foi confirmada; orientação de 2025/2026 pode dispensar notas na renovação. |
| G11 — Formulário legitimamente aberto | BLOCKED | Clique normal continua a ser bloqueado. |
| G12 — Quatro documentos selecionados no formulário atual | NOT TESTED | O formulário atual não abriu. A captura anterior só comprova seleção local na tentativa anterior. |
| G13 — Validações atuais concluídas | NOT TESTED | Formulário atual indisponível. |
| G14 — Submissão executada | NOT TESTED | Nenhum pedido atual enviado. |
| G15 — Resposta funcional aceite | NOT TESTED | Não houve submissão atual. |
| G16 — Renovação 2026/2027 registada | FAIL | O histórico visível não mostra novo registo. |
| G17 — Comprovativo obtido | FAIL | Não observado. |

**Contagem:** 6 PASS · 5 BLOCKED · 4 NOT TESTED · 2 FAIL.

## Pedido de regularização recomendado

Enviar pelo canal oficial, anexando capturas sanitizadas e documentos apenas pelo canal que o INAGBE indicar:

**Assunto:** Verificação do cadastro e regularização da renovação 2026/2027

> Exmos. Senhores,  
>   
> Solicito a verificação do meu cadastro de bolseiro e orientação para regularizar a renovação 2026/2027. No portal, o histórico apresenta aprovação até 2025/2026, mas «Renovar a Bolsa» mostra «Curso já possui todas as renovações concluídas», sem iniciar uma requisição de rede ou abrir o formulário. O perfil também não apresenta o curso de forma clara.  
>   
> Peço, por favor, que confirmem:  
> 1. o estado da última renovação e a duração do curso registada no cadastro;  
> 2. se a conta está classificada como bolseiro de 2025/2026 para efeitos da orientação publicada em 3 de dezembro de 2026, que determina carregar exclusivamente o contrato;  
> 3. se a lista de quatro documentos ainda exibida no formulário se aplica à minha conta;  
> 4. como proceder à regularização após o bloqueio do portal e o prazo divulgado.  
>   
> Posso fornecer os meus dados de identificação e documentação pelo canal seguro indicado pelo INAGBE.  
>   
> Com os melhores cumprimentos,  
> [Nome completo]  
> [Número de candidatura ou de bolseiro]  
> [Contacto]

Não enviar credenciais, cookies ou tokens. Não incluir dados pessoais neste repositório público. Não foi enviada mensagem por este agente.

## Estado final

A operação documental confirmou dois novos registos e um BI existente. A declaração com notas não foi guardada. A renovação continua bloqueada e sem comprovativo. O próximo passo que resolve a causa é o INAGBE confirmar o estado da última renovação, a duração do curso no registo e a regra documental aplicável; qualquer ajuste deve ocorrer pelo canal oficial.
