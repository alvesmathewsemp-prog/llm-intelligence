# LLM Intelligence Router

[![CI](https://github.com/alvesmathewsemp-prog/llm-intelligence/actions/workflows/ci.yml/badge.svg)](https://github.com/alvesmathewsemp-prog/llm-intelligence/actions/workflows/ci.yml)
[MIT](LICENSE) · Node.js 22+ · No runtime dependencies

**Choose a model before sending a prompt to a provider.** LIR reads a task and a local policy, then returns a JSON recommendation with a model, reasoning effort, suggested executor and verification steps. It runs offline and makes no model calls.

A small React fix and a full authentication build can use the same agent but need different levels of review. Compare them in a terminal:

```sh
git clone https://github.com/alvesmathewsemp-prog/llm-intelligence.git
cd llm-intelligence
node scripts/decide.mjs --task 'Fix a React bug' --agent developer
node scripts/decide.mjs --task 'Build a full-stack authentication system with Next.js and PostgreSQL' --agent developer
```

| With the shipped policy | React fix | Authentication build |
| --- | --- | --- |
| Complexity | Low | High |
| Risk | Low | Medium |
| Capabilities | Text | Text and tools |

## Read a decision

1. Stop if `status` is `blocked`. Inspect `reason_codes` before changing policy.
2. Check `requires_approval` and the recommended verification steps. Keep authorization in your application.
3. Inspect `recommendation.ready_to_delegate`. The example runtime starts with no confirmed accounts. LIR always returns `executed: false`.

Development decisions suggest Claude Code, Codex or Antigravity. VPS decisions suggest a LiteLLM gateway. These are integration targets. Verify model IDs, account access and capabilities before using them. Catalog scores encode preferences, not measured prices or success rates.

## Run locally

```sh
node --test tests/*.test.mjs
node scripts/server.mjs
```

The server listens on 127.0.0.1:8787 by default. Keep it private. See [examples](docs/examples.md) for HTTP requests and [architecture](docs/architecture.md) for policy and runtime settings.

## Contribute

Classification uses keyword rules with broader coverage in Portuguese than English. To report a mismatch, include a synthetic task, expected classification and actual reason codes. Avoid private prompts and credentials. For a rule change, add a positive case and a nearby counterexample in [the tests](tests), then run the suite. CI covers Node.js 22 and 24.

[Agent skill in Portuguese](.agents/skills/llm-intelligence-router/SKILL.md) · [Roadmap in Portuguese](docs/ROADMAP.md) · [MIT license](LICENSE)
