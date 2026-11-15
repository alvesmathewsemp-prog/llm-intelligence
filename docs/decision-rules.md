# Política de decisão: princípios (v1)

## Classificação
- Categorias: `security`, `architecture`, `code`, `automation`, `extraction`, `communication`, `analysis`, `general`.
- Complexidade: `low`, `medium`, `high`. Esta V1 usa sinais lexicais determinísticos e comprimento da tarefa; o classificador **não entende semântica profunda**.
- Risco: `low`, `medium`, `high`. Operações externas e destrutivas sempre precisam de aprovação humana, independentemente da recomendação de modelo.

## Seleção
1. Negar categoria proibida ao perfil do agente.
2. Filtrar canal (`development` ou `api`), fornecedor e capacidades.
3. Priorizar tier econômico para tarefas triviais, intermediário para médias e avançado para tarefas difíceis, sem sacrificar especialidade.
4. Selecionar `effort` somente entre níveis cadastrados para o modelo.
5. Identificar o executor: `claude-code`, `codex`, `antigravity` ou `litellm`.
6. Não considerar o executor conectado sem validação em `runtime.local.json`.
7. Registrar as razões da decisão; nunca dar confiança percentual inventada.

## Limitações deliberadas
- Sem token de assinatura reutilizado, sem chamadas API, sem deploy, sem escrita externa automática.
- Classificação simples pode falhar com ironia, contexto, termos desconhecidos ou instruções contraditórias.
- Conhecimento do catálogo envelhece: revisão de ID e disponibilidade antes de usar em produção.
- `cost_band` e `latency_band` são aproximações para priorização e não preços ou métricas medidos.
- O V1 não contém benchmark, aprendizado online, fallback real nem integração automática com login de desenvolvimento.
