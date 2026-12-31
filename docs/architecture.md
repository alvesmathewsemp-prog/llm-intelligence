# How a decision is made

The CLI and HTTP service both load JSON configuration through `core/config.mjs` and call `decide` in `core/router.mjs`. A caller can use the same function directly. No provider SDK or database is required.

```mermaid
flowchart TD
  A[Task and requirements] --> B[Classify task]
  B --> C{Domain allowed?}
  C -->|No| D[Blocked decision]
  C -->|Yes| E[Filter catalog]
  E -->|No matches| D
  E -->|Matches| F[Rank candidates]
  F --> G[Check runtime and approval]
  G --> H[Return JSON]
```

## Policy and scoring

- **Classify.** Normalize Unicode, match the first domain signal and infer complexity, risk and capabilities. Explicit risk and complexity can raise the inferred levels. Flag known writes explicitly because language rules miss some requests.
- **Filter.** The agent profile in `config/policies.json` limits domains and providers. The environment selects a channel. Capability requirements and an optional `allowed_models` list further narrow the catalog in `config/models.json`.
- **Rank.** The default priority is 54% quality fit, 27% cost preference and 19% latency preference. Quality combines tier fit and domain specialization. The cost and latency bands are static. A higher score means a better policy match.
- **Review.** The selected effort is the closest supported level. High risk or a policy-controlled external write requires approval. Runtime confirmation affects readiness, not catalog ranking.

## Trust boundaries

Copy `config/runtime.example.json` to `config/runtime.local.json` to record executors or API models you have verified independently. Use identifiers only. The file is ignored by Git. Override its path with `LIR_RUNTIME_FILE`.

Treat decisions as advice. Your caller must authenticate users, enforce permissions and perform any actual execution. Do not accept caller-supplied agent profiles as proof of identity.

The HTTP service reads configuration for each decision. A separate feedback endpoint appends selected metadata to `data/feedback.jsonl` or `LIR_FEEDBACK_PATH`. It does not update ranking weights. Use opaque identifiers and keep feedback private.
