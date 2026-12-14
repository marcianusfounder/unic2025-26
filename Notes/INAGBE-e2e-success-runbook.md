# Runbook de sucesso E2E — renovação INAGBE

**Último fluxo confirmado:** 14/12/2026. **Resultado:** submissão persistida em **EM AVALIAÇÃO**.  
Este runbook regista o fluxo que funcionou e as verificações para evitar seleções vazias, envios duplicados e falsos positivos. Não garante a disponibilidade futura do portal.

## Resultado que deve ser preservado

- Período 2026/2027; frequência 5.º ano.
- POST oficial `/scholarship/application/renewal` respondeu HTTP 200.
- GET de histórico posterior respondeu HTTP 200 e mostrou 2026/2027, 5.º ano, **EM AVALIAÇÃO**.
- «Ver Detalhes → Anexos» mostrou Bilhete de Identidade, Declaração de Frequência, Declaração com notas e Contrato de Bolseiro Interno.
- «Baixar Ficha de Renovação» produziu um PDF de uma página. A ficha indicava «EM AVALIAÇÃO»; não mostrou uma referência/recibo separado.
- Estado final é submetida/persistida, ainda não aprovada.
- Nenhum email foi enviado e nenhum dado académico foi editado.

## Sessão e navegação

1. Usar o Chrome/Playwright visível já autorizado. A sessão pode expirar; quando isso acontecer, deixar a janela em `https://inagbe.gov.ao/entrar` para autenticação manual. Nunca colocar credenciais em scripts ou no chat.
2. Após o utilizador confirmar a autenticação, ir a `/minha-bolsa` e esperar a tabela carregar.
3. Antes de abrir/submeter, reconciliar o histórico. Se já existir 2026/2027, não submeter novamente.
4. A página pode mostrar uma mensagem positiva e ainda bloquear, ou não abrir de imediato. Confirmar se o modal oficial realmente abriu; não confiar só no toast.
5. A elegibilidade API respondeu `eligible=true` no fluxo concluído. A duração curricular veio `null` e o campo de curso de Habilitações Literárias estava vazio. Não alterar esses valores por automação; a submissão foi aceite sem os editar.

## Campos do formulário

No modal oficial, confirmar antes de anexar:

| Campo | Valor verificado |
|---|---|
| Ano académico | Período 2026/2027 |
| Ano de frequência | Selecionar explicitamente 5.º ano; o formulário abriu com este campo vazio |
| Nível académico | Licenciado |
| Instituição | Universidade Internacional do Cuanza |
| Curso apresentado no formulário | Engenharia Civil |

As opções eram quatro elementos `select`. Para o ano de frequência, selecionar por rótulo `5.º ano`/`5º ano` (a grafia exata pode variar). Revalidar o valor selecionado imediatamente antes de enviar.

## Anexos do formulário de renovação

Os IDs dos inputs observados foram:

- `#BI` — Bilhete de Identidade.
- `#DF` — Declaração de Frequência.
- `#DECLARACAO_COM_NOTAS` — Declaração com notas.
- `#doc_39` — Contrato de Bolseiro Interno.

Use os PDFs autorizados na pasta local fornecida pelo utilizador, nunca paths ou links privados no repositório. Verifique assinatura PDF, parsing e limite de 5 MB antes do upload. No fluxo de renovação, a Declaração com notas não pediu validade; o campo de validade existente em «Meus Documentos» é um formulário diferente.

Exemplo de preparação (substituir apenas pelos paths locais autorizados):

```js
await page.locator('.modal.show select').nth(1).selectOption({ label: '5º ano' });
await page.locator('.modal.show #BI').setInputFiles(files.bi);
await page.locator('.modal.show #DF').setInputFiles(files.frequency);
await page.locator('.modal.show #DECLARACAO_COM_NOTAS').setInputFiles(files.grades);
await page.locator('.modal.show #doc_39').setInputFiles(files.contract);

const ready = await page.evaluate(() => {
  const modal = document.querySelector('.modal.show');
  return {
    period: modal.querySelectorAll('select')[0].selectedOptions[0]?.textContent.trim(),
    frequency: modal.querySelectorAll('select')[1].selectedOptions[0]?.textContent.trim(),
    level: modal.querySelectorAll('select')[2].selectedOptions[0]?.textContent.trim(),
    institution: modal.querySelectorAll('select')[3].selectedOptions[0]?.textContent.trim(),
    allFourFiles: [...modal.querySelectorAll('input[type=file]')].every(x => x.files.length === 1),
    nativeValid: modal.querySelector('form')?.checkValidity()
  };
});
```

Não imprimir nomes de ficheiros, dados do formulário, conteúdo da resposta ou credenciais nos logs.

## Integridade transacional e recuperação

1. Iniciar listeners antes do envio para `request`, `response` e `requestfailed`; guardar só método, endpoint sanitizado, status e motivo técnico sanitizado.
2. Confirmar que não há linha de 2026/2027 no histórico.
3. Enviar uma única vez pelo botão normal «Renovar Bolsa».
4. No fluxo confirmado, a primeira tentativa deu `requestfailed` sem resposta HTTP. Não repetir imediatamente.
5. Recarregar a página e consultar o histórico; a consulta respondeu HTTP 200 e não mostrou novo registo. Só após essa reconciliação foi feita uma única nova tentativa.
6. A tentativa seguinte respondeu HTTP 200. O modal fechou e uma consulta posterior confirmou a linha 2026/2027.
7. Se o estado de uma tentativa futura for desconhecido, não copiar automaticamente este retry: primeiro consultar o histórico sem cache, reconciliar, e só considerar nova tentativa quando não houver registo. Nunca repetir após 200, modal fechado ou linha já criada.
8. Confirmar os quatro anexos em «Ver Detalhes → Anexos». HTTP 200 sozinho não substitui a verificação do histórico.

## Verificação pós-envio

- Recarregar para eliminar estado visual local; usar cache desativado apenas se necessário para uma leitura fresca.
- Esperar GET `/scholarship/application/renewal` HTTP 200.
- Confirmar linha 2026/2027, 5.º ano, estado atual.
- Abrir «Ver Detalhes → Anexos» e confirmar os quatro tipos documentais.
- Descarregar «Baixar Ficha de Renovação» se disponível. Guardar o PDF localmente; não o publicar.
- Não declarar aprovação enquanto o estado for **EM AVALIAÇÃO**.
- Se não existir referência/protocolo no detalhe, registar isso como pendente; não inventar um número.

## Erros de automação observados e prevenção

- Alguns locators por nome acessível expiraram embora o botão estivesse no DOM. Inspecionar texto/visibilidade e usar locators CSS limitados ao modal/linha.
- Menus de ações começam fechados. Abrir «Opções» antes de clicar «Ver Detalhes» ou «Baixar Ficha».
- Num Node REPL persistente, evitar redeclarar `const` já existentes; usar nomes únicos ou blocos. Evitar imprimir o objeto `page` sem querer — chamadas `page.off()` retornam a página e podem despejar estado sensível.
- Capturas integrais do portal mostram nome, BI, contactos ou dados bancários no fundo. Guardar a captura original apenas localmente; publicar apenas recortes sanitizados da linha de histórico ou do modal de anexos.

## Estado administrativo a manter separado

A duração curricular permanece `null` na resposta da bolsa e a habilitação académica separada ainda tem campo de curso vazio. Não foi corrigida. Isso deve ser verificado por interface administrativa oficial ou pelo INAGBE; nunca introduzir duração artificialmente. A renovação, entretanto, está submetida e em avaliação.

## Testes locais

O repositório contém testes sintéticos Node.js para a regra frontend e um servidor HTTP local que simula validação de PDF, matriz de status HTTP, sessão expirada, persistência separada de documentos, duplicação, 409 e reconciliação de timeout. Não contactam o portal. Resultado confirmado na última sessão: 16/16 testes aprovados.
