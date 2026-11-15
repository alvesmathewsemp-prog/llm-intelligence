---
name: llm-intelligence-router
description: Analisa tarefas ANTES da execução e recomenda modelo, nível de raciocínio, executor, verificação e regras de aprovação. Use em programação, automações e agentes multi-LLM, sempre que houver mais de um modelo disponível.
---

# LLM Intelligence Router — skill universal

## Propósito
Antes de executar uma tarefa, determinar a configuração mais adequada conforme catálogo versionado, políticas e capacidades da execução. Não inventar disponibilidade, preços, desempenho ou probabilidades.

## Checklist obrigatório antes de agir
1. Entender a tarefa, entradas, saída e critério de sucesso.
2. Classificar domínio, complexidade, risco e necessidade de ferramenta ou imagem.
3. Consultar o registro de modelos e as políticas em `config/models.json` e `config/policies.json` ou no endpoint `/v1/decide` do serviço LIR.
4. Eliminar modelos que não têm a capacidade, permissão ou canal necessário.
5. Escolher um modelo compatível, definir esforço suportado e selecionar executor.
6. Distinguir **recomendação** de **troca real de modelo**; não assumir que o agente atual consegue se trocar automaticamente.
7. Propor verificação objetiva da entrega, com testes quando houver código.
8. Para envio, publicação, deploy, modificação externa ou ação destrutiva, exigir aprovação e não agir automaticamente.
9. Registrar resultado e motivo de eventual troca de modelo, evitando dados sensíveis.

## Integração recomendada
- Ambiente local: `node scripts/decide.mjs --task "DESCRIÇÃO" --environment development --agent developer`.
- API local/privada: `POST /v1/decide` com `task`, `environment`, `agent` e opcionalmente `requirements`.
- Se catálogo/API não estiver acessível, realizar análise conservadora com `docs/decision-rules.md`, informar incerteza e **não** inventar um modelo ativo.

## Segurança e honestidade operacional
- Contas de Claude Code, Codex e Antigravity permanecem autenticadas nos próprios produtos. Nunca exportar ou reutilizar tokens OAuth de assinatura nos bots.
- Não passar prompt completo, credenciais, arquivos confidenciais ou dados pessoais ao roteador remoto sem autorização e controle de acesso.
- O `score_heuristic` serve exclusivamente para ordenação configurável: não é benchmark nem probabilidade de sucesso.
- A API MVP **não executa** LLMs, apenas recomenda. Para executar, o agente cliente precisa de adaptador e autorização.

## Entrega esperada
Informe de modo sucinto: classificação, modelo, esforço, executor, motivo, verificações, disponibilidade não confirmada e necessidade de aprovação. Se houver bloqueio por política, não contorne.
