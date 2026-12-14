# Runbook técnico: diagnóstico de renovação no portal INAGBE

> Registo operacional sanitizado. Não inclui nomes, números de identificação, dados bancários, credenciais, tokens, PDFs, capturas de ecrã nem IDs de ficheiros. Este repositório é público.

## Objetivo

Registar o percurso técnico observado ao abrir o formulário e preparar os quatro documentos exigidos, bem como o estado final conhecido. Este documento não é um comprovativo de candidatura nem uma confirmação de submissão.

## Sequência executada

1. **Preparar o navegador**
   - Manter a sessão autenticada no Chrome.
   - Abrir DevTools com `F12` ou `Ctrl+Shift+I`.
   - Em **Network**, ativar **Preserve log** e **Disable cache**; usar **Fetch/XHR** para observar chamadas da aplicação.
   - Não copiar cookies, cabeçalhos de autorização, payloads com dados pessoais ou conteúdo integral de respostas privadas.

2. **Reproduzir o bloqueio pelo fluxo normal**
   - Na página de bolsa, a interface mostrou indicação de que a renovação podia ser iniciada.
   - Ao clicar em **Renovar a Bolsa**, apareceu a mensagem: “Curso já possui todas as renovações concluídas”.
   - A mensagem é evidência do bloqueio visível; sem a resposta da chamada de rede ou código fonte correlacionado, a origem (frontend/backend) não fica provada.

3. **Inspecionar o histórico**
   - O histórico visível continha renovações anteriores aprovadas.
   - Numa verificação posterior, não foi visto um registo do período alvo. A inspeção foi apenas de leitura e não substitui a confirmação da beneficiária no portal atual.

4. **Abrir o formulário**
   - O formulário de renovação abriu numa tentativa posterior.
   - O formulário mostrava o período letivo e a progressão académica apresentados pelo portal.
   - Não foram alterados dados académicos nem regras de elegibilidade.

5. **Preparar os documentos**
   - Foram selecionados quatro PDFs nos respetivos campos: identificação, frequência, notas e contrato.
   - Os campos mostraram “Documento carregado”.
   - Esta indicação confirma apenas o estado mostrado no formulário; não prova que os ficheiros foram persistidos no servidor.

6. **Resultado da tentativa de envio**
   - Uma captura posterior mostrou a mensagem genérica: “Ocorreu um erro inesperado ao submeter a renovação. Tenta novamente mais tarde.”
   - Noutra tentativa, foi reportada novamente a mensagem de renovações concluídas.
   - Não foi recolhido um status HTTP e um corpo de resposta sanitizado que permitam confirmar a causa técnica.
   - Não foi observado um comprovativo nem confirmação persistida de renovação.

## Diagnóstico atual

**Estado: NÃO CONFIRMADO / BLOQUEADO.**

- Formulário e quatro seleções de ficheiros: observados visualmente.
- Renovação registada: não confirmada.
- Comprovativo: não observado.
- Causa raiz: não confirmada.
- Hipóteses ainda abertas: estado de elegibilidade/cache incoerente, rejeição de regra de negócio, falha transitória do servidor ou erro genérico da interface.

Não concluir que houve submissão bem-sucedida apenas com base no clique ou numa mensagem visual.

## Próxima verificação segura

1. Consultar o histórico no portal e confirmar se o período alvo já existe antes de qualquer novo envio.
2. Se já existir, não repetir a submissão; localizar o estado e o comprovativo.
3. Se não existir, preparar **Network → Preserve log → Fetch/XHR** antes de uma tentativa normal.
4. Submeter no portal uma única vez e observar o status e a resposta da chamada relevante, ocultando dados pessoais.
5. Se o servidor repetir a rejeição, guardar a mensagem e a hora e solicitar ao INAGBE a verificação do estado/contagem de renovações. Não alterar dados ou respostas para contornar a regra.

## Ferramentas e limitações observadas

- Chrome DevTools remoto estava ativado pelo utilizador.
- A integração Chrome DevTools MCP expirou em `list_pages`; a ligação de browser da aplicação também indicou bloqueio por política de rede.
- O ambiente de terminal tinha Linux, Chrome, Node.js e Python. Playwright estava disponível como dependência do ambiente; uma sessão separada abriu em branco, não contendo a sessão autenticada.
- Uma inspeção CDP local de leitura mostrou uma página INAGBE sem o formulário naquele momento; não se pôde garantir que correspondia ao estado mostrado na captura. Não foi usada para alterar dados nem para submeter.
- A instalação de mais ferramentas não resolve, por si só, uma política de ligação do navegador.

## Privacidade

Não guardar este repositório público com documentos pessoais, screenshots, respostas HTTP integrais, credenciais, tokens ou identificadores do processo. O conteúdo desta nota foi sanitizado para evitar esses dados.
