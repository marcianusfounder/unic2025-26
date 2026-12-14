# INAGBE — Dossiê consolidado da renovação 2026/2027

**Registo:** 14-12-2026 · **Estado:** `BLOCKED` — nada foi submetido, sem comprovativo.

> Versão sanitizada para repositório público: sem nomes, identificadores, dados bancários, documentos, links privados, caminhos locais, cookies ou tokens. Consolida o runbook (`06aa8b4`), o handoff (`eb6c3a9`), a repetição posterior e o plano proposto ("Master Prompt v2.0").

## 1. Cronologia

1. A página indicava que a renovação podia ser iniciada; o clique mostrou "Curso já possui todas as renovações concluídas".
2. Numa tentativa posterior o formulário abriu. Via Playwright (`setInputFiles`), os quatro campos (identificação, frequência, notas, contrato) mostraram "Documento carregado". Isto não prova persistência no servidor.
3. O envio falhou com "Ocorreu um erro inesperado ao submeter a renovação". A resposta HTTP não foi preservada.
4. Nas repetições (Chrome DevTools MCP e extensão do Chrome), incluindo recarga sem cache, o bloqueio voltou. O formulário não abriu.

## 2. Verificações de 14-12-2026

- Histórico: sem registo de 2026/2027; três renovações aprovadas até 2025/2026.
- O clique bloqueado não gera pedido de submissão; sem erros JavaScript observados.
- O código público da página bloqueia se a última renovação estiver marcada como concluída, ou se estiver aprovada com ano de frequência igual ou superior à duração do curso registada.
- No formulário capturado, o campo "Curso" aparece vazio.
- O comunicado do portal fixa o período de 27-11 a 13-12-2026. O prazo terminou.

## 3. Diagnóstico

**Causa provável (dedução, não confirmada):** curso ou duração do curso mal registados no perfil. O valor guardado não foi observado. A origem do erro genérico de envio continua desconhecida.

## 4. Ferramentas

| Ferramenta | Resultado |
|---|---|
| Playwright + Node.js | Selecionou os quatro ficheiros quando o formulário abriu |
| Chrome DevTools MCP | Timeouts numa sessão; funcionou na repetição |
| Extensão do Chrome | Falhou num ambiente (política de rede); funcionou no Claude Code |
| Conector Google Drive | Quatro PDFs, todos abaixo de 5 MB |

Depuração remota: porta local 9223. Nunca expor fora da máquina.

## 5. Plano "Master Prompt v2.0" (resumo)

Reconciliar o histórico antes de qualquer envio; investigar o campo "Curso"; observar rede e consola sem alterar pedidos, respostas ou regras; um único envio pelo fluxo oficial; confirmar no histórico e guardar o comprovativo.

Desatualizado no plano: o contrato já está na pasta de documentos, e o bloqueio voltou a ocorrer na abertura do formulário, não apenas no envio.

## 6. Próximos passos

1. Pedir ao INAGBE (contactos oficiais do portal) a correção do curso e da sua duração, e permissão para submeter fora do prazo.
2. Pedir à instituição que confirme a duração do curso.
3. Depois da correção: verificar o histórico, submeter uma vez, confirmar o registo e descarregar o comprovativo.
4. Não contornar verificações do portal nem manipular dados ou pedidos.
