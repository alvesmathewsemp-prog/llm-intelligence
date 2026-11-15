# LLM Intelligence Router (LIR) — MVP funcional

> **Situação:** fase 1 entregue: skill universal, catálogo e motor de recomendação com CLI/API. **Não** estão configurados logins, chamadas pagas, LiteLLM operacional nem deploy na VPS.

Este projeto analisa tarefas antes da execução e **recomenda** modelo, esforço, executor, verificação e exigência de aprovação. Ele é independente das assinaturas pessoais de Claude Code, Codex e Antigravity e pode servir de camada de decisão para bots que utilizem APIs via LiteLLM.

## 1. Testar agora (Node.js 22+, sem instalar pacotes)

```bash
node --test tests/*.test.mjs
node scripts/decide.mjs --task "Implemente autenticação com Next.js e testes" --agent developer --environment development
node scripts/decide.mjs --task "Classifique os e-mails recebidos" --agent sofia --environment vps
```

O resultado traz `recommendation`, `effort`, `executor`, `reason_codes`, `verification`, `requires_approval` e `ready_to_delegate`. O campo de score é **heurístico**, e não uma probabilidade estatística de sucesso.

## 2. Iniciar serviço de recomendação local

```bash
LIR_HOST=127.0.0.1 LIR_PORT=8787 node scripts/server.mjs
```

Em outro terminal:

```bash
curl http://127.0.0.1:8787/health
curl -X POST http://127.0.0.1:8787/v1/decide \
  -H 'Content-Type: application/json' \
  -d '{"task":"Implemente login em Next.js e testes","environment":"development","agent":"developer"}'
```

Endpoints: `GET /health`, `GET /v1/models`, `POST /v1/decide`, `POST /v1/feedback`. O feedback grava somente campos permitidos em JSONL local; não grava a tarefa completa.

> **Produção:** use `LIR_API_TOKEN` forte, bind em rede privada, TLS/reverse proxy autenticado e monitore limites de uso. O servidor v1 não oferece rate limiting, multi-tenant nem autorização avançada; não o exponha à internet. O modo default fica restrito a `127.0.0.1`.

## 3. Instalar a skill universal no Mac

```bash
bash scripts/install-global.sh
```

O instalador copia a mesma skill sem sobrescrever arquivos existentes para:
- Claude Code: `~/.claude/skills/llm-intelligence-router/`;
- Codex: `~/.agents/skills/llm-intelligence-router/`;
- Antigravity App/IDE/CLI: `~/.gemini/config/skills/llm-intelligence-router/`.

Depois, **mescle manualmente** o snippet pertinente de `adapters/` nas instruções globais ou do projeto. A mera presença de uma skill não garante chamada obrigatória antes de cada tarefa. Para enforcement técnico real, adicionar launcher ou hook testado e suportado pelo cliente.

## 4. Modelo híbrido de autenticação

| Ambiente | Autenticação | Fluxo esperado |
|---|---|---|
| Claude Code | Login nativo de assinatura | A skill recomenda; o Claude Code executa no ambiente próprio |
| Codex | Login nativo do ChatGPT/Codex | A skill recomenda; o Codex executa no ambiente próprio |
| Antigravity | Login nativo Google | A skill recomenda; Antigravity executa no ambiente próprio |
| Bots na VPS | Chaves de APIs oficiais/OpenRouter | LIR decide; LiteLLM executa após implantação e validação |

**Não reutilize cookies, tokens de sessão ou OAuth de assinatura como gateway de terceiros.** Um modelo listado no catálogo não prova que esteja liberado no seu plano. A confirmação do ambiente fica em `config/runtime.local.json`, ignorado pelo Git.

## 5. Catálogo e configuração

- `config/models.json`: perfis de modelos; bandas de custo e latência **relativas e heurísticas**, sem benchmarks falsos.
- `config/policies.json`: políticas por agente (inclui separação de escopo Sofia vs. Hermes).
- `config/runtime.example.json`: molde para habilitar apenas integrações confirmadas.
- `core/router.mjs`: motor de decisão, priorização e bloqueios.
- `infra/litellm/config.example.yaml`: exemplo de gateway, não instância ativa.
- `docs/decision-rules.md`: regras e limitações.
- `docs/ROADMAP.md`: passos para integração real.

### Observações importantes
1. Classificação V1 é por palavras-chave e sinais de complexidade: serve para validar arquitetura; ainda não substitui julgamento semântico sofisticado.
2. `confidence: null` significa que **não estimamos probabilidades calibradas**.
3. A API LIR não muda automaticamente o modelo do Claude Code, Codex ou Antigravity.
4. A API LIR não chama provedores e não gasta tokens. `ready_to_delegate` informa elegibilidade de encaminhamento externo, não execução.
5. Preços e disponibilidade precisam de atualização por versão e ambiente. Não use as bandas heurísticas como valores de cobrança.
6. Um gateway LiteLLM sem PostgreSQL **não garante orçamentos nem chaves virtuais**; use banco e limites no provedor quando implantar.

## 6. Infraestrutura opcional (apenas API de decisão)

Com Docker Compose (ajuste os caminhos para a pasta atual):

```bash
LIR_API_TOKEN="$(openssl rand -hex 32)" docker compose -f infra/compose.example.yaml up --build -d
```

A porta é exposta apenas no loopback. Para EasyPanel, configure a imagem via Dockerfile em `infra/Dockerfile`, segredo `LIR_API_TOKEN`, rede interna e armazenamento persistente para feedback. **Não** faça deploy do LiteLLM sem antes criar e proteger suas chaves e banco.

## 7. Publicação privada no GitHub

O repositório privado está em `alvesmathewsemp-prog/llm-intelligence`.

No Mac, com o ZIP extraído e Git autenticado para sua conta, execute:

```bash
cd llm-intelligence
bash scripts/publish-github.sh
```

O script testa o projeto, confere o remote, evita sobrescrever outro repositório e publica o commit. O GitHub Actions valida os testes após cada push. Se o Git pedir login, use um gerenciador de credenciais ou `gh auth login`; não cole senhas ou tokens no código.

### Publicação manual (alternativa)


Repositório proposto: `llm-intelligence`. Se criar no GitHub vazio e privado, no diretório extraído:

```bash
git init
git add .
git commit -m "feat: initial LIR skill and decision engine"
git branch -M main
git remote add origin https://github.com/alvesmathewsemp-prog/llm-intelligence.git
git push -u origin main
```

Não envie `.env`, credenciais, `runtime.local.json` nem dados pessoais ao repositório.

## Fontes oficiais consultadas em 14/11/2026

- Claude modelos: https://platform.claude.com/docs/en/models/overview
- OpenAI modelos: https://platform.openai.com/docs/models
- Gemini modelos: https://ai.google.dev/gemini-api/docs/models
- Agent Skills: https://agentskills.io/specification
- Antigravity skills: https://antigravity.google/docs/skills
- LiteLLM gateway: https://docs.litellm.ai/docs/proxy/docker_quick_start
- Codex skills: https://learn.chatgpt.com/docs/build-skills
