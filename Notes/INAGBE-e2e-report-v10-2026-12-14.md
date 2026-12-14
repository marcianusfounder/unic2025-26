# Relatório E2E v10 — renovação INAGBE 2026/2027

**Resultado:** SUBMETIDA E PERSISTIDA — estado atual **EM AVALIAÇÃO**.  
**Comprovativo:** foi descarregada a Ficha de Renovação; não foi encontrado um recibo separado nem uma referência de protocolo visível.

> Registo público sanitizado. Não inclui nome, BI, contactos, dados bancários, documentos originais, hashes dos documentos, cookies, tokens, payloads privados ou IDs da conta.

## Resultado da operação real

1. O utilizador autenticou-se manualmente na janela Playwright; nenhuma credencial foi recolhida ou registada.
2. A página «Minha Bolsa» respondeu normalmente. O histórico continha três aprovações anteriores e ainda não tinha registo para 2026/2027.
3. A elegibilidade consultada pelo portal respondeu HTTP 200 com `eligible=true`. O cadastro da bolsa apresentou o curso, mas a duração curricular estava `null`. O perfil académico separado tinha o campo Curso vazio e campos de ano preenchidos por valores sentinela. Esses campos não foram alterados.
4. Pelo fluxo normal, o formulário abriu. O período estava em 2026/2027; o ano de frequência estava vazio e foi selecionado como 5.º ano. Nível e instituição já estavam selecionados corretamente.
5. Os quatro PDFs originais foram verificados localmente: assinatura PDF presente, leitura PyMuPDF concluída, todos abaixo de 5 MB. Foram anexados nos quatro campos do formulário, sem alterar os ficheiros.
6. Primeira tentativa: o navegador emitiu o POST oficial, que terminou em `requestfailed` sem resposta HTTP. O histórico foi consultado novamente antes de qualquer repetição; não havia novo registo.
7. Segunda tentativa única, após essa reconciliação: `POST /scholarship/application/renewal` respondeu **HTTP 200** e o formulário fechou.
8. Recarregamento com cache desativado e bypass do Service Worker, apenas para verificar a persistência: `GET /scholarship/application/renewal` respondeu **HTTP 200**. O histórico passou a mostrar 2026/2027, 5.º ano, data da submissão de 14/12/2026 e estado **EM AVALIAÇÃO**.
9. «Ver Detalhes → Anexos» mostrou os quatro tipos documentais submetidos. A data de submissão aparece nos quatro anexos.
10. A ação oficial «Baixar Ficha de Renovação» descarregou uma ficha PDF de uma página. O ficheiro contém o período 2026/2027 e o estado «EM AVALIAÇÃO»; não contém rótulo explícito de comprovativo, recibo ou referência. O PDF permanece local, fora do GitHub.

## Diagnóstico atualizado

O bundle público contém a condição local que já tinha sido identificada: bloquear quando a última renovação está `CONCLUIDO`, ou quando está `APROVADO` e `frequency_year >= course.duration`. A leitura normal da API mostrou `course.duration=null`; em JavaScript, `Number(null)` é zero. A elegibilidade da API respondeu positiva e, após autenticação, o formulário abriu e a submissão foi aceite. A duração nula continua a ser uma inconsistência cadastral a corrigir, mas não impediu esta submissão.

A exigência de validade encontrada na área genérica «Meus Documentos» não apareceu no formulário de renovação. A declaração com notas foi anexada e aparece nos detalhes da renovação, sem inventar uma data de vencimento.

Nenhuma regra, resposta, elegibilidade ou período foi contornado. Não foi enviada mensagem por email e não foi alterado o cadastro académico.

## Integridade documental

Os quatro ficheiros foram lidos localmente por PyMuPDF: BI (1 página), frequência (1 página), notas (1 página) e contrato (2 páginas). Os quatro tinham assinatura PDF válida e tamanho abaixo do limite de 5 MB. Os hashes SHA-256 foram calculados localmente e não são publicados para evitar criar identificadores públicos dos documentos privados.

## Evidência visual sanitizada

- `screenshots/inagbe-2026-12-14-renewal-row.png` — linha persistida: 2026/2027, 5.º ano, EM AVALIAÇÃO.
- `screenshots/inagbe-2026-12-14-renewal-attachments.png` — separador Anexos com os quatro tipos documentais; recorte exclui os dados pessoais que apareciam ao fundo.

## Quality gates v10

| Gate | Estado | Evidência |
|---|---|---|
| G01 — Artefactos anteriores recuperados | PASS | Handoff, relatório, bundle público, PDFs locais e histórico Git inspecionados. |
| G02 — Primeira execução reconstruída | BLOCKED | A submissão anterior não preservou status nem resposta HTTP. |
| G03 — Navegador funcional | PASS | Playwright controlou a página oficial. |
| G04 — Sessão autenticada | PASS | Autenticação manual confirmada na página da conta. |
| G05 — Histórico reconciliado | PASS | Consulta inicial sem linha 2026/2027; consulta posterior com a nova linha. |
| G06 — Regra de bloqueio identificada | PASS | Bundle público analisado em modo de leitura. |
| G07 — Estado académico investigado | PASS | Curso presente no registo da bolsa; duração nula; endpoint de elegibilidade positivo. |
| G08 — Inconsistência curricular resolvida | BLOCKED | Duração permanece nula e registo académico separado permanece incompleto; nenhuma edição foi feita. |
| G09 — Quatro PDFs disponíveis | PASS | Quatro ficheiros locais presentes. |
| G10 — Integridade PDF confirmada | PASS | Cabeçalho e parsing verificados; todos abaixo de 5 MB. |
| G11 — BI confirmado | PASS | Registo existente e anexado à renovação. |
| G12 — Frequência confirmada | PASS | Registo existente e anexado à renovação. |
| G13 — Notas verificadas | PASS | Anexadas e visíveis nos detalhes da renovação. |
| G14 — Contrato confirmado | PASS | Registo existente e anexado à renovação. |
| G15 — Validade separada da declaração com notas | NOT APPLICABLE | O formulário da renovação não pediu validade; o ficheiro foi aceite nos anexos. |
| G16 — Formulário legitimamente aberto | PASS | Aberto pelo botão normal após autenticação. |
| G17 — Quatro documentos selecionados | PASS | Quatro anexos visíveis nos detalhes depois do POST aceite. |
| G18 — Submissão executada | PASS | POST oficial HTTP 200. |
| G19 — Renovação persistida | PASS | GET posterior HTTP 200; linha 2026/2027 persistiu em EM AVALIAÇÃO. |
| G20 — Comprovativo/protocolo descarregado | BLOCKED | Ficha de Renovação descarregada, mas sem recibo ou referência explícita visível. |

**Contagem:** 16 PASS · 3 BLOCKED · 1 NOT APPLICABLE 

## Testes locais isolados

Os cinco testes da regra de bloqueio e onze testes adicionais com servidor HTTP sintético foram executados com Node.js: **16/16 aprovados**. Incluem matriz HTTP, validação PDF, sessão expirada, campos académicos ausentes, validade não conhecida, persistência documental separada da renovação, duplicação, 409 e reconciliação de resultado ambíguo. Nenhum teste contacta o portal.

## Estado final

A renovação de 2026/2027 foi submetida e persistiu com estado **EM AVALIAÇÃO**; os quatro anexos estão confirmados. O processo ainda não está aprovado, a duração curricular permanece nula e o portal não apresentou uma referência ou recibo separado. Não houve email.

Procedimento reproduzível: [Runbook do fluxo E2E que foi aceite](INAGBE-e2e-success-runbook.md), com os seletores observados, verificações de estado, regras para reconciliar falhas e cuidados para não duplicar a submissão.
