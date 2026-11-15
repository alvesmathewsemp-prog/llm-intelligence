#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
REPO_URL="https://github.com/alvesmathewsemp-prog/llm-intelligence.git"
cd "$ROOT"

command -v git >/dev/null || { echo 'ERRO: instale Git primeiro.' >&2; exit 1; }
command -v node >/dev/null || { echo 'ERRO: instale Node.js 22+ primeiro.' >&2; exit 1; }

NODE_MAJOR="$(node -p 'Number(process.versions.node.split(".")[0])')"
(( NODE_MAJOR >= 22 )) || { echo 'ERRO: Node.js 22+ necessario.' >&2; exit 1; }

echo '1/4 Testando o motor de decisao...'
node --test tests/*.test.mjs

echo '2/4 Verificando configuracao do Git...'
if [[ ! -d .git ]]; then
  git init -b main
fi

if git remote get-url origin >/dev/null 2>&1; then
  CURRENT="$(git remote get-url origin)"
  if [[ "$CURRENT" != "$REPO_URL" && "$CURRENT" != "git@github.com:alvesmathewsemp-prog/llm-intelligence.git" ]]; then
    echo "ERRO: origin aponta para outro repositorio: $CURRENT" >&2
    exit 1
  fi
else
  git remote add origin "$REPO_URL"
fi

# Nunca sobrescrever historico remoto sem revisar.
if git ls-remote --exit-code --heads origin 2>/dev/null | grep -q .; then
  if ! git rev-parse --verify HEAD >/dev/null 2>&1; then
    echo 'ERRO: o repositorio remoto ja possui commits; faca clone e integre manualmente.' >&2
    exit 1
  fi
fi

if [[ -z "$(git config user.name || true)" || -z "$(git config user.email || true)" ]]; then
  echo 'ERRO: configure seu nome e e-mail do Git antes de publicar:' >&2
  echo '  git config --global user.name "Seu Nome"' >&2
  echo '  git config --global user.email "seu-email-do-github"' >&2
  exit 1
fi

echo '3/4 Conferindo arquivos incluidos...'
git add -A
if git diff --cached --name-only | grep -E '(^|/)(\.env|runtime\.local\.json|credentials|secrets)(/|$|\.)' >/dev/null; then
  echo 'ERRO: arquivo de credencial encontrado no commit. Remova-o antes de continuar.' >&2
  exit 1
fi
if git diff --cached --quiet; then
  echo 'Nenhuma alteracao nova encontrada.'
else
  git commit -m 'feat: initial LIR skill and decision engine'
fi

git branch -M main

echo '4/4 Publicando no GitHub...'
git push -u origin main
printf '\nPUBLICADO: https://github.com/alvesmathewsemp-prog/llm-intelligence\n'
