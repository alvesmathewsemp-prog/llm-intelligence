# Roadmap

## Fase 1 — entregue no pacote
- Skill universal no formato aberto.
- Catálogo versionado e políticas por agente.
- Roteador determinístico com API de recomendação e CLI sem dependências externas.
- Testes offline e exemplos de configuração.
- Instalador global não destrutivo para Claude Code, Codex e Antigravity.

## Fase 2 — após configuração e aprovação
- Publicação em repositório GitHub privado.
- Acesso protegido à API na VPS (não publicar endpoint sem token).
- Instância LiteLLM + PostgreSQL + chaves virtuais e orçamento real por bot.
- Verificação de conexão com cada provedor, com smoke tests de chamadas pagas.
- Adapter para seleção controlada de modelos no OpenBot/Hermes, sem modificar fluxos de produção inicialmente.

## Fase 3 — medição e aprendizado
- Suite de 20-50 tarefas reais, repetidas e com critério de aprovação.
- Observabilidade de sucesso, latência, custo por entrega e regressões.
- Seleção calibrada baseada em avaliações, com abstenção quando faltar evidência.
- Eventual classificador semântico (Jev/Laya/LLM pequeno) como complemento, não requisito.

## Não fazer
- Compartilhar sessão OAuth de assinatura com bots de terceiros.
- Introduzir Redis, Langfuse ou modelo local grande na VPS compartilhada antes de necessidade medida.
- Criar regras automáticas para envio/deploy/alteração de banco sem autorização.
