# Practical examples

Run commands from the repository root. Start the server in a separate terminal with `node scripts/server.mjs`. The examples assume loopback and no token. If you set `LIR_API_TOKEN`, include a matching bearer token on every endpoint except health.

## Check the service and catalog

```sh
curl -fsS http://127.0.0.1:8787/health
curl -fsS http://127.0.0.1:8787/v1/models
```

Health reports `recommendation_only`. The catalog lists configured models, including entries you may not have access to.

## Request review before sending an email

```sh
curl -fsS http://127.0.0.1:8787/v1/decide \
  -H 'Content-Type: application/json' \
  -d '{"task":"Send a welcome email","requirements":{"external_write":true}}'
```

Expect `requires_approval: true`. The router sends no email.

## Exercise a blocked decision

```sh
curl -fsS http://127.0.0.1:8787/v1/decide \
  -H 'Content-Type: application/json' \
  -d '{"task":"Fix a React bug","agent":"developer","allowed_models":[]}'
```

An empty allowlist produces `NO_COMPATIBLE_MODEL`. Check the JSON status even when HTTP returns 200.

## Compare a Portuguese request on the VPS channel

```sh
node scripts/decide.mjs --environment vps --agent developer --task 'Crie um sistema de autenticação completo com Next.js e PostgreSQL'
```

Review the model and executor before building any integration. No gateway connection is opened.
